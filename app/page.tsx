import { ScheduleScreen } from "@/components/ScheduleScreen";
import { currentTime, listMeetings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function Page() {
  return <ScheduleScreen initialMeetings={listMeetings()} initialNow={currentTime()} />;
}
