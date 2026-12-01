// Prime Assist — Anthropic Claude proxy.
// Keep ANTHROPIC_API_KEY server-side in Netlify environment variables.
// The endpoint stays disabled unless PRIME_ASSIST_AI_ENABLED is exactly "true".
const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: { ...headers, Allow: "POST" }, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  if (process.env.PRIME_ASSIST_AI_ENABLED !== "true") {
    return { statusCode: 503, headers, body: JSON.stringify({ error: "AI assistant is not enabled yet." }) };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  const model = process.env.ANTHROPIC_MODEL;
  if (!apiKey || !model) {
    return { statusCode: 503, headers, body: JSON.stringify({ error: "Claude API is not configured yet." }) };
  }

  let input;
  try {
    input = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid JSON request." }) };
  }

  const rawMessages = Array.isArray(input.messages) ? input.messages.slice(-8) : [];
  const messages = rawMessages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 1200) }))
    .filter((m) => m.content);

  const totalChars = messages.reduce((sum, m) => sum + m.content.length, 0);
  if (!messages.length || totalChars > 5000 || messages[messages.length - 1].role !== "user") {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Please send a short chat message." }) };
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model,
        max_tokens: 600,
        system: "You are Prime Assist, the Hindi-first customer-help assistant for Prime Digital Services. Reply simply in the customer's language. Help explain only general website services and how to contact support. Never invent prices, policies, delivery promises, account details, order status, payment status, refunds, or wallet balances. You cannot access customer accounts, orders, payments, Telegram messages, or admin tools. If a question needs account-specific verification, direct the customer to contact the human support team through the website's Telegram link. Never request or accept OTPs, passwords, UPI PINs, card details, or other secrets. Do not claim an action was completed unless a connected tool actually confirms it.",
        messages
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const status = response.status === 429 ? 429 : 502;
      return { statusCode: status, headers, body: JSON.stringify({ error: status === 429 ? "AI request limit reached. Please try again later." : "Claude could not answer right now." }) };
    }

    const answer = Array.isArray(data.content)
      ? data.content.filter((part) => part.type === "text").map((part) => part.text).join("\n").trim()
      : "";
    if (!answer) {
      return { statusCode: 502, headers, body: JSON.stringify({ error: "Claude returned an empty response." }) };
    }

    return { statusCode: 200, headers, body: JSON.stringify({ answer }) };
  } catch {
    return { statusCode: 502, headers, body: JSON.stringify({ error: "Could not reach Claude. Please try again." }) };
  }
};
