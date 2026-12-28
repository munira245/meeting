export type Lang = "en" | "ar";
export type Localized = { en: string; ar: string };

export const LANG_COOKIE = "lang";

export const parseLang = (value?: string): Lang => (value === "ar" ? "ar" : "en");
export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");

export const text = {
  title: { en: "Meeting schedule", ar: "جدول الاجتماعات" },
  intro: {
    en: "Choose a venue and a free time, then add your name, both departments and your request.",
    ar: "اختر القاعة ووقتًا متاحًا، ثم أضف اسمك والقسمين وطلبك.",
  },
  language: { en: "Language", ar: "اللغة" },
  timetable: { en: "Weekly timetable", ar: "الجدول الأسبوعي" },
  time: { en: "Time", ar: "الوقت" },
  venue: { en: "Venue", ar: "القاعة" },
  day: { en: "Day", ar: "اليوم" },
  free: { en: "Free", ar: "متاح" },
  booked: { en: "Booked", ar: "محجوز" },
  newMeeting: { en: "Book a meeting", ar: "احجز اجتماعًا" },
  editMeeting: { en: "Edit meeting", ar: "تعديل الاجتماع" },
  name: { en: "Name", ar: "الاسم" },
  department: { en: "Your department", ar: "قسمك" },
  meetWith: { en: "Department to meet with", ar: "القسم المطلوب الاجتماع معه" },
  with: { en: "With:", ar: "مع:" },
  request: { en: "Request", ar: "الطلب" },
  requestHint: {
    en: "What would you like to discuss?",
    ar: "ما الذي تود مناقشته؟",
  },
  privacy: {
    en: "This is a demo. Use made-up names only, and never a civil ID.",
    ar: "هذا موقع تجريبي. استخدم أسماء وهمية فقط، ولا تكتب أي رقم مدني.",
  },
  book: { en: "Book meeting", ar: "احجز الاجتماع" },
  urgent: { en: "Urgent", ar: "عاجل" },
  bookUrgent: { en: "Urgent meeting", ar: "اجتماع عاجل" },
  markUrgent: { en: "Mark as urgent", ar: "اجعله عاجلًا" },
  unmarkUrgent: { en: "Mark as not urgent", ar: "إلغاء صفة العاجل" },
  urgentDone: { en: "Urgent meeting booked.", ar: "تم حجز الاجتماع العاجل." },
  save: { en: "Save changes", ar: "احفظ التعديلات" },
  remove: { en: "Remove meeting", ar: "احذف الاجتماع" },
  cancel: { en: "Cancel", ar: "إلغاء" },
  undo: { en: "Undo", ar: "تراجع" },
  remindMe: { en: "Remind me", ar: "ذكّرني" },
  reminderOn: { en: "Reminder on", ar: "التذكير مفعّل" },
  reminderHint: {
    en: "You'll get a reminder 15 minutes before. Keep this site open.",
    ar: "سيصلك تذكير قبل الموعد بـ ١٥ دقيقة. أبقِ الموقع مفتوحًا.",
  },
  reminderHintPage: {
    en: "The reminder will show on this page 15 minutes before. Keep this site open. To get pop-ups too, allow notifications in your browser.",
    ar: "سيظهر التذكير في هذه الصفحة قبل الموعد بـ ١٥ دقيقة. أبقِ الموقع مفتوحًا. لتصلك إشعارات أيضًا، اسمح بها في المتصفح.",
  },
  reminderTitle: { en: "Your meeting starts soon", ar: "اجتماعك يبدأ قريبًا" },
  dismiss: { en: "Dismiss", ar: "إغلاق" },
  terms: { en: "Terms", ar: "الشروط" },
  cancellationTerm: {
    en: "Meetings must be cancelled at least two hours before they start.",
    ar: "يجب إلغاء الاجتماع قبل موعده بساعتين على الأقل.",
  },
  blockTerm: {
    en: "A department that cancels more than two times will be blocked from using the app for two weeks, unless it is an urgent meeting.",
    ar: "القسم الذي يلغي أكثر من مرتين يُحظر من استخدام التطبيق لمدة أسبوعين، إلا إذا كان الاجتماع عاجلًا.",
  },
  nameMissing: { en: "Enter a name.", ar: "أدخل الاسم." },
  departmentMissing: { en: "Enter your department.", ar: "أدخل اسم قسمك." },
  meetWithMissing: {
    en: "Enter the department you want to meet with.",
    ar: "أدخل اسم القسم المطلوب الاجتماع معه.",
  },
  requestMissing: { en: "Enter a request.", ar: "أدخل الطلب." },
  slotTaken: {
    en: "This venue is booked at this time. Choose a free time.",
    ar: "القاعة محجوزة في هذا الوقت. اختر وقتًا متاحًا.",
  },
  bookedDone: { en: "Meeting booked.", ar: "تم حجز الاجتماع." },
  savedDone: { en: "Changes saved.", ar: "تم حفظ التعديلات." },
  meetingGone: {
    en: "Someone else removed this meeting. You can book it again.",
    ar: "حذف شخص آخر هذا الاجتماع. يمكنك حجزه من جديد.",
  },
  saveFailed: {
    en: "That did not work. Check your connection and try again.",
    ar: "لم تنجح العملية. تحقق من الاتصال وحاول مرة أخرى.",
  },
  undoTaken: {
    en: "Someone else has booked this time, so it can't be restored.",
    ar: "حجز شخص آخر هذا الوقت، لذلك لا يمكن استعادة الاجتماع.",
  },
  removedDone: { en: "Meeting removed.", ar: "تم حذف الاجتماع." },
} satisfies Record<string, Localized>;

export type TextKey = keyof typeof text;
