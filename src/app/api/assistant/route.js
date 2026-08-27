import { EJOCHAT_URL, TRANSLATION_TIMEOUT_MS } from "../translate/route.js";

const ALLOWED_LANGUAGES = new Set([
  "English",
  "Kinyarwanda",
  "French",
  "Swahili",
]);

const MAX_MESSAGE_LENGTH = 2000;

function errorResponse(error, status) {
  return Response.json({ error }, { status });
}

function validateRequestBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "The request body must be a JSON object.";
  }

  const { message, targetLanguage } = body;

  if (typeof message !== "string" || !message.trim()) {
    return "Tell Kasuku what you want to say.";
  }

  if (message.trim().length > MAX_MESSAGE_LENGTH) {
    return `The message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`;
  }

  if (targetLanguage !== undefined && !ALLOWED_LANGUAGES.has(targetLanguage)) {
    return "Choose a supported language.";
  }

  return null;
}

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return errorResponse("Send a valid JSON request.", 400);
  }

  const validationError = validateRequestBody(body);

  if (validationError) {
    return errorResponse(validationError, 400);
  }

  const apiKey = process.env.EJOCHAT_API_KEY;

  if (!apiKey) {
    return errorResponse(
      "Kasuku Assistant is not configured. Please contact the site administrator.",
      503,
    );
  }

  const targetLanguage = body.targetLanguage || "the most appropriate language";
  const instructions = [
    "You are Kasuku Assistant, a concise communication helper built for people communicating in and around Rwanda.",
    "Help the user turn what they mean into one clear, natural message.",
    `Write the suggested message in ${targetLanguage} when the user's request makes that appropriate.`,
    "Preserve names, places, and Rwanda-specific terminology unless the user clearly asks to translate or change them.",
    "If the user is unsure how to phrase or pronounce something, choose wording that is clear and natural for the intended communication.",
    "Do not explain your reasoning, teach grammar, add notes, greetings, labels, quotation marks, or multiple alternatives.",
    "Return only the single suggested message that the user can copy into Kasuku's message box.",
  ].join("\n");

  const timeoutSignal = AbortSignal.timeout(TRANSLATION_TIMEOUT_MS);
  let upstreamResponse;

  try {
    upstreamResponse = await fetch(EJOCHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify({
        messages: [
          { role: "system", content: instructions },
          {
            role: "user",
            content: body.message.trim(),
          },
        ],
      }),
      cache: "no-store",
      signal: timeoutSignal,
    });
  } catch (error) {
    if (timeoutSignal.aborted || error?.name === "TimeoutError") {
      return errorResponse("Kasuku Assistant took too long. Please try again.", 504);
    }

    return errorResponse("Kasuku Assistant could not be reached. Please try again.", 502);
  }

  if (upstreamResponse.status === 429) {
    return errorResponse("Kasuku Assistant is busy right now. Please try again shortly.", 429);
  }

  if (!upstreamResponse.ok) {
    return errorResponse("Kasuku Assistant is temporarily unavailable. Please try again.", 502);
  }

  let upstreamData;

  try {
    upstreamData = await upstreamResponse.json();
  } catch {
    return errorResponse("Kasuku Assistant returned an invalid response. Please try again.", 502);
  }

  const suggestion = upstreamData?.choices?.[0]?.message?.content;

  if (typeof suggestion !== "string" || !suggestion.trim()) {
    return errorResponse("Kasuku Assistant returned an invalid response. Please try again.", 502);
  }

  return Response.json({ suggestion: suggestion.trim() });
}
