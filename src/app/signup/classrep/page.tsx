"use client";

import { useEffect, useState } from "react";
import { useSignup, DEPARTMENTS, LEVELS, GROUPS, SCHOOL_CODES, CLASSREP_ACCESS_CODE } from "@/lib/useSignup";

export default function ClassRepSignupPage() {
  const signup = useSignup("classrep");
  const [dept, setDept] = useState(DEPARTMENTS[0]);
  const [level, setLevel] = useState(LEVELS[0]);
  const [group, setGroup] = useState(GROUPS[0]);
  const [matricNumber, setMatricNumber] = useState("");
  const [accessCode, setAccessCode] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = "google-font-montserrat";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700;800&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const validate = () => {
    const commonErr = signup.validateCommon();
    if (commonErr) {
      signup.setError(commonErr);
      return false;
    }
    if (!matricNumber.trim()) {
      signup.setError("Matric number is required");
      return false;
    }
    if (accessCode.trim() !== CLASSREP_ACCESS_CODE) {
      signup.setError(`Invalid access code (use: ${CLASSREP_ACCESS_CODE})`);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const user = signup.createUser({
      department: dept,
      level,
      group,
      matricNumber: matricNumber.trim(),
      isClassRep: true,
    });

    await signup.saveUser(user);
  };

  return (
    <main
      className="relative min-h-screen flex items-center justify-center px-6 py-16 overflow-hidden"
      style={{ fontFamily: "Montserrat, sans-serif" }}
    >
      <div className="absolute inset-0 -z-10 animate-hero-gradient" />

      <div className="absolute -left-24 top-10 w-56 h-56 bg-[#5b0f1a] rounded-full opacity-20 blur-3xl animate-orb float-slow" />
      <div className="absolute right-10 bottom-20 w-72 h-72 bg-[#2b1064] rounded-full opacity-20 blur-3xl animate-orb float-slower" />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-3xl p-8 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl"
      >
        <div className="flex items-center gap-4 mb-6">
          <img
            src="/babcock logo.jpg"
            alt="Babcock"
            className="w-16 h-16 object-cover rounded-full border border-white/10"
          />
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">
              Class Rep Sign Up
            </h1>
            <p className="text-gray-300 text-sm">Create a class rep account</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-200">Full Name</label>
            <input
              value={signup.fullName}
              onChange={(e) => signup.setFullName(e.target.value)}
              className="w-full mt-1 p-3 rounded border border-white/10 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
            />
          </div>

          <div>
            <label className="text-sm text-gray-200">Email</label>
            <input
              value={signup.email}
              onChange={(e) => signup.setEmail(e.target.value)}
              className="w-full mt-1 p-3 rounded border border-white/10 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
            />
          </div>

          <div>
            <label className="text-sm text-gray-200">Password</label>
            <input
              type="password"
              value={signup.password}
              onChange={(e) => signup.setPassword(e.target.value)}
              className="w-full mt-1 p-3 rounded border border-white/10 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
            />
          </div>

          <div>
            <label className="text-sm text-gray-200">Confirm Password</label>
            <input
              type="password"
              value={signup.confirm}
              onChange={(e) => signup.setConfirm(e.target.value)}
              className="w-full mt-1 p-3 rounded border border-white/10 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
            />
          </div>

          <div>
            <label className="text-sm text-gray-200">School Code</label>
            <select
              value={signup.schoolCode}
              onChange={(e) => signup.setSchoolCode(e.target.value)}
              className="w-full mt-1 p-3 rounded border border-white/10 bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
              style={{ colorScheme: "light" }}
            >
              {SCHOOL_CODES.map((s) => (
                <option key={s.code} value={s.code} className="text-black bg-white">
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 p-4 bg-white/4 rounded-lg border border-white/6">
          <h3 className="text-white font-semibold mb-3">Class Rep Information</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-sm text-gray-200">Department</label>
              <select
                value={dept}
                onChange={(e) => setDept(e.target.value)}
                className="w-full mt-1 p-3 rounded border border-white/10 bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
                style={{ colorScheme: "light" }}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d} className="text-black bg-white">
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-200">Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full mt-1 p-3 rounded border border-white/10 bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
                style={{ colorScheme: "light" }}
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l} className="text-black bg-white">
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-200">Group</label>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className="w-full mt-1 p-3 rounded border border-white/10 bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
                style={{ colorScheme: "light" }}
              >
                {GROUPS.map((g) => (
                  <option key={g} value={g} className="text-black bg-white">
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3">
            <label className="text-sm text-gray-200">Matric Number</label>
            <input
              value={matricNumber}
              onChange={(e) => setMatricNumber(e.target.value)}
              className="w-full mt-1 p-3 rounded border border-white/10 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
            />
          </div>

          <div className="mt-3">
            <label className="text-sm text-gray-200">Class Rep Access Code</label>
            <input
              type="password"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              placeholder="Enter access code"
              className="w-full mt-1 p-3 rounded border border-white/10 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
            />
            <p className="text-xs text-gray-400 mt-1">Demo code: REP2025</p>
          </div>
        </div>

        {signup.error && (
          <div className="mt-4 text-sm text-red-300 font-medium">{signup.error}</div>
        )}

        <div className="mt-6 flex items-center justify-between gap-4">
          <button
            type="submit"
            disabled={signup.submitting}
            className="px-6 py-3 rounded-lg bg-gradient-to-r from-[#b71c1c] to-[#6a1b9a] text-white font-bold disabled:opacity-50"
          >
            {signup.submitting ? "Creating..." : "Create account"}
          </button>

          <div className="text-sm text-gray-300">
            Already have an account?{" "}
            <a href="/login/classrep" className="text-white underline">
              Log in
            </a>
          </div>
        </div>
      </form>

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
        select option { background: rgba(10, 10, 20, 0.95); color: #fff; }
      `}</style>
    </main>
  );
}
