"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function FrontPage() {
  const router = useRouter();
  const [role, setRole] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = "google-font-montserrat";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700;800&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const handleLogin = () => {
    if (!role) return;
    router.push(`/login/${role}`);
  };

  const handleSignUp = () => {
    if (!role) return;
    const roleToPath: Record<string, string> = {
      classrep: "classrep",
      student: "student",
      lecturer: "lecturer",
      admin: "admin",
    };
    const segment = roleToPath[role as string] ?? role;
    router.push(`/signup/${encodeURIComponent(segment)}`);
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center px-6 py-12 overflow-hidden" style={{ fontFamily: "Montserrat, sans-serif" }}>
      <div className="absolute inset-0 -z-10 animate-hero-gradient" />

      <div className="absolute -left-24 top-10 w-56 h-56 bg-[#5b0f1a] rounded-full opacity-20 blur-3xl animate-orb float-slow" />
      <div className="absolute right-10 bottom-20 w-72 h-72 bg-[#2b1064] rounded-full opacity-20 blur-3xl animate-orb float-slower" />

      <section className="relative z-10 w-full max-w-2xl p-10 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl transform transition hover:scale-[1.01]">
        <div className="flex items-center gap-4">
          <img src="/babcock logo.jpg" alt="Babcock" className="w-20 h-20 object-contain rounded-full border border-white/10" />
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white">Automated Timetable Generator</h1>
            <p className="mt-1 text-gray-300">Fast, fair and reliable timetabling for Babcock University</p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <label className="block text-sm text-gray-200 mb-2">Select your role</label>
            <div className="relative">
              <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full rounded-lg p-3 bg-transparent border border-white/10 text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#b71c1c]">
                <option value="">Choose role...</option>
                <option value="admin">Admin</option>
                <option value="lecturer">Lecturer</option>
                <option value="student">Student</option>
                <option value="classrep">Class Rep</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              <button disabled={!role} onClick={handleLogin} className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-[#b71c1c] to-[#6a1b9a] text-white font-bold disabled:opacity-40">Login</button>
              <button disabled={!role} onClick={handleSignUp} className="flex-1 px-4 py-3 rounded-lg bg-white/6 text-gray-100 border border-white/10 disabled:opacity-40">Sign Up</button>
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end">
            <div className="w-full md:w-[260px] bg-white/4 p-4 rounded-xl border border-white/6">
              <h3 className="text-white font-semibold">Why use this?</h3>
              <ul className="mt-2 text-gray-300 text-sm space-y-2">
                <li>• Auto-generate conflict-free timetables</li>
                <li>• Save time for students and staff</li>
                <li>• Export and share schedules easily</li>
              </ul>
            </div>
            <div className="mt-4 text-sm text-gray-400">Tip: Choose your role before continuing</div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .animate-hero-gradient {
          background: linear-gradient(135deg, #5b0f1a 0%, #2b1064 50%, #081229 100%);
          background-size: 400% 400%;
          animation: heroGradient 8s ease infinite;
          position: absolute;
        }
        @keyframes heroGradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-orb { animation: floatOrb 10s ease-in-out infinite; }
        @keyframes floatOrb { 0%{ transform: translateY(0) } 50%{ transform: translateY(-30px) } 100%{ transform: translateY(0) } }
        .float-slower { animation-duration: 14s; }
        .float-slow { animation-duration: 11s; }
        
        select {
          color-scheme: dark;
        }
        select option {
          background: #1a1a2e;
          color: #fff;
          padding: 8px;
        }
        select option:hover {
          background: #b71c1c;
        }
      `}</style>
    </main>
  );
}
                    
