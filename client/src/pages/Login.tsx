import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth, type Role } from "../context/AuthContext";

export default function Login() {
  const { user, login, register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState<string | null>(null);

  if (user) return <Navigate to="/dashboard" replace />;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (mode === "login") await login(email, password);
      else await register(email, password, role);
    } catch {
      setError("Something went wrong. Try demo accounts or register a new email.");
    }
  }

  return (
    <div className="max-w-md mx-auto rounded-[12px] bg-white p-8 shadow-lg border border-black/5">
      <h1 className="text-xl font-[family-name:var(--font-heading)] font-bold text-[#003366]">
        {mode === "login" ? "Sign in" : "Create account"}
      </h1>
      <p className="text-sm text-[#003366]/70 mt-1 mb-6">
        Demo: <code className="text-xs bg-[#F8F9FA] px-1 rounded">student@uwi.edu</code> /{" "}
        <code className="text-xs bg-[#F8F9FA] px-1 rounded">demo</code>
      </p>
      <form className="space-y-4" onSubmit={onSubmit}>
        <div>
          <label className="block text-xs font-medium text-[#003366] mb-1">Email</label>
          <input
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#003366] mb-1">Password</label>
          <input
            className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {mode === "register" && (
          <div>
            <label className="block text-xs font-medium text-[#003366] mb-1">Role</label>
            <select
              className="w-full rounded-[12px] border border-black/10 px-3 py-2 text-sm"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
            >
              <option value="student">Student</option>
              <option value="mentor">Mentor</option>
              <option value="organization">Organization</option>
            </select>
          </div>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-[12px] bg-[#003366] text-white py-3 font-semibold shadow-md hover:opacity-95"
        >
          {mode === "login" ? "Login" : "Register"}
        </button>
      </form>
      <button
        type="button"
        className="mt-4 text-sm text-[#00A896] font-medium"
        onClick={() => {
          setMode(mode === "login" ? "register" : "login");
          setError(null);
        }}
      >
        {mode === "login" ? "Need an account? Register" : "Have an account? Login"}
      </button>
    </div>
  );
}
