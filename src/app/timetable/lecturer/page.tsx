"use client";

import React, { useMemo, useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import { useRouter } from "next/navigation";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

// ---------- Helper functions ----------
const parseTimeToMinutes = (time: string) => {
  if (!time) return NaN;
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m || 0);
};
const minutesToTime = (m: number) => {
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`;
};

export default function LecturerTimetablePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [showOnlyMine, setShowOnlyMine] = useState<boolean>(true);
  const [messages, setMessages] = useState<string[]>([]);
  const [allTimetables, setAllTimetables] = useState<any[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem("currentUser");
    if (!raw) {
      setMessages(["Not logged in — please login."]);
      return;
    }
    const parsed = JSON.parse(raw);
    if (parsed.role !== "lecturer") {
      router.push(`/${parsed.role}/dashboard`);
      return;
    }
    setUser(parsed);

    // Load all published timetables
    try {
      const publishedIndex = localStorage.getItem("publishedTimetables");
      const index = publishedIndex ? JSON.parse(publishedIndex) : [];
      const allTT: any[] = [];
      index.forEach((meta: any) => {
        const payload = localStorage.getItem(meta.key);
        if (payload) {
          try {
            allTT.push(JSON.parse(payload));
          } catch (e) {
            /* ignore */
          }
        }
      });
      setAllTimetables(allTT);
    } catch (e) {
      console.error(e);
    }
  }, [router]);

  // Build filtered timetables and all classes
  const { classesToDisplay, allClasses } = useMemo(() => {
    const lecturerName = (user?.fullName || user?.fullname || user?.name || "").toLowerCase();
    const allClasses: any[] = [];
    const classesToDisplay: any[] = [];

    allTimetables.forEach((tt) => {
      DAYS.forEach((day) => {
        (tt.days?.[day] || []).forEach((cls: any) => {
          const classObj = { ...cls, day, department: tt.department, level: tt.level };
          allClasses.push(classObj);
          if (!showOnlyMine || (lecturerName && (cls.lecturer || "").toLowerCase().includes(lecturerName))) {
            classesToDisplay.push(classObj);
          }
        });
      });
    });

    return { classesToDisplay, allClasses };
  }, [allTimetables, user, showOnlyMine]);

  // Export to CSV
  const exportToCSV = () => {
    if (!classesToDisplay.length) return alert("No classes to export");
    const headers = ["Day", "Department", "Level", "Course", "Lecturer", "Room", "Start", "End", "Groups"];
    const rows = classesToDisplay.map((c) => [
      c.day,
      c.department,
      c.level,
      c.course,
      c.lecturer,
      c.room,
      c.start,
      c.end,
      (c.groups || []).join("; "),
    ]);
    const csv = [headers, ...rows]
      .map((r: any) =>
        (r as any[]).map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `lecturer_timetable_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
  };

  // Export to JSON
  const exportToJSON = () => {
    if (!classesToDisplay.length) return alert("No classes to export");
    const payload = { lecturer: user?.fullName || user?.fullname || user?.name, exportedAt: new Date().toISOString(), classes: classesToDisplay };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `lecturer_timetable_${new Date().toISOString().split("T")[0]}.json`;
    link.click();
  };

  if (!user) return <div className="p-6 text-center">Loading...</div>;

  const menu = [
    { label: "Home", href: "/lecturer/dashboard", emoji: "🏠" },
    { label: "View My Timetable", href: "/timetable/lecturer", emoji: "📅" },
    { label: "Notifications", href: "/lecturer/notifications", emoji: "🔔" },
    { label: "Courses Assigned to Me", href: "/lecturer/courses", emoji: "📚" },
    { label: "Approve Class Rep Edits", href: "/lecturer/approvals", emoji: "✅" },
  ];

  return (
    <main style={{ fontFamily: "Montserrat, sans-serif" }} className="min-h-screen bg-gray-50 p-6">
      <Sidebar menuItems={menu} role="Lecturer" onLogout={() => { localStorage.removeItem("currentUser"); router.push("/login"); }} />
      <div className="max-w-6xl mx-auto pl-24">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black">My Timetable — {user.fullName || user.fullname || user.name}</h1>
            <p className="text-sm text-gray-700">All classes assigned to you across all departments and levels</p>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="form-checkbox"
                checked={showOnlyMine}
                onChange={() => setShowOnlyMine((v) => !v)}
              />
              <span className="text-gray-700">Only my classes</span>
            </label>
            <div className="flex gap-2">
              <button
                onClick={exportToCSV}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                📥 Export CSV
              </button>
              <button
                onClick={exportToJSON}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                📄 Export JSON
              </button>
            </div>
          </div>
        </header>

        {messages.length > 0 && messages.map((m, i) => <div key={i} className="mb-2 p-2 bg-yellow-50 text-yellow-800 rounded">{m}</div>)}

        {allTimetables.length === 0 && (
          <div className="p-6 bg-white rounded shadow text-center text-gray-600">
            <p>No published timetables found yet.</p>
            <p className="text-sm mt-2">Admin needs to publish timetables first.</p>
          </div>
        )}

        {allTimetables.length > 0 && (
          <div className="bg-white rounded shadow p-6">
            <h2 className="text-lg font-semibold mb-4 text-black">
              Your Classes ({classesToDisplay.length} total)
            </h2>

            {classesToDisplay.length === 0 ? (
              <div className="text-center py-8 text-gray-600">
                <p>No classes assigned to you in the published timetables.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border p-3 text-left font-semibold text-black">Day</th>
                      <th className="border p-3 text-left font-semibold text-black">Department</th>
                      <th className="border p-3 text-left font-semibold text-black">Level</th>
                      <th className="border p-3 text-left font-semibold text-black">Course</th>
                      <th className="border p-3 text-left font-semibold text-black">Room</th>
                      <th className="border p-3 text-left font-semibold text-black">Start</th>
                      <th className="border p-3 text-left font-semibold text-black">End</th>
                      <th className="border p-3 text-left font-semibold text-black">Groups</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      // Group by day
                      const dayGroups: Record<string, any[]> = {};
                      DAYS.forEach((d) => (dayGroups[d] = []));
                      classesToDisplay.forEach((cls) => {
                        if (cls.day && dayGroups[cls.day]) dayGroups[cls.day].push(cls);
                      });

                      const rows: any[] = [];
                      DAYS.forEach((day) => {
                        const dayClasses = dayGroups[day];
                        if (!dayClasses || dayClasses.length === 0) return;
                        dayClasses.forEach((cls: any, idx: number) => {
                          rows.push(
                            <tr key={`${day}-${idx}`} className="hover:bg-gray-50">
                              {idx === 0 && (
                                <td
                                  rowSpan={dayClasses.length}
                                  className="border p-3 text-black font-bold bg-gray-50 align-top"
                                >
                                  {day}
                                </td>
                              )}
                              <td className="border p-3 text-black">{cls.department}</td>
                              <td className="border p-3 text-black">{cls.level}</td>
                              <td className="border p-3 text-black">{cls.course}</td>
                              <td className="border p-3 text-black">{cls.room}</td>
                              <td className="border p-3 text-black">{cls.start}</td>
                              <td className="border p-3 text-black">{cls.end}</td>
                              <td className="border p-3 text-black">{(cls.groups || []).join(", ")}</td>
                            </tr>
                          );
                        });
                      });
                      return rows;
                    })()}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}