"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "verify" | "reset">("email");
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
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

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!email) {
      setError("Email is required");
      setLoading(false);
      return;
    }

    try {
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      const user = users.find((u: any) => u.email === email.toLowerCase() && u.role === "admin");

      if (!user) {
        setError("No admin account found with this email");
        setLoading(false);
        return;
      }

      // Generate a verification code (in real app, send via email)
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      localStorage.setItem("resetCode", code);
      localStorage.setItem("resetEmail", email);

      // Mock: Show the code (in production, this would be emailed)
      setSuccess(`Verification code sent! (Test code: ${code})`);
      setLoading(false);
      setTimeout(() => {
        setStep("verify");
        setSuccess(null);
      }, 2000);
    } catch (err) {
      console.error(err);
      setError("Error processing request");
      setLoading(false);
    }
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!verificationCode) {
      setError("Verification code is required");
      return;
    }

    const storedCode = localStorage.getItem("resetCode");
    if (verificationCode.toUpperCase() !== storedCode) {
      setError("Invalid verification code");
      return;
    }

    setStep("reset");
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!newPassword || !confirmPassword) {
      setError("Both password fields are required");
      setLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      const resetEmail = localStorage.getItem("resetEmail");

      const userIndex = users.findIndex(
        (u: any) => u.email === resetEmail && u.role === "admin"
      );

      if (userIndex > -1) {
        users[userIndex].password = newPassword;
        localStorage.setItem("users", JSON.stringify(users));
        localStorage.removeItem("resetCode");
        localStorage.removeItem("resetEmail");

        setSuccess("Password reset successfully! Redirecting to login...");
        setTimeout(() => {
          router.push("/login/admin");
        }, 1500);
      }
    } catch (err) {
      setError("Failed to reset password");
    }
    setLoading(false);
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
          <h1 className="text-3xl font-extrabold text-white text-center">Reset Password</h1>
          <p className="text-gray-300 text-center text-sm mt-2">Admin Account Recovery</p>
        </div>

        {error && (
          <div className="mb-4 p-4 rounded-lg bg-red-500/20 border border-red-500/40 text-red-200 text-sm font-medium flex items-start gap-3">
            <span className="text-lg flex-shrink-0">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 rounded-lg bg-green-500/20 border border-green-500/40 text-green-200 text-sm font-medium flex items-start gap-3">
            <span className="text-lg flex-shrink-0">✅</span>
            <span>{success}</span>
          </div>
        )}

        {/* Step 1: Email */}
        {step === "email" && (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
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

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-[#b71c1c] to-[#6a1b9a] text-white font-bold disabled:opacity-50 hover:shadow-lg hover:shadow-[#b71c1c]/50 transition duration-300 mt-6"
            >
              {loading ? "Sending..." : "Send Reset Code"}
            </button>
          </form>
        )}

        {/* Step 2: Verification Code */}
        {step === "verify" && (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-200 mb-2">Verification Code</label>
              <p className="text-xs text-gray-400 mb-3">Check your email for the code (or use the test code shown in the success message)</p>
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.toUpperCase())}
                placeholder="ABC123"
                maxLength={6}
                className="w-full px-4 py-3 rounded-lg border border-white/10 bg-transparent text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#b71c1c] focus:border-transparent transition text-center text-2xl tracking-widest"
              />
            </div>

            <button
              type="submit"
              className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-[#b71c1c] to-[#6a1b9a] text-white font-bold hover:shadow-lg hover:shadow-[#b71c1c]/50 transition duration-300 mt-6"
            >
              Verify Code
            </button>

            <button
              type="button"
              onClick={() => setStep("email")}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-gray-200 font-semibold hover:bg-white/20 transition duration-300"
            >
              Back
            </button>
          </form>
        )}

        {/* Step 3: Reset Password */}
        {step === "reset" && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-200 mb-2">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-lg border border-white/10 bg-transparent text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#b71c1c] focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-200 mb-2">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-lg border border-white/10 bg-transparent text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#b71c1c] focus:border-transparent transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-[#b71c1c] to-[#6a1b9a] text-white font-bold disabled:opacity-50 hover:shadow-lg hover:shadow-[#b71c1c]/50 transition duration-300 mt-6"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("email");
                setVerificationCode("");
              }}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-gray-200 font-semibold hover:bg-white/20 transition duration-300"
            >
              Start Over
            </button>
          </form>
        )}

        <div className="mt-6 pt-6 border-t border-white/10">
          <p className="text-center text-gray-300 text-sm">
            Remember your password?{" "}
            <a href="/login/admin" className="text-white font-semibold hover:text-[#b71c1c] transition">
              Back to login
            </a>
          </p>
        </div>
      </div>

      <style jsx>{`
        .animate-hero-gradient {
          background: linear-gradient(135deg, #5b0f1a 0%, #2b1064 50%, #081229 100%);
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
