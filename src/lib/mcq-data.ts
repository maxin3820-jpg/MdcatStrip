export type Subject =
  | "biology"
  | "chemistry"
  | "physics"
  | "english"
  | "logical-reasoning";

export interface MCQ {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const subjects: { slug: Subject; name: string; icon: string; color: string }[] = [
  {
    slug: "biology",
    name: "Biology",
    icon: "🧬",
    color: "bg-green-50 border-green-200 hover:border-green-400",
  },
  {
    slug: "chemistry",
    name: "Chemistry",
    icon: "⚗️",
    color: "bg-blue-50 border-blue-200 hover:border-blue-400",
  },
  {
    slug: "physics",
    name: "Physics",
    icon: "⚛️",
    color: "bg-purple-50 border-purple-200 hover:border-purple-400",
  },
  {
    slug: "english",
    name: "English",
    icon: "📖",
    color: "bg-yellow-50 border-yellow-200 hover:border-yellow-400",
  },
  {
    slug: "logical-reasoning",
    name: "Logical Reasoning",
    icon: "🧩",
    color: "bg-red-50 border-red-200 hover:border-red-400",
  },
];

export const mcqData: Record<Subject, MCQ[]> = {
  biology: [
    {
      id: 1,
      question: "Which organelle is known as the powerhouse of the cell?",
      options: ["Nucleus", "Ribosome", "Mitochondria", "Golgi apparatus"],
      correctIndex: 2,
      explanation:
        "Mitochondria produce ATP through cellular respiration, supplying the cell with energy.",
    },
    {
      id: 2,
      question: "The process by which plants make food using sunlight is called:",
      options: ["Respiration", "Photosynthesis", "Fermentation", "Transpiration"],
      correctIndex: 1,
      explanation:
        "Photosynthesis converts CO₂ and water into glucose using light energy captured by chlorophyll.",
    },
    {
      id: 3,
      question: "DNA stands for:",
      options: [
        "Deoxyribonucleic Acid",
        "Deoxyribose Nucleic Acid",
        "Diribonucleic Acid",
        "Deoxyribonitric Acid",
      ],
      correctIndex: 0,
      explanation:
        "DNA (Deoxyribonucleic Acid) is the molecule that carries genetic information in living organisms.",
    },
    {
      id: 4,
      question: "Which blood group is known as the universal donor?",
      options: ["A", "B", "AB", "O"],
      correctIndex: 3,
      explanation:
        "Blood group O negative lacks A, B, and Rh antigens, making it compatible with all blood types in emergency transfusions.",
    },
    {
      id: 5,
      question: "The basic structural and functional unit of life is the:",
      options: ["Tissue", "Organ", "Cell", "Organism"],
      correctIndex: 2,
      explanation:
        "The cell is the smallest unit that can carry out all the processes associated with life.",
    },
  ],
  chemistry: [
    {
      id: 1,
      question: "The atomic number of Carbon is:",
      options: ["4", "6", "8", "12"],
      correctIndex: 1,
      explanation:
        "Carbon has 6 protons in its nucleus, giving it an atomic number of 6.",
    },
    {
      id: 2,
      question: "Which of the following is a noble gas?",
      options: ["Nitrogen", "Oxygen", "Argon", "Chlorine"],
      correctIndex: 2,
      explanation:
        "Argon (Ar) is in Group 18 of the periodic table and has a completely filled outer electron shell.",
    },
    {
      id: 3,
      question: "The pH of a neutral solution at 25°C is:",
      options: ["0", "7", "14", "1"],
      correctIndex: 1,
      explanation:
        "A neutral solution has equal concentrations of H⁺ and OH⁻ ions, giving a pH of 7.",
    },
    {
      id: 4,
      question: "Avogadro's number is approximately:",
      options: ["6.022 × 10²³", "3.14 × 10⁸", "9.8 × 10⁻³", "1.6 × 10⁻¹⁹"],
      correctIndex: 0,
      explanation:
        "Avogadro's number (6.022 × 10²³) represents the number of particles in one mole of a substance.",
    },
    {
      id: 5,
      question: "An acid is a substance that:",
      options: [
        "Accepts protons",
        "Donates protons",
        "Accepts electrons",
        "Donates hydroxide ions",
      ],
      correctIndex: 1,
      explanation:
        "According to the Brønsted–Lowry definition, an acid is a proton (H⁺) donor.",
    },
  ],
  physics: [
    {
      id: 1,
      question: "The SI unit of force is:",
      options: ["Joule", "Watt", "Newton", "Pascal"],
      correctIndex: 2,
      explanation:
        "The Newton (N) is the SI unit of force, defined as kg·m/s².",
    },
    {
      id: 2,
      question: "The speed of light in a vacuum is approximately:",
      options: ["3 × 10⁶ m/s", "3 × 10⁸ m/s", "3 × 10¹⁰ m/s", "3 × 10⁴ m/s"],
      correctIndex: 1,
      explanation:
        "Light travels at approximately 3 × 10⁸ metres per second in a vacuum.",
    },
    {
      id: 3,
      question: "Which law states that force equals mass times acceleration?",
      options: [
        "Newton's First Law",
        "Newton's Second Law",
        "Newton's Third Law",
        "Law of Conservation of Energy",
      ],
      correctIndex: 1,
      explanation:
        "Newton's Second Law of Motion: F = ma, where F is force, m is mass, and a is acceleration.",
    },
    {
      id: 4,
      question: "The unit of electrical resistance is:",
      options: ["Ampere", "Volt", "Watt", "Ohm"],
      correctIndex: 3,
      explanation:
        "The Ohm (Ω) measures electrical resistance, defined by Ohm's Law: V = IR.",
    },
    {
      id: 5,
      question: "Which type of wave does not require a medium to travel?",
      options: ["Sound wave", "Water wave", "Electromagnetic wave", "Seismic wave"],
      correctIndex: 2,
      explanation:
        "Electromagnetic waves (light, radio, X-rays) can propagate through a vacuum without any medium.",
    },
  ],
  english: [
    {
      id: 1,
      question: "Choose the correct synonym for 'Benevolent':",
      options: ["Cruel", "Kind", "Lazy", "Angry"],
      correctIndex: 1,
      explanation:
        "'Benevolent' means well-meaning and kindly — its synonym is 'Kind'.",
    },
    {
      id: 2,
      question: "Identify the correct sentence:",
      options: [
        "She don't like mangoes.",
        "She doesn't likes mangoes.",
        "She doesn't like mangoes.",
        "She not like mangoes.",
      ],
      correctIndex: 2,
      explanation:
        "With third-person singular subjects, use 'doesn't' + base verb: 'She doesn't like mangoes.'",
    },
    {
      id: 3,
      question: "The antonym of 'Transparent' is:",
      options: ["Clear", "Opaque", "Bright", "Shiny"],
      correctIndex: 1,
      explanation:
        "'Opaque' means not able to be seen through — the direct opposite of 'transparent'.",
    },
    {
      id: 4,
      question: "Which part of speech is the word 'quickly'?",
      options: ["Noun", "Adjective", "Adverb", "Verb"],
      correctIndex: 2,
      explanation:
        "'Quickly' modifies a verb, adjective, or another adverb, so it is an adverb.",
    },
    {
      id: 5,
      question: "Choose the correct passive voice: 'The teacher teaches the students.'",
      options: [
        "The students are taught by the teacher.",
        "The students were taught by the teacher.",
        "The students taught by the teacher.",
        "The students has been taught by the teacher.",
      ],
      correctIndex: 0,
      explanation:
        "Present simple active → present simple passive: 'are + past participle (taught) + by + agent'.",
    },
  ],
  "logical-reasoning": [
    {
      id: 1,
      question: "If all roses are flowers and some flowers fade quickly, then:",
      options: [
        "All roses fade quickly",
        "Some roses may fade quickly",
        "No roses fade quickly",
        "All flowers are roses",
      ],
      correctIndex: 1,
      explanation:
        "Since only some flowers fade quickly and roses are a subset of flowers, some roses may (but not necessarily) fade quickly.",
    },
    {
      id: 2,
      question:
        "Complete the series: 2, 6, 12, 20, 30, __",
      options: ["38", "40", "42", "44"],
      correctIndex: 2,
      explanation:
        "The differences are 4, 6, 8, 10, 12 — so the next term is 30 + 12 = 42.",
    },
    {
      id: 3,
      question:
        "A is the brother of B. B is the sister of C. How is A related to C?",
      options: ["Sister", "Brother", "Cousin", "Cannot be determined"],
      correctIndex: 1,
      explanation:
        "A is male (brother of B). B is the sister of C, so A and C share the same family. A is C's brother.",
    },
    {
      id: 4,
      question: "If BOOK is coded as 2-15-15-11, how is DOOR coded?",
      options: ["4-15-15-18", "3-15-15-18", "4-14-14-18", "4-15-15-17"],
      correctIndex: 0,
      explanation:
        "The code uses alphabetical positions: D=4, O=15, O=15, R=18 → 4-15-15-18.",
    },
    {
      id: 5,
      question:
        "In a row of students, Amir is 7th from the left and 5th from the right. How many students are in the row?",
      options: ["10", "11", "12", "13"],
      correctIndex: 1,
      explanation:
        "Total = (position from left) + (position from right) − 1 = 7 + 5 − 1 = 11.",
    },
  ],
};
