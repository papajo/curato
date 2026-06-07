import React, { useState } from "react";
import { CreatorRevenueMetrics, SyncDeal } from "../types";
import { CreditCard, DollarSign, Award, Music, Compass, Send, CheckCircle, Flame, Users, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SyncRevenueTrackerProps {
  metrics: CreatorRevenueMetrics;
  syncDeals: SyncDeal[];
  refreshData: () => void;
  primaryColor: string;
}

export default function SyncRevenueTracker({
  metrics,
  syncDeals,
  refreshData,
  primaryColor,
}: SyncRevenueTrackerProps) {
  const [newProject, setNewProject] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newSong, setNewSong] = useState("");
  const [newArtist, setNewArtist] = useState("");
  const [newPayout, setNewPayout] = useState("4500");
  const [isPitching, setIsPitching] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawnSuccess, setWithdrawnSuccess] = useState(false);

  // Submit manual industry licensing sync pitch
  const submitPitch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject || !newCompany || !newSong) return;

    setIsPitching(true);
    setSuccessMsg("");

    try {
      const res = await fetch("/api/sync/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project: newProject,
          company: newCompany,
          songTitle: newSong,
          artistName: newArtist || "Indie Collective",
          payout: Number(newPayout)
        })
      });

      if (res.ok) {
        setTimeout(() => {
          setIsPitching(false);
          setSuccessMsg("Sync Licensing pitch lodged inside entertainment escrow pipeline!");
          setNewProject("");
          setNewCompany("");
          setNewSong("");
          setNewArtist("");
          refreshData();
        }, 1200);
      }
    } catch (err) {
      setIsPitching(false);
      console.error(err);
    }
  };

  const executeWithdrawal = () => {
    setWithdrawing(true);
    setTimeout(() => {
      setWithdrawing(false);
      setWithdrawnSuccess(true);
      metrics.totalWithdrawable = 0; // instantly reset locally for satisfying UX
    }, 1500);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "negotiation":
        return <span className="px-2.5 py-0.5 text-[9px] font-bold rounded bg-yellow-500/10 text-yellow-300 border border-yellow-500/20">Under Review</span>;
      case "escrow_active":
        return <span className="px-2.5 py-0.5 text-[9px] font-bold rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">🔒 Escrow Funded</span>;
      case "payout_released":
        return <span className="px-2.5 py-0.5 text-[9px] font-bold rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">Payout Released</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Wallet Escrow Ledger Banner */}
      <div className="bg-slate-900/60 rounded-3xl border border-slate-800 p-6 md:p-8 backdrop-blur-md relative overflow-hidden">
        {/* Glow orb */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
              💳 Sync & Streaming Vault
            </h2>
            <p className="text-slate-400 text-sm max-w-xl">
              Consolidated revenue ledger. Aggregates review placement earnings with sync deals and Spotify for Creators stream pools.
            </p>
          </div>

          <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 shrink-0 text-center md:text-right space-y-3 w-full md:w-auto">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Available payouts</span>
              <p className="text-3xl font-mono font-black text-emerald-400 mt-1">
                ${withdrawnSuccess ? "0.00" : metrics.totalWithdrawable.toFixed(2)}
              </p>
            </div>

            {withdrawnSuccess ? (
              <p className="text-xs text-slate-400 font-mono">🏦 Transferred to Stripe Connected bank account</p>
            ) : (
              <button
                onClick={executeWithdrawal}
                disabled={withdrawing || metrics.totalWithdrawable <= 0}
                className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-black font-black text-xs uppercase tracking-wider hover:brightness-110 flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-emerald-400/15"
              >
                {withdrawing ? "Processing deposit..." : "Withdraw funds to stripe"}
              </button>
            )}
          </div>
        </div>

        {/* Breakdown category list */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 border-t border-slate-800/85 pt-6">
          <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800 text-xs flex items-center gap-3">
            <div className="p-2.5 bg-pink-500/10 text-pink-400 rounded-lg">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-slate-400 font-mono block">Placement Submissions</span>
              <strong className="text-white text-base font-mono">${metrics.submissionReviewEarnings.toFixed(2)}</strong>
            </div>
          </div>

          <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800 text-xs flex items-center gap-3">
            <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-lg">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-slate-400 font-mono block">Sync Deal Royalties</span>
              <strong className="text-white text-base font-mono">${metrics.syncLicensingEarnings.toFixed(2)}</strong>
            </div>
          </div>

          <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800 text-xs flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-lg">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <span className="text-slate-400 font-mono block">Spotify for Creators</span>
              <strong className="text-white text-base font-mono">${metrics.creatorPayForStreams.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Sync deal ledger and form */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Deal pitch submissions list (Left 3 columns) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-slate-900/60 rounded-3xl border border-slate-800 p-5 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800/80">
              <h3 className="text-sm font-black text-slate-300 uppercase tracking-widest">🍿 Hollywood & gaming micro-sync pipeline</h3>
              <span className="text-[10px] text-pink-400 font-mono font-bold">2026 Season active</span>
            </div>

            <div className="space-y-3">
              {syncDeals.map((deal) => (
                <div key={deal.id} className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800/60 hover:border-slate-800 transition-all flex justify-between items-center gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide font-mono flex items-center gap-1">
                      🎬 {deal.company}
                    </p>
                    <h4 className="text-sm text-white font-black truncate">{deal.project}</h4>
                    
                    <div className="flex gap-2 text-[10px] text-slate-500">
                      <span>Song: <strong className="text-slate-300">{deal.songTitle}</strong></span>
                      <span>•</span>
                      <span>By: <strong className="text-slate-300">{deal.artistName}</strong></span>
                    </div>
                  </div>

                  <div className="text-right space-y-1.5 shrink-0">
                    <span className="text-xs font-bold text-emerald-400 font-mono block">
                      ${deal.payout.toLocaleString()} USD
                    </span>
                    {getStatusBadge(deal.status)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pitch simulation form (Right 2 columns) */}
        <div className="lg:col-span-2">
          <form onSubmit={submitPitch} className="bg-slate-900/60 rounded-3xl border border-slate-800 p-6 space-y-4 backdrop-blur-md">
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                🎙️ Sync licensing pitch hub
              </h3>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Pitch your hot playlist catalog tracks direct to gaming & entertainment studios.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Target Project / Show</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Arcane Season 3 Opener"
                  value={newProject}
                  onChange={(e) => setNewProject(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Company / Studio</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. EA Sports, Netflix, Rockstar"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Track title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Nitrous Gaze"
                    value={newSong}
                    onChange={(e) => setNewSong(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Artist</label>
                  <input
                    type="text"
                    placeholder="e.g. DJ Marina"
                    value={newArtist}
                    onChange={(e) => setNewArtist(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Contract payout reward</label>
                <select
                  value={newPayout}
                  onChange={(e) => setNewPayout(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-pink-500"
                >
                  <option value="1500">$1,500 USD (Starter Trailer sync)</option>
                  <option value="3500">$3,500 USD (Game Menu sync)</option>
                  <option value="8000">$8,000 USD (AAA Game Ambient Sync)</option>
                  <option value="15000">$15,000 USD (Major Series Main OST Sync)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isPitching}
                className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-slate-200 border border-slate-800 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
              >
                {isPitching ? "Submitting Contract..." : "Simulate Sync Licensing Pitch"}
              </button>
            </div>

            {successMsg && (
              <p className="text-emerald-400 text-[11px] font-mono p-2.5 border border-emerald-500/20 bg-emerald-500/10 rounded-xl text-center">
                ✨ {successMsg}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
