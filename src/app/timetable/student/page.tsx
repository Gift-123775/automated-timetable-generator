"use client";

import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { useRouter } from "next/navigation";

function parseTimeToMinutes(time: string) {
  if (!time) return NaN;
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m || 0);
}
function minutesToTime(m: number) {
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export default function StudentPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [onlyMyGroup, setOnlyMyGroup] = useState<boolean>(false);
  const [timetable, setTimetable] = useState<any | null>(null);
  const [messages, setMessages] = useState<string[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem("currentUser");
    if (!raw) {
      setMessages(["Not logged in — please login."]);
      return;
    }
    const parsed = JSON.parse(raw);
    setUser(parsed);
  }, []);

  useEffect(() => {
    if (!user) return;
    const key = `timetable_${user.department}_${user.level}`;
    const raw = localStorage.getItem(key);
    if (!raw) {
      setMessages([`No published timetable found for ${user.department} ${user.level}.`]);
      setTimetable(null);
      return;
    }
    const tt = JSON.parse(raw);
    setTimetable(tt);
  }, [user]);

  // Build view per day filtered by group + collect all for export
  const { dayBlocks, allClasses } = useMemo(() => {
    if (!timetable || !user) return { dayBlocks: {}, allClasses: [] };
    const dayRes: Record<string, any[]> = {};
    const classRes: any[] = [];
    const DAY_START = 7 * 60;
    const DAY_END = 18 * 60;
    for (const day of DAYS) {
      // include ALL classes for the day, highlight later if they match user's group
      const classes = (timetable.days?.[day] || []).map((c: any) => ({
        ...c,
        day,
        startMin: parseTimeToMinutes(c.start),
        endMin: parseTimeToMinutes(c.end),
      })).sort((a: any, b: any) => a.startMin - b.startMin);
      classRes.push(...classes);
      const blocks: any[] = [];
      let cursor = DAY_START;
      for (const cls of classes) {
        if (Number.isNaN(cls.startMin) || Number.isNaN(cls.endMin)) continue;
        if (cls.startMin > cursor) {
          blocks.push({ type: "gap", from: minutesToTime(cursor), to: minutesToTime(cls.startMin) });
        }
        blocks.push({ type: "class", ...cls });
        cursor = Math.max(cursor, cls.endMin);
      }
      if (cursor < DAY_END) blocks.push({ type: "gap", from: minutesToTime(cursor), to: minutesToTime(DAY_END) });
      dayRes[day] = blocks;
    }
    return { dayBlocks: dayRes, allClasses: classRes };
  }, [timetable, user]);

  // Export to CSV
  const exportToCSV = () => {
    if (!timetable) return;
    const headers = ["Day", "Course", "Lecturer", "Room", "Start", "End", "Groups"];
    const source = onlyMyGroup ? allClasses.filter((c: any) => Array.isArray(c.groups) && c.groups.includes(user.group)) : allClasses;
    const rows = source.map(c => [
      c.day,
      c.course,
      c.lecturer,
      c.room,
      c.start,
      c.end,
      (c.groups || []).join("; "),
    ]);
    const csv = [headers, ...rows].map((r: any) => (r as any[]).map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `timetable_${user?.department}_${user?.level}.csv`;
    link.click();
  };

  if (!user) return <div className="p-6">Loading user...</div>;

  const menu = [
    { label: "Home", href: "/student/dashboard", emoji: "🏠" },
    { label: "View Timetable", href: "/timetable/student", emoji: "📅" },
  ];

  return (
    <main style={{ fontFamily: "Montserrat, sans-serif" }} className="min-h-screen bg-gray-50 p-6">
      <Sidebar menuItems={menu} role="Student" onLogout={() => { localStorage.removeItem("currentUser"); router.push("/login"); }} />
      <div className="max-w-6xl mx-auto pl-24">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black">Student Timetable — {user.fullName || user.fullname || "Student"}</h1>
            <p className="text-sm text-gray-700">{user.department} • {user.level} • Group {user.group}</p>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="form-checkbox" checked={onlyMyGroup} onChange={() => setOnlyMyGroup(v => !v)} />
              <span className="text-gray-700">Only my group</span>
            </label>
            {timetable && (
              <button onClick={exportToCSV} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                📥 Export CSV
              </button>
            )}
          </div>
        </header>

        {messages.length > 0 && messages.map((m, i) => <div key={i} className="mb-2 p-2 bg-yellow-50 text-yellow-800 rounded">{m}</div>)}

        {!timetable && <div className="p-4 bg-white rounded shadow text-gray-800">No timetable found.</div>}

        {timetable && (
          <div className="bg-white rounded shadow p-6">
            <h2 className="text-lg font-semibold mb-4 text-black">Weekly Schedule</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border p-3 text-left font-semibold text-black">Day</th>
                    <th className="border p-3 text-left font-semibold text-black">Course</th>
                    <th className="border p-3 text-left font-semibold text-black">Lecturer</th>
                    <th className="border p-3 text-left font-semibold text-black">Room</th>
                    <th className="border p-3 text-left font-semibold text-black">Start</th>
                    <th className="border p-3 text-left font-semibold text-black">End</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const sourceClasses = onlyMyGroup
                      ? allClasses.filter((c: any) => Array.isArray(c.groups) && c.groups.includes(user.group))
                      : allClasses;
                    if (sourceClasses.length === 0) {
                      return (
                        <tr>
                          <td colSpan={6} className="border p-3 text-center text-gray-600">No classes scheduled.</td>
                        </tr>
                      );
                    }

                    const dayGroups: Record<string, any[]> = {};
                    DAYS.forEach(d => dayGroups[d] = []);
                    sourceClasses.forEach((cls: any) => {
                      if (cls.day && dayGroups[cls.day]) dayGroups[cls.day].push(cls);
                    });
                    const rows: any[] = [];
                    DAYS.forEach((day) => {
                      const dayClasses = dayGroups[day];
                      if (!dayClasses || dayClasses.length === 0) return;
                      dayClasses.forEach((cls: any, idx: number) => {
                        const isMine = Array.isArray(cls.groups) && cls.groups.includes(user.group);
                        rows.push(
                          <tr key={`${day}-${idx}`} className={`hover:bg-gray-50 ${isMine ? 'bg-yellow-50' : ''}`}>
                            {idx === 0 && <td rowSpan={dayClasses.length} className={`border p-3 text-black font-bold bg-gray-50 align-top ${isMine ? 'bg-yellow-50' : ''}`}>{day}</td>}
                            <td className="border p-3 text-black">{cls.course}</td>
                            <td className="border p-3 text-black">{cls.lecturer}</td>
                            <td className="border p-3 text-black">{cls.room}</td>
                            <td className="border p-3 text-black">{cls.start}</td>
                            <td className="border p-3 text-black">{cls.end}</td>
                          </tr>
                        );
                      });
                    });
                    return rows;
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}