"use client";

import Link from "next/link";
import { useState } from "react";

type MenuItem = { label: string; href: string; emoji?: string };

export default function Sidebar({ menuItems, role, onLogout }: { menuItems: MenuItem[]; role: string; onLogout?: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen(!open)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-white/90 rounded-full shadow"
        aria-label="Toggle menu"
      >
        {open ? "✖" : "☰"}
      </button>

      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white/10 backdrop-blur-lg border-r border-white/10 p-6 flex flex-col gap-4 z-40
          ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 transition-transform`}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white font-bold">🏫</div>
          <div>
            <div className="text-white font-extrabold">{role}</div>
            <div className="text-sm text-gray-200">Dashboard</div>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          {menuItems.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/20 transition text-white"
            >
              <span className="text-lg">{m.emoji ?? "➡"}</span>
              <span className="text-sm">{m.label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-4">
          {onLogout && (
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg bg-red-600/80 hover:bg-red-600 text-white font-semibold transition-all duration-200 text-sm"
            >
              <span className="text-lg">🚪</span>
              <span>Log Out</span>
            </button>
          )}
          <div className="text-xs text-gray-400 text-center pt-2 border-t border-white/10">Local state prototype</div>
        </div>
      </aside>
    </>
  );
}