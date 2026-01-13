import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const HISTORY_PATH = path.join(process.cwd(), "data", "history.json");

type CorrectResponse = {
  correctedJapanese: string;
  keyFixes: string[];      // English bullets
  grammarNotes: string[];  // English bullets
  rephrases: { polite: string; casual: string };
  practice: { question: string; sampleAnswer: string };
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { text?: string; level?: string };
    const text = body.text?.trim();
    const level = body.level ?? "N4";

    if (!text) {
      return NextResponse.json({ error: "Text is required." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === "YOUR_KEY_HERE") {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY in .env.local" },
        { status: 500 }
      );
    }

    const levelGuidance: Record<string, string> = {
    N5: "Use very simple English. Avoid linguistic jargon. Use short sentences.",
    N4: "Use simple English. You may mention basic grammar points (particles, tense).",
    N3: "Use clear English with a bit more detail. You may mention patterns and nuance.",
    N2: "Use more detailed explanations. You may discuss nuance, register, and natural phrasing."
    };

    const guidance = levelGuidance[level] ?? levelGuidance["N4"];

    const system = `
    You are CookieSensei, a professional Japanese writing tutor for English-speaking learners.
    Explain mistakes in ENGLISH. Provide corrected Japanese and rephrases in JAPANESE.
    Return ONLY valid JSON matching the required schema. Be concise and supportive.
    Level guidance: ${guidance}
    `.trim();

    const user = `
    JLPT target level: ${level}

    Student Japanese text:
    """${text}"""

    Return ONLY valid JSON with this exact shape:
    {
    "correctedJapanese": "string",
    "keyFixes": ["string", "..."],
    "grammarNotes": ["string", "..."],
    "rephrases": { "polite": "string", "casual": "string" },
    "practice": { "question": "string", "sampleAnswer": "string" }
    }

    Rules (must follow):
    - Always fill ALL fields. Never leave arrays empty.
    - keyFixes: exactly 3 bullets in ENGLISH.
    - If there are no mistakes, write 3 improvement tips (naturalness, nuance, word choice).
    - grammarNotes: exactly 3 bullets in ENGLISH.
    - If no errors, explain usage/nuance of key words/particles in the text.
    - correctedJapanese:
    - If perfect already, return the original text unchanged.
    - rephrases:
    - polite: natural polite Japanese
    - casual: natural casual Japanese
    - practice:
    - question: one short prompt in Japanese related to the student's sentence
    - sampleAnswer: one short model answer in Japanese
    - Keep explanations appropriate for the JLPT level.
    `.trim();


    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.3,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });

    if (!resp.ok) {
      const detail = await resp.text();
      return NextResponse.json(
        { error: "OpenAI request failed", detail },
        { status: 500 }
      );
    }

    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json({ error: "Empty model response" }, { status: 500 });
    }

    const parsed = JSON.parse(content) as CorrectResponse;
    return NextResponse.json(parsed);
  } catch (e: any) {
    return NextResponse.json(
      { error: "Server error", detail: String(e?.message ?? e) },
      { status: 500 }
    );
  }
}
