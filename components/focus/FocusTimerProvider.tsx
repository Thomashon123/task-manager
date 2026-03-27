"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ModuleKey =
  | "clear-noise"
  | "reduce-friction"
  | "match-energy"
  | "align-self"
  | null;

export type FocusScore = 1 | 2 | 3 | 4 | 5;

export type FocusSession = {
  id: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  completed: boolean;
  focusScore: FocusScore;
  note: string;
  task: string;
  moduleKey: ModuleKey;
  createdAt: string;
};

type TimerStatus = "idle" | "running" | "paused" | "review";

type FocusTimerContextValue = {
  task: string;
  setTask: (value: string) => void;
  moduleKey: ModuleKey;
  setModuleKey: (value: ModuleKey) => void;
  durationMinutes: number;
  setDurationMinutes: (value: number) => void;

  activeDurationMinutes: number;
  secondsLeft: number;
  status: TimerStatus;
  showReview: boolean;
  sessions: FocusSession[];
  todayCount: number;
  todayMinutes: number;

  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  submitReview: (score: FocusScore, note: string) => void;
};

const FocusTimerContext = createContext<FocusTimerContextValue | null>(null);

const DEFAULT_DURATION_MINUTES = 25;
const TIMER_RUNTIME_KEY = "focus-timer-runtime-v1";
const FOCUS_SESSIONS_KEY = "focus-sessions-v1";

type SavedRuntime = {
  task: string;
  moduleKey: ModuleKey;
  durationMinutes: number;
  activeDurationMinutes: number;
  secondsLeft: number;
  status: TimerStatus;
  endTime: number | null;
  currentSessionStart: string | null;
  showReview: boolean;
};

export function FocusTimerProvider({ children }: { children: ReactNode }) {
  const [task, setTask] = useState("");
  const [moduleKey, setModuleKey] = useState<ModuleKey>(null);
  const [durationMinutes, setDurationMinutes] = useState(DEFAULT_DURATION_MINUTES);
  const [activeDurationMinutes, setActiveDurationMinutes] = useState(
    DEFAULT_DURATION_MINUTES
  );
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_DURATION_MINUTES * 60);
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [endTime, setEndTime] = useState<number | null>(null);
  const [currentSessionStart, setCurrentSessionStart] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [hasHydrated, setHasHydrated] = useState(false);

  function formatTime(totalSeconds: number) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
  
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  
    useEffect(() => {
        const shouldWarn =
        status === "running" || status === "paused" || status === "review";
    
        if (!shouldWarn) return;
    
        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
        event.preventDefault();
        event.returnValue = "";
        };
    
        window.addEventListener("beforeunload", handleBeforeUnload);
    
        return () => {
        window.removeEventListener("beforeunload", handleBeforeUnload);
        };
    }, [status]);

    useEffect(() => {
        const defaultTitle = "AI Advisor";
      
        if (status === "running") {
          document.title = `${formatTime(secondsLeft)} · Focus`;
          return;
        }
      
        if (status === "paused") {
          document.title = `${formatTime(secondsLeft)} · Paused`;
          return;
        }
      
        if (status === "review") {
          document.title = "Focus 完成 · 等待评分";
          return;
        }
      
        document.title = defaultTitle;
      
        return () => {
          document.title = defaultTitle;
        };
      }, [status, secondsLeft]);

    useEffect(() => {
    try {
      const rawSessions = localStorage.getItem(FOCUS_SESSIONS_KEY);
      if (rawSessions) {
        const parsedSessions = JSON.parse(rawSessions) as FocusSession[];
        setSessions(parsedSessions);
      }

      const rawRuntime = localStorage.getItem(TIMER_RUNTIME_KEY);
      if (rawRuntime) {
        const runtime = JSON.parse(rawRuntime) as SavedRuntime;

        setTask(runtime.task ?? "");
        setModuleKey(runtime.moduleKey ?? null);
        setDurationMinutes(runtime.durationMinutes ?? DEFAULT_DURATION_MINUTES);
        setActiveDurationMinutes(
          runtime.activeDurationMinutes ?? DEFAULT_DURATION_MINUTES
        );
        setCurrentSessionStart(runtime.currentSessionStart ?? null);
        setShowReview(runtime.showReview ?? false);

        if (runtime.status === "running" && runtime.endTime) {
          const remaining = Math.max(
            0,
            Math.ceil((runtime.endTime - Date.now()) / 1000)
          );

          if (remaining > 0) {
            setStatus("running");
            setEndTime(runtime.endTime);
            setSecondsLeft(remaining);
          } else {
            setStatus("review");
            setEndTime(null);
            setSecondsLeft(0);
            setShowReview(true);
          }
        } else {
          setStatus(runtime.status ?? "idle");
          setEndTime(runtime.endTime ?? null);
          setSecondsLeft(
            runtime.secondsLeft ??
              (runtime.durationMinutes ?? DEFAULT_DURATION_MINUTES) * 60
          );
        }
      }
    } catch (error) {
      console.error("Failed to hydrate focus timer:", error);
    } finally {
      setHasHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;

    try {
      localStorage.setItem(FOCUS_SESSIONS_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.error("Failed to save focus sessions:", error);
    }
  }, [sessions, hasHydrated]);

  useEffect(() => {
    if (!hasHydrated) return;

    const runtime: SavedRuntime = {
      task,
      moduleKey,
      durationMinutes,
      activeDurationMinutes,
      secondsLeft,
      status,
      endTime,
      currentSessionStart,
      showReview,
    };

    try {
      localStorage.setItem(TIMER_RUNTIME_KEY, JSON.stringify(runtime));
    } catch (error) {
      console.error("Failed to save timer runtime:", error);
    }
  }, [
    task,
    moduleKey,
    durationMinutes,
    activeDurationMinutes,
    secondsLeft,
    status,
    endTime,
    currentSessionStart,
    showReview,
    hasHydrated,
  ]);

  useEffect(() => {
    if (status !== "running" || !endTime) return;

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (remaining <= 0) {
        window.clearInterval(timer);
        setSecondsLeft(0);
        setStatus("review");
        setShowReview(true);
        setEndTime(null);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [status, endTime]);

  useEffect(() => {
    if (status === "idle") {
      setSecondsLeft(durationMinutes * 60);
    }
  }, [durationMinutes, status]);

  const startTimer = () => {
    if (status === "paused" && secondsLeft > 0 && currentSessionStart) {
      const resumedEndTime = Date.now() + secondsLeft * 1000;
      setEndTime(resumedEndTime);
      setStatus("running");
      return;
    }

    const now = Date.now();
    const startedAt = new Date(now).toISOString();
    const totalSeconds = durationMinutes * 60;

    setCurrentSessionStart(startedAt);
    setActiveDurationMinutes(durationMinutes);
    setSecondsLeft(totalSeconds);
    setEndTime(now + totalSeconds * 1000);
    setStatus("running");
    setShowReview(false);
  };

  const pauseTimer = () => {
    if (status !== "running" || !endTime) return;

    const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    setSecondsLeft(remaining);
    setEndTime(null);
    setStatus("paused");
  };

  const resetTimer = () => {
    setStatus("idle");
    setEndTime(null);
    setCurrentSessionStart(null);
    setShowReview(false);
    setActiveDurationMinutes(durationMinutes);
    setSecondsLeft(durationMinutes * 60);
  };

  const { todayCount, todayMinutes } = useMemo(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = today.getMonth();
    const d = today.getDate();

    const todaySessions = sessions.filter((session) => {
      const date = new Date(session.createdAt);
      return (
        date.getFullYear() === y &&
        date.getMonth() === m &&
        date.getDate() === d
      );
    });

    const count = todaySessions.length;
    const minutes = todaySessions.reduce((sum, s) => sum + s.durationMinutes, 0);

    return { todayCount: count, todayMinutes: minutes };
  }, [sessions]);

  const submitReview = (score: FocusScore, note: string) => {
    if (!currentSessionStart) return;

    const nowIso = new Date().toISOString();

    const newSession: FocusSession = {
      id: crypto.randomUUID(),
      startTime: currentSessionStart,
      endTime: nowIso,
      durationMinutes: activeDurationMinutes,
      completed: true,
      focusScore: score,
      note: note.trim(),
      task: task.trim(),
      moduleKey,
      createdAt: nowIso,
    };

    setSessions((prev) => [newSession, ...prev]);
    setStatus("idle");
    setEndTime(null);
    setCurrentSessionStart(null);
    setShowReview(false);
    setSecondsLeft(durationMinutes * 60);
  };

  const value = useMemo<FocusTimerContextValue>(
    () => ({
      task,
      setTask,
      moduleKey,
      setModuleKey,
      durationMinutes,
      setDurationMinutes,

      activeDurationMinutes,
      secondsLeft,
      status,
      showReview,
      sessions,
      todayCount,
      todayMinutes,

      startTimer,
      pauseTimer,
      resetTimer,
      submitReview,
    }),
    [
      task,
      moduleKey,
      durationMinutes,
      activeDurationMinutes,
      secondsLeft,
      status,
      showReview,
      sessions,
      todayCount,
      todayMinutes,
    ]
  );

  return (
    <FocusTimerContext.Provider value={value}>
      {children}
    </FocusTimerContext.Provider>
  );
}

export function useFocusTimer() {
  const context = useContext(FocusTimerContext);

  if (!context) {
    throw new Error("useFocusTimer must be used inside FocusTimerProvider");
  }

  return context;
}