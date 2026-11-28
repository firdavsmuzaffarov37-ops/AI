export const AI_FEATURES = [
  {
    id: "chat",
    title: "AI Chat",
    shortTitle: "AI Chat",
    description: "Chat with an intelligent AI assistant.",
    badge: "Nova 4.0",
    route: "Chat",
    icon: "MessageSquare",
    gradient: ["#6366F1", "#8B5CF6"],
    glow: "rgba(99, 102, 241, 0.35)",
  },
  {
    id: "research",
    title: "Deep Research",
    shortTitle: "Research",
    description: "Research topics and generate detailed reports.",
    badge: "Multi-Source",
    route: "DeepResearch",
    icon: "Sparkles",
    gradient: ["#2563EB", "#06B6D4"],
    glow: "rgba(37, 99, 235, 0.35)",
  },
  {
    id: "image",
    title: "AI Image Generator",
    shortTitle: "Image Gen",
    description: "Generate creative images from text prompts.",
    badge: "Vision HD",
    route: "ImageGenerator",
    icon: "Image",
    gradient: ["#9333EA", "#EC4899"],
    glow: "rgba(168, 85, 247, 0.35)",
  },
  {
    id: "notes",
    title: "AI Notes",
    shortTitle: "AI Notes",
    description: "Save and organize important notes.",
    badge: "Smart Sync",
    route: "Notes",
    icon: "NotebookPen",
    gradient: ["#F59E0B", "#F97316"],
    glow: "rgba(249, 115, 22, 0.35)",
  },
  {
    id: "writer",
    title: "AI Writer",
    shortTitle: "AI Writer",
    description: "Generate articles, descriptions, and other content.",
    badge: "Studio",
    route: "Writer",
    icon: "PenTool",
    gradient: ["#059669", "#06B6D4"],
    glow: "rgba(16, 185, 129, 0.32)",
  },
  {
    id: "translator",
    title: "AI Translator",
    shortTitle: "Translator",
    description: "Translate between multiple languages.",
    badge: "12+ Langs",
    route: "Translator",
    icon: "Languages",
    gradient: ["#7C3AED", "#3B82F6"],
    glow: "rgba(124, 58, 237, 0.35)",
  },
];

export const QUICK_PROMPTS = [
  "Design a 30-day go-to-market plan for an AI productivity app",
  "Summarize the biggest breakthroughs in edge AI & neural hardware",
  "Write a futuristic landing page hero headline & pitch",
  "Explain transformer attention mechanisms in plain English",
];

export const INITIAL_CONVERSATIONS = [
  {
    id: "conv-1",
    title: "Orbyte 2.0 Product Launch Strategy",
    category: "Strategy",
    updatedAt: "2m ago",
    messages: [
      {
        id: "m-101",
        role: "user",
        text: "Help me structure a high-impact product launch sequence for Orbyte AI 2.0 targeting startup founders and creators.",
        timestamp: "14:28",
      },
      {
        id: "m-102",
        role: "assistant",
        text: "Here is a precision 3-phase launch architecture designed to maximize momentum and organic sharing:\n\n1. **Ignition Teaser (Days 1–5)**\n• Release a 45-second motion reel showcasing live voice-to-note synthesis and 3D ambient intelligence.\n• Open a private founding-member waitlist with instant referral skips.\n\n2. **Flagship Launch Day (Day 6)**\n• Publish an interactive sandbox demo where visitors test AI Chat, Deep Research, and Image Generation in under 15 seconds.\n• Coordinate creator walkthrough threads highlighting real workflow time savings.\n\n3. **Retention Flywheel (Days 7–30)**\n• Launch weekly template packs inside AI Notes & AI Writer.\n• Surface personalized productivity recaps right inside the user dashboard.\n\nWould you like me to draft the launch keynote script or email sequence next?",
        timestamp: "14:29",
      },
    ],
  },
  {
    id: "conv-2",
    title: "Glassmorphic Design System Tokens",
    category: "Design",
    updatedAt: "1h ago",
    messages: [
      {
        id: "m-201",
        role: "user",
        text: "What opacity and blur levels create the cleanest dark-mode glassmorphism cards without sacrificing text legibility?",
        timestamp: "13:10",
      },
      {
        id: "m-202",
        role: "assistant",
        text: "For ultra-clean dark-navy glassmorphism with WCAG-friendly contrast:\n\n• **Surface Fill**: `rgba(255, 255, 255, 0.06)` to `0.09` over a deep `#050816` backdrop.\n• **Specular Border**: `1px solid rgba(255, 255, 255, 0.14)` with a slightly brighter top highlight edge.\n• **Backdrop Blur**: `18px–24px` (`intensity={28}` on native BlurView) to diffuse aurora gradients smoothly.\n• **Typography Contrast**: Keep primary body text at `#F8FAFC` and secondary metadata at `#94A3B8`.\n\nThis preserves the frosted depth while keeping reading effortless on both desktop and mobile screens.",
        timestamp: "13:11",
      },
    ],
  },
  {
    id: "conv-3",
    title: "Weekly Engineering Standup Notes",
    category: "Productivity",
    updatedAt: "Yesterday",
    messages: [
      {
        id: "m-301",
        role: "user",
        text: "Turn these raw bullets into a crisp executive update: voice dictation latency cut by 42%, mobile bottom tab shipped, dark/light tokens unified.",
        timestamp: "Yesterday",
      },
      {
        id: "m-302",
        role: "assistant",
        text: "**Weekly Engineering Highlights**\n\n• **Performance**: Reduced end-to-end voice capture latency by **42%**, delivering near-instant transcription feedback.\n• **Mobile Experience**: Shipped responsive floating bottom navigation optimized for iOS and Android viewports.\n• **Design Architecture**: Unified light and dark theme tokens across all core surfaces, cutting styling drift to zero.\n\n**Next Priority**: Expand multi-language translation coverage and offline note sync.",
        timestamp: "Yesterday",
      },
    ],
  },
  {
    id: "conv-4",
    title: "Quantum Computing Explained Simply",
    category: "Research",
    updatedAt: "2 days ago",
    messages: [
      {
        id: "m-401",
        role: "user",
        text: "Give me a memorable 30-second analogy for qubits and superposition.",
        timestamp: "2 days ago",
      },
      {
        id: "m-402",
        role: "assistant",
        text: "Think of a **classical bit** as a coin lying flat on a table — it is strictly heads (`1`) or tails (`0`).\n\nA **qubit in superposition** is like that same coin spinning rapidly in mid-air: until you catch it (measure it), it holds a rich blend of both possibilities simultaneously. When you link multiple spinning coins together through **entanglement**, quantum algorithms can explore vast solution spaces in parallel — solving molecular simulation and optimization puzzles that would take classical supercomputers millennia.",
        timestamp: "2 days ago",
      },
    ],
  },
];

export const INITIAL_NOTES = [
  {
    id: "note-1",
    title: "Orbyte AI Q4 Vision & Roadmap",
    content:
      "Prioritize zero-friction voice capture, contextual memory across AI Chat and AI Notes, and sub-second Deep Research synthesis. Target 99.95% uptime and seamless mobile-to-desktop continuity.",
    tag: "Product",
    accent: "#7C3AED",
    pinned: true,
    updatedAt: "Today, 14:15",
    aiSummary: "Core Q4 focus: ambient voice capture, cross-module memory, and real-time research speed.",
  },
  {
    id: "note-2",
    title: "Design Critique — Spatial Glass UI",
    content:
      "Ambient radial aurora lighting softens dark navy backgrounds and establishes strong hierarchy around the central AI assistant. Ensure every interactive element provides instant visual feedback on press and hover.",
    tag: "Design",
    accent: "#3B82F6",
    pinned: true,
    updatedAt: "Today, 11:40",
    aiSummary: "Use soft radial aurora halos + tactile micro-interactions for premium spatial depth.",
  },
  {
    id: "note-3",
    title: "Investor Pitch Key Metrics",
    content:
      "Monthly active teams up 3.4x quarter-over-quarter. Average user runs 19 AI workflows per week across Chat, Notes, and Deep Research. Net retention stands at 134% among Pro workspaces.",
    tag: "Strategy",
    accent: "#F97316",
    pinned: false,
    updatedAt: "Yesterday",
    aiSummary: "Strong growth signal: 3.4x MAU expansion, 19 weekly workflows/user, 134% net retention.",
  },
  {
    id: "note-4",
    title: "Multilingual Expansion Checklist",
    content:
      "Prepare localized onboarding prompts and formality-aware translation models for Japanese, German, Spanish, French, and Korean launch markets.",
    tag: "Meeting",
    accent: "#10B981",
    pinned: false,
    updatedAt: "Nov 23",
    aiSummary: "5 priority localization markets queued with formality-aware AI translation.",
  },
];

export const GALLERY_ARTWORKS = [
  {
    id: "img-1",
    prompt: "Rain-soaked cyberpunk metropolis at night with glowing violet and electric-blue holographic towers and reflective streets",
    style: "Cyberpunk Neon",
    aspectRatio: "1:1",
    resolution: "2048 × 2048",
    createdAt: "10m ago",
    favorite: true,
    source: require("../../assets/images/gallery-cyber-city.jpg"),
  },
  {
    id: "img-2",
    prompt: "Floating refractive crystalline glass sculpture suspended in a purple, cyan, and gold deep-space nebula with volumetric light beams",
    style: "3D Octane",
    aspectRatio: "1:1",
    resolution: "2048 × 2048",
    createdAt: "1h ago",
    favorite: true,
    source: require("../../assets/images/gallery-cosmic-nebula.jpg"),
  },
  {
    id: "img-3",
    prompt: "Organic white and frosted-glass architectural pavilion overlooking a serene twilight ocean with subtle electric-blue ambient lighting",
    style: "Minimalist Glass",
    aspectRatio: "1:1",
    resolution: "2048 × 2048",
    createdAt: "3h ago",
    favorite: false,
    source: require("../../assets/images/gallery-ai-architecture.jpg"),
  },
  {
    id: "img-4",
    prompt: "Bioluminescent translucent crystal orchids and glowing indigo-gold butterflies inside a futuristic dark-glass terrarium",
    style: "Holographic Macro",
    aspectRatio: "1:1",
    resolution: "2048 × 2048",
    createdAt: "Yesterday",
    favorite: false,
    source: require("../../assets/images/gallery-botanical.jpg"),
  },
];

export const INITIAL_RESEARCH_REPORTS = [
  {
    id: "rep-1",
    topic: "Autonomous Multi-Agent AI Workflows in Enterprise Productivity",
    depth: "Deep Synthesis",
    createdAt: "Today, 12:30",
    readTime: "4 min read",
    confidence: "96%",
    sourcesCount: 18,
    summary:
      "Multi-agent orchestration has transitioned from experimental prototypes into core knowledge-work infrastructure. Organizations deploying coordinated specialist agents (research, drafting, verification, and note synthesis) report a 54% reduction in cycle time on complex analytical deliverables while preserving human-in-the-loop oversight.",
    findings: [
      {
        title: "Specialization Outperforms Monolithic Prompts",
        detail:
          "Splitting research, critique, and synthesis across dedicated workflow stages cuts hallucination rates by 61% compared to single-pass generation.",
        metric: "-61% errors",
      },
      {
        title: "Voice-First Capture Drives Daily Habit",
        detail:
          "Teams using ambient voice notes combined with automatic task extraction log 2.8× more structured insights than keyboard-only workspaces.",
        metric: "2.8× capture",
      },
      {
        title: "Unified Memory Graph as Competitive Moat",
        detail:
          "Cross-referencing past conversations, saved notes, and documents creates compounding personalization over the first 30 days of usage.",
        metric: "+48% retention",
      },
    ],
    recommendations: [
      "Embed lightweight one-click actions (Summarize, Save to Notes, Translate) directly inside every AI output card.",
      "Expose transparent progress indicators during multi-step research so users trust how insights were synthesized.",
      "Pair mobile-first voice capture with desktop deep-work views for seamless cross-device continuity.",
    ],
    sources: [
      "Stanford HAI — 2026 Enterprise AI Index",
      "MIT Sloan — Human-Agent Collaboration Study",
      "Orbyte Neural Labs — Multimodal Latency Benchmark",
      "Gartner — Future of Ambient Workspaces Report",
    ],
  },
];

export const LANGUAGES = [
  { code: "uz", name: "O'zbekcha", native: "O'zbek tili", short: "UZ" },
  { code: "ru", name: "Русский", native: "Русский язык", short: "RU" },
  { code: "en", name: "English", native: "English", short: "EN" },
  { code: "es", name: "Spanish", native: "Español", short: "ES" },
  { code: "fr", name: "French", native: "Français", short: "FR" },
  { code: "de", name: "German", native: "Deutsch", short: "DE" },
  { code: "ja", name: "Japanese", native: "日本語", short: "JA" },
  { code: "ko", name: "Korean", native: "한국어", short: "KO" },
  { code: "zh", name: "Chinese", native: "中文", short: "ZH" },
  { code: "it", name: "Italian", native: "Italiano", short: "IT" },
  { code: "pt", name: "Portuguese", native: "Português", short: "PT" },
  { code: "ar", name: "Arabic", native: "العربية", short: "AR" },
  { code: "hi", name: "Hindi", native: "हिन्दी", short: "HI" },
];

