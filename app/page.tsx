import { QuestionsScreen } from "@/components/QuestionsScreen";
import { listMeetings } from "@/lib/db";
import { listQuestions } from "@/lib/questionsDb";

export const dynamic = "force-dynamic";

export default function Page() {
  return <QuestionsScreen initialQuestions={listQuestions()} initialMeetings={listMeetings()} />;
}
