import { ScheduleScreen } from "@/components/ScheduleScreen";
import { listMeetings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function Page() {
  return <ScheduleScreen initialMeetings={listMeetings()} />;
}
