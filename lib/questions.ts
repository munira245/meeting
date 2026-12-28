import type { Localized } from "./i18n";

export const questionStatuses = ["open", "meeting", "done"] as const;
export type QuestionStatus = (typeof questionStatuses)[number];

type Text = string | Localized;
export type QuestionResponse = { id: number; department: Text; text: Text };
export type QuestionInput = { from: Text; to: Text; question: Text };
export type Question = QuestionInput & {
  id: number;
  status: QuestionStatus;
  /** The department that had the question before it was transferred. */
  movedFrom: Text | null;
  responses: QuestionResponse[];
};

export type QuestionChange =
  | { action: "respond"; text: string }
  | { action: "status"; status: QuestionStatus }
  | { action: "transfer"; to: string };

export const QUESTION_MAX = 500;

const names = (value: Text) =>
  (typeof value === "string" ? [value] : [value.en, value.ar]).map((s) => s.trim().toLowerCase());

export const sameDepartment = (a: Text, b: Text) => names(a).some((name) => names(b).includes(name));

type SampleQuestion = QuestionInput & { status?: QuestionStatus; response?: Localized };

// Made-up data only. The last one shows first.
export const sampleQuestions: SampleQuestion[] = [
  {
    from: { en: "Training", ar: "التدريب" },
    to: { en: "Facilities", ar: "المرافق" },
    question: { en: "Does the Silver room have a projector?", ar: "هل يوجد جهاز عرض في القاعة الفضية؟" },
    status: "done",
    response: { en: "Yes, and there is a spare one at Reception.", ar: "نعم، ويوجد جهاز إضافي في الاستقبال." },
  },
  {
    from: { en: "Projects", ar: "المشاريع" },
    to: { en: "Technology", ar: "التقنية" },
    question: {
      en: "Can we move our files to the new system this month?",
      ar: "هل يمكننا نقل ملفاتنا إلى النظام الجديد هذا الشهر؟",
    },
    status: "meeting",
    response: { en: "It depends on the size. Let's talk it through.", ar: "يعتمد ذلك على حجمها. لنناقش الأمر معًا." },
  },
  {
    from: { en: "Events", ar: "الفعاليات" },
    to: { en: "Finance", ar: "المالية" },
    question: { en: "What is the budget for the spring workshop?", ar: "ما ميزانية ورشة الربيع؟" },
  },
];
