import React from "react";
import { MatchHistoryEntry, SportType, GameMode } from "../types";
import { Calendar, Trash2, Clock, Trophy, Award, Trash } from "lucide-react";

interface HistoryListProps {
  history: MatchHistoryEntry[];
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({
  history,
  onDeleteEntry,
  onClearAll,
}) => {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return dateStr;
    }
  };

  if (history.length === 0) {
    return (
      <div id="history-empty-state" className="flex flex-col items-center justify-center p-12 text-center bg-white/80 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800 backdrop-blur-sm shadow-lg dark:shadow-none">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-950 flex items-center justify-center text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-800 mb-4">
          <Calendar className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Belum Ada Riwayat</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-4">
          Semua hasil pertandingan yang Anda selesaikan akan otomatis tercatat dan disimpan di sini secara lokal.
        </p>
      </div>
    );
  }

  return (
    <div id="history-list-container" className="space-y-4 sm:space-y-6">
      {/* Header and Clear All Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">Riwayat Pertandingan</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Total {history.length} pertandingan tercatat secara lokal</p>
        </div>
        <button
          onClick={() => {
            if (window.confirm("Apakah Anda yakin ingin menghapus semua riwayat pertandingan? Tindakan ini tidak dapat dibatalkan.")) {
              onClearAll();
            }
          }}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[36px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20 transition-all cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <Trash className="w-4 h-4" />
          Hapus Semua
        </button>
      </div>

      {/* History Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {history.map((match) => {
          const isSingles = match.mode === GameMode.SINGLES;
          const winnerTeam = match.winner === "A" ? "Team A" : "Team B";

          const teamANames = match.playerNames.teamA.join(" & ");
          const teamBNames = match.playerNames.teamB.join(" & ");
          const winnerNames = match.winner === "A" ? teamANames : teamBNames;

          return (
            <div
              key={match.id}
              className="relative bg-white/90 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800/80 p-4 sm:p-5 hover:border-slate-300 dark:hover:border-slate-700/80 transition-all shadow-md dark:shadow-lg flex flex-col justify-between min-w-0"
            >
              {/* Card Header Info */}
              <div className="flex items-center justify-between gap-2 mb-3.5 pr-4">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 min-w-0">
                  <span className="font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {match.sport === SportType.BADMINTON ? "🏸 Bulu Tangkis" : "🏓 Tenis Meja"}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {isSingles ? "Tunggal" : "Ganda"}
                  </span>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm("Hapus pertandingan ini dari riwayat?")) {
                      onDeleteEntry(match.id);
                    }
                  }}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-950/40 hover:bg-red-100 dark:hover:bg-red-500/10 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 border border-transparent hover:border-red-200 dark:hover:border-red-500/20 transition-all cursor-pointer shrink-0"
                  title="Hapus pertandingan"
                  aria-label="Hapus pertandingan"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Matchup & Score */}
              <div className="space-y-2.5 mb-4">
                {/* Team A Info */}
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${match.winner === "A" ? "bg-amber-500" : "bg-slate-300 dark:bg-slate-700"}`}></div>
                    <span className={`text-xs sm:text-sm font-bold truncate ${match.winner === "A" ? "text-amber-800 dark:text-amber-200" : "text-slate-700 dark:text-slate-300"}`}>
                      {teamANames}
                    </span>
                  </div>
                  <span className={`text-[11px] font-mono font-bold shrink-0 ${match.winner === "A" ? "text-amber-700 dark:text-amber-400" : "text-slate-400 dark:text-slate-500"}`}>
                    {match.winner === "A" ? "MENANG · A" : "TIM A"}
                  </span>
                </div>

                {/* Team B Info */}
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${match.winner === "B" ? "bg-amber-500" : "bg-slate-300 dark:bg-slate-700"}`}></div>
                    <span className={`text-xs sm:text-sm font-bold truncate ${match.winner === "B" ? "text-amber-800 dark:text-amber-200" : "text-slate-700 dark:text-slate-300"}`}>
                      {teamBNames}
                    </span>
                  </div>
                  <span className={`text-[11px] font-mono font-bold shrink-0 ${match.winner === "B" ? "text-amber-700 dark:text-amber-400" : "text-slate-400 dark:text-slate-500"}`}>
                    {match.winner === "B" ? "MENANG · B" : "TIM B"}
                  </span>
                </div>

                {/* Score Summary Blocks */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-950/80 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800/80 justify-center">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 font-mono mr-1">Set:</span>
                  {match.sets.map((set, idx) => (
                    <div
                      key={`set-result-${idx}`}
                      className={`px-2 py-0.5 rounded-md text-xs font-mono tabular-nums font-bold border ${
                        set.winner === "A"
                          ? "bg-amber-100/70 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/25 text-amber-800 dark:text-amber-300"
                          : "bg-slate-200/60 dark:bg-slate-800/60 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {set.scoreA}-{set.scoreB}
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Footer (Duration / Date) */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                  <span>{formatDuration(match.durationSeconds)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                  <span>{formatDate(match.date)}</span>
                </div>
              </div>

              {/* Absolute winner crown floating badge */}
              <div className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 rounded-full p-1.5 shadow-md border-2 border-white dark:border-slate-950 flex items-center justify-center">
                <Trophy className="w-3 h-3" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
