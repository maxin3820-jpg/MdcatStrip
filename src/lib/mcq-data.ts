export type Subject =
  | "biology"
  | "chemistry"
  | "physics"
  | "english"
  | "logical-reasoning";

export interface MCQ {
  id: number;
  mcqId?: string;        // original mcq_id from DB
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  chapter?: string;      // chapter name for analytics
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
  biology: [],
  chemistry: [],
  physics: [],
  english: [],
  "logical-reasoning": [],
};
