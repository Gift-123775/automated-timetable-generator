"use client";

import React, { useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { useRouter } from "next/navigation";

// ---------- Dummy data ----------
const DUMMY_COURSES = [
  { code: "CSC101", title: "Intro to Computing" },
  { code: "CSC102", title: "Data Structures" },
  { code: "CSC103", title: "Algorithms" },
];
const DUMMY_LECTURERS = ["Dr. James", "Prof. Ada", "Dr. Mike"];
const DUMMY_ROOMS = [
  { name: "CIT LT1", seats: 50 },
  { name: "CIT LT2", seats: 60 },
  { name: "CIT Lab1", seats: 40 },
];
const DUMMY_GROUPS = ["A", "B", "C"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

// Match with signup constants
const DEPARTMENTS = [
  "Software Engineering",
  "Computer Science",
  "Computer Engineering",
  "Information Technology",
  "Cyber Security",
  "Electrical & Electronics Engineering",
];
const LEVELS = ["100", "200", "300", "400"];

// ---------- Helpers ----------
const parseTimeToMinutes = (time: string) => {
  if (!time) return NaN;
  const [hh, mm] = time.split(":").map(Number);
  return hh * 60 + mm;
};
const minutesToTime = (m: number) => {
  if (Number.isNaN(m)) return "";
  const hh = Math.floor(m / 60).toString().padStart(2, "0");
  const mm = Math.floor(m % 60).toString().padStart(2, "0");
  return `${hh}:${mm}`;
};
const addHoursToTime = (time: string, hours: number) => {
  const mins = parseTimeToMinutes(time);
  if (Number.isNaN(mins) || isNaN(hours)) return "";
  return minutesToTime(mins + Math.round(hours * 60));
};
const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number) =>
  Math.max(aStart, bStart) < Math.min(aEnd, bEnd);

// ---------- Types ----------
type ClassRow = {
  course: string;
  lecturer: string;
  groups: string[];
  room: string;
  start: string;
  duration: number;
};

// ---------- Component ----------
export default function CreateTimetablePage() {
  const router = useRouter();
  const [department, setDepartment] = useState("");
  const menu = [
    { label: "Dashboard Home", href: "/admin/dashboard", emoji: "🏠" },
    { label: "Create Timetable", href: "/timetable/admin", emoji: "🧾" },
    { label: "Published", href: "/admin/publish", emoji: "📋" },
  ];
  const [level, setLevel] = useState("");
  const [rows, setRows] = useState<Record<string, ClassRow[]>>(
    () =>
      DAYS.reduce((acc, d) => {
        acc[d] = [];
        return acc;
      }, {} as Record<string, ClassRow[]>)
  );
  const [messages, setMessages] = useState<string[]>([]);
  const [published, setPublished] = useState(false);
  const [previewTimetable, setPreviewTimetable] = useState<any | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [publishedList, setPublishedList] = useState<any[]>(() => {
    try {
      const raw = localStorage.getItem("publishedTimetables");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [filterDept, setFilterDept] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [editingPublishedId, setEditingPublishedId] = useState<string | null>(null);

  // ---------- CRUD functions ----------
  const addRow = (day: string) => {
    setRows((p) => ({
      ...p,
      [day]: [...p[day], { course: "", lecturer: "", groups: [], room: "", start: "", duration: 1 }],
    }));
  };
  const removeRow = (day: string, idx: number) => {
    setRows((p) => ({ ...p, [day]: p[day].filter((_, i) => i !== idx) }));
  };
  const updateRow = (day: string, idx: number, data: Partial<ClassRow>) => {
    setRows((p) => ({ ...p, [day]: p[day].map((r, i) => (i === idx ? { ...r, ...data } : r)) }));
  };

  // ---------- Computed timetable with start/end minutes ----------
  const computed = useMemo(() => {
    const byDay: Record<string, (ClassRow & { startMin: number; endMin: number })[]> = {};
    for (const day of DAYS) {
      const arr = (rows[day] || []).map((r) => {
        const startMin = parseTimeToMinutes(r.start);
        const endMin = Number.isFinite(startMin) ? startMin + Math.round((r.duration ?? 0) * 60) : NaN;
        return { ...r, startMin, endMin };
      });
      arr.sort((a, b) => {
        if (Number.isNaN(a.startMin)) return 1;
        if (Number.isNaN(b.startMin)) return -1;
        return a.startMin - b.startMin;
      });
      byDay[day] = arr;
    }
    return byDay;
  }, [rows]);

  // ---------- Conflict detection ----------
  const conflictMap = useMemo(() => {
    const map: Record<string, Record<number, string[]>> = {};
    for (const day of DAYS) {
      map[day] = {};
      const list = computed[day] || [];
      for (let i = 0; i < list.length; i++) map[day][i] = [];
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        if (!a.course || !a.lecturer || !a.room || !a.start || !a.duration) {
          map[day][i].push("Fill all required fields.");
          continue;
        }
        if (Number.isNaN(a.startMin) || Number.isNaN(a.endMin)) {
          map[day][i].push("Invalid start time or duration.");
          continue;
        }
        if (a.endMin <= a.startMin) map[day][i].push("End must be after start.");
        for (let j = 0; j < list.length; j++) {
          if (i === j) continue;
          const b = list[j];
          if (Number.isNaN(b.startMin) || Number.isNaN(b.endMin)) continue;
          if (overlaps(a.startMin, a.endMin, b.startMin, b.endMin)) {
            if (a.lecturer === b.lecturer) map[day][i].push(`Lecturer conflict with "${b.course}"`);
            if (a.room === b.room) map[day][i].push(`Room "${a.room}" double-booked with "${b.course}"`);
            const shared = a.groups.some((g) => b.groups.includes(g));
            if (shared) map[day][i].push(`Group conflict with "${b.course}"`);
          }
        }
      }
    }
    return map;
  }, [computed]);

  // ---------- Publish timetable ----------
  const preparePublish = () => {
    setMessages([]);
    if (!department || !level) {
      setMessages(["Choose department and level before publishing."]);
      return;
    }
    const allMsgs: string[] = [];
    for (const d of DAYS) {
      for (let i = 0; i < (computed[d] || []).length; i++) {
        const msgs = conflictMap[d][i] || [];
        if (msgs.length) allMsgs.push(`${d} row ${i + 1}: ${msgs.join(" • ")}`);
      }
    }
    if (allMsgs.length) {
      setMessages(allMsgs);
      return;
    }

    // Build timetable object for preview
    const timetable = {
      id: `tt_${department}_${level}_${Date.now()}`,
      department,
      level,
      createdAt: new Date().toISOString(),
      days: {} as Record<
        string,
        { course: string; lecturer: string; groups: string[]; room: string; start: string; end: string }[]
      >,
    };
    for (const d of DAYS) {
      timetable.days[d] = (computed[d] || []).map((c) => ({
        day: d,
        course: c.course,
        lecturer: c.lecturer,
        groups: c.groups || [],
        room: c.room,
        start: c.start,
        end: minutesToTime(c.endMin),
      }));
    }

    setPreviewTimetable(timetable);
    setShowPreview(true);
  };

  const confirmPublish = () => {
    if (!previewTimetable) return alert("Nothing to publish");
    const timetable = previewTimetable;

    // Save payload
    const key = `timetable_${timetable.department}_${timetable.level}`;
    localStorage.setItem(key, JSON.stringify(timetable));

    // Also make it available on the department-level dashboard for students/class reps
    try {
      localStorage.setItem(`dashboard_${timetable.department}_${timetable.level}`, JSON.stringify(timetable));
    } catch {}

    // Save for lecturers
    const allLecturers = new Set<string>();
    for (const day of DAYS) timetable.days[day].forEach((cls: any) => cls.lecturer && allLecturers.add(cls.lecturer));
    allLecturers.forEach((lec) => {
      const lecKey = `dashboard_lecturer_${lec.replace(/\s/g, "_")}`;
      localStorage.setItem(lecKey, JSON.stringify(timetable));
    });

    // Update publishedTimetables index
    const raw = localStorage.getItem("publishedTimetables");
    const arr = raw ? JSON.parse(raw) : [];
    if (editingPublishedId) {
      const idx = arr.findIndex((x: any) => x.id === editingPublishedId);
      if (idx !== -1) {
        arr[idx] = { id: editingPublishedId, department: timetable.department, level: timetable.level, createdAt: timetable.createdAt, key };
      } else {
        arr.push({ id: timetable.id, department: timetable.department, level: timetable.level, createdAt: timetable.createdAt, key });
      }
    } else {
      arr.push({ id: timetable.id, department: timetable.department, level: timetable.level, createdAt: timetable.createdAt, key });
    }
    localStorage.setItem("publishedTimetables", JSON.stringify(arr));
    setPublishedList(arr);
    setEditingPublishedId(null);

    setPublished(true);
    setMessages([`Published timetable saved as ${key}`]);
    setShowPreview(false);
    setPreviewTimetable(null);
  };

  const unpublish = () => {
    setPublished(false);
    setMessages([]);
  };

  const refreshPublishedList = () => {
    try {
      const raw = localStorage.getItem("publishedTimetables");
      const arr = raw ? JSON.parse(raw) : [];
      setPublishedList(arr);
    } catch {
      setPublishedList([]);
    }
  };

  // Export published timetable to CSV
  const exportPublishedToCSV = (p: any) => {
    try {
      const payload = localStorage.getItem(p.key);
      if (!payload) return alert("Timetable payload not found");
      const tt = JSON.parse(payload);
      const headers = ["Day", "Course", "Lecturer", "Room", "Start", "End", "Groups"];
      const rows: any[] = [];
      for (const day of DAYS) {
        (tt.days[day] || []).forEach((cls: any) => {
          rows.push([
            day,
            cls.course,
            cls.lecturer,
            cls.room,
            cls.start,
            cls.end,
            (cls.groups || []).join("; "),
          ]);
        });
      }
      const csv = [headers, ...rows].map((r: any) => (r as any[]).map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${p.key}.csv`;
      link.click();
    } catch (e) {
      console.error(e);
      alert("Failed to export CSV");
    }
  };

  const loadPublishedForEdit = (id: string) => {
    try {
      const raw = localStorage.getItem("publishedTimetables");
      const arr = raw ? JSON.parse(raw) : [];
      const meta = arr.find((x: any) => x.id === id);
      if (!meta) return alert("Published timetable not found");
      const payload = localStorage.getItem(meta.key);
      if (!payload) return alert("Timetable payload not found");
      const tt = JSON.parse(payload);
      // map days -> rows structure
      const newRows: Record<string, any[]> = {};
      for (const d of DAYS) {
        newRows[d] = (tt.days[d] || []).map((c: any) => {
          const startMin = parseTimeToMinutes(c.start);
          const endMin = parseTimeToMinutes(c.end);
          const duration = Number.isFinite(startMin) && Number.isFinite(endMin) ? Math.max(0.25, (endMin - startMin) / 60) : 1;
          return { course: c.course, lecturer: c.lecturer, groups: c.groups || [], room: c.room, start: c.start, duration };
        });
      }
      setDepartment(tt.department || "");
      setLevel(tt.level || "");
      setRows(newRows as any);
      setPublished(false);
      setMessages(["Loaded published timetable for editing. Make changes and Publish to save."]);
      setEditingPublishedId(id);
      // scroll to top so user sees editor
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      console.error(e);
      alert("Failed to load published timetable for editing.");
    }
  };

  const deletePublished = (id: string) => {
    if (!confirm("Delete this published timetable? This cannot be undone.")) return;
    try {
      const raw = localStorage.getItem("publishedTimetables");
      const arr = raw ? JSON.parse(raw) : [];
      const idx = arr.findIndex((x: any) => x.id === id);
      if (idx === -1) return alert("Not found");
      const meta = arr[idx];
      // remove payload key
      if (meta && meta.key) localStorage.removeItem(meta.key);
      arr.splice(idx, 1);
      localStorage.setItem("publishedTimetables", JSON.stringify(arr));
      setPublishedList(arr);
    } catch (e) {
      console.error(e);
      alert("Failed to delete");
    }
  };

  // ---------- Build day display with gaps ----------
  const buildDayDisplay = (day: string) => {
    const list = computed[day] || [];
    if (!list.length) return [{ type: "blank", label: "No classes" }];
    const DAY_START = 7 * 60;
    const DAY_END = 18 * 60;
    const blocks: any[] = [];
    let cursor = DAY_START;
    for (const cls of list) {
      if (cls.startMin > cursor)
        blocks.push({ type: "gap", from: minutesToTime(cursor), to: minutesToTime(cls.startMin), durationMin: cls.startMin - cursor });
      blocks.push({ type: "class", course: cls.course, lecturer: cls.lecturer, groups: cls.groups, room: cls.room, start: cls.start, end: minutesToTime(cls.endMin) });
      cursor = Math.max(cursor, cls.endMin);
    }
    if (cursor < DAY_END) blocks.push({ type: "gap", from: minutesToTime(cursor), to: minutesToTime(DAY_END), durationMin: DAY_END - cursor });
    return blocks;
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-300 to-pink-400 p-6 font-sans">
      <Sidebar menuItems={menu} role="Admin" onLogout={() => { localStorage.removeItem("currentUser"); router.push("/login"); }} />
      <div className="max-w-6xl mx-auto pl-24">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <img src="/babcock logo.jpg" alt="logo" className="w-20 h-20 rounded-full border-2" />
          <div>
            <h1 className="text-2xl font-bold text-[#002D62]">Create Timetable</h1>
            <p className="text-sm text-gray-800">Enter start + duration (hours). System computes end time and detects conflicts.</p>
          </div>
        </div>

        {/* Dept/Level select */}
          <div className="flex gap-3 items-center mb-4">
          <select className="p-3 rounded border bg-white text-black" value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">Select Department</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="p-3 rounded border bg-white text-black" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">Select Level</option>
            {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>

            <div className="ml-auto flex gap-2">
            <button onClick={preparePublish} className="px-4 py-2 bg-green-600 text-white rounded">📤 Preview & Publish</button>
            <button onClick={() => { setRows(DAYS.reduce((a,d)=>({...a,[d]:[]}),{})); setMessages([]); setPublished(false); }} className="px-4 py-2 bg-gray-200 rounded">Clear</button>
          </div>
        </div>

        {/* Messages */}
        {messages.length > 0 && (
          <div className="mb-4">
            {messages.map((m,i)=><div key={i} className="p-3 mb-2 rounded bg-yellow-50 text-yellow-800">{m}</div>)}
          </div>
        )}

        {/* Preview Modal */}
        {showPreview && previewTimetable && (
          <div className="fixed inset-0 z-60 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowPreview(false)} />
            <div className="relative bg-white rounded-lg shadow-xl w-11/12 max-w-4xl p-6 overflow-auto max-h-[80vh] text-black">
              <h2 className="text-xl font-semibold mb-3">Preview Timetable — {previewTimetable.department} {previewTimetable.level}</h2>
              <div className="mb-4 text-sm text-gray-700">Review below, then click <span className="font-semibold">Confirm Publish</span> to save and push to dashboards.</div>

              <div className="space-y-4">
                {DAYS.map((day)=>{
                  const list = previewTimetable.days[day] || [];
                  return (
                    <div key={day} className="border rounded p-3">
                      <h3 className="font-semibold mb-2">{day}</h3>
                      {list.length===0 ? (
                        <div className="text-sm text-gray-600">No classes</div>
                      ) : (
                        <table className="w-full text-sm border-collapse">
                          <thead>
                            <tr className="text-left text-black">
                              <th className="pb-2">Start</th>
                              <th className="pb-2">End</th>
                              <th className="pb-2">Course</th>
                              <th className="pb-2">Lecturer</th>
                              <th className="pb-2">Room</th>
                              <th className="pb-2">Groups</th>
                            </tr>
                          </thead>
                          <tbody>
                            {list.map((c:any, i:number)=>(
                              <tr key={i} className="border-t">
                                <td className="py-2">{c.start}</td>
                                <td className="py-2">{c.end}</td>
                                <td className="py-2">{c.course}</td>
                                <td className="py-2">{c.lecturer}</td>
                                <td className="py-2">{c.room}</td>
                                <td className="py-2">{(c.groups||[]).join(", ")}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="mt-4 flex justify-end gap-3">
                <button onClick={()=>{ setShowPreview(false); setPreviewTimetable(null); }} className="px-4 py-2 rounded border text-black">Cancel</button>
                <button onClick={confirmPublish} className="px-4 py-2 bg-green-600 text-white rounded">✅ Publish to All Dashboards</button>
              </div>
            </div>
          </div>
        )}

        {/* Editor */}
        {!published && DAYS.map((day) => (
          <section key={day} className="bg-white/90 rounded p-4 shadow mb-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold text-lg text-black">{day}</h2>
              <button onClick={()=>addRow(day)} className="px-2 py-1 rounded bg-blue-600 text-white">+ Add Class</button>
            </div>
            <div className="space-y-2">
              {rows[day].length === 0 && <div className="text-sm text-black">No classes yet</div>}
              {rows[day].map((r, idx)=>{
                const msgs = (conflictMap[day] && conflictMap[day][idx]) || [];
                const end = addHoursToTime(r.start,r.duration);
                return (
                  <div key={idx} className="grid grid-cols-7 gap-2 items-center">
                      <select value={r.course} onChange={e=>updateRow(day,idx,{course:e.target.value})} className="p-2 rounded border bg-white text-black col-span-1">
                      <option value="">Course</option>
                      {DUMMY_COURSES.map(c=><option key={c.code} value={c.code}>{c.code} - {c.title}</option>)}
                    </select>
                      <select value={r.lecturer} onChange={e=>updateRow(day,idx,{lecturer:e.target.value})} className="p-2 rounded border bg-white text-black col-span-1">
                      <option value="">Lecturer</option>
                      {DUMMY_LECTURERS.map(l=><option key={l} value={l}>{l}</option>)}
                    </select>
                      <select multiple value={r.groups} onChange={e=>updateRow(day,idx,{groups:Array.from(e.target.selectedOptions,o=>o.value)})} className="p-2 rounded border bg-white text-black col-span-1">
                      {DUMMY_GROUPS.map(g=><option key={g} value={g}>{g}</option>)}
                    </select>
                      <select value={r.room} onChange={e=>updateRow(day,idx,{room:e.target.value})} className="p-2 rounded border bg-white text-black col-span-1">
                      <option value="">Room</option>
                      {DUMMY_ROOMS.map(rm=><option key={rm.name} value={rm.name}>{rm.name} ({rm.seats})</option>)}
                    </select>
                      <input type="time" value={r.start} onChange={e=>updateRow(day,idx,{start:e.target.value})} className="p-2 rounded border bg-white text-black col-span-1"/>
                      <input type="number" min={0.25} step={0.25} value={r.duration} onChange={e=>updateRow(day,idx,{duration:Number(e.target.value)})} className="p-2 rounded border bg-white text-black col-span-1"/>
                    <div className="flex items-center gap-2 col-span-1 text-black">
                      <div className="text-sm text-black">{end || "—"}</div>
                      <button onClick={()=>removeRow(day,idx)} className="px-2 py-1 bg-red-600 text-white rounded">✖</button>
                    </div>
                    {msgs.length>0 && <div className="col-span-7 text-sm text-red-600 mt-1">{msgs.map((m,i)=><div key={i}>{m}</div>)}</div>}
                  </div>
                )
              })}
            </div>
          </section>
        ))}

        {/* Published view */}
        {/* Published timetables index + filters */}
        <div className="mt-8 bg-white/90 rounded p-4 shadow">
          <div className="flex items-center gap-3 mb-4">
            <h3 className="font-semibold text-lg text-black">Published Timetables</h3>
            <div className="ml-auto flex items-center gap-2">
              <select className="p-2 rounded border bg-white text-black" value={filterDept} onChange={(e) => setFilterDept(e.target.value)}>
                <option value="">All Departments</option>
                {[...new Set(publishedList.map(p=>p.department).filter(Boolean))].map(d=> <option key={d} value={d}>{d}</option>)}
              </select>
              <select className="p-2 rounded border bg-white text-black" value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)}>
                <option value="">All Levels</option>
                {[...new Set(publishedList.map(p=>p.level).filter(Boolean))].map(l=> <option key={l} value={l}>{l}</option>)}
              </select>
              <select className="p-2 rounded border bg-white text-black" value={sortBy} onChange={(e)=>setSortBy(e.target.value)}>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="dept">Department</option>
                <option value="level">Level</option>
              </select>
              <button onClick={refreshPublishedList} className="px-3 py-1 rounded bg-gray-200">Refresh</button>
            </div>
          </div>

          <div className="space-y-6">
            {publishedList.filter((p:any)=> (filterDept? p.department===filterDept : true) && (filterLevel? p.level===filterLevel : true)).sort((a:any,b:any)=>{
              if(sortBy==='newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
              if(sortBy==='oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
              if(sortBy==='dept') return (a.department||'').localeCompare(b.department||'');
              if(sortBy==='level') return (a.level||'').toString().localeCompare((b.level||'').toString());
              return 0;
            }).map((p:any)=> {
              const payload = localStorage.getItem(p.key);
              const tt = payload ? JSON.parse(payload) : null;
              const allClasses = tt ? Object.values(tt.days || {}).flat() : [];
              return (
                <div key={p.id} className="bg-white rounded border p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-semibold text-lg text-black">{p.department} — Level {p.level}</div>
                      <div className="text-xs text-gray-600">Published: {new Date(p.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={()=>loadPublishedForEdit(p.id)} className="px-3 py-1 rounded bg-yellow-400 text-black hover:bg-yellow-500">✏️ Edit</button>
                      <button onClick={()=>exportPublishedToCSV(p)} className="px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700">📥 CSV</button>
                      <button onClick={()=>{
                        const payload = localStorage.getItem(p.key);
                        if(!payload) return alert('payload missing');
                        const blob = new Blob([payload], {type:'application/json'});
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a'); a.href=url; a.download = `${p.key}.json`; a.click(); URL.revokeObjectURL(url);
                      }} className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700">📄 JSON</button>
                      <button onClick={()=>deletePublished(p.id)} className="px-3 py-1 rounded bg-red-500 text-white hover:bg-red-600">🗑️ Delete</button>
                    </div>
                  </div>
                  
                  {tt && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border-collapse">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="border p-2 text-left font-semibold text-black">Day</th>
                            <th className="border p-2 text-left font-semibold text-black">Course</th>
                            <th className="border p-2 text-left font-semibold text-black">Lecturer</th>
                            <th className="border p-2 text-left font-semibold text-black">Room</th>
                            <th className="border p-2 text-left font-semibold text-black">Start</th>
                            <th className="border p-2 text-left font-semibold text-black">End</th>
                            <th className="border p-2 text-left font-semibold text-black">Groups</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allClasses.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="border p-2 text-center text-gray-600">No classes</td>
                            </tr>
                          ) : (
                            (() => {
                              const dayGroups: Record<string, any[]> = {};
                              DAYS.forEach(d => dayGroups[d] = []);
                              allClasses.forEach((cls: any) => {
                                if (cls.day && dayGroups[cls.day]) dayGroups[cls.day].push(cls);
                              });
                              const rows: any[] = [];
                              DAYS.forEach((day) => {
                                const dayClasses = dayGroups[day];
                                dayClasses.forEach((cls: any, idx: number) => {
                                  rows.push(
                                    <tr key={`${day}-${idx}`} className="hover:bg-gray-50">
                                      {idx === 0 && <td rowSpan={dayClasses.length} className="border p-2 text-black font-bold bg-gray-50 align-top">{day}</td>}
                                      <td className="border p-2 text-black">{cls.course}</td>
                                      <td className="border p-2 text-black">{cls.lecturer}</td>
                                      <td className="border p-2 text-black">{cls.room}</td>
                                      <td className="border p-2 text-black">{cls.start}</td>
                                      <td className="border p-2 text-black">{cls.end}</td>
                                      <td className="border p-2 text-black">{(cls.groups || []).join(", ")}</td>
                                    </tr>
                                  );
                                });
                              });
                              return rows;
                            })()
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
            {publishedList.length===0 && <div className="p-3 text-gray-600">No published timetables yet.</div>}
          </div>
        </div>

        <div className="mt-6 text-xs text-black">Note: Published timetables are saved to keys like <code className="bg-gray-200 px-1 rounded">timetable_[DEPT]_[LEVEL]</code> and appear on student/classrep dashboards filtered by department and level.</div>
      </div>
    </main>
  );
}