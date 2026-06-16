import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { createNotificationService, type NotificationEvent } from "./notification-service";

export interface StoredNotification extends NotificationEvent {
  read: boolean;
}

interface NotificationCtx {
  items: StoredNotification[];
  unread: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearAll: () => void;
}

const Ctx = createContext<NotificationCtx>({
  items: [],
  unread: 0,
  markRead: () => {},
  markAllRead: () => {},
  clearAll: () => {},
});

function loadPersisted(): StoredNotification[] {
  try {
    const raw = localStorage.getItem("bx-notifications");
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredNotification[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const MAX_ITEMS = 50;

const priorityLabel: Record<string, string> = { info: "ℹ️", important: "⚡", urgent: "🔴" };

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<StoredNotification[]>(loadPersisted);
  const svc = useRef(createNotificationService());

  useEffect(() => {
    const unsub = svc.current.subscribe((event) => {
      setItems((prev) => {
        const next = [{ ...event, read: false }, ...prev].slice(0, MAX_ITEMS);
        try {
          localStorage.setItem("bx-notifications", JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
      toast(event.title, {
        description: event.body,
        duration: event.priority === "urgent" ? 8000 : 4000,
      });
    });
    return unsub;
  }, []);

  const unread = items.filter((i) => !i.read).length;

  const markRead = (id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, read: true } : i)));
  };

  const markAllRead = () => {
    setItems((prev) => prev.map((i) => ({ ...i, read: true })));
  };

  const clearAll = () => {
    setItems([]);
    try {
      localStorage.removeItem("bx-notifications");
    } catch {
      /* ignore */
    }
  };

  return (
    <Ctx.Provider value={{ items, unread, markRead, markAllRead, clearAll }}>
      {children}
    </Ctx.Provider>
  );
}

export const useNotifications = () => useContext(Ctx);
