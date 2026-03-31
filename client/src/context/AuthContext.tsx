import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiGet, apiPost } from "../api";

export type Role = "student" | "mentor" | "organization";

export type User = {
  id: number;
  email: string;
  role: Role;
};

export type Profile = {
  user_id: number;
  bio: string;
  organization: string | null;
  video_url: string | null;
  resume_path: string | null;
  industry: string | null;
  photo_url: string | null;
  /** Student programme fields (null for mentors/orgs or legacy rows) */
  campus?: string | null;
  major_minor?: string | null;
  enrollment?: string | null;
  start_year?: string | null;
};

type AuthState = {
  user: User | null;
  profile: Profile | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, role: Role) => Promise<void>;
  logout: () => void;
  previewLogin: (role: Role) => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

const PREVIEW: Record<Role, { email: string; password: string }> = {
  student: { email: "student@uwi.edu", password: "demo" },
  mentor: { email: "mentor.james@industry.com", password: "demo" },
  organization: { email: "hr@caribtech.io", password: "demo" },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("fh_token")
  );
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const t = localStorage.getItem("fh_token");
    if (!t) {
      setUser(null);
      setProfile(null);
      return;
    }
    try {
      const data = await apiGet<{ user: User; profile: Profile | null }>(
        "/auth/me"
      );
      setUser(data.user);
      setProfile(data.profile);
    } catch {
      setUser(null);
      setProfile(null);
      localStorage.removeItem("fh_token");
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await refreshProfile();
      setLoading(false);
    })();
  }, [refreshProfile]);

  useEffect(() => {
    if (token) localStorage.setItem("fh_token", token);
    else localStorage.removeItem("fh_token");
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiPost<{ token: string; user: User }>("/auth/login", {
      email,
      password,
    });
    setToken(data.token);
    localStorage.setItem("fh_token", data.token);
    setUser(data.user);
    await refreshProfile();
  }, [refreshProfile]);

  const register = useCallback(
    async (email: string, password: string, role: Role) => {
      const data = await apiPost<{ token: string; user: User }>(
        "/auth/register",
        { email, password, role }
      );
      setToken(data.token);
      localStorage.setItem("fh_token", data.token);
      setUser(data.user);
      await refreshProfile();
    },
    [refreshProfile]
  );

  const previewLogin = useCallback(
    async (role: Role) => {
      const cred = PREVIEW[role];
      await login(cred.email, cred.password);
    },
    [login]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setProfile(null);
    localStorage.removeItem("fh_token");
  }, []);

  const value = useMemo(
    () => ({
      user,
      profile,
      token,
      loading,
      login,
      register,
      logout,
      previewLogin,
      refreshProfile,
    }),
    [
      user,
      profile,
      token,
      loading,
      login,
      register,
      logout,
      previewLogin,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
