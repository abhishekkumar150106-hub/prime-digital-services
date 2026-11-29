// Supabase Edge Function: gemini-chat
// Required secret: GEMINI_API_KEY (set with Supabase secrets; never commit it).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Only POST is allowed." }, 405);

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) return json({ error: "Gemini server key is not configured yet." }, 503);

  try {
    const body = await req.json();
    const contents = Array.isArray(body?.contents) ? body.contents.slice(-12) : [];
    if (!contents.length || contents.length > 12) return json({ error: "Invalid chat history." }, 400);

    let totalChars = 0;
    const safeContents = [];
    for (const item of contents) {
      if (!item || !["user", "model"].includes(item.role) || !Array.isArray(item.parts)) continue;
      const text = item.parts.map((p: { text?: string }) => typeof p?.text === "string" ? p.text : "").join("\n").slice(0, 1200);
      totalChars += text.length;
      if (text) safeContents.push({ role: item.role, parts: [{ text }] });
    }
    if (!safeContents.length || totalChars > 5000) return json({ error: "Message is too long." }, 400);

    const systemInstruction = `You are the friendly Hindi-first customer-support assistant for Prime Digital Services.
Answer in the user's language. Help with the website's listed services, displayed prices, order process, delivery expectations, and general FAQs.
Never claim an order, payment, refund, or delivery has been checked or completed. Direct customers to the official Telegram contact at https://t.me/digitalhelpbala for human support.
Do not ask for OTP, UPI PIN, passwords, or full payment credentials. Do not invent prices, availability, guarantees, reviews, or policies. If unsure, say so and suggest contacting support.
Keep answers concise and practical. Do not claim to perform actions you cannot perform.`;

    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: safeContents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
      }),
    });

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("Gemini API error:", upstream.status, result?.error?.status || "unknown");
      return json({ error: "Gemini service is temporarily unavailable. Please try again." }, 502);
    }
    const reply = result?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => typeof part?.text === "string" ? part.text : "")
      .join("")
      .trim();
    if (!reply) return json({ error: "Gemini returned an empty response." }, 502);
    return json({ reply });
  } catch (_error) {
    return json({ error: "Could not process this message. Please try again." }, 400);
  }
});
