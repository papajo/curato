import React, { useState } from "react";
import { Playlist } from "../types";
import { ShieldAlert, RefreshCw, Key, CheckCircle, Smartphone, Flame, ArrowUpRight, Signal, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PlaylistsDashboardProps {
  playlists: Playlist[];
  refreshData: () => void;
  primaryColor: string;
}

export default function PlaylistsDashboard({
  playlists,
  refreshData,
  primaryColor,
}: PlaylistsDashboardProps) {
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(playlists[0] || null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [spotifyConnected, setSpotifyConnected] = useState(false);
  const [connectingSpotify, setConnectingSpotify] = useState(false);
  const [feedback, setFeedback] = useState<any>(null);

  // Dynamic Spotify login simulation (F-1.1 Scope)
  const connectSpotify = () => {
    setConnectingSpotify(true);
    setTimeout(() => {
      setSpotifyConnected(true);
      setConnectingSpotify(false);
    }, 1500);
  };

  const disconnectSpotify = () => {
    setSpotifyConnected(false);
    setFeedback(null);
  };

  // Run AI Anomaly analysis (F-7.1)
  const runAiAudit = async (playlist: Playlist) => {
    setIsAiLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/ai/analyze-bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playlistName: playlist.name,
          followers: playlist.followers,
          skipRate: playlist.engagementStats.skipRate,
          saveRate: playlist.engagementStats.saveRate,
          streamRatio: playlist.engagementStats.streamRatio,
        })
      });

      if (res.ok) {
        const data = await res.json();
        setFeedback(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top action layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Playlists left sidebar list */}
        <div className="md:col-span-1 space-y-4">
          <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Your Wave Nodes</h3>
              <button 
                onClick={refreshData}
                tag="refresh-btn"
                className="p-1 text-slate-400 hover:text-white transition-colors"
                title="Refresh stats"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {playlists.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedPlaylist(p);
                    setFeedback(null);
                  }}
                  className={`w-full p-3 rounded-xl text-left border flex items-center gap-3 transition-all ${
                    selectedPlaylist?.id === p.id
                      ? "bg-gradient-to-r from-pink-500/10 to-purple-500/15 border-pink-500/40 text-white shadow-md shadow-pink-500/5"
                      : "bg-slate-950/40 hover:bg-slate-900/50 border-slate-800/80 text-slate-300"
                  }`}
                >
                  <img
                    src={p.coverUrl}
                    alt={p.name}
                    className="w-10 h-10 rounded-lg object-cover bg-slate-800 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black truncate">{p.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                      👣 {p.followers.toLocaleString()} • skip: {p.engagementStats.skipRate}%
                    </p>
                  </div>
                  {p.botScore > 20 && (
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse border border-slate-950 shrink-0" title="High Bot Risk Anomaly" />
                  )}
                </button>
              ))}
            </div>

            {/* Spotify integration banner */}
            <div className="mt-5 p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-3 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl" />
              <div className="flex items-center gap-2">
                <span className="text-lg">⚡</span>
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Spotify OAuth Node</h4>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Connect your professional Spotify Curator workspace to sync real-time listener telemetry safely.
              </p>

              {spotifyConnected ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>Scope: playlist-modify-public connected</span>
                  </div>
                  <button
                    onClick={disconnectSpotify}
                    className="w-full py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-bold transition-all border border-rose-500/20"
                  >
                    Disconnect Node
                  </button>
                </div>
              ) : (
                <button
                  onClick={connectSpotify}
                  disabled={connectingSpotify}
                  className="w-full py-2 rounded-lg bg-[#1DB954] hover:bg-[#1ed760] text-black font-black flex items-center justify-center gap-2 transition-all text-xs"
                >
                  {connectingSpotify ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Authenticating flow...
                    </>
                  ) : (
                    <>
                      <Key className="w-3.5 h-3.5" />
                      Sign In with Spotify OAuth
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Selected Playlist Active Stats View */}
        <div className="md:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {selectedPlaylist && (
              <motion.div
                key={selectedPlaylist.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="bg-slate-900/60 rounded-3xl border border-slate-800 p-6 space-y-6 backdrop-blur-md relative overflow-hidden"
              >
                {/* Visual Glow Header background */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/5 rounded-full blur-3xl pointer-events-none" />

                {/* Main banner block */}
                <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                  <img
                    src={selectedPlaylist.coverUrl}
                    alt={selectedPlaylist.name}
                    className="w-24 h-24 rounded-2xl object-cover border border-slate-800 select-none shadow-xl shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap gap-2 items-center">
                      {selectedPlaylist.genres.map((g) => (
                        <span key={g} className="px-2.5 py-0.5 text-[10px] font-bold font-mono rounded bg-pink-500/10 text-pink-400 border border-pink-500/20">
                          {g}
                        </span>
                      ))}
                      <span className="ml-auto text-[10px] text-slate-400 font-mono flex items-center gap-1">
                        <Signal className="w-3 h-3 text-emerald-400" /> Auto-sync enabled
                      </span>
                    </div>

                    <h3 className="text-2xl font-black text-white leading-tight truncate">
                      {selectedPlaylist.name}
                    </h3>

                    <p className="text-xs text-slate-300 leading-relaxed text-slate-400">
                      {selectedPlaylist.description}
                    </p>
                  </div>
                </div>

                {/* Engagement telemetry metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800/80">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Real Followers</span>
                    <p className="text-lg font-black text-white font-mono">{selectedPlaylist.followers.toLocaleString()}</p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Monthly listeners</span>
                    <p className="text-lg font-black text-rose-400 font-mono">{selectedPlaylist.engagementStats.monthlyListeners.toLocaleString()}</p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Skip-Rate ratio</span>
                    <p className={`text-lg font-black font-mono ${selectedPlaylist.engagementStats.skipRate > 35 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {selectedPlaylist.engagementStats.skipRate}%
                    </p>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Saves-to-Streams</span>
                    <p className={`text-lg font-black font-mono ${selectedPlaylist.engagementStats.saveRate < 8 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {selectedPlaylist.engagementStats.saveRate}%
                    </p>
                  </div>
                </div>

                {/* AI-driven bot anomaly action block (F-7.1) */}
                <div className="bg-slate-950/80 rounded-2xl border border-slate-800 p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-pink-500" /> Stream-Fraud Remediation Index
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Tracks simulated IP pools, retention ratios, and skip mechanics to keep your catalog clean.
                      </p>
                    </div>

                    <button
                      onClick={() => runAiAudit(selectedPlaylist)}
                      disabled={isAiLoading}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-lg bg-gradient-to-r from-pink-500 to-purple-600 hover:brightness-110 flex items-center gap-1.5 transition-all shrink-0 self-start sm:self-auto disabled:opacity-50"
                    >
                      {isAiLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          AI Bot Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          Audit engagement with Gemini AI
                        </>
                      )}
                    </button>
                  </div>

                  {feedback ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 pt-4 border-t border-slate-900 space-y-4 text-xs"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                          <p className="text-slate-400 text-[10px] uppercase font-mono">Threat rating verdict</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                            <span className="font-extrabold text-white text-sm">{feedback.verdict}</span>
                          </div>
                        </div>

                        <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                          <p className="text-slate-400 text-[10px] uppercase font-mono">Fraud likelihood Index</p>
                          <div className="flex items-center gap-2 mt-1 font-mono">
                            <span className="text-sm font-black text-pink-400">{feedback.threatIndex}%</span>
                            <div className="w-full bg-slate-800 h-2 rounded mt-0.5">
                              <div className="bg-gradient-to-r from-emerald-400 to-rose-500 h-full rounded" style={{ width: `${feedback.threatIndex}%` }} />
                            </div>
                          </div>
                        </div>

                        <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                          <p className="text-slate-400 text-[10px] uppercase font-mono">Compliance Audit</p>
                          <p className="font-semibold text-slate-300 mt-1 truncate">{feedback.playlistName}</p>
                        </div>
                      </div>

                      {/* AI descriptive bullet critique */}
                      <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800/80 space-y-2">
                        <p className="font-bold text-slate-200 uppercase tracking-wider text-[10px]">Statistical critique Summary:</p>
                        <p className="text-slate-300 text-xs italic leading-relaxed">
                          "{feedback.anomalySummary}"
                        </p>
                      </div>

                      {/* Behavior stats breakdowns */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[11px] text-slate-300">
                        <div className="p-2.5 bg-slate-900/55 rounded-lg border border-slate-800/50">
                          <span className="text-slate-400 block mb-0.5">Skip rate analysis</span>
                          {feedback.behaviorAnalysis.skipRateVerdict}
                        </div>
                        <div className="p-2.5 bg-slate-900/55 rounded-lg border border-slate-800/50">
                          <span className="text-slate-400 block mb-0.5">Save-rate critique</span>
                          {feedback.behaviorAnalysis.saveRateVerdict}
                        </div>
                      </div>

                      {/* Bulleted steps to remediate */}
                      <div className="p-4 bg-rose-950/20 border border-slate-800 rounded-xl space-y-2">
                        <p className="font-extrabold text-white flex items-center gap-1 uppercase tracking-wider text-[10px]">
                          🛡️ Automated remediation checklist:
                        </p>
                        <ul className="space-y-1.5 pl-3 list-disc text-slate-300">
                          {feedback.remediationSteps.map((step: string, sIdx: number) => (
                            <li key={sIdx}>{step}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Official Score Card Note */}
                      <p className="text-[11px] text-slate-400 text-center font-mono">
                        {feedback.curatorScoreCard}
                      </p>
                    </motion.div>
                  ) : (
                    /* Blank Audit recommendation banner */
                    <div className="py-8 text-center bg-slate-900/30 rounded-xl border border-slate-800 border-dashed">
                      <p className="text-xs text-slate-500 font-mono">No live audit executed. Tap "Audit engagement" above to launch telemetry scanner.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
