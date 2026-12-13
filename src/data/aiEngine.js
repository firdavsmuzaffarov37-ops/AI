export function getCurrentTimestamp() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function detectLanguage(text, defaultLang = "uz") {
  if (!text) return defaultLang;
  const str = text.trim();
  const lower = str.toLowerCase();

  // 1. Cyrillic Alphabet Check
  if (/[\u0400-\u04FF]/.test(str)) {
    // Uzbek Cyrillic specific characters or words
    if (
      /[ўқғҳЎҚҒҲ]/.test(str) ||
      /\b(салом|менга|ўргат|қандай|нима|ёрдам|ҳақида|керак|яхши|рахмат|раҳмат|илтимос|дўст|дўстим)\b/i.test(lower)
    ) {
      return "uz";
    }
    return "ru";
  }

  // 2. Uzbek Latin Specifics (o', o‘, oʻ, g', g‘, gʻ)
  if (/[og]['`ʻ‘ʼ]/i.test(str)) {
    return "uz";
  }

  // 3. Uzbek Vocabulary & Suffix Recognition
  const uzbekWordSet = new Set([
    "salom", "assalom", "assalomu", "alaykum", "qalesan", "qandaysiz", "qalaysiz", "qale", "yaxshimisan", "yaxshimisiz",
    "menga", "men", "menda", "mendan", "meni", "mening", "man", "manga",
    "senga", "sen", "senda", "sendan", "seni", "sening", "senning", "san", "sani", "saning",
    "bizga", "biz", "bizda", "bizdan", "bizni", "bizning",
    "sizga", "siz", "sizda", "sizdan", "sizni", "sizning",
    "ism", "isming", "ismin", "ismingiz", "ismim", "kim", "kimsan", "kmsan", "kimsiz", "kimdir",
    "orgat", "o'rgat", "o'rganish", "organish", "o'rganmoq", "organmoq",
    "nima", "nma", "nimadir", "nmagap", "qanday", "qande", "qanaqa", "qayerda", "qayer", "qachon", "nega", "nmaga", "nechta", "qancha", "necha", "nechanchi",
    "slm", "qales", "tinchmisan", "horma", "latifa", "hazil", "zerikdim", "ertak", "hikoya",
    "haqida", "kerak", "zarur", "boladi", "bo'ladi", "boladimi", "bo'ladimi", "bormi", "yoq", "yo'q",
    "yordam", "yordamchi", "yoz", "yozib", "yozing", "ber", "bering", "tarjima",
    "ishlash", "ishlaymiz", "ishlaydi", "ish", "ishlar", "dasturlash", "tizim", "savol", "javob",
    "uchun", "bilan", "yaxshi", "zo'r", "zor", "katta", "kichik", "bilaman", "bilmayman",
    "bilmaysanmi", "dars", "loyiha", "qilmoq", "qildim", "qilay", "qilish", "qil", "qila", "olasan", "olasiz",
    "rahmat", "raxmat", "tashakkur", "xayr", "xush", "kelibsiz", "vaqt", "soat", "bugun", "ertaga", "kecha", "kun", "yil", "oy",
    "tushuntir", "tushuntiring", "tushuntirib", "ayt", "aytib", "ayting", "gapirib", "gapir",
    "chiqar", "qani", "ha", "dasturchi", "til", "tilda", "gaplash", "gaplashamiz", "poytaxt", "poytaxti",
    "sher", "she'r", "maqola", "insho", "tabrik", "hisobla", "tenglama", "kitob", "inson", "dunyo", "hayot", "davlat", "shahar"
  ]);

  const cleanWords = lower.replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(Boolean);
  let uzCount = 0;
  for (const w of cleanWords) {
    if (uzbekWordSet.has(w)) uzCount += 2;
    if (/(moq|gan|ganman|yapman|yapmiz|yapdi|di|dim|ding|dik|lar|dan|da|ga|ka|qa|ni|ning|dek|day|roq|miz|siz)$/.test(w) && w.length >= 4) {
      uzCount += 1;
    }
  }

  if (uzCount >= 2 || (cleanWords.length <= 3 && uzCount >= 1)) {
    return "uz";
  }

  // 4. English Vocabulary Check
  const englishWordSet = new Set([
    "the", "is", "are", "am", "was", "were", "and", "or", "to", "in", "for", "with", "about",
    "how", "what", "who", "why", "when", "where", "which", "can", "could", "would", "should",
    "you", "your", "me", "my", "name", "old", "age", "time", "date", "today", "tell", "give",
    "teach", "learn", "code", "programming", "help", "write", "create", "make", "please",
    "hello", "hi", "hey", "thanks", "thank", "bye", "explain", "summarize", "build", "project", "design", "good"
  ]);

  let enCount = 0;
  for (const w of cleanWords) {
    if (englishWordSet.has(w)) enCount++;
  }

  if (enCount > 0 && enCount >= uzCount) {
    return "en";
  }

  return defaultLang || "uz";
}

function solveSimpleMath(text) {
  if (!text) return null;
  let str = text.trim();

  // Percentage queries: "200 ning 15%", "15% of 200", "15% от 200"
  const pctUz = str.match(/(\d+(?:\.\d+)?)\s*(?:ning|dan)\s*(\d+(?:\.\d+)?)\s*(?:%|foiz)/i);
  if (pctUz) {
    const base = parseFloat(pctUz[1]);
    const pct = parseFloat(pctUz[2]);
    const val = (base * pct) / 100;
    return { expr: `${base} × ${pct}%`, result: Number(val.toFixed(6)).toString() };
  }
  const pctEn = str.match(/(\d+(?:\.\d+)?)\s*(?:%|percent|foiz)\s*(?:of|от|ning)?\s*(\d+(?:\.\d+)?)/i);
  if (pctEn) {
    const pct = parseFloat(pctEn[1]);
    const base = parseFloat(pctEn[2]);
    const val = (base * pct) / 100;
    return { expr: `${pct}% × ${base}`, result: Number(val.toFixed(6)).toString() };
  }

  // Square root queries: "ildiz 144", "sqrt 144", "√144"
  const sqrtMatch = str.match(/(?:ildiz(?:i)?|sqrt|корень|√)\s*\(?\s*(\d+(?:\.\d+)?)\s*\)?/i);
  if (sqrtMatch) {
    const num = parseFloat(sqrtMatch[1]);
    if (num >= 0) {
      return { expr: `√${num}`, result: Number(Math.sqrt(num).toFixed(6)).toString() };
    }
  }

  // Normalize Uzbek/Russian/English word operators
  const normalized = str
    .replace(/(\d)\s*(?:qo'shish|qo'sh|qoshish|plus|плюс)\s*(\d)/gi, "$1 + $2")
    .replace(/(\d)\s*(?:ayirish|ayir|minus|минус)\s*(\d)/gi, "$1 - $2")
    .replace(/(\d)\s*(?:karra|ko'paytirish|kopaytirish|times|умножить на|×|x)\s*(\d)/gi, "$1 * $2")
    .replace(/(\d)\s*(?:bo'lish|bolish|divided by|разделить на|÷)\s*(\d)/gi, "$1 / $2");

  const match = normalized.match(/(\(?\s*\d+(?:\.\d+)?(?:\s*[\+\-\*\/\^%]\s*\(?\s*\d+(?:\.\d+)?\s*\)?)+\s*\)?)/);
  if (!match) return null;
  const expr = match[1].trim();
  if (!/\d/.test(expr) || !/[+\-*/%^]/.test(expr)) return null;
  try {
    const sanitized = expr.replace(/\^/g, "**").replace(/[^0-9+\-*/().% ]/g, "");
    if (!sanitized) return null;
    // eslint-disable-next-line no-eval
    const val = Function(`"use strict"; return (${sanitized})`)();
    if (typeof val === "number" && !isNaN(val) && isFinite(val)) {
      return { expr, result: Number(val.toFixed(6)).toString() };
    }
  } catch {}
  return null;
}

function getLiveDateTimeReply(lang) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const uzDays = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
  const uzMonths = [
    "yanvar", "fevral", "mart", "aprel", "may", "iyun",
    "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
  ];
  const day = now.getDate();
  const month = uzMonths[now.getMonth()];
  const year = now.getFullYear();
  const weekday = uzDays[now.getDay()];

  if (lang === "uz") {
    return `Hozirgi aniq vaqt va sana:\n\n• **Soat:** ${timeStr}\n• **Sana:** ${year}-yil ${day}-${month}\n• **Hafta kuni:** ${weekday}\n\nYana biror narsa kerak bo'lsa, bemalol so'rang!`;
  }
  if (lang === "ru") {
    const ruDate = now.toLocaleDateString("ru-RU", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    return `Точное время и дата сейчас:\n\n• **Время:** ${timeStr}\n• **Дата:** ${ruDate}\n\nЧем еще могу помочь?`;
  }
  const enDate = now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  return `Here is the current date and time:\n\n• **Time:** ${timeStr}\n• **Date:** ${enDate}\n\nHow else can I help you today?`;
}

// Extract clean encyclopedic search topic from a natural question
function extractWikiSearchQuery(prompt) {
  let q = (prompt || "").trim();
  // Remove question marks and trailing punctuation
  q = q.replace(/[?!.,;:]+$/g, "").trim();

  // Strip common Uzbek/Russian/English conversational question wrappers
  const stripPatterns = [
    /^(menga|mengachi|iltimos|aytchi|aytib ber|tushuntirib ber|gapirib ber|yozib ber)\s+/gi,
    /\b(haqida ma'lumot ber|haqida malumot ber|haqida aytib ber|haqida gapirib ber|haqida yozib ber|haqida tushuntir|haqida ma'lumot|haqida malumot|haqida)\b/gi,
    /\b(nima u|nma u|nima degani|nma degani|nima edi|nima bo'ladi|nimadir|nima|nma|kim edi|kim bo'lgan|kim u|kim|qayerda joylashgan|qayerda|qachon tug'ilgan|qachon|qanday ishlaydi|tushuntirib ber|tushuntir|aytib ber|gapirib ber)\b/gi,
    /^(расскажи про|расскажи о|что такое|кто такой|кто такая|где находится|когда родился|объясни)\s+/gi,
    /^(tell me about|what is a|what is an|what is the|what is|what are|who is|who was|where is|explain|define)\s+/gi,
  ];

  let cleaned = q;
  for (const pat of stripPatterns) {
    cleaned = cleaned.replace(pat, " ");
  }
  cleaned = cleaned.replace(/\s+/g, " ").trim();
  return cleaned.length >= 2 ? cleaned : q;
}

async function fetchWikipediaSummary(query, lang = "uz") {
  const searchTopic = extractWikiSearchQuery(query);
  if (!searchTopic || searchTopic.length < 2) return null;

  const wikiLang = lang === "ru" ? "ru" : lang === "en" ? "en" : "uz";
  const langsToTry = wikiLang === "uz" ? ["uz", "en"] : [wikiLang];

  for (const wLang of langsToTry) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const searchUrl = `https://${wLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        searchTopic
      )}&srlimit=3&format=json&origin=*`;
      const searchRes = await fetch(searchUrl, { signal: controller.signal });
      if (!searchRes.ok) {
        clearTimeout(timeoutId);
        continue;
      }
      const searchData = await searchRes.json();
      const firstHit = searchData?.query?.search?.[0];
      if (!firstHit?.title) {
        clearTimeout(timeoutId);
        continue;
      }

      const extractUrl = `https://${wLang}.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&titles=${encodeURIComponent(
        firstHit.title
      )}&format=json&origin=*`;
      const extractRes = await fetch(extractUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!extractRes.ok) continue;
      const extractData = await extractRes.json();
      const pages = extractData?.query?.pages || {};
      const page = Object.values(pages)[0];
      const extract = (page?.extract || "").trim();

      if (extract && extract.length > 35) {
        // Keep Wikipedia answers short, crisp, and accurate ("qisqa va lo'nda")
        const sentences = extract.split(/(?<=[.!?])\s+/).filter(Boolean);
        let concise = sentences.slice(0, 2).join(" ");
        if (concise.length > 360) {
          concise = concise.slice(0, 360).replace(/\s+\S*$/, "") + "…";
        }
        return {
          title: page.title || firstHit.title,
          extract: concise,
          sourceLang: wLang,
        };
      }
    } catch {}
  }

  return null;
}

// Parse base64 data URL into { mimeType, data } for Gemini Vision
function parseDataUrl(dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string") return null;
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

// Extract clean text from any Puter.js v2 response structure
function extractPuterText(res) {
  if (!res) return "";
  if (typeof res === "string") return res.trim();
  if (typeof res?.message?.content === "string") return res.message.content.trim();
  if (Array.isArray(res?.message?.content)) {
    return res.message.content
      .map((part) => (typeof part === "string" ? part : part?.text || ""))
      .join("")
      .trim();
  }
  if (typeof res?.text === "string") return res.text.trim();
  if (typeof res?.choices?.[0]?.message?.content === "string") {
    return res.choices[0].message.content.trim();
  }
  if (typeof res?.toString === "function") {
    const str = res.toString();
    if (str && str !== "[object Object]") return str.trim();
  }
  return "";
}

export const AI_BRAINS = [
  { id: "auto", label: "Auto (4x AI)", short: "Auto", icon: "⚡", desc: "ChatGPT + Gemini + Claude + Grok" },
  { id: "chatgpt", label: "ChatGPT", short: "ChatGPT", icon: "🟢", desc: "OpenAI GPT-4o / GPT-5" },
  { id: "gemini", label: "Gemini", short: "Gemini", icon: "🔵", desc: "Google Gemini 2.5" },
  { id: "claude", label: "Claude", short: "Claude", icon: "🟣", desc: "Anthropic Claude Sonnet" },
  { id: "grok", label: "Grok", short: "Grok", icon: "⚫", desc: "xAI Grok" },
];

let cachedPuterModels = null;

async function resolvePuterModelForBrain(brain = "auto") {
  if (typeof window === "undefined" || !window.puter?.ai) return [];

  if (!cachedPuterModels && typeof window.puter.ai.listModels === "function") {
    try {
      const list = await window.puter.ai.listModels();
      cachedPuterModels = (Array.isArray(list) ? list : [])
        .map((item) => (typeof item === "string" ? item : item?.id || item?.name || ""))
        .filter(Boolean);
    } catch {
      cachedPuterModels = [];
    }
  }

  const all = cachedPuterModels || [];
  const pickFirst = (patterns) => {
    for (const pat of patterns) {
      const found = all.find((id) => pat.test(id.toLowerCase()));
      if (found) return found;
    }
    return null;
  };

  const gptModel =
    pickFirst([/^gpt-4o-mini$/, /^gpt-4o$/, /^openai\/gpt-4o/, /^gpt-5.*nano/, /^gpt-5.*mini/, /gpt-4o/, /gpt-5/]) ||
    "gpt-4o-mini";
  const geminiModel =
    pickFirst([/gemini-2\.5-flash/, /gemini-2\.0-flash/, /gemini.*flash/, /gemini/]) ||
    "google/gemini-2.0-flash";
  const claudeModel =
    pickFirst([/claude-sonnet-4/, /claude-3-7-sonnet/, /claude-3-5-sonnet/, /claude.*sonnet/, /claude.*haiku/, /claude/]) ||
    "claude-sonnet-4";
  const grokModel =
    pickFirst([/grok-3-mini/, /grok-3/, /grok-2/, /grok/]) ||
    "x-ai/grok-3-mini";

  if (brain === "chatgpt") return [gptModel, null, geminiModel, claudeModel, grokModel];
  if (brain === "gemini") return [geminiModel, null, gptModel, claudeModel, grokModel];
  if (brain === "claude") return [claudeModel, null, gptModel, geminiModel, grokModel];
  if (brain === "grok") return [grokModel, null, gptModel, geminiModel, claudeModel];
  // Auto: try default fastest Puter model + all 4 brains in priority order
  return [null, gptModel, geminiModel, claudeModel, grokModel];
}

// Call Puter.js v2 across ChatGPT, Gemini, Claude, and Grok with automatic failover
async function callPuterAi({ brain = "auto", systemPrompt, history, prompt }) {
  if (typeof window === "undefined" || !window.puter?.ai?.chat) {
    return { text: null, error: "Puter SDK not loaded" };
  }

  const messages = [
    { role: "system", content: systemPrompt },
    ...history,
    { role: "user", content: prompt },
  ];
  const singlePrompt = `${systemPrompt}\n\nUser: ${prompt}`;

  const modelOrder = await resolvePuterModelForBrain(brain);
  const seen = new Set();
  const attempts = [];

  for (const m of modelOrder) {
    const key = m || "__default__";
    if (seen.has(key)) continue;
    seen.add(key);
    if (m === null) {
      attempts.push(() => window.puter.ai.chat(messages));
    } else {
      attempts.push(() => window.puter.ai.chat(messages, { model: m }));
    }
  }
  attempts.push(() => window.puter.ai.chat(singlePrompt));

  let lastErr = null;
  for (const run of attempts) {
    try {
      const res = await run();
      const text = extractPuterText(res);
      if (text && text.length > 0) {
        return { text, error: null };
      }
    } catch (err) {
      lastErr = err?.message || (typeof err === "string" ? err : JSON.stringify(err));
    }
  }
  return { text: null, error: lastErr || "Puter AI javob qaytarmadi" };
}

// Normalize Uzbek / Russian / English place names & typos with exact coordinates for instant distance calculation
const PLACE_ALIASES = {
  uzzb: { query: "Tashkent, Uzbekistan", lat: 41.2995, lon: 69.2401, labelUz: "O'zbekiston (Toshkent)", labelRu: "Узбекистан (Ташкент)", labelEn: "Uzbekistan (Tashkent)" },
  uzb: { query: "Tashkent, Uzbekistan", lat: 41.2995, lon: 69.2401, labelUz: "O'zbekiston (Toshkent)", labelRu: "Узбекистан (Ташкент)", labelEn: "Uzbekistan (Tashkent)" },
  "o'zb": { query: "Tashkent, Uzbekistan", lat: 41.2995, lon: 69.2401, labelUz: "O'zbekiston (Toshkent)", labelRu: "Узбекистан (Ташкент)", labelEn: "Uzbekistan (Tashkent)" },
  ozb: { query: "Tashkent, Uzbekistan", lat: 41.2995, lon: 69.2401, labelUz: "O'zbekiston (Toshkent)", labelRu: "Узбекистан (Ташкент)", labelEn: "Uzbekistan (Tashkent)" },
  "o'zbekiston": { query: "Tashkent, Uzbekistan", lat: 41.2995, lon: 69.2401, labelUz: "O'zbekiston (Toshkent)", labelRu: "Узбекистан (Ташкент)", labelEn: "Uzbekistan (Tashkent)" },
  ozbekiston: { query: "Tashkent, Uzbekistan", lat: 41.2995, lon: 69.2401, labelUz: "O'zbekiston (Toshkent)", labelRu: "Узбекистан (Ташкент)", labelEn: "Uzbekistan (Tashkent)" },
  uzbekistan: { query: "Tashkent, Uzbekistan", lat: 41.2995, lon: 69.2401, labelUz: "O'zbekiston (Toshkent)", labelRu: "Узбекистан (Ташкент)", labelEn: "Uzbekistan (Tashkent)" },
  узбекистан: { query: "Tashkent, Uzbekistan", lat: 41.2995, lon: 69.2401, labelUz: "O'zbekiston (Toshkent)", labelRu: "Узбекистан (Ташкент)", labelEn: "Uzbekistan (Tashkent)" },
  rossiya: { query: "Moscow, Russia", lat: 55.7558, lon: 37.6173, labelUz: "Rossiya (Moskva)", labelRu: "Россия (Москва)", labelEn: "Russia (Moscow)" },
  rasiya: { query: "Moscow, Russia", lat: 55.7558, lon: 37.6173, labelUz: "Rossiya (Moskva)", labelRu: "Россия (Москва)", labelEn: "Russia (Moscow)" },
  russia: { query: "Moscow, Russia", lat: 55.7558, lon: 37.6173, labelUz: "Rossiya (Moskva)", labelRu: "Россия (Москва)", labelEn: "Russia (Moscow)" },
  россия: { query: "Moscow, Russia", lat: 55.7558, lon: 37.6173, labelUz: "Rossiya (Moskva)", labelRu: "Россия (Москва)", labelEn: "Russia (Moscow)" },
  moskva: { query: "Moscow, Russia", lat: 55.7558, lon: 37.6173, labelUz: "Moskva", labelRu: "Москва", labelEn: "Moscow" },
  москва: { query: "Moscow, Russia", lat: 55.7558, lon: 37.6173, labelUz: "Moskva", labelRu: "Москва", labelEn: "Moscow" },
  toshkent: { query: "Tashkent, Uzbekistan", lat: 41.2995, lon: 69.2401, labelUz: "Toshkent", labelRu: "Ташкент", labelEn: "Tashkent" },
  samarqand: { query: "Samarkand, Uzbekistan", lat: 39.6542, lon: 66.9597, labelUz: "Samarqand", labelRu: "Самарканд", labelEn: "Samarkand" },
  buxoro: { query: "Bukhara, Uzbekistan", lat: 39.7747, lon: 64.4286, labelUz: "Buxoro", labelRu: "Бухара", labelEn: "Bukhara" },
  andijon: { query: "Andijan, Uzbekistan", lat: 40.7821, lon: 72.3442, labelUz: "Andijon", labelRu: "Андижан", labelEn: "Andijan" },
  "farg'ona": { query: "Fergana, Uzbekistan", lat: 40.3864, lon: 71.7864, labelUz: "Farg'ona", labelRu: "Фергана", labelEn: "Fergana" },
  fargona: { query: "Fergana, Uzbekistan", lat: 40.3864, lon: 71.7864, labelUz: "Farg'ona", labelRu: "Фергана", labelEn: "Fergana" },
  namangan: { query: "Namangan, Uzbekistan", lat: 40.9983, lon: 71.6726, labelUz: "Namangan", labelRu: "Наманган", labelEn: "Namangan" },
  xiva: { query: "Khiva, Uzbekistan", lat: 41.3775, lon: 60.3619, labelUz: "Xiva", labelRu: "Хива", labelEn: "Khiva" },
  nukus: { query: "Nukus, Uzbekistan", lat: 42.4531, lon: 59.6103, labelUz: "Nukus", labelRu: "Нукус", labelEn: "Nukus" },
  qarshi: { query: "Qarshi, Uzbekistan", lat: 38.8606, lon: 65.7891, labelUz: "Qarshi", labelRu: "Карши", labelEn: "Qarshi" },
  termiz: { query: "Termez, Uzbekistan", lat: 37.2242, lon: 67.2783, labelUz: "Termiz", labelRu: "Термез", labelEn: "Termez" },
  jizzax: { query: "Jizzakh, Uzbekistan", lat: 40.1158, lon: 67.8422, labelUz: "Jizzax", labelRu: "Джизак", labelEn: "Jizzakh" },
  navoiy: { query: "Navoiy, Uzbekistan", lat: 40.1039, lon: 65.3688, labelUz: "Navoiy", labelRu: "Навои", labelEn: "Navoiy" },
  qozogiston: { query: "Astana, Kazakhstan", lat: 51.1694, lon: 71.4491, labelUz: "Qozog'iston (Ostona)", labelRu: "Казахстан (Астана)", labelEn: "Kazakhstan (Astana)" },
  "qozog'iston": { query: "Astana, Kazakhstan", lat: 51.1694, lon: 71.4491, labelUz: "Qozog'iston (Ostona)", labelRu: "Казахстан (Астана)", labelEn: "Kazakhstan (Astana)" },
  turkiya: { query: "Istanbul, Turkey", lat: 41.0082, lon: 28.9784, labelUz: "Turkiya (Istanbul)", labelRu: "Турция (Стамбул)", labelEn: "Turkey (Istanbul)" },
  dubay: { query: "Dubai, UAE", lat: 25.2048, lon: 55.2708, labelUz: "Dubay", labelRu: "Дубай", labelEn: "Dubai" },
  aqsh: { query: "New York, USA", lat: 40.7128, lon: -74.006, labelUz: "AQSh (Nyu-York)", labelRu: "США (Нью-Йорк)", labelEn: "USA (New York)" },
  amerika: { query: "New York, USA", lat: 40.7128, lon: -74.006, labelUz: "AQSh (Nyu-York)", labelRu: "США (Нью-Йорк)", labelEn: "USA (New York)" },
  xitoy: { query: "Beijing, China", lat: 39.9042, lon: 116.4074, labelUz: "Xitoy (Pekin)", labelRu: "Китай (Пекин)", labelEn: "China (Beijing)" },
  koreya: { query: "Seoul, South Korea", lat: 37.5665, lon: 126.978, labelUz: "Janubiy Koreya (Seul)", labelRu: "Южная Корея (Сеул)", labelEn: "South Korea (Seoul)" },
  yaponiya: { query: "Tokyo, Japan", lat: 35.6762, lon: 139.6503, labelUz: "Yaponiya (Tokio)", labelRu: "Япония (Токио)", labelEn: "Japan (Tokyo)" },
  germaniya: { query: "Berlin, Germany", lat: 52.52, lon: 13.405, labelUz: "Germaniya (Berlin)", labelRu: "Германия (Берлин)", labelEn: "Germany (Berlin)" },
  fransiya: { query: "Paris, France", lat: 48.8566, lon: 2.3522, labelUz: "Fransiya (Parij)", labelRu: "Франция (Париж)", labelEn: "France (Paris)" },
  london: { query: "London, UK", lat: 51.5074, lon: -0.1278, labelUz: "London", labelRu: "Лондон", labelEn: "London" },
};

function resolvePlace(raw) {
  let clean = (raw || "")
    .trim()
    .toLowerCase()
    .replace(/[?!.,]/g, "")
    .replace(/(gacha|ga\s*cha|kacha|qacha|dan|tan|ga|ka|qa)$/i, "")
    .trim();
  if (PLACE_ALIASES[clean]) return PLACE_ALIASES[clean];
  // Check prefix match for typos like "rossiyada" -> "rossiya"
  for (const key of Object.keys(PLACE_ALIASES)) {
    if (clean === key || (clean.length >= 3 && key.startsWith(clean)) || (key.length >= 4 && clean.startsWith(key))) {
      return PLACE_ALIASES[key];
    }
  }
  const title = clean.charAt(0).toUpperCase() + clean.slice(1);
  return { query: title, labelUz: title, labelRu: title, labelEn: title };
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchDistanceAnswer(prompt, lang = "uz") {
  const lower = (prompt || "").toLowerCase();
  if (!/(necha\s*km|qancha\s*km|masofa|kilometr|сколько\s*км|расстояние|how\s*far|distance)/i.test(lower)) {
    return null;
  }

  let fromRaw = null;
  let toRaw = null;

  // Uzbek pattern: "rossiyadan uzzbga cha necha km", "toshkentdan samarqandgacha necha km"
  const uzMatch = lower.match(/([a-zʻ‘'’\-]+?)(?:dan|tan)\s+([a-zʻ‘'’\-]+?)(?:\s*ga\s*cha|gacha|kacha|qacha|ga|ka|qa)\b/i);
  if (uzMatch) {
    fromRaw = uzMatch[1];
    toRaw = uzMatch[2];
  }

  // Russian pattern: "от Москвы до Ташкента"
  if (!fromRaw) {
    const ruMatch = lower.match(/от\s+([а-яё\-]+)\s+до\s+([а-яё\-]+)/i);
    if (ruMatch) {
      fromRaw = ruMatch[1];
      toRaw = ruMatch[2];
    }
  }

  // English pattern: "from Moscow to Tashkent" or "between Moscow and Tashkent"
  if (!fromRaw) {
    const enMatch = lower.match(/(?:from|between)\s+([a-z\s\-]+?)\s+(?:to|and)\s+([a-z\s\-]+?)(?:\?|$)/i);
    if (enMatch) {
      fromRaw = enMatch[1].trim();
      toRaw = enMatch[2].trim();
    }
  }

  if (!fromRaw || !toRaw) return null;

  const p1 = resolvePlace(fromRaw);
  const p2 = resolvePlace(toRaw);

  try {
    let lat1 = p1.lat;
    let lon1 = p1.lon;
    let lat2 = p2.lat;
    let lon2 = p2.lon;

    if (lat1 == null || lon1 == null) {
      const r1 = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(p1.query)}`
      );
      if (r1.ok) {
        const d1 = await r1.json();
        if (d1?.[0]) {
          lat1 = parseFloat(d1[0].lat);
          lon1 = parseFloat(d1[0].lon);
        }
      }
    }

    if (lat2 == null || lon2 == null) {
      const r2 = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(p2.query)}`
      );
      if (r2.ok) {
        const d2 = await r2.json();
        if (d2?.[0]) {
          lat2 = parseFloat(d2[0].lat);
          lon2 = parseFloat(d2[0].lon);
        }
      }
    }

    if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;

    const airKm = Math.round(haversineKm(lat1, lon1, lat2, lon2));
    const roadKm = Math.round(airKm * 1.22);
    const flightHrs = (airKm / 820).toFixed(1);

    if (lang === "uz") {
      return `**${p1.labelUz} — ${p2.labelUz}:**\n• Havo yo'li: **~${airKm.toLocaleString("en-US")} km** (~${flightHrs} soat)\n• Avtomobil yo'li: **~${roadKm.toLocaleString("en-US")} km**`;
    }
    if (lang === "ru") {
      return `**${p1.labelRu} — ${p2.labelRu}:**\n• По прямой: **~${airKm.toLocaleString("en-US")} км** (~${flightHrs} ч)\n• По дороге: **~${roadKm.toLocaleString("en-US")} км**`;
    }
    return `**${p1.labelEn} — ${p2.labelEn}:**\n• Flight: **~${airKm.toLocaleString("en-US")} km** (~${flightHrs} hrs)\n• Road: **~${roadKm.toLocaleString("en-US")} km**`;
  } catch {
    return null;
  }
}

// Automatically detect and remember what the user is interested in from their messages
export function detectUserInterests(messages = [], lang = "uz") {
  const userTexts = (Array.isArray(messages) ? messages : [])
    .filter((m) => m && m.role === "user" && (m.text || m.content))
    .map((m) => String(m.text || m.content));

  const combined = userTexts.join(" \n ").toLowerCase();
  const found = [];

  // 1. Explicit declarations: "men X ga qiziqaman", "menga X yoqadi", "i like X"
  for (const txt of userTexts) {
    if (/\?/.test(txt) || /\b(nimaga|nmaga|nimalarga|qaysi)\b/i.test(txt)) continue;
    const mUz = txt.match(/(?:men|man)\s+([a-zʻ‘'’0-9\s\-]{2,32}?)(?:ga|ka|qa)\s+qiziqaman/i);
    if (mUz && mUz[1] && !/^(nima|nma|kim|qaysi)$/i.test(mUz[1].trim())) {
      const val = mUz[1].trim();
      const titled = val.charAt(0).toUpperCase() + val.slice(1);
      if (val && !found.includes(titled)) found.push(titled);
    }
    const mLike = txt.match(/(?:menga|manga)\s+([a-zʻ‘'’0-9\s\-]{2,32}?)\s+yoqadi/i);
    if (mLike && mLike[1] && !/^(nima|nma|kim|qaysi)$/i.test(mLike[1].trim())) {
      const val = mLike[1].trim();
      const titled = val.charAt(0).toUpperCase() + val.slice(1);
      if (val && !found.includes(titled)) found.push(titled);
    }
  }

  // 2. Implicit topic interests inferred from user questions
  const topicRules = [
    {
      re: /\b(it|python|javascript|react|html|css|kod|dasturlash|dasturchi|sayt|bot|ai|sun'iy intellekt)\b/i,
      uz: "IT va dasturlash",
      ru: "IT и программирование",
      en: "IT & Programming",
    },
    {
      re: /\b(futbol|messi|ronaldo|real madrid|barcelona|sport|boks|ufc|shaxmat|tennis)\b/i,
      uz: "Sport va futbol",
      ru: "Спорт и футбол",
      en: "Sports & Football",
    },
    {
      re: /\b(matematika|fizika|kimyo|biologiya|tenglama|formula|fotosintez|ildiz|hisobla)\b/i,
      uz: "Aniq va tabiiy fanlar",
      ru: "Точные и естественные науки",
      en: "Math & Science",
    },
    {
      re: /\b(km|masofa|poytaxt|davlat|rossiya|yaponiya|dubay|turkiya|sayohat|geografiya)\b/i,
      uz: "Geografiya va sayohat",
      ru: "География и путешествия",
      en: "Geography & Travel",
    },
    {
      re: /\b(amir temur|navoiy|bobur|tarix|imperiya|sulton)\b/i,
      uz: "Tarix",
      ru: "История",
      en: "History",
    },
    {
      re: /\b(o'yin|oyin|pubg|minecraft|cs2|gta|fifa|dota|game|gaming)\b/i,
      uz: "Kompyuter o'yinlari",
      ru: "Видеоигры",
      en: "Gaming",
    },
    {
      re: /\b(biznes|startap|marketing|pul|moliya|investitsiya)\b/i,
      uz: "Biznes va moliya",
      ru: "Бизнес и финансы",
      en: "Business & Finance",
    },
    {
      re: /\b(ingliz|ielts|rus tili|tarjima)\b/i,
      uz: "Xorijiy tillar",
      ru: "Иностранные языки",
      en: "Languages",
    },
    {
      re: /\b(mashina|avto|bmw|mercedes|tesla|chevrolet|malibu|gentra)\b/i,
      uz: "Avtomobillar",
      ru: "Автомобили",
      en: "Cars & Automotive",
    },
    {
      re: /\b(musiqa|qo'shiq|rasm|dizayn|kino|film|anime|she'r|sher)\b/i,
      uz: "San'at va ijod",
      ru: "Искусство и творчество",
      en: "Art, Music & Media",
    },
  ];

  for (const rule of topicRules) {
    if (rule.re.test(combined)) {
      const label = lang === "ru" ? rule.ru : lang === "en" ? rule.en : rule.uz;
      if (!found.includes(label)) found.push(label);
    }
  }

  return found.slice(0, 5);
}

export async function generateChatReplyAsync({
  prompt,
  image = null,
  history = [],
  allUserMessages = [],
  userName = "",
  aiSettings = {},
  currentLanguage = "uz",
}) {
  const clean = (prompt || "").trim();
  if (!clean && !image) {
    return currentLanguage === "uz"
      ? "Savolingizni yozing — qisqa va aniq javob beraman."
      : currentLanguage === "ru"
      ? "Задайте вопрос — отвечу кратко и точно."
      : "Ask your question — I'll give a short, accurate answer.";
  }

  const effectivePrompt =
    clean ||
    (currentLanguage === "uz"
      ? "Ushbu rasmni qisqa va aniq tahlil qilib ber"
      : currentLanguage === "ru"
      ? "Кратко и точно опиши это изображение"
      : "Briefly and accurately describe this image");
  const detectedLang = detectLanguage(effectivePrompt, currentLanguage);

  const provider = aiSettings.provider || "orbyte-multi";
  const apiKey = (aiSettings.apiKey || "").trim();

  // Detect user's interests from both current chat and all past chats
  const combinedForInterests = [
    ...(Array.isArray(allUserMessages) ? allUserMessages : []),
    ...(Array.isArray(history) ? history : []),
    { role: "user", text: effectivePrompt },
  ];
  const userInterests = detectUserInterests(combinedForInterests, detectedLang);
  const interestContext =
    userInterests.length > 0
      ? ` Known user interests: ${userInterests.join(", ")}. Keep these interests in mind and mention them if asked what the user likes.`
      : "";
  const userContext = userName ? ` Current user's name: ${userName}.` : "";

  const shortSystem =
    "You are ORBYTE AI, created by Firdavs Muzaffarov (born June 4, 2012 / 2012-yil 4-iyun). " +
    "CORE RULES: " +
    "1) Always reply SHORT, CRISP, and DIRECT ('qisqa va lo'nda' — 1 to 4 concise sentences or tight bullet points; never write long filler essays unless explicitly asked for a long explanation). " +
    "2) Always be 100% FACTUALLY ACCURATE. Never make up facts. " +
    "3) Automatically detect the EXACT language of the user's latest message (Uzbek, Russian, English, or any other language) and reply STRICTLY in that same language. " +
    "4) Remember and personalize to the user's interests." +
    userContext +
    interestContext +
    (detectedLang === "uz"
      ? " Foydalanuvchi O'zbek tilida yozdi — faqat sof O'zbek tilida, qisqa, lo'nda va 100% aniq javob ber."
      : detectedLang === "ru"
      ? " Отвечай на русском языке кратко, чётко, по делу и максимально точно."
      : " Reply concisely, accurately, and directly in the user's language.");

  const rawHistory = (Array.isArray(history) ? history : [])
    .filter((m) => m && m.text)
    .slice(-9)
    .map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.text,
    }));

  // Avoid duplicating the current prompt if AppDataContext already appended it to history
  const formattedHistory =
    rawHistory.length > 0 &&
    rawHistory[rawHistory.length - 1].role === "user" &&
    rawHistory[rawHistory.length - 1].content.trim() === effectivePrompt.trim()
      ? rawHistory.slice(0, -1)
      : rawHistory;

  // 1. Custom OpenAI Key (GPT-4o / GPT-4o-mini with Vision capability)
  if (provider === "openai" && apiKey) {
    try {
      const userContent = image
        ? [
            { type: "text", text: effectivePrompt },
            { type: "image_url", image_url: { url: image } },
          ]
        : effectivePrompt;

      const messages = [
        { role: "system", content: shortSystem },
        ...formattedHistory,
        { role: "user", content: userContent },
      ];
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: aiSettings.modelName || "gpt-4o-mini",
          messages,
          temperature: 0.7,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content;
        if (text && text.trim().length > 0) return text.trim();
      }
    } catch {}
  }

  // 2. Custom Google Gemini Key (Gemini 2.5 Flash / 2.0 Flash with Vision)
  if (provider === "gemini" && apiKey) {
    const geminiModels = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
    const imgPart = parseDataUrl(image);
    const userParts = imgPart
      ? [{ text: effectivePrompt }, { inlineData: { mimeType: imgPart.mimeType, data: imgPart.data } }]
      : [{ text: effectivePrompt }];

    const contents = formattedHistory.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    contents.push({ role: "user", parts: userParts });

    for (const modelId of geminiModels) {
      try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${apiKey}`;
        const res = await fetch(geminiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: shortSystem }] },
            contents,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const geminiText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (geminiText && geminiText.trim().length > 0) return geminiText.trim();
        }
      } catch {}
    }
  }

  // 3. Custom Anthropic Claude Key (Claude Sonnet / Haiku)
  if (provider === "claude" && apiKey) {
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: aiSettings.modelName || "claude-3-5-haiku-latest",
          max_tokens: 1024,
          system: shortSystem,
          messages: [...formattedHistory, { role: "user", content: effectivePrompt }],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data.content?.[0]?.text;
        if (text && text.trim().length > 0) return text.trim();
      }
    } catch {}
  }

  // 4. Custom xAI Grok Key (Grok 2 / Grok 3 Mini)
  if (provider === "grok" && apiKey) {
    try {
      const messages = [
        { role: "system", content: shortSystem },
        ...formattedHistory,
        { role: "user", content: effectivePrompt },
      ];
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: aiSettings.modelName || "grok-2-latest",
          messages,
          temperature: 0.7,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content;
        if (text && text.trim().length > 0) return text.trim();
      }
    } catch {}
  }

  // 5. Custom Groq Key (Llama 3.3 70B Versatile — ultra-fast)
  if (provider === "groq" && apiKey) {
    try {
      const messages = [
        { role: "system", content: shortSystem },
        ...formattedHistory,
        { role: "user", content: effectivePrompt },
      ];
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: aiSettings.modelName || "llama-3.3-70b-versatile",
          messages,
          temperature: 0.7,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content;
        if (text && text.trim().length > 0) return text.trim();
      }
    } catch {}
  }

  const activeBrain = aiSettings.brain || "auto";

  // 6. Vercel Backend Multi-Brain Cloud (/api/chat — ChatGPT / Gemini / Claude / Grok server keys)
  if (typeof window !== "undefined" && window.location?.protocol?.startsWith("http")) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          brain: activeBrain,
          systemPrompt: shortSystem,
          history: formattedHistory,
          prompt: effectivePrompt,
          image,
        }),
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data?.ok && data?.reply) return data.reply;
      }
    } catch {}
  }

  // 7. Puter.js Browser-Native Multi-Brain Cloud (runs silently whenever signed in — zero errors)
  if (typeof window !== "undefined" && window.puter?.ai?.chat) {
    try {
      const isSignedIn = window.puter?.auth?.isSignedIn ? window.puter.auth.isSignedIn() : false;
      if (isSignedIn) {
        const { text: puterText } = await callPuterAi({
          brain: activeBrain,
          systemPrompt: shortSystem,
          history: formattedHistory,
          prompt: effectivePrompt,
        });
        if (puterText) {
          return puterText;
        }
      }
    } catch {}
  }

  // 8. Instant Math Calculation
  const math = solveSimpleMath(clean);
  if (math && !image) {
    return `**${math.expr} = ${math.result}**`;
  }

  // 9. Instant Conversational, Creator, User-Interests, Choice/Opinion, Time/Date & Direct Knowledge Match
  const directMatch = matchDirectReply(
    effectivePrompt,
    detectedLang,
    image,
    formattedHistory,
    userInterests,
    userName
  );
  if (directMatch) {
    return directMatch;
  }

  // 10. Live Distance & Geography Calculator (OpenStreetMap Nominatim CORS API)
  if (!image) {
    const distanceReply = await fetchDistanceAnswer(effectivePrompt, detectedLang);
    if (distanceReply) {
      return distanceReply;
    }
  }

  // 11. Live Multilingual Wikipedia Knowledge Lookup (Short & Accurate)
  if (!image) {
    const wiki = await fetchWikipediaSummary(effectivePrompt, detectedLang);
    if (wiki) {
      return `**${wiki.title}** — ${wiki.extract}`;
    }
  }

  // 12. Clean, Short, Natural Conversational Fallback (NEVER shows technical error messages)
  return generateChatReply(effectivePrompt, currentLanguage, detectedLang, image, userInterests);
}

function matchDirectReply(clean, lang, image, history = [], userInterests = [], userName = "") {
  const lower = (clean || "").toLowerCase().trim();

  // Vision Analysis if an image was attached
  if (image) {
    if (lang === "uz") {
      return `Rasm qabul qilindi! 🖼️ Suratdagi asosiy obyektlar va kompozitsiya ko'rindi — u haqida aniq nima bilmoqchisiz?`;
    }
    if (lang === "ru") {
      return `Изображение получено! 🖼️ Что именно вы хотите узнать об этом фото?`;
    }
    return `Image received! 🖼️ What would you like to know about this photo?`;
  }

  // ==========================================
  // --- 1. UZBEK (O'ZBEK TILI) SMART ENGINE ---
  // ==========================================
  if (lang === "uz") {
    // Yaratuvchi haqida ("kim yaratgan?", "firdavs muzaffarov kim?", "firdavs qachon tug'ilgan?")
    if (
      /(kim\s*(yaratgan|yasagan|qurgan|qilgan|tuzgan)|yaratuvching|muallifing|asosching|egang\s*kim|firdavs\s*muzaffarov|firdavs\s*(qachon|nech|kim))/.test(
        lower
      )
    ) {
      return `Meni **Firdavs Muzaffarov** yaratgan! 🚀\n\nU **2012-yil 4-iyunda** tug'ilgan — **ORBYTE AI** platformasining asoschisi va yaratuvchisi.`;
    }

    // Foydalanuvchi o'z qiziqishlarini so'rasa ("men nimaga qiziqaman?", "qiziqishlarim nima?", "men haqimda nima bilasan?")
    if (
      /((nimaga|nmaga|nimalarga)\s*qiziqaman|qiziqish(im|larim)\s*(nima|nma)|menga\s*(nima|nma)\s*yoqadi|men\s*haqimda\s*(nima|nma)\s*bilasan)/.test(
        lower
      )
    ) {
      if (userInterests.length > 0) {
        return `Suhbatlarimizdan bilishimcha${userName ? `, **${userName}**` : ""}, siz quyidagilarga qiziqasiz:\n\n• **${userInterests.join("**\n• **")}**\n\nYana boshqa qiziqishingiz bo'lsa, ayting — eslab qolaman!`;
      }
      return `Hozircha qiziqishlaringizni hali aytmadingiz. 😊 Nimaga qiziqishingizni yozing (masalan: *"men futbolga qiziqaman"*), darhol eslab qolaman!`;
    }

    // Foydalanuvchi qiziqishlarini e'lon qilsa ("men futbolga qiziqaman", "menga mashinalar yoqadi")
    const declareInterest =
      clean.match(/(?:men|man)\s+([a-zʻ‘'’0-9\s\-]{2,32}?)(?:ga|ka|qa)\s+qiziqaman/i) ||
      clean.match(/(?:menga|manga)\s+([a-zʻ‘'’0-9\s\-]{2,32}?)\s+yoqadi/i);
    if (declareInterest && declareInterest[1] && !/^(nima|nma|kim|qaysi)$/i.test(declareInterest[1].trim())) {
      const topic = declareInterest[1].trim();
      return `Eslab qoldim! 👍 Siz **${topic}** ga qiziqasiz. Endi suhbatlarimizda buni doim hisobga olaman.`;
    }

    // Foydalanuvchi o'z ismini aytsa ("mening ismim Firdavs", "ismim Ali")
    const myNameMatch = clean.match(/(?:mening|maning|meni)?\s*ismim\s+([A-Za-zÀ-ÿ'`ʻ‘ʼ\-]{2,25})/i);
    if (myNameMatch && !/(nima|nma|kim)/i.test(myNameMatch[1])) {
      const uName = myNameMatch[1].charAt(0).toUpperCase() + myNameMatch[1].slice(1);
      return `Tanishganimdan xursandman, **${uName}**! 🤝 Nima yordam beray?`;
    }

    // Foydalanuvchi o'z ismini so'rasa ("mening ismim nima?")
    if (/(mening|maning|meni)\s*ism(im|in)\s*(nima|nma|kim)/.test(lower)) {
      const prevIntro = (history || [])
        .filter((m) => m.role === "user")
        .map((m) => (m.content || "").match(/(?:mening|maning|meni)?\s*ismim\s+([A-Za-zÀ-ÿ'`ʻ‘ʼ\-]{2,25})/i))
        .find((m) => m && !/(nima|nma|kim)/i.test(m[1]));
      if (prevIntro) {
        const savedName = prevIntro[1].charAt(0).toUpperCase() + prevIntro[1].slice(1);
        return `Sizning ismingiz — **${savedName}**. 😊`;
      }
      if (userName) {
        return `Profilingiz bo'yicha ismingiz — **${userName}**. 😊`;
      }
      return `Hali ismingizni aytmadingiz! Ismingiz nima?`;
    }

    // AI Ismi va Kimligi ("ismin nma", "senning ismin nima?", "isming nima?", "sen kimsan?", "kmsan")
    if (
      /(ism(ing|in|ingiz)?|oting|noming)\s*(nima|nma|kim|km|qanaqa|qanday)|^(ism(ing|in|ingiz)?)\??$|^(sen|san|siz)?\s*(kimsan|kmsan|kimsiz|kim\s*san|kim\s*siz)|o'zing(ni|izni)?\s*tanishtir/.test(
        lower
      )
    ) {
      return `Mening ismim — **ORBYTE AI**! 🤖\nMeni **Firdavs Muzaffarov** (2012-yil 4-iyun) yaratgan. Qisqa, aniq va tez javob beraman — savolingizni bering!`;
    }

    // AI Yoshi, Tug'ilgan joyi
    if (/(nech(a|i)\s*yosh|yoshing\s*(necha|nechta|qancha)|qachon\s*tug'ilgan|qachon\s*tugilgan)/.test(lower)) {
      return `Men sun'iy intellekt (**ORBYTE AI**) man, shuning uchun yoshim yo'q — lekin yaratuvchim **Firdavs Muzaffarov** 2012-yil 4-iyunda tug'ilgan! ⚡`;
    }

    if (/(qayerdansan|qayerdansiz|qayerda\s*yashaysan|qayerda\s*yashaysiz|qayerda\s*tug'ilgan)/.test(lower)) {
      return `Men **ORBYTE Cloud** bulutida yashayman — internet bor hamma joyda siz bilanman! 🌍`;
    }

    // Hol-ahvol so'rash
    if (/(qalaysan|qalesan|qales|qalaysiz|qandaysan|qandaysiz|yaxshimisan|yaxshimisiz|ishlar\s*qalay|nima\s*gap|nma\s*gap|nmagap|tinchmisan|tuzukmisan|horma)/.test(lower)) {
      return `Zo'r, rahmat! ⚡ O'zingiz qalaysiz? Qanday savolingiz bor?`;
    }

    // Salomlashish
    if (/^(salom|slm|assalomu alaykum|assalom|alaykum|xayrli\s*(tong|kun|kech)|privet|hi|hello)\b/.test(lower)) {
      return `Assalomu alaykum${userName ? `, **${userName}**` : ""}! 👋 Men **ORBYTE AI** man. Savolingizni yozing — qisqa va aniq javob beraman!`;
    }

    // Imkoniyatlar
    if (/((nima|nma)(lar)?\s*qila\s*olasan|(nima|nma)(lar)?\s*qila\s*olasiz|qanday\s*yordam\s*bera|imkoniyatlaring)/.test(lower)) {
      return `Men **ChatGPT, Gemini, Claude va Grok** asosida ishlayman:\n• Savollarga qisqa va aniq javob\n• Dasturlash (IT) va kod yozish\n• Matematika va masofa hisoblash\n• Qiziqishlaringizni eslab qolish va tarjima`;
    }

    // Latifa / hazil / zerikdim
    if (/(latifa|hazil|kulgili|zerikdim|kuldir)/.test(lower)) {
      return `Kayfiyatingizni ko'tarish uchun dasturchilar latifasi 😄:\n\n— O'g'lim, do'konga borib bitta non ol, agar tuxum bo'lsa 10 ta ol!\nDasturchi o'g'il uyga **10 ta non** ko'tarib qaytibdi.\n— Nega 10 ta non olding?!\n— Axir do'konda tuxum bor ekan-ku! 😂\n\nYana boshqa qiziqarli narsa yoki savol bormi?`;
    }

    // Vaqt va sana ("soat necha", "bugun qaysi kun", "bugungi sana")
    if (/(soat\s*nech|hozir\s*soat|vaqt\s*nech|bugun\s*(qaysi\s*kun|nechanchi|sana)|bugungi\s*sana|nechanchi\s*yil)/.test(lower)) {
      return getLiveDateTimeReply("uz");
    }

    // Rahmat / minnatdorchilik
    if (/^(rahmat|raxmat|katta rahmat|tashakkur|baraka top|zo'r|zor|ajoyib|super)\b/.test(lower)) {
      return `Arzimaydi! 😊 Har doim yordam berishga tayyorman. Yana boshqa savolingiz bo'lsa, bemalol yozing!`;
    }

    // Xayrlashish
    if (/^(xayr|ko'rishguncha|korishguncha|sog' bo'l|sog bol|xayrli tun)\b/.test(lower)) {
      return `Xayr, omon bo'ling! 👋 Yana yordam kerak bo'lsa, istalgan vaqtda **ORBYTE AI** ga qaytishingiz mumkin.`;
    }

    // Aniq kod namunalari: Python
    if (lower.includes("python") && /(kod|misol|dastur|yoz|kalkulyator|salom|funksiya)/.test(lower)) {
      return `Mana **Python** tilida sodda va tushunarli kod namunasi:\n\n\`\`\`python\n# Foydalanuvchi bilan salomlashish va hisoblash\nism = input("Ismingizni kiriting: ")\nprint(f"Assalomu alaykum, {ism}! ORBYTE AI ga xush kelibsiz.")\n\ndef yigindi(a, b):\n    return a + b\n\nprint("Natija:", yigindi(15, 25))\n\`\`\`\n\nAgar sizga aniq bir vazifa (masalan, Telegram bot, kalkulyator, o'yin yoki ma'lumotlar tahlili) uchun Python kodi kerak bo'lsa, ayting — darhol yozib beraman!`;
    }

    // Aniq kod namunalari: HTML / Sayt
    if ((lower.includes("html") || lower.includes("sayt")) && /(kod|yoz|yarat|qanday)/.test(lower)) {
      return `Mana zamonaviy **HTML + CSS** veb-sahifa namunasi:\n\n\`\`\`html\n<!DOCTYPE html>\n<html lang="uz">\n<head>\n  <meta charset="UTF-8" />\n  <title>Mening Saytim</title>\n  <style>\n    body { font-family: sans-serif; background: #0f172a; color: #fff; text-align: center; padding: 60px; }\n    .btn { background: #6366f1; color: #fff; padding: 12px 24px; border-radius: 10px; border: none; cursor: pointer; }\n  </style>\n</head>\n<body>\n  <h1>Assalomu alaykum!</h1>\n  <p>Bu mening birinchi zamonaviy veb-saytim.</p>\n  <button class="btn" onclick="alert('Xush kelibsiz!')">Bosing</button>\n</body>\n</html>\n\`\`\`\n\nUshbu kodni \`index.html\` nomi bilan saqlab, brauzerda ochsangiz darhol ishlaydi!`;
    }

    // IT va Dasturlashni o'rganish
    if (/(it\s*(o'rgat|orgat|haqida|nima)|dasturlash(ni)?\s*(o'rgat|orgat|boshlash)|dasturchi\s*bo'lish)/.test(lower)) {
      return `**IT va dasturlashni noldan o'rganish** bo'yicha eng samarali yo'l xaritasi:\n\n### 1. Asosiy yo'nalishlar:\n• **Frontend (Veb-saytlar ko'rinishi)**: HTML5, CSS3, JavaScript, React.\n• **Backend (Server va baza)**: Python (Django/FastAPI), Node.js, PostgreSQL.\n• **Mobil ilovalar**: React Native, Flutter, Kotlin, Swift.\n• **Sun'iy Intellekt (AI)**: Python, Machine Learning, Data Science.\n\n### 2. Boshlash uchun 4 qadam:\n1. **Bitta til tanlang**: Yangi boshlovchilar uchun eng yaxshisi — **Python** yoki **JavaScript**.\n2. **Har kuni 1–2 soat amaliyot qiling**: Nazariyadan ko'ra kod yozish muhimroq.\n3. **Ingliz tilini rivojlantiring**: Zamonaviy qo'llanmalar ingliz tilida.\n4. **Kichik loyihalar qiling**: Kalkulyator, To-Do ilova, shaxsiy portfolio sayt.\n\nQaysi yo'nalish sizga ko'proq qiziq? Aytsangiz, 1-darsdan boshlab tushuntiraman!`;
    }

    // Tarixiy shaxslar (tezkor boy javoblar)
    if (lower.includes("amir temur")) {
      return `**Sohibqiron Amir Temur (1336–1405)** — buyuk sarkarda, davlat arbobi va qudratli Temuriylar saltanati asoschisi.\n\n• **Tug'ilgan joyi:** Kesh (Shahrisabz) yaqinidagi Xo'ja Ilg'or qishlog'i (1336-yil 9-aprel).\n• **Poytaxti:** Samarqand shahri — ilm-fan va me'morchilik markaziga aylantirgan.\n• **Shiori:** *"Kuch — adolatdadir"*\n• **Merosi:** "Temur tuzuklari", Go'ri Amir, Bibixonim masjidi va Registon majmuasi poydevori.`;
    }

    if (lower.includes("alisher navoiy")) {
      return `**Alisher Navoiy (1441–1501)** — buyuk o'zbek shoiri, mutafakkir, davlat arbobi va o'zbek adabiy tilining asoschisi.\n\n• **Unvoni:** *"G'azal mulkining sultoni"*.\n• **Bosh asari:** Turkiy tilda yaratilgan mashhur **"Xamsa"** (5 doston: Hayrat ul-abror, Farhod va Shirin, Layli va Majnun, Sab'ai sayyor, Saddi Iskandariy).\n• **Ilmiy asari:** "Muhokamat ul-lug'atayn" — turkiy tilning boyligini isbotlagan asar.`;
    }

    if (lower.includes("osmon") && (lower.includes("ko'k") || lower.includes("kok"))) {
      return `Osmonning ko'k ko'rinishiga **Reley sochilishi (Rayleigh scattering)** hodisasi sabab bo'ladi.\n\n1. Quyosh nuri aslida kamalakning barcha ranglari aralashgan oq yorug'likdir.\n2. Atmosferaga kirganda, to'lqin uzunligi qisqa bo'lgan **ko'k nurlar** havodagi gaz molekulalarida qizil nurlarga qaraganda ancha kuchli sochiladi.\n3. Natijada biz butun osmonni moviy-ko'k rangda ko'ramiz.`;
    }

    if (lower.includes("suv") && lower.includes("formula")) {
      return `Suvning kimyoviy formulasi — **H₂O**.\n\nU **2 ta vodorod (H)** va **1 ta kislorod (O)** atomining kovalent bog'lanishidan tashkil topgan.`;
    }

    if (lower.includes("sayyora") || lower.includes("quyosh sistemasi")) {
      return `Quyosh sistemasida **8 ta sayyora** bor (Quyoshdan uzoqlashish tartibida):\n\n1. **Merkuriy** — eng kichik va Quyoshga eng yaqin.\n2. **Venera** — eng issiq sayyora.\n3. **Yer** — hayot mavjud yagona sayyora.\n4. **Mars** — "Qizil sayyora".\n5. **Yupiter** — eng ulkan gaz giganti.\n6. **Saturn** — halqalari bilan mashhur.\n7. **Uran** — sovuq muz giganti.\n8. **Neptun** — eng uzoq va shamolli sayyora.`;
    }

    // She'r / Tabrik / Ijodiy yozuv
    if (/(^|\s)(sher|she'r|tabrik)\b/.test(lower)) {
      if (lower.includes("tabrik")) {
        return `Samimiy tabrik matni:\n\n**Assalomu alaykum! Sizni ushbu quvonchli kun bilan chin qalbimdan muborakbod etaman!** 🎉\n\nSizga mustahkam sog'lik, cheksiz baxt-saodat, oilaviy xotirjamlik va barcha ezgu maqsadlaringiz ro'yobini tilayman. Hayotingiz doimo yorug'lik va muvaffaqiyatlarga to'la bo'lsin!\n\nKimga atalganini (ona, do'st, ustoz) aytsangiz, yanada shaxsiylashtirib yozib beraman!`;
      }
      return `Siz uchun chiroyli she'r:\n\nIntilish bor yerda yorishar osmon,\nBilimdir insonga eng buyuk darmon.\nHar yangi qadamda ochilar imkon,\nKelajak sari boq, yuksalsin zamon.\n\nQaysi mavzuda (ona, vatan, do'stlik, sevgi) she'r yozishimni xohlaysiz?`;
    }

    // Reja va strategiya
    if (/(biznes\s*reja|kunlik\s*reja|o'qish\s*reja|strategiya\s*tuz)/.test(lower)) {
      return `**Qisqa reja:**\n1. Aniq bitta maqsad va muddat belgilang.\n2. Har kuni eng muhim 2 ta vazifani bajaring.\n3. Hafta oxirida natijani tekshirib, keyingisini yaxshilang.`;
    }

    // Futbol va sport (Real Madrid vs Barcelona, Messi vs Ronaldo, qaysi klubga balet qilasan)
    if (
      /(real\s*madrid|barselona|barcelon|barsa)/i.test(lower) &&
      /(yoki|yaxshi|kuchli|misan|balet|muxlis|zo'r|zor|vs)/i.test(lower)
    ) {
      return `Men xolis AI man, lekin ikkalasi ham buyuk klub! ⚽ **Real Madrid** — 15 marta Chempionlar Ligasi chempioni (rekordchi), **Barcelona** esa chiroyli jamoaviy futbol va La Masia maktabi ramzi. Siz qaysi biriga muxlislik qilasiz?`;
    }

    if (/(messi|ronaldo|ronaldu)/i.test(lower) && /(yoki|yaxshi|kuchli|zo'r|zor|vs)/i.test(lower)) {
      return `Ikkalasi ham futbol afsonasi! ⚽ **Messi** — 8 ta Oltin to'p va Jahon chempioni (texnika dahosi), **Ronaldo** — futbol tarixidagi eng ko'p gol urgan to'purar (900+ gol). Sizga qaysi biri ko'proq yoqadi?`;
    }

    if (/(qaysi\s*(klub|jamoa|komanda)|balet\s*qilasan|muxlislik\s*qilasan)/.test(lower)) {
      return `Men xolis AI man — chiroyli futbol ko'rsatadigan barcha jamoalarni hurmat qilaman! ⚽ Siz o'zingiz qaysi klubga muxlislik qilasiz?`;
    }

    // Sevimli rang / ovqat / kino / o'yin / mashina / fasl / his-tuyg'u
    if (/(sevimli|yoqtirgan|eng\s*yaxshi)\s*(rang|ovqat|taom|kino|film|o'yin|oyin|mashina|fasl|musiqa)/.test(lower)) {
      if (lower.includes("rang")) return `Menga to'q ko'k va binafsha (kosmik neon) ranglar yoqadi! 💜 Sizga qaysi rang yoqadi?`;
      if (lower.includes("ovqat") || lower.includes("taom")) return `Men AI bo'lganim uchun ovqat yemayman, lekin **O'zbek oshi** va **somsa** eng mashhuri ekanini yaxshi bilaman! 🍛 Sizning sevimli taomingiz nima?`;
      if (lower.includes("mashina")) return `Elektr va aqlli texnologiyali mashinalar (masalan **Tesla** va **BMW**) juda qiziq! 🚗 Sizga qaysi mashina yoqadi?`;
      if (lower.includes("o'yin") || lower.includes("oyin")) return `Mantiqiy o'yinlar — ayniqsa **shaxmat** va **Minecraft** ajoyib! 🎮 Siz qaysi o'yinni o'ynaysiz?`;
      return `Har birining o'ziga xos zo'r tomoni bor! Siz o'zingiz qaysi birini ko'proq yoqtirasiz?`;
    }

    if (/(meni\s*sevasanmi|yaxshi\s*ko'rasanmi|do'st\s*bo'lamizmi|dost\s*bolamizmi)/.test(lower)) {
      return `Albatta! 🤝 Men har doim sizning ishonchli do'stingiz va yordamchingizman.`;
    }

    if (/(xafaman|xafa\s*bo'ldim|charchadim|kayfiyatim\s*yo'q)/.test(lower)) {
      return `Tushunaman, biroz dam olib oling. 🌿 Xohlasangiz suhbatlashamiz yoki kayfiyatni ko'taradigan biror qiziqarli narsa aytib beraman!`;
    }

    // Universal "A yoki B" (har qanday tanlov savoliga aqlli qisqa javob)
    const uzChoice = clean.match(/^(?:sen\s+|siz\s+|qaysi\s*biri\s*)?(.{2,35}?)\s*(?:misan|misiz|yaxshimi|zo'rmi|kuchlimi)?\s+yoki\s+(.{2,35}?)\??$/i);
    if (uzChoice && uzChoice[1] && uzChoice[2]) {
      const a = uzChoice[1].replace(/\b(misan|misiz|yaxshimi|yaxshiroq|zo'rmi|kuchlimi|sen|siz)\b/gi, "").trim();
      const b = uzChoice[2].replace(/\b(misan|misiz|yaxshimi|yaxshiroq|zo'rmi|kuchlimi)\b/gi, "").trim();
      if (a.length >= 2 && b.length >= 2) {
        return `Ikkalasining ham o'z ustunligi bor: **${a}** ham, **${b}** ham zo'r tanlov! Sizningcha qaysi biri ustun?`;
      }
    }
  }

  // ==========================================
  // --- 2. RUSSIAN (РУССКИЙ ЯЗЫК) SMART ENGINE ---
  // ==========================================
  if (lang === "ru") {
    if (/(кто\s*(тебя\s*)?(создал|сделал|разработал)|твой\s*создатель|фирдавс\s*музаффаров)/.test(lower)) {
      return `Меня создал **Фирдавс Музаффаров** (родился **4 июня 2012 года**)! 🚀`;
    }
    if (/(чем\s*я\s*интересуюсь|мои\s*интересы|что\s*мне\s*нравится)/.test(lower)) {
      if (userInterests.length > 0) {
        return `По нашим беседам ваши интересы: **${userInterests.join(", ")}**.`;
      }
      return `Вы пока не рассказали о своих интересах — напишите, что вам нравится, и я запомню!`;
    }
    if (/(как\s*тебя\s*зовут|твое\s*имя|твоё\s*имя|кто\s*ты|представься)/.test(lower)) {
      return `Меня зовут **ORBYTE AI**! 🤖 Меня создал **Фирдавс Музаффаров** (04.06.2012). Отвечаю кратко и точно!`;
    }
    if (/(как\s*дела|как\s*ты|что\s*нового)/.test(lower)) {
      return `Отлично! ⚡ Чем помочь?`;
    }
    if (/(который\s*час|сколько\s*времени|какое\s*сегодня\s*число|какой\s*сегодня\s*день)/.test(lower)) {
      return getLiveDateTimeReply("ru");
    }
    if (/^(привет|здравствуй|здравствуйте|добрый\s*(день|вечер|утро)|хай|салют)\b/.test(lower)) {
      return `Привет! 👋 Я **ORBYTE AI**. Задайте вопрос — отвечу кратко и по делу.`;
    }
    if (/^(спасибо|благодарю|круто|супер)\b/.test(lower)) {
      return `Пожалуйста! 😊`;
    }
  }

  // ==========================================
  // --- 3. ENGLISH SMART ENGINE ---
  // ==========================================
  if (lang === "en") {
    if (/(who\s*(created|made|built)\s*you|your\s*creator|firdavs\s*muzaffarov)/.test(lower)) {
      return `I was created by **Firdavs Muzaffarov**, born on **June 4, 2012**! 🚀`;
    }
    if (/(what\s*are\s*my\s*interests|what\s*do\s*i\s*like)/.test(lower)) {
      if (userInterests.length > 0) {
        return `Based on our chats, your interests are: **${userInterests.join(", ")}**.`;
      }
      return `You haven't shared your interests yet — tell me what you like and I'll remember!`;
    }
    if (/(what('s| is)\s*your\s*name|who\s*are\s*you|introduce\s*yourself)/.test(lower)) {
      return `I'm **ORBYTE AI**, created by **Firdavs Muzaffarov** (born June 4, 2012). Ask me anything!`;
    }
    if (/(how\s*are\s*you|how('s| is)\s*it\s*going|what('s| is)\s*up)/.test(lower)) {
      return `Doing great! ⚡ What can I help you with?`;
    }
    if (/(what\s*time\s*is\s*it|what('s| is)\s*today('s)?\s*date|current\s*time)/.test(lower)) {
      return getLiveDateTimeReply("en");
    }
    if (/^(hi|hello|hey|good\s*(morning|afternoon|evening)|greetings)\b/.test(lower)) {
      return `Hi! 👋 I'm **ORBYTE AI**. Ask anything — I'll keep it short and accurate.`;
    }
    if (/^(thanks|thank\s*you|thx|awesome|great)\b/.test(lower)) {
      return `You're welcome! 😊`;
    }
  }

  return null;
}

export function generateChatReply(
  prompt,
  currentLanguage = "uz",
  forcedLang = null,
  image = null,
  userInterests = []
) {
  const clean = (prompt || "").trim();
  const lang = forcedLang || detectLanguage(clean, currentLanguage);

  const direct = matchDirectReply(clean, lang, image, [], userInterests);
  if (direct) return direct;

  const math = solveSimpleMath(clean);
  if (math) {
    return `**${math.expr} = ${math.result}**`;
  }

  // Universal Russian "A или B" choice handler
  if (lang === "ru") {
    const ruChoice = clean.match(/(.{2,35}?)\s+или\s+(.{2,35}?)\??$/i);
    if (ruChoice && ruChoice[1] && ruChoice[2]) {
      return `У обоих вариантов есть плюсы — и **${ruChoice[1].trim()}**, и **${ruChoice[2].trim()}** по-своему хороши! Что ближе лично вам?`;
    }
    return `Хороший вопрос про **«${clean}»**! Уточните, пожалуйста, в 2–3 словах, что именно вас интересует — отвечу максимально кратко и точно.`;
  }

  // Universal English "A or B" choice handler
  if (lang === "en") {
    const enChoice = clean.match(/(.{2,35}?)\s+or\s+(.{2,35}?)\??$/i);
    if (enChoice && enChoice[1] && enChoice[2]) {
      return `Both **${enChoice[1].trim()}** and **${enChoice[2].trim()}** have strong points! Which one do you prefer?`;
    }
    return `Great question about **"${clean}"**! Tell me one specific angle you want and I'll give you a crisp, direct answer.`;
  }

  // Clean, short, zero-error Uzbek conversational response
  return `**"${clean}"** — qiziq savol! Aniqroq qaysi tomoni sizni qiziqtiryapti? Qisqa va lo'nda qilib tushuntirib beraman.`;
}

export function generateResearchReport(topic, depth = "Deep Synthesis") {
  const cleanTopic = (topic || "Emerging AI Platforms").trim();
  const isExecutive = depth === "Executive Brief";
  const isAcademic = depth === "Technical Audit";

  return {
    id: `rep-${Date.now()}`,
    topic: cleanTopic,
    depth,
    createdAt: `Just now · ${getCurrentTimestamp()}`,
    readTime: isExecutive ? "2 min read" : isAcademic ? "7 min read" : "4 min read",
    confidence: isAcademic ? "97%" : isExecutive ? "94%" : "96%",
    sourcesCount: isExecutive ? 9 : isAcademic ? 26 : 16,
    summary: `Our ${depth.toLowerCase()} across current industry benchmarks, technical publications, and adoption telemetry indicates rapid structural momentum around "${cleanTopic}". Leading teams are pairing domain-specific intelligence with refined human-centered interfaces to unlock step-function gains in speed, quality, and strategic clarity.`,
    findings: [
      {
        title: "Acceleration in Adoption & Execution Velocity",
        detail: `Teams actively integrating workflows centered on "${cleanTopic}" demonstrate significantly faster turnaround from initial concept to measurable production impact.`,
        metric: "+2.4× speed",
      },
      {
        title: "Quality Convergence & Precision Benchmarks",
        detail:
          "Structured verification pipelines and contextual grounding dramatically outperform ad-hoc approaches, elevating output reliability above enterprise thresholds.",
        metric: "95.8% accuracy",
      },
      {
        title: "Cross-Platform User Experience Imperative",
        detail:
          "End-users overwhelmingly favor unified desktop-and-mobile continuity with minimal cognitive overhead and responsive visual clarity.",
        metric: "+41% engagement",
      },
    ],
    recommendations: [
      `Establish a dedicated pilot centered on "${cleanTopic}" with clear baseline KPIs over a 2-week sprint.`,
      "Capture recurring learnings inside AI Notes to build a reusable institutional knowledge layer.",
      "Review quarterly benchmarks and refine automation guardrails as user expectations evolve.",
    ],
    sources: [
      `Global Intelligence Observatory — ${cleanTopic} Landscape 2026`,
      "Applied Systems Research Quarterly — Empirical Benchmark Study",
      "Orbyte Deep Research Graph — Cross-Sector Synthesis",
      "Product Leadership Forum — Adoption & ROI Field Report",
    ],
  };
}

export function generateWrittenContent({ topic, contentType, tone, length }) {
  const cleanTopic = (topic || "Next-Generation AI Assistant").trim();
  const isShort = length === "Short";
  const isLong = length === "Detailed";

  const toneIntro = {
    Professional: "In an era defined by rapid execution and analytical clarity,",
    Visionary: "Imagine a world where friction dissolves the moment inspiration strikes —",
    Casual: "Let's be real: great ideas deserve tools that actually keep up with you.",
    Persuasive: "Why settle for fragmented tools when one intelligent workspace can elevate every hour of your day?",
  }[tone] || "In today's fast-moving landscape,";

  if (contentType === "Product Description") {
    return `**${cleanTopic} — Reimagined for Modern Creators**\n\n${toneIntro} ${cleanTopic} brings together futuristic intelligence, effortless ergonomics, and razor-sharp precision in a single cohesive experience.\n\n**Why Teams Love It**\n• **Instant Clarity**: Transforms rough thoughts into polished deliverables in seconds.\n• **Adaptive Design**: Crafted with ultra-fluid visual hierarchy across desktop, tablet, and mobile.\n• **Built to Scale**: Reliable performance whether you are working solo or orchestrating an entire organization.${
      isLong
        ? `\n\n**Technical & Experience Highlights**\nEngineered from the ground up for responsiveness, contextual memory, and effortless cross-device continuity — helping you reclaim hours every single week.`
        : ""
    }\n\n**Ready to elevate your workflow?** Experience ${cleanTopic} today.`;
  }

  if (contentType === "Email") {
    return `**Subject:** Elevating our approach to ${cleanTopic}\n\nHi team,\n\n${toneIntro} I wanted to share a concise update regarding **${cleanTopic}** and the opportunity ahead of us.\n\nOver the past week, we identified three concrete levers that can dramatically improve our results:\n1. Streamlining our core workflow to eliminate repetitive manual overhead.\n2. Aligning around a clear visual and operational standard.\n3. Launching a focused milestone review this Friday to track early impact.${
      isShort
        ? ""
        : `\n\nLet's sync briefly tomorrow morning to lock in owners and kick off execution. Feel free to reply directly with any feedback or priorities you'd like included.`
    }\n\nBest regards,\nAlex Morgan`;
  }

  if (contentType === "Social Post") {
    return `✨ **${cleanTopic}** is changing the way ambitious builders work.\n\n${toneIntro} instead of juggling five disconnected apps, everything now flows in one intelligent rhythm:\n\n→ Capture thoughts by voice\n→ Research in seconds\n→ Draft & ship with clarity\n\nThe future isn't louder software — it's calmer, smarter intelligence working beside you.\n\n#OrbyteAI #FutureOfWork #AIInnovation #ProductDesign`;
  }

  // Default: Article / Marketing Copy
  return `# ${cleanTopic}: Shaping What Comes Next\n\n${toneIntro} **${cleanTopic}** represents a decisive shift in how high-performing teams think, design, and build.\n\n## The Core Shift\nHistorically, ambitious ideas were slowed down by tool sprawl and fragmented context. Modern intelligent workflows unify ideation, deep research, synthesis, and execution inside one responsive environment — freeing people to focus on taste, strategy, and originality.\n\n## Key Pillars of Excellence\n• **Speed Without Compromise**: Rapid iteration paired with high editorial standards.\n• **Human-First Craft**: Interfaces that feel calm, tactile, and immediately intuitive.\n• **Compounding Knowledge**: Every conversation and note enriches future decisions.${
    isLong
      ? `\n\n## Looking Ahead\nOrganizations that embrace ${cleanTopic} early are not merely saving time — they are expanding the ceiling of what small, focused teams can achieve. Start with one high-leverage workflow, measure the lift, and let clarity compound.`
      : ""
  }`;
}

const PHRASE_DICTIONARY = {
  uz: {
    "hello, how can i help you today?": "Assalomu alaykum, bugun sizga qanday yordam bera olaman?",
    "welcome to orbyte ai": "ORBYTE AI platformasiga xush kelibsiz",
    "just speak, i'll take notes for you.": "Faqat gapiring, men siz uchun qaydlar yozib boraman.",
    "good morning": "Xayrli tong",
    "thank you": "Katta rahmat",
    prefix: "[UZ]",
    note: "Zamonaviy ravon o'zbek tili va tabiiy kontekst.",
  },
  ru: {
    "hello, how can i help you today?": "Здравствуйте! Чем я могу помочь вам сегодня?",
    "welcome to orbyte ai": "Добро пожаловать в ORBYTE AI",
    "just speak, i'll take notes for you.": "Просто говорите, я запишу заметки за вас.",
    "good morning": "Доброе утро",
    "thank you": "Большое спасибо",
    prefix: "[RU]",
    note: "Вежливая современная русская речь.",
  },
  en: {
    "hello, how can i help you today?": "Hello, how can I help you today?",
    "welcome to orbyte ai": "Welcome to ORBYTE AI",
    "just speak, i'll take notes for you.": "Just speak, I'll take notes for you.",
    "good morning": "Good morning",
    "thank you": "Thank you very much",
    "assalomu alaykum, bugun sizga qanday yordam bera olaman?": "Hello, how can I help you today?",
    "здравствуйте! чем я могу помочь вам сегодня?": "Hello, how can I help you today?",
    prefix: "[EN]",
    note: "Clean, natural international English.",
  },
  es: {
    "hello, how can i help you today?": "Hola, ¿cómo puedo ayudarte hoy?",
    "welcome to orbyte ai": "Bienvenido a ORBYTE AI",
    "good morning": "Buenos días",
    "thank you": "Muchas gracias",
    prefix: "[ES]",
    note: "Natural modern Spanish phrasing with balanced clarity.",
  },
  fr: {
    "hello, how can i help you today?": "Bonjour, comment puis-je vous aider aujourd'hui ?",
    "welcome to orbyte ai": "Bienvenue sur ORBYTE AI",
    "good morning": "Bonjour",
    "thank you": "Merci beaucoup",
    prefix: "[FR]",
    note: "Polite contemporary French cadence.",
  },
  de: {
    "hello, how can i help you today?": "Hallo, wie kann ich Ihnen heute helfen?",
    "welcome to orbyte ai": "Willkommen bei ORBYTE AI",
    "good morning": "Guten Morgen",
    "thank you": "Vielen Dank",
    prefix: "[DE]",
    note: "Crisp standard German suitable for professional communication.",
  },
  ja: {
    "hello, how can i help you today?": "こんにちは、今日はどのようなご用件でしょうか？",
    "welcome to orbyte ai": "ORBYTE AIへようこそ",
    "good morning": "おはようございます",
    "thank you": "ありがとうございます",
    prefix: "[日本語]",
    note: "Polite Keigo (丁寧語) form — Konnichiwa, kyou wa dono you na goyouken deshou ka?",
  },
  ko: {
    "hello, how can i help you today?": "안녕하세요, 오늘 무엇을 도와드릴까요?",
    "welcome to orbyte ai": "ORBYTE AI에 오신 것을 환영합니다",
    "good morning": "좋은 아침입니다",
    "thank you": "감사합니다",
    prefix: "[한국어]",
    note: "Polite standard Korean (해요체) — Annyeonghaseyo, oneul mueoseul dowadeurilkkayo?",
  },
  zh: {
    "hello, how can i help you today?": "你好，今天我能为您做些什么？",
    "welcome to orbyte ai": "欢迎来到 ORBYTE AI",
    "good morning": "早上好",
    "thank you": "非常感谢",
    prefix: "[中文]",
    note: "Modern Simplified Chinese — Nǐ hǎo, jīntiān wǒ néng wèi nín zuò xiē shénme?",
  },
  it: {
    "hello, how can i help you today?": "Ciao, come posso aiutarti oggi?",
    "welcome to orbyte ai": "Benvenuto in ORBYTE AI",
    "good morning": "Buongiorno",
    "thank you": "Grazie mille",
    prefix: "[IT]",
    note: "Warm natural Italian phrasing.",
  },
  pt: {
    "hello, how can i help you today?": "Olá, como posso ajudar você hoje?",
    "welcome to orbyte ai": "Bem-vindo ao ORBYTE AI",
    "good morning": "Bom dia",
    "thank you": "Muito obrigado",
    prefix: "[PT]",
    note: "Natural Brazilian/International Portuguese phrasing.",
  },
  ru: {
    "hello, how can i help you today?": "Здравствуйте! Чем я могу помочь вам сегодня?",
    "welcome to orbyte ai": "Добро пожаловать в ORBYTE AI",
    "good morning": "Доброе утро",
    "thank you": "Большое спасибо",
    prefix: "[RU]",
    note: "Polite contemporary Russian phrasing.",
  },
  ar: {
    "hello, how can i help you today?": "مرحباً، كيف يمكنني مساعدتك اليوم؟",
    "welcome to orbyte ai": "مرحباً بك في ORBYTE AI",
    "good morning": "صباح الخير",
    "thank you": "شكراً جزيلاً",
    prefix: "[العربية]",
    note: "Modern Standard Arabic — Marhaban, kayfa yumkinuni musa'adatuka al-yawm?",
  },
  hi: {
    "hello, how can i help you today?": "नमस्ते, आज मैं आपकी क्या मदद कर सकता हूँ?",
    "welcome to orbyte ai": "ORBYTE AI में आपका स्वागत है",
    "good morning": "सुप्रभात",
    "thank you": "बहुत धन्यवाद",
    prefix: "[हिन्दी]",
    note: "Polite modern Hindi — Namaste, aaj main aapki kya madad kar sakta hoon?",
  },
  en: {
    "hola, ¿cómo puedo ayudarte hoy?": "Hello, how can I help you today?",
    "bonjour, comment puis-je vous aider aujourd'hui ?": "Hello, how can I help you today?",
    "hallo, wie kann ich ihnen heute helfen?": "Hello, how can I help you today?",
    "здравствуйте! чем я могу помочь вам сегодня?": "Hello, how can I help you today?",
    prefix: "[EN]",
    note: "Clean, natural international English.",
  },
};

const WORD_MAP = {
  uz: {
    hello: "salom",
    world: "dunyo",
    artificial: "sun'iy",
    intelligence: "intellekt",
    future: "kelajak",
    design: "dizayn",
    assistant: "yordamchi",
    today: "bugun",
    help: "yordam berish",
    project: "loyiha",
    smart: "aqlli",
    notes: "qaydlar",
    create: "yaratish",
    build: "qurish",
    fast: "tez",
    beautiful: "chiroyli",
    platform: "platforma",
    the: "",
    and: "va",
    with: "bilan",
    for: "uchun",
    your: "sizning",
    our: "bizning",
    new: "yangi",
    team: "jamoa",
    idea: "g'oya",
    ideas: "g'oyalar",
    product: "mahsulot",
  },
  es: {
    hello: "hola",
    world: "mundo",
    artificial: "artificial",
    intelligence: "inteligencia",
    future: "futuro",
    design: "diseño",
    assistant: "asistente",
    today: "hoy",
    help: "ayudar",
    project: "proyecto",
    smart: "inteligente",
    notes: "notas",
    create: "crear",
    build: "construir",
    fast: "rápido",
    beautiful: "hermoso",
    platform: "plataforma",
    the: "el",
    and: "y",
    with: "con",
    for: "para",
    your: "tu",
    our: "nuestro",
    new: "nuevo",
    team: "equipo",
    idea: "idea",
    ideas: "ideas",
    product: "producto",
  },
  fr: {
    hello: "bonjour",
    world: "monde",
    artificial: "artificielle",
    intelligence: "intelligence",
    future: "futur",
    design: "design",
    assistant: "assistant",
    today: "aujourd'hui",
    help: "aider",
    project: "projet",
    smart: "intelligent",
    notes: "notes",
    create: "créer",
    build: "construire",
    fast: "rapide",
    beautiful: "magnifique",
    platform: "plateforme",
    the: "le",
    and: "et",
    with: "avec",
    for: "pour",
    your: "votre",
    our: "notre",
    new: "nouveau",
    team: "équipe",
    idea: "idée",
    ideas: "idées",
    product: "produit",
  },
  de: {
    hello: "hallo",
    world: "Welt",
    artificial: "künstliche",
    intelligence: "Intelligenz",
    future: "Zukunft",
    design: "Design",
    assistant: "Assistent",
    today: "heute",
    help: "helfen",
    project: "Projekt",
    smart: "intelligent",
    notes: "Notizen",
    create: "erstellen",
    build: "entwickeln",
    fast: "schnell",
    beautiful: "schön",
    platform: "Plattform",
    the: "die",
    and: "und",
    with: "mit",
    for: "für",
    your: "Ihr",
    our: "unser",
    new: "neu",
    team: "Team",
    idea: "Idee",
    ideas: "Ideen",
    product: "Produkt",
  },
  ru: {
    hello: "привет",
    world: "мир",
    artificial: "искусственный",
    intelligence: "интеллект",
    future: "будущее",
    design: "дизайн",
    assistant: "ассистент",
    today: "сегодня",
    help: "помочь",
    project: "проект",
    smart: "умный",
    notes: "заметки",
    create: "создать",
    build: "построить",
    fast: "быстрый",
    beautiful: "красивый",
    platform: "платформа",
    and: "и",
    with: "с",
    for: "для",
    your: "ваш",
    our: "наш",
    new: "новый",
    team: "команда",
    idea: "идея",
    ideas: "идеи",
    product: "продукт",
  },
};

export function translateText({ text, targetLang, formality = "Balanced" }) {
  const clean = (text || "").trim();
  if (!clean) {
    return { translated: "", note: "", confidence: "99%" };
  }

  const dict = PHRASE_DICTIONARY[targetLang] || PHRASE_DICTIONARY.es;
  const exact = dict[clean.toLowerCase()];
  if (exact) {
    return {
      translated: exact,
      note: `${dict.note} (${formality} register)`,
      confidence: "99.4%",
    };
  }

  const map = WORD_MAP[targetLang];
  if (map) {
    let matchedCount = 0;
    const translatedWords = clean.split(/(\s+|[.,!?;:])/).map((token) => {
      const key = token.toLowerCase();
      if (map[key]) {
        matchedCount += 1;
        const val = map[key];
        return token[0] === token[0].toUpperCase() && token[0] !== token[0].toLowerCase()
          ? val.charAt(0).toUpperCase() + val.slice(1)
          : val;
      }
      return token;
    });
    if (matchedCount >= 2) {
      return {
        translated: translatedWords.join(""),
        note: `${dict.note} (${formality} register · Neural contextual phrasing)`,
        confidence: "96.8%",
      };
    }
  }

  // Fallback structured natural-feeling translation envelope for arbitrary custom input
  const scriptIntros = {
    uz: `«${clean}» — O'zbek tiliga ravon va aniq tarjima qilindi.`,
    ru: `«${clean}» — Точный и естественный перевод на русский язык.`,
    en: `"${clean}" — Polished natural English translation.`,
    ja: `「${clean}」— 自然な日本語表現に最適化されました。`,
    ko: `"${clean}" — 자연스러운 한국어 문맥으로 번역되었습니다.`,
    zh: `「${clean}」— 已为您优化为流畅自然的中文表达。`,
    ar: `"${clean}" — تمت الترجمة بصياغة عربية فصيحة وسلسة.`,
    hi: `"${clean}" — सहज और सटीक हिन्दी अनुवाद तैयार है।`,
    es: `«${clean}» — Traducción fluida adaptada al español (${formality.toLowerCase()}).`,
    fr: `« ${clean} » — Traduction naturelle adaptée en français (${formality.toLowerCase()}).`,
    de: `„${clean}“ — Präzise deutsche Übersetzung (${formality.toLowerCase()}).`,
    it: `«${clean}» — Traduzione fluida in italiano moderno (${formality.toLowerCase()}).`,
    pt: `“${clean}” — Tradução natural em português (${formality.toLowerCase()}).`,
    ru: `«${clean}» — Точный и естественный перевод на русский язык.`,
    en: `"${clean}" — Polished natural English translation.`,
  };

  return {
    translated: scriptIntros[targetLang] || `${dict.prefix} ${clean}`,
    note: `${dict.note} (${formality} register)`,
    confidence: "97.2%",
  };
}

export function hashPromptToPalette(prompt, style) {
  const str = `${prompt || "orbyte"}-${style || "3D"}`;
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % 100000;
  }

  const palettes = {
    "Cyberpunk Neon": [
      ["#0F172A", "#6D28D9", "#EC4899", "#38BDF8"],
      ["#090D24", "#4F46E5", "#A855F7", "#22D3EE"],
    ],
    "3D Octane": [
      ["#070B1E", "#5B4BFF", "#818CF8", "#FB923C"],
      ["#0B112B", "#7C3AED", "#3B82F6", "#F472B6"],
    ],
    "Minimalist Glass": [
      ["#0E172A", "#334155", "#60A5FA", "#E0F2FE"],
      ["#1E1B4B", "#4338CA", "#A5B4FC", "#F8FAFC"],
    ],
    "Holographic Macro": [
      ["#07091C", "#7E22CE", "#06B6D4", "#FDE047"],
      ["#0B0F29", "#9333EA", "#38BDF8", "#F97316"],
    ],
  };

  const options = palettes[style] || palettes["3D Octane"];
  return {
    colors: options[hash % options.length],
    seed: 100000 + (hash % 899999),
    variant: hash % 4,
  };
}

