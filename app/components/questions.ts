export interface SurveyData {
  q1_duration: string;
  q2_profile_first: string;
  q3_satisfaction: number;
  q4_opening_message: string;
  q5_features_used: string[];
  q6_tip: string;
  q7_annoyance: string;
  q8_change: string;
}

export interface Question {
  id: number;
  field: string;
  type:
    | "multiple-choice"
    | "text"
    | "slider"
    | "multi-select"
    | "text-long";
  title: string;
  description?: string;
  options?: string[];
}

export const QUESTIONS: Question[] = [
  {
    id: 1,
    field: "q1_duration",
    type: "multiple-choice",
    title: "How long have you been using Tinder?",
    description: "Pick the option that best describes you.",
    options: [
      "Less than 1 month",
      "1-3 months",
      "3-6 months",
      "6-12 months",
      "1-2 years",
      "2+ years",
    ],
  },
  {
    id: 2,
    field: "q2_profile_first",
    type: "text",
    title: "What do you look for first on someone's Tinder profile?",
    description: "Bio, photos, prompts? Tell us what catches your eye first.",
  },
  {
    id: 3,
    field: "q3_satisfaction",
    type: "slider",
    title: "On a scale of 1–10, how satisfied are you with Tinder overall?",
    description: "Drag the slider to your score.",
  },
  {
    id: 4,
    field: "q4_opening_message",
    type: "text",
    title: "What kind of opening message actually gets you to reply?",
    description: "No wrong answers — just tell us what works for you.",
  },
  {
    id: 5,
    field: "q5_features_used",
    type: "multi-select",
    title: "Which Tinder features have you used? (Select all that apply)",
    description: "You can pick more than one.",
    options: [
      "Super Like",
      "Boost",
      "Premium/Gold",
      "Rewind",
      "Passport",
      "Hot Takes",
      "Video Profiles",
      "None of the above",
    ],
  },
  {
    id: 6,
    field: "q6_tip",
    type: "text",
    title: "What's one tip you'd give someone just starting on Tinder?",
    description: "Based on your experience — what actually works?",
  },
  {
    id: 7,
    field: "q7_annoyance",
    type: "multiple-choice",
    title: "What's the #1 thing that annoys you most about Tinder?",
    options: [
      "Too many fake profiles",
      "Limited free swipes",
      "Poor profile quality",
      "Matches don't respond",
      "Confusing UI/UX",
      "Too many bots",
      "Other",
    ],
  },
  {
    id: 8,
    field: "q8_change",
    type: "text-long",
    title: "If you could change one thing about Tinder, what would it be?",
    description:
      "Be honest and detailed — your answer directly shapes what Tinder builds next.",
  },
];
