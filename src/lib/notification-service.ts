export interface NotificationEvent {
  id: string;
  title: string;
  body: string;
  priority: "info" | "important" | "urgent";
  timestamp: number;
}

type Listener = (event: NotificationEvent) => void;

type ConnectionState = "connected" | "connecting" | "disconnected";

const MOCK_EVENTS: Array<Omit<NotificationEvent, "id" | "timestamp">> = [
  {
    title: "New submission received",
    body: "Team 'Edge Cases' just submitted their project.",
    priority: "info",
  },
  {
    title: "Score updated",
    body: "Reactor Core moved to #1 on the leaderboard.",
    priority: "important",
  },
  {
    title: "Deadline reminder",
    body: "Submission deadline is in 1 hour. 47 teams haven't submitted yet.",
    priority: "urgent",
  },
  {
    title: "Judge assigned",
    body: "You've been assigned 3 new projects to review.",
    priority: "important",
  },
  {
    title: "Mentor Q&A starting now",
    body: "Join #mentor-qa in Discord for live office hours.",
    priority: "info",
  },
];

const RECONNECT_DELAY = 3000;
const EVENT_INTERVAL_MIN = 8000;
const EVENT_INTERVAL_MAX = 18000;

let seq = 0;

function createMockEvent(): NotificationEvent {
  const base = MOCK_EVENTS[seq % MOCK_EVENTS.length];
  seq++;
  return { ...base, id: `ntf-${Date.now()}-${seq}`, timestamp: Date.now() };
}

export function createNotificationService() {
  let listeners = new Set<Listener>();
  let _state: ConnectionState = "disconnected";
  let timer: ReturnType<typeof setTimeout> | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  const notify = (event: NotificationEvent) => {
    for (const fn of listeners) fn(event);
  };

  const scheduleNext = () => {
    const delay = EVENT_INTERVAL_MIN + Math.random() * (EVENT_INTERVAL_MAX - EVENT_INTERVAL_MIN);
    timer = setTimeout(() => {
      notify(createMockEvent());
      scheduleNext();
    }, delay);
  };

  const connect = () => {
    if (_state === "connected") return;
    _state = "connecting";
    const delay = 500 + Math.random() * 1000;
    setTimeout(() => {
      _state = "connected";
      scheduleNext();
    }, delay);
  };

  const disconnect = () => {
    _state = "disconnected";
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  };

  const subscribe = (fn: Listener) => {
    listeners.add(fn);
    if (_state === "disconnected") connect();
    return () => {
      listeners.delete(fn);
      if (listeners.size === 0) disconnect();
    };
  };

  return {
    subscribe,
    connect,
    disconnect,
    get state() {
      return _state;
    },
  };
}

export type NotificationService = ReturnType<typeof createNotificationService>;
