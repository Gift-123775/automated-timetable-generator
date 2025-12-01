"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { useRouter } from "next/navigation";

export default function ClassRepPollsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [question, setQuestion] = useState("");
  const [optionsText, setOptionsText] = useState("");
  const [targetDept, setTargetDept] = useState("");
  const [targetLevel, setTargetLevel] = useState("");
  const [targetGroup, setTargetGroup] = useState("");
  const [polls, setPolls] = useState<any[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem("currentUser");
    if (!raw) return router.push("/login");
    const parsed = JSON.parse(raw);
    setUser(parsed);
    const rawPolls = localStorage.getItem("polls");
    setPolls(rawPolls ? JSON.parse(rawPolls) : []);
  }, [router]);

  const createPoll = () => {
    if (!question || !optionsText) return alert("Add a question and at least two options (comma-separated)");
    const options = optionsText.split(",").map((s) => s.trim()).filter(Boolean);
    if (options.length < 2) return alert("Please provide at least two options");
    const poll = {
      id: `poll_${Date.now()}`,
      question,
      options,
      createdBy: user?.email ?? user?.fullName ?? "classrep",
      createdAt: new Date().toISOString(),
      target: {
        department: targetDept || undefined,
        level: targetLevel || undefined,
        group: targetGroup || undefined,
      },
      votes: {},
      open: true,
    } as any;
    const raw = localStorage.getItem("polls");
    const arr = raw ? JSON.parse(raw) : [];
    arr.push(poll);
    localStorage.setItem("polls", JSON.stringify(arr));
    setPolls(arr);
    setQuestion("");
    setOptionsText("");
    setTargetDept("");
    setTargetLevel("");
    setTargetGroup("");
    alert("Poll created and available to targeted students.");
  };

  const closePoll = (id: string) => {
    const raw = localStorage.getItem("polls");
    const arr = raw ? JSON.parse(raw) : [];
    const idx = arr.findIndex((p: any) => p.id === id);
    if (idx === -1) return;
    arr[idx].open = false;
    localStorage.setItem("polls", JSON.stringify(arr));
    setPolls(arr);
  };

  const exportResults = (poll: any) => {
    const votes = poll.votes || {};
    const rows = Object.entries(votes).map(([email, choice]) => `${email},"${choice}"`);
    const csv = `voter,choice\n${rows.join("\n")}`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${poll.id}_results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const menu = [
    { label: "Home", href: "/classrep/dashboard", emoji: "🏠" },
    { label: "Send Poll", href: "/classrep/polls", emoji: "📬" },
  ];

  return (
    <main className="min-h-screen bg-gray-50 p-6 font-sans">
      <Sidebar menuItems={menu} role="Class Rep" onLogout={() => { localStorage.removeItem("currentUser"); router.push("/login"); }} />
      <div className="max-w-4xl mx-auto pl-24">
        <h1 className="text-2xl font-bold mb-4">Create Poll — Ask your class to vote</h1>

        <div className="bg-white rounded p-4 shadow mb-6">
          <label className="block text-sm font-semibold mb-1">Question</label>
          <input className="w-full p-2 border rounded mb-3" value={question} onChange={(e)=>setQuestion(e.target.value)} placeholder="E.g. Do you approve the proposed timetable changes?" />

          <label className="block text-sm font-semibold mb-1">Options (comma separated)</label>
          <input className="w-full p-2 border rounded mb-3" value={optionsText} onChange={(e)=>setOptionsText(e.target.value)} placeholder="Yes, No, Abstain" />

          <div className="grid grid-cols-3 gap-2 mb-3">
            <input className="p-2 border rounded" value={targetDept} onChange={(e)=>setTargetDept(e.target.value)} placeholder="Department (optional)" />
            <input className="p-2 border rounded" value={targetLevel} onChange={(e)=>setTargetLevel(e.target.value)} placeholder="Level (optional)" />
            <input className="p-2 border rounded" value={targetGroup} onChange={(e)=>setTargetGroup(e.target.value)} placeholder="Group (optional)" />
          </div>

          <div className="flex gap-2">
            <button onClick={createPoll} className="px-4 py-2 bg-indigo-600 text-white rounded">Create Poll</button>
            <button onClick={()=>{ setQuestion(""); setOptionsText(""); setTargetDept(""); setTargetLevel(""); setTargetGroup(""); }} className="px-4 py-2 bg-gray-200 rounded">Reset</button>
          </div>
        </div>

        <h2 className="text-xl font-semibold mb-3">Your Polls</h2>
        <div className="space-y-3">
          {polls.filter(p=>p.createdBy=== (user?.email || user?.fullName || "classrep")).length===0 && <div className="p-3 bg-white rounded">No polls created yet.</div>}
          {polls.filter(p=>p.createdBy=== (user?.email || user?.fullName || "classrep")).map((p:any)=>(
            <div key={p.id} className="p-3 bg-white rounded shadow">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <div className="font-semibold">{p.question}</div>
                  <div className="text-xs text-gray-500">Created: {new Date(p.createdAt).toLocaleString()}</div>
                </div>
                <div>
                  {p.open ? <button onClick={()=>closePoll(p.id)} className="px-3 py-1 bg-red-500 text-white rounded">Close</button> : <span className="text-sm text-gray-500">Closed</span>}
                </div>
              </div>
              <div className="text-sm">
                Options:
                <div className="mt-2 space-y-2">
                  {p.options.map((opt: string) => {
                    const votes = p.votes || {};
                    const counts: Record<string, number> = {};
                    Object.values(votes).forEach((v: any) => (counts[v] = (counts[v] || 0) + 1));
                    const total = Object.keys(votes).length || 0;
                    const c = counts[opt] || 0;
                    const pct = total === 0 ? 0 : Math.round((c / total) * 100);
                    return (
                      <div key={opt} className="flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <div className="text-sm">{opt}</div>
                          <div className="h-2 bg-gray-200 rounded mt-1 overflow-hidden">
                            <div style={{ width: `${pct}%` }} className="h-2 bg-indigo-500" />
                          </div>
                        </div>
                        <div className="w-28 text-right text-sm text-gray-600">{c} ({pct}%)</div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-600">
                Target: {p.target?.department ?? "All"} {p.target?.level ? `• ${p.target.level}` : ""} {p.target?.group ? `• Group ${p.target.group}` : ""}
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => exportResults(p)} className="px-3 py-1 bg-green-600 text-white rounded text-sm">Export Results</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
