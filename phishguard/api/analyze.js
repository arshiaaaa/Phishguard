export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email } = req.body;

  if (!email || typeof email !== "string") {
    return res.status(400).json({ error: "Email content is required" });
  }

  const prompt = `You are a cybersecurity analyst specializing in phishing detection. Analyze this email and return ONLY valid JSON (no markdown, no explanation outside JSON).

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
      "explanation": "<2-3 sentence explanation of this threat type and why it's dangerous>",
      "tip": "<one concrete, actionable tip employees should remember>"
    }
  ]
}

Rules:
- threat_score: 0=completely safe, 100=definite phishing
- Include 2-5 flags covering what you found (or didn't find)
- Include 2-4 training modules relevant to the threats detected
- If the email looks legitimate, still explain what made it trustworthy as training
- Be specific about what you found in THIS email, not generic advice`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await response.json();
    const text = data.content?.map((b) => b.text || "").join("") || "";

    // Parse JSON from response
    let parsed;
    try {
      const jsonMatch = text.match(/```json\n?([\s\S]*?)\n?```/) || text.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch?.[1] || jsonMatch?.[0]);
    } catch {
      return res.status(500).json({ error: "Failed to parse analysis response" });
    }

    return res.status(200).json(parsed);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Analysis failed" });
  }
}
