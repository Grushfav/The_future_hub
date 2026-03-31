import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { io, type Socket } from "socket.io-client";
import { useAuth } from "./AuthContext";
import { apiGet } from "../api";

export type ChatMessage = {
  id: number | string;
  sender_id: number;
  receiver_id: number;
  content: string;
  timestamp: string;
  system?: boolean;
};

type ChatState = {
  socket: Socket | null;
  connected: boolean;
  messages: ChatMessage[];
  setPeerId: (id: number | null) => void;
  peerId: number | null;
  mode: "dm" | "help" | "feedback";
  setMode: (m: "dm" | "help" | "feedback") => void;
  send: (text: string) => void;
  loadHistory: () => Promise<void>;
};

const ChatContext = createContext<ChatState | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const { token, user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [peerId, setPeerId] = useState<number | null>(null);
  const [mode, setMode] = useState<"dm" | "help" | "feedback">("help");

  useEffect(() => {
    if (!token || !user) {
      setSocket((s) => {
        s?.disconnect();
        return null;
      });
      setConnected(false);
      setMessages([]);
      return;
    }

    const s = io({
      path: "/socket.io",
      auth: { token },
      transports: ["websocket", "polling"],
    });

    s.on("connect", () => setConnected(true));
    s.on("disconnect", () => setConnected(false));
    s.on("message", (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    });

    setSocket(s);
    return () => {
      s.disconnect();
    };
  }, [token, user]);

  useEffect(() => {
    if (peerId && user && socket) {
      socket.emit("join_dm", peerId);
    }
  }, [peerId, user, socket]);

  const loadHistory = useCallback(async () => {
    if (!user || !peerId || mode === "help" || mode === "feedback") {
      setMessages([]);
      return;
    }
    const rows = await apiGet<ChatMessage[]>(`/messages?with=${peerId}`);
    setMessages(rows);
  }, [user, peerId, mode]);

  useEffect(() => {
    loadHistory().catch(() => setMessages([]));
  }, [loadHistory]);

  const send = useCallback(
    (text: string) => {
      if (!socket || !user) return;
      if (mode === "feedback") return;
      const trimmed = text.trim();
      if (!trimmed) return;

      if (mode === "help") {
        socket.emit("send_message", {
          mode: "help",
          content: trimmed,
        });
        const ts = new Date().toISOString();
        setMessages((prev) => [
          ...prev,
          {
            id: `local-${Date.now()}`,
            sender_id: user.id,
            receiver_id: 0,
            content: trimmed,
            timestamp: ts,
          },
        ]);
        return;
      }

      if (!peerId) return;
      socket.emit("send_message", {
        receiver_id: peerId,
        content: trimmed,
      });
    },
    [socket, user, mode, peerId]
  );

  const value = useMemo(
    () => ({
      socket,
      connected,
      messages,
      setPeerId,
      peerId,
      mode,
      setMode,
      send,
      loadHistory,
    }),
    [socket, connected, messages, peerId, mode, send, loadHistory]
  );

  return (
    <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
}
