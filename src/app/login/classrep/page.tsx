"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ClassRepLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!email || !password) {
      setError("Email and password are required");
      setLoading(false);
      return;
    }

    try {
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      const user = users.find(
        (u: any) => u.email === email.toLowerCase() && u.password === password && u.role === "classrep"
      );

      if (!user) {
        setError("Invalid email or password. Please sign up first to create an account.");
        setLoading(false);
        return;
      }

      localStorage.setItem("currentUser", JSON.stringify(user));
      setTimeout(() => {
        setLoading(false);
        router.push("/classrep/dashboard");
      }, 500);
    } catch (err) {
      console.error(err);
      setError("Login failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main
      className="relative min-h-screen flex items-center justify-center px-6 py-12 overflow-hidden"
      style={{ fontFamily: "Montserrat, sans-serif" }}
    >
      <div className="absolute inset-0 -z-10 animate-hero-gradient" />
      <div className="absolute -left-24 top-10 w-56 h-56 bg-[#5b0f1a] rounded-full opacity-20 blur-3xl animate-orb float-slow" />
      <div className="absolute right-10 bottom-20 w-72 h-72 bg-[#2b1064] rounded-full opacity-20 blur-3xl animate-orb float-slower" />

      <div className="relative z-10 w-full max-w-md p-8 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl transform transition hover:scale-[1.01] duration-300">
        <div className="flex flex-col items-center mb-8">
          <img
            src="/babcock logo.jpg"
            alt="Babcock"
            className="w-16 h-16 object-contain rounded-full border-2 border-white/20 mb-4"
          />
          <h1 className="text-3xl font-extrabold text-white text-center">Class Rep Login</h1>
          <p className="text-gray-300 text-center text-sm mt-2">Access class representative portal</p>
        </div>

        {error && (
          <div className="mb-4 p-4 rounded-lg bg-red-500/20 border border-red-500/40 text-red-200 text-sm font-medium flex items-start gap-3">
            <span className="text-lg flex-shrink-0">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-200 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-4 py-3 rounded-lg border border-white/10 bg-transparent text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#b71c1c] focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-200 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg border border-white/10 bg-transparent text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#b71c1c] focus:border-transparent transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-[#b71c1c] to-[#6a1b9a] text-white font-bold disabled:opacity-50 hover:shadow-lg hover:shadow-[#b71c1c]/50 transition duration-300 mt-6"
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/10">
          <p className="text-center text-gray-300 text-sm">
            Forgot your password?{" "}
            <a href="/login/classrep/reset-password" className="text-white font-semibold hover:text-[#d97706] transition">
              Reset it here
            </a>
          </p>
          <p className="text-center text-gray-300 text-sm mt-4">
            Don't have an account?{" "}
            <a href="/signup/classrep" className="text-white font-semibold hover:text-[#b71c1c] transition">
              Sign up here
            </a>
          </p>
        </div>
      </div>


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
