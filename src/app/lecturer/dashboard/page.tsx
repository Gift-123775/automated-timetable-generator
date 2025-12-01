"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";

export default function LecturerDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("currentUser");
    if (!raw) return router.push("/login");
    try {
      const parsed = JSON.parse(raw);
      if (parsed.role !== "lecturer") {
        router.push(`/${parsed.role}/dashboard`);
        return;
      }
      setUser(parsed);
    } catch {
      router.push("/login");
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    router.push("/login");
  };

  if (!user) return null;

  const menu = [
    { label: "Home", href: "/lecturer/dashboard", emoji: "🏠" },
    { label: "View My Timetable", href: "/timetable/lecturer", emoji: "📅" },
    { label: "Notifications", href: "/lecturer/notifications", emoji: "🔔" },
    { label: "Courses Assigned to Me", href: "/lecturer/courses", emoji: "📚" },
    { label: "Approve Class Rep Edits", href: "/lecturer/approvals", emoji: "✅" },
  ];

  return (
    <main className="relative min-h-screen flex" style={{ fontFamily: "Montserrat, sans-serif" }}>
      <div className="absolute inset-0 -z-10 animate-hero-gradient" />
      <div className="absolute -left-24 top-10 w-56 h-56 bg-[#5b0f1a] rounded-full opacity-20 blur-3xl animate-orb" />
      <div className="absolute right-10 bottom-20 w-72 h-72 bg-[#2b1064] rounded-full opacity-20 blur-3xl animate-orb" />

      <Sidebar menuItems={menu} role="Lecturer" onLogout={() => setShowLogoutConfirm(true)} />

      <section className="flex-1 ml-0 md:ml-64 p-8 text-white">
        <header className="mb-12">
          <div className="bg-gradient-to-r from-white/10 to-white/5 border border-white/20 rounded-2xl p-8 backdrop-blur-lg">
            <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">Welcome, {user.fullName ?? user.name}</h1>
            <p className="text-gray-400 mt-3 text-lg">Department: <span className="text-white font-semibold">{user.department ?? "Not specified"}</span></p>
            <div className="flex gap-4 mt-6">
              <span className="px-4 py-2 bg-[#b71c1c]/20 border border-[#b71c1c]/40 rounded-lg text-[#b71c1c] font-semibold text-sm">Lecturer</span>
              <span className="px-4 py-2 bg-blue-500/20 border border-blue-500/40 rounded-lg text-blue-300 font-semibold text-sm">Active</span>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Box title="My Timetable" desc="See all classes assigned to you" action="Open" icon="📅" onClick={() => router.push("/timetable/lecturer")} />
          <Box title="Approvals" desc="Review class rep suggestions" action="Review" icon="✅" onClick={() => router.push("/lecturer/approvals")} />
          <Box title="Notifications" desc="Messages from admin & class reps" action="View" icon="🔔" onClick={() => router.push("/lecturer/notifications")} />
        </div>
      </section>

      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-gray-900 to-black border border-white/20 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-2">Log Out?</h3>
            <p className="text-gray-300 mb-6">Are you sure you want to log out of your account?</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/20 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-3 rounded-lg bg-red-600/80 text-white font-semibold hover:bg-red-600 transition-all"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .animate-hero-gradient {
          background: linear-gradient(135deg, #5b0f1a 0%, #2b1064 50%, #081229 100%);
          background-size: 400% 400%;
          animation: heroGradient 8s ease infinite;
        }
        @keyframes heroGradient { 0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%} }
        .animate-orb { animation: floatOrb 10s ease-in-out infinite; }
        @keyframes floatOrb { 0%{ transform: translateY(0);}50%{ transform: translateY(-30px);}100%{ transform: translateY(0);} }
      `}</style>
    </main>
  );
}

function Box({ title, desc, action, icon, onClick }: any) {
  return (
    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md hover:shadow-xl transform transition duration-300 hover:-translate-y-1 group cursor-pointer">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <p className="text-sm text-gray-300 mt-1">{desc}</p>
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
      <div className="mt-4">
        <button onClick={onClick} className="w-full py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow">{action}</button>
      </div>
    </div>
  );
}
