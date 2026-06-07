import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { Playlist, TrackSubmission, AdCampaign, SyncDeal, CreatorRevenueMetrics, ClientThemeConfig } from "./src/types";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Lazy Gemini AI
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// -------------------------------------------------------------
// In-Memory Database State
// -------------------------------------------------------------
let playlists: Playlist[] = [
  {
    id: "p1",
    name: "Summerhouse Sunset Vibes ☀️",
    description: "The official sound of 2026. Micro-genre summerhouse, organic deep house, and coastal chill.",
    coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=400&h=400&q=80",
    followers: 18240,
    genres: ["Summerhouse", "Organic House", "Beach Beats"],
    botScore: 4,
    lastChecked: new Date(Date.now() - 3600000 * 4).toISOString(), // 4h ago
    verifiedPlacementCount: 38,
    isActive: true,
    engagementStats: {
      monthlyListeners: 42300,
      streamRatio: 2.3,
      skipRate: 22,
      saveRate: 14,
    }
  },
  {
    id: "p2",
    name: "Tokyo Neo-Phonk Heat 🏎️",
    description: "High-octane energetic drift driving beats, gaming phonk, and rapid bass lines.",
    coverUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&h=400&q=80",
    followers: 47900,
    genres: ["Phonk", "Hardstyle Phonk", "Cyber Drift"],
    botScore: 45, // High spike anomaly to show off detection
    lastChecked: new Date(Date.now() - 3600000 * 12).toISOString(),
    verifiedPlacementCount: 112,
    isActive: true,
    engagementStats: {
      monthlyListeners: 154000,
      streamRatio: 4.1,
      skipRate: 48, // Suspicious
      saveRate: 5,  // Suspiciously low for massive streams
    }
  },
  {
    id: "p3",
    name: "Subliminal Lofi Coffee Hour ☕",
    description: "Warm cassette dusty beats for developers, students, and slow rainy days.",
    coverUrl: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=400&h=400&q=80",
    followers: 7850,
    genres: ["Lofi Hip Hop", "Bedroom Beats", "Jazzhop"],
    botScore: 2,
    lastChecked: new Date().toISOString(),
    verifiedPlacementCount: 15,
    isActive: true,
    engagementStats: {
      monthlyListeners: 18200,
      streamRatio: 1.8,
      skipRate: 12,
      saveRate: 28, // High love!
    }
  }
];

let submissions: TrackSubmission[] = [
  {
    id: "sub-1",
    title: "Gliding on Sunset",
    artist: "DJ Marina",
    label: "Spinnin' Records API Hub",
    labelLogo: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=80&h=80&q=80",
    coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=150&h=150&q=80",
    budget: 150,
    escrowStatus: "escrow_locked",
    submittedAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
    isrc: "USSP12600109",
    spotifyId: "6e8SgfeA14fveU87",
    targetPlaylistId: "p1",
    durationMs: 174000,
    verificationLogs: ["Submissions received via API Webhook", "Funds authorized", "Escrow successfully locked ($150 USD)"]
  },
  {
    id: "sub-2",
    title: "Overdrive Drift",
    artist: "NightForce",
    label: "Defected Indie Syndicate",
    labelLogo: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=80&h=80&q=80",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=150&h=150&q=80",
    budget: 250,
    escrowStatus: "pending_review",
    submittedAt: new Date(Date.now() - 3600000 * 3).toISOString(), // 3 hours ago
    isrc: "GBIND2611749",
    spotifyId: "1pSFjeS73fs93uH",
    targetPlaylistId: "p2",
    durationMs: 142000,
    verificationLogs: ["Direct Label API submission (Defected)", "Anti-bot check passed", "Awaiting curator review approval"]
  },
  {
    id: "sub-3",
    title: "Washed Out Clouds",
    artist: "Lo-Fi Dreamer",
    label: "A2IM Collective Portal",
    labelLogo: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=80&h=80&q=80",
    coverUrl: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=150&h=150&q=80",
    budget: 80,
    escrowStatus: "released",
    submittedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    isrc: "USAMA2600234",
    spotifyId: "4lofi8h3dfG34",
    targetPlaylistId: "p3",
    durationMs: 185000,
    verificationLogs: [
      "Label placement requested",
      "Escrow locked ($80.00)",
      "Curator approved track into playlist",
      "Auto-crawler verified track live via Spotify API (ISRC valid)",
      "Payout released to curator wallet"
    ]
  }
];

let adCampaigns: AdCampaign[] = [
  {
    id: "c-1",
    title: "Summerhouse 2026 TikTok Loop",
    platform: "tiktok",
    templateType: "Dual Screen Split-Frame",
    microGenre: "Summerhouse",
    dailyBudget: 20,
    durationDays: 14,
    status: "active",
    spent: 80,
    followersGained: 460,
    clicks: 1850,
    ctr: 3.8,
    conversionRate: 24.8,
    reinvestmentRate: 50,
    createdAt: new Date(Date.now() - 3600000 * 96).toISOString() // 4 days ago
  },
  {
    id: "c-2",
    title: "Phonk Hyper-Targeted Meta Story",
    platform: "meta",
    templateType: "Dynamic Soundwave Post",
    microGenre: "Tokyo Drift Phonk",
    dailyBudget: 35,
    durationDays: 10,
    status: "active",
    spent: 245,
    followersGained: 1210,
    clicks: 4890,
    ctr: 5.2,
    conversionRate: 24.7,
    reinvestmentRate: 75,
    createdAt: new Date(Date.now() - 3600000 * 168).toISOString() // 7 days ago
  }
];

let syncDeals: SyncDeal[] = [
  {
    id: "sync-1",
    project: "Arcane Series OST Intro Teaser",
    company: "Riot Games & Netflix",
    songTitle: "Volcano Ignition",
    artistName: "Cinder & Phonk King",
    payout: 1800,
    status: "payout_released",
    date: "2026-05-15"
  },
  {
    id: "sync-2",
    project: "F1 2026 Game Menu Soundtrack",
    company: "EA Sports",
    songTitle: "Nitrous Gaze",
    artistName: "NightForce",
    payout: 3500,
    status: "escrow_active",
    date: "2026-06-02"
  },
  {
    id: "sync-3",
    project: "Grand Theft Auto VI Ambient Radio Sync",
    company: "Rockstar Games",
    songTitle: "Neon Ocean Drive (Ambient VIP)",
    artistName: "Oceanic Wave",
    payout: 12000,
    status: "negotiation",
    date: "2026-06-06"
  }
];

let revenueMetrics: CreatorRevenueMetrics = {
  creatorPayForStreams: 1450.25,
  syncLicensingEarnings: 1800.00,
  submissionReviewEarnings: 680.00,
  totalWithdrawable: 1800.00 + 1450.25 + 680.00 - 325.00, // minus ad spend
  monthlyTrend: [
    { month: "Jan", submissions: 320, sync: 0, creatorStreams: 890 },
    { month: "Feb", submissions: 480, sync: 1200, creatorStreams: 1120 },
    { month: "Mar", submissions: 550, sync: 800, creatorStreams: 1240 },
    { month: "Apr", submissions: 610, sync: 1500, creatorStreams: 1390 },
    { month: "May", submissions: 680, sync: 1800, creatorStreams: 1450 }
  ]
};

let themeConfig: ClientThemeConfig = {
  agencyName: "Neon Pulse Agency",
  themeStyle: "neon-vibe",
  logoUrl: "⚡",
  customDomain: "hub.neonpulse.agency",
  primaryColor: "#FF007F",
  secondaryColor: "#00F0FF",
  enabled: false
};

// -------------------------------------------------------------
// REST API REST Endpoints
// -------------------------------------------------------------

// Fetch Playlists
app.get("/api/playlists", (req, res) => {
  res.json(playlists);
});

// Update Playlist (e.g. toggle active/inactive)
app.patch("/api/playlists/:id", (req, res) => {
  const { id } = req.params;
  const index = playlists.findIndex(p => p.id === id);
  if (index !== -1) {
    playlists[index] = { ...playlists[index], ...req.body };
    res.json(playlists[index]);
  } else {
    res.status(404).json({ error: "Playlist not found" });
  }
});

// Fetch Submissions
app.get("/api/submissions", (req, res) => {
  res.json(submissions);
});

// Actions for Submissions (Accept Review, lock escrow)
app.post("/api/submissions/:id/accept", (req, res) => {
  const { id } = req.params;
  const index = submissions.findIndex(s => s.id === id);
  if (index !== -1) {
    const sub = submissions[index];
    sub.escrowStatus = "escrow_locked";
    sub.verificationLogs.push(`Accepted by curator at ${new Date().toLocaleTimeString()}`);
    sub.verificationLogs.push(`Proceeding with escrow lock: $${sub.budget} USD held safely`);
    res.json(sub);
  } else {
    res.status(404).json({ error: "Submission not found" });
  }
});

// Direct reject / refund submission
app.post("/api/submissions/:id/reject", (req, res) => {
  const { id } = req.params;
  const index = submissions.findIndex(s => s.id === id);
  if (index !== -1) {
    const sub = submissions[index];
    sub.escrowStatus = "refunded";
    sub.verificationLogs.push(`Rejected by Curator/API rules.`);
    sub.verificationLogs.push(`Escrow released. Budget returned of $${sub.budget} to Label API balance`);
    res.json(sub);
  } else {
    res.status(404).json({ error: "Submission not found" });
  }
});

// Trigger Escrow Verification Live check via Mock Spotify API Crawler
app.post("/api/submissions/:id/verify", (req, res) => {
  const { id } = req.params;
  const index = submissions.findIndex(s => s.id === id);
  if (index !== -1) {
    const sub = submissions[index];
    sub.escrowStatus = "verifying";
    sub.verificationLogs.push(`Triggering live crawler verification...`);

    // Simulate looking up Spotify API catalog and matching ISRC or code
    setTimeout(() => {
      // Let's pretend we checked and verified it live!
      sub.escrowStatus = "released";
      sub.verificationLogs.push(`Spotify API crawler response: ISRC code '${sub.isrc}' resides in slot #14 of playlist.`);
      sub.verificationLogs.push(`Verification criteria verified: LIVE.`);
      sub.verificationLogs.push(`Releasing escrow funds: $${sub.budget} USD deposited to Curator's wallet.`);
      
      // Update revenues
      revenueMetrics.submissionReviewEarnings += sub.budget;
      revenueMetrics.totalWithdrawable += sub.budget;

      const pIndex = playlists.findIndex(p => p.id === sub.targetPlaylistId);
      if (pIndex !== -1) {
        playlists[pIndex].verifiedPlacementCount += 1;
        playlists[pIndex].lastChecked = new Date().toISOString();
      }
    }, 1500);

    res.json({ success: true, message: "Verification started", track: sub });
  } else {
    res.status(404).json({ error: "Submission not found" });
  }
});

// Label API Direct Post Simulation
app.post("/api/labels/submit", (req, res) => {
  const { title, artist, label, budget, targetPlaylistId, genre, isrc } = req.body;
  if (!title || !artist || !targetPlaylistId || !budget) {
    return res.status(400).json({ error: "Missing required submission fields" });
  }

  const newSub: TrackSubmission = {
    id: `sub-${Date.now()}`,
    title,
    artist,
    label: label || "Direct Label API Feed",
    coverUrl: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=150&h=150&q=80",
    budget: Number(budget),
    escrowStatus: "pending_review",
    submittedAt: new Date().toISOString(),
    isrc: isrc || `US${Math.random().toString(36).substring(2, 7).toUpperCase()}26${Math.floor(10000 + Math.random() * 90000)}`,
    targetPlaylistId,
    durationMs: 180000,
    verificationLogs: [
      "Submited instantly via Label direct programmatic API",
      "Authenticity signature signed and validated",
      "Awaiting curator escrow confirmation"
    ]
  };

  submissions.unshift(newSub);
  res.status(201).json({ success: true, message: "Webhook accepted", trackingId: newSub.id });
});

// Ad campaigns management
app.get("/api/campaigns", (req, res) => {
  res.json(adCampaigns);
});

app.post("/api/campaigns/create", (req, res) => {
  const { title, platform, targetPlaylist, microGenre, dailyBudget, durationDays, autoReinvest } = req.body;

  const campaign: AdCampaign = {
    id: `c-${Date.now()}`,
    title: title || `${microGenre} targeted ad launch`,
    platform: platform || "meta",
    templateType: "Dynamic Audio Swipe",
    microGenre: microGenre || "Summerhouse",
    dailyBudget: Number(dailyBudget) || 10,
    durationDays: Number(durationDays) || 7,
    status: "active",
    spent: 0,
    followersGained: 0,
    clicks: 0,
    ctr: 0,
    conversionRate: 0,
    reinvestmentRate: autoReinvest ? 50 : 0,
    createdAt: new Date().toISOString()
  };

  adCampaigns.unshift(campaign);

  // Deduct initial budget from totalWithdrawable if they are using loop
  revenueMetrics.totalWithdrawable = Math.max(0, revenueMetrics.totalWithdrawable - (campaign.dailyBudget * 2));

  res.status(201).json(campaign);
});

// Creator stats
app.get("/api/revenue", (req, res) => {
  res.json(revenueMetrics);
});

// Custom branding configuration (White-Label)
app.get("/api/whitelabel", (req, res) => {
  res.json(themeConfig);
});

app.post("/api/whitelabel", (req, res) => {
  themeConfig = { ...themeConfig, ...req.body };
  res.json(themeConfig);
});

// Sync deal endpoints
app.get("/api/sync", (req, res) => {
  res.json(syncDeals);
});

app.post("/api/sync/submit", (req, res) => {
  const { project, company, songTitle, artistName, payout } = req.body;
  const newSync: SyncDeal = {
    id: `sync-${Date.now()}`,
    project,
    company,
    songTitle,
    artistName,
    payout: Number(payout) || 500,
    status: "negotiation",
    date: new Date().toISOString().split("T")[0]
  };
  syncDeals.unshift(newSync);
  res.status(201).json(newSync);
});

// -------------------------------------------------------------
// SERVER-SIDE GEMINI API LOGIC
// -------------------------------------------------------------

// 1. AI bot check / pattern analysis (F-7.1)
app.post("/api/ai/analyze-bot", async (req, res) => {
  const { playlistName, followers, skipRate, saveRate, streamRatio, details } = req.body;

  const targetName = playlistName || "Tokyo Phonk Heat";
  const numFollowers = followers || 47900;
  const capSkipRate = skipRate || 48;
  const capSaveRate = saveRate || 5;
  const capRatio = streamRatio || 4.1;

  const isBotted = capSkipRate > 35 || capSaveRate < 8;

  const prompt = `You are an elite music streaming data analyst specialized in Spotify anti-fraud and stream farm detection.
Analyze the following playlist telemetry for indicators of artificial inflation or fake play generation.

Playlist Name: "${targetName}"
Followers: ${numFollowers}
Skip Rate: ${capSkipRate}% (Normal range: 15-30%)
Save-to-Stream Rate: ${capSaveRate}% (Normal range: 12-30% on organic viral playlists)
Streams/Listener Ratio: ${capRatio} streams daily (Normal range: 1.2-2.5)
Additional notes: ${details || "None"}

Respond with highly professional, actionable feedback in clean JSON.
Generate unique insights specific to these stats (including anomalies, threat index, skip rate analysis, save rate critique, and 3 specific steps for remediating or clearing the flag to remain compliant with Spotify Terms of Service).

The JSON output MUST STRICTLY match this schema:
{
  "playlistName": "string",
  "threatIndex": number, // an integer from 0 to 100 corresponding to bot likelihood
  "verdict": "string", // "Low Risk" / "Moderate Suspicion" / "Critical Bot Risk"
  "anomalySummary": "string", // 1 line summary of the suspicious findings
  "behaviorAnalysis": {
    "skipRateVerdict": "string",
    "saveRateVerdict": "string",
    "retentionVerdict": "string"
  },
  "remediationSteps": ["string", "string", "string"], // 3 separate steps
  "curatorScoreCard": "string" // a message summarizing their health score
}`;

  const ai = getAI();
  if (!ai) {
    // Return excellent mock JSON when offline or Gemini API is not configured
    const simulatedResponse = {
      playlistName: targetName,
      threatIndex: isBotted ? 78 : 6,
      verdict: isBotted ? "Critical Bot Risk" : "Clean / Healthy",
      anomalySummary: isBotted 
        ? "Extremely high track skip rate and disproportionately low user library additions indicate stream automation/farm playback."
        : "Healthy engagement pattern. Smooth organic retention, strong library addition ratios, and steady daily stream counts.",
      behaviorAnalysis: {
        skipRateVerdict: isBotted 
          ? `Skip rate of ${capSkipRate}% suggests bot scripts checking slots repeatedly or high user annoyance with bad tracks.`
          : `Perfect organic skip rate showing high listener alignment with track curation.`,
        saveRateVerdict: isBotted 
          ? `Save rate of ${capSaveRate}% is catastrophically low for ${numFollowers} followers, reflecting lack of real humans.`
          : `Listener love is strong. People are actively adding these tunes to their personal playlists.`,
        retentionVerdict: isBotted
          ? "Repeated loops from singular IP blocks detected."
          : "Highly diverse listener origins."
      },
      remediationSteps: [
        "Audit immediate list of submissions from indie API hubs and isolate labels targeting 'Phonk Hardstyle' specifically.",
        "Clear low-retention tracks from unknown contributors to restore the organic playlist catalog.",
        "Submit a clean-log certificate through CuratorLoop's automated Spotify API compliance portal to reset algorithmic trust."
      ],
      curatorScoreCard: isBotted 
        ? "Action Recommended: A 78% Threat Index risks playlist deletion or API scope restrictions. Address suspicious submissions instantly."
        : "Excellent work, curator! Maintain your focus on organic growth channels. You qualify for our White-Label tier."
    };

    return res.json(simulatedResponse);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            playlistName: { type: Type.STRING },
            threatIndex: { type: Type.INTEGER },
            verdict: { type: Type.STRING },
            anomalySummary: { type: Type.STRING },
            behaviorAnalysis: {
              type: Type.OBJECT,
              properties: {
                skipRateVerdict: { type: Type.STRING },
                saveRateVerdict: { type: Type.STRING },
                retentionVerdict: { type: Type.STRING }
              },
              required: ["skipRateVerdict", "saveRateVerdict", "retentionVerdict"]
            },
            remediationSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            curatorScoreCard: { type: Type.STRING }
          },
          required: ["playlistName", "threatIndex", "verdict", "anomalySummary", "behaviorAnalysis", "remediationSteps", "curatorScoreCard"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Bot Check Error:", error);
    res.status(500).json({ error: "Failed to generate AI analysis", message: error.message });
  }
});

// 2. AI Ad Generator / Campaign Recommender (F-6.6)
app.post("/api/ai/ad-recommender", async (req, res) => {
  const { platform, microGenre, budget } = req.body;

  const targetPlatform = platform || "tiktok";
  const genre = microGenre || "Summerhouse";
  const numBudget = budget || 20;

  const prompt = `You are a viral social media growth hacker specializing in TikTok, Meta, and Google ads for Gen-Z music styles in 2026.
Suggest an ad strategy and creative content for a curator promoting their playlist.

Platform Selected: ${targetPlatform.toUpperCase()}
Target Micro-Genre: ${genre}
Daily Budget: $${numBudget} USD

Provide output in JSON format with specific, youthful, vibrant styling. Include custom target interest keywords and punchy, attention-grabbing hooks targeting the 18-35 age group.

The JSON output MUST STRICTLY match this schema:
{
  "campaignName": "string",
  "recommendedTargeting": {
    "ageRange": "string",
    "locationClusters": ["string", "string"],
    "interests": ["string", "string", "string"]
  },
  "viralCreativeHooks": ["string", "string"], // 2 dynamic high-energy hooks/captions
  "creativeDirection": "string", // Visual guidelines for the ad (e.g. video script idea, split screen loop)
  "projectedCpa": "string", // cost per follower acquisition, e.g. "$0.04 - $0.08"
  "automatedAdvice": "string" // dynamic growth strategy note
}`;

  const ai = getAI();
  if (!ai) {
    // Return excellent mock JSON when offline or Gemini API is not configured
    const simulatedAd = {
      campaignName: `${genre} Growth Engine (${targetPlatform.toUpperCase()})`,
      recommendedTargeting: {
        ageRange: "18-28 (Gen Z Hyper-focused)",
        locationClusters: ["United Kingdom", "Netherlands", "Berlin Clubs", "USA Coastal Metro"],
        interests: [`${genre} music`, "Sublime beats", "Ibiza Boiler Room", "Underground Sync Beats"]
      },
      viralCreativeHooks: [
        `POV: You discover the hyper-niche ${genre} track playlist that's taking over East London. 🤫☀️`,
        `My toxic trait is listening to this specific summerhouse loop for 14 hours straight on repeat. 🌴`
      ],
      creativeDirection: "A quick 7-second high-contrast split video. Upper half: A blurry sunset beach club with crowd vibes. Lower half: A glowing phone showing the user hitting the Spotify Follow icon. Synchronize with high-bpm drops.",
      projectedCpa: "$0.05 - $0.12 per follower",
      automatedAdvice: `Excellent choice. Reinvesting 50% of direct label review payouts from Sony and Spinnin' into this ${targetPlatform} campaign creates an autoloop of growth. High viral velocity predicted for this genre!`
    };

    return res.json(simulatedAd);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            campaignName: { type: Type.STRING },
            recommendedTargeting: {
              type: Type.OBJECT,
              properties: {
                ageRange: { type: Type.STRING },
                locationClusters: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                interests: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["ageRange", "locationClusters", "interests"]
            },
            viralCreativeHooks: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            creativeDirection: { type: Type.STRING },
            projectedCpa: { type: Type.STRING },
            automatedAdvice: { type: Type.STRING }
          },
          required: ["campaignName", "recommendedTargeting", "viralCreativeHooks", "creativeDirection", "projectedCpa", "automatedAdvice"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Gemini ad recommender error:", error);
    res.status(500).json({ error: "Failed to generate AI ad advice", message: error.message });
  }
});


// Serve static files in production OR apply Vite middleware in dev
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite server in development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Use vite's connect instance as middleware
    app.use(vite.middlewares);
  } else {
    console.log("Serving static build from /dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server fully operational on http://0.0.0.0:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error("Failed to start server", err);
});
