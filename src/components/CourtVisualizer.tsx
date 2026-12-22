import React from "react";
import { GameMode, SportType } from "../types";

interface CourtVisualizerProps {
  sport?: SportType;
  mode: GameMode;
  playerNames: { teamA: string[]; teamB: string[] };
  scoreA: number;
  scoreB: number;
  servingTeam: "A" | "B";
  servingPlayerIndex: number;
  receivingPlayerIndex: number;
  servesInCurrentTurn?: number;
  badmintonRightPlayerA?: number;
  badmintonRightPlayerB?: number;
  hasSwitchedAt21?: boolean;
  courtSides: { leftTeam: "A" | "B"; rightTeam: "A" | "B" };
}

export const CourtVisualizer: React.FC<CourtVisualizerProps> = ({
  sport = SportType.TABLE_TENNIS,
  mode,
  playerNames,
  scoreA,
  scoreB,
  servingTeam,
  servingPlayerIndex,
  receivingPlayerIndex,
  servesInCurrentTurn,
  badmintonRightPlayerA = 0,
  badmintonRightPlayerB = 0,
  hasSwitchedAt21 = false,
  courtSides,
}) => {
  const isBadminton = sport === SportType.BADMINTON;
  const isDoubles = mode === GameMode.DOUBLES;

  // Identify who is on the left side of the screen and who is on the right side of the screen
  const leftTeam = courtSides.leftTeam;
  const rightTeam = courtSides.rightTeam;

  const leftTeamNames = leftTeam === "A" ? playerNames.teamA : playerNames.teamB;
  const rightTeamNames = rightTeam === "A" ? playerNames.teamA : playerNames.teamB;

  if (isBadminton) {
    const serverScore = servingTeam === "A" ? scoreA : scoreB;
    const isEvenServe = serverScore % 2 === 0;
    const leftRightBoxIdx = leftTeam === "A" ? badmintonRightPlayerA : badmintonRightPlayerB;
    const rightRightBoxIdx = rightTeam === "A" ? badmintonRightPlayerA : badmintonRightPlayerB;

    const activeServerName =
      servingTeam === "A"
        ? playerNames.teamA[servingPlayerIndex] || playerNames.teamA[0] || "Pemain A"
        : playerNames.teamB[servingPlayerIndex] || playerNames.teamB[0] || "Pemain B";
    const activeReceiverName =
      servingTeam === "A"
        ? playerNames.teamB[receivingPlayerIndex] || playerNames.teamB[0] || "Pemain B"
        : playerNames.teamA[receivingPlayerIndex] || playerNames.teamA[0] || "Pemain A";

    const renderBadmintonPlayerChip = (
      name: string,
      isActiveServer: boolean,
      isActiveReceiver: boolean
    ) => (
      <div
        className={`flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full border transition-all text-[9px] sm:text-[11px] max-w-[92%] ${
          isActiveServer
            ? "bg-amber-500/25 border-amber-400 text-amber-100 shadow-md scale-[1.03]"
            : isActiveReceiver
            ? "bg-cyan-500/20 border-cyan-400 text-cyan-100 shadow-sm"
            : "bg-slate-900/90 border-slate-700/80 text-slate-300"
        }`}
      >
        <div
          className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full text-[8px] sm:text-[9px] font-bold flex items-center justify-center shrink-0 ${
            isActiveServer
              ? "bg-amber-400 text-slate-950"
              : isActiveReceiver
              ? "bg-cyan-400 text-slate-950"
              : "bg-slate-700 text-white"
          }`}
        >
          {name.substring(0, 1).toUpperCase()}
        </div>
        <span className="font-bold truncate max-w-[58px] sm:max-w-[95px]">{name}</span>
        {isActiveServer && <span className="text-[9px] sm:text-[10px] shrink-0">🏸</span>}
      </div>
    );

    const leftTopActive = !isEvenServe; // Left side Top = Left team's LEFT court (Odd)
    const leftBottomActive = isEvenServe; // Left side Bottom = Left team's RIGHT court (Even)
    const rightTopActive = isEvenServe; // Right side Top = Right team's RIGHT court (Even)
    const rightBottomActive = !isEvenServe; // Right side Bottom = Right team's LEFT court (Odd)

    const leftTopPlayerIdx = 1 - leftRightBoxIdx;
    const leftBottomPlayerIdx = leftRightBoxIdx;
    const rightTopPlayerIdx = rightRightBoxIdx;
    const rightBottomPlayerIdx = 1 - rightRightBoxIdx;

    return (
      <div
        id="badminton-court-container"
        className="flex flex-col items-center justify-center p-3 sm:p-5 bg-white/80 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800 backdrop-blur-sm shadow-md dark:shadow-none"
      >
        <div className="text-[11px] sm:text-xs font-mono text-slate-600 dark:text-slate-400 mb-3 text-center font-bold">
          Visualisasi Lapangan Bulu Tangkis (Rally 42 Poin)
        </div>

        {/* Badminton Court */}
        <div className="relative w-full max-w-2xl aspect-[4/3] sm:aspect-[9/5] bg-emerald-700 rounded-lg border-[3px] sm:border-4 border-white shadow-xl overflow-hidden flex items-center justify-between">
          {/* Outer singles sidelines (top/bottom inner lines) */}
          <div className="absolute left-0 right-0 top-[8%] bottom-[8%] border-t border-b border-white/40 pointer-events-none"></div>
          {/* Doubles back service lines */}
          <div className="absolute top-0 bottom-0 left-[6%] right-[6%] border-l border-r border-white/40 pointer-events-none"></div>
          {/* Short service lines */}
          <div className="absolute top-0 bottom-0 left-[35%] w-px bg-white/55 pointer-events-none"></div>
          <div className="absolute top-0 bottom-0 right-[35%] w-px bg-white/55 pointer-events-none"></div>
          {/* Center line dividing Left & Right service boxes */}
          <div className="absolute top-1/2 left-0 right-[65%] h-px bg-white/60 pointer-events-none"></div>
          <div className="absolute top-1/2 left-[65%] right-0 h-px bg-white/60 pointer-events-none"></div>

          {/* Diagonal Serve Direction Line */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
          >
            <defs>
              <marker
                id="badminton-serve-arrow"
                markerWidth="5"
                markerHeight="5"
                refX="4"
                refY="2.5"
                orient="auto"
              >
                <polygon points="0 0, 5 2.5, 0 5" fill="#fbbf24" />
              </marker>
            </defs>
            {servingTeam === leftTeam ? (
              <line
                x1="25"
                y1={isEvenServe ? "75" : "25"}
                x2="75"
                y2={isEvenServe ? "25" : "75"}
                stroke="#fbbf24"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                strokeOpacity="0.85"
                markerEnd="url(#badminton-serve-arrow)"
              />
            ) : (
              <line
                x1="75"
                y1={isEvenServe ? "25" : "75"}
                x2="25"
                y2={isEvenServe ? "75" : "25"}
                stroke="#fbbf24"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                strokeOpacity="0.85"
                markerEnd="url(#badminton-serve-arrow)"
              />
            )}
          </svg>

          {/* Net */}
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-2 bg-slate-800/90 border-l border-r border-white/70 z-10 flex flex-col justify-between py-1">
            <div className="w-3 h-1 -ml-0.5 bg-slate-400 rounded-sm"></div>
            <div className="w-3 h-1 -ml-0.5 bg-slate-400 rounded-sm"></div>
          </div>

          {/* LEFT COURT SIDE */}
          <div className="relative flex-1 h-full flex flex-col z-20">
            {/* TOP HALF (Left Team's Left/Odd Court) */}
            <div
              className={`flex-1 w-full flex items-center justify-center p-1.5 relative transition-colors duration-300 ${
                leftTopActive
                  ? servingTeam === leftTeam
                    ? "bg-amber-400/20"
                    : "bg-cyan-400/15"
                  : ""
              }`}
            >
              {leftTopActive ? (
                <span
                  className={`absolute top-1 left-1.5 sm:left-2 font-black text-[6.5px] sm:text-[7.5px] px-1 rounded shadow uppercase max-w-[calc(100%-16px)] truncate ${
                    servingTeam === leftTeam ? "bg-amber-400 text-slate-950" : "bg-cyan-400 text-slate-950"
                  }`}
                >
                  {servingTeam === leftTeam ? "SERVIS KIRI" : "TERIMA KIRI"}
                  <span className="hidden sm:inline">{servingTeam === leftTeam ? " (GANJIL)" : " (WAJIB)"}</span>
                </span>
              ) : (
                isDoubles &&
                servingTeam !== leftTeam && (
                  <span className="absolute top-1 left-1.5 sm:left-2 bg-slate-900/80 text-slate-300 font-bold text-[6px] sm:text-[7px] px-1 rounded uppercase max-w-[calc(100%-16px)] truncate">
                    PASANGAN<span className="hidden sm:inline"> (TIDAK TERIMA)</span>
                  </span>
                )
              )}
              {isDoubles
                ? renderBadmintonPlayerChip(
                    leftTeamNames[leftTopPlayerIdx] || `Pemain ${leftTopPlayerIdx + 1}`,
                    servingTeam === leftTeam && leftTopPlayerIdx === servingPlayerIndex,
                    servingTeam !== leftTeam && leftTopPlayerIdx === receivingPlayerIndex
                  )
                : leftTopActive &&
                  renderBadmintonPlayerChip(
                    leftTeamNames[0] || "Pemain",
                    servingTeam === leftTeam,
                    servingTeam !== leftTeam
                  )}
            </div>

            {/* BOTTOM HALF (Left Team's Right/Even Court) */}
            <div
              className={`flex-1 w-full flex items-center justify-center p-1.5 relative transition-colors duration-300 ${
                leftBottomActive
                  ? servingTeam === leftTeam
                    ? "bg-amber-400/20"
                    : "bg-cyan-400/15"
                  : ""
              }`}
            >
              {leftBottomActive ? (
                <span
                  className={`absolute bottom-1 left-1.5 sm:left-2 font-black text-[6.5px] sm:text-[7.5px] px-1 rounded shadow uppercase max-w-[calc(100%-16px)] truncate ${
                    servingTeam === leftTeam ? "bg-amber-400 text-slate-950" : "bg-cyan-400 text-slate-950"
                  }`}
                >
                  {servingTeam === leftTeam ? "SERVIS KANAN" : "TERIMA KANAN"}
                  <span className="hidden sm:inline">{servingTeam === leftTeam ? " (GENAP)" : " (WAJIB)"}</span>
                </span>
              ) : (
                isDoubles &&
                servingTeam !== leftTeam && (
                  <span className="absolute bottom-1 left-1.5 sm:left-2 bg-slate-900/80 text-slate-300 font-bold text-[6px] sm:text-[7px] px-1 rounded uppercase max-w-[calc(100%-16px)] truncate">
                    PASANGAN<span className="hidden sm:inline"> (TIDAK TERIMA)</span>
                  </span>
                )
              )}
              {isDoubles
                ? renderBadmintonPlayerChip(
                    leftTeamNames[leftBottomPlayerIdx] || `Pemain ${leftBottomPlayerIdx + 1}`,
                    servingTeam === leftTeam && leftBottomPlayerIdx === servingPlayerIndex,
                    servingTeam !== leftTeam && leftBottomPlayerIdx === receivingPlayerIndex
                  )
                : leftBottomActive &&
                  renderBadmintonPlayerChip(
                    leftTeamNames[0] || "Pemain",
                    servingTeam === leftTeam,
                    servingTeam !== leftTeam
                  )}
            </div>
          </div>

          {/* RIGHT COURT SIDE */}
          <div className="relative flex-1 h-full flex flex-col z-20">
            {/* TOP HALF (Right Team's Right/Even Court) */}
            <div
              className={`flex-1 w-full flex items-center justify-center p-1.5 relative transition-colors duration-300 ${
                rightTopActive
                  ? servingTeam === rightTeam
                    ? "bg-amber-400/20"
                    : "bg-cyan-400/15"
                  : ""
              }`}
            >
              {rightTopActive ? (
                <span
                  className={`absolute top-1 right-1.5 sm:right-2 font-black text-[6.5px] sm:text-[7.5px] px-1 rounded shadow uppercase max-w-[calc(100%-16px)] truncate ${
                    servingTeam === rightTeam ? "bg-amber-400 text-slate-950" : "bg-cyan-400 text-slate-950"
                  }`}
                >
                  {servingTeam === rightTeam ? "SERVIS KANAN" : "TERIMA KANAN"}
                  <span className="hidden sm:inline">{servingTeam === rightTeam ? " (GENAP)" : " (WAJIB)"}</span>
                </span>
              ) : (
                isDoubles &&
                servingTeam !== rightTeam && (
                  <span className="absolute top-1 right-1.5 sm:right-2 bg-slate-900/80 text-slate-300 font-bold text-[6px] sm:text-[7px] px-1 rounded uppercase max-w-[calc(100%-16px)] truncate">
                    PASANGAN<span className="hidden sm:inline"> (TIDAK TERIMA)</span>
                  </span>
                )
              )}
              {isDoubles
                ? renderBadmintonPlayerChip(
                    rightTeamNames[rightTopPlayerIdx] || `Pemain ${rightTopPlayerIdx + 1}`,
                    servingTeam === rightTeam && rightTopPlayerIdx === servingPlayerIndex,
                    servingTeam !== rightTeam && rightTopPlayerIdx === receivingPlayerIndex
                  )
                : rightTopActive &&
                  renderBadmintonPlayerChip(
                    rightTeamNames[0] || "Pemain",
                    servingTeam === rightTeam,
                    servingTeam !== rightTeam
                  )}
            </div>

            {/* BOTTOM HALF (Right Team's Left/Odd Court) */}
            <div
              className={`flex-1 w-full flex items-center justify-center p-1.5 relative transition-colors duration-300 ${
                rightBottomActive
                  ? servingTeam === rightTeam
                    ? "bg-amber-400/20"
                    : "bg-cyan-400/15"
                  : ""
              }`}
            >
              {rightBottomActive ? (
                <span
                  className={`absolute bottom-1 right-1.5 sm:right-2 font-black text-[6.5px] sm:text-[7.5px] px-1 rounded shadow uppercase max-w-[calc(100%-16px)] truncate ${
                    servingTeam === rightTeam ? "bg-amber-400 text-slate-950" : "bg-cyan-400 text-slate-950"
                  }`}
                >
                  {servingTeam === rightTeam ? "SERVIS KIRI" : "TERIMA KIRI"}
                  <span className="hidden sm:inline">{servingTeam === rightTeam ? " (GANJIL)" : " (WAJIB)"}</span>
                </span>
              ) : (
                isDoubles &&
                servingTeam !== rightTeam && (
                  <span className="absolute bottom-1 right-1.5 sm:right-2 bg-slate-900/80 text-slate-300 font-bold text-[6px] sm:text-[7px] px-1 rounded uppercase max-w-[calc(100%-16px)] truncate">
                    PASANGAN<span className="hidden sm:inline"> (TIDAK TERIMA)</span>
                  </span>
                )
              )}
              {isDoubles
                ? renderBadmintonPlayerChip(
                    rightTeamNames[rightBottomPlayerIdx] || `Pemain ${rightBottomPlayerIdx + 1}`,
                    servingTeam === rightTeam && rightBottomPlayerIdx === servingPlayerIndex,
                    servingTeam !== rightTeam && rightBottomPlayerIdx === receivingPlayerIndex
                  )
                : rightBottomActive &&
                  renderBadmintonPlayerChip(
                    rightTeamNames[0] || "Pemain",
                    servingTeam === rightTeam,
                    servingTeam !== rightTeam
                  )}
            </div>
          </div>
        </div>

        {/* Badminton Court Status Bar */}
        <div className="mt-3 w-full max-w-2xl bg-slate-950/85 rounded-xl p-2.5 sm:p-3 border border-slate-800 flex flex-col gap-1.5 text-center">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-[11px] sm:text-xs font-mono px-1 sm:px-2">
            <div className="flex items-center justify-center sm:justify-start gap-1.5 text-amber-400 font-bold">
              <span className="text-sm shrink-0">🏸</span>
              <span>
                SERVIS: {activeServerName} ({isEvenServe ? "Kanan / Genap" : "Kiri / Ganjil"})
              </span>
            </div>
            <div className="text-[11px] text-cyan-300 font-mono font-bold">
              PENERIMA (DIAGONAL): <strong className="text-white">{activeReceiverName}</strong>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 font-mono border-t border-slate-800/80 pt-1">
            {isDoubles
              ? "Tim servis menang: server tetap & bertukar kotak • Pindah bola: tidak tukar kotak • Hanya penerima diagonal yang boleh menerima"
              : "Skor genap: servis dari kotak kanan • Skor ganjil: servis dari kotak kiri • Maksimal 42 poin tanpa deuce"}
          </p>
          {hasSwitchedAt21 && (
            <p className="text-[10px] text-emerald-300 bg-emerald-500/10 py-1 px-2 rounded-lg border border-emerald-500/20 font-mono mt-0.5">
              🔄 <strong>Poin 21 Tercapai:</strong> Pemain telah berpindah tempat (sisi lapangan bertukar).
            </p>
          )}
        </div>
      </div>
    );
  }

  // TABLE TENNIS VISUALIZATION
  // Table Tennis rules: Serves alternate every 2 points.
  // If score is deuce (10-10) or more (total points >= 20), serves alternate every 1 point.
  const isDeuceMode = scoreA >= 10 && scoreB >= 10;
  const serveInterval = isDeuceMode ? 1 : 2;
  const servesCompletedInCurrentPeriod =
    servesInCurrentTurn !== undefined
      ? servesInCurrentTurn % serveInterval
      : (scoreA + scoreB) % serveInterval;
  const servesRemaining = serveInterval - servesCompletedInCurrentPeriod;

  return (
    <div id="table-tennis-court-container" className="flex flex-col items-center justify-center p-3 sm:p-5 bg-white/80 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800 backdrop-blur-sm shadow-md dark:shadow-none">
      <div className="text-[11px] sm:text-xs font-mono text-slate-600 dark:text-slate-400 mb-3 text-center font-bold">
        Visualisasi Meja Pingpong (Tenis Meja)
      </div>

      {/* Table Tennis Table */}
      <div className="relative w-full max-w-2xl aspect-[4/3] sm:aspect-[9/5] bg-emerald-800 rounded-lg border-[3px] sm:border-4 border-white shadow-xl overflow-hidden flex items-center justify-between">
        {/* Center line (White dashed/solid line dividing the two serving halves) */}
        <div className="absolute top-0 bottom-0 left-0 right-0 border-t border-b border-dashed border-white/50 h-0 m-auto"></div>
        
        {/* Net (Vertical dividing line in the middle) */}
        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-2 bg-slate-700/80 border-l border-r border-white/60 z-10 flex flex-col justify-between py-1">
          <div className="w-3 h-1 -ml-0.5 bg-slate-500 rounded-sm"></div>
          <div className="w-3 h-1 -ml-0.5 bg-slate-500 rounded-sm"></div>
        </div>

        {/* LEFT COURT SIDE */}
        {isDoubles ? (
          <div className="relative flex-1 h-full flex flex-col z-20">
            {/* SISI KIRI - TOP HALF (Left Court for left team) */}
            <div className="flex-1 w-full flex items-center justify-center p-1 sm:p-1.5 relative border-b border-dashed border-white/20">
              {(() => {
                const partnerIdx = servingTeam === leftTeam ? (1 - servingPlayerIndex) : (1 - receivingPlayerIndex);
                const partnerName = leftTeamNames[partnerIdx] || `Pemain ${partnerIdx + 1}`;
                return (
                  <div className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 rounded-full border bg-slate-900/95 border-slate-800 text-slate-300 text-[9px] sm:text-[10px] max-w-[92%]">
                    <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-slate-700 text-white text-[8px] sm:text-[9px] font-bold flex items-center justify-center shrink-0">
                      {partnerName.substring(0, 1).toUpperCase()}
                    </div>
                    <div className="font-medium truncate max-w-[56px] sm:max-w-[90px]">{partnerName}</div>
                  </div>
                );
              })()}
            </div>

            {/* SISI KIRI - BOTTOM HALF (Right Court for left team - Service / Receive box) */}
            <div className={`flex-1 w-full flex items-center justify-center p-1 sm:p-1.5 relative transition-colors duration-300 ${
              servingTeam === leftTeam
                ? "bg-amber-400/15"
                : "bg-cyan-500/10"
            }`}>
              {servingTeam === leftTeam ? (
                <span className="absolute bottom-1 left-1.5 sm:left-2 bg-amber-400 text-slate-950 font-black text-[6.5px] sm:text-[7.5px] px-1 rounded shadow uppercase max-w-[calc(100%-16px)] truncate">
                  SERVIS<span className="hidden sm:inline"> KANAN</span>
                </span>
              ) : (
                <span className="absolute bottom-1 left-1.5 sm:left-2 bg-cyan-400 text-slate-950 font-black text-[6.5px] sm:text-[7.5px] px-1 rounded shadow uppercase max-w-[calc(100%-16px)] truncate">
                  TERIMA<span className="hidden sm:inline"> KANAN</span>
                </span>
              )}

              {(() => {
                const activeIdx = servingTeam === leftTeam ? servingPlayerIndex : receivingPlayerIndex;
                const activeName = leftTeamNames[activeIdx] || `Pemain ${activeIdx + 1}`;
                const isActiveServer = servingTeam === leftTeam;
                return (
                  <div className={`flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full border transition-all max-w-[92%] ${
                    isActiveServer
                      ? "bg-amber-500/25 border-amber-400 text-amber-100 shadow-md scale-[1.03]"
                      : "bg-cyan-500/20 border-cyan-400 text-cyan-100"
                  } text-[9px] sm:text-[11px]`}>
                    <div className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full text-[8px] sm:text-[9px] font-bold flex items-center justify-center shrink-0 ${
                      isActiveServer ? "bg-amber-400 text-slate-950" : "bg-cyan-400 text-slate-950"
                    }`}>
                      {activeName.substring(0, 1).toUpperCase()}
                    </div>
                    <div className="font-bold truncate max-w-[58px] sm:max-w-[95px]">{activeName}</div>
                    {isActiveServer && <span className="text-[9px] sm:text-[10px] shrink-0">🏓</span>}
                  </div>
                );
              })()}
            </div>
          </div>
        ) : (
          /* SINGLES LEFT SIDE */
          <div className="relative flex-1 h-full flex items-center justify-center p-1.5 sm:p-2 z-20">
            {(() => {
              const isServing = servingTeam === leftTeam;
              const name = leftTeamNames[0] || "Pemain";
              return (
                <div className={`flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border backdrop-blur-sm transition-all max-w-[92%] ${
                  isServing
                    ? "bg-amber-500/25 border-amber-400 text-amber-100 shadow-lg scale-[1.03]"
                    : "bg-slate-900/80 border-slate-700 text-slate-200"
                } text-[10px] sm:text-xs`}>
                  <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full text-[9px] sm:text-[10px] font-bold flex items-center justify-center shrink-0 ${
                    isServing ? "bg-amber-400 text-slate-950" : "bg-slate-700 text-white"
                  }`}>
                    {name.substring(0, 1).toUpperCase()}
                  </div>
                  <span className="font-bold truncate max-w-[72px] sm:max-w-[120px]">{name}</span>
                  {isServing && <span className="text-[10px] sm:text-xs shrink-0">🏓</span>}
                </div>
              );
            })()}
          </div>
        )}

        {/* RIGHT COURT SIDE */}
        {isDoubles ? (
          <div className="relative flex-1 h-full flex flex-col z-20">
            {/* SISI KANAN - TOP HALF (Right Court for right team - diagonal to bottom left!) */}
            <div className={`flex-1 w-full flex items-center justify-center p-1 sm:p-1.5 relative transition-colors duration-300 border-b border-dashed border-white/20 ${
              servingTeam === rightTeam
                ? "bg-amber-400/15"
                : "bg-cyan-500/10"
            }`}>
              {servingTeam === rightTeam ? (
                <span className="absolute top-1 right-1.5 sm:right-2 bg-amber-400 text-slate-950 font-black text-[6.5px] sm:text-[7.5px] px-1 rounded shadow uppercase max-w-[calc(100%-16px)] truncate">
                  SERVIS<span className="hidden sm:inline"> KANAN</span>
                </span>
              ) : (
                <span className="absolute top-1 right-1.5 sm:right-2 bg-cyan-400 text-slate-950 font-black text-[6.5px] sm:text-[7.5px] px-1 rounded shadow uppercase max-w-[calc(100%-16px)] truncate">
                  TERIMA<span className="hidden sm:inline"> KANAN</span>
                </span>
              )}

              {(() => {
                const activeIdx = servingTeam === rightTeam ? servingPlayerIndex : receivingPlayerIndex;
                const activeName = rightTeamNames[activeIdx] || `Pemain ${activeIdx + 1}`;
                const isActiveServer = servingTeam === rightTeam;
                return (
                  <div className={`flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full border transition-all max-w-[92%] ${
                    isActiveServer
                      ? "bg-amber-500/25 border-amber-400 text-amber-100 shadow-md scale-[1.03]"
                      : "bg-cyan-500/20 border-cyan-400 text-cyan-100"
                  } text-[9px] sm:text-[11px]`}>
                    <div className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full text-[8px] sm:text-[9px] font-bold flex items-center justify-center shrink-0 ${
                      isActiveServer ? "bg-amber-400 text-slate-950" : "bg-cyan-400 text-slate-950"
                    }`}>
                      {activeName.substring(0, 1).toUpperCase()}
                    </div>
                    <div className="font-bold truncate max-w-[58px] sm:max-w-[95px]">{activeName}</div>
                    {isActiveServer && <span className="text-[9px] sm:text-[10px] shrink-0">🏓</span>}
                  </div>
                );
              })()}
            </div>

            {/* SISI KANAN - BOTTOM HALF (Left Court for right team) */}
            <div className="flex-1 w-full flex items-center justify-center p-1 sm:p-1.5 relative">
              {(() => {
                const partnerIdx = servingTeam === rightTeam ? (1 - servingPlayerIndex) : (1 - receivingPlayerIndex);
                const partnerName = rightTeamNames[partnerIdx] || `Pemain ${partnerIdx + 1}`;
                return (
                  <div className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 rounded-full border bg-slate-900/95 border-slate-800 text-slate-300 text-[9px] sm:text-[10px] max-w-[92%]">
                    <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-slate-700 text-white text-[8px] sm:text-[9px] font-bold flex items-center justify-center shrink-0">
                      {partnerName.substring(0, 1).toUpperCase()}
                    </div>
                    <div className="font-medium truncate max-w-[56px] sm:max-w-[90px]">{partnerName}</div>
                  </div>
                );
              })()}
            </div>
          </div>
        ) : (
          /* SINGLES RIGHT SIDE */
          <div className="relative flex-1 h-full flex items-center justify-center p-1.5 sm:p-2 z-20">
            {(() => {
              const isServing = servingTeam === rightTeam;
              const name = rightTeamNames[0] || "Pemain";
              return (
                <div className={`flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border backdrop-blur-sm transition-all max-w-[92%] ${
                  isServing
                    ? "bg-amber-500/25 border-amber-400 text-amber-100 shadow-lg scale-[1.03]"
                    : "bg-slate-900/80 border-slate-700 text-slate-200"
                } text-[10px] sm:text-xs`}>
                  <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full text-[9px] sm:text-[10px] font-bold flex items-center justify-center shrink-0 ${
                    isServing ? "bg-amber-400 text-slate-950" : "bg-slate-700 text-white"
                  }`}>
                    {name.substring(0, 1).toUpperCase()}
                  </div>
                  <span className="font-bold truncate max-w-[72px] sm:max-w-[120px]">{name}</span>
                  {isServing && <span className="text-[10px] sm:text-xs shrink-0">🏓</span>}
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Match Table Status Info & Service Rotation Tracker */}
      <div className="mt-3 w-full max-w-2xl bg-slate-950/85 rounded-xl p-2.5 sm:p-3 border border-slate-800 flex flex-col gap-1.5 text-center">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-[11px] sm:text-xs font-mono px-1 sm:px-2">
          <div className="flex items-center gap-1.5 text-amber-400 font-bold">
            <span className="text-sm">🏓</span>
            <span>
              {isDoubles
                ? `SERVIS: ${
                    servingTeam === "A"
                      ? playerNames.teamA[servingPlayerIndex] || playerNames.teamA[0] || "TIM A"
                      : playerNames.teamB[servingPlayerIndex] || playerNames.teamB[0] || "TIM B"
                  }`
                : `GILIRAN SERVIS: ${
                    servingTeam === "A" ? playerNames.teamAName || "TIM A" : playerNames.teamBName || "TIM B"
                  }`}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            {isDeuceMode ? (
              <span className="text-red-400 font-bold animate-pulse">MODE DEUCE (1x SERVIS)</span>
            ) : (
              <span>Sisa servis giliran ini: <strong className="text-white font-bold">{servesRemaining}x</strong></span>
            )}
          </div>
        </div>

        <p className="text-[10px] text-slate-400 font-mono border-t border-slate-800/80 pt-1">
          {isDeuceMode
            ? "Skor ≥ 10-10: Servis bergantian setiap 1 poin"
            : `Servis bergantian setiap 2 poin (Siklus saat ini: ${scoreA + scoreB} poin dimainkan)`}
        </p>
        {isDoubles && (
          <p className="text-[10px] text-slate-400 leading-relaxed font-mono mt-0.5 border-t border-slate-800/40 pt-1">
            💡 <span className="text-amber-300">Penerima:</span>{" "}
            <strong className="text-cyan-300">
              {servingTeam === "A"
                ? playerNames.teamB[receivingPlayerIndex] || playerNames.teamB[0] || "Pemain B"
                : playerNames.teamA[receivingPlayerIndex] || playerNames.teamA[0] || "Pemain A"}
            </strong>{" "}
            • Servis dimulai dari SISI KANAN menyilang diagonal ke SISI KANAN penerima.
          </p>
        )}
        {(scoreA === 5 || scoreB === 5) && (
          <p className="text-[10px] text-amber-300 bg-amber-500/10 py-1 px-2 rounded-lg border border-amber-500/20 font-mono mt-0.5">
            🔄 <strong>Aturan ITTF</strong>: Pada game penentu, pemain berpindah sisi meja segera setelah salah satu pihak mencapai 5 poin.
          </p>
        )}
      </div>
    </div>
  );
};
