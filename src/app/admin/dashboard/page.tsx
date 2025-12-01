"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";

const SCHOOL_CODES: { [key: string]: string } = {
  SOC: "School of Computing",
  EAH: "Education & Humanities",
  VASS: "Veronica Adeleke School of Social Sciences",
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [stats, setStats] = useState({ published: 0, lecturers: 0, courses: 0 });

  useEffect(() => {
    const raw = localStorage.getItem("currentUser");
    if (!raw) return router.push("/login");
    try {
      const parsed = JSON.parse(raw);
      if (parsed.role !== "admin") {
        router.push(`/${parsed.role}/dashboard`);
        return;
      }
      setUser(parsed);
    } catch {
      router.push("/login");
    }
    // compute some simple stats
    try {
      const raw = localStorage.getItem("publishedTimetables");
      const pubs = raw ? JSON.parse(raw) : [];
      const published = pubs.length;
      // lecturers: try find dashboard_lecturer_* keys
      const keys = Object.keys(localStorage).filter(k=>k.startsWith("dashboard_lecturer_"));
      const lecturers = keys.length;
      const courses = Number(localStorage.getItem("demo_total_courses") || 0);
      setStats({ published, lecturers, courses });
    } catch {}
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    router.push("/login");
  };

  if (!user) return null;

  const schoolName = SCHOOL_CODES[user.schoolCode] || "School";
  const adminTitle = `${user.schoolCode} - ${schoolName} Admin`;

  const menu = [
    { label: "Dashboard Home", href: "/admin/dashboard", emoji: "🏠" },
    { label: "Create Timetable", href: "/timetable/admin", emoji: "🧾" },
    { label: "Edit Timetable", href: "/timetable/admin", emoji: "✏️" },
    { label: "Published Timetables", href: "/timetable/admin", emoji: "🚀" },
    { label: "Lecturers", href: "/admin/lecturers", emoji: "👩‍🏫" },
    { label: "Venues", href: "/admin/venues", emoji: "🏫" },
    { label: "Courses", href: "/admin/courses", emoji: "📘" },
    { label: "Export Timetable", href: "/admin/export", emoji: "📤" },
  ];

  return (
    <main className="relative min-h-screen flex" style={{ fontFamily: "Montserrat, sans-serif" }}>
      <div className="absolute inset-0 -z-10 animate-hero-gradient" />
      <div className="absolute -left-24 top-10 w-56 h-56 bg-[#5b0f1a] rounded-full opacity-20 blur-3xl animate-orb" />
      <div className="absolute right-10 bottom-20 w-72 h-72 bg-[#2b1064] rounded-full opacity-20 blur-3xl animate-orb" />

      <Sidebar menuItems={menu} role="Admin" onLogout={() => setShowLogoutConfirm(true)} />

      <section className="flex-1 ml-0 md:ml-64 p-8 text-white">
        <header className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">{adminTitle}</h1>
            <p className="text-gray-400 mt-2 text-lg">Welcome, {user.fullName}</p>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
          <StatCard title="Total Courses" value={stats.courses ?? 0} icon="📚" />
          <StatCard title="Total Lecturers" value={stats.lecturers ?? 0} icon="👨‍🏫" />
          <StatCard title="Published Timetables" value={stats.published ?? 0} icon="📋" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 bg-gradient-to-br from-white/10 to-white/5 rounded-2xl border border-white/20 backdrop-blur-lg hover:border-white/40 transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Quick Actions</h2>
                <p className="text-gray-300">Manage your timetables and resources</p>
              </div>
              <span className="text-4xl">⚡</span>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => router.push("/timetable/admin")} className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:shadow-xl transition-transform hover:-translate-y-1">Create Timetable</button>
              <button onClick={() => router.push("/timetable/admin")} className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/20 transition-all">Published</button>
            </div>
          </div>

          <div className="p-8 bg-gradient-to-br from-white/10 to-white/5 rounded-2xl border border-white/20 backdrop-blur-lg hover:border-white/40 transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">System Status</h2>
                <p className="text-gray-300">Everything is running smoothly</p>
              </div>
              <span className="text-4xl">✅</span>
            </div>
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Database Status</span>
                <span className="px-3 py-1 bg-green-500/20 border border-green-500/40 text-green-300 rounded-full text-sm font-semibold">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">System Health</span>
                <span className="px-3 py-1 bg-green-500/20 border border-green-500/40 text-green-300 rounded-full text-sm font-semibold">Optimal</span>
              </div>
            </div>
          </div>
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

function StatCard({ title, value, icon }: any) {
  return (
    <div className="p-8 rounded-2xl bg-gradient-to-br from-white/15 to-white/5 border border-white/20 backdrop-blur-lg hover:border-white/40 transition-all duration-300 hover:shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold text-gray-300 uppercase tracking-wider">{title}</div>
        <span className="text-3xl">{icon}</span>
      </div>
      <div className="text-4xl font-extrabold text-white mt-2">{value}</div>
      <div className="mt-3 h-1 rounded-full bg-gradient-to-r from-[#b71c1c] to-[#6a1b9a] opacity-0 hover:opacity-100 transition-opacity"></div>
    </div>
  );
}
