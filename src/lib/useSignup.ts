import { useState } from "react";
import { useRouter } from "next/navigation";

export const DEPARTMENTS = [
  "Software Engineering",
  "Computer Science",
  "Computer Engineering",
  "Information Technology",
  "Cyber Security",
  "Electrical & Electronics Engineering",
];

export const LEVELS = ["100", "200", "300", "400"];
export const GROUPS = ["A", "B", "C"];
export const SCHOOL_CODES = [
  { code: "SOC", name: "School of Computing" },
  { code: "EAH", name: "Education & Humanities" },
  { code: "VASS", name: "Veronica Adeleke School of Social Sciences" },
];

export const CLASSREP_ACCESS_CODE = "REP2025";

export interface SignupUser {
  id: string;
  role: string;
  fullName: string;
  email: string;
  password: string;
  schoolCode: string;
  createdAt: string;
  [key: string]: any;
}

export function useSignup(role: string) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [schoolCode, setSchoolCode] = useState(SCHOOL_CODES[0].code);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateCommon = () => {
    if (!fullName.trim()) return "Full name is required";
    if (!/^\S+@\S+\.\S+$/.test(email)) return "Enter a valid email";
    if (password.length < 6) return "Password must be at least 6 characters";
    if (password !== confirm) return "Passwords do not match";
    return null;
  };

  const createUser = (additionalFields: Record<string, any>): SignupUser => ({
    id: `u_${Date.now()}`,
    role,
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    password,
    schoolCode,
    createdAt: new Date().toISOString(),
    ...additionalFields,
  });

  const saveUser = async (user: SignupUser) => {
    setSubmitting(true);
    setError(null);

    try {
      const raw = localStorage.getItem("users");
      const users = raw ? JSON.parse(raw) : [];
      if (users.some((u: any) => u.email === user.email && u.role === role)) {
        setError("A user with this email and role already exists");
        setSubmitting(false);
        return false;
      }
      users.push(user);
      localStorage.setItem("users", JSON.stringify(users));
      localStorage.setItem("currentUser", JSON.stringify(user));

      setTimeout(() => {
        setSubmitting(false);
        router.push(`/${role}/dashboard`);
      }, 700);
      return true;
    } catch (err) {
      console.error(err);
      setError("Failed to save user (localStorage)");
      setSubmitting(false);
      return false;
    }
  };

  return {
    fullName,
    setFullName,
    email,
    setEmail,
    password,
    setPassword,
    confirm,
    setConfirm,
    schoolCode,
    setSchoolCode,
    error,
    setError,
    submitting,
    validateCommon,
    createUser,
    saveUser,
  };
}
