exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: { ...headers, Allow: "POST" }, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const apiKey = process.env.SAPLING_API_KEY;
  if (!apiKey) {
    return { statusCode: 503, headers, body: JSON.stringify({ error: "Grammar checker is not configured yet." }) };
  }

  let input;
  try {
    input = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Request body must be valid JSON." }) };
  }

  const text = typeof input.text === "string" ? input.text.trim() : "";
  if (!text) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Please provide text to check." }) };
  }
  if (text.length > 4000) {
    return { statusCode: 413, headers, body: JSON.stringify({ error: "Please send up to 4,000 characters at a time." }) };
  }

  const allowedLanguages = new Set(["auto", "en", "de", "el", "es", "fr", "it", "jp", "ko", "nl", "pl", "pt", "sv", "tl", "zh"]);
  const lang = allowedLanguages.has(input.lang) ? input.lang : "auto";

  try {
    const response = await fetch("https://api.sapling.ai/api/v1/edits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: apiKey, text, lang, auto_apply: true })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { statusCode: response.status === 429 ? 429 : 502, headers, body: JSON.stringify({ error: response.status === 429 ? "Grammar checker limit reached. Please try again later." : "Grammar checking service could not complete the request." }) };
    }

    return { statusCode: 200, headers, body: JSON.stringify({ edits: data.edits || [], correctedText: data.applied_text || text, language: data.lang || lang }) };
  } catch {
    return { statusCode: 502, headers, body: JSON.stringify({ error: "Could not reach the grammar checking service. Please try again." }) };
  }
};
