import { Building, Department, Doctor, Language, Specialist } from '../types';

const BN_TO_EN_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

export function normalizeSearchText(input: string): string {
  return (input || '')
    .toLowerCase()
    .replace(/[০-৯]/g, (ch) => BN_TO_EN_DIGITS[ch] ?? ch)
    .replace(/[।,;:/\\()[\]{}|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Bilingual & phonetic (Banglish <-> Bangla <-> English) medical synonym clusters
export const MEDICAL_SYNONYM_GROUPS: string[][] = [
  ['heart', 'cardio', 'cardiology', 'chest pain', 'chest', 'pacemaker', 'stent', 'angiogram', 'arrhythmia', 'bp', 'pressure', 'hypertension', 'হৃদরোগ', 'হার্ট', 'বুক ব্যথা', 'বুকে ব্যথা', 'উচ্চ রক্তচাপ', 'প্রেসার', 'কার্ডিওলজি', 'buk betha', 'hridrog'],
  ['diabetes', 'diabetic', 'sugar', 'thyroid', 'hormone', 'endo', 'endocrinology', 'pcos', 'ডায়াবেটিস', 'ডায়াবেটোলজি', 'সুগার', 'থাইরয়েড', 'হরমোন', 'suger', 'diabetis'],
  ['skin', 'derma', 'dermatology', 'allergy', 'eczema', 'acne', 'laser', 'hair', 'fungal', 'vitiligo', 'std', 'venereal', 'scabies', 'dandruff', 'চর্ম', 'ত্বক', 'এলার্জি', 'একজিমা', 'ব্রণ', 'চুল', 'দাদ', 'খোসপাঁচড়া', 'খুশকি', 'শ্বেতী', 'যৌন', 'chormo', 'bron'],
  ['kidney', 'nephro', 'nephrology', 'creatinine', 'dialysis', 'urine', 'uti', 'stone', 'urology', 'prostate', 'andrology', 'কিডনি', 'ক্রিয়েটিনিন', 'ডায়ালাইসিস', 'প্রস্রাব', 'পাথর', 'ইউরোলজি', 'প্রোস্টেট', 'prostab', 'pathor'],
  ['gynae', 'gyne', 'gynecology', 'obs', 'pregnancy', 'pregnant', 'delivery', 'cesarean', 'infertility', 'ivf', 'iui', 'period', 'menstrual', 'fibroid', 'cyst', 'গাইনি', 'প্রসূতি', 'গর্ভাবস্থা', 'গর্ভবতী', 'ডেলিভারি', 'সিজার', 'বন্ধ্যাত্ব', 'মাসিক', 'সাদাস্রাব', 'জরায়ু', 'prosuti', 'bondhatto', 'masik'],
  ['bone', 'ortho', 'orthopedic', 'orthopedics', 'fracture', 'joint', 'knee', 'hip', 'spine', 'back pain', 'neck pain', 'arthritis', 'uric acid', 'plid', 'physio', 'physiotherapy', 'rehab', 'paralysis', 'হাড়', 'অর্থোপেডিক', 'অর্থোপেডিক্স', 'হাড় ভাঙা', 'হাঁটু', 'কোমর', 'ঘাড়', 'মেরুদণ্ড', 'বাত', 'ইউরিক অ্যাসিড', 'ফিজিওথেরাপি', 'ফিজিও', 'প্যারালাইসিস', 'komor betha', 'hatu betha', 'har'],
  ['child', 'baby', 'infant', 'neonate', 'newborn', 'pediatric', 'paediatric', 'paediatrics', 'pediatrics', 'vaccine', 'autism', 'bronchiolitis', 'worm', 'শিশু', 'বাচ্চা', 'নবজাতক', 'টিকা', 'অটিজম', 'কৃমি', 'ব্রঙ্কিওলাইটিস', 'shishu', 'baccha'],
  ['ent', 'ear', 'nose', 'throat', 'tonsil', 'sinus', 'sinusitis', 'hearing', 'polyp', 'tinnitus', 'snoring', 'নাক', 'কান', 'গলা', 'টনসিল', 'সাইনাস', 'সাইনোসাইটিস', 'নাক ডাকা', 'nak kan gola'],
  ['eye', 'ophthalmology', 'cataract', 'glaucoma', 'phaco', 'vision', 'retina', 'চোখ', 'চক্ষু', 'ছানি', 'গ্লুকোমা', 'chokh', 'chani'],
  ['dental', 'dentist', 'tooth', 'teeth', 'braces', 'orthodontics', 'root canal', 'gum', 'দাঁত', 'ডেন্টাল', 'ব্রেসেস', 'মাড়ি', 'dat'],
  ['gastric', 'gastro', 'gastroenterology', 'ulcer', 'acidity', 'reflux', 'ibs', 'stomach', 'liver', 'hepatology', 'jaundice', 'fatty liver', 'gallbladder', 'pancreas', 'endoscopy', 'colonoscopy', 'constipation', 'গ্যাস্ট্রিক', 'গ্যাস', 'আলসার', 'পাকস্থলী', 'পেট', 'লিভার', 'যকৃৎ', 'জন্ডিস', 'পিত্তথলি', 'হেপাটাইটিস', 'কোষ্ঠকাঠিন্য', 'রক্তবমি', 'pet betha', 'jondis'],
  ['neuro', 'neurology', 'neuromedicine', 'neurosurgery', 'brain', 'stroke', 'migraine', 'headache', 'vertigo', 'dizziness', 'epilepsy', 'seizure', 'nerve', 'নিউরো', 'ব্রেন', 'স্ট্রোক', 'মাথা ব্যথা', 'মাথা ঘোরা', 'মাইগ্রেন', 'মৃগী', 'খিঁচুনি', 'স্নায়ু', 'matha betha', 'khichuni'],
  ['lung', 'chest medicine', 'pulmonology', 'asthma', 'copd', 'pneumonia', 'tb', 'tuberculosis', 'cough', 'breathing', 'thoracic', 'ফুসফুস', 'বক্ষব্যাধি', 'হাঁপানি', 'অ্যাজমা', 'শ্বাসকষ্ট', 'কাশি', 'যক্ষ্মা', 'নিউমোনিয়া', 'hapani', 'shashkosto', 'kashi'],
  ['piles', 'hemorrhoids', 'fissure', 'fistula', 'colorectal', 'breast', 'hernia', 'appendix', 'appendicitis', 'laparoscopy', 'surgery', 'পাইলস', 'অর্শ', 'ফিশার', 'ফিস্টুলা', 'মলদ্বার', 'স্তন', 'হার্নিয়া', 'অ্যাপেনডিক্স', 'সার্জারি', 'অপারেশন', 'orsho'],
  ['mental', 'psychiatry', 'depression', 'anxiety', 'sleep', 'insomnia', 'ocd', 'addiction', 'sexual', 'মনোরোগ', 'মানসিক', 'বিষণ্নতা', 'দুশ্চিন্তা', 'ঘুম', 'অনিদ্রা', 'সেক্সুয়াল', 'monorog', 'ghum'],
  ['cancer', 'oncology', 'tumor', 'chemo', 'chemotherapy', 'blood', 'haematology', 'hematology', 'anemia', 'thalassemia', 'leukemia', 'ক্যান্সার', 'টিউমার', 'কেমো', 'রক্ত', 'রক্তশূন্যতা', 'রক্তস্বল্পতা', 'থ্যালাসেমিয়া'],
  ['burn', 'plastic', 'scar', 'cleft', 'cosmetic', 'varicose', 'vascular', 'পোড়া', 'প্লাস্টিক', 'দাগ', 'ভেরিকোজ', 'রক্তনালী'],
  ['fever', 'dengue', 'typhoid', 'chikungunya', 'medicine', 'জ্বর', 'ডেঙ্গু', 'টাইফয়েড', 'চিকুনগুনিয়া', 'মেডিসিন', 'দুর্বলতা', 'jor'],
  ['nutrition', 'diet', 'dietitian', 'food', 'obesity', 'weight', 'পুষ্টি', 'খাদ্য', 'ডায়েট', 'ওজন', 'পুষ্টিবিদ'],
];

export function getTokenVariants(token: string): string[] {
  const variants = new Set<string>([token]);
  for (const group of MEDICAL_SYNONYM_GROUPS) {
    const matched = group.some(
      (term) => term === token || (token.length >= 3 && (term.includes(token) || token.includes(term)))
    );
    if (matched) {
      for (const term of group) {
        variants.add(term);
      }
    }
  }
  return Array.from(variants);
}

export interface QuickSearchTopic {
  id: string;
  labelBn: string;
  labelEn: string;
  query: string;
}

export const QUICK_SEARCH_TOPICS: QuickSearchTopic[] = [
  { id: 'cardio', labelBn: 'হৃদরোগ / বুক ব্যথা', labelEn: 'Heart / Chest Pain', query: 'বুক ব্যথা' },
  { id: 'medicine', labelBn: 'জ্বর / মেডিসিন', labelEn: 'Fever / Medicine', query: 'জ্বর' },
  { id: 'endo', labelBn: 'ডায়াবেটিস ও থাইরয়েড', labelEn: 'Diabetes & Thyroid', query: 'ডায়াবেটিস' },
  { id: 'gynae', labelBn: 'গাইনি ও প্রসূতি', labelEn: 'Gynae & Pregnancy', query: 'গাইনি' },
  { id: 'child', labelBn: 'শিশু ও নবজাতক', labelEn: 'Child & Newborn', query: 'শিশু' },
  { id: 'gastro', labelBn: 'গ্যাস্ট্রিক ও লিভার', labelEn: 'Gastric & Liver', query: 'গ্যাস্ট্রিক' },
  { id: 'ortho', labelBn: 'হাড় ও কোমর ব্যথা', labelEn: 'Bone & Back Pain', query: 'কোমর' },
  { id: 'skin', labelBn: 'চর্ম ও এলার্জি', labelEn: 'Skin & Allergy', query: 'চর্ম' },
  { id: 'kidney', labelBn: 'কিডনি ও প্রস্রাব', labelEn: 'Kidney & Urology', query: 'কিডনি' },
  { id: 'ent', labelBn: 'নাক-কান-গলা', labelEn: 'ENT', query: 'নাক' },
  { id: 'neuro', labelBn: 'মাথা ব্যথা / স্ট্রোক', labelEn: 'Stroke / Headache', query: 'স্ট্রোক' },
  { id: 'chest', labelBn: 'হাঁপানি ও শ্বাসকষ্ট', labelEn: 'Asthma / Breathing', query: 'শ্বাসকষ্ট' },
];

export interface SearchLookupContext {
  departments: Map<string, Department>;
  specialists: Map<string, Specialist>;
  buildings: Map<string, Building>;
}

export function buildSearchContext(
  departments: Department[],
  specialists: Specialist[],
  buildings: Building[]
): SearchLookupContext {
  return {
    departments: new Map(departments.map((d) => [d.id, d])),
    specialists: new Map(specialists.map((s) => [s.id, s])),
    buildings: new Map(buildings.map((b) => [b.id, b])),
  };
}

export function scoreDoctorMatch(
  doc: Doctor,
  rawQuery: string,
  ctx: SearchLookupContext
): number {
  const normalizedQuery = normalizeSearchText(rawQuery);
  if (!normalizedQuery) return 1;

  const dept = ctx.departments.get(doc.departmentId);
  const spec = ctx.specialists.get(doc.specialistId);
  const bld = ctx.buildings.get(doc.buildingId);

  const nameHay = normalizeSearchText(`${doc.nameBn} ${doc.nameEn} ${doc.doctorCode}`);
  const conditionsHay = normalizeSearchText(
    `${doc.treatedConditionsBn || ''} ${doc.treatedConditionsEn || ''}`
  );
  const specialtyHay = normalizeSearchText(
    `${dept?.nameBn || ''} ${dept?.nameEn || ''} ${dept?.descriptionBn || ''} ${dept?.descriptionEn || ''} ${spec?.titleBn || ''} ${spec?.titleEn || ''}`
  );
  const detailsHay = normalizeSearchText(
    `${doc.degrees} ${doc.designationBn} ${doc.designationEn} ${doc.workPlace || ''} ${doc.freshVisitFee || ''} ${doc.followUpVisitFee || ''} ${doc.reportVisitFee || ''} ${doc.shiftLabel || ''} ${doc.roomNumber} ${doc.liftLevel || ''} ${doc.roomExt || ''} ${doc.attnExt || ''} ${doc.doctorMobile || ''} ${doc.serialPhone} ${doc.chamberOffNotice || ''} ${bld?.nameBn || ''} ${bld?.nameEn || ''} ${doc.notesBn} ${doc.notesEn}`
  );

  const fullHay = `${nameHay} ${specialtyHay} ${conditionsHay} ${detailsHay}`;

  // Fast direct phrase boost
  let score = 0;
  if (nameHay.includes(normalizedQuery)) score += 120;
  if (conditionsHay.includes(normalizedQuery)) score += 90;
  if (specialtyHay.includes(normalizedQuery)) score += 80;
  if (detailsHay.includes(normalizedQuery)) score += 45;

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  if (tokens.length === 0) return 1;

  for (const token of tokens) {
    const variants = getTokenVariants(token);
    let tokenMatched = false;

    for (const v of variants) {
      const isDirect = v === token;
      const weightBoost = isDirect ? 1 : 0.7;

      if (nameHay.includes(v)) {
        score += Math.round(50 * weightBoost);
        tokenMatched = true;
      } else if (conditionsHay.includes(v)) {
        score += Math.round(42 * weightBoost);
        tokenMatched = true;
      } else if (specialtyHay.includes(v)) {
        score += Math.round(35 * weightBoost);
        tokenMatched = true;
      } else if (fullHay.includes(v)) {
        score += Math.round(20 * weightBoost);
        tokenMatched = true;
      }
    }

    if (!tokenMatched) {
      return 0;
    }
  }

  return Math.max(score, 1);
}
