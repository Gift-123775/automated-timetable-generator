"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { useRouter } from "next/navigation";

export default function StudentPollsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [polls, setPolls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("currentUser");
    if (!raw) return router.push("/login");
    const parsed = JSON.parse(raw);
    setUser(parsed);

    const rawPolls = localStorage.getItem("polls");
    const arr = rawPolls ? JSON.parse(rawPolls) : [];
    // Show polls relevant to this student's department/level/group or global
    const visible = arr.filter((p: any) => {
      if (!p) return false;
      if (!p.target) return true;
      // target may be { department, level, group } partially filled
      if (p.target.department && p.target.department !== parsed.department) return false;
      if (p.target.level && p.target.level !== parsed.level) return false;
      if (p.target.group && p.target.group !== parsed.group) return false;
      return true;
    });
    setPolls(visible);
    setLoading(false);
  }, [router]);

  const vote = (pollId: string, choice: string) => {
    if (!user) return alert("Please log in to vote.");
    const raw = localStorage.getItem("polls");
    const arr = raw ? JSON.parse(raw) : [];
    const idx = arr.findIndex((p: any) => p.id === pollId);
    if (idx === -1) return alert("Poll not found");
    const poll = arr[idx];
    poll.votes = poll.votes || {};
    if (poll.votes[user.email]) return alert("You have already voted.");
    poll.votes[user.email] = choice;
    arr[idx] = poll;
    localStorage.setItem("polls", JSON.stringify(arr));
    // update local view
    setPolls((p) => p.map((pl: any) => (pl.id === pollId ? { ...pl, votes: poll.votes } : pl)));
    alert("Vote recorded — thank you!");
  };

  const menu = [
    { label: "Home", href: "/student/dashboard", emoji: "🏠" },
    { label: "Vote on Edits", href: "/student/polls", emoji: "🗳️" },
  ];

  if (loading) return <div className="p-6">Loading polls...</div>;
  return (
    <main className="min-h-screen bg-gray-50 p-6 font-sans">
      <Sidebar menuItems={menu} role="Student" onLogout={() => { localStorage.removeItem("currentUser"); router.push("/login"); }} />
      <div className="max-w-4xl mx-auto pl-24">
        <h1 className="text-2xl font-bold mb-4">Polls — Vote on Proposed Edits</h1>
        {polls.length === 0 && <div className="p-4 bg-white rounded shadow">No polls available for you right now.</div>}
        <div className="space-y-4">
          {polls.map((p: any) => {
            const counts: Record<string, number> = {};
            const votes = p.votes || {};
            Object.values(votes).forEach((v: any) => (counts[v] = (counts[v] || 0) + 1));
            const total = Object.keys(votes).length || 0;
            const userChoice = user ? (votes[user.email] as string | undefined) : undefined;
            return (
              <div key={p.id} className="p-4 bg-white rounded shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold">{p.question}</h3>
                    <div className="text-sm text-gray-500">Created: {new Date(p.createdAt).toLocaleString()}</div>
                    {p.target && (
                      <div className="text-xs text-gray-500 mt-1">Target: {p.target.department ?? "All"} {p.target.level ?? ""} {p.target.group ? `• Group ${p.target.group}` : ""}</div>
                    )}
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  {p.options.map((opt: string) => {
                    const c = counts[opt] || 0;
                    const pct = total === 0 ? 0 : Math.round((c / total) * 100);
                    return (
                      <div key={opt} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button onClick={() => vote(p.id, opt)} disabled={!!userChoice || !p.open} className={`px-3 py-1 rounded text-white ${userChoice ? 'bg-gray-400 cursor-not-allowed' : p.open ? 'bg-blue-600' : 'bg-gray-300 cursor-not-allowed'}`}>
                            Vote
                          </button>
                          <div className="w-56">
                            <div className="text-sm">{opt}</div>
                            <div className="h-2 bg-gray-200 rounded mt-1 overflow-hidden">
                              <div style={{ width: `${pct}%` }} className="h-2 bg-indigo-500" />
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600">{c} ({pct}%)</div>
                      </div>
                    );
                  })}
                </div>

                {userChoice && <div className="mt-2 text-sm text-green-600">You voted: <span className="font-semibold">{userChoice}</span></div>}
                {!p.open && <div className="mt-2 text-sm text-gray-500">This poll is closed.</div>}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
