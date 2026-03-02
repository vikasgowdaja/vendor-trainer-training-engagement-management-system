"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { Card } from "@/components/ui/card";

const events = [
  { title: "Present", date: "2026-03-10", color: "#0ea5e9" },
  { title: "Cancelled", date: "2026-03-12", color: "#f97316" },
  { title: "Holiday", date: "2026-03-16", color: "#a3a3a3" },
];

export default function CalendarPage() {
  return (
    <Card>
      <h3 className="mb-4 text-lg font-semibold">Working Days Calendar</h3>
      <FullCalendar plugins={[dayGridPlugin, interactionPlugin]} initialView="dayGridMonth" height={700} events={events} />
    </Card>
  );
}