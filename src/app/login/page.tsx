"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState("student");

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

  const handleContinue = () => {
    router.push(`/login/${role}`);
  };

  return (
    <main
      className="relative min-h-screen flex items-center justify-center px-6 py-12 overflow-hidden"
      style={{ fontFamily: "Montserrat, sans-serif" }}
    >
      <div className="absolute inset-0 -z-10 animate-hero-gradient" />
      <div className="absolute -left-24 top-10 w-56 h-56 bg-[#5b0f1a] rounded-full opacity-20 blur-3xl animate-orb float-slow" />
      <div className="absolute right-10 bottom-20 w-72 h-72 bg-[#2b1064] rounded-full opacity-20 blur-3xl animate-orb float-slower" />

      <section className="relative z-10 w-full max-w-2xl p-10 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl transform transition hover:scale-[1.01] duration-300">
        <div className="flex items-center gap-4 mb-8">
          <img
            src="/babcock logo.jpg"
            alt="Babcock"
            className="w-20 h-20 object-contain rounded-full border-2 border-white/20"
          />
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white">
              Automated Timetable Generator
            </h1>
            <p className="mt-1 text-gray-300">Sign in to your account</p>
          </div>
        </div>

        <div className="mt-8">
          <label className="block text-sm font-semibold text-gray-200 mb-3">
            Select your role
          </label>
          <div className="relative">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg p-4 bg-white border border-white/10 text-black focus:outline-none focus:ring-2 focus:ring-[#b71c1c] transition"
              style={{ colorScheme: "light" }}
            >
              <option value="student" className="text-black bg-white">Student</option>
              <option value="classrep" className="text-black bg-white">Class Rep</option>
              <option value="lecturer" className="text-black bg-white">Lecturer</option>
              <option value="admin" className="text-black bg-white">Admin</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
              <svg
                className="w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>

          <div className="mt-6 flex gap-4">
            <button
              onClick={handleContinue}
              className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-[#b71c1c] to-[#6a1b9a] text-white font-bold hover:shadow-lg hover:shadow-[#b71c1c]/50 transition duration-300"
            >
              Continue to Log In
            </button>
            <button
              onClick={() => window.history.back()}
              className="flex-1 px-4 py-3 rounded-lg bg-white/6 text-gray-100 border border-white/10 font-bold hover:bg-white/10 transition"
            >
              Back
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-center text-sm text-gray-300">
          Don't have an account?
          <a
            href="/signup"
            className="ml-2 text-white font-semibold hover:text-[#b71c1c] transition"
          >
            Sign up here
          </a>
        </div>
      </section>


      <style jsx>{`
        .animate-hero-gradient {
          background: linear-gradient(
            135deg,
            #5b0f1a 0%,
            #2b1064 50%,
            #081229 100%
          );
          background-size: 400% 400%;
          animation: heroGradient 8s ease infinite;
          position: absolute;
        }

        @keyframes heroGradient {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        .animate-orb {
          animation: floatOrb 10s ease-in-out infinite;
        }

        @keyframes floatOrb {
          0% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-30px);
          }
          100% {
            transform: translateY(0);
          }
        }

        .float-slower {
          animation-duration: 14s;
        }

        .float-slow {
          animation-duration: 11s;
        }
      `}</style>
    </main>
  );
}