import React, { useState, useEffect } from "react";
import { Playlist, TrackSubmission, AdCampaign, SyncDeal, CreatorRevenueMetrics, ClientThemeConfig } from "./types";
import PlaylistsDashboard from "./components/PlaylistsDashboard";
import SubmissionsHub from "./components/SubmissionsHub";
import AdCampaignsBuilder from "./components/AdCampaignsBuilder";
import SyncRevenueTracker from "./components/SyncRevenueTracker";
import WhiteLabelPanel from "./components/WhiteLabelPanel";
import { 
  PlusCircle, 
  Sparkles, 
  Radio, 
  ShieldCheck, 
  Send, 
  Share2, 
  X, 
  ExternalLink,
  Loader2,
  Lock,
  Compass,
  TrendingUp,
  CreditCard,
  Building2,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [submissions, setSubmissions] = useState<TrackSubmission[]>([]);
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [syncDeals, setSyncDeals] = useState<SyncDeal[]>([]);
  const [revenue, setRevenue] = useState<CreatorRevenueMetrics | null>(null);
  const [themeConfig, setThemeConfig] = useState<ClientThemeConfig>({
    agencyName: "Neon Pulse Agency",
    themeStyle: "neon-vibe",
    logoUrl: "⚡",
    customDomain: "hub.neonpulse.agency",
    primaryColor: "#FF007F",
    secondaryColor: "#00F0FF",
    enabled: false
  });

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'playlists' | 'submissions' | 'ads' | 'sync' | 'whitelabel'>('playlists');

  // Social sharing modal simulator
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareDetails, setShareDetails] = useState<{title: string, artist: string, payout: number} | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);

  // Load everything from Node fullstack state
  const loadData = async () => {
    try {
      const [pRes, sRes, cRes, dRes, rRes, wRes] = await Promise.all([
        fetch("/api/playlists"),
        fetch("/api/submissions"),
        fetch("/api/campaigns"),
        fetch("/api/sync"),
        fetch("/api/revenue"),
        fetch("/api/whitelabel")
      ]);

      if (pRes.ok) setPlaylists(await pRes.json());
      if (sRes.ok) setSubmissions(await sRes.json());
      if (cRes.ok) setCampaigns(await cRes.json());
      if (dRes.ok) setSyncDeals(await dRes.json());
      if (rRes.ok) setRevenue(await rRes.json());
      if (wRes.ok) setThemeConfig(await wRes.json());
    } catch (err) {
      console.error("Error loading application state:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerShare = (title: string, artist: string, payout: number) => {
    setShareDetails({ title, artist, payout });
    setShareModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-8">
        <div className="space-y-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-pink-500/20 border-t-pink-500 animate-spin mx-auto" />
            <span className="absolute inset-0 flex items-center justify-center text-xl select-none">⚡</span>
          </div>
          <h2 className="text-lg font-black text-white tracking-widest uppercase">Initializing Curator Node</h2>
          <p className="text-slate-500 font-mono text-xs">Pinging API webhooks & locking escrows...</p>
        </div>
      </div>
    );
  }

  // Determine active visual theme variables (F-8.1 Agency Mode overlay)
  const isWhiteLabelActive = themeConfig.enabled;
  const brandName = isWhiteLabelActive ? themeConfig.agencyName : "CuratorLoop";
  const brandLogo = isWhiteLabelActive ? themeConfig.logoUrl : "🚀";
  const brandDomain = isWhiteLabelActive ? themeConfig.customDomain : "dashboard.curatorloop.app";
  const pColor = isWhiteLabelActive ? themeConfig.primaryColor : "#FF007F"; 

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-pink-500 selection:text-white pb-12">
      {/* Decorative immersive mesh gradients for youth appeal */}
      <div className="absolute top-0 inset-x-0 h-[450px] bg-gradient-to-b from-[#1e112d] via-slate-950 to-transparent pointer-events-none opacity-40" />
      <div className="absolute top-48 left-12 w-64 h-64 bg-pink-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-96 right-12 w-96 h-96 bg-indigo-505/5 rounded-full blur-3xl pointer-events-none" />

      {/* Domain mapping warning ribbon if white-labeled */}
      {isWhiteLabelActive && (
        <div className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white py-1.5 px-4 text-center font-mono text-[10px] tracking-widest uppercase relative z-50 flex items-center justify-center gap-1.5">
          <span>🛡️ ACTIVE BRANDING NODE: Subdomain routing safely mapped for {brandDomain}</span>
        </div>
      )}

      {/* Main layout container */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl flex-1 flex flex-col pt-6 space-y-6 relative z-10">
        
        {/* Top Header Layout */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 p-4 sm:p-5 rounded-3xl border border-slate-800/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="text-3xl bg-slate-950 p-2.5 rounded-2xl border border-slate-800 shadow-lg">{brandLogo}</span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">{brandName}</h1>
                <span className="px-2.5 py-0.5 text-[9px] font-mono tracking-widest font-bold rounded bg-pink-500/10 text-pink-400 border border-pink-500/20 uppercase">
                  v2.026 Stable
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5 text-slate-500">
                Logged in as <span className="text-slate-300">joshipv2@gmail.com</span> • {brandDomain}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] bg-slate-950 p-2 rounded-xl border border-slate-800">
            <div className="flex items-center gap-1 text-emerald-400 font-extrabold pr-2 border-r border-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping mr-1" />
              <span>Node Online</span>
            </div>
            <div className="pl-2 text-slate-400">
              Spotify Sync: <strong className="text-pink-400">Connected</strong>
            </div>
          </div>
        </header>

        {/* Global tab options */}
        <div className="flex overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-slate-800">
          <div className="flex bg-slate-900/70 p-1.5 rounded-2xl border border-slate-800/80 backdrop-blur-md">
            <button
              onClick={() => setActiveTab('playlists')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 uppercase tracking-wider ${
                activeTab === 'playlists'
                  ? "bg-slate-950 text-white border border-slate-800 font-black text-pink-400 shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              💿 Playlists Tracker & Anti-bot
            </button>
            <button
              onClick={() => setActiveTab('submissions')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 uppercase tracking-wider ${
                activeTab === 'submissions'
                  ? "bg-slate-950 text-white border border-slate-800 font-black text-pink-400 shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              📥 Escrow Webhook Pipelines
            </button>
            <button
              onClick={() => setActiveTab('ads')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 uppercase tracking-wider ${
                activeTab === 'ads'
                  ? "bg-slate-950 text-white border border-slate-800 font-black text-pink-400 shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              📣 Unified Triple Ads
            </button>
            <button
              onClick={() => setActiveTab('sync')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 uppercase tracking-wider ${
                activeTab === 'sync'
                  ? "bg-slate-950 text-white border border-slate-800 font-black text-pink-400 shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              💼 Sync & Creator Ledger
            </button>
            <button
              onClick={() => setActiveTab('whitelabel')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 uppercase tracking-wider ${
                activeTab === 'whitelabel'
                  ? "bg-slate-950 text-white border border-slate-800 font-black text-pink-400 shadow-md"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              🏢 Pro agency white-label
            </button>
          </div>
        </div>

        {/* Dynamic active screens */}
        <main className="flex-1">
          {activeTab === 'playlists' && (
            <PlaylistsDashboard 
              playlists={playlists} 
              refreshData={loadData}
              primaryColor={pColor}
            />
          )}

          {activeTab === 'submissions' && (
            <SubmissionsHub 
              playlists={playlists}
              submissions={submissions}
              setSubmissions={setSubmissions}
              refreshData={loadData}
              triggerShare={triggerShare}
              primaryColor={pColor}
            />
          )}

          {activeTab === 'ads' && (
            <AdCampaignsBuilder 
              playlists={playlists}
              campaigns={campaigns}
              refreshData={loadData}
              primaryColor={pColor}
            />
          )}

          {activeTab === 'sync' && (
            revenue && (
              <SyncRevenueTracker 
                metrics={revenue}
                syncDeals={syncDeals}
                refreshData={loadData}
                primaryColor={pColor}
              />
            )
          )}

          {activeTab === 'whitelabel' && (
            <WhiteLabelPanel 
              themeConfig={themeConfig}
              setThemeConfig={setThemeConfig}
              refreshData={loadData}
              primaryColor={pColor}
            />
          )}
        </main>
      </div>

      {/* Social sharing milestone popup/modal for 18-35 youth vibes */}
      <AnimatePresence>
        {shareModalOpen && shareDetails && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-md w-full space-y-5 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/10 blur-3xl pointer-events-none" />
              
              <button
                onClick={() => setShareModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center space-y-1.5 pt-4">
                <span className="text-3xl select-none">🏆🎉</span>
                <h3 className="text-xl font-extrabold text-white">Share Milestone Accomplishment</h3>
                <p className="text-slate-400 text-xs">
                  Your platform verified placement payout successfully locked and released. Flaunt it with the community!
                </p>
              </div>

              {/* Precomposed Share Card Preview */}
              <div className="p-5 bg-gradient-to-br from-pink-500 via-rose-500 to-indigo-600 rounded-2xl text-white space-y-4 shadow-xl select-none relative">
                {/* Logo watermark */}
                <span className="absolute top-3 right-4 font-black font-mono text-white/50 text-[10px] tracking-wider uppercase">{brandName} verification</span>
                
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono tracking-widest font-black text-black bg-white px-2 py-0.5 rounded">Verified Payout Winner</span>
                  <h4 className="text-lg font-black leading-tight pt-1">🎵 "{shareDetails.title}" Placement Confirmed!</h4>
                  <p className="text-slate-100 text-xs font-semibold">Artist: {shareDetails.artist}</p>
                </div>

                <div className="flex justify-between items-end border-t border-white/20 pt-3">
                  <div>
                    <span className="text-[9px] text-slate-200 block uppercase font-mono">Platform Escrow released</span>
                    <strong className="text-xl font-black font-mono">${shareDetails.payout.toFixed(2)} USD</strong>
                  </div>
                  <span className="text-xs bg-slate-950/40 px-2.5 py-1 rounded-lg border border-white/10 font-mono">
                    hub.{brandDomain}
                  </span>
                </div>
              </div>

              {/* Precomposed captions for copy */}
              <div className="space-y-1 text-xs">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Suggested Gen-Z Social Caption</span>
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-300 italic font-mono leading-relaxed relative">
                  "Just locked in & approved DJ Marina's sunset track into my Summerhouse Sunset Vibes list. Automating escrow direct via #CuratorLoop. Growth reinvest loops are heating up! ☀️📈💸"
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`Just locked in & approved "${shareDetails.title}" into my ${brandName} list. Escrow verified live in seconds! ☀️📈💸`);
                    setCopiedCaption(true);
                    setTimeout(() => setCopiedCaption(false), 2000);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-slate-200 border border-slate-800 font-bold text-xs uppercase flex items-center justify-center gap-1.5 transition-all"
                >
                  {copiedCaption ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Caption Copied!
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5 text-pink-400" />
                      Copy caption text
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShareModalOpen(false);
                    alert("Milestone shared safely to feed queue!");
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black text-xs uppercase tracking-wider hover:brightness-110 flex items-center justify-center transition-all"
                >
                  Post to TikTok Stories
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating playfulness context line in margin (humble literal name, clean outer body) */}
      <footer className="mt-auto pt-10 text-center font-mono text-[10px] text-slate-600 space-y-1">
        <p>© 2026 {brandName} Inc. All rights reserved. Empowering independent sound curations globally.</p>
        <p className="text-slate-700">Protected under entertainment escrow security protocols.</p>
      </footer>
    </div>
  );
}
