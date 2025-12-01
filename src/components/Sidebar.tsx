"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type MenuItem = { label: string; href: string; emoji?: string };

export default function Sidebar({ menuItems, role, onLogout }: { menuItems: MenuItem[]; role: string; onLogout?: () => void }) {
  const [open, setOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [userDisplay, setUserDisplay] = useState<string | null>(null);

  const closeSidebar = () => setOpen(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("currentUser");
      if (raw) {
        const u = JSON.parse(raw);
        setUserDisplay(u?.fullName || u?.email || null);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  return (
    <>
      {/* Toggle Button - Floating */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-50 p-3 bg-gradient-to-r from-[#b71c1c] to-[#6a1b9a] text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110"
        aria-label="Toggle menu"
        title={open ? "Close menu" : "Open menu"}
      >
        {open ? "✕" : "☰"}
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 transition-opacity duration-200"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-gradient-to-b from-gray-900/95 to-black/95 backdrop-blur-xl border-r border-white/20 p-6 flex flex-col gap-4 z-40 shadow-2xl
          ${open ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-out`}
      >
        {/* Close Button on Sidebar */}
        <button
          onClick={closeSidebar}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white transition-colors"
          aria-label="Close menu"
        >
          ✕
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-8 mt-2">
          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#b71c1c] to-[#6a1b9a] flex items-center justify-center text-white font-bold">🏫</div>
          <div>
            <div className="text-white font-extrabold text-lg">{role}</div>
            <div className="text-sm text-gray-400">Dashboard</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-2 flex-1">
          {(() => {
            const computed = [...menuItems];
            const hasPolls = computed.some((m) => m.href && m.href.includes("poll"));
            const roleLower = (role || "").toLowerCase();
            if (!hasPolls && (roleLower.includes("class") || roleLower.includes("student"))) {
              computed.push({ label: roleLower.includes("class") ? "Send Poll" : "Vote on Edits", href: roleLower.includes("class") ? "/classrep/polls" : "/student/polls", emoji: "🗳️" });
            }
            return computed.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                onClick={closeSidebar}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors text-gray-200 hover:text-white group"
              >
                <span className="text-xl group-hover:scale-110 transition-transform">{m.emoji ?? "➡️"}</span>
                <span className="text-sm font-medium">{m.label}</span>
              </Link>
            ));
          })()}
        </nav>

        {/* Footer Actions */}
        <div className="mt-auto space-y-3 pt-4 border-t border-white/10">
          {userDisplay && <div className="text-sm text-gray-300">Signed in as <span className="font-semibold">{userDisplay}</span></div>}

          {onLogout && (
            <>
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold transition-all duration-200 text-sm shadow-lg hover:shadow-red-600/50"
              >
                <span className="text-lg">🚪</span>
                <span>Log Out</span>
              </button>

              {/* Logout Confirmation Modal */}
              {showLogoutConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                  <div className="absolute inset-0 bg-black/50" onClick={() => setShowLogoutConfirm(false)} />
                  <div className="relative bg-white rounded p-6 shadow-xl w-11/12 max-w-md">
                    <h3 className="text-lg font-semibold mb-2">Confirm Logout</h3>
                    <p className="text-sm text-gray-600 mb-4">Are you sure you want to sign out? You will be returned to the login page.</p>
                    <div className="flex justify-end gap-3">
                      <button onClick={() => setShowLogoutConfirm(false)} className="px-3 py-2 rounded bg-gray-100">Cancel</button>
                      <button
                        onClick={() => {
                          setShowLogoutConfirm(false);
                          closeSidebar();
                          onLogout && onLogout();
                        }}
                        className="px-3 py-2 rounded bg-red-600 text-white"
                      >
                        Log out
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          <div className="text-xs text-gray-500 text-center pt-2">Local state prototype</div>
        </div>
      </aside>
    </>
  );
}
