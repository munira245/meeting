import { QuestionsScreen } from "@/components/QuestionsScreen";
import { listMeetings } from "@/lib/db";
import { listQuestions } from "@/lib/questionsDb";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [questions, meetings] = await Promise.all([listQuestions(), listMeetings()]);
  return <QuestionsScreen initialQuestions={questions} initialMeetings={meetings} />;
}
