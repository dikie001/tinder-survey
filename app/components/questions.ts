import { Translation } from "@/lib/translations";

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

/**
 * Get translated questions based on translation object
 */
export function getTranslatedQuestions(t: Translation): Question[] {
  return [
    {
      id: 1,
      field: "q1_duration",
      type: "multiple-choice",
      title: t.q1_title,
      description: t.q1_description,
      options: [
        t.q1_opt1,
        t.q1_opt2,
        t.q1_opt3,
        t.q1_opt4,
        t.q1_opt5,
        t.q1_opt6,
      ],
    },
    {
      id: 2,
      field: "q2_profile_first",
      type: "text",
      title: t.q2_title,
      description: t.q2_description,
    },
    {
      id: 3,
      field: "q3_satisfaction",
      type: "slider",
      title: t.q3_title,
      description: t.q3_description,
    },
    {
      id: 4,
      field: "q4_opening_message",
      type: "text",
      title: t.q4_title,
      description: t.q4_description,
    },
    {
      id: 5,
      field: "q5_features_used",
      type: "multi-select",
      title: t.q5_title,
      description: t.q5_description,
      options: [
        t.q5_opt1,
        t.q5_opt2,
        t.q5_opt3,
        t.q5_opt4,
        t.q5_opt5,
        t.q5_opt6,
        t.q5_opt7,
        t.q5_opt8,
      ],
    },
    {
      id: 6,
      field: "q6_tip",
      type: "text",
      title: t.q6_title,
      description: t.q6_description,
    },
    {
      id: 7,
      field: "q7_annoyance",
      type: "multiple-choice",
      title: t.q7_title,
      options: [
        t.q7_opt1,
        t.q7_opt2,
        t.q7_opt3,
        t.q7_opt4,
        t.q7_opt5,
        t.q7_opt6,
        t.q7_opt7,
      ],
    },
    {
      id: 8,
      field: "q8_change",
      type: "text-long",
      title: t.q8_title,
      description: t.q8_description,
    },
  ];
}
