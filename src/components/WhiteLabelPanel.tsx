import React, { useState } from "react";
import { ClientThemeConfig } from "../types";
import { ShieldAlert, Check, Globe, RefreshCcw, Save, Sparkles, Sliders, Laptop } from "lucide-react";
import { motion } from "motion/react";

interface WhiteLabelPanelProps {
  themeConfig: ClientThemeConfig;
  setThemeConfig: React.Dispatch<React.SetStateAction<ClientThemeConfig>>;
  refreshData: () => void;
  primaryColor: string;
}

export default function WhiteLabelPanel({
  themeConfig,
  setThemeConfig,
  refreshData,
  primaryColor,
}: WhiteLabelPanelProps) {
  const [agencyName, setAgencyName] = useState(themeConfig.agencyName);
  const [themeStyle, setThemeStyle] = useState<ClientThemeConfig['themeStyle']>(themeConfig.themeStyle);
  const [customDomain, setCustomDomain] = useState(themeConfig.customDomain || "hub.neonpulse.agency");
  const [logoUrl, setLogoUrl] = useState(themeConfig.logoUrl || "⚡");
  const [enabled, setEnabled] = useState(themeConfig.enabled);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const saveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    let prim = "#FF007F";
    let seco = "#00F0FF";
    
    if (themeStyle === "sunset-pulse") {
      prim = "#FF4500";
      seco = "#FFD700";
    } else if (themeStyle === "cyberpunk-dark") {
      prim = "#a855f7";
      seco = "#e9d5ff";
    } else if (themeStyle === "mint-curator") {
      prim = "#10b981";
      seco = "#6ee7b7";
    }

    try {
      const res = await fetch("/api/whitelabel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agencyName,
          themeStyle,
          customDomain,
          logoUrl,
          enabled,
          primaryColor: prim,
          secondaryColor: seco,
        })
      });

      if (res.ok) {
        const saved = await res.json();
        setThemeConfig(saved);
        setTimeout(() => {
          setIsSaving(false);
          setSaveSuccess(true);
          refreshData();
        }, 1000);
      }
    } catch (err) {
      setIsSaving(false);
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Alert Header Banner */}
      <div className="bg-slate-900/60 rounded-3xl border border-slate-800 p-6 md:p-8 backdrop-blur-md relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 blur-3xl rounded-full" />
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[9px] font-bold font-mono tracking-wider rounded bg-purple-500/25 text-purple-300 border border-purple-500/40 uppercase">
                PRO NETWORK TIER (P2)
              </span>
              <span className="text-xs text-pink-400 font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> F-8.1 White-Label Active
              </span>
            </div>
            <h2 className="text-2xl font-black text-white">🏢 Professional Agency White-Labeling</h2>
            <p className="text-slate-400 text-xs max-w-xl leading-relaxed">
              Unlock multi-playlist brand syndicates. Replace all CreatorLoop logos, titles, colors, and domains with your company's own custom platform identifiers.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-2xl border border-slate-800/80">
            <span className="text-xs font-bold text-slate-300">White-Label Access:</span>
            <button
              onClick={() => {
                setEnabled(!enabled);
                setSaveSuccess(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all ${
                enabled
                  ? "bg-emerald-500 text-black shadow-lg shadow-emerald-500/20"
                  : "bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              {enabled ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {/* Customizer Settings Form */}
        <form onSubmit={saveBranding} className="md:col-span-3 bg-slate-900/60 rounded-3xl border border-slate-800 p-6 space-y-4 backdrop-blur-md">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-slate-950">
            <Sliders className="w-4 h-4 text-purple-400" /> Branding Parameters
          </h3>

          <div className="space-y-3 font-mono text-xs text-slate-300">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Agency Brand title</label>
                <input
                  type="text"
                  required
                  value={agencyName}
                  onChange={(e) => {
                    setAgencyName(e.target.value);
                    setSaveSuccess(false);
                  }}
                  placeholder="e.g. Neon Network Group"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Platform Logo Emoji / Text</label>
                <input
                  type="text"
                  required
                  value={logoUrl}
                  onChange={(e) => {
                    setLogoUrl(e.target.value);
                    setSaveSuccess(false);
                  }}
                  placeholder="e.g. 🌋"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-pink-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">C-NAME Domain Route</label>
              <div className="relative">
                <Globe className="absolute left-3.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  required
                  value={customDomain}
                  onChange={(e) => {
                    setCustomDomain(e.target.value);
                    setSaveSuccess(false);
                  }}
                  placeholder="e.g. curators.myagency.fm"
                  className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-pink-500"
                />
              </div>
            </div>

            {/* Custom Theme selection */}
            <div className="space-y-1.5 pb-2">
              <label className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Color Palette Engine Preset</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setThemeStyle("neon-vibe");
                    setSaveSuccess(false);
                  }}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                    themeStyle === 'neon-vibe'
                      ? "bg-gradient-to-r from-pink-500/10 to-transparent border-pink-500/40 text-white"
                      : "bg-slate-950/40 border-slate-800 text-slate-400"
                  }`}
                >
                  <span className="font-extrabold text-[11px]">⚡ Neon Vibe (Default)</span>
                  <span className="w-3.5 h-3.5 rounded-full bg-pink-500" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setThemeStyle("sunset-pulse");
                    setSaveSuccess(false);
                  }}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                    themeStyle === 'sunset-pulse'
                      ? "bg-gradient-to-r from-orange-500/10 to-transparent border-orange-500/40 text-white"
                      : "bg-slate-950/40 border-slate-800 text-slate-400"
                  }`}
                >
                  <span className="font-extrabold text-[11px]">🌅 Sunset Pulse</span>
                  <span className="w-3.5 h-3.5 rounded-full bg-amber-500" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setThemeStyle("cyberpunk-dark");
                    setSaveSuccess(false);
                  }}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                    themeStyle === 'cyberpunk-dark'
                      ? "bg-gradient-to-r from-purple-500/10 to-transparent border-purple-500/40 text-white"
                      : "bg-slate-950/40 border-slate-800 text-slate-400"
                  }`}
                >
                  <span className="font-extrabold text-[11px]">👾 Cyberpunk Purple</span>
                  <span className="w-3.5 h-3.5 rounded-full bg-purple-500" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setThemeStyle("mint-curator");
                    setSaveSuccess(false);
                  }}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                    themeStyle === 'mint-curator'
                      ? "bg-gradient-to-r from-emerald-500/10 to-transparent border-emerald-500/40 text-white"
                      : "bg-slate-950/40 border-slate-800 text-slate-400"
                  }`}
                >
                  <span className="font-extrabold text-[11px]">🍃 Mint Organic</span>
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-500" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 hover:brightness-110 shadow-lg shadow-purple-500/15"
            >
              {isSaving ? "Saving Configuration..." : "Save Custom Agency Theme"}
            </button>
          </div>
        </form>

        {/* Live White labeled Portal Sandbox Terminal */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-slate-950 rounded-3xl border border-slate-800 p-5 space-y-4 font-mono text-xs">
            <h4 className="text-white font-bold uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-slate-900">
              <Laptop className="w-4 h-4 text-emerald-400" /> Custom Portal simulator
            </h4>

            <div className="p-4 bg-slate-900 rounded-xl border border-slate-800/80 space-y-3 leading-relaxed">
              <div className="flex gap-2 items-center text-[10px] text-slate-500 border-b border-slate-950 pb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="ml-2 font-mono text-emerald-400">https://{enabled ? customDomain : "dashboard.curatorloop.app"}</span>
              </div>

              <div className="space-y-1.5">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Simulated Platform Title banner</p>
                <div className="flex items-center gap-2">
                  <span className="text-xl bg-slate-950 p-1.5 rounded-lg border border-slate-800">{logoUrl}</span>
                  <strong className="text-base text-white">{agencyName}</strong>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Active Theme Signature</p>
                <p className="text-slate-300">
                  Style Template: <strong className="text-pink-400 font-extrabold uppercase">{themeStyle}</strong>
                </p>
                <p className="text-slate-300 text-[11px]">
                  Branding Injection status: <strong className={enabled ? 'text-emerald-400' : 'text-slate-500'}>{enabled ? 'ACTIVE' : 'SIMULATED / BLOCKED'}</strong>
                </p>
              </div>
            </div>

            {saveSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-3 bg-emerald-500/15 border border-emerald-500/20 rounded-xl text-emerald-300 flex items-start gap-2 leading-tight"
              >
                <Check className="w-4 h-4 shrink-0" />
                <div>
                  <p className="font-bold text-[11px]">Branding config saved!</p>
                  <p className="text-[10px] mt-0.5 text-slate-300">Outer navigation colors and agency names have been updated successfully.</p>
                </div>
              </motion.div>
            )}

            <div className="p-3 bg-slate-900/50 border border-slate-800 rounded-xl font-sans text-slate-400 leading-normal text-[11px]">
              <p>
                💡 Custom branding will also change the automated reports sent directly to **Defected Records**, **Sony Music**, and independent sync managers. Ensure your domain mapping record exists inside your registrar dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
