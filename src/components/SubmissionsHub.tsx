import React, { useState } from "react";
import { Playlist, TrackSubmission } from "../types";
import { Check, X, Shield, Radio, Coins, AlertCircle, FileAudio, ExternalLink, Loader2, Sparkles, Send } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SubmissionsHubProps {
  playlists: Playlist[];
  submissions: TrackSubmission[];
  setSubmissions: React.Dispatch<React.SetStateAction<TrackSubmission[]>>;
  refreshData: () => void;
  triggerShare: (title: string, artist: string, payout: number) => void;
  primaryColor: string;
}

export default function SubmissionsHub({
  playlists,
  submissions,
  setSubmissions,
  refreshData,
  triggerShare,
  primaryColor,
}: SubmissionsHubProps) {
  const [activeTab, setActiveTab] = useState<'incoming' | 'verified' | 'labels-api'>('incoming');
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  
  // Custom manual label API post inputs
  const [newTitle, setNewTitle] = useState("");
  const [newArtist, setNewArtist] = useState("");
  const [newLabel, setNewLabel] = useState("Universal Music Global (API)");
  const [newBudget, setNewBudget] = useState("150");
  const [newTarget, setNewTarget] = useState(playlists[0]?.id || "p1");
  const [isSubmittingLabel, setIsSubmittingLabel] = useState(false);
  const [labelSubmitSuccess, setLabelSubmitSuccess] = useState(false);

  // Quick Action: Accept & Lock Escrow
  const acceptSubmission = async (id: string) => {
    try {
      const res = await fetch(`/api/submissions/${id}/accept`, { method: "POST" });
      if (res.ok) {
        const updated = await res.json();
        setSubmissions(prev => prev.map(s => s.id === id ? updated : s));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Quick Action: Reject & Refund Escrow
  const rejectSubmission = async (id: string) => {
    try {
      const res = await fetch(`/api/submissions/${id}/reject`, { method: "POST" });
      if (res.ok) {
        const updated = await res.json();
        setSubmissions(prev => prev.map(s => s.id === id ? updated : s));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Live Verify placement on Spotify Crawler (releasing escrow funds)
  const verifyLive = async (id: string, title: string, artist: string, payout: number) => {
    setVerifyingId(id);
    try {
      const res = await fetch(`/api/submissions/${id}/verify`, { method: "POST" });
      if (res.ok) {
        // Wait, the API takes 1.5s to respond
        setTimeout(() => {
          setVerifyingId(null);
          refreshData();
          triggerShare(title, artist, payout);
        }, 1600);
      } else {
        setVerifyingId(null);
      }
    } catch (err) {
      setVerifyingId(null);
      console.error(err);
    }
  };

  // Simulate an external Label API Submission Webhook
  const submitLabelApi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newArtist) return;

    setIsSubmittingLabel(true);
    setLabelSubmitSuccess(false);

    try {
      const res = await fetch("/api/labels/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          artist: newArtist,
          label: newLabel,
          budget: Number(newBudget),
          targetPlaylistId: newTarget,
        })
      });

      if (res.ok) {
        setTimeout(() => {
          setIsSubmittingLabel(false);
          setLabelSubmitSuccess(true);
          setNewTitle("");
          setNewArtist("");
          refreshData();
        }, 1200);
      }
    } catch (err) {
      setIsSubmittingLabel(false);
      console.error(err);
    }
  };

  const getPlaylistName = (pId: string) => {
    return playlists.find(p => p.id === pId)?.name || "Premium Playlist";
  };

  const getEscrowBadge = (status: string) => {
    switch (status) {
      case "pending_review":
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-500/25 text-amber-300 border border-amber-500/40">Pending Approval</span>;
      case "escrow_locked":
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-500/25 text-blue-300 border border-blue-500/40">💰 Escrow Locked</span>;
      case "released":
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-500/40">Verified & Paid</span>;
      case "refunded":
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-500/25 text-rose-300 border border-rose-500/40">Refunded / Rejected</span>;
      case "verifying":
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-500/25 text-purple-300 border border-purple-500/40 flex items-center gap-1"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Verifying...</span>;
      default:
        return null;
    }
  };

  const filteredSubmissions = submissions.filter(sub => {
    if (activeTab === 'incoming') {
      return sub.escrowStatus === 'pending_review' || sub.escrowStatus === 'escrow_locked' || sub.escrowStatus === 'verifying';
    } else {
      return sub.escrowStatus === 'released' || sub.escrowStatus === 'refunded';
    }
  });

  return (
    <div className="space-y-6">
      {/* Dynamic Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            📥 Submissions & Escrow Vault
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            Automating labels review directly. Verification checks live placement, locking funds safely till approved.
          </p>
        </div>
        
        {/* Navigation Selector Bubble */}
        <div className="flex bg-slate-950 p-1.5 rounded-xl border border-slate-800 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('incoming')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${
              activeTab === 'incoming'
                ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Active Pipeline ({submissions.filter(s => ['pending_review', 'escrow_locked', 'verifying'].includes(s.escrowStatus)).length})
          </button>
          <button
            onClick={() => setActiveTab('verified')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${
              activeTab === 'verified'
                ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Past History ({submissions.filter(s => ['released', 'refunded'].includes(s.escrowStatus)).length})
          </button>
          <button
            onClick={() => setActiveTab('labels-api')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${
              activeTab === 'labels-api'
                ? "bg-gradient-to-r from-purple-500 to-indigo-505 text-white shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            🔌 Labels API simulator
          </button>
        </div>
      </div>

      {activeTab !== 'labels-api' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Submissions List Grid */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredSubmissions.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-16 text-center bg-slate-900/30 rounded-2xl border border-slate-800/80 p-8"
                >
                  <div className="w-16 h-16 rounded-full bg-slate-800/80 flex items-center justify-center text-3xl mb-4">
                    📭
                  </div>
                  <h3 className="text-lg font-bold text-slate-300">No submissions in this pipeline</h3>
                  <p className="text-slate-500 text-sm max-w-sm mt-1">
                    Try launching a Direct Label API submission or configure high-exposure options in the simulator tab!
                  </p>
                </motion.div>
              ) : (
                filteredSubmissions.map((sub, idx) => (
                  <motion.div
                    key={sub.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: idx * 0.05 } }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-5 bg-slate-900/70 hover:bg-slate-900/90 transition-all rounded-2xl border border-slate-800/90 relative group overflow-hidden"
                  >
                    {/* Hover Glow Edge Accent */}
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-pink-500 to-purple-600 opacity-60 rounded-l-full" />
                    
                    <div className="flex flex-col sm:flex-row items-start gap-4">
                      {/* Album Art with hovering detail */}
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-800 border border-slate-700/50 flex-shrink-0">
                        <img 
                          src={sub.coverUrl} 
                          alt={sub.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute bottom-0 inset-x-0 h-5 bg-black/50 flex items-center justify-center">
                          <span className="text-[9px] text-slate-200 font-mono tracking-wider">{sub.isrc.substring(0, 5)}...</span>
                        </div>
                      </div>

                      {/* Info block */}
                      <div className="flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-white tracking-tight">{sub.title}</h3>
                          {getEscrowBadge(sub.escrowStatus)}
                        </div>

                        <p className="text-slate-300 text-sm font-semibold">{sub.artist}</p>
                        
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 pt-1">
                          <span className="flex items-center gap-1 text-slate-300 font-mono">
                            🎙️ {sub.label}
                          </span>
                          <span>•</span>
                          <span className="text-slate-400">
                            Playlist target: <strong className="text-pink-400 font-semibold">{getPlaylistName(sub.targetPlaylistId)}</strong>
                          </span>
                        </div>
                      </div>

                      {/* Right edge Budget indicator */}
                      <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto mt-3 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-0 border-slate-800/80">
                        <div>
                          <p className="text-xs text-slate-400 uppercase tracking-wider font-mono">Review Bounty</p>
                          <p className="text-2xl font-black text-emerald-400 font-mono flex items-center gap-1 justify-end">
                            ${sub.budget.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Escrow Action buttons */}
                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                        <Shield className="w-3 h-3 text-pink-500" /> Webhook ID: {sub.id}
                      </div>

                      <div className="flex gap-2">
                        {sub.escrowStatus === "pending_review" && (
                          <>
                            <button
                              onClick={() => rejectSubmission(sub.id)}
                              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-rose-400 hover:bg-rose-500/10 border border-slate-700/60 flex items-center gap-1 transition-all"
                            >
                              <X className="w-3.5 h-3.5" /> Decline Track
                            </button>
                            <button
                              onClick={() => acceptSubmission(sub.id)}
                              className="px-4 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-black hover:brightness-110 flex items-center gap-1 transition-all"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve & Lock Escrow
                            </button>
                          </>
                        )}

                        {sub.escrowStatus === "escrow_locked" && (
                          <>
                            <button
                              onClick={() => rejectSubmission(sub.id)}
                              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-rose-400 hover:bg-rose-505/10 border border-slate-700/60 flex items-center gap-1 transition-all"
                            >
                              Refund Label
                            </button>
                            <button
                              disabled={verifyingId !== null}
                              onClick={() => verifyLive(sub.id, sub.title, sub.artist, sub.budget)}
                              className="px-5 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-pink-500 to-rose-500 text-white hover:brightness-110 flex items-center gap-1.5 shadow-lg shadow-pink-500/20 transition-all disabled:opacity-50"
                            >
                              {verifyingId === sub.id ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  Crawling Spotify API...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5" />
                                  Verify Placement Live
                                </>
                              )}
                            </button>
                          </>
                        )}
                        
                        {sub.escrowStatus === "released" && (
                          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                            💸 Funds Transferred to Wallet
                          </span>
                        )}
                        
                        {sub.escrowStatus === "refunded" && (
                          <span className="text-xs font-mono text-slate-400 flex items-center gap-1 bg-slate-800/40 px-3 py-1.5 rounded-lg">
                            Refunded Awaiting Cleanup
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>

          {/* Real-time Webhook Process Logs Terminal */}
          <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <h4 className="text-sm font-bold text-white tracking-widest uppercase flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-400 animate-pulse" /> Live Escrow Stream
              </h4>
              <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">Active Node</span>
            </div>

            <div className="font-mono text-[11px] leading-relaxed text-slate-300 space-y-4 h-[350px] overflow-y-auto pr-1">
              {submissions.map((sub) => (
                <div key={`log-${sub.id}`} className="space-y-1.5 p-2.5 bg-slate-900/50 rounded-lg border border-slate-800/80">
                  <div className="flex justify-between font-bold text-slate-200 border-b border-slate-900 pb-1">
                    <span className="truncate max-w-[130px]">📦 Track ID: {sub.id.substring(4, 12)}...</span>
                    <span className="text-[10px] text-pink-400">${sub.budget} Escrow</span>
                  </div>
                  {sub.verificationLogs.map((log, lIdx) => (
                    <div key={lIdx} className="flex gap-1.5 text-slate-300 pl-1">
                      <span className="text-slate-500">&gt;</span>
                      <span>{log}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            
            <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-800">
              <div className="flex gap-3 text-xs text-slate-400 items-start">
                <Shield className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <p>
                  <strong>How does Escrow work?</strong> Labels send tracks with pre-funded budgets. Funds are legally held in smart custody; our automated cron verifies the placement code via live API before releasing dollars securely.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Explicit Developer API Webhook simulator form */
        <div className="max-w-2xl mx-auto bg-slate-900/60 rounded-3xl border border-slate-800 p-8 space-y-6 relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full" />
          
          <div className="text-center space-y-1.5">
            <h3 className="text-2xl font-black text-white">🔌 Direct Label API Submission Simulator</h3>
            <p className="text-slate-400 text-sm max-w-md mx-auto">
              Simulate major labels (Sony, Warner, Spinnin') pinging your platform's direct REST webhook API to pitch high-budget licensing singles.
            </p>
          </div>

          <form onSubmit={submitLabelApi} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Song/Single Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lost in the Night"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Artist</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Golden Era"
                  value={newArtist}
                  onChange={(e) => setNewArtist(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Originating Label API</label>
                <select
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-pink-500 text-sm"
                >
                  <option value="Universal Music Group (API)">Universal Music Global</option>
                  <option value="Spinnin' Records Hub Feed">Spinnin' Records API</option>
                  <option value="Sony Music Global Feed">Sony Music sync API</option>
                  <option value="Defected Records Feed">Defected Records Syndicate</option>
                  <option value="Mad Decent Indie Webhook">Mad Decent Webhook</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Review Budget (USD)</label>
                <select
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-pink-500 text-sm"
                >
                  <option value="50">$50.00 USD (Starter Indie)</option>
                  <option value="120">$120.00 USD (Mid Budget)</option>
                  <option value="250">$250.00 USD (Major Label Launch)</option>
                  <option value="500">$500.00 USD (AAA Game Promo)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Target Playlist Node</label>
                <select
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none focus:border-pink-500 text-sm"
                >
                  {playlists.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmittingLabel}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold tracking-wide uppercase hover:brightness-110 flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-500/20 text-xs disabled:opacity-50"
              >
                {isSubmittingLabel ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Pinging curator webhook server...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Simulate Direct Webhook API submission
                  </>
                )}
              </button>
            </div>
          </form>

          {labelSubmitSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs rounded-xl flex items-start gap-2.5"
            >
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Webhook successfully processed! (HTTP 201 Created)</p>
                <p className="mt-0.5">The track metadata has been successfully fetched from the simulated label catalogue, anti-fraud algorithms passed, and has been injected safely into the Active submissions queue.</p>
              </div>
            </motion.div>
          )}

          <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800/80 space-y-2">
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Developer Reference</p>
            <pre className="text-[11px] text-pink-400 font-mono overflow-x-auto bg-slate-950 p-3 rounded-lg leading-relaxed">
{`POST /api/labels/submit HTTP/1.1
Host: api.curatorloop.app
Authorization: Bearer cl_pk_live2026...
Content-Type: application/json

{
  "title": "${newTitle || "Song Title"}",
  "artist": "${newArtist || "Artist Name"}",
  "label": "Warner Music Syndicate",
  "budget": ${newBudget},
  "targetPlaylistId": "${newTarget}"
}`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
