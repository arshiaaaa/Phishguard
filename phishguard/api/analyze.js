module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email } = req.body;

  if (!email || typeof email !== "string") {
    return res.status(400).json({ error: "Email content is required" });
  }

  const prompt = `You are a cybersecurity analyst specializing in phishing detection. Analyze this email and return ONLY valid JSON with no markdown, no code fences, no explanation — just the raw JSON object.

Email to analyze:
---
${email}
---

Return this exact JSON structure:
{
  "threat_score": <0-100 integer>,
  "flags": [
    {
      "category": "<short category name e.g. SENDER SPOOFING>",
      "description": "<clear explanation of what was found>",
      "severity": "<high|medium|low>"
    }
  ],
  "summary": "<2-3 sentence plain-English verdict>",
  "training_modules": [
    {
      "title": "<training topic title>",
      "explanation": "<2-3 sentence explanation of this threat type and why it is dangerous>",
      "tip": "<one concrete, actionable tip employees should remember>"
    }
  ]
}

Rules:
- threat_score: 0=completely safe, 100=definite phishing
- Include 2-5 flags covering what you found (or did not find)
- Include 2-4 training modules relevant to the threats detected
- If the email looks legitimate, still explain what made it trustworthy as training
- Be specific about what you found in THIS email, not generic advice
- Return ONLY the JSON object, nothing else`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 1000, temperature: 0.1 },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini error:", JSON.stringify(data));
      return res.status(500).json({ error: "AI service error. Please try again." });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    // Robustly extract JSON from whatever Gemini returns
    let parsed;
    try {
      // Try 1: strip all code fences and parse directly
      let clean = text
        .replace(/^```(?:json)?/gm, "")
        .replace(/^```/gm, "")
        .trim();
      parsed = JSON.parse(clean);
    } catch {
      try {
        // Try 2: find the first { ... } block
        const match = text.match(/\{[\s\S]*\}/);
        if (match) parsed = JSON.parse(match[0]);
      } catch {
        console.error("Raw Gemini text:", text);
        return res.status(500).json({ error: "Failed to parse analysis response" });
      }
    }

    if (!parsed) {
      return res.status(500).json({ error: "Empty analysis response" });
    }

    return res.status(200).json(parsed);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Analysis failed" });
  }
}
