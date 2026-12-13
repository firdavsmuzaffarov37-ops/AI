module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const openaiKey =
    process.env.OPENAI_API_KEY ||
    process.env.CHATGPT_API_KEY ||
    process.env.EXPO_PUBLIC_OPENAI_API_KEY ||
    "";
  const geminiKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.EXPO_PUBLIC_GEMINI_API_KEY ||
    "";
  const claudeKey =
    process.env.ANTHROPIC_API_KEY ||
    process.env.CLAUDE_API_KEY ||
    process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ||
    "";
  const grokKey =
    process.env.XAI_API_KEY ||
    process.env.GROK_API_KEY ||
    process.env.EXPO_PUBLIC_XAI_API_KEY ||
    "";
  const groqKey =
    process.env.GROQ_API_KEY ||
    process.env.EXPO_PUBLIC_GROQ_API_KEY ||
    "";

  // Health check endpoint (returns only true/false, never exposes keys)
  if (req.method === "GET") {
    return res.status(200).json({
      ok: true,
      configured: {
        chatgpt: Boolean(openaiKey),
        gemini: Boolean(geminiKey),
        claude: Boolean(claudeKey),
        grok: Boolean(grokKey),
        groq: Boolean(groqKey),
      },
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  let body = req.body || {};
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const {
    brain = "auto",
    systemPrompt = "",
    history = [],
    prompt = "",
    image = null,
  } = body;

  const cleanPrompt = String(prompt || "").trim();
  if (!cleanPrompt && !image) {
    return res.status(400).json({ ok: false, error: "Empty prompt" });
  }

  const safeHistory = (Array.isArray(history) ? history : [])
    .filter((m) => m && (m.content || m.text))
    .slice(-8)
    .map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content || m.text),
    }));

  const errors = [];

  const tryOpenAI = async () => {
    if (!openaiKey) return null;
    const userContent = image
      ? [
          { type: "text", text: cleanPrompt || "Analyze this image" },
          { type: "image_url", image_url: { url: image } },
        ]
      : cleanPrompt;
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          ...safeHistory,
          { role: "user", content: userContent },
        ],
        temperature: 0.7,
      }),
    });
    if (!r.ok) {
      errors.push(`openai:${r.status}`);
      return null;
    }
    const d = await r.json();
    return d?.choices?.[0]?.message?.content?.trim() || null;
  };

  const tryGemini = async () => {
    if (!geminiKey) return null;
    const parts = [{ text: cleanPrompt || "Analyze this image" }];
    if (typeof image === "string") {
      const m = image.match(/^data:([^;]+);base64,(.+)$/);
      if (m) parts.push({ inlineData: { mimeType: m[1], data: m[2] } });
    }
    const contents = safeHistory.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    contents.push({ role: "user", parts });

    const geminiModels = [
      "gemini-2.5-flash",
      "gemini-2.0-flash",
      "gemini-2.0-flash-lite",
      "gemini-1.5-flash",
    ];
    for (const modelId of geminiModels) {
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
          }),
        }
      );
      if (r.ok) {
        const d = await r.json();
        const txt = d?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (txt) return txt;
      } else {
        errors.push(`gemini(${modelId}):${r.status}`);
      }
    }
    return null;
  };

  const tryClaude = async () => {
    if (!claudeKey) return null;
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": claudeKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-haiku-latest",
        max_tokens: 1024,
        system: systemPrompt,
        messages: [...safeHistory, { role: "user", content: cleanPrompt }],
      }),
    });
    if (!r.ok) {
      errors.push(`claude:${r.status}`);
      return null;
    }
    const d = await r.json();
    return d?.content?.[0]?.text?.trim() || null;
  };

  const tryGrok = async () => {
    if (!grokKey) return null;
    const r = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${grokKey}`,
      },
      body: JSON.stringify({
        model: "grok-2-latest",
        messages: [
          { role: "system", content: systemPrompt },
          ...safeHistory,
          { role: "user", content: cleanPrompt },
        ],
        temperature: 0.7,
      }),
    });
    if (!r.ok) {
      errors.push(`grok:${r.status}`);
      return null;
    }
    const d = await r.json();
    return d?.choices?.[0]?.message?.content?.trim() || null;
  };

  const tryGroq = async () => {
    if (!groqKey) return null;
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          ...safeHistory,
          { role: "user", content: cleanPrompt },
        ],
        temperature: 0.7,
      }),
    });
    if (!r.ok) {
      errors.push(`groq:${r.status}`);
      return null;
    }
    const d = await r.json();
    return d?.choices?.[0]?.message?.content?.trim() || null;
  };

  const runners = {
    chatgpt: [tryOpenAI, tryGemini, tryClaude, tryGrok, tryGroq],
    gemini: [tryGemini, tryOpenAI, tryClaude, tryGrok, tryGroq],
    claude: [tryClaude, tryOpenAI, tryGemini, tryGrok, tryGroq],
    grok: [tryGrok, tryOpenAI, tryGemini, tryClaude, tryGroq],
    auto: [tryGemini, tryOpenAI, tryClaude, tryGrok, tryGroq],
  };

  const chain = runners[brain] || runners.auto;
  for (const fn of chain) {
    try {
      const reply = await fn();
      if (reply) {
        return res.status(200).json({ ok: true, reply });
      }
    } catch (e) {
      errors.push(e?.message || "err");
    }
  }

  return res.status(503).json({
    ok: false,
    error: "No working server-side AI provider",
    details: errors,
  });
};
