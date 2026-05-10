import bcryptjs from 'bcryptjs';
import { Tutor } from './models/Tutor.js';
import { Review } from './models/Review.js';
import { makeSlots } from './utils.js';

const SEED_TUTORS = [
  {
    name:"Dr. Eleanor Voss", email:"eleanor@tutora.com", password:"pass",
    avatarColor:"#3D5A94", subjects:["Mathematics","Physics"],
    experience:8, expertise:"Expert", hourlyRate:85,
    phone:"+1 617 555 0192",
    bio:"PhD in Applied Mathematics from MIT with eight years of tutoring undergrad and postgrad students. I specialise in calculus, linear algebra, and quantum mechanics — combining rigorous theory with intuitive explanation. My students consistently achieve top grades.",
    scheduleAvailability: { Mon:["09:00","10:00","14:00","15:00"], Tue:["09:00","10:00","11:00"], Wed:["14:00","15:00","16:00"], Thu:["09:00","10:00"], Fri:["13:00","14:00","15:00"] },
  },
  {
    name:"Marcus Bellamy", email:"marcus@tutora.com", password:"pass",
    avatarColor:"#6B4F8A", subjects:["English Literature","History"],
    experience:5, expertise:"Advanced", hourlyRate:60,
    phone:"+44 7700 900123",
    bio:"MA in English Literature from Oxford. Published essayist and former secondary school teacher passionate about helping students engage deeply with texts. I focus on developing analytical thinking and writing craft for exams, coursework, and university applications.",
    scheduleAvailability: { Mon:["10:00","11:00","17:00","18:00"], Wed:["10:00","11:00","17:00","18:00","19:00"], Fri:["10:00","11:00","13:00"], Sat:["09:00","10:00","11:00","13:00","14:00"] },
  },
  {
    name:"Priya Narayan", email:"priya@tutora.com", password:"pass",
    avatarColor:"#3A7A5C", subjects:["Computer Science","Mathematics"],
    experience:6, expertise:"Expert", hourlyRate:95,
    phone:"+1 415 555 0287",
    bio:"Senior software engineer with six years of tutoring. I specialise in algorithms, data structures, Python, JavaScript, and competitive programming. I make abstract CS concepts concrete and immediately applicable, with a strong focus on problem-solving patterns.",
    scheduleAvailability: { Tue:["18:00","19:00"], Thu:["18:00","19:00"], Sat:["09:00","10:00","11:00","13:00","14:00","15:00"] },
  },
  {
    name:"Isabelle Fontaine", email:"isabelle@tutora.com", password:"pass",
    avatarColor:"#8A4F4F", subjects:["Spanish","French"],
    experience:10, expertise:"Expert", hourlyRate:70,
    phone:"+33 6 12 34 56 78",
    bio:"Native French speaker with a degree in Hispanic Studies from the Sorbonne and a decade of language teaching. My immersive conversational methodology builds real-world fluency rapidly. I adapt to any learning style, from total beginners to advanced speakers preparing for DELF/DELE examinations.",
    scheduleAvailability: { Mon:["09:00","10:00","11:00","17:00","18:00","19:00"], Tue:["09:00","10:00","17:00","18:00"], Thu:["09:00","10:00","17:00","18:00","19:00"], Sat:["10:00","11:00","13:00","14:00"] },
  },
];

const SEED_REVIEWS = [
  { tutorId:"t1", studentName:"Alice M.", rating:5, comment:"Dr. Voss transformed my calculus understanding completely. My exam marks jumped from a C to an A in one term — can't recommend her enough.", date:"2026-04-15" },
  { tutorId:"t1", studentName:"Ben K.", rating:5, comment:"Incredibly patient and thorough. The way she connects physics to real-world examples makes everything click.", date:"2026-04-22" },
  { tutorId:"t2", studentName:"Alice M.", rating:5, comment:"Marcus makes literature feel genuinely alive. Our Shakespeare deep-dives were some of my favourite sessions ever.", date:"2026-04-18" },
];

export async function seedDatabase() {
  try {
    const tutorCount = await Tutor.countDocuments();
    if (tutorCount > 0) return;

    for (const tutorData of SEED_TUTORS) {
      const hashedPassword = await bcryptjs.hash(tutorData.password, 10);
      const tutor = new Tutor({
        ...tutorData,
        password: hashedPassword,
        role: 'tutor',
        slots: makeSlots(tutorData.email, tutorData.scheduleAvailability)
      });
      await tutor.save();
    }

    console.log('Database seeded successfully');
  } catch (err) {
    console.error('Seeding error:', err);
  }
}
