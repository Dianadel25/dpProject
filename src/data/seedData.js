import { makeSlots } from '../utils';

export const SUBJECTS = [
  "Mathematics","Physics","Chemistry","Biology",
  "English Literature","History","Computer Science",
  "Spanish","French","Music Theory","Economics","Psychology"
];

export const EXPERTISE = ["Beginner","Intermediate","Advanced","Expert"];
export const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
export const TIMES = ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00"];

export const SEED_REVIEWS = [
  { id:"sr1", tutorId:"t1", studentId:"s0", studentName:"Alice M.", rating:5, comment:"Dr. Voss transformed my calculus understanding completely. My exam marks jumped from a C to an A in one term — can't recommend her enough.", date:"2026-04-15" },
  { id:"sr2", tutorId:"t1", studentId:"s1", studentName:"Ben K.", rating:5, comment:"Incredibly patient and thorough. The way she connects physics to real-world examples makes everything click.", date:"2026-04-22" },
  { id:"sr3", tutorId:"t1", studentId:"s2", studentName:"Cara L.", rating:4, comment:"Very knowledgeable, and always happy to slow down and revisit topics. Sometimes moves quickly, but that's the only small thing.", date:"2026-05-01" },
  { id:"sr4", tutorId:"t2", studentId:"s0", studentName:"Alice M.", rating:5, comment:"Marcus makes literature feel genuinely alive. Our Shakespeare deep-dives were some of my favourite sessions ever.", date:"2026-04-18" },
  { id:"sr5", tutorId:"t2", studentId:"s3", studentName:"Dan P.", rating:4, comment:"Great at structuring essays and building arguments. My writing has tightened considerably since working with Marcus.", date:"2026-04-30" },
  { id:"sr6", tutorId:"t3", studentId:"s1", studentName:"Ben K.", rating:5, comment:"Went from zero Python to building my own web scraper in 8 sessions. Priya is simply exceptional.", date:"2026-05-03" },
  { id:"sr7", tutorId:"t3", studentId:"s2", studentName:"Cara L.", rating:5, comment:"Data structures finally clicked for me. Priya has an incredible ability to find exactly the right analogy.", date:"2026-05-07" },
  { id:"sr8", tutorId:"t4", studentId:"s3", studentName:"Dan P.", rating:4, comment:"Isabelle's conversational approach really works. My Spanish confidence has grown enormously in just a few weeks.", date:"2026-05-02" },
  { id:"sr9", tutorId:"t4", studentId:"s0", studentName:"Alice M.", rating:5, comment:"¡Excelente profesora! Warm, encouraging, and extremely effective. Perfect for any level.", date:"2026-05-08" },
];

export const SEED_TUTORS = [
  {
    id:"t1", role:"tutor", name:"Dr. Eleanor Voss", email:"eleanor@tutora.com", password:"pass",
    avatarColor:"#3D5A94", subjects:["Mathematics","Physics"],
    experience:8, expertise:"Expert", hourlyRate:85,
    phone:"+1 617 555 0192",
    bio:"PhD in Applied Mathematics from MIT with eight years of tutoring undergrad and postgrad students. I specialise in calculus, linear algebra, and quantum mechanics — combining rigorous theory with intuitive explanation. My students consistently achieve top grades.",
    slots: makeSlots("t1", { Mon:["09:00","10:00","14:00","15:00"], Tue:["09:00","10:00","11:00"], Wed:["14:00","15:00","16:00"], Thu:["09:00","10:00"], Fri:["13:00","14:00","15:00"] }),
  },
  {
    id:"t2", role:"tutor", name:"Marcus Bellamy", email:"marcus@tutora.com", password:"pass",
    avatarColor:"#6B4F8A", subjects:["English Literature","History"],
    experience:5, expertise:"Advanced", hourlyRate:60,
    phone:"+44 7700 900123",
    bio:"MA in English Literature from Oxford. Published essayist and former secondary school teacher passionate about helping students engage deeply with texts. I focus on developing analytical thinking and writing craft for exams, coursework, and university applications.",
    slots: makeSlots("t2", { Mon:["10:00","11:00","17:00","18:00"], Wed:["10:00","11:00","17:00","18:00","19:00"], Fri:["10:00","11:00","13:00"], Sat:["09:00","10:00","11:00","13:00","14:00"] }),
  },
  {
    id:"t3", role:"tutor", name:"Priya Narayan", email:"priya@tutora.com", password:"pass",
    avatarColor:"#3A7A5C", subjects:["Computer Science","Mathematics"],
    experience:6, expertise:"Expert", hourlyRate:95,
    phone:"+1 415 555 0287",
    bio:"Senior software engineer with six years of tutoring. I specialise in algorithms, data structures, Python, JavaScript, and competitive programming. I make abstract CS concepts concrete and immediately applicable, with a strong focus on problem-solving patterns.",
    slots: makeSlots("t3", { Tue:["18:00","19:00"], Thu:["18:00","19:00"], Sat:["09:00","10:00","11:00","13:00","14:00","15:00"] }),
  },
  {
    id:"t4", role:"tutor", name:"Isabelle Fontaine", email:"isabelle@tutora.com", password:"pass",
    avatarColor:"#8A4F4F", subjects:["Spanish","French"],
    experience:10, expertise:"Expert", hourlyRate:70,
    phone:"+33 6 12 34 56 78",
    bio:"Native French speaker with a degree in Hispanic Studies from the Sorbonne and a decade of language teaching. My immersive conversational methodology builds real-world fluency rapidly. I adapt to any learning style, from total beginners to advanced speakers preparing for DELF/DELE examinations.",
    slots: makeSlots("t4", { Mon:["09:00","10:00","11:00","17:00","18:00","19:00"], Tue:["09:00","10:00","17:00","18:00"], Thu:["09:00","10:00","17:00","18:00","19:00"], Sat:["10:00","11:00","13:00","14:00"] }),
  },
];
