import React, { useState } from "react";
import { AdCampaign, Playlist } from "../types";
import { PlusCircle, Target, Sparkles, TrendingUp, DollarSign, Loader2, PlayCircle, BarChart3, Radio } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AdCampaignsBuilderProps {
  playlists: Playlist[];
  campaigns: AdCampaign[];
  refreshData: () => void;
  primaryColor: string;
}

export default function AdCampaignsBuilder({
  playlists,
  campaigns,
  refreshData,
  primaryColor,
}: AdCampaignsBuilderProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<'meta' | 'tiktok' | 'google'>('tiktok');
  const [microGenre, setMicroGenre] = useState("Summerhouse");
  const [dailyBudget, setDailyBudget] = useState(15);
  const [durationDays, setDurationDays] = useState(7);
  const [autoReinvest, setAutoReinvest] = useState(true);
  const [customTitle, setCustomTitle] = useState("");

  const [aiAdvise, setAiAdvise] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Ask Gemini AI for optimal ad audience & viral copy hooks (F-6.6/Intelligence)
  const getAiRecommendations = async () => {
    setAiLoading(true);
    setAiAdvise(null);
    try {
      const res = await fetch("/api/ai/ad-recommender", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: selectedPlatform,
          microGenre,
          budget: dailyBudget,
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiAdvise(data);
        if (!customTitle) {
          setCustomTitle(data.campaignName);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  // Launch unified ad campaign (Submits to in-memory state in Node server & handles loop payback)
  const launchCampaign = async () => {
    setLaunching(true);
    try {
      const res = await fetch("/api/campaigns/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: customTitle || `${microGenre} targeted ad launch`,
          platform: selectedPlatform,
          microGenre,
          dailyBudget,
          durationDays,
          autoReinvest,
        })
      });

      if (res.ok) {
        setTimeout(() => {
          setLaunching(false);
          setSuccessMsg("Campaign deployed to live platform sandboxes successfully!");
          setCustomTitle("");
          refreshData();
          setAiAdvise(null);
        }, 1500);
      } else {
        setLaunching(false);
      }
    } catch (err) {
      setLaunching(false);
      console.error(err);
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "tiktok":
        return <span className="text-sm font-black bg-black text-[#00f2fe] px-2 py-0.5 rounded font-mono">TK</span>;
      case "meta":
        return <span className="text-sm font-black bg-[#1877F2] text-white px-2 py-0.5 rounded font-mono">META</span>;
      case "google":
        return <span className="text-sm font-black bg-[#4285F4] text-white px-2 py-0.5 rounded font-mono">G_Ad</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview stats for youth curator */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-5 flex items-center gap-4">
          <div className="p-3 bg-pink-500/10 text-pink-400 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Total Ad Spends</p>
            <p className="text-xl font-mono font-black text-white">$325.00</p>
          </div>
        </div>

        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-5 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Conversion rate (Follower)</p>
            <p className="text-xl font-mono font-black text-white">24.5% avg</p>
          </div>
        </div>

        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-5 flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider">Auto-Reinvested Index</p>
            <p className="text-xl font-mono font-black text-white">62.5% Return</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Ad Builder panel (left) */}
        <div className="lg:col-span-3 bg-slate-900/60 rounded-3xl border border-slate-800 p-6 space-y-6 backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/5 blur-3xl pointer-events-none" />

          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-1.5">
              🎭 Dual-Targeting Growth Builder
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">
              Select key target demographics. Convert submissions cash directly into active social impressions.
            </p>
          </div>

          <div className="space-y-4">
            {/* Platform choices tabs */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 uppercase font-bold tracking-wider block">Unified Destination Platform</label>
              <div className="grid grid-cols-3 gap-2">
                {(['tiktok', 'meta', 'google'] as const).map((plt) => (
                  <button
                    key={plt}
                    type="button"
                    onClick={() => {
                      setSelectedPlatform(plt);
                      setAiAdvise(null);
                    }}
                    className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 text-xs border uppercase transition-all ${
                      selectedPlatform === plt
                        ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-pink-500/40 shadow-lg shadow-pink-500/10 font-black"
                        : "bg-slate-950/50 hover:bg-slate-900 text-slate-400 border-slate-800"
                    }`}
                  >
                    {plt === 'tiktok' && "🎵 TikTok Spark"}
                    {plt === 'meta' && "👥 Meta Story"}
                    {plt === 'google' && "🔍 Google Search"}
                  </button>
                ))}
              </div>
            </div>

            {/* Micro segments selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-bold uppercase tracking-wide block">Micro-Genre Focus</label>
                <select
                  value={microGenre}
                  onChange={(e) => {
                    setMicroGenre(e.target.value);
                    setAiAdvise(null);
                  }}
                  className="w-full px-4 py-2 bg-slate-950 border border-slate-800 text-white rounded-xl text-xs focus:outline-none focus:border-pink-500"
                >
                  <option value="Summerhouse">Summerhouse (2026 Trend ☀️)</option>
                  <option value="Tokyo Drift Phonk">Tokyo Drift Phonk (Speed Phonk 🏎️)</option>
                  <option value="Lofi Bedroom Lounge">Lofi Cassette Lounge (Relax Hour ☕)</option>
                  <option value="Organica Afrodeep">Organica Deep Tribal beats</option>
                  <option value="Aesthetic Synthwave">80s Neon Retro Synthwave</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-bold uppercase tracking-wide block">Target Sound Node</label>
                <select
                  className="w-full px-4 py-2 bg-slate-950 border border-slate-800 text-white rounded-xl text-xs focus:outline-none focus:border-pink-500"
                >
                  {playlists.map((p) => (
                    <option key={p.id} value={p.id}>🎯 {p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Economics & budget loop */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-bold uppercase tracking-wide block">Daily Budget (USD)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-2 w-4 h-4 text-slate-500" />
                  <input
                    type="number"
                    value={dailyBudget}
                    onChange={(e) => {
                      setDailyBudget(Number(e.target.value));
                      setAiAdvise(null);
                    }}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 text-white rounded-xl font-mono text-xs focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-300 font-bold uppercase tracking-wide block">Runtime Days</label>
                <input
                  type="number"
                  value={durationDays}
                  onChange={(e) => {
                    setDurationDays(Number(e.target.value));
                    setAiAdvise(null);
                  }}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 text-white font-mono rounded-xl text-xs focus:outline-none focus:border-pink-500"
                />
              </div>
            </div>

            {/* Automated Investment loop toggle (Growth mechanics) */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
                    🔄 Auto-Reinvestment Loop
                  </h4>
                  <p className="text-[10px] text-slate-400 max-w-xs mt-0.5">
                    Automatically route 50% of your incoming direct Label review payout to fuel this active ad segment.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={autoReinvest}
                  onChange={(e) => setAutoReinvest(e.target.checked)}
                  className="w-4 h-4 accent-pink-500 bg-slate-950 rounded border-slate-800 cursor-pointer"
                />
              </div>
            </div>

            {/* AI Recommendation triggers */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={getAiRecommendations}
                disabled={aiLoading}
                className="flex-1 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-200 text-xs font-black flex items-center justify-center gap-1.5 transition-all"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-pink-500" />
                    Fetching creative recommendations...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-pink-500" />
                    Generate AI Creative Strategy
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={launchCampaign}
                disabled={launching}
                className="flex-shrink-0 px-6 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 flex items-center justify-center gap-1 shadow-lg shadow-pink-500/20 transition-all disabled:opacity-50"
              >
                {launching ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Deploying Node...
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-4 h-4" />
                    Launch Live Ad
                  </>
                )}
              </button>
            </div>

            {successMsg && (
              <p className="text-emerald-400 font-mono text-xs text-center border bg-emerald-500/10 border-emerald-500/20 p-2.5 rounded-xl">
                ✨ {successMsg}
              </p>
            )}
          </div>
        </div>

        {/* Live Active Campaigns status & AI strategies summary (right side tabs) */}
        <div className="lg:col-span-2 space-y-4">
          {/* AI Creative direction outputs */}
          <AnimatePresence>
            {aiAdvise && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="p-5 bg-gradient-to-b from-indigo-950/20 to-purple-950/10 rounded-3xl border border-purple-900/40 space-y-4 text-xs"
              >
                <div className="flex items-center gap-1.5 text-purple-400 font-extrabold pb-2 border-b border-purple-900/30">
                  <Sparkles className="w-4 h-4 text-pink-500 animate-pulse" />
                  <span>Gemini AI Ad Strategy Generated</span>
                </div>

                <div className="space-y-1">
                  <p className="text-slate-400 font-mono text-[10px] uppercase">Automated Strategy Name</p>
                  <p className="font-extrabold text-white text-sm">{aiAdvise.campaignName}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-slate-400 font-mono text-[10px] uppercase">Target demographic age & geo</p>
                  <div className="flex gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 bg-slate-900 text-white rounded border border-slate-800 font-mono uppercase font-bold text-[9px]">
                      Age: {aiAdvise.recommendedTargeting.ageRange}
                    </span>
                    {aiAdvise.recommendedTargeting.locationClusters.map((loc: string) => (
                      <span key={loc} className="px-2 py-0.5 bg-slate-900 text-pink-400 rounded border border-slate-800 font-mono text-[9px]">
                        {loc}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-slate-400 font-mono text-[10px] uppercase">Demographic target niche/Interests</p>
                  <p className="text-slate-300 italic font-mono text-[10px] leading-relaxed">
                    {aiAdvise.recommendedTargeting.interests.join(", ")}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-slate-400 font-mono text-[10px] uppercase">Viral Video split captions/hooks 🎬</p>
                  {aiAdvise.viralCreativeHooks.map((h: string, hi: number) => (
                    <div key={hi} className="p-2 bg-slate-950/80 rounded-lg border border-slate-800 text-slate-300 italic">
                      "{h}"
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  <p className="text-slate-400 font-mono text-[10px] uppercase">Visual direction & script advice</p>
                  <p className="text-slate-300 leading-relaxed text-[11px] bg-slate-950/40 p-2.5 rounded-lg border border-slate-900">
                    {aiAdvise.creativeDirection}
                  </p>
                </div>

                <div className="flex justify-between items-center bg-slate-950/80 p-2.5 rounded-xl border border-slate-900 text-[11px]">
                  <span className="text-slate-400">Projected CPA:</span>
                  <strong className="text-emerald-400 font-mono font-extrabold">{aiAdvise.projectedCpa}</strong>
                </div>

                <p className="text-[10px] text-purple-300 leading-relaxed font-semibold bg-purple-500/10 p-2 rounded-lg text-center">
                  💡 {aiAdvise.automatedAdvice}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Campaign loop lists */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="text-xs font-black text-slate-300 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-slate-900">
              <Radio className="w-4 h-4 text-pink-500 animate-pulse" /> Active Campaign loop tracker
            </h4>

            {campaigns.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 text-center py-6">No active campaign streams live inside sandbox.</p>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {campaigns.map((c) => (
                  <div key={c.id} className="p-3 bg-slate-900 rounded-xl border border-slate-800/80 relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1">
                          {getPlatformIcon(c.platform)}
                          <span className="text-[10px] text-pink-400 font-mono font-black">{c.microGenre}</span>
                        </div>
                        <h5 className="text-xs font-bold text-white">{c.title}</h5>
                      </div>
                      <span className="px-2 py-0.5 text-[9px] font-bold font-mono rounded bg-emerald-500/20 text-emerald-300 animate-pulse uppercase">
                        {c.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 font-mono text-[9px] text-slate-400 mt-2 bg-slate-950/60 p-2 rounded-lg border border-slate-950">
                      <div>
                        <span>Spends:</span>
                        <p className="text-white font-bold text-xs mt-0.5">${c.spent || "0"}</p>
                      </div>
                      <div>
                        <span>Followers:</span>
                        <p className="text-white font-bold text-xs mt-0.5">+{c.followersGained || "0"}</p>
                      </div>
                      <div>
                        <span>CTR / Conv%:</span>
                        <p className="text-emerald-400 font-bold text-xs mt-0.5">
                          {c.ctr || "0"}% / {c.conversionRate || "0"}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
