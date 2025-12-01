"use client";

import React, { useEffect, useState } from "react";

export default function Header() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("currentUser");
      if (raw) setUser(JSON.parse(raw));
    } catch (e) {
      // ignore
    }
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 h-14 bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm z-30 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto h-full flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold">AT</div>
          <div>
            <div className="text-sm font-semibold">Automated Timetable</div>
            <div className="text-xs text-white/80">Prototype</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <div className="text-sm text-white/90">{user.fullName || user.email} <span className="text-xs text-white/70">• {user.role ?? "User"}</span></div>
          ) : (
            <div />
          )}
        </div>
      </div>
    </header>
  );
}
