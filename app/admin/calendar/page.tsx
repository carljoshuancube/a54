import type { Metadata } from "next";
import { AdminNav } from "@/components/AdminNav";
import { ScheduleCalendar } from "@/components/ScheduleCalendar";
import { PageHeader } from "@/components/ui";
import { listArticles } from "@/lib/repo";

export const metadata: Metadata = { title: "Schedule calendar", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const articles = await listArticles({ limit: 1000 });
  return (
    <>
      <PageHeader kicker="a54 back end" title="Scheduled posts">
        See what goes live when. Drag a draft onto a day to schedule it, drag a scheduled story to move it, or tap any story to change its date and time.
      </PageHeader>
      <AdminNav active="calendar" />
      <ScheduleCalendar initial={articles} />
    </>
  );
}
