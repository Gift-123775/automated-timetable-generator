"use client";

import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { useRouter } from "next/navigation";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
function parseTimeToMinutes(t: string){ if(!t) return NaN; const [h,m]=t.split(":").map(Number); return h*60+(m||0); }
function minutesToTime(m:number){ const hh=String(Math.floor(m/60)).padStart(2,"0"); const mm=String(m%60).padStart(2,"0"); return `${hh}:${mm}`; }

export default function ClassRepPage(){
  const router = useRouter();
  const [user,setUser]=useState<any>(null);
  const [onlyMyGroup, setOnlyMyGroup] = useState<boolean>(false);
  const [timetable,setTimetable]=useState<any|null>(null);
  const [messages,setMessages]=useState<string[]>([]);

  useEffect(()=>{
    const raw=localStorage.getItem("currentUser");
    if(!raw){ setMessages(["Not logged in"]); return; }
    const u=JSON.parse(raw); setUser(u);
  },[]);

  useEffect(()=>{
    if(!user) return;
    const key = `timetable_${user.department}_${user.level}`;
    const raw = localStorage.getItem(key);
    if(!raw){ setMessages([`No published timetable for ${user.department} ${user.level}`]); setTimetable(null); return; }
    setTimetable(JSON.parse(raw));
  },[user]);

  const dayBlocks = useMemo(()=>{
    if(!timetable || !user) return { dayBlocks: {}, allClasses: [] };
    const res:Record<string,any[]>={};
    const classRes: any[] = [];
    const DAY_START=7*60, DAY_END=18*60;
    for(const d of DAYS){
      // include ALL classes for the day; highlight class rep's group later
      const classes=(timetable.days?.[d]||[]).map((c:any)=>({ ...c, day: d, startMin: parseTimeToMinutes(c.start), endMin: parseTimeToMinutes(c.end) })).sort((a:any,b:any)=>a.startMin-b.startMin);
      classRes.push(...classes);
      const blocks:any[]=[]; let cursor=DAY_START;
      for(const cls of classes){
        if(Number.isNaN(cls.startMin)||Number.isNaN(cls.endMin)) continue;
        if(cls.startMin>cursor) blocks.push({type:"gap",from:minutesToTime(cursor),to:minutesToTime(cls.startMin)});
        blocks.push({type:"class", ...cls});
        cursor=Math.max(cursor,cls.endMin);
      }
      if(cursor<DAY_END) blocks.push({type:"gap", from:minutesToTime(cursor), to:minutesToTime(DAY_END)});
      res[d]=blocks;
    }
    return { dayBlocks: res, allClasses: classRes };
  },[timetable,user]);

  // Export to CSV
  const exportToCSV = () => {
    if (!timetable || !user) return;
    const headers = ["Day", "Course", "Lecturer", "Room", "Start", "End", "Groups"];
    const source = onlyMyGroup ? dayBlocks.allClasses.filter((c: any) => Array.isArray(c.groups) && c.groups.includes(user.group)) : dayBlocks.allClasses;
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

  const proposeEdit = () => {
    if(!user || !timetable){ alert("No timetable to propose edits for"); return; }
    const key = `timetable_${user.department}_${user.level}`;
    const proposedKey = `proposed_${key}_group_${user.group}`;
    // simple proposal: store a copy (in real app we'd allow editing)
    localStorage.setItem(proposedKey, JSON.stringify({ proposedAt:new Date().toISOString(), group:user.group, timetableKey:key, data:timetable }));
    alert(`Proposed edit saved at key "${proposedKey}". You can now notify students for a poll (prototype).`);
  };

  if(!user) return <div className="p-6">Loading...</div>;

  const menu = [
    { label: "Home", href: "/classrep/dashboard", emoji: "🏠" },
    { label: "Official Timetable", href: "/timetable/classrep", emoji: "📅" },
    { label: "Propose Edit", href: "/timetable/classrep", emoji: "✏️" },
  ];

  return (
    <main style={{fontFamily:"Montserrat, sans-serif"}} className="min-h-screen bg-gray-50 p-6">
      <Sidebar menuItems={menu} role="Class Rep" onLogout={() => { localStorage.removeItem("currentUser"); router.push("/login"); }} />
      <div className="max-w-6xl mx-auto pl-24">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black">Class Rep Timetable — {user.fullName || user.fullname}</h1>
            <p className="text-sm text-gray-700">{user.department} • {user.level} • Group {user.group}</p>
          </div>
          <div className="flex gap-2">
            {timetable && (
              <>
                <label className="flex items-center gap-2 text-sm mr-2">
                  <input type="checkbox" className="form-checkbox" checked={onlyMyGroup} onChange={() => setOnlyMyGroup(v => !v)} />
                  <span className="text-gray-700">Only my group</span>
                </label>
                <button onClick={exportToCSV} className="px-3 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">📥 Export CSV</button>
              </>
            )}
            <button onClick={proposeEdit} className="px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700">✏️ Propose Edit</button>
          </div>
        </header>

        {messages.map((m,i)=><div key={i} className="mb-2 p-2 bg-yellow-50 text-yellow-800 rounded">{m}</div>)}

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
                      ? dayBlocks.allClasses.filter((c: any) => Array.isArray(c.groups) && c.groups.includes(user.group))
                      : dayBlocks.allClasses;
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
                        const isGroup = Array.isArray(cls.groups) && cls.groups.includes(user.group);
                        rows.push(
                          <tr key={`${day}-${idx}`} className={`hover:bg-gray-50 ${isGroup ? 'bg-yellow-50' : ''}`}>
                            {idx === 0 && <td rowSpan={dayClasses.length} className={`border p-3 text-black font-bold bg-gray-50 align-top ${isGroup ? 'bg-yellow-50' : ''}`}>{day}</td>}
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
