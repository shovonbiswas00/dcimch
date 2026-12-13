import { Building, Chamber, Department, Doctor, DoctorLeave, SerialContact, Specialist, WeeklySchedule } from '../types';

export interface RawScheduleSlot {
  days: number[]; // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  start: string;
  end: string;
  bhaban?: 'bld-1' | 'bld-2' | 'bld-3' | 'bld-4';
  room?: string;
  lift?: string;
  labelBn: string;
  labelEn: string;
}

export interface RawLeaveSpec {
  startDate: string;
  endDate: string;
  isIndefinite?: boolean;
  reasonBn: string;
  reasonEn: string;
}

export interface RawDoctorEntry {
  deptCode: string;
  shift: 'Morning' | 'Evening' | 'Morning & Evening';
  nameEn: string;
  nameBn?: string;
  designationBn?: string;
  designationEn?: string;
  specialtyEn: string;
  specialtyBn?: string;
  degrees: string;
  workPlace: string;
  freshVisit: string;
  followUpVisit?: string;
  reportVisit?: string;
  roomExt?: string;
  attnExt?: string;
  doctorMobile?: string;
  chamberOffNotice?: string;
  bhaban: 'bld-1' | 'bld-2' | 'bld-3' | 'bld-4';
  room: string;
  lift: string;
  serialPhone?: string;
  treatedConditionsBn?: string;
  treatedConditionsEn?: string;
  notesEn?: string;
  notesBn?: string;
  leaveSpec?: RawLeaveSpec;
  slots: RawScheduleSlot[];
}

export const REAL_BUILDINGS: Building[] = [
  { id: 'bld-1', nameBn: 'ভবন ১ (Bhaban 1)', nameEn: 'Bhaban 1', floors: ['Lift -2', 'Lift -1', 'Lift 1', 'Lift 2', 'Lift 3', 'Lift 10'] },
  { id: 'bld-2', nameBn: 'ভবন ২ (Bhaban 2)', nameEn: 'Bhaban 2', floors: ['Lift -1', 'Lift 1', 'Lift 2'] },
  { id: 'bld-3', nameBn: 'ভবন ৩ (Bhaban 3)', nameEn: 'Bhaban 3', floors: ['Lift 1', 'Lift 2'] },
  { id: 'bld-4', nameBn: 'ভবন ৪ (Bhaban 4)', nameEn: 'Bhaban 4', floors: ['Lift 1', 'Lift 2', 'Lift 3', 'Lift 5'] },
];

export const REAL_DEPARTMENTS: Department[] = [
  { id: 'dept-med', code: 'MED', nameBn: 'Medicine (মেডিসিন বিভাগ)', nameEn: 'Medicine (মেডিসিন)', descriptionBn: 'জ্বর, ডায়াবেটিস, উচ্চ রক্তচাপ ও অভ্যন্তরীণ রোগ চিকিৎসা', descriptionEn: 'Internal Medicine, Rheumatology & Critical Care' },
  { id: 'dept-card', code: 'CARD', nameBn: 'Cardiology (হৃদরোগ বিভাগ)', nameEn: 'Cardiology (হৃদরোগ)', descriptionBn: 'হৃদরোগ, উচ্চ রক্তচাপ ও ডায়াবেটোলজি চিকিৎসা', descriptionEn: 'Cardiology, Hypertension & Diabetology' },
  { id: 'dept-gyn', code: 'GYN', nameBn: 'Gynecology & Obs (গাইনি ও প্রসূতি)', nameEn: 'Gynecology & Obs (গাইনি ও প্রসূতি)', descriptionBn: 'প্রসূতি, স্ত্রীরোগ, বন্ধ্যাত্ব ও ল্যাপারোস্কপি', descriptionEn: 'Obs, Gynae, Infertility & Oncology' },
  { id: 'dept-ped', code: 'PED', nameBn: 'Paediatrics (শিশু ও নবজাতক)', nameEn: 'Paediatrics (শিশু ও নবজাতক)', descriptionBn: 'নবজাতক ও শিশু রোগ বিশেষজ্ঞ', descriptionEn: 'Neonate, Infant & Child Health' },
  { id: 'dept-gast', code: 'GAST', nameBn: 'Gastroenterology & Hepatology (গ্যাস্ট্রো ও লিভার)', nameEn: 'Gastroenterology & Hepatology (গ্যাস্ট্রো ও লিভার)', descriptionBn: 'পাকস্থলী, গ্যাস্ট্রিক, লিভার ও পরিপাকতন্ত্র', descriptionEn: 'Gastrointestinal & Liver Diseases' },
  { id: 'dept-endo', code: 'ENDO', nameBn: 'Endocrinology & Diabetology (ডায়াবেটিস ও হরমোন)', nameEn: 'Endocrinology & Diabetology (ডায়াবেটিস ও হরমোন)', descriptionBn: 'ডায়াবেটিস, থাইরয়েড ও হরমোন চিকিৎসা', descriptionEn: 'Diabetes, Thyroid & Hormone Disorders' },
  { id: 'dept-surg', code: 'SURG', nameBn: 'General Surgery (জেনারেল সার্জারি)', nameEn: 'General Surgery (জেনারেল সার্জারি)', descriptionBn: 'জেনারেল, ব্রেস্ট, কলোরেক্টাল ও ল্যাপারোস্কপিক সার্জারি', descriptionEn: 'General, Breast, Colorectal & Laparoscopy' },
  { id: 'dept-orth', code: 'ORTH', nameBn: 'Orthopedics Surgery (হাড় ও জয়েন্ট)', nameEn: 'Orthopedics Surgery (হাড় ও জয়েন্ট)', descriptionBn: 'হাড় ভাঙা, জয়েন্ট, স্পাইন ও ট্রমা সার্জারি', descriptionEn: 'Orthopedics, Spine, Arthroscopy & Trauma' },
  { id: 'dept-ent', code: 'ENT', nameBn: 'ENT (নাক, কান ও গলা)', nameEn: 'ENT (নাক, কান ও গলা)', descriptionBn: 'নাক, কান, গলা ও হেড-নেক সার্জারি', descriptionEn: 'ENT & Head-Neck Surgery' },
  { id: 'dept-derm', code: 'DERM', nameBn: 'Dermatology & Skin (চর্ম ও যৌন রোগ)', nameEn: 'Dermatology & Skin (চর্ম ও যৌন রোগ)', descriptionBn: 'চর্ম, এলার্জি, লেজার ও যৌন রোগ', descriptionEn: 'Skin, Venereal, Laser & Allergy' },
  { id: 'dept-neph', code: 'NEPH', nameBn: 'Nephrology (কিডনি মেডিসিন)', nameEn: 'Nephrology (কিডনি মেডিসিন)', descriptionBn: 'কিডনি ও উচ্চ রক্তচাপ চিকিৎসা', descriptionEn: 'Kidney Diseases & Hypertension' },
  { id: 'dept-neur', code: 'NEUR', nameBn: 'Neurology (স্নায়ুরোগ)', nameEn: 'Neurology (স্নায়ুরোগ)', descriptionBn: 'নিউরোমেডিসিন, স্ট্রোক ও মাথা ব্যথা', descriptionEn: 'Neurology & Neuromedicine' },
  { id: 'dept-chest', code: 'CHES', nameBn: 'Chest Medicine (বক্ষব্যাধি ও হাঁপানি)', nameEn: 'Chest Medicine (বক্ষব্যাধি ও হাঁপানি)', descriptionBn: 'শ্বাসতন্ত্র, অ্যাজমা ও থোরাসিক সার্জারি', descriptionEn: 'Respiratory Medicine & Thoracic Surgery' },
  { id: 'dept-urol', code: 'UROL', nameBn: 'Urology Surgery (ইউরোলজি ও মূত্রনালী)', nameEn: 'Urology Surgery (ইউরোলজি ও মূত্রনালী)', descriptionBn: 'কিডনি, মূত্রনালী, প্রোস্টেট ও এন্ডোইউরোলজি', descriptionEn: 'Urology, Endourology & Andrology' },
  { id: 'dept-eye', code: 'EYE', nameBn: 'Ophthalmology / Eye (চক্ষু বিভাগ)', nameEn: 'Ophthalmology / Eye (চক্ষু বিভাগ)', descriptionBn: 'চোখের ছানি, গ্লুকোমা ও ফ্যাকো সার্জারি', descriptionEn: 'Glaucoma & Phaco Surgery' },
  { id: 'dept-colo', code: 'COLO', nameBn: 'Colorectal & Laparoscopy (কলোরেক্টাল ও পাইলস)', nameEn: 'Colorectal & Laparoscopy (কলোরেক্টাল ও পাইলস)', descriptionBn: 'পাইলস, ফিশার, ফিস্টুলা ও পেলভিক ফ্লোর সার্জারি', descriptionEn: 'Colorectal, Breast & Pelvic Floor Surgery' },
  { id: 'dept-phys', code: 'PHYS', nameBn: 'Physical Medicine & Physio (বাত, ব্যথা ও ফিজিও)', nameEn: 'Physical Medicine & Physio (বাত, ব্যথা ও ফিজিও)', descriptionBn: 'বাত, ব্যথা, প্যারালাইসিস ও পুনর্বাসন চিকিৎসা', descriptionEn: 'Physical Medicine & Rehabilitation' },
  { id: 'dept-dent', code: 'DENT', nameBn: 'Dental Surgery (দাঁত ও অর্থোডন্টিক্স)', nameEn: 'Dental Surgery (দাঁত ও অর্থোডন্টিক্স)', descriptionBn: 'দাঁত, মাড়ি ও অর্থোডন্টিক্স সার্জারি', descriptionEn: 'Dentistry & Orthodontics' },
  { id: 'dept-psyc', code: 'PSYC', nameBn: 'Psychiatry (মনোরোগ বিভাগ)', nameEn: 'Psychiatry (মনোরোগ বিভাগ)', descriptionBn: 'মানসিক স্বাস্থ্য, অনিদ্রা ও সেক্সুয়াল মেডিসিন', descriptionEn: 'Psychiatry & Mental Health' },
  { id: 'dept-nsurg', code: 'NSUR', nameBn: 'Neuro Surgery (ব্রেইন ও স্পাইন সার্জারি)', nameEn: 'Neuro Surgery (ব্রেইন ও স্পাইন সার্জারি)', descriptionBn: 'ব্রেইন টিউমার ও স্পাইন সার্জারি', descriptionEn: 'Brain & Spine Surgery' },
  { id: 'dept-hpb', code: 'HPB', nameBn: 'Hepatobiliary & Pancreatic (লিভার ও পিত্তথলি সার্জারি)', nameEn: 'Hepatobiliary & Pancreatic (লিভার ও পিত্তথলি সার্জারি)', descriptionBn: 'লিভার, পিত্তথলি ও অগ্ন্যাশয় সার্জারি', descriptionEn: 'General & Hepatobiliary Surgery' },
  { id: 'dept-onc', code: 'ONC', nameBn: 'Oncology (ক্যান্সার বিভাগ)', nameEn: 'Oncology (ক্যান্সার বিভাগ)', descriptionBn: 'মেডিকেল ও সার্জিক্যাল অনকোলজি', descriptionEn: 'Clinical & Surgical Oncology' },
  { id: 'dept-haem', code: 'HAEM', nameBn: 'Haematology (রক্তরোগ বিভাগ)', nameEn: 'Haematology (রক্তরোগ বিভাগ)', descriptionBn: 'রক্তরোগ ও থ্যালাসেমিয়া বিশেষজ্ঞ', descriptionEn: 'Blood Disorders & Thalassemia' },
  { id: 'dept-cneph', code: 'CNEP', nameBn: 'Child Nephrology (শিশু কিডনি রোগ)', nameEn: 'Child Nephrology (শিশু কিডনি রোগ)', descriptionBn: 'শিশুদের কিডনি ও প্রস্রাবের রোগ', descriptionEn: 'Pediatric Kidney Medicine' },
  { id: 'dept-chaem', code: 'CHAE', nameBn: 'Child Haematology & Oncology (শিশু রক্তরোগ ও ক্যান্সার)', nameEn: 'Child Haematology & Oncology (শিশু রক্তরোগ ও ক্যান্সার)', descriptionBn: 'শিশু রক্তরোগ, থ্যালাসেমিয়া ও ক্যান্সার', descriptionEn: 'Paediatric Haematology & Oncology' },
  { id: 'dept-psurg', code: 'PSUR', nameBn: 'Paediatric Surgery (শিশু সার্জারি)', nameEn: 'Paediatric Surgery (শিশু সার্জারি)', descriptionBn: 'শিশু ও নবজাতক সার্জারি', descriptionEn: 'Pediatric & Neonatal Surgery' },
  { id: 'dept-plast', code: 'PLAS', nameBn: 'Plastic & Aesthetic Surgery (প্লাস্টিক ও বার্ন সার্জারি)', nameEn: 'Plastic & Aesthetic Surgery (প্লাস্টিক ও বার্ন সার্জারি)', descriptionBn: 'প্লাস্টিক, বার্ন ও কসমেটিক সার্জারি', descriptionEn: 'Plastic, Burn & Reconstructive Surgery' },
  { id: 'dept-vasc', code: 'VASC', nameBn: 'Vascular Surgery (রক্তনালী সার্জারি)', nameEn: 'Vascular Surgery (রক্তনালী সার্জারি)', descriptionBn: 'রক্তনালী, ভেরিকোজ ভেইন ও হার্ট সার্জারি', descriptionEn: 'Vascular & Cardiac Surgery' },
  { id: 'dept-nutr', code: 'NUTR', nameBn: 'Food & Nutrition (খাদ্য ও পুষ্টি বিজ্ঞান)', nameEn: 'Food & Nutrition (খাদ্য ও পুষ্টি বিজ্ঞান)', descriptionBn: 'ডায়েট, ডায়াবেটিক খাদ্য, ওজন নিয়ন্ত্রণ ও পুষ্টি পরামর্শ', descriptionEn: 'Clinical Dietetics, Diabetic Diet & Nutrition Science' },
];

const HOTLINE_NUMBER = '10651';
const FULL_HOTLINE_NUMBER = '09610910651';

const DEPT_PHONE_MAP: Record<string, string> = {
  CARD: FULL_HOTLINE_NUMBER,
  DERM: FULL_HOTLINE_NUMBER,
  ENDO: FULL_HOTLINE_NUMBER,
  ENT: FULL_HOTLINE_NUMBER,
  HPB: FULL_HOTLINE_NUMBER,
  GAST: FULL_HOTLINE_NUMBER,
  GYN: FULL_HOTLINE_NUMBER,
  HAEM: FULL_HOTLINE_NUMBER,
  MED: FULL_HOTLINE_NUMBER,
  PHYS: FULL_HOTLINE_NUMBER,
  NEPH: FULL_HOTLINE_NUMBER,
  NEUR: FULL_HOTLINE_NUMBER,
  NSUR: FULL_HOTLINE_NUMBER,
  ONC: FULL_HOTLINE_NUMBER,
  EYE: FULL_HOTLINE_NUMBER,
  ORTH: FULL_HOTLINE_NUMBER,
  PED: FULL_HOTLINE_NUMBER,
  CNEP: FULL_HOTLINE_NUMBER,
  CHAE: FULL_HOTLINE_NUMBER,
  PSUR: FULL_HOTLINE_NUMBER,
  PLAS: FULL_HOTLINE_NUMBER,
  PSYC: FULL_HOTLINE_NUMBER,
  CHES: FULL_HOTLINE_NUMBER,
  SURG: FULL_HOTLINE_NUMBER,
  COLO: '01409967444',
  UROL: FULL_HOTLINE_NUMBER,
  VASC: FULL_HOTLINE_NUMBER,
  DENT: FULL_HOTLINE_NUMBER,
  NUTR: FULL_HOTLINE_NUMBER,
};

export const REAL_SERIAL_CONTACTS: SerialContact[] = [
  { id: 'sc-hotline', labelBn: 'DCIMCH হটলাইন (০৯৬১০৯১০৬৫১)', labelEn: 'DCIMCH Central Hotline (09610910651)', phone: FULL_HOTLINE_NUMBER, departmentId: 'dept-med', notesBn: 'কেন্দ্রীয় কল সেন্টার হটলাইন — সাধারণ সিরিয়াল ও তথ্যের জন্য', notesEn: 'Central Call Centre Hotline for general doctor serials and hospital info' },
  { id: 'sc-hotline-short', labelBn: 'শর্ট কোড ১০৬৫১ (বাকি সকল ডাক্তার)', labelEn: 'Short Code 10651 (All Other Doctors)', phone: HOTLINE_NUMBER, departmentId: 'dept-med', notesBn: 'আলাদা নম্বর না থাকা বাকি সকল ডাক্তারের সিরিয়ালের জন্য ১০৬৫১', notesEn: 'Dial 10651 for all remaining doctors without a dedicated serial line' },
  { id: 'sc-ambulance-milon', labelBn: 'অ্যাম্বুলেন্স সার্ভিস — মিলন ড্রাইভার', labelEn: 'Ambulance Service — Milon Driver', phone: '01409967531', departmentId: 'dept-med', notesBn: '২৪ ঘণ্টা জরুরি অ্যাম্বুলেন্স সেবার জন্য সরাসরি মিলন ড্রাইভারকে কল করুন', notesEn: 'Direct line for Milon Driver — 24/7 DCIMCH Ambulance Service' },
  { id: 'sc-mbbs-admission', labelBn: 'এমবিবিএস ভর্তি অফিস (MBBS Admission)', labelEn: 'MBBS Admission Office', phone: '01409967343', departmentId: 'dept-med', notesBn: 'ঢাকা সেন্ট্রাল ইন্টারন্যাশনাল মেডিকেল কলেজ MBBS ভর্তি তথ্য', notesEn: 'Dhaka Central International Medical College MBBS Admission desk' },
  { id: 'sc-nursing-1', labelBn: 'নার্সিং কলেজ (লাইন ১)', labelEn: 'Nursing College (Line 1)', phone: '01409967400', departmentId: 'dept-med', notesBn: 'নার্সিং কলেজ ভর্তি ও একাডেমিক তথ্য ডেস্ক', notesEn: 'Nursing College admission & academic information desk' },
  { id: 'sc-nursing-2', labelBn: 'নার্সিং কলেজ (লাইন ২)', labelEn: 'Nursing College (Line 2)', phone: '01409967476', departmentId: 'dept-med', notesBn: 'নার্সিং কলেজ বিকল্প যোগাযোগ নম্বর', notesEn: 'Nursing College alternate contact desk' },
  { id: 'sc-colorectal-all', labelBn: 'সকল কলোরেক্টাল ডাক্তার সিরিয়াল', labelEn: 'All Colorectal Doctors Serial', phone: '01409967444', departmentId: 'dept-colo', notesBn: 'কলোরেক্টাল ও ল্যাপারোস্কপি বিভাগের সকল ডাক্তারের সিরিয়াল ডেস্ক', notesEn: 'Dedicated serial desk for all Colorectal & Laparoscopy specialists' },
  { id: 'sc-doc-saika', labelBn: 'ডা. সাইকা শাহীদ (গাইনি — হালিমা)', labelEn: 'Dr. Saika Shaheed (Gynae — Halima)', phone: '01763100567', departmentId: 'dept-gyn', notesBn: 'সোম ও বৃহস্পতিবার সকাল ১০:০০ – ১১:০০টা এবং নিয়মিত চেম্বার সিরিয়াল', notesEn: 'Mon & Thurs 10:00 – 11:00 am & regular chamber serials' },
  { id: 'sc-doc-tanjida', labelBn: 'ডা. তানজিদা (ফিজিও)', labelEn: 'Dr. Tanjida (Physio)', phone: '01785087916', departmentId: 'dept-phys', notesBn: 'ফিজিওথেরাপি ও ফিজিক্যাল মেডিসিন সিরিয়াল', notesEn: 'Physical Medicine & Physiotherapy serial desk' },
  { id: 'sc-doc-sourov', labelBn: 'অধ্যাপক ডা. সোহরাব হোসেন সৌরভ (ইউরোলজি)', labelEn: 'Prof. Dr. Shohrab Hossain Sourav (Urology)', phone: '01306443133', departmentId: 'dept-urol', notesBn: 'ইউরোলজি সরাসরি সিরিয়াল নম্বর', notesEn: 'Urology direct serial' },
  { id: 'sc-doc-fazal-1', labelBn: 'অধ্যাপক ডা. মো. ফজল নাসের (ইউরোলজি — নম্বর ১)', labelEn: 'Prof. Dr. Md. Fazal Naser (Urology — Line 1)', phone: '01409967330', departmentId: 'dept-urol', notesBn: 'প্রাথমিক সিরিয়াল নম্বর', notesEn: 'Primary serial line' },
  { id: 'sc-doc-fazal-2', labelBn: 'অধ্যাপক ডা. মো. ফজল নাসের (ইউরোলজি — নম্বর ২)', labelEn: 'Prof. Dr. Md. Fazal Naser (Urology — Line 2)', phone: '01314882833', departmentId: 'dept-urol', notesBn: 'দ্বিতীয় সিরিয়াল নম্বর', notesEn: 'Secondary serial line' },
  { id: 'sc-doc-adil', labelBn: 'ডা. মোস্তফা আদিল (মেডিসিন)', labelEn: 'Assoc. Prof. Dr. Mostofa Adil (Medicine)', phone: '01346751510', departmentId: 'dept-med', notesBn: 'মেডিসিন ও ডায়াবেটিস সিরিয়াল', notesEn: 'Medicine & Endocrinology serial' },
  { id: 'sc-doc-helena', labelBn: 'অধ্যাপক ডা. হেলেনা বেগম (শিশু — মিতু)', labelEn: 'Prof. Dr. Helena Begum (Child — Mitu)', phone: '01707956311', departmentId: 'dept-ped', notesBn: 'শিশু রোগ সিরিয়াল', notesEn: 'Paediatrics serial' },
  { id: 'sc-doc-shirin', labelBn: 'অধ্যাপক ডা. শিরিন আক্তার (গাইনি)', labelEn: 'Prof. Dr. Shirin Akhter (Gynae)', phone: '01400399504', departmentId: 'dept-gyn', notesBn: 'গাইনি ও প্রসূতি সিরিয়াল', notesEn: 'Obs & Gynae serial' },
  { id: 'sc-doc-jinnat', labelBn: 'ডা. জিন্নাত আরা ইসলাম (গাইনি)', labelEn: 'Assoc. Prof. Dr. Jinnat Ara (Gynae)', phone: '01314387155', departmentId: 'dept-gyn', notesBn: 'গাইনি সিরিয়াল', notesEn: 'Obs & Gynae serial' },
  { id: 'sc-doc-roksana', labelBn: 'ডা. রোকসানা আফরোজ (ইউরোলজি ও সার্জারি)', labelEn: 'Asst. Prof. Dr. Roksana Afroj (Urology/Surgery)', phone: '01973470844', departmentId: 'dept-urol', notesBn: 'সার্জারি ও ইউরোলজি সিরিয়াল', notesEn: 'Surgery & Urology serial' },
  { id: 'sc-doc-marium', labelBn: 'অধ্যাপক ডা. মরিয়ম বেগম (শিশু — মাসুদ)', labelEn: 'Prof. Dr. Marium Begum (Child — Masud)', phone: '01710070691', departmentId: 'dept-ped', notesBn: 'শিশু ও নবজাতক সিরিয়াল', notesEn: 'Child & Paediatrics serial' },
  { id: 'sc-doc-karim', labelBn: 'অধ্যাপক ডা. করিম রেজা (অর্থোপেডিক্স — শামীম/রোমানা)', labelEn: 'Prof. Dr. Karim Reza (Ortho — Shamim/Romana)', phone: '01315895018', departmentId: 'dept-orth', notesBn: 'স্পাইন ও অর্থো সিরিয়াল', notesEn: 'Spine & Orthopedics serial' },
  { id: 'sc-doc-yousuf', labelBn: 'ডা. আব্দুল্লাহ আল ইউসুফ (গ্যাস্ট্রো)', labelEn: 'Assoc. Prof. Dr. Abdullah Al Yeusuf (Gastro)', phone: '01728880645', departmentId: 'dept-gast', notesBn: 'গ্যাস্ট্রো ও লিভার সিরিয়াল', notesEn: 'Gastroenterology & Hepatology serial' },
  { id: 'sc-doc-rashidul-chest', labelBn: 'অধ্যাপক ডা. রাশিদুল হাসান (বক্ষব্যাধি)', labelEn: 'Prof. Dr. Rashidul Hasan (Chest Medicine)', phone: '01733480107', departmentId: 'dept-chest', notesBn: 'বিকল্প নম্বর: 01785777799 (বিকাল ৪:৩০)', notesEn: 'Alternate: 01785777799 (4:30pm)' },
  { id: 'sc-doc-osman', labelBn: 'ডা. এম. ওসমান গণি (মেডিসিন — সাথী)', labelEn: 'Assoc. Prof. Dr. M. Osman Gani (Medicine — Shati)', phone: '01781718889', departmentId: 'dept-med', notesBn: 'মেডিসিন, ডায়াবেটিস ও এলার্জি সিরিয়াল', notesEn: 'Internal Medicine & Rheumatology serial' },
  { id: 'sc-doc-idris', labelBn: 'অধ্যাপক ডা. এস.এম ইদ্রিস আলী (অর্থোপেডিক্স)', labelEn: 'Prof. Dr. S.M Idris Ali (Orthopedics)', phone: '01731093879', departmentId: 'dept-orth', notesBn: 'অর্থোপেডিক্স সিরিয়াল', notesEn: 'Orthopedics direct serial' },
  { id: 'sc-doc-asim-popy', labelBn: 'ডা. অসীম সাহা / ডা. সাবিহা পপি (গাইনি)', labelEn: 'Dr. Asim Saha / Dr. Sabiha Popy (Gynae)', phone: '01622446662', departmentId: 'dept-gyn', notesBn: 'সন্ধ্যার গাইনি সিরিয়াল অ্যাটেনডেন্ট', notesEn: 'Evening Gynae serial attendant' },
  { id: 'sc-doc-ekram', labelBn: 'মো. একরাম (কিডনি / অনকোলজি / বক্ষব্যাধি)', labelEn: 'Md. Ekram (Nephrology / Oncology / Chest)', phone: '01409137419', departmentId: 'dept-neph', notesBn: 'বিকল্প নম্বর: 01913342823', notesEn: 'Alternate: 01913342823' },
  { id: 'sc-doc-shahid-direct', labelBn: 'অধ্যাপক ডা. মো. শহিদ উল্লাহ (চর্ম — সরাসরি)', labelEn: 'Prof. Dr. Md. Shahid Ullah (Skin — Direct)', phone: '01911400388', departmentId: 'dept-derm', notesBn: 'রোগী কল করলে সরাসরি ডাক্তারের নম্বর দিন', notesEn: 'Direct mobile for appointments' },
  { id: 'sc-doc-rashidul-nsur', labelBn: 'সহকারী অধ্যাপক ডা. মো. রাশিদুল হাসান (নিউরোসার্জারি — সরাসরি)', labelEn: 'Asst. Prof. Dr. Md. Rashidul Hasan (Neuro Surgery — Direct)', phone: '01718202878', departmentId: 'dept-nsurg', notesBn: 'রোগী কল করলে সরাসরি ডাক্তারের নম্বর দিন', notesEn: 'Direct mobile for appointments' },
  { id: 'sc-yusuf-vai', labelBn: 'ইউসুফ ভাই (কল সেন্টার · ৫০৫)', labelEn: 'Yusuf Vai (Call Centre · 505)', phone: '01409967580', departmentId: 'dept-med', notesBn: 'কল সেন্টার ও হাসপাতাল সমন্বয় যোগাযোগ (এক্সটেনশন ৫০৫)', notesEn: 'Call Centre & hospital coordination contact (Ext. 505)' },
];

export const RAW_DOCTORS: RawDoctorEntry[] = [
  {
    "deptCode": "MED",
    "shift": "Morning",
    "nameEn": "Prof. Dr. Md. GKM Shahiduzzaman",
    "nameBn": "অধ্যাপক ডা. মো. জি.কে.এম শহীদুজ্জামান",
    "specialtyEn": "Internal Medicine",
    "degrees": "MBBS (Dhaka), FCPS (Medicine), FACP (USA), Professor & Head, Dept. of Medicine. Medicine Specialist.",
    "workPlace": "DCIMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "500 =",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "T 215",
    "doctorMobile": "01711841899",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "309",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "09:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  },
  {
    "deptCode": "MED",
    "shift": "Morning & Evening",
    "nameEn": "Assoc. Prof. Dr. Md. Monoarul Alam",
    "nameBn": "সহযোগী অধ্যাপক ডা. মো. মনোয়ারুল আলম",
    "specialtyEn": "Internal Medicine & Critical Care Medicine",
    "degrees": "MBBS, FCPS (Medicine), MACP (USA), Special Trained in Rheumatology. Associate Professor, Dept. of Medicine. Medicine & Critical Care Medicine Specialist.",
    "workPlace": "DCIMCH",
    "freshVisit": "M - 700 = E - 800 =",
    "followUpVisit": "500 = For 30 Days",
    "reportVisit": "300 = For 7 Days",
    "roomExt": "212",
    "attnExt": "T 218",
    "doctorMobile": "01722091242",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "319",
    "lift": "Lift 2",
    "serialPhone": "01780147246",
    "notesEn": "Alternate Serial: 01575428859",
    "notesBn": "বিকল্প সিরিয়াল নম্বর: 01575428859",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          0,
          1,
          2,
          4
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "MED",
    "shift": "Morning & Evening",
    "nameEn": "Asst. Prof. Dr. Atiya Ferdous",
    "nameBn": "সহকারী অধ্যাপক ডা. আতিয়া ফেরদৌস",
    "specialtyEn": "Medicine",
    "degrees": "MBBS, FCPS (Medicine), Assistant Professor, Department of Medicine",
    "workPlace": "DCIMCH",
    "freshVisit": "M - 500 = E - 600 =",
    "followUpVisit": "300 =",
    "reportVisit": "Free with in (3 days)",
    "roomExt": "",
    "attnExt": "T218",
    "doctorMobile": "01734475781",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "312",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "18:30",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "MED",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Meherunnesa",
    "nameBn": "অধ্যাপক ডা. মেহেরুন্নেসা",
    "specialtyEn": "Internal Medicine",
    "degrees": "MBBS, FCPS (Medicine), MACP (USA). Professor, Dept. of Medicine. Experienced in Fever, DM, Asthma, Allergy, HTN, Hypothyroidism, & Other Complicated Diseases.",
    "workPlace": "Ad-Din (Jossor)",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = For 30 Days",
    "reportVisit": "500 = For 7 Days",
    "roomExt": "640",
    "attnExt": "T 218",
    "doctorMobile": "01726503568",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "320",
    "lift": "Lift 2",
    "serialPhone": "01989190495",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          2,
          3,
          4
        ],
        "start": "21:00",
        "end": "22:00",
        "labelBn": "রাত শিফট",
        "labelEn": "Evening Shift"
      },
      {
        "days": [
          5
        ],
        "start": "20:00",
        "end": "21:00",
        "labelBn": "শুক্রবার রাত শিফট",
        "labelEn": "Friday Shift"
      }
    ]
  },
  {
    "deptCode": "MED",
    "shift": "Morning & Evening",
    "nameEn": "Assoc. Prof. Dr. A. E. Md. Muhiuddin Osmani",
    "nameBn": "সহযোগী অধ্যাপক ডা. এ. ই. মো. মহিউদ্দিন ওসমানী",
    "specialtyEn": "Internal Medicine & Rheumatology",
    "degrees": "MBBS, FCPS (Medicine), PGT (Thailand). Associate Professor, Dept. of Medicine. Medicine & Rheumatology Specialist.",
    "workPlace": "DCIMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "",
    "reportVisit": "300 =",
    "roomExt": "",
    "attnExt": "T 219",
    "doctorMobile": "01517262640",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "301 / 308",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "On Call available",
    "notesBn": "অন কল (On Call) সুবিধা রয়েছে",
    "slots": [
      {
        "days": [
          5
        ],
        "start": "09:00",
        "end": "11:00",
        "bhaban": "bld-1",
        "room": "301",
        "lift": "Lift 2",
        "labelBn": "শুক্রবার সকাল (রুম ৩০১)",
        "labelEn": "Friday Morning (Room 301)"
      },
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "19:00",
        "end": "21:00",
        "bhaban": "bld-1",
        "room": "308",
        "lift": "Lift 2",
        "labelBn": "সন্ধ্যা শিফট (অন কল, রুম ৩০৮)",
        "labelEn": "Evening Shift (On Call, Rm 308)"
      }
    ]
  },
  {
    "deptCode": "MED",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Mostofa Kamal Chowdhury Adil",
    "nameBn": "সহযোগী অধ্যাপক ডা. মোস্তফা কামাল চৌধুরী আদিল",
    "specialtyEn": "Internal Medicine & Endocrinology",
    "degrees": "MBBS (DMC), FCPS (Medicine), MCPS (Medicine), Member of, ACP & Trained in Advance Endocrinology. Associate Professor, Dept. of Medicine. Medicine & Palliative Care Specialist. Experienced in Diabetes, Thyroid & Hormone Diseases.",
    "workPlace": "BSMMU",
    "freshVisit": "1000 =",
    "followUpVisit": "7 Days 300 = Report For 500 = 30 Days",
    "reportVisit": "300 =",
    "roomExt": "207",
    "attnExt": "T 219",
    "doctorMobile": "01711125938",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "303",
    "lift": "Lift 2",
    "serialPhone": "01346751510",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          2,
          3
        ],
        "start": "20:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "MED",
    "shift": "Evening",
    "nameEn": "Dr. Sharmind Meher",
    "nameBn": "ডা. শারমিন্দ মেহের",
    "specialtyEn": "Medicine",
    "degrees": "MBBS (Dhaka), BCS (Health), MRCP(UK), Member, Royal College of Physicians-London, Medicine Specialist.",
    "workPlace": "Kuwait Bangladesh Friendship Government Hospital, Dhaka",
    "freshVisit": "600 =",
    "followUpVisit": "",
    "reportVisit": "Report - Free. (Within 7 Days)",
    "roomExt": "",
    "attnExt": "*6258",
    "doctorMobile": "01715769629",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "206",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          1,
          3,
          4
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "MED",
    "shift": "Evening",
    "nameEn": "Dr. Maynul Islam",
    "nameBn": "ডা. মইনুল ইসলাম",
    "specialtyEn": "Medicine",
    "degrees": "MBBS, BCS (Health), FCPS (Medicine), Fellowship in Clinical Cardiology (NICVD), Consultant. Dept. of Medicine.",
    "workPlace": "(NICVD)",
    "freshVisit": "600 =",
    "followUpVisit": "400 = After 1 Month",
    "reportVisit": "Free (Within 7 Days)",
    "roomExt": "",
    "attnExt": "*6319 / T 218",
    "doctorMobile": "01712057084",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "205 / 320",
    "lift": "Lift -1 / Lift -2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          5
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CARD",
    "shift": "Morning",
    "nameEn": "Prof. Dr. Mohammad Ali",
    "nameBn": "অধ্যাপক ডা. মোহাম্মদ আলী",
    "specialtyEn": "Cardiology & Diabetology",
    "degrees": "MBBS,FCPS, MCPS, D-Card, MESC, MACP (USA) Gold Medalist, Certified Course on Diabetology (BIRDEM), Professor, Dept. of Medicine. Medicine, Cardiology, Rheumatology & Diabetes Specialist.",
    "workPlace": "DCIMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = For 30 days",
    "reportVisit": "200 = For 7days",
    "roomExt": "402",
    "attnExt": "T 219",
    "doctorMobile": "01815002461",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "307",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "10:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  },
  {
    "deptCode": "CARD",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Udoy Shankar Roy",
    "nameBn": "অধ্যাপক ডা. উদয় শংকর রায়",
    "specialtyEn": "Cardiology",
    "degrees": "MBBS, MD (Cardiology, NICVD) Professor & Head of The Dept. Cardiology, Specialist In Cardiologist",
    "workPlace": "ShSMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = For 30 days",
    "reportVisit": "",
    "roomExt": "402",
    "attnExt": "T 219",
    "doctorMobile": "01819128105 01719322124",
    "chamberOffNotice": "না বলা পর্যন্ত  চেম্বার বন্ধ থাকবে.চেম্বার খোলার তারিখ জানিয়ে  দেওয়া হবে!",
    "bhaban": "bld-1",
    "room": "307",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "leaveSpec": {
      "startDate": "2026-12-01",
      "endDate": "2028-12-31",
      "isIndefinite": true,
      "reasonBn": "না বলা পর্যন্ত চেম্বার বন্ধ থাকবে। চেম্বার খোলার তারিখ জানিয়ে দেওয়া হবে।",
      "reasonEn": "Chamber closed until further notice. Reopening date will be announced."
    },
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "20:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CARD",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Rashid Ahmed",
    "nameBn": "অধ্যাপক ডা. রশিদ আহমেদ",
    "specialtyEn": "Cardiology",
    "degrees": "MBBS (CMS), BCS (Health), D-Card (NICVD), MD (NICVD), Professor, Dept. of Cardiology, Cardiology & Medicine Specialist.",
    "workPlace": "NICVD",
    "freshVisit": "800 =",
    "followUpVisit": "500 = For 30 Days",
    "reportVisit": "7 days 400 =",
    "roomExt": "T 218",
    "attnExt": "*6319",
    "doctorMobile": "01818424362",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "208",
    "lift": "Lift 1",
    "serialPhone": "01737171612",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          0,
          1,
          2,
          3
        ],
        "start": "20:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CARD",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Md. Al-Amin",
    "nameBn": "সহকারী অধ্যাপক ডা. মো. আল-আমিন",
    "specialtyEn": "Cardiology",
    "degrees": "MBBS (DMC), BCS (Health), MRCP (UK), MD (Cardiology), Assistant Professor, Dept. of Cardiology, CardiologyClinical & Interventional Cardiologist",
    "workPlace": "NICVD",
    "freshVisit": "800 =",
    "followUpVisit": "600 =",
    "reportVisit": "500 =",
    "roomExt": "407",
    "attnExt": "T 219",
    "doctorMobile": "01710307151",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "304",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "17:30",
        "end": "18:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CARD",
    "shift": "Evening",
    "nameEn": "Dr. Gokul Chandra Datta",
    "nameBn": "ডা. গোকুল চন্দ্র দত্ত",
    "specialtyEn": "Cardiology",
    "degrees": "MBBS, BCS (Health),MACP, MD",
    "workPlace": "NICVD",
    "freshVisit": "800 =",
    "followUpVisit": "",
    "reportVisit": "500 =",
    "roomExt": "406",
    "attnExt": "T 219",
    "doctorMobile": "01716660740",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "304",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          3
        ],
        "start": "20:00",
        "end": "21:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CARD",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Md. Mostafa Al Rasel",
    "nameBn": "সহকারী অধ্যাপক ডা. মো. মোস্তফা আল রাসেল",
    "specialtyEn": "Cardiology",
    "degrees": "MBBS, BCS (Health), DG Awarded, MCPS (Medicine), MD (Cardiology), FCPS. Assistant Professor, Dept. of Clinical & Interventional Cardiologist",
    "workPlace": "NICVD",
    "freshVisit": "800 =",
    "followUpVisit": "600 = (Before 30 Days)",
    "reportVisit": "500 = (Within 7 Days)",
    "roomExt": "",
    "attnExt": "T 219",
    "doctorMobile": "01714629784",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "304",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          4
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CARD",
    "shift": "Evening",
    "nameEn": "Dr. Umme Habiba Ferdaushi",
    "nameBn": "ডা. উম্মে হাবিবা ফেরদৌসী",
    "specialtyEn": "Cardiology",
    "degrees": "MBBS, BCS (Health), FCPS (Cardiology ),FSCAI(USA), Fellowship Electrophysiology & Cardiac Pacing, Consultant. Dept. of Cardiology & Medicine., Clinical, Interventional cardiologists",
    "workPlace": "NICVD",
    "freshVisit": "800 =",
    "followUpVisit": "400 (Within 1 Month)",
    "reportVisit": "500 = (Within 1 Month)",
    "roomExt": "",
    "attnExt": "T 219",
    "doctorMobile": "01716534362",
    "chamberOffNotice": "আপাতত চেম্বার বন্ধ থাকবে, আদেশক্রমে ইউসুফ ভাই",
    "bhaban": "bld-1",
    "room": "301",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "On Call available",
    "notesBn": "অন কল (On Call) সুবিধা রয়েছে",
    "leaveSpec": {
      "startDate": "2026-12-01",
      "endDate": "2028-12-31",
      "isIndefinite": true,
      "reasonBn": "আপাতত চেম্বার বন্ধ থাকবে (আদেশক্রমে ইউসুফ ভাই)।",
      "reasonEn": "Chamber temporarily closed until further notice (per Yusuf Vai)."
    },
    "slots": [
      {
        "days": [
          6,
          2,
          4
        ],
        "start": "15:30",
        "end": "17:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CARD",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Md. Faisal Bin Selim khan",
    "nameBn": "সহকারী অধ্যাপক ডা. মো. ফয়সাল বিন সেলিম খান",
    "specialtyEn": "Cardiology",
    "degrees": "MBBS, BCS, MD (Cardiology Specialist ), Assistant Professor, Dept. of Cardiology, (NICVD)",
    "workPlace": "NICVD",
    "freshVisit": "700 =",
    "followUpVisit": "Within 5 days Free",
    "reportVisit": "500 = Report & Old * (After 5 days)",
    "roomExt": "",
    "attnExt": "T 219",
    "doctorMobile": "01712532122",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "307",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Morning",
    "nameEn": "Asst. Prof. Dr. Ismat Jahan",
    "nameBn": "সহকারী অধ্যাপক ডা. ইসমত জাহান",
    "specialtyEn": "Gynecology- Infartility & Colposcopy",
    "degrees": "MBBS, FCPS (Obs & Gynae), CCD, ADMU. Assistant Professor, Dept. of Obs & Gynae. Trained in Infertility & Colposcopy. Obs & Gynae Specialist.",
    "workPlace": "DCIMCH",
    "freshVisit": "500 =",
    "followUpVisit": "400 = For 30 Days",
    "reportVisit": "200 = For 7 Days",
    "roomExt": "202",
    "attnExt": "T 218",
    "doctorMobile": "01716752433",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "317",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Morning & Evening",
    "nameEn": "Prof. Dr. Shirin Akhter",
    "nameBn": "অধ্যাপক ডা. শিরিন আক্তার",
    "specialtyEn": "Gynecology & Laparoscopic Surgeon",
    "degrees": "MBBS, FCPS (Obs & Gynae), Professor & Head of the Dept. Obs & Gynae. Obs-Gynae & Laparoscopic Suegeon Specialist",
    "workPlace": "DCIMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = For 30 Days",
    "reportVisit": "300 = For 7 Days",
    "roomExt": "204",
    "attnExt": "T 219",
    "doctorMobile": "01929580700",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "301",
    "lift": "Lift 2",
    "serialPhone": "01400399504",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Morning",
    "nameEn": "Asst. Prof. Dr. Sifat Ara Khanam",
    "nameBn": "সহকারী অধ্যাপক ডা. সিফাত আরা খানম",
    "specialtyEn": "Gynecology",
    "degrees": "MBBS (DU), MCPS (Obs & Gynae), FCPS (Obs & Gynae), Assistant Professor, Dept. of Obs & Gynae. Specialist in Obs & Gynae",
    "workPlace": "DCIMCH",
    "freshVisit": "500 =",
    "followUpVisit": "200 = For 30 Days",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01914371425",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "209",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Morning & Evening",
    "nameEn": "Assoc. Prof. Dr. Saika Shaheed",
    "nameBn": "সহযোগী অধ্যাপক ডা. সাইকা শাহীদ",
    "specialtyEn": "Gynecology- infartility & Laparoscopic Surgeon",
    "degrees": "MBBS, FCPS (Obs & Gynae), Diploma in Reproductive Medicine (International School of Medicine, Germany). Associate Professor, Dept. of Obs & Gynae. Infertility & Laparoscopic Surgeon Specialist",
    "workPlace": "DCIMCH",
    "freshVisit": "1200 =",
    "followUpVisit": "700 = For 60 Days",
    "reportVisit": "300 = For 7 Days",
    "roomExt": "205",
    "attnExt": "323/*6225",
    "doctorMobile": "01611854891",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "305",
    "lift": "Lift 2",
    "serialPhone": "01763100567",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          2
        ],
        "start": "16:00",
        "end": "22:00",
        "labelBn": "বিকাল ও রাত (শনি, রবি, মঙ্গল)",
        "labelEn": "Evening (Sat, Sun, Tue)"
      },
      {
        "days": [
          3
        ],
        "start": "12:00",
        "end": "16:00",
        "labelBn": "বুধবার জরুরি চেম্বার",
        "labelEn": "Wed Emergency"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Ummul Nusrat Jahan",
    "nameBn": "অধ্যাপক ডা. উম্মুল নুসরাত জাহান",
    "specialtyEn": "Gynecology",
    "degrees": "MBBS, FCPS, MRCOG (England), Higher Training in Laparoscopy & Infertility (India), Professor, Dept. of (Obs & Gynae), Specialist in Obs Gynae, BMDC Reg: A-36222",
    "workPlace": "BBMC (DCIMCH)",
    "freshVisit": "1000 =",
    "followUpVisit": "700 = For 30 Days",
    "reportVisit": "Free For 7 Days",
    "roomExt": "211",
    "attnExt": "*6319",
    "doctorMobile": "01749753052",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "209",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "17:00",
        "end": "19:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Jinnat Ara Islam",
    "nameBn": "সহযোগী অধ্যাপক ডা. জিন্নাত আরা ইসলাম",
    "specialtyEn": "Gynecology- infartility",
    "degrees": "MBBS, DGO, FCPS (Obs & Gynae), Diploma in Assisted Reproductive Technology (ART) India. Fellow of American College & Surgeon (FACS), Associate Professor, Dept. of Obs & Gynae. Infertility & Laparoscopic Surgeon Specialist",
    "workPlace": "ShSMCH",
    "freshVisit": "800 =",
    "followUpVisit": "500 = For 30 Days",
    "reportVisit": "300 = For 7 Days",
    "roomExt": "203",
    "attnExt": "T 219",
    "doctorMobile": "01711184306",
    "chamberOffNotice": "ডক্টর. জিন্নাত আরা ইসলাম ম্যাম, অসুস্থ হওয়ার কারণে পরবর্তী নোটিশ দেওয়ার আগ পর্যন্ত তার চেম্বার বন্ধ থাকবে।।",
    "bhaban": "bld-1",
    "room": "305",
    "lift": "Lift 2",
    "serialPhone": "01314387155",
    "notesEn": "",
    "notesBn": "",
    "leaveSpec": {
      "startDate": "2026-12-01",
      "endDate": "2028-12-31",
      "isIndefinite": true,
      "reasonBn": "অসুস্থ হওয়ার কারণে পরবর্তী নোটিশ দেওয়ার আগ পর্যন্ত চেম্বার বন্ধ থাকবে।",
      "reasonEn": "Chamber closed until further notice due to illness."
    },
    "slots": [
      {
        "days": [
          6,
          1,
          2,
          4
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Alpana Adhikary",
    "nameBn": "অধ্যাপক ডা. আলপনা অধিকারী",
    "specialtyEn": "Gynecology",
    "degrees": "MBBS, BCS (Health), FCPS (Obs & Gynae). Professor, Dept. of Obs & Gynae, Specialist in Obs & Gynae",
    "workPlace": "ShSMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "700 = For 90 Days",
    "reportVisit": "300 = For 7 Days",
    "roomExt": "220",
    "attnExt": "",
    "doctorMobile": "01716883918",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "207",
    "lift": "Lift 1",
    "serialPhone": "01409967377",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          0,
          2,
          4
        ],
        "start": "18:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Zakia Sultana (Nahid)",
    "nameBn": "সহকারী অধ্যাপক ডা. জাকিয়া সুলতানা (নাহিদ)",
    "specialtyEn": "Gynae Oncology",
    "degrees": "MBBS, BCS (Health), MCPS, FCPS (Gynae & Obst), FCPS (Gynaecological Oncology), Obstetrician & Gynaecologist. Assistant Professor, Dept. of Gynae Oncology",
    "workPlace": "BSMMU (PG)",
    "freshVisit": "1000 =",
    "followUpVisit": "500 - (within 30 days)",
    "reportVisit": "400 - (within 7 days)",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01712502169",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "202",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          0,
          2,
          4
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Nighat Sultana Ania",
    "nameBn": "সহকারী অধ্যাপক ডা. নিঘাত সুলতানা আনিয়া",
    "specialtyEn": "Gynecology-Endocrinology & Infertility",
    "degrees": "MBBS, BCS (Health), FCPS (Obs & Gynae), FCPS (Reproductive Endrocrinology & Infertility), Trained in Laparoscopic Surgery. Assistant Professor, Dept. of (Obs & Gynae). Reproductive Endocrinology & Infertility Subspecialty.",
    "workPlace": "ShSMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "800 = For 60 Days",
    "reportVisit": "For 7 Days 500 =",
    "roomExt": "602",
    "attnExt": "T 218",
    "doctorMobile": "01711376089",
    "chamberOffNotice": "পরবর্তী নির্দেশ না দেওয়া পর্যন্ত ম্যাডাম এর কোন সিরিয়াল রাখবেন না",
    "bhaban": "bld-1",
    "room": "314",
    "lift": "Lift 2",
    "serialPhone": "01575428859",
    "notesEn": "",
    "notesBn": "",
    "leaveSpec": {
      "startDate": "2026-12-01",
      "endDate": "2028-12-31",
      "isIndefinite": true,
      "reasonBn": "পরবর্তী নির্দেশ না দেওয়া পর্যন্ত ম্যাডামের কোনো সিরিয়াল রাখা হচ্ছে না।",
      "reasonEn": "Serials suspended until further notice."
    },
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          3,
          4
        ],
        "start": "17:00",
        "end": "18:00",
        "labelBn": "বিকাল শিফট (মঙ্গলবার বন্ধ)",
        "labelEn": "Evening (Tuesday Off)"
      },
      {
        "days": [
          0
        ],
        "start": "21:00",
        "end": "22:00",
        "labelBn": "শুধু রবিবার রাত",
        "labelEn": "Only Sunday Night"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Ayesa Parveen Tripty",
    "nameBn": "সহযোগী অধ্যাপক ডা. আয়েশা পারভীন তৃপ্তি",
    "specialtyEn": "Gynecology- Inferlity",
    "degrees": "MBBS, BCS (Health), MPH, DGO, FCPS (Obs & Gynae), FMAS (India). Special Training in Infertility & Hysteroscopy. Associate Professor, Dept of Obs & Gynae. Gynae Laparoscopic Hysteroscopy Surgeon",
    "workPlace": "ShSMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "300 = Report 7 days",
    "reportVisit": "600 = For 30 Days",
    "roomExt": "303",
    "attnExt": "T 218",
    "doctorMobile": "01715499285",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "314",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          1,
          2,
          3,
          4
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Farzana Rabee Choudhury",
    "nameBn": "সহকারী অধ্যাপক ডা. ফারজানা রাবী চৌধুরী",
    "specialtyEn": "Gynecology",
    "degrees": "MBBS, FCPS (Gynae & Obs), DGO, BCS (Health), Assistant Professor, Dept. of (Gynae & Obs)",
    "workPlace": "MUGDA M.C",
    "freshVisit": "800 =",
    "followUpVisit": "",
    "reportVisit": "",
    "roomExt": "203",
    "attnExt": "T 218",
    "doctorMobile": "01933260760",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "317",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          3
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Fahmida Sharmin (Joty)",
    "nameBn": "সহযোগী অধ্যাপক ডা. ফাহমিদা শারমিন (জ্যোতি)",
    "specialtyEn": "Gynae & Obs",
    "degrees": "MBBS, DGO, FCPS, Associate Professor, Dept. of (Obs & Gynae), Laparoscopic and Hysteroscopic Surgeon, Trained Infertility and Reproductive Medicine. Obs, Gynae, Infertility & IVF Specialist. BMDC Reg: A-41156",
    "workPlace": "Bangladesh MC",
    "freshVisit": "1000 =",
    "followUpVisit": "",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01716009700",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "210",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GYN",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Shahnaz Akthar",
    "nameBn": "সহযোগী অধ্যাপক ডা. শাহনাজ আক্তার",
    "specialtyEn": "Department of Obs & Gynae",
    "degrees": "MBBS (DMC), FCPS, Associate Professor, Dept of (Obs & Gynae)",
    "workPlace": "Ad-din MCH, Dhaka",
    "freshVisit": "800 =",
    "followUpVisit": "600 = (within 30 days)",
    "reportVisit": "Free (within 7 days) 200 = (after 7-15 days)",
    "roomExt": "",
    "attnExt": "T 219",
    "doctorMobile": "01771084050",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "305",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          5,
          6
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PED",
    "shift": "Morning & Evening",
    "nameEn": "Prof. Dr. Marium Begum",
    "nameBn": "অধ্যাপক ডা. মরিয়ম বেগম",
    "specialtyEn": "Child/Paediatrics",
    "degrees": "MBBS, DCH, MD (Paediatrics), Professor & Head, Dept. of Paediatrics. Neonate, Infant & Child Specialist",
    "workPlace": "DCIMCH",
    "freshVisit": "M=1000 = E= 1200 =",
    "followUpVisit": "500 = For 7 Days",
    "reportVisit": "",
    "roomExt": "208",
    "attnExt": "*6225",
    "doctorMobile": "01713066447 01795709505",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "303",
    "lift": "Lift 2",
    "serialPhone": "01710070691",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "11:00",
        "end": "13:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PED",
    "shift": "Morning & Evening",
    "nameEn": "Asst. Prof. Dr. Rubana Mahjabin (Asha)",
    "nameBn": "সহকারী অধ্যাপক ডা. রুবানা মাহজাবিন (আশা)",
    "specialtyEn": "Child/Paediatrics",
    "degrees": "MBBS, MD (Paediatrics), Assistant Professor, Dept. of Paediatrics. Neonate & Child Specialist.",
    "workPlace": "DCIMCH",
    "freshVisit": "500 =",
    "followUpVisit": "300 = For 7 Days",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01717712913",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "203",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "13:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "19:30",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PED",
    "shift": "Morning & Evening",
    "nameEn": "Asst. Prof. Dr. Shamiha Seraj",
    "nameBn": "সহকারী অধ্যাপক ডা. শামিহা সিরাজ",
    "specialtyEn": "Child/Paediatrics",
    "degrees": "MBBS, FCPS (Paediatrics), Assistant Professor, Dept. of Paediatrics. Neonate & Child Specialist.",
    "workPlace": "DCIMCH",
    "freshVisit": "M= 500 = E= 600 =",
    "followUpVisit": "200 = For 7 Days",
    "reportVisit": "300 =",
    "roomExt": "202",
    "attnExt": "T 219",
    "doctorMobile": "01711102113",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "302",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "13:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          0,
          2,
          3,
          4
        ],
        "start": "19:30",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PED",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Helena Begum",
    "nameBn": "অধ্যাপক ডা. হেলেনা বেগম",
    "specialtyEn": "Child/Paediatrics",
    "degrees": "MBBS, FCPS (Paediatrics), Fellow Haematology (India, USA). Professor & Head, Dept. of Paediatrics. Neonate & Child Specialist.",
    "workPlace": "DCIMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "300 = For 7 Days",
    "reportVisit": "500 =",
    "roomExt": "203",
    "attnExt": "T 219",
    "doctorMobile": "01711244030",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "305",
    "lift": "Lift 2",
    "serialPhone": "01707956311",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "15:00",
        "end": "18:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PED",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Abu Tayab",
    "nameBn": "অধ্যাপক ডা. আবু তৈয়ব",
    "specialtyEn": "Child/Paediatrics",
    "degrees": "MBBS, DCH, MD (Paediatrics), Professor, Dept. of Paediatric Medicine. Neonate & Child Diseases Specialist",
    "workPlace": "Dhaka Shisu Hospital",
    "freshVisit": "1000 =",
    "followUpVisit": "300 = For 30 Days",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01714305833",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "210",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "20:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PED",
    "shift": "Morning",
    "nameEn": "Prof. Dr. Mirza Md. Ziaul Islam",
    "nameBn": "অধ্যাপক ডা. মির্জা মো. জিয়াউল ইসলাম",
    "specialtyEn": "Neonate & Child Specialist.",
    "degrees": "MBBS, MD (Paediatrics), Professor, Head of Dept. Paediatric Medicine. Neonate & Child Specialist",
    "workPlace": "Dhaka Shisu Hospital",
    "freshVisit": "1000 =",
    "followUpVisit": "600 - (Within 30 Days)",
    "reportVisit": "Free (Within 7 Days)",
    "roomExt": "",
    "attnExt": "232",
    "doctorMobile": "01711178841",
    "chamberOffNotice": "স্যার নিয়মিত আসেনা, পেশেন্ট কে বলা  যাবেনা. স্যার এর সাথে কথা বলে সিরিয়াল নিতে হবে",
    "bhaban": "bld-2",
    "room": "206",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "On Call available · Contact Sumaiya (Ext. 232) & talk to doctor before taking serial",
    "notesBn": "অন কল (On Call) সুবিধা রয়েছে · সুমাইয়া (এক্সটেনশন ২৩২) ও স্যারের সাথে কথা বলে সিরিয়াল নিতে হবে",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "14:00",
        "end": "16:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  },
  {
    "deptCode": "PED",
    "shift": "Morning",
    "nameEn": "Assoc. Prof. Dr. Shayla Imam Kanta",
    "nameBn": "সহযোগী অধ্যাপক ডা. শায়লা ইমাম কান্তা",
    "specialtyEn": "Paediatrics & Neonatology & Neurology",
    "degrees": "MBBS, MCPS, MD (Paediatrics), Associate Professor, Dept. of Paediatric Neuroscience & Child Development Center, Child Specialist",
    "workPlace": "Dhaka Shisu Hospital",
    "freshVisit": "1200 =",
    "followUpVisit": "300 = For 30 Days",
    "reportVisit": "",
    "roomExt": "215",
    "attnExt": "*6319",
    "doctorMobile": "01712160876",
    "chamberOffNotice": "10/12/26 To 18/12/26 Chamber OFF 19/12/26 Continue Chamber Open",
    "bhaban": "bld-3",
    "room": "205",
    "lift": "Lift 1",
    "serialPhone": "01409967354",
    "notesEn": "",
    "notesBn": "",
    "leaveSpec": {
      "startDate": "2026-12-10",
      "endDate": "2026-12-18",
      "isIndefinite": false,
      "reasonBn": "১০/১২/২৬ থেকে ১৮/১২/২৬ পর্যন্ত চেম্বার বন্ধ · ১৯/১২/২৬ থেকে নিয়মিত চলবে।",
      "reasonEn": "Chamber OFF 10/12/26 to 18/12/26 · Reopens 19/12/26."
    },
    "slots": [
      {
        "days": [
          6,
          0,
          2,
          3
        ],
        "start": "14:00",
        "end": "16:00",
        "labelBn": "বিকাল শিফট (সোম ও বৃহঃ বন্ধ)",
        "labelEn": "Evening Shift (Mon & Thu Off)"
      }
    ]
  },
  {
    "deptCode": "PED",
    "shift": "Morning",
    "nameEn": "Asst. Prof. Dr. Tania Ferdous",
    "nameBn": "সহকারী অধ্যাপক ডা. তানিয়া ফেরদৌস",
    "specialtyEn": "Child/Paediatrics",
    "degrees": "MBBS, FCPS (Paediatrics), Assistant Professor, Dept. of Paediatric, Child Specialist.",
    "workPlace": "DCIMCH",
    "freshVisit": "700 =",
    "followUpVisit": "",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "T 219",
    "doctorMobile": "01711451879",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "302",
    "lift": "Lift 2",
    "serialPhone": "10651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          5
        ],
        "start": "09:00",
        "end": "11:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  },
  {
    "deptCode": "PED",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Md. Atikur Rahman",
    "nameBn": "সহকারী অধ্যাপক ডা. মো. আতিকুর রহমান",
    "specialtyEn": "Child/Paediatrics",
    "degrees": "MBBS (Dhaka), CCD (BIRDEM), DCH (Child) – BSMMU (PG Hospital), Newborn & Child Disease Specialist. Assistant Professor – Department of Pediatrics",
    "workPlace": "IMCH",
    "freshVisit": "600 =",
    "followUpVisit": "400 -(Old pt) After 3 Month",
    "reportVisit": "Free (Within 3 days)",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01716505143 01616505143",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "302 / 313",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "19:00",
        "end": "23:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      },
      {
        "days": [
          5
        ],
        "start": "18:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GAST",
    "shift": "Morning & Evening",
    "nameEn": "Assoc. Prof. Dr. Abdullah Al Yeusuf",
    "nameBn": "সহযোগী অধ্যাপক ডা. আব্দুল্লাহ আল ইউসুফ",
    "specialtyEn": "Gastroenterology & Hepatology",
    "degrees": "MBBS, MD (Hepatology) (Gastroliver), P.G.T-Medicine (BSMMU), Member of APASL (India). Associate Professor, Dept. of Hepatology & Gastroenterology. Gastrointestinal, Liver & Pancreatic Disease Specialist.",
    "workPlace": "DCIMCH",
    "freshVisit": "M - 500 = E - 800 =",
    "followUpVisit": "M - 200 = E - 400 =",
    "reportVisit": "M- 200 = E- 400 = 7 days",
    "roomExt": "",
    "attnExt": "*6225",
    "doctorMobile": "01983683036 01736769608",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "302",
    "lift": "Lift 2",
    "serialPhone": "01728880645",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "11:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          1,
          4
        ],
        "start": "17:00",
        "end": "19:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GAST",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Jamshed Alam Khan",
    "nameBn": "অধ্যাপক ডা. জামশেদ আলম খান",
    "specialtyEn": "Gastroenterology , Hepatology & Medicine Specialist",
    "degrees": "MBBS, MCPS,FRCS,MACG,MD(Hepatology), Liver,Gastro & Medicine Specialist",
    "workPlace": "DCIMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "800 = After 1 Month",
    "reportVisit": "Report 500 = Within 7 days",
    "roomExt": "",
    "attnExt": "T 219",
    "doctorMobile": "",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "305",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          3,
          4
        ],
        "start": "21:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      },
      {
        "days": [
          5
        ],
        "start": "20:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "GAST",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Narwana Khaleque",
    "nameBn": "সহকারী অধ্যাপক ডা. নারওয়ানা খালেক",
    "specialtyEn": "Hepatology",
    "degrees": "MBBS (CMC), BCS (Health), MD (Hepatology) , Ex (PG Hospital), Assistant Professor Dept. of Hepatology. Liver and Digestive System Specialist. NGIH Hospital Dhaka. BMDC Reg. No. A- 40004",
    "workPlace": "National Gastroliver Institute & Hospital Dhaka",
    "freshVisit": "800 =",
    "followUpVisit": "",
    "reportVisit": "300 =",
    "roomExt": "",
    "attnExt": "T 215",
    "doctorMobile": "01727565095",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "309",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          0,
          2,
          4
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ENDO",
    "shift": "Morning & Evening",
    "nameEn": "Assoc. Prof. Dr. Sazia Afrin Eva",
    "nameBn": "সহযোগী অধ্যাপক ডা. সাজিয়া আফরিন ইভা",
    "specialtyEn": "Endocrinology & Diabetology",
    "degrees": "MBBS, MD (Endrocrinology), Associate Professor, Dept. of Endocrinology, Diabetes, Thyroid & Hormone Specialist. BMDC Reg: A-62901",
    "workPlace": "DCIMCH",
    "freshVisit": "Morning 500 = Evening 700 =",
    "followUpVisit": "300 = For 30 days",
    "reportVisit": "",
    "roomExt": "708",
    "attnExt": "*6319",
    "doctorMobile": "01674751360",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "202",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "13:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "19:30",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ENDO",
    "shift": "Morning & Evening",
    "nameEn": "Asst. Prof. Dr. Ruchita Aman",
    "nameBn": "সহকারী অধ্যাপক ডা. রুচিতা আমান",
    "specialtyEn": "Endocrinology & Diabetology",
    "degrees": "MBBS (SSMC), FCPS., Assistant Professor, Dept. of, (Endocrinology & Metabolism), Advanced Training in Endocrinology, (Manchester, UK & Singapore)",
    "workPlace": "DCIMCH",
    "freshVisit": "Morning 500 = Evening 700 =",
    "followUpVisit": "700 = For 30 days",
    "reportVisit": "Free For 7 Days",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01730261392",
    "chamberOffNotice": "অসুস্থতার জন্য অনিদিষ্টকালের জন্য চেম্বার বন্ধ",
    "bhaban": "bld-1",
    "room": "318",
    "lift": "Lift 2",
    "serialPhone": "10651",
    "notesEn": "",
    "notesBn": "",
    "leaveSpec": {
      "startDate": "2026-12-01",
      "endDate": "2028-12-31",
      "isIndefinite": true,
      "reasonBn": "অসুস্থতার জন্য অনির্দিষ্টকালের জন্য চেম্বার বন্ধ।",
      "reasonEn": "Chamber closed indefinitely due to illness."
    },
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "18:00",
        "end": "19:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ENDO",
    "shift": "Evening",
    "nameEn": "Dr. Rehnuma Tasnim",
    "nameBn": "ডা. রেহনুমা তাসনিম",
    "specialtyEn": "Endocrinology & Metabolism",
    "degrees": "MBBS (DMC), BCS (Health), MD (Endocrinology & Metabolism), Consultant. Dept. of Endocrinology & Metabolism), Diabetes, Thyroid, Hormone Specialist",
    "workPlace": "NINSH",
    "freshVisit": "700 =",
    "followUpVisit": "After 7 days Visit - 500 =",
    "reportVisit": "Within 7 days Free",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "202",
    "lift": "Lift 1",
    "serialPhone": "10651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          0,
          2,
          4
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "SURG",
    "shift": "Morning & Evening",
    "nameEn": "Prof. Dr. A.B.M Abdul Matin",
    "nameBn": "অধ্যাপক ডা. এ.বি.এম আব্দুল মতিন",
    "specialtyEn": "General Surgery & Colorectal and Laparoscopy",
    "degrees": "MBBS, FCPS (Surgery), Professor, Dept. of Surgery. General & Laparoscopic Sugeon Specialist.",
    "workPlace": "DCIMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "300 = For 7 Days",
    "reportVisit": "",
    "roomExt": "207",
    "attnExt": "M: T 219 / E: T 218",
    "doctorMobile": "01819221920",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "303 / 311",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "14:00",
        "bhaban": "bld-1",
        "room": "303",
        "lift": "Lift 2",
        "labelBn": "সকাল শিফট (রুম ৩০৩)",
        "labelEn": "Morning Shift (Room 303)"
      },
      {
        "days": [
          1,
          2
        ],
        "start": "16:00",
        "end": "18:00",
        "bhaban": "bld-1",
        "room": "311",
        "lift": "Lift 2",
        "labelBn": "বিকাল শিফট (রুম ৩১১)",
        "labelEn": "Evening Shift (Room 311)"
      }
    ]
  },
  {
    "deptCode": "SURG",
    "shift": "Morning & Evening",
    "nameEn": "Assoc. Prof. Dr. Tasnim Binte Siddique",
    "nameBn": "সহযোগী অধ্যাপক ডা. তাসনিম বিনতে সিদ্দিকী",
    "specialtyEn": "General Surgery & Breast, Colorectal and Laparoscopy",
    "degrees": "MBBS",
    "workPlace": "DCIMCH",
    "freshVisit": "700 =",
    "followUpVisit": "300 For 7 Days",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "M- T 218 / E- 232/258",
    "doctorMobile": "01711464336",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "315 / 210",
    "lift": "Lift 2 / Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "14:00",
        "bhaban": "bld-1",
        "room": "315",
        "lift": "Lift 2",
        "labelBn": "সকাল শিফট (ভবন ১, রুম ৩১৫)",
        "labelEn": "Morning Shift (Bhaban 1, Rm 315)"
      },
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "18:00",
        "end": "20:00",
        "bhaban": "bld-2",
        "room": "210",
        "lift": "Lift 1",
        "labelBn": "সন্ধ্যা শিফট (ভবন ২, রুম ২১০)",
        "labelEn": "Evening Shift (Bhaban 2, Rm 210)"
      }
    ]
  },
  {
    "deptCode": "SURG",
    "shift": "Morning & Evening",
    "nameEn": "Asst. Prof. Dr. Sadique Salehin",
    "nameBn": "সহকারী অধ্যাপক ডা. সাদিক সালেহীন",
    "specialtyEn": "General Surgery Laparoscopy",
    "degrees": "MBBS, BCS (Health), FCPS (Surgery),Assistant Professor, Dept. of Surgery. Specialist in General & Laparoscopic Surgeon. BMDC No: A-49098",
    "workPlace": "ShSMCH",
    "freshVisit": "M- 600 = E- 600 =",
    "followUpVisit": "Free for 7 Days",
    "reportVisit": "",
    "roomExt": "602",
    "attnExt": "T 218",
    "doctorMobile": "01752388616",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "318",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6
        ],
        "start": "09:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6
        ],
        "start": "17:00",
        "end": "20:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "SURG",
    "shift": "Evening",
    "nameEn": "Forhad Ul Hasan",
    "nameBn": "Forhad Ul Hasan",
    "designationBn": "অধ্যাপক",
    "designationEn": "Professor",
    "specialtyEn": "General Surgery & Colorectal Surgery",
    "degrees": "MBBS",
    "workPlace": "Bangladesh Medical College & Hospital, Dhaka",
    "freshVisit": "700=",
    "followUpVisit": "",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "",
    "doctorMobile": "",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "",
    "lift": "Lift 1",
    "serialPhone": "01409967475",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "SURG",
    "shift": "Evening",
    "nameEn": "Dr. A.S.M Farhad Ul Hasan",
    "nameBn": "ডা. এ.এস.এম ফরহাদ উল হাসান",
    "specialtyEn": "General Surgery & Breast, Colorectal and Laparoscopy",
    "degrees": "MBBS, BCS (Health), FCPS (Surgery), MS (Surgery), Consultant, Dept. of Surgery. General & Laparoscopic Surgeon.",
    "workPlace": "ShSMCH",
    "freshVisit": "700 =",
    "followUpVisit": "300 = For 7 days",
    "reportVisit": "",
    "roomExt": "406",
    "attnExt": "401/200/283",
    "doctorMobile": "01611084112 01716505270",
    "chamberOffNotice": "",
    "bhaban": "bld-4",
    "room": "405",
    "lift": "Lift 3",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          3
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ORTH",
    "shift": "Morning",
    "nameEn": "Prof. Dr. Md. Mohiuddin",
    "nameBn": "অধ্যাপক ডা. মো. মহিউদ্দিন",
    "specialtyEn": "Orthopedics Surgery",
    "degrees": "MBBS, BCS (Health), MS (Ortho), FRCS (Glasgow), FACS (USA), Fellow-Hand and Microsurgery-Ganga Hospital-India, Trining hip Surgery-Austria and America. Professor & Head, Dept. of Orthopedics.",
    "workPlace": "DCIMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "1000 = (After 30 Days)",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "*6258",
    "doctorMobile": "01819291009",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "210",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "10:00",
        "end": "12:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  },
  {
    "deptCode": "ORTH",
    "shift": "Morning & Evening",
    "nameEn": "Prof. Dr. Pervez Ahsan",
    "nameBn": "অধ্যাপক ডা. পারভেজ আহসান",
    "specialtyEn": "Orthopedics Surgery",
    "degrees": "MBBS, D-Ortho (DU), MS (Ortho Surgery), A.O. Trauma (India), Fellow Arthroscopy & Arthroplasty (Japan), Professor, Dept. of Orthopaedic Surgery, Chief Consultant Arthroscopy & Arthroplasty. Specialist in, Hip, Knee Replacement & Arthroscopic Surgeon",
    "workPlace": "DCIMCH",
    "freshVisit": "M - 1000 = E - 1000 =",
    "followUpVisit": "",
    "reportVisit": "Free (Within 7 Days)",
    "roomExt": "",
    "attnExt": "*6258 / 232/*6258",
    "doctorMobile": "01945790692",
    "chamberOffNotice": "অসুস্থতার কারণে চেম্বার বন্ধ রয়েছে।",
    "bhaban": "bld-2",
    "room": "208",
    "lift": "Lift 1",
    "serialPhone": "01409967476",
    "notesEn": "",
    "notesBn": "",
    "leaveSpec": {
      "startDate": "2026-12-01",
      "endDate": "2028-12-31",
      "isIndefinite": true,
      "reasonBn": "অসুস্থতার কারণে চেম্বার বন্ধ রয়েছে (পরবর্তী নোটিশ পর্যন্ত)।",
      "reasonEn": "Chamber closed due to illness until further notice."
    },
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "10:00",
        "end": "13:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ORTH",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Md. Rezaul Karim Reza",
    "nameBn": "অধ্যাপক ডা. মো. রেজাউল করিম রেজা",
    "specialtyEn": "Orthopedics Surgery",
    "degrees": "MBBS, MS (Ortho), FACS (USA), Fellow Spinal Surgery in UK, Japan & Thailand. AOSPINE Scoliosis Course (India). Professor, Dept. of (Spine & Ortho Surgery), Spine & Orthopedic Surgeon Specialist.",
    "workPlace": "NITOR",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = For 7 Days",
    "reportVisit": "",
    "roomExt": "221",
    "attnExt": "T 219",
    "doctorMobile": "01715550340",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "306",
    "lift": "Lift 2",
    "serialPhone": "01315895018",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          3
        ],
        "start": "19:30",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ORTH",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Asif Ahmed Kabir",
    "nameBn": "সহকারী অধ্যাপক ডা. আসিফ আহমেদ কবির",
    "specialtyEn": "Orthopedics Surgery",
    "degrees": "MBBS, MS (Ortho Surgery), NITOR. Fellow in Hand, Truma Plastic & Microsurgery (India), Assistant Professor, Dept. of Orthopedic. Orthopedic,Hand, Truma Plastic & Microsurgery Specialist.",
    "workPlace": "Shahid Tajuddin MC",
    "freshVisit": "800 =",
    "followUpVisit": "500 = For 7 Days",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01711979295 01819497833",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "315",
    "lift": "Lift 2",
    "serialPhone": "01841998619",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "18:30",
        "end": "20:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ORTH",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Md. Aminul Haque Pathan",
    "nameBn": "সহযোগী অধ্যাপক ডা. মো. আমিনুল হক পাঠান",
    "specialtyEn": "Orthopedics Surgery",
    "degrees": "MBBS, MS, (Ortho Surgery), FACS (USA). Fellow Arthoscopy & Arthoplasty (India), Associate Professor, Dept. of Ortho Surgery, Orthopedics Specialist & Arthoscopic Surgeon.",
    "workPlace": "NITOR",
    "freshVisit": "1000 =",
    "followUpVisit": "300 = For 7 Days",
    "reportVisit": "",
    "roomExt": "216",
    "attnExt": "*6319",
    "doctorMobile": "01819274117",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "208",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "18:00",
        "end": "19:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ORTH",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Md. Faruque Quasem",
    "nameBn": "অধ্যাপক ডা. মো. ফারুক কাসেম",
    "specialtyEn": "Orthopedics Surgery",
    "degrees": "MBBS, MS (Ortho Surgery), A O Fellow, Professor, Dept. of Orthopedic Surgery. Truma & Arthroplasty Sugeon. BMDC Reg: A-16245",
    "workPlace": "Police Hospital",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = For 30 Days",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01711860490",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "316",
    "lift": "Lift 2",
    "serialPhone": "01989190495",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          2,
          3
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ORTH",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Purnendu Biswas",
    "nameBn": "অধ্যাপক ডা. পূর্ণেন্দু বিশ্বাস",
    "specialtyEn": "Orthopedics Surgery",
    "degrees": "MBBS, BCS, MS (Ortho Surgery)",
    "workPlace": "Shahid Tajuddin MC",
    "freshVisit": "1000 =",
    "followUpVisit": "600 = For 30 Days",
    "reportVisit": "300 = For 7 Days",
    "roomExt": "",
    "attnExt": "*6258",
    "doctorMobile": "",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "209",
    "lift": "Lift 1",
    "serialPhone": "01409967431",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ENT",
    "shift": "Morning",
    "nameEn": "Asst. Prof. Dr. Md. Mamunur Rashid",
    "nameBn": "সহকারী অধ্যাপক ডা. মো. মামুনুর রশিদ",
    "specialtyEn": "ENT (Head & Neck Surgery)",
    "degrees": "MBBS. DLO (ENT). ENT Specialist & Head-Neck Surgeon. Consultant, Dept. of ENT & Head-Neck Surgery. BMDC Reg. No: A-99544",
    "workPlace": "DCIMCH",
    "freshVisit": "500 =",
    "followUpVisit": "",
    "reportVisit": "Free (Within 7 Days)",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01722453555",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "201",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "10:00",
        "end": "13:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  },
  {
    "deptCode": "ENT",
    "shift": "Morning & Evening",
    "nameEn": "Asst. Prof. Dr. Md. Shafiqul Islam",
    "nameBn": "সহকারী অধ্যাপক ডা. মো. শফিকুল ইসলাম",
    "specialtyEn": "ENT (Head & Neck Surgery)",
    "degrees": "MBBS, MS (DMC), (Ent & Head-Neck Surgery), Assistant Professor, Head of Dep: ENT. Ear, Nose,Throut Specialist & Head- Neck Surgeon",
    "workPlace": "DCIMCH",
    "freshVisit": "M- 600 = E- 1000 =",
    "followUpVisit": "After 6 days visit- 600 -",
    "reportVisit": "Free (Within 4 Days)",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01718340760",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "204",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "On Call available · Info Desk: 01998340760",
    "notesBn": "অন কল (On Call) সুবিধা রয়েছে · তথ্যের জন্য: 01998340760",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "10:00",
        "end": "13:00",
        "labelBn": "সকাল শিফট (অন কল)",
        "labelEn": "Morning Shift (On Call)"
      },
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "19:00",
        "end": "20:30",
        "labelBn": "সন্ধ্যা শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ENT",
    "shift": "Evening",
    "nameEn": "Dr. Md. Shafiqul Islam",
    "nameBn": "ডা. মো. শফিকুল ইসলাম",
    "specialtyEn": "ENT (Head & Neck Surgery)",
    "degrees": "MBBS, CCD (BIRDEM), MCPS (ENT), DLO (BSMMU). Consultanat, Dept. of ENT, Specialist in ENT & Head - Neck Surgery.",
    "workPlace": "DCIMCH",
    "freshVisit": "800 =",
    "followUpVisit": "300 = For 7 days",
    "reportVisit": "",
    "roomExt": "607",
    "attnExt": "*6319",
    "doctorMobile": "01711972140",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "201",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "18:00",
        "end": "20:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "DERM",
    "shift": "Morning & Evening",
    "nameEn": "Prof. Dr. Shahadat Hossain",
    "nameBn": "অধ্যাপক ডা. শাহাদাত হোসেন",
    "specialtyEn": "Skin & Dermatology",
    "degrees": "MBBS, DDV, FCPS (Skin & Sex), FRCP (UK), MACP (USA), Laser & Dermato Surgeon (Thailand, South Korea, Italy & India). Ex-Professor, & Head, Dept. of Dermatology & Venreology. Skin, Venreal (Sex), Leprospy & Allergy Specialist.",
    "workPlace": "ShSMCH (Ex) DCIMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "1000 = For 30 Days",
    "reportVisit": "Free For 7 Days",
    "roomExt": "207",
    "attnExt": "M: T 218 / E: T 219",
    "doctorMobile": "01819292667",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "316 / 303",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "13:00",
        "bhaban": "bld-1",
        "room": "316",
        "lift": "Lift 2",
        "labelBn": "সকাল শিফট (রুম ৩১৬)",
        "labelEn": "Morning Shift (Room 316)"
      },
      {
        "days": [
          6,
          1
        ],
        "start": "19:00",
        "end": "21:00",
        "bhaban": "bld-1",
        "room": "303",
        "lift": "Lift 2",
        "labelBn": "সন্ধ্যা শিফট (রুম ৩০৩)",
        "labelEn": "Evening Shift (Room 303)"
      }
    ]
  },
  {
    "deptCode": "DERM",
    "shift": "Morning",
    "nameEn": "Prof. Dr. Md. Shahid Ullah",
    "nameBn": "অধ্যাপক ডা. মো. শহিদ উল্লাহ",
    "specialtyEn": "Skin & Dermatology",
    "degrees": "MBBS, DDV (DU), DD (Thailand) Ex. Professor. Dept. of Dermatology & Venereology.",
    "workPlace": "(Ex) DMCH (DCIMCH)",
    "freshVisit": "1000 =",
    "followUpVisit": "",
    "reportVisit": "",
    "roomExt": "602",
    "attnExt": "*6319",
    "doctorMobile": "01911400388",
    "chamberOffNotice": "রোগী কল করলে সরাসরি ডাক্তারে নম্বর দিয়ে দিতে হবে। ডাক্তারের সাথে যোগাযোগ করে রোগী আসবে",
    "bhaban": "bld-3",
    "room": "206",
    "lift": "Lift 1",
    "serialPhone": "01911400388",
    "notesEn": "Give doctor direct mobile number to caller",
    "notesBn": "রোগী কল করলে সরাসরি ডাক্তারের মোবাইল নম্বর দিতে হবে",
    "slots": [
      {
        "days": [
          6,
          0,
          2,
          4
        ],
        "start": "11:00",
        "end": "13:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  },
  {
    "deptCode": "DERM",
    "shift": "Morning",
    "nameEn": "Asst. Prof. Dr. Yasmin Ara Zaman",
    "nameBn": "সহকারী অধ্যাপক ডা. ইয়াসমিন আরা জামান",
    "specialtyEn": "Skin & Dermatology",
    "degrees": "MBBS, DDV, FCPS(SKIN VD), Fellowship Anthetic Medicine (Germany). Assistant Professor, Dept. of Dermatology & Venereology. Laser Specialist.",
    "workPlace": "(DCIMCH)",
    "freshVisit": "800 =",
    "followUpVisit": "600 = For 30 Days",
    "reportVisit": "Free For 15 Days",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01716304555",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "208",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "10:00",
        "end": "13:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  },
  {
    "deptCode": "DERM",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Sumaiya Parvin",
    "nameBn": "সহকারী অধ্যাপক ডা. সুমাইয়া পারভীন",
    "specialtyEn": "Skin & Dermatology",
    "degrees": "MBBS (SSMC), BCS (Heath), DDV (BSMMU), Assistant Professor, Dept. of Dermatology, Trained in Dermatosurgery, Skin-VD & Allergy Diseases Specialist",
    "workPlace": "SSMCH Mitford",
    "freshVisit": "700 =",
    "followUpVisit": "300 = For 30 Days",
    "reportVisit": "200 = For 7 Days",
    "roomExt": "217",
    "attnExt": "*6319",
    "doctorMobile": "01728871770",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "207",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "17:00",
        "end": "19:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "NEPH",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Ariful Islam Mujumder",
    "nameBn": "সহকারী অধ্যাপক ডা. আরিফুল ইসলাম মজুমদার",
    "specialtyEn": "Nephrology /Kidney Medicine",
    "degrees": "MBBS, BCS (Health), MD (Nephrology). Assistant Professor, Dept of Nephrology. Medicine & Kidney Diseases Specialist.",
    "workPlace": "NIKDU",
    "freshVisit": "1000 =",
    "followUpVisit": "300 = For 7 days",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01715596507",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "320",
    "lift": "Lift 2",
    "serialPhone": "01409137419",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          0,
          2,
          4
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "NEPH",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Salauddin Feroz",
    "nameBn": "সহকারী অধ্যাপক ডা. সালাউদ্দিন ফিরোজ",
    "specialtyEn": "Nephrology /Kidney Medicine",
    "degrees": "MBBS, BCS (Health), MD (Nephrology).Assistant Professor, Dept. of Nephrology, Member International Society of Nephrology. Medicine, Kidney Diseases & Hypertension Specialist.",
    "workPlace": "NIKDU",
    "freshVisit": "600 =",
    "followUpVisit": "",
    "reportVisit": "",
    "roomExt": "507",
    "attnExt": "T 218",
    "doctorMobile": "01819273706",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "320",
    "lift": "Lift 2",
    "serialPhone": "01409137419",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "NEPH",
    "shift": "Evening",
    "nameEn": "Dr. Md. Saiful Ahammad Sarker",
    "nameBn": "ডা. মো. সাইফুল আহাম্মদ সরকার",
    "specialtyEn": "Nephrology /Kidney Medicine",
    "degrees": "MBBS, BCS (Health), CCD (BIRDEM), MD (Nephrology), (PG Hospital),, Consultant, Dept. of Nephrology",
    "workPlace": "NIKDU",
    "freshVisit": "600 =",
    "followUpVisit": "400 -(Old pt) After 1Month",
    "reportVisit": "200 (Within 7 days)",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01922789648",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "312",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "17:00",
        "end": "19:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "NEPH",
    "shift": "Evening",
    "nameEn": "Dr. Golam Faisal",
    "nameBn": "ডা. গোলাম ফয়সাল",
    "specialtyEn": "Nephrology /Kidney",
    "degrees": "MBBS, MD (Nephrology). Consultant, Dept. of Nephrology",
    "workPlace": "DCIMCH",
    "freshVisit": "700 =",
    "followUpVisit": "",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01910543182",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "—",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          1,
          4,
          5
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "NEUR",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Md. Merazul Islam Sheikh (Meraz)",
    "nameBn": "সহকারী অধ্যাপক ডা. মো. মেরাজুল ইসলাম শেখ (মেরাজ)",
    "specialtyEn": "Neurology & Medicine",
    "degrees": "MBBS, BCS (Health), FCPS (Medicine), FCPS (Neurology). Assistant Professor, Dept. of Neurology, Neuromedicine & Medicine Specialist.",
    "workPlace": "NINSH",
    "freshVisit": "1000 =",
    "followUpVisit": "700 = For 1 month",
    "reportVisit": "300 =For 7 Days",
    "roomExt": "216",
    "attnExt": "*6319",
    "doctorMobile": "01716034806",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "206",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "Info Desk: 01611088375",
    "notesBn": "তথ্যের জন্য: 01611088375",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "20:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "NEUR",
    "shift": "Evening",
    "nameEn": "Dr. Md. Ashrafuzzaman Khan",
    "nameBn": "ডা. মো. আশরাফুজ্জামান খান",
    "specialtyEn": "Neurology",
    "degrees": "MBBS, MD (Neurology). Consultant. Dept. of Neurology, Neuromedicine Specialist.",
    "workPlace": "NINSH",
    "freshVisit": "1000 =",
    "followUpVisit": "600 = For 1 month",
    "reportVisit": "400 =For 7 Days",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01914684088",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "206",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          0,
          2,
          4
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CHES",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Md. Ruhul Alam Tarek",
    "nameBn": "সহযোগী অধ্যাপক ডা. মো. রুহুল আলম তারেক",
    "specialtyEn": "Resperitory Medicine (Chest)",
    "degrees": "MBBS (Dhaka), BCS (Health), MD (Chest Diseases). Associate Professor, Dept of Resperitory Medicine. Chest Diseases & Interventional Pulmonology Specialist.",
    "workPlace": "NIDCH",
    "freshVisit": "1000 =",
    "followUpVisit": "800 = For (2 Months)",
    "reportVisit": "500 = For 7Days",
    "roomExt": "603",
    "attnExt": "*6319",
    "doctorMobile": "01711273356",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "205",
    "lift": "Lift 1",
    "serialPhone": "01767291955",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "20:30",
        "end": "21:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CHES",
    "shift": "Evening",
    "nameEn": "Dr. Arefin Khan",
    "nameBn": "ডা. আরেফিন খান",
    "specialtyEn": "Resperitory Medicine (Chest)",
    "degrees": "MBBS, BCS (Health), DTCD, FCCP (USA), Consultant, Dept. of (Pulmonology), Trained in Allergy Immunotherapy & Interventional Pulmonology (India), Chest, TB & Allergy Immunotherapy Specialist.",
    "workPlace": "NIDCH",
    "freshVisit": "800 =",
    "followUpVisit": "300 = For 7 days",
    "reportVisit": "400 = For 30 days",
    "roomExt": "603",
    "attnExt": "T 218",
    "doctorMobile": "01711467305 01917257007",
    "chamberOffNotice": "অনির্দিষ্টকালের জন্য স্যারের চেম্বার বন্ধ।",
    "bhaban": "bld-1",
    "room": "313",
    "lift": "Lift 2",
    "serialPhone": "01913342823",
    "notesEn": "",
    "notesBn": "",
    "leaveSpec": {
      "startDate": "2026-12-01",
      "endDate": "2028-12-31",
      "isIndefinite": true,
      "reasonBn": "অনির্দিষ্টকালের জন্য স্যারের চেম্বার বন্ধ।",
      "reasonEn": "Chamber closed indefinitely until further notice."
    },
    "slots": [
      {
        "days": [
          0,
          2,
          4
        ],
        "start": "20:00",
        "end": "21:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CHES",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Md. Nazmul Islam",
    "nameBn": "সহকারী অধ্যাপক ডা. মো. নাজমুল ইসলাম",
    "specialtyEn": "Thorasic Surgery (Chest)",
    "degrees": "MBBS, BCS, MS (Thoracic Surgery), Assistant Professor. Dept. of Thoracic Surgery. Thoracic Surgery Sprcialist.",
    "workPlace": "NIDCH",
    "freshVisit": "700 =",
    "followUpVisit": "300 = For 7 days",
    "reportVisit": "",
    "roomExt": "303",
    "attnExt": "T 218",
    "doctorMobile": "01911523076 01673612621",
    "chamberOffNotice": "অনির্দিষ্টকালের জন্য স্যারের চেম্বার বন্ধ।",
    "bhaban": "bld-1",
    "room": "318",
    "lift": "Lift 2",
    "serialPhone": "01913342823",
    "notesEn": "",
    "notesBn": "",
    "leaveSpec": {
      "startDate": "2026-12-01",
      "endDate": "2028-12-31",
      "isIndefinite": true,
      "reasonBn": "অনির্দিষ্টকালের জন্য স্যারের চেম্বার বন্ধ।",
      "reasonEn": "Chamber closed indefinitely until further notice."
    },
    "slots": [
      {
        "days": [
          0,
          1,
          2,
          3,
          4
        ],
        "start": "20:30",
        "end": "21:30",
        "labelBn": "রাত শিফট (শনি ও শুক্র বন্ধ)",
        "labelEn": "Evening (Sat & Fri Off)"
      }
    ]
  },
  {
    "deptCode": "UROL",
    "shift": "Morning & Evening",
    "nameEn": "Prof. Dr. Shohrab Hossain Sourav",
    "nameBn": "অধ্যাপক ডা. সোহরাব হোসেন সৌরভ",
    "specialtyEn": "Urology",
    "degrees": "MBBS, MS (Urology).WHO Fellow (Singapore,Malaysia), Professor & Head, Dept. of Urology. Chairman, Advanced Center of Kidney & Urology (ACKU), Laparoscopic, Endourological Surgeon & Andrologist",
    "workPlace": "DCIMCH",
    "freshVisit": "1200 =",
    "followUpVisit": "500 = For 60 Days",
    "reportVisit": "",
    "roomExt": "502",
    "attnExt": "*6258",
    "doctorMobile": "01741505265",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "201",
    "lift": "Lift 1",
    "serialPhone": "01306443133",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          1,
          3
        ],
        "start": "10:00",
        "end": "17:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          4
        ],
        "start": "15:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "UROL",
    "shift": "Evening",
    "nameEn": "Prof. Dr. Md. Fazal Naser",
    "nameBn": "অধ্যাপক ডা. মো. ফজল নাসের",
    "specialtyEn": "Urology",
    "degrees": "MBBS (DMC), FCPS (Surgery), MS (Urology), FRCS (Glasgow), MRCS (Edin), FACS (USA), WHO Fellow Urology & Renal Transplant. Ex-Specialty Registrar, Urology National Health Services, UK. Professor, Dept of Urology, Laparoscopy, Endourological Surgeon & Andrologist",
    "workPlace": "NIKDU",
    "freshVisit": "1200 =",
    "followUpVisit": "500 = For 60 Days",
    "reportVisit": "",
    "roomExt": "504",
    "attnExt": "*6258",
    "doctorMobile": "01711822562 01977822562",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "202",
    "lift": "Lift 1",
    "serialPhone": "01314882833",
    "notesEn": "Alternate Serial: 01409967330",
    "notesBn": "বিকল্প সিরিয়াল নম্বর: 01409967330",
    "slots": [
      {
        "days": [
          6,
          0,
          2,
          3
        ],
        "start": "17:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "UROL",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Mominul Haydar",
    "nameBn": "সহকারী অধ্যাপক ডা. মোমিনুল হায়দার",
    "specialtyEn": "Urology",
    "degrees": "MBBS, MS (Urology),, Assistant Professor, Dept. of Urologist",
    "workPlace": "Sir SMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "300 = For 15 Days",
    "reportVisit": "",
    "roomExt": "503",
    "attnExt": "*6258",
    "doctorMobile": "01716288950",
    "chamberOffNotice": "13.12.2026 To 15.12.2026 Chamber Off",
    "bhaban": "bld-2",
    "room": "204",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "leaveSpec": {
      "startDate": "2026-12-13",
      "endDate": "2026-12-15",
      "isIndefinite": false,
      "reasonBn": "১৩/১২/২০২৬ থেকে ১৫/১২/২০২৬ পর্যন্ত চেম্বার বন্ধ।",
      "reasonEn": "Chamber Off from 13.12.2026 to 15.12.2026."
    },
    "slots": [
      {
        "days": [
          6
        ],
        "start": "16:00",
        "end": "17:30",
        "labelBn": "শনিবার বিকাল",
        "labelEn": "Saturday Afternoon"
      },
      {
        "days": [
          0,
          1,
          2,
          3,
          4
        ],
        "start": "17:00",
        "end": "18:00",
        "labelBn": "রবি–বৃহঃ বিকাল",
        "labelEn": "Sun–Thu Evening"
      }
    ]
  },
  {
    "deptCode": "UROL",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Roksana Afroj",
    "nameBn": "সহকারী অধ্যাপক ডা. রোকসানা আফরোজ",
    "specialtyEn": "General Surgery & Breast, Colorectal and Laparoscopy, urology",
    "degrees": "MBBS (Gold Medalist), BCS, (Health), FCPS (Surgery), MS (Urology), Fellowship in Minimal, Access Surgery (India), Assistant Professor, Dept. of Urologist, General & Laparoscopic Surgeon",
    "workPlace": "Police Hospital",
    "freshVisit": "1000 =",
    "followUpVisit": "300 = For 7 days",
    "reportVisit": "",
    "roomExt": "302",
    "attnExt": "*6258",
    "doctorMobile": "01737846000",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "204",
    "lift": "Lift 1",
    "serialPhone": "01973470844",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          3
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      },
      {
        "days": [
          1,
          4
        ],
        "start": "19:30",
        "end": "21:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "UROL",
    "shift": "Evening",
    "nameEn": "Dr. Shudip Kumar Dey",
    "nameBn": "ডা. সুদীপ কুমার দে",
    "specialtyEn": "Urology",
    "degrees": "MBBS, MS (Urology), Assistant Registrar (Urology), Sir Salimullah Medical College and Mitford Hospital, Reg. No – A-51358",
    "workPlace": "Sir SMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "*6258",
    "doctorMobile": "01738441178",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "204",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          2,
          3
        ],
        "start": "17:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "EYE",
    "shift": "Morning & Evening",
    "nameEn": "Prof. Dr. Utpal Kumar Kundu",
    "nameBn": "অধ্যাপক ডা. উৎপল কুমার কুণ্ডু",
    "specialtyEn": "Eye- Glaucoma & Phaco Surgeon",
    "degrees": "DO, MCPS (Ophthalmology) MS (Ophthalmology) Professor & Head, Dept of Ophthalmology.",
    "workPlace": "DCIMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "Free (For 7 days) within 1 Month 800",
    "reportVisit": "Free (within 7 days) After 7 days 600",
    "roomExt": "",
    "attnExt": "T 219",
    "doctorMobile": "01717225687",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "308",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "08:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          0
        ],
        "start": "20:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা (শনি ও রবি)",
        "labelEn": "Evening (Sat & Sun)"
      },
      {
        "days": [
          2,
          3,
          4
        ],
        "start": "15:30",
        "end": "16:30",
        "labelBn": "বিকাল (মঙ্গল–বৃহঃ)",
        "labelEn": "Afternoon (Tue–Thu)"
      }
    ]
  },
  {
    "deptCode": "COLO",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Bilkis Fatema",
    "nameBn": "সহযোগী অধ্যাপক ডা. বিলকিস ফাতেমা",
    "specialtyEn": "General Surgery, Breast, Colorectal, Laparoscopy and Pelvic Floor",
    "degrees": "MBBS, FCPS (Surgery), MCPS (Surgery), MS (Colorectal Surgery), Associate Professor, Dept. of Colorectal Surgery, Trained in Pelvic Floor Disorder Management (USA). BMDC Reg: A-38627",
    "workPlace": "DMC Hospital",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = for 30 days 700 = for 2 Month",
    "reportVisit": "300 = For 7 Days",
    "roomExt": "",
    "attnExt": "*6320",
    "doctorMobile": "01711392740",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "301",
    "lift": "Lift 2",
    "serialPhone": "01409967444",
    "notesEn": "On Call available",
    "notesBn": "অন কল (On Call) সুবিধা রয়েছে",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "17:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা শিফট",
        "labelEn": "Evening Shift"
      },
      {
        "days": [
          4
        ],
        "start": "20:00",
        "end": "21:00",
        "labelBn": "বৃহস্পতিবার জরুরি অন কল",
        "labelEn": "Thu On Call Emergency"
      }
    ]
  },
  {
    "deptCode": "COLO",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Fowzia Sultana",
    "nameBn": "সহকারী অধ্যাপক ডা. ফৌজিয়া সুলতানা",
    "specialtyEn": "General Surgery, Breast, Colorectal, Laparoscopy and Pelvic Floor",
    "degrees": "MBBS, FCPS (Surgery), Assistant Professor, Dept. of Surgery.",
    "workPlace": "Delta Medical College & Hospital.",
    "freshVisit": "700 =",
    "followUpVisit": "500 = for 30 days 700 = for 2 Month",
    "reportVisit": "300 = For 7 Days",
    "roomExt": "",
    "attnExt": "*6320",
    "doctorMobile": "",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "310",
    "lift": "Lift 2",
    "serialPhone": "01409967444",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          0,
          2
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "COLO",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Krishna Pada Saha",
    "nameBn": "সহকারী অধ্যাপক ডা. কৃষ্ণ পদ সাহা",
    "specialtyEn": "General Surgery, Breast, Colorectal & Laparoscopy",
    "degrees": "MBBS, BCS, (Health), FCPS (Surgery), MS (Colorectal Surgery). FACS (USA), Assistant Professor, Dept. of Colorectal Surgery. Laparoscopic, Colorectal and Cancer Surgeon. BMDC Reg: A-39758",
    "workPlace": "BSMMU PG Hospital",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = for 30 days",
    "reportVisit": "300 = For 7 Days",
    "roomExt": "",
    "attnExt": "*6320",
    "doctorMobile": "01716952990",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "302",
    "lift": "Lift 2",
    "serialPhone": "01409967444",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "18:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "COLO",
    "shift": "Evening",
    "nameEn": "Dr. Md. Nahid Reza (Ripon)",
    "nameBn": "ডা. মো. নাহিদ রেজা (রিপন)",
    "specialtyEn": "General Surgery, Breast, Colorectal & Laparoscopy",
    "degrees": "MBBS, BCS (Health), MS (General Surgery), FCPS (Cholorectal Surgery),, Consultant, Dept. of Surgery",
    "workPlace": "DCIMCH",
    "freshVisit": "600 =",
    "followUpVisit": "500 -(Within 1 Month)",
    "reportVisit": "300 -(Within 7 Days)",
    "roomExt": "",
    "attnExt": "*6320",
    "doctorMobile": "",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "310",
    "lift": "Lift 2",
    "serialPhone": "01409967444",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          1
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PHYS",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. AKM Asad-Ud-Doza",
    "nameBn": "সহকারী অধ্যাপক ডা. এ.কে.এম আসাদ-উদ-দোজা",
    "specialtyEn": "Physical Medicine",
    "degrees": "MBBS, FCPS (Physical Medicine) ,, Assistant Professor, Dept. of Physical Medicine",
    "workPlace": "BIRDEM General Hospital",
    "freshVisit": "800 =",
    "followUpVisit": "300 = For 14 days",
    "reportVisit": "300 =",
    "roomExt": "708",
    "attnExt": "T 218",
    "doctorMobile": "01919431376",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "316",
    "lift": "Lift 2",
    "serialPhone": "01755345825",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          0,
          2,
          4
        ],
        "start": "20:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PHYS",
    "shift": "Evening",
    "nameEn": "Dr. A.B.M. Mehedi",
    "nameBn": "ডা. এ.বি.এম. মেহেদী",
    "specialtyEn": "Physical Medicine",
    "degrees": "MBBS, BCS (Health), FCPS (Physical Medicine),, Consultant. Dept. of Physical Medicine",
    "workPlace": "NITOR",
    "freshVisit": "600 =",
    "followUpVisit": "400 - (Within 30 Days)",
    "reportVisit": "200 - (Within 7 Days)",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01956712447",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "204",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          0,
          4
        ],
        "start": "20:30",
        "end": "21:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PHYS",
    "shift": "Evening",
    "nameEn": "Dr. Taposh Kumar Ghosh",
    "nameBn": "ডা. তাপস কুমার ঘোষ",
    "specialtyEn": "Physical Medicine Specialist",
    "degrees": "MBBS, BCS (Health), MACP, FCPS (Physical Medicine Specialist ), Consultant. Dept. of Physical Medicine",
    "workPlace": "DMCH",
    "freshVisit": "800 =",
    "followUpVisit": "Within 3 days Free After 4 days) Visit: 600",
    "reportVisit": "After 4 days) Visit: 600 -",
    "roomExt": "",
    "attnExt": "T 219",
    "doctorMobile": "01865473712",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "302",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "17:00",
        "end": "19:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "DENT",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Hasan Md. Rizvi",
    "nameBn": "সহযোগী অধ্যাপক ডা. হাসান মো. রিজভী",
    "specialtyEn": "Dentist",
    "degrees": "BDS, BCS (Health) FCPS (Orthodontics),, Associate Professor, Dept. of (Orthodontics)",
    "workPlace": "ShSMCH (DCIMCH)",
    "freshVisit": "1000 =",
    "followUpVisit": "",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "199/200/283",
    "doctorMobile": "01710918222",
    "chamberOffNotice": "",
    "bhaban": "bld-4",
    "room": "203",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "17:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PSYC",
    "shift": "Morning & Evening",
    "nameEn": "Asst. Prof. Dr. Rubaiyat Ferdush",
    "nameBn": "সহকারী অধ্যাপক ডা. রুবাইয়াত ফেরদৌস",
    "specialtyEn": "Psychiatry",
    "degrees": "MBBS, MCPS, FCPS (Psychiatry) Special Training In Sexual Medicine (India), Assistant Professor, Dept. of Psychiatry.",
    "workPlace": "DCIMCH",
    "freshVisit": "M-500 = E-1000 =",
    "followUpVisit": "500 = (After 7 Days )",
    "reportVisit": "Free (Within 7 days)",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01710952807 / 01994586270",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "202",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "14:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "NSUR",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Md. Rashidul hasan",
    "nameBn": "সহকারী অধ্যাপক ডা. মো. রাশিদুল হাসান",
    "specialtyEn": "Neuro Surgery Brain & spine surgon",
    "degrees": "MBBS, MS(Neurosurgon), Fellowship in Anterior Skull Base, WSBF, Bengaluru, India. Assistant Professor, Dept. of Neurosurgery, Specialist in Brain & Spine Surgeon. BMDC Reg: A-35496",
    "workPlace": "DMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "600 = For 30 Days",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01718202878",
    "chamberOffNotice": "রোগী কল করলে সরাসরি ডাক্তারে নম্বর দিয়ে দিতে হবে। ডাক্তারের সাথে যোগাযোগ করে রোগী আসবে",
    "bhaban": "bld-3",
    "room": "204",
    "lift": "Lift 1",
    "serialPhone": "01718202878",
    "notesEn": "Give doctor direct mobile number to caller",
    "notesBn": "রোগী কল করলে সরাসরি ডাক্তারের মোবাইল নম্বর দিতে হবে",
    "slots": [
      {
        "days": [
          0,
          2
        ],
        "start": "17:00",
        "end": "18:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "HPB",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Akhter Ahmed Shuvo",
    "nameBn": "সহযোগী অধ্যাপক ডা. আখতার আহমেদ শুভ",
    "specialtyEn": "General Surgery & Hepatobiliary",
    "degrees": "MBBS, BCS, FIBS, FCPS (Surgery), FACS (USA), MS (Hepatobiliary & Pancreatic Surgery), Liver Transplant Surgeon (India), Associate Professor & Head of The Dept. Hepatobiliary & Pancreatic Surgeon.",
    "workPlace": "ShSMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = For 30 Days",
    "reportVisit": "",
    "roomExt": "604",
    "attnExt": "T 215",
    "doctorMobile": "01612848278 01784383383",
    "chamberOffNotice": "09- 12- 26 বুধবার থেকে অনির্দিষ্টকালের জন্য চেম্বারের কার্যক্রম বন্ধ থাকবে।",
    "bhaban": "bld-1",
    "room": "310",
    "lift": "Lift 2",
    "serialPhone": "01575428859",
    "notesEn": "",
    "notesBn": "",
    "leaveSpec": {
      "startDate": "2026-12-09",
      "endDate": "2028-12-31",
      "isIndefinite": true,
      "reasonBn": "০৯-১২-২৬ বুধবার থেকে অনির্দিষ্টকালের জন্য চেম্বারের কার্যক্রম বন্ধ থাকবে।",
      "reasonEn": "Chamber closed indefinitely from Wednesday 09-12-2026."
    },
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3
        ],
        "start": "19:30",
        "end": "20:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ONC",
    "shift": "Evening",
    "nameEn": "Prof. Dr. M Sofiul Alam",
    "nameBn": "অধ্যাপক ডা. এম সফিউল আলম",
    "specialtyEn": "Oncology",
    "degrees": "MBBS, DMRT",
    "workPlace": "MMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = For 7 days",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01714821757 01719311676",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "207",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "On Call available",
    "notesBn": "অন কল (On Call) সুবিধা রয়েছে",
    "slots": [
      {
        "days": [
          4,
          5,
          6
        ],
        "start": "18:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ONC",
    "shift": "Evening",
    "nameEn": "Dr. Md. Ashraful Alam",
    "nameBn": "ডা. মো. আশরাফুল আলম",
    "specialtyEn": "Oncology",
    "degrees": "MBBS, BCS (Health), MD (Oncology),, Consultant, Dept. of Clinical Oncologist",
    "workPlace": "IDH, Mohakhali, Dhaka.",
    "freshVisit": "700 =",
    "followUpVisit": "After 7 days visit- 700 -",
    "reportVisit": "Report - Free (Within 7 Days)",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01771290821",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "317",
    "lift": "Lift 2",
    "serialPhone": "01913342823",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "17:00",
        "end": "19:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "ONC",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. Ashrafur Rahman",
    "nameBn": "সহকারী অধ্যাপক ডা. আশরাফুর রহমান",
    "specialtyEn": "Surgical Oncologist",
    "degrees": "Surgical Oncologist, FCPS (Surgery), MS(Surgical Oncology), Assistant Professor Dept. of Surgical Oncologist",
    "workPlace": "NICRH",
    "freshVisit": "800 =",
    "followUpVisit": "Old Pt.- 500 = (Within 30 Days)",
    "reportVisit": "Report - 500 = (Within 15 Days)",
    "roomExt": "204",
    "attnExt": "*6319",
    "doctorMobile": "01716048789",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "204",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "19:00",
        "end": "21:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "HAEM",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Farzana Rahman",
    "nameBn": "সহযোগী অধ্যাপক ডা. ফারজানা রহমান",
    "specialtyEn": "Haematology (Blood)",
    "degrees": "MBBS, FCPS (Haematology)., Associate Professor, Dept of Haematology",
    "workPlace": "BSMMU",
    "freshVisit": "1000 =",
    "followUpVisit": "",
    "reportVisit": "",
    "roomExt": "503",
    "attnExt": "232/258",
    "doctorMobile": "01715089854",
    "chamberOffNotice": "",
    "bhaban": "bld-2",
    "room": "203",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          1,
          3
        ],
        "start": "21:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CNEP",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. A.N.M Saiful Hasan",
    "nameBn": "সহযোগী অধ্যাপক ডা. এ.এন.এম সাইফুল হাসান",
    "specialtyEn": "Child Nephrology",
    "degrees": "MBBS, BCS(Health), MD (Nephrology) Associate Professor, Dept. of Child Nephrology & Child Specialist",
    "workPlace": "DCIMCH",
    "freshVisit": "700 =",
    "followUpVisit": "",
    "reportVisit": "300 =",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01720212987",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "—",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          4,
          5
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CHAE",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Manifa Afrin",
    "nameBn": "সহযোগী অধ্যাপক ডা. মনিফা আফরিন",
    "specialtyEn": "Pediatrics, Haematology & Oncology",
    "degrees": "MBBS, DCH, MD (Pediatric), Higher Training in Paediatric ICU (IPGMR, Chandigarh, India), Associate Professor, Dept. of Paediatrics. Child Specialist & Neonatologist. BMDC Reg: A-32719",
    "workPlace": "UMC, Dhaka",
    "freshVisit": "800 =",
    "followUpVisit": "400 = For 30 Days",
    "reportVisit": "0 For 15 Days",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01712089368",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "309",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "20:00",
        "end": "21:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "CHAE",
    "shift": "Morning",
    "nameEn": "Asst. Prof. Dr. Umme Nusrat Ara",
    "nameBn": "সহকারী অধ্যাপক ডা. উম্মে নুসরাত আরা",
    "specialtyEn": "Pediatrics, Haematology & Oncology",
    "degrees": "MBBS, MD (Paediatric Haematology & Oncology) Assistant Professor, Dept of Paediatric Haematology & Oncology. BMDC Reg: A-64844",
    "workPlace": "Dhaka Shishu Hospital (DCIMCH)",
    "freshVisit": "700 =",
    "followUpVisit": "500 = (Within 30 days)",
    "reportVisit": "Free (Within 7 days)",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01716966419",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "309",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          5
        ],
        "start": "14:30",
        "end": "15:30",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          0,
          2,
          4
        ],
        "start": "14:00",
        "end": "15:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  },
  {
    "deptCode": "PSUR",
    "shift": "Morning & Evening",
    "nameEn": "Assoc. Prof. Dr. Md. Shamsuzzaman Khan",
    "nameBn": "সহযোগী অধ্যাপক ডা. মো. শামসুজ্জামান খান",
    "specialtyEn": "Paediatrics Surgery",
    "degrees": "MBBS,MS (Paediatrics Surgery), Associate Professor, Dept. of Peadiatric Surgery.",
    "workPlace": "DCIMCH",
    "freshVisit": "800 =",
    "followUpVisit": "After 7 days visit- 800 -",
    "reportVisit": "Free (Within 7 Days)",
    "roomExt": "",
    "attnExt": "T 218 / 200/283",
    "doctorMobile": "01716108000",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "320",
    "lift": "Lift 2",
    "serialPhone": "01913342823",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "09:00",
        "end": "13:30",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      },
      {
        "days": [
          0,
          2,
          4
        ],
        "start": "17:00",
        "end": "18:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PSUR",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Samiul Hasan",
    "nameBn": "সহযোগী অধ্যাপক ডা. সামিউল হাসান",
    "specialtyEn": "Pediatric Surgery & Pediatric Urology",
    "degrees": "MBBS, MS (Peadiatric Surgery), Associate Professor, Dept. of Peadiatric and Neonatal Surgery. Neonatal, Peadiatric Surgery & Peadiatric Urology Specialist.",
    "workPlace": "BD Shisu Hospital",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = For 2-3 Months",
    "reportVisit": "Free for 7 Days",
    "roomExt": "",
    "attnExt": "*6319",
    "doctorMobile": "01712886034",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "203",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "17:00",
        "end": "19:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PSUR",
    "shift": "Evening",
    "nameEn": "Asst. Prof. Dr. S.M Nazmul Islam",
    "nameBn": "সহকারী অধ্যাপক ডা. এস.এম নাজমুল ইসলাম",
    "specialtyEn": "(Pediatric Surgery)",
    "degrees": "MBBS, MS (Pediatric Surgery)",
    "workPlace": "BSHI",
    "freshVisit": "800 =",
    "followUpVisit": "300 = for 7 Days",
    "reportVisit": "",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "309",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "20:00",
        "end": "22:00",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "PLAS",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. M. A. Hamid (Palash)",
    "nameBn": "সহযোগী অধ্যাপক ডা. এম. এ. হামিদ (পলাশ)",
    "specialtyEn": "Plastic Surgery & Burn",
    "degrees": "MBBS (DMC), BCS (Health). FCPS (Plastic Surgery), Associate Professor, Dept. Plastic Surgery & Burn. Fellowship in Microsurgery & Cancer Reconstruction (Japan) Specialist in Plastic & Cosmetic Surgery",
    "workPlace": "SHNI of Burn & Plastic Surgery",
    "freshVisit": "1000 =",
    "followUpVisit": "",
    "reportVisit": "500 = (Within 7 days)",
    "roomExt": "204",
    "attnExt": "T 219",
    "doctorMobile": "01712132376",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "322",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "On Call available",
    "notesBn": "অন কল (On Call) সুবিধা রয়েছে",
    "slots": [
      {
        "days": [
          6,
          1,
          3
        ],
        "start": "18:00",
        "end": "20:00",
        "labelBn": "সন্ধ্যা শিফট (রবি, মঙ্গল, বৃহঃ অন কল)",
        "labelEn": "Evening (Sun, Tue, Thu On Call)"
      }
    ]
  },
  {
    "deptCode": "VASC",
    "shift": "Evening",
    "nameEn": "Assoc. Prof. Dr. Anisuzzaman",
    "nameBn": "সহযোগী অধ্যাপক ডা. আনিসুজ্জামান",
    "specialtyEn": "Vascular Surgery & Cardiac Surgery",
    "degrees": "MBBS (DMC), MS (BSMMU), FACS (USA), Fellow, WHO (Escorts,Delhi), BCS (Health). Advance Training in Cardiac Surgery, Special Expertise in Aorta & Venacava Surgery. Associate Professor, Dept. of Cardiovascular & Surgery. Heart, Vascular Surgery, Doppler & Endovascular Specialist.",
    "workPlace": "NICVD",
    "freshVisit": "1000 =",
    "followUpVisit": "500 = For 30 Days",
    "reportVisit": "",
    "roomExt": "404",
    "attnExt": "T 219",
    "doctorMobile": "01717180057",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "322",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "20:00",
        "end": "21:30",
        "labelBn": "সন্ধ্যা / বিকাল শিফট",
        "labelEn": "Evening Shift"
      }
    ]
  },
  {
    "deptCode": "NUTR",
    "shift": "Evening",
    "nameEn": "Dr. Tasnim Asiq",
    "nameBn": "ডা. তাসনিম আশিক",
    "specialtyEn": "Food & Nutrition",
    "degrees": "B.Sc, M.Sc (Food & Nutrition Science), DU. Clinical Training on Diet (india, Indonesia), Clinical Course of Nutrition & Dietetics (BADN), Special Training on Genetics & Diabetic Diet, Food Processing & Training (BCSIR).",
    "workPlace": "DCIMCH",
    "freshVisit": "800 =",
    "followUpVisit": "400 = For 30 Days",
    "reportVisit": "",
    "roomExt": "151",
    "attnExt": "*6319",
    "doctorMobile": "01995274521",
    "chamberOffNotice": "",
    "bhaban": "bld-3",
    "room": "204",
    "lift": "Lift 1",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          0,
          2
        ],
        "start": "17:00",
        "end": "18:30",
        "labelBn": "রবি ও মঙ্গল বিকাল",
        "labelEn": "Sun & Tue Evening"
      },
      {
        "days": [
          4
        ],
        "start": "17:00",
        "end": "18:30",
        "labelBn": "বৃহঃ অন কল",
        "labelEn": "Thurs On Call"
      }
    ]
  },
  {
    "deptCode": "NUTR",
    "shift": "Morning",
    "nameEn": "Samira Khaleque Sukrity",
    "nameBn": "সামিরা খালেক সুকৃতি",
    "specialtyEn": "Food & Nutrition",
    "degrees": "MPH, Msc & BSc (DU) (Nutrition Specialist ), Senior Nutrition",
    "workPlace": "DCIMCH",
    "freshVisit": "1000 =",
    "followUpVisit": "800 = (After 1 Month)",
    "reportVisit": "Report Within 7 days Free",
    "roomExt": "",
    "attnExt": "T 218",
    "doctorMobile": "01712049959",
    "chamberOffNotice": "",
    "bhaban": "bld-1",
    "room": "313",
    "lift": "Lift 2",
    "serialPhone": "09610910651",
    "notesEn": "",
    "notesBn": "",
    "slots": [
      {
        "days": [
          6,
          0,
          1,
          2,
          3,
          4
        ],
        "start": "11:00",
        "end": "16:00",
        "labelBn": "সকাল শিফট",
        "labelEn": "Morning Shift"
      }
    ]
  }
];

function resolveTreatedConditions(raw: RawDoctorEntry): { bn: string; en: string } {
  if (raw.treatedConditionsBn && raw.treatedConditionsEn) {
    return { bn: raw.treatedConditionsBn, en: raw.treatedConditionsEn };
  }

  const spec = `${raw.specialtyEn} ${raw.degrees}`.toLowerCase();

  switch (raw.deptCode) {
    case 'CARD':
      if (spec.includes('electrophysiology') || spec.includes('pacing')) {
        return {
          bn: 'অনিয়মিত হৃদস্পন্দন (অ্যারিথমিয়া), পেসমেকার চেকআপ ও স্থাপন, বুক ব্যথা ও ধড়ফড় করা, হার্ট ব্লক, উচ্চ রক্তচাপ, হার্ট ফেইলিউর',
          en: 'Arrhythmia & Palpitations, Pacemaker & Cardiac Pacing, Heart Block, Chest Pain, Hypertension, Heart Failure',
        };
      }
      if (spec.includes('interventional') || spec.includes('intervention')) {
        return {
          bn: 'হার্ট অ্যাটাক ও বুকে ব্যথা, করোনারি এনজিওগ্রাম ও রিং (স্টেন্ট) পরানো, হার্ট ব্লক, উচ্চ রক্তচাপ, হার্ট ফেইলিউর, ভাল্বের সমস্যা',
          en: 'Chest Pain & Heart Attack, Coronary Angiogram & Stenting, Heart Block, Hypertension, Heart Failure, Valve Disease',
        };
      }
      if (spec.includes('diabetology') || spec.includes('diabetes')) {
        return {
          bn: 'বুক ব্যথা ও হৃদরোগ, উচ্চ রক্তচাপ, কোলেস্টেরল, ডায়াবেটিস, বাতজ্বরজনিত হৃদরোগ, শ্বাসকষ্ট ও বুক ধড়ফড় করা',
          en: 'Chest Pain & Heart Disease, Hypertension, High Cholesterol, Diabetes, Rheumatic Heart Disease, Palpitations',
        };
      }
      return {
        bn: 'বুক ব্যথা, হার্ট ব্লক ও হার্ট অ্যাটাক, উচ্চ রক্তচাপ, বুক ধড়ফড় করা, হার্ট ফেইলিউর, শ্বাসকষ্ট, পা ফুলে যাওয়া, রক্তে চর্বি (কোলেস্টেরল) ও হৃদরোগ',
        en: 'Chest Pain, Heart Attack & Blockage, Hypertension, Palpitations, Heart Failure, Shortness of Breath, High Cholesterol',
      };

    case 'DERM':
      if (spec.includes('dermatosurgery')) {
        return {
          bn: 'চর্মরোগ, এলার্জি ও একজিমা, ত্বকের টিউমার বা আঁচিল অপসারণ (ডার্মাটোসার্জারি), ব্রণ ও দাগ, শ্বেতী, দাদ, খোসপাঁচড়া, ছত্রাক ও যৌন রোগ',
          en: 'Skin Allergy & Eczema, Dermatosurgery (Mole/Cyst/Wart Removal), Acne & Scars, Vitiligo, Fungal Infection, Scabies & Venereal Disease',
        };
      }
      if (spec.includes('laser')) {
        return {
          bn: 'ব্রণ ও মেছতা, চর্ম এলার্জি ও একজিমা, লেজার চিকিৎসা (ত্বক ও অবাঞ্ছিত লোম), চুল পড়া, খুশকি, নখ ও ছত্রাক সংক্রমণ, শ্বেতী ও যৌন রোগ',
          en: 'Acne & Melasma, Laser Skin Treatment, Skin Allergy & Eczema, Hair Fall & Dandruff, Fungal Nail/Skin Infection, Vitiligo & STD',
        };
      }
      return {
        bn: 'চর্মরোগ, এলার্জি, একজিমা ও সোরিয়াসিস, দাদ, খোসপাঁচড়া ও ছত্রাক সংক্রমণ, ব্রণ ও মেছতা, চুল পড়া, নখের রোগ ও যৌন রোগ',
        en: 'Skin Allergy, Eczema, Psoriasis, Ringworm & Fungal Infections, Scabies, Acne, Hair Loss, Nail Disorders & Venereal Diseases',
      };

    case 'ENDO':
      return {
        bn: 'ডায়াবেটিস (টাইপ ১ ও ২), থাইরয়েড (হাইপো/হাইপারথাইরয়েডিজম ও গলগণ্ড), গর্ভকালীন ডায়াবেটিস, হরমোনজনিত অনিয়মিত মাসিক ও পিসিওএস (PCOS), অতিরিক্ত ওজন, উচ্চতা না বাড়া ও বন্ধ্যাত্ব হরমোন',
        en: 'Diabetes, Thyroid & Goiter Disorders, Gestational Diabetes, PCOS & Hormonal Imbalance, Obesity, Growth & Pituitary Disorders',
      };

    case 'ENT':
      return {
        bn: 'কানে ব্যথা ও পুঁজ পড়া, কানে কম শোনা ও ভোঁ ভোঁ শব্দ, নাক বন্ধ ও পলিপ, সাইনোসাইটিস ও মাথা ব্যথা, টনসিল ও গলা ব্যথা, কণ্ঠস্বর পরিবর্তন, নাক ডাকা ও থাইরয়েড টিউমার সার্জারি',
        en: 'Ear Pain & Discharge, Hearing Loss & Tinnitus, Nasal Polyp & Sinusitis, Tonsillitis, Sore Throat & Hoarseness, Snoring, Head-Neck & Thyroid Surgery',
      };

    case 'HPB':
      return {
        bn: 'পিত্তথলি ও পিত্তনালীর পাথর, লিভার টিউমার ও ক্যান্সার, অগ্ন্যাশয়ের (প্যানক্রিয়াস) প্রদাহ ও টিউমার, জন্ডিস, লিভার ফোঁড়া ও ল্যাপারোস্কপিক সার্জারি',
        en: 'Gallbladder & Bile Duct Stones, Liver Tumor & Cancer, Pancreatic Diseases, Obstructive Jaundice, Liver Abscess & Hepatobiliary Surgery',
      };

    case 'GAST':
      return {
        bn: 'গ্যাস্ট্রিক ও আলসার, বুক জ্বালাপোড়া (GERD) ও অ্যাসিডিটি, আইবিএস (IBS) ও পেট ফাঁপা, দীর্ঘমেয়াদি ডায়রিয়া ও কোষ্ঠকাঠিন্য, ফ্যাটি লিভার, হেপাটাইটিস বি/সি ও জন্ডিস, রক্তবমি, এন্ডোস্কপি ও কোলনোস্কপি',
        en: 'Gastric Ulcer & Acid Reflux, IBS & Bloating, Chronic Diarrhea/Constipation, Fatty Liver, Hepatitis B/C & Jaundice, GI Bleeding, Endoscopy & Colonoscopy',
      };

    case 'GYN':
      if (spec.includes('oncology') || spec.includes('cancer')) {
        return {
          bn: 'জরায়ুমুখ ও ডিম্বাশয়ের ক্যান্সার, স্ত্রীরোগজনিত টিউমার ও সিস্ট, কলপোস্কপি ও ভায়া (VIA) পরীক্ষা, অনিয়মিত রক্তপাত, জরায়ু অপারেশন ও গাইনি সার্জারি',
          en: 'Cervical & Ovarian Cancer, Gynaecologic Tumors & Cysts, Colposcopy Screening, Abnormal Uterine Bleeding, Gynae Cancer Surgery',
        };
      }
      if (spec.includes('infertility') || spec.includes('infartility') || spec.includes('ivf') || spec.includes('reproductive')) {
        return {
          bn: 'বন্ধ্যাত্ব (Infertility), আইভিএফ (IVF) ও আইইউআই (IUI), প্রজনন হরমোন চিকিৎসা, পিসিওএস (PCOS), ডিম্বাশয়ের সিস্ট, জরায়ুর টিউমার, ল্যাপারোস্কপিক ও হিস্টেরোস্কপিক সার্জারি, প্রসূতি ও ডেলিভারি',
          en: 'Infertility, IVF & IUI, Reproductive Hormones & PCOS, Ovarian Cyst, Fibroids, Laparoscopy & Hysteroscopy, Pregnancy & Delivery',
        };
      }
      if (spec.includes('hysteroscopy') || spec.includes('laparoscopic')) {
        return {
          bn: 'গর্ভাবস্থা ও ডেলিভারি (নরমাল/সিজারিয়ান), জরায়ু টিউমার ও ডিম্বাশয়ের সিস্ট, মাসিকের সমস্যা, তলপেটে ব্যথা, ল্যাপারোস্কপিক ও হিস্টেরোস্কপিক সার্জারি, বন্ধ্যাত্ব',
          en: 'Pregnancy & Childbirth, Uterine Fibroids & Ovarian Cyst, Menstrual Disorders, Pelvic Pain, Laparoscopic & Hysteroscopic Surgery, Infertility',
        };
      }
      return {
        bn: 'গর্ভবতী মায়ের চেকআপ ও প্রসবপূর্ব সেবা, নরমাল ও সিজারিয়ান ডেলিভারি, অনিয়মিত মাসিক, সাদাস্রাব ও সংক্রমণ, তলপেটে ব্যথা, জরায়ু টিউমার ও ডিম্বাশয়ের সিস্ট',
        en: 'Pregnancy & Antenatal Care, Normal & Cesarean Delivery, Menstrual Disorders, Leucorrhea & Pelvic Infections, Fibroids & Ovarian Cysts',
      };

    case 'HAEM':
      return {
        bn: 'রক্তশূন্যতা (অ্যানিমিয়া), থ্যালাসেমিয়া, ব্লাড ক্যান্সার (লিউকেমিয়া ও লিম্ফোমা), প্লেটলেট কমে যাওয়া ও রক্তক্ষরণজনিত সমস্যা, রক্ত জমাট বাঁধা রোগ ও বোন ম্যারো পরীক্ষা',
        en: 'Anemia, Thalassemia, Blood Cancers (Leukemia & Lymphoma), Low Platelets & Bleeding Disorders, Clotting Disorders & Bone Marrow Care',
      };

    case 'MED':
      if (spec.includes('rheumatology')) {
        return {
          bn: 'সব ধরনের জ্বর (ডেঙ্গু, টাইফয়েড), বাতব্যথা ও রিউমাটয়েড আর্থ্রাইটিস, ইউরিক অ্যাসিড, কোমর ও গিঁট ব্যথা, ডায়াবেটিস, উচ্চ রক্তচাপ ও অভ্যন্তরীণ মেডিসিন',
          en: 'Fever (Dengue, Typhoid), Rheumatoid Arthritis & Joint Pain, Gout/Uric Acid, Autoimmune Disorders, Diabetes, Hypertension & General Medicine',
        };
      }
      if (spec.includes('endocrinology')) {
        return {
          bn: 'ডায়াবেটিস, থাইরয়েড ও হরমোন সমস্যা, জ্বর, উচ্চ রক্তচাপ, শ্বাসকষ্ট ও গ্যাস্ট্রিক, দীর্ঘমেয়াদি ও প্যালিয়েটিভ মেডিসিন সেবা',
          en: 'Diabetes, Thyroid & Hormone Disorders, Fever, Hypertension, Asthma, Gastric & Palliative Medicine Care',
        };
      }
      if (spec.includes('cardiology')) {
        return {
          bn: 'জ্বর, বুক ব্যথা ও উচ্চ রক্তচাপ, ডায়াবেটিস, কোলেস্টেরল, শ্বাসকষ্ট, দুর্বলতা ও সাধারণ মেডিসিন রোগ',
          en: 'Fever, Chest Pain & Hypertension, Diabetes, Cholesterol, Breathing Difficulty & General Internal Medicine',
        };
      }
      if (spec.includes('critical care') || spec.includes('ccm')) {
        return {
          bn: 'তীব্র জ্বর ও সংক্রমণ (সেপসিস), শ্বাসকষ্ট ও নিউমোনিয়া, জটিল আইসিইউ/ক্রিটিক্যাল রোগ, ডায়াবেটিস, উচ্চ রক্তচাপ ও অভ্যন্তরীণ মেডিসিন',
          en: 'Severe Fever & Sepsis, Pneumonia & Respiratory Distress, ICU/Critical Care, Diabetes, Hypertension & Internal Medicine',
        };
      }
      return {
        bn: 'সকল ধরনের জ্বর (ডেঙ্গু, টাইফয়েড, চিকুনগুনিয়া), ডায়াবেটিস, উচ্চ রক্তচাপ, হাঁপানি ও শ্বাসকষ্ট, গ্যাস্ট্রিক, জন্ডিস, রক্তস্বল্পতা, শরীর ব্যথা ও সাধারণ মেডিসিন',
        en: 'Fever (Dengue, Typhoid, Chikungunya), Diabetes, Hypertension, Asthma & Cough, Gastric, Jaundice, Anemia & General Internal Medicine',
      };

    case 'PHYS':
      return {
        bn: 'কোমর, ঘাড় ও হাঁটু ব্যথা, বাত ও আর্থ্রাইটিস, স্ট্রোক পরবর্তী প্যারালাইসিস পুনর্বাসন, হাড় ও মাংসপেশির আঘাত, স্লিপ ডিস্ক (PLID), ফ্রোজেন শোল্ডার ও ফিজিওথেরাপি',
        en: 'Back, Neck & Knee Pain, Arthritis, Post-Stroke Paralysis Rehab, Disc Prolapse (PLID), Frozen Shoulder, Sports Injury & Physiotherapy',
      };

    case 'NEPH':
      return {
        bn: 'কিডনি রোগ ও ক্রিয়েটিনিন বৃদ্ধি, দীর্ঘমেয়াদি কিডনি ফেইলিউর ও ডায়ালাইসিস, প্রস্রাবে প্রোটিন বা রক্ত যাওয়া, শরীর ফুলে যাওয়া, মূত্রনালীর সংক্রমণ (UTI), অনিয়ন্ত্রিত উচ্চ রক্তচাপ',
        en: 'Kidney Disease & High Creatinine, Chronic Kidney Failure & Dialysis, Protein/Blood in Urine, Body Swelling, UTI & Resistant Hypertension',
      };

    case 'CNEP':
      return {
        bn: 'শিশুদের কিডনি রোগ, নেফ্রোটিক সিনড্রোম (শরীর ও মুখ ফুলে যাওয়া), শিশুদের প্রস্রাবে ইনফেকশন (UTI), প্রস্রাবে রক্ত, জন্মগত কিডনি সমস্যা ও উচ্চ রক্তচাপ',
        en: 'Pediatric Kidney Disease, Nephrotic Syndrome (Swelling), Childhood UTI, Hematuria, Congenital Kidney Disorders & Hypertension',
      };

    case 'NEUR':
      return {
        bn: 'স্ট্রোক ও প্যারালাইসিস, তীব্র মাথা ব্যথা ও মাইগ্রেন, মাথা ঘোরা (ভার্টিগো), মৃগী রোগ (খিঁচুনি), হাত-পা ঝিনঝিন ও স্নায়ু দুর্বলতা, পারকিনসন, স্মৃতিশক্তি লোপ ও ঘাড়-কোমরের স্নায়ু ব্যথা',
        en: 'Stroke & Paralysis, Migraine & Headache, Vertigo/Dizziness, Epilepsy & Seizures, Neuropathy & Numbness, Parkinson’s, Memory & Nerve Disorders',
      };

    case 'NSUR':
      return {
        bn: 'ব্রেন টিউমার, মাথায় আঘাত ও রক্তক্ষরণ, স্ট্রোক অপারেশন, মেরুদণ্ডের হাড় সরে যাওয়া (PLID/স্পাইন সার্জারি), স্নায়ু ও স্কাল বেস সার্জারি',
        en: 'Brain Tumor, Head Injury & Brain Hemorrhage, Stroke Surgery, Spine & Disc Prolapse (PLID), Skull Base Neurosurgery',
      };

    case 'ONC':
      if (spec.includes('surgical')) {
        return {
          bn: 'স্তন ক্যান্সার ও টিউমার অপারেশন, পরিপাকতন্ত্র ও কোলন ক্যান্সার, মুখ ও গলার ক্যান্সার, নরম টিস্যু ও শরীরের যেকোনো টিউমার সার্জারি',
          en: 'Breast Cancer & Tumor Surgery, Colorectal & GI Cancer Surgery, Head-Neck Cancer, Soft Tissue Tumor Resection',
        };
      }
      return {
        bn: 'স্তন, ফুসফুস, পাকস্থলী, জরায়ু ও মুখগহ্বরের ক্যান্সার, কেমোথেরাপি, রেডিওথেরাপি পরামর্শ, টার্গেটেড থেরাপি ও ক্যান্সার ফলো-আপ',
        en: 'Breast, Lung, Stomach, Cervical & Oral Cancers, Chemotherapy, Radiotherapy Guidance, Targeted Therapy & Cancer Follow-up',
      };

    case 'EYE':
      return {
        bn: 'চোখের ছানি ও ফ্যাকো অপারেশন, গ্লুকোমা (চোখের চাপ বৃদ্ধি), চোখে ঝাপসা দেখা ও চশমার পাওয়ার পরীক্ষা, চোখ লাল হওয়া, এলার্জি, চোখের পানি পড়া ও ডায়াবেটিক রেটিনা পরীক্ষা',
        en: 'Cataract & Phaco Surgery, Glaucoma (High Eye Pressure), Blurred Vision & Refraction, Red Eye, Allergy, Watering & Diabetic Eye Screening',
      };

    case 'ORTH':
      if (spec.includes('spine') || spec.includes('spinal')) {
        return {
          bn: 'মেরুদণ্ডের বাঁকা বা আঘাত (স্কোলিওসিস), কোমর ও ঘাড়ের ডিস্ক প্রোল্যাপ্স (PLID), স্পাইন সার্জারি, হাড় ভাঙা ও জয়েন্ট ব্যথা',
          en: 'Spine Injury & Scoliosis, Cervical/Lumbar Disc Prolapse (PLID), Spine Surgery, Fractures & Joint Disorders',
        };
      }
      if (spec.includes('hand') || spec.includes('microsurgery')) {
        return {
          bn: 'হাত ও আঙুলের আঘাত, রগ ও স্নায়ু কাটা (মাইক্রোসার্জারি), হাড় ভাঙা ও জোড়া লাগানো, জয়েন্ট ব্যথা ও প্লাস্টিক ট্রমা কেয়ার',
          en: 'Hand & Finger Trauma, Tendon & Nerve Repair (Microsurgery), Bone Fractures, Joint Pain & Orthopedic Trauma',
        };
      }
      if (spec.includes('hip') || spec.includes('knee') || spec.includes('arthroscop') || spec.includes('arthoscop')) {
        return {
          bn: 'হাঁটু ও হিপ জয়েন্ট প্রতিস্থাপন (Replacement), লিগামেন্ট ও মেনিস্কাস ইনজুরি (আর্থ্রোস্কপি), হাড় ক্ষয় ও আর্থ্রাইটিস, হাড় ভাঙা',
          en: 'Hip & Knee Joint Replacement, ACL/Meniscus Tear (Arthroscopy), Osteoarthritis, Bone Fractures & Trauma',
        };
      }
      return {
        bn: 'হাড় ভাঙা ও দুর্ঘটনাজনিত আঘাত (ট্রমা), কোমর-ঘাড়-হাঁটু ব্যথা, বাত ও আর্থ্রাইটিস, ইউরিক অ্যাসিড ও হাড় ক্ষয়, লিগামেন্ট ইনজুরি, জয়েন্ট প্রতিস্থাপন ও অর্থোপেডিক সার্জারি',
        en: 'Bone Fractures & Trauma, Back, Neck & Knee Pain, Arthritis, Osteoporosis, Ligament Injury, Joint Replacement & Orthopedic Surgery',
      };

    case 'PED':
      if (spec.includes('neurology') || spec.includes('neuroscience')) {
        return {
          bn: 'শিশুদের খিঁচুনি ও মৃগী রোগ, শিশুর কথা বলা বা হাঁটায় দেরি, অটিজম ও বিকাশজনিত সমস্যা, সেরিব্রাল পালসি, শিশুদের মাথা ব্যথা ও স্নায়ুরোগ',
          en: 'Childhood Seizures & Epilepsy, Developmental Delay & Autism, Cerebral Palsy, Pediatric Headache & Nerve Disorders',
        };
      }
      if (spec.includes('haematology')) {
        return {
          bn: 'নবজাতক ও শিশুদের জ্বর, কাশি, ডায়রিয়া ও নিউমোনিয়া, শিশুদের রক্তশূন্যতা ও থ্যালাসেমিয়া, টিকা ও পুষ্টি পরামর্শ',
          en: 'Newborn & Child Fever, Pneumonia & Diarrhea, Pediatric Anemia & Thalassemia, Vaccination & Nutrition',
        };
      }
      return {
        bn: 'নবজাতকের জন্ডিস ও সংক্রমণ, শিশুদের জ্বর, সর্দি-কাশি, নিউমোনিয়া, ব্রঙ্কিওলাইটিস ও শ্বাসকষ্ট, ডায়রিয়া, বমি, কৃমি, খিঁচুনি, অপুষ্টি, ওজন না বাড়া ও শিশু টিকা',
        en: 'Newborn Jaundice & Care, Child Fever, Cough, Pneumonia, Bronchiolitis & Asthma, Diarrhea, Worms, Growth/Nutrition & Child Immunization',
      };

    case 'CHAE':
      return {
        bn: 'শিশুদের থ্যালাসেমিয়া ও রক্তশূন্যতা, শিশু ব্লাড ক্যান্সার (লিউকেমিয়া), প্লেটলেট ও রক্তক্ষরণ সমস্যা, এনআইসিইউ/পিআইসিইউ পরবর্তী শিশু রোগ',
        en: 'Pediatric Thalassemia & Anemia, Childhood Leukemia/Cancer, Platelet & Bleeding Disorders, PICU & Pediatric Blood Care',
      };

    case 'PSUR':
      if (spec.includes('urology')) {
        return {
          bn: 'নবজাতক ও শিশুদের জন্মগত ত্রুটি সার্জারি, শিশুদের হার্নিয়া, হাইড্রোসিল ও অণ্ডকোষের সমস্যা, শিশু মূত্রনালী ও কিডনির সার্জারি, খৎনা ও অ্যাপেনডিক্স',
          en: 'Pediatric Congenital Defects, Child Hernia, Hydrocele & Undescended Testis, Pediatric Urology Surgery, Appendicitis & Circumcision',
        };
      }
      return {
        bn: 'নবজাতক ও শিশুদের জন্মগত ত্রুটি, শিশুদের হার্নিয়া, হাইড্রোসিল, অ্যাপেনডিসাইটিস, খৎনা, পেটের টিউমার ও জরুরি শিশু সার্জারি',
        en: 'Neonatal & Congenital Surgery, Child Hernia, Hydrocele, Appendicitis, Circumcision, Pediatric Tumors & General Child Surgery',
      };

    case 'PLAS':
      return {
        bn: 'পোড়া রোগী ও পোড়াজনিত চামড়া টান (কনট্র্যাকচার), ঠোঁট কাটা ও তালু কাটা, ক্ষত ও ঘা পুনর্গঠন, কাটা দাগ ও কেলয়েড, কসমেটিক ও মাইক্রোসার্জারি',
        en: 'Burn Injury & Contracture Release, Cleft Lip & Palate, Scar/Keloid Revision, Wound Reconstruction & Cosmetic Surgery',
      };

    case 'PSYC':
      return {
        bn: 'বিষণ্নতা (ডিপ্রেশন) ও দুশ্চিন্তা (অ্যাংজাইটি), ঘুমের সমস্যা (অনিদ্রা), শুচিবাই (OCD), প্যানিক অ্যাটাক, মাইগ্রেন/টেনশন, মাদকাসক্তি ও মানসিক চাপ, দাম্পত্য ও সেক্সুয়াল মেডিসিন',
        en: 'Depression & Anxiety, Insomnia & Sleep Disorders, OCD & Panic Attacks, Addiction & Stress, Sexual Medicine & Behavioral Health',
      };

    case 'CHES':
      if (spec.includes('thoracic') || spec.includes('thorasic')) {
        return {
          bn: 'ফুসফুসে পানি বা পুঁজ জমা, বুকের টিউমার ও ফুসফুস ক্যান্সার সার্জারি, বুকে আঘাত, প্লিউরাল ইফিউশন ও থোরাসিক সার্জারি',
          en: 'Pleural Effusion & Empyema, Lung Tumor & Thoracic Cancer Surgery, Chest Trauma & Cardiothoracic Procedures',
        };
      }
      if (spec.includes('allergy')) {
        return {
          bn: 'অ্যাজমা (হাঁপানি) ও শ্বাসকষ্ট, দীর্ঘমেয়াদি কাশি, যক্ষ্মা (TB), সিওপিডি (COPD), ফুসফুস সংক্রমণ এবং নাক-চর্ম-শ্বাসতন্ত্রের এলার্জি ইমিউনোথেরাপি',
          en: 'Asthma & Wheezing, Chronic Cough, Tuberculosis (TB), COPD, Lung Infections & Allergy Immunotherapy',
        };
      }
      return {
        bn: 'হাঁপানি (অ্যাজমা) ও শ্বাসকষ্ট, সিওপিডি (COPD), নিউমোনিয়া, ব্রঙ্কাইটিস, যক্ষ্মা (TB), ফুসফুসে পানি জমা, দীর্ঘমেয়াদি কাশি, নাক ডাকা ও ঘুমের শ্বাসরোগ',
        en: 'Asthma & Breathlessness, COPD, Pneumonia, Bronchitis, Tuberculosis (TB), Pleural Effusion, Chronic Cough & Sleep Apnea',
      };

    case 'SURG':
      return {
        bn: 'পিত্তথলির পাথর (ল্যাপারোস্কপি), হার্নিয়া ও হাইড্রোসিল, অ্যাপেনডিসাইটিস, স্তনের চাকা বা টিউমার, ফোঁড়া, সিস্ট ও শরীরের বিভিন্ন টিউমার, পাইলস-ফিস্টুলা সার্জারি',
        en: 'Gallbladder Stones (Laparoscopy), Hernia & Hydrocele, Appendicitis, Breast Lump, Abscess & Tumor Excision, Piles & Fistula',
      };

    case 'COLO':
      return {
        bn: 'পাইলস (অর্শ), এনাল ফিশার ও ফিস্টুলা, মলদ্বারে রক্তপাত ও ব্যথা, কোষ্ঠকাঠিন্য, কোলন ও রেকটাম টিউমার/ক্যান্সার, পেলভিক ফ্লোর সমস্যা, স্তন ও ল্যাপারোস্কপিক সার্জারি',
        en: 'Piles (Hemorrhoids), Anal Fissure & Fistula, Rectal Bleeding, Chronic Constipation, Colorectal Cancer, Pelvic Floor Disorders, Breast & Laparoscopy',
      };

    case 'UROL':
      if (spec.includes('transplant')) {
        return {
          bn: 'কিডনি ও মূত্রনালীর পাথর (লেজার/এন্ডোইউরোলজি), প্রোস্টেট বড় হওয়া, প্রস্রাব আটকে যাওয়া বা জ্বালাপোড়া, কিডনি প্রতিস্থাপন ও পুরুষ বন্ধ্যাত্ব/যৌন স্বাস্থ্য',
          en: 'Kidney & Ureteric Stones (Endourology), Prostate Enlargement, Urinary Obstruction/UTI, Renal Transplant & Male Andrology',
        };
      }
      return {
        bn: 'কিডনি, মূত্রনালী ও মূত্রথলির পাথর, প্রোস্টেট সমস্যা, ঘনঘন প্রস্রাব বা জ্বালাপোড়া, প্রস্রাবে রক্ত, অণ্ডকোষের ব্যথা/ফোলা, পুরুষ বন্ধ্যাত্ব ও এন্ডোইউরোলজি সার্জারি',
        en: 'Kidney, Ureter & Bladder Stones, Prostate Disorders, Urinary Tract Symptoms, Hematuria, Male Infertility & Endourology',
      };

    case 'VASC':
      return {
        bn: 'পায়ে আঁকাবাঁকা শিরা ফুলে যাওয়া (ভেরিকোজ ভেইন), হাত-পায়ের রক্তনালী ব্লক, ডায়াবেটিক পায়ের ক্ষত, ডায়ালাইসিস ফিস্টুলা (AVF) ও হার্ট-রক্তনালী সার্জারি',
        en: 'Varicose Veins, Peripheral Arterial Blockage, Diabetic Foot Vascular Care, Dialysis AV Fistula & Endovascular Surgery',
      };

    case 'DENT':
      return {
        bn: 'আঁকাবাঁকা দাঁত সোজা করা (ব্রেসেস ও অর্থোডন্টিক্স), দাঁতে ব্যথা ও শিরশির করা, মাড়ি ফোলা ও রক্তপাত, আক্কেল দাঁত ও রুট ক্যানাল চিকিৎসা, স্কেলিং ও ক্যাভিটি ফিলিং',
        en: 'Braces & Orthodontics, Jaw Alignment, Toothache & Root Canal, Gum Disease, Wisdom Tooth, Scaling & Oral Surgery',
      };

    case 'NUTR':
      return {
        bn: 'ওজন নিয়ন্ত্রণ ও স্থূলতা, ডায়াবেটিক ডায়েট ও কিডনি ডায়েট, গর্ভকালীন ও শিশু পুষ্টি, হার্ট ও লিভার রোগীর ডায়েট প্ল্যান, জেনেটিক ও থেরাপিউটিক ডায়েট চার্ট',
        en: 'Weight Management & Obesity, Diabetic & Renal Diet Plans, Pregnancy & Child Nutrition, Cardiac & Liver Dietetics, Clinical Nutrition Counseling',
      };

    default:
      return {
        bn: 'বিশেষায়িত রোগ নির্ণয় ও পরামর্শ',
        en: 'Specialized Consultation & Clinical Care',
      };
  }
}

export function buildRealDcimchCatalog(): {
  departments: Department[];
  specialists: Specialist[];
  buildings: Building[];
  chambers: Chamber[];
  serialContacts: SerialContact[];
  doctors: Doctor[];
  weeklySchedules: WeeklySchedule[];
  doctorLeaves: DoctorLeave[];
} {
  const specialists: Specialist[] = [];
  const specMap = new Map<string, Specialist>();
  const doctors: Doctor[] = [];
  const weeklySchedules: WeeklySchedule[] = [];
  const doctorLeaves: DoctorLeave[] = [];
  const chambersMap = new Map<string, Chamber>();

  RAW_DOCTORS.forEach((raw, idx) => {
    const dept = REAL_DEPARTMENTS.find((d) => d.code === raw.deptCode)!;
    const specKey = `${dept.id}::${raw.specialtyEn}`;
    let spec = specMap.get(specKey);
    if (!spec) {
      spec = {
        id: `spec-${specialists.length + 1}`,
        departmentId: dept.id,
        titleBn: raw.specialtyBn || raw.specialtyEn,
        titleEn: raw.specialtyEn,
      };
      specMap.set(specKey, spec);
      specialists.push(spec);
    }

    const docId = `doc-${idx + 1}`;
    const docCode = `DCIM-${String(101 + idx)}`;
    const serialPhone = raw.serialPhone || DEPT_PHONE_MAP[raw.deptCode] || FULL_HOTLINE_NUMBER;

    let designationEn = raw.designationEn || 'Consultant';
    let designationBn = raw.designationBn || 'কনসালটেন্ট';
    if (!raw.designationEn && !raw.designationBn) {
      if (raw.nameEn.startsWith('Prof.')) {
        designationEn = 'Professor';
        designationBn = 'অধ্যাপক';
      } else if (raw.nameEn.startsWith('Assoc. Prof.')) {
        designationEn = 'Associate Professor';
        designationBn = 'সহযোগী অধ্যাপক';
      } else if (raw.nameEn.startsWith('Asst. Prof.')) {
        designationEn = 'Assistant Professor';
        designationBn = 'সহকারী অধ্যাপক';
      } else if (raw.deptCode === 'NUTR' && !raw.nameEn.startsWith('Dr.')) {
        designationEn = 'Senior Nutritionist';
        designationBn = 'সিনিয়র পুষ্টিবিদ';
      }
    }

    const treated = resolveTreatedConditions(raw);

    doctors.push({
      id: docId,
      doctorCode: docCode,
      nameBn: raw.nameBn || raw.nameEn,
      nameEn: raw.nameEn,
      photoUrl: '',
      departmentId: dept.id,
      specialistId: spec.id,
      degrees: raw.degrees,
      designationBn,
      designationEn,
      experienceYears: raw.nameEn.startsWith('Prof.') ? 20 : raw.nameEn.startsWith('Assoc.') ? 14 : 10,
      buildingId: raw.bhaban,
      floor: raw.lift,
      roomNumber: raw.room,
      liftLevel: raw.lift,
      workPlace: raw.workPlace,
      freshVisitFee: raw.freshVisit,
      followUpVisitFee: raw.followUpVisit || '',
      reportVisitFee: raw.reportVisit || '',
      roomExt: raw.roomExt || '',
      attnExt: raw.attnExt || '',
      doctorMobile: raw.doctorMobile || '',
      chamberOffNotice: raw.chamberOffNotice || '',
      shiftLabel: raw.shift,
      serialPhone,
      advanceSerialAvailable: true,
      sameDaySerialAvailable: true,
      walkInSerialAvailable: true,
      isActive: true,
      treatedConditionsBn: treated.bn,
      treatedConditionsEn: treated.en,
      notesBn: raw.notesBn || '',
      notesEn: raw.notesEn || '',
    });

    if (raw.leaveSpec) {
      doctorLeaves.push({
        id: `lv-seed-${docId}`,
        doctorId: docId,
        startDate: raw.leaveSpec.startDate,
        endDate: raw.leaveSpec.endDate,
        isIndefinite: raw.leaveSpec.isIndefinite,
        reasonBn: raw.leaveSpec.reasonBn,
        reasonEn: raw.leaveSpec.reasonEn,
      });
    }

    raw.slots.forEach((slot, sIdx) => {
      const bldId = slot.bhaban || raw.bhaban;
      const lift = slot.lift || raw.lift;
      const room = slot.room || raw.room;

      const chKey = `${bldId}|${lift}|${room}`;
      if (!chambersMap.has(chKey) && room && room !== '—') {
        chambersMap.set(chKey, {
          id: `ch-${chambersMap.size + 1}`,
          buildingId: bldId,
          floor: lift,
          roomNumber: room,
          labelBn: `রুম ${room} (${lift})`,
          labelEn: `Room ${room} (${lift})`,
        });
      }

      slot.days.forEach((dayIdx) => {
        weeklySchedules.push({
          id: `ws-${docId}-${sIdx}-${dayIdx}`,
          doctorId: docId,
          chamberLabelBn: slot.labelBn,
          chamberLabelEn: slot.labelEn,
          buildingId: bldId,
          floor: lift,
          roomNumber: room,
          dayOfWeek: dayIdx,
          startTime: slot.start,
          endTime: slot.end,
          validFrom: '2026-01-01',
          validUntil: '2028-12-31',
          isActive: true,
        });
      });
    });
  });

  const deptIdsWithDoctors = new Set(doctors.map((d) => d.departmentId));
  const departments = REAL_DEPARTMENTS.filter((d) => deptIdsWithDoctors.has(d.id));
  const deptPriorityMap = new Map(departments.map((d, i) => [d.id, i]));

  doctors.sort((a, b) => {
    const pa = deptPriorityMap.get(a.departmentId) ?? 999;
    const pb = deptPriorityMap.get(b.departmentId) ?? 999;
    if (pa !== pb) return pa - pb;
    return a.id.localeCompare(b.id, undefined, { numeric: true });
  });

  return {
    departments,
    specialists,
    buildings: REAL_BUILDINGS,
    chambers: Array.from(chambersMap.values()),
    serialContacts: REAL_SERIAL_CONTACTS,
    doctors,
    weeklySchedules,
    doctorLeaves,
  };
}
