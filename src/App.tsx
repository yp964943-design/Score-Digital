import React, { useState, useEffect } from "react";
import {
  SportType,
  GameMode,
  MatchSettings as SettingsType,
  MatchHistoryEntry,
  SetScore,
  ScheduledMatch,
  ScheduleStatus,
} from "./types";
import { MatchSettings } from "./components/MatchSettings";
import { ScoreBoard } from "./components/ScoreBoard";
import { HistoryList } from "./components/HistoryList";
import { RulesInfo } from "./components/RulesInfo";
import { ThemeToggle } from "./components/ThemeToggle";
import { MatchSchedule, defaultScheduleItems } from "./components/MatchSchedule";
import { AppLogo } from "./components/AppLogo";
import { PWAInstallButton } from "./components/PWAInstallButton";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { Calendar, BookOpen, Settings, BarChart2, Activity, Clock } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"setup" | "schedule" | "history" | "rules">("setup");
  const [activeMatch, setActiveMatch] = useState<SettingsType | null>(null);
  const [activeScheduleId, setActiveScheduleId] = useState<string | null>(null);
  const [matchHistory, setMatchHistory] = useState<MatchHistoryEntry[]>([]);
  const [schedules, setSchedules] = useState<ScheduledMatch[]>([]);

  // Load history & schedules from local storage on mount
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem("sports_scoreboard_history");
      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory);
        if (Array.isArray(parsedHistory)) {
          setMatchHistory(parsedHistory);
        }
      }
    } catch (e) {
      console.error("Failed to load match history from localStorage:", e);
    }

    try {
      const storedSchedules = localStorage.getItem("sports_scoreboard_schedules");
      if (storedSchedules) {
        const parsed = JSON.parse(storedSchedules);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSchedules(parsed);
        } else {
          initDefaultSchedules();
        }
      } else {
        initDefaultSchedules();
      }
    } catch (e) {
      console.error("Failed to load match schedules from localStorage:", e);
      initDefaultSchedules();
    }
  }, []);

  const initDefaultSchedules = () => {
    const initial: ScheduledMatch[] = defaultScheduleItems.map((item, idx) => ({
      ...item,
      id: `sched_init_${idx + 1}_${Date.now()}`,
    }));
    setSchedules(initial);
    try {
      localStorage.setItem("sports_scoreboard_schedules", JSON.stringify(initial));
    } catch (e) {
      console.error("Failed to save initial schedules:", e);
    }
  };

  // Save history to local storage
  const saveHistory = (newHistory: MatchHistoryEntry[]) => {
    setMatchHistory(newHistory);
    try {
      localStorage.setItem("sports_scoreboard_history", JSON.stringify(newHistory));
    } catch (e) {
      console.error("Failed to save match history to localStorage:", e);
    }
  };

  // Save schedules to local storage
  const saveSchedules = (newSchedules: ScheduledMatch[]) => {
    setSchedules(newSchedules);
    try {
      localStorage.setItem("sports_scoreboard_schedules", JSON.stringify(newSchedules));
    } catch (e) {
      console.error("Failed to save match schedules to localStorage:", e);
    }
  };

  // Schedule Management Handlers
  const handleAddSchedule = (scheduleData: Omit<ScheduledMatch, "id">) => {
    const newSchedule: ScheduledMatch = {
      ...scheduleData,
      id: `sched_${Date.now()}_${Math.random().toString(36).substr(2, 7)}`,
    };
    const updated = [newSchedule, ...schedules];
    saveSchedules(updated);
  };

  const handleUpdateSchedule = (updatedSchedule: ScheduledMatch) => {
    const updated = schedules.map((item) =>
      item.id === updatedSchedule.id ? updatedSchedule : item
    );
    saveSchedules(updated);
  };

  const handleDeleteSchedule = (id: string) => {
    const updated = schedules.filter((item) => item.id !== id);
    saveSchedules(updated);
  };

  const handleResetDefaultSchedules = () => {
    initDefaultSchedules();
  };

  // Start match directly from schedule
  const handleStartMatchFromSchedule = (scheduledMatch: ScheduledMatch) => {
    // Mark as in-progress in schedule
    const updated = schedules.map((item) =>
      item.id === scheduledMatch.id
        ? { ...item, status: ScheduleStatus.IN_PROGRESS }
        : item
    );
    saveSchedules(updated);

    setActiveScheduleId(scheduledMatch.id);

    const settings: SettingsType = {
      sport: scheduledMatch.sport,
      mode: scheduledMatch.mode,
      targetPoints: scheduledMatch.targetPoints,
      bestOfSets: scheduledMatch.bestOfSets,
      deuceEnabled: scheduledMatch.deuceEnabled,
      deuceMaxPoints: scheduledMatch.sport === SportType.BADMINTON ? scheduledMatch.targetPoints : 99,
      customNames: true,
      playerNames: scheduledMatch.playerNames,
    };

    setActiveMatch(settings);
  };

  // Handle Starting a Match manually
  const handleStartMatch = (settings: SettingsType) => {
    setActiveScheduleId(null);
    setActiveMatch(settings);
  };

  // Handle Completing a Match
  const handleFinishMatch = (result: {
    sets: SetScore[];
    winner: "A" | "B";
    durationSeconds: number;
    playerNames?: { teamA: string[]; teamB: string[] };
  }) => {
    if (!activeMatch) return;

    const newEntry: MatchHistoryEntry = {
      id: `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString(),
      sport: activeMatch.sport,
      mode: activeMatch.mode,
      playerNames: result.playerNames || activeMatch.playerNames,
      sets: result.sets,
      winner: result.winner,
      durationSeconds: result.durationSeconds,
    };

    const updatedHistory = [newEntry, ...matchHistory];
    saveHistory(updatedHistory);

    // If match was linked to a schedule, mark that schedule as COMPLETED
    if (activeScheduleId) {
      const updatedSchedules = schedules.map((s) =>
        s.id === activeScheduleId ? { ...s, status: ScheduleStatus.COMPLETED } : s
      );
      saveSchedules(updatedSchedules);
      setActiveScheduleId(null);
    }

    setActiveMatch(null);
    setActiveTab("history"); // Redirect to history to view the completed card!
  };

  // Delete Individual Entry
  const handleDeleteEntry = (id: string) => {
    const updated = matchHistory.filter((entry) => entry.id !== id);
    saveHistory(updated);
  };

  // Clear All Entries
  const handleClearAllHistory = () => {
    saveHistory([]);
  };

  // Statistics Calculation
  const totalMatches = matchHistory.length;
  const singlesCount = matchHistory.filter((m) => m.mode === GameMode.SINGLES).length;
  const doublesCount = matchHistory.filter((m) => m.mode === GameMode.DOUBLES).length;
  const upcomingSchedulesCount = schedules.filter(
    (s) => s.status === ScheduleStatus.UPCOMING || s.status === ScheduleStatus.IN_PROGRESS
  ).length;

  return (
    <div
      id="app-root"
      className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans selection:bg-violet-500/30 selection:text-violet-900 dark:selection:text-violet-200 transition-colors duration-200 relative overflow-x-clip"
    >
      {/* BACKGROUND DECORATIVE GLOW */}
      <div className="fixed top-0 left-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="fixed top-1/3 right-1/4 w-72 sm:w-96 h-72 sm:h-96 bg-violet-500/10 dark:bg-violet-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* MAIN CONTAINER */}
      <div className="relative w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        {/* APP HEADER */}
        {!activeMatch && (
          <header className="mb-5 sm:mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-200 dark:border-slate-900 pb-4 sm:pb-6">
            {/* Brand + Mobile Theme Toggle */}
            <div className="flex items-center justify-between gap-3 w-full lg:w-auto">
              <div className="flex items-center gap-3 min-w-0">
                <AppLogo size="md" className="sm:w-14 sm:h-14 sm:min-w-[56px] shrink-0" />
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                    ScoreArena
                  </h1>
                  <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono truncate">
                    Papan Skor Bulu Tangkis &amp; Tenis Meja
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 lg:hidden shrink-0">
                <PWAInstallButton />
                <ThemeToggle variant="default" />
              </div>
            </div>

            {/* Header Actions: Responsive Navigation Tabs & Desktop Theme Toggle */}
            <div className="flex items-center justify-between lg:justify-end gap-2.5 w-full lg:w-auto">
              <nav
                aria-label="Navigasi Utama"
                className="grid grid-cols-4 sm:flex items-center w-full sm:w-auto bg-white/90 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-200 dark:border-slate-800/80 shadow-sm dark:shadow-none gap-0.5 sm:gap-1"
              >
                <button
                  onClick={() => setActiveTab("setup")}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 min-h-[44px] sm:min-h-[38px] py-1.5 px-1.5 sm:px-3.5 rounded-lg text-[10px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === "setup"
                      ? "bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm font-bold"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Settings className="w-3.5 h-3.5 shrink-0" />
                  <span>Skor Baru</span>
                </button>
                <button
                  onClick={() => setActiveTab("schedule")}
                  className={`relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 min-h-[44px] sm:min-h-[38px] py-1.5 px-1.5 sm:px-3.5 rounded-lg text-[10px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === "schedule"
                      ? "bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm font-bold"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span className="flex items-center gap-1">
                    Jadwal
                    {upcomingSchedulesCount > 0 && (
                      <span className="text-[10px] font-mono tabular-nums text-amber-600 dark:text-amber-400 font-bold">
                        ({upcomingSchedulesCount})
                      </span>
                    )}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("history")}
                  className={`relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 min-h-[44px] sm:min-h-[38px] py-1.5 px-1.5 sm:px-3.5 rounded-lg text-[10px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === "history"
                      ? "bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm font-bold"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span className="flex items-center gap-1">
                    Riwayat
                    {totalMatches > 0 && (
                      <span className="text-[10px] font-mono tabular-nums text-violet-600 dark:text-violet-400 font-bold">
                        ({totalMatches})
                      </span>
                    )}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("rules")}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 min-h-[44px] sm:min-h-[38px] py-1.5 px-1.5 sm:px-3.5 rounded-lg text-[10px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === "rules"
                      ? "bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm font-bold"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Aturan</span>
                </button>
              </nav>

              {/* Theme Switcher & Install Button in Desktop Header */}
              <div className="hidden lg:flex items-center gap-2 shrink-0">
                <PWAInstallButton />
                <ThemeToggle variant="default" />
              </div>
            </div>
          </header>
        )}

        {/* ACTIVE LIVE MATCH OVERLAY MODE */}
        {activeMatch ? (
          <div className="animate-fadeIn">
            <ScoreBoard
              settings={activeMatch}
              onFinishMatch={handleFinishMatch}
              onExit={() => setActiveMatch(null)}
            />
          </div>
        ) : (
          /* STANDARD DASHBOARD TABS */
          <main className="space-y-4 sm:space-y-6">
            {/* Summary Statistics Panel (Only on main setup page) */}
            {activeTab === "setup" && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
                {/* Total games */}
                <div className="flex items-center gap-2.5 sm:gap-3 p-3 sm:p-4 bg-white/90 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm dark:shadow-none min-w-0">
                  <div className="p-2 bg-violet-500/10 text-violet-600 dark:text-violet-400 rounded-xl shrink-0">
                    <BarChart2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">Total Sesi</p>
                    <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white font-mono tabular-nums truncate">{totalMatches} Game</p>
                  </div>
                </div>

                {/* Kategori Tunggal */}
                <div className="flex items-center gap-2.5 sm:gap-3 p-3 sm:p-4 bg-white/90 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm dark:shadow-none min-w-0">
                  <div className="p-2 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 rounded-xl shrink-0">
                    <span className="text-sm leading-none block">👤</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">Tunggal (1v1)</p>
                    <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white font-mono tabular-nums truncate">{singlesCount} Sesi</p>
                  </div>
                </div>

                {/* Kategori Ganda */}
                <div className="flex items-center gap-2.5 sm:gap-3 p-3 sm:p-4 bg-white/90 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-sm dark:shadow-none min-w-0">
                  <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl shrink-0">
                    <span className="text-sm leading-none block">👥</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">Ganda (2v2)</p>
                    <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white font-mono tabular-nums truncate">{doublesCount} Sesi</p>
                  </div>
                </div>

                {/* Jadwal Terdaftar */}
                <button
                  onClick={() => setActiveTab("schedule")}
                  className="flex items-center gap-2.5 sm:gap-3 p-3 sm:p-4 bg-amber-500/5 hover:bg-amber-500/10 dark:bg-amber-500/10 dark:hover:bg-amber-500/15 rounded-2xl border border-amber-500/25 text-left transition-colors cursor-pointer min-w-0"
                >
                  <div className="p-2 bg-amber-500/15 text-amber-600 dark:text-amber-400 rounded-xl shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-[11px] text-amber-700 dark:text-amber-400 font-medium truncate">Jadwal Main</p>
                    <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white font-mono tabular-nums truncate">
                      {upcomingSchedulesCount} Agenda →
                    </p>
                  </div>
                </button>
              </div>
            )}

            {/* TAB CONTENTS */}
            <div className="animate-fadeIn">
              {activeTab === "setup" && (
                <div className="space-y-6">
                  {/* Active Setup card */}
                  <div className="bg-white/90 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-2xl backdrop-blur-sm">
                    <div className="max-w-lg mx-auto text-center mb-5 sm:mb-6 space-y-1">
                      <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">Mulai Pertandingan Baru</h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Atur preferensi permainan, klik mulai, dan gunakan layar sebagai papan skor langsung.</p>
                    </div>
                    <MatchSettings onStartMatch={handleStartMatch} />
                  </div>
                </div>
              )}

              {activeTab === "schedule" && (
                <MatchSchedule
                  schedules={schedules}
                  onAddSchedule={handleAddSchedule}
                  onUpdateSchedule={handleUpdateSchedule}
                  onDeleteSchedule={handleDeleteSchedule}
                  onResetDefaultSchedules={handleResetDefaultSchedules}
                  onStartMatchFromSchedule={handleStartMatchFromSchedule}
                />
              )}

              {activeTab === "history" && (
                <HistoryList
                  history={matchHistory}
                  onDeleteEntry={handleDeleteEntry}
                  onClearAll={handleClearAllHistory}
                />
              )}

              {activeTab === "rules" && <RulesInfo />}
            </div>
          </main>
        )}

        {/* GLOBAL APP FOOTER */}
        {!activeMatch && (
          <footer className="mt-16 pt-6 border-t border-slate-200 dark:border-slate-900 text-center text-[11px] text-slate-500 font-mono">
            <p>ScoreArena • Aplikasi Papan Skor Digital Bulu Tangkis &amp; Tenis Meja</p>
            <p className="mt-1 text-slate-400 dark:text-slate-600">Disimpan secara lokal di browser Anda • Mendukung pengumuman suara & switch tema terang/gelap</p>
          </footer>
        )}
      </div>
      <OfflineIndicator />
    </div>
  );
}

