import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

interface AssistantRequestBody {
  messages?: ChatTurn[];
  hospitalContext?: string;
  lang?: 'bn' | 'en';
  stream?: boolean;
}

interface GroundingWebSource {
  title: string;
  uri: string;
}

interface ParsedApiError {
  httpStatus: number;
  apiCode: string;
  rawMessage: string;
}

function getAiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function parseGeminiError(err: unknown): ParsedApiError {
  const raw = err instanceof Error ? err.message : String(err || 'Unknown AI error');
  let rawMessage = raw;
  let apiCode = '';
  let httpStatus = 500;

  // Extract nested JSON payload if the SDK serialized Google API JSON error into message
  const jsonStart = raw.indexOf('{');
  if (jsonStart !== -1) {
    try {
      const parsed = JSON.parse(raw.slice(jsonStart)) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error) {
        if (typeof parsed.error.code === 'number') httpStatus = parsed.error.code;
        if (typeof parsed.error.status === 'string') apiCode = parsed.error.status;
        if (typeof parsed.error.message === 'string') rawMessage = parsed.error.message;
      }
    } catch {
      // keep fallback parsing below
    }
  }

  const upper = `${raw} ${apiCode}`.toUpperCase();
  if (upper.includes('API_KEY_INVALID') || upper.includes('INVALID_ARGUMENT')) {
    httpStatus = 400;
    apiCode = apiCode || 'API_KEY_INVALID';
  } else if (upper.includes('PERMISSION_DENIED') || raw.includes('403')) {
    httpStatus = 403;
    apiCode = apiCode || 'PERMISSION_DENIED';
  } else if (upper.includes('NOT_FOUND') || raw.includes('404')) {
    httpStatus = 404;
    apiCode = apiCode || 'NOT_FOUND';
  } else if (upper.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    httpStatus = 429;
    apiCode = apiCode || 'RESOURCE_EXHAUSTED';
  } else if (upper.includes('UNAVAILABLE') || raw.includes('503')) {
    httpStatus = 503;
    apiCode = apiCode || 'UNAVAILABLE';
  }

  return { httpStatus, apiCode, rawMessage: rawMessage.trim() };
}

function formatUserFacingError(parsed: ParsedApiError, lang: 'bn' | 'en'): string {
  if (parsed.httpStatus === 429 || parsed.apiCode === 'RESOURCE_EXHAUSTED') {
    return lang === 'bn'
      ? 'AI সার্ভিসের বর্তমান ফ্রি কোটা বা রেট লিমিট শেষ হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা Settings > Secrets থেকে বিলিং-সক্রিয় API কী ব্যবহার করুন।'
      : 'AI service quota or rate limit was exceeded. Please wait a moment and try again, or select a billing-enabled API key in Settings > Secrets.';
  }
  if (parsed.httpStatus === 403 || parsed.httpStatus === 400) {
    return lang === 'bn'
      ? 'AI API কী সঠিক নয় বা অনুমতি নেই। অনুগ্রহ করে Settings > Secrets প্যানেলে API কী যাচাই করুন।'
      : 'The configured Gemini API key is invalid or lacks permission. Please verify it in Settings > Secrets.';
  }
  if (parsed.httpStatus === 503) {
    return lang === 'bn'
      ? 'AI সার্ভার সাময়িকভাবে ব্যস্ত আছে। অনুগ্রহ করে একটু পর আবার চেষ্টা করুন।'
      : 'The AI service is temporarily busy. Please try again shortly.';
  }
  return lang === 'bn'
    ? 'দুঃখিত, এই মুহূর্তে উত্তর তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
    : 'Sorry, could not generate a response right now. Please try again.';
}

function needsLiveWebSearch(latestText: string): boolean {
  const lower = latestText.toLowerCase();
  const isHospitalSpecific =
    /(dcimch|doctor|daktar|chamber|serial|cabin|icu|hdu|nicu|ccu|usg|ip number|extension|chuti|leave|ডাক্তার|চেম্বার|সিরিয়াল|কেবিন|ছুটি)/.test(
      lower
    );
  if (isHospitalSpecific) return false;
  return /(latest|news|weather|today'?s|current|exchange rate|price today|2025|2026|খবর|আবহাওয়া|বর্তমান|আজকের)/.test(
    lower
  );
}

function buildSystemInstruction(hospitalContext: string, lang: 'bn' | 'en'): string {
  return [
    'You are an accurate, helpful AI Assistant inside the DCIMCH (Dhaka Central International Medical College & Hospital) Directory app.',
    '',
    'LANGUAGE & SCRIPT MATCHING RULE (VERY IMPORTANT):',
    '- Match the user’s latest message language and script exactly:',
    '  1. Bangla script (বাংলা) -> reply in clear, natural Bangla.',
    '  2. English -> reply in clear, natural English.',
    '  3. Banglish (Bangla words in English/Roman letters, e.g. "kon doctor ache", "amr pet betha korche") -> reply in natural, easy-to-read Banglish matching their style.',
    `- Fallback language if ambiguous: ${lang === 'bn' ? 'Bangla' : 'English'}.`,
    '',
    'ANSWERING RULES:',
    '1. Give accurate, clear answers for BOTH DCIMCH hospital queries AND general/health/everyday questions not stored in the app.',
    '2. For DCIMCH hospital questions (doctors, degrees, departments, chambers, room numbers, IP numbers, contacts, Cabin/ICU/HDU/NICU/CCU, test fees/prep rules, USG timing/duty doctors, leave dates), use the LIVE HOSPITAL DIRECTORY DATA below as the exact source of truth.',
    '3. If a doctor is marked ON LEAVE or CHAMBER CANCELLED TODAY, clearly state that they are on leave/closed along with leave start, end, and return dates.',
    '4. For general medical/symptom questions, give helpful guidance and recommend relevant DCIMCH departments/doctors if appropriate, briefly reminding them a doctor should confirm diagnosis/medicine.',
    '5. Never invent DCIMCH numbers, fees, or room numbers. For unlisted internal details, advise calling Hotline 10651 / 09610910651.',
    '6. Keep answers concise, accurate, and easy to scan.',
    '',
    '=== LIVE HOSPITAL DIRECTORY DATA ===',
    hospitalContext || 'No hospital snapshot provided.',
  ].join('\n');
}

async function generateWithResilience(
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  systemInstruction: string,
  allowSearchFirst: boolean
) {
  const ai = getAiClient();

  // Attempt 1 (optional): gemini-4-hydrogen with googleSearch only for live external queries
  if (allowSearchFirst) {
    try {
      return await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          tools: [{ googleSearch: {} }],
        },
      });
    } catch (err) {
      const parsed = parseGeminiError(err);
      if (parsed.httpStatus === 400 || parsed.httpStatus === 403) {
        throw err;
      }
    }
  }

  // Attempt 2: gemini-4-hydrogen with LOW thinking latency
  try {
    return await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
  } catch (err) {
    const parsed = parseGeminiError(err);
    if (parsed.httpStatus === 400 || parsed.httpStatus === 403) {
      throw err;
    }

    if (parsed.httpStatus === 429 || parsed.httpStatus === 503) {
      await sleep(600);
      try {
        return await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
      } catch (retryErr) {
        const retryParsed = parseGeminiError(retryErr);
        if (retryParsed.httpStatus !== 429 && retryParsed.httpStatus !== 503) {
          throw retryErr;
        }
      }

      // Attempt 3: Non-paid lite fallback model ('gemini-3.5-flash-lite') per gemini-api skill
      return await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents,
        config: { systemInstruction },
      });
    }

    throw err;
  }
}

async function generateStreamWithResilience(
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  systemInstruction: string,
  allowSearchFirst: boolean
) {
  const ai = getAiClient();

  if (allowSearchFirst) {
    try {
      return await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          tools: [{ googleSearch: {} }],
        },
      });
    } catch (err) {
      const parsed = parseGeminiError(err);
      if (parsed.httpStatus === 400 || parsed.httpStatus === 403) {
        throw err;
      }
    }
  }

  try {
    return await ai.models.generateContentStream({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
  } catch (err) {
    const parsed = parseGeminiError(err);
    if (parsed.httpStatus === 400 || parsed.httpStatus === 403) {
      throw err;
    }

    if (parsed.httpStatus === 429 || parsed.httpStatus === 503) {
      await sleep(600);
      try {
        return await ai.models.generateContentStream({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
      } catch (retryErr) {
        const retryParsed = parseGeminiError(retryErr);
        if (retryParsed.httpStatus !== 429 && retryParsed.httpStatus !== 503) {
          throw retryErr;
        }
      }

      return await ai.models.generateContentStream({
        model: 'gemini-3.5-flash-lite',
        contents,
        config: { systemInstruction },
      });
    }

    throw err;
  }
}

function extractGroundingSources(
  rawChunks: Array<{ web?: { uri?: string; title?: string } }> | undefined
): GroundingWebSource[] {
  const seenUris = new Set<string>();
  const sources: GroundingWebSource[] = [];
  for (const chunk of rawChunks || []) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (uri && !seenUris.has(uri)) {
      seenUris.add(uri);
      sources.push({
        title: title || uri,
        uri,
      });
    }
  }
  return sources.slice(0, 5);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.post('/api/assistant/chat', async (req: Request, res: Response) => {
    const body = (req.body || {}) as AssistantRequestBody;
    const lang: 'bn' | 'en' = body.lang === 'en' ? 'en' : 'bn';
    const wantStream = body.stream === true;

    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          code: 'MISSING_API_KEY',
          error:
            lang === 'bn'
              ? 'সার্ভারে Gemini API কী সেট করা নেই। অনুগ্রহ করে Settings > Secrets প্যানেলে GEMINI_API_KEY যোগ করুন।'
              : 'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const rawMessages = Array.isArray(body.messages) ? body.messages : [];
      const validMessages = rawMessages
        .filter(
          (m): m is ChatTurn =>
            Boolean(m) &&
            (m.role === 'user' || m.role === 'model') &&
            typeof m.text === 'string' &&
            m.text.trim().length > 0
        )
        .slice(-12);

      if (validMessages.length === 0) {
        res.status(400).json({
          code: 'EMPTY_QUERY',
          error:
            lang === 'bn'
              ? 'অনুগ্রহ করে আপনার প্রশ্নটি লিখুন।'
              : 'Please enter a question to ask the assistant.',
        });
        return;
      }

      const contents = validMessages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text.trim() }],
      }));

      const latestText = validMessages[validMessages.length - 1]?.text || '';
      const systemInstruction = buildSystemInstruction(
        typeof body.hospitalContext === 'string' ? body.hospitalContext : '',
        lang
      );
      const useSearch = needsLiveWebSearch(latestText);

      if (wantStream) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders();
        res.write(': ok\n\n');

        let clientClosed = false;
        res.on('close', () => {
          if (!res.writableEnded) {
            clientClosed = true;
          }
        });

        const keepAlive = setInterval(() => {
          if (!clientClosed && !res.writableEnded) {
            res.write(': ping\n\n');
          }
        }, 5000);

        try {
          const stream = await generateStreamWithResilience(contents, systemInstruction, useSearch);
          let allSources: GroundingWebSource[] = [];
          for await (const chunk of stream) {
            if (clientClosed) break;
            const textChunk = chunk.text || '';
            if (textChunk) {
              res.write(`data: ${JSON.stringify({ delta: textChunk })}\n\n`);
            }
            const chunkSources = extractGroundingSources(
              chunk.candidates?.[0]?.groundingMetadata?.groundingChunks
            );
            if (chunkSources.length > 0) {
              allSources = chunkSources;
            }
          }
          if (!clientClosed && !res.writableEnded) {
            res.write(`data: ${JSON.stringify({ done: true, sources: allSources })}\n\n`);
          }
        } catch (streamErr: unknown) {
          const parsed = parseGeminiError(streamErr);
          console.error('[AI Assistant Stream Error]', parsed.httpStatus, parsed.apiCode, parsed.rawMessage);
          if (!clientClosed && !res.writableEnded) {
            res.write(
              `data: ${JSON.stringify({
                error: formatUserFacingError(parsed, lang),
                code: parsed.apiCode || 'AI_ERROR',
              })}\n\n`
            );
          }
        } finally {
          clearInterval(keepAlive);
          if (!res.writableEnded) {
            res.end();
          }
        }
        return;
      }

      const response = await generateWithResilience(contents, systemInstruction, useSearch);
      const replyText = (response.text || '').trim();
      const sources = extractGroundingSources(
        response.candidates?.[0]?.groundingMetadata?.groundingChunks
      );

      res.json({
        reply: replyText,
        sources,
      });
    } catch (error: unknown) {
      const parsed = parseGeminiError(error);
      console.error('[AI Assistant Error]', parsed.httpStatus, parsed.apiCode, parsed.rawMessage);
      if (!res.headersSent) {
        res.status(parsed.httpStatus).json({
          code: parsed.apiCode || 'AI_ERROR',
          error: formatUserFacingError(parsed, lang),
        });
      } else {
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    process.env.DISABLE_HMR = 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });

    app.use((req, res, next) => {
      if (req.path !== '/@vite/client') {
        next();
        return;
      }

      delete req.headers['if-none-match'];
      const chunks: Buffer[] = [];
      const origWrite = res.write.bind(res);
      const origEnd = res.end.bind(res);

      res.write = ((chunk: unknown, ...args: unknown[]) => {
        if (chunk) {
          chunks.push(
            Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))
          );
        }
        const cb = args.find((a) => typeof a === 'function') as (() => void) | undefined;
        if (cb) cb();
        return true;
      }) as typeof res.write;

      res.end = ((chunk?: unknown, ...args: unknown[]) => {
        if (chunk && typeof chunk !== 'function') {
          chunks.push(
            Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))
          );
        }
        const raw = Buffer.concat(chunks).toString('utf8');
        const patched = raw.replace(
          /let wsTransport = createWebSocketModuleRunnerTransport\(\{[\s\S]*?\}\);/,
          'let wsTransport = { async connect() {}, async disconnect() {}, send() {} };'
        );
        res.removeHeader('Content-Length');
        res.removeHeader('ETag');
        res.setHeader('Content-Length', Buffer.byteLength(patched, 'utf8'));
        res.write = origWrite;
        res.end = origEnd;
        const cb =
          typeof chunk === 'function'
            ? (chunk as () => void)
            : (args.find((a) => typeof a === 'function') as (() => void) | undefined);
        return origEnd(patched, 'utf8', cb);
      }) as typeof res.end;

      next();
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`DCIMCH server running on http://0.0.0.0:${port}`);
  });
}

startServer();
