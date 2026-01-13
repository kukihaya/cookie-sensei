"use client";

import React, { useMemo, useState } from "react";

type CorrectResponse = {
  correctedJapanese: string;
  keyFixes: string[];
  grammarNotes: string[];
  rephrases: { polite: string; casual: string };
  practice: { question: string; sampleAnswer: string };
};

export default function Home() {
  const [text, setText] = useState("");
  const [level, setLevel] = useState("N4");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CorrectResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => text.trim().length > 0 && !loading, [text, loading]);

  async function handleCorrect() {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const resp = await fetch("/api/correct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, level }),
      });

      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.error ?? "Request failed");

      setResult(data);
    } catch (e: any) {
      setError(String(e?.message ?? e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">CookieSensei 🍪</h1>
      <p className="mt-2 text-sm text-gray-600">
        AI Japanese writing tutor for English-speaking learners.
      </p>

      <div className="mt-6 flex items-center gap-3">
        <label className="text-sm font-medium">JLPT Level</label>
        <select
          className="rounded-xl border px-3 py-2 text-sm"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
        >
          <option value="N5">N5</option>
          <option value="N4">N4</option>
          <option value="N3">N3</option>
          <option value="N2">N2</option>
        </select>
      </div>

      <div className="mt-4">
        <label className="block text-sm font-medium">Your Japanese</label>
        <textarea
          className="mt-2 w-full rounded-xl border p-3 text-base leading-6"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write Japanese here..."
        />
      </div>

      <div className="mt-4 flex gap-3">
        <button
          className="rounded-xl bg-black px-4 py-2 font-semibold text-white disabled:opacity-50"
          disabled={!canSubmit}
          onClick={handleCorrect}
        >
          {loading ? "Correcting..." : "Correct"}
        </button>

        <button
          className="rounded-xl border px-4 py-2 font-semibold"
          onClick={() => {
            setText("");
            setResult(null);
            setError(null);
          }}
        >
          Reset
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm">
          <b>Error:</b> {error}
        </div>
      )}

      {result && (
        <section className="mt-6 grid gap-4">
          <Card title="✅ Corrected Japanese">
            <p className="whitespace-pre-wrap">{result.correctedJapanese}</p>
          </Card>

          <Card title="📝 Key Fixes (English)">
            <ul className="list-disc pl-5">
              {result.keyFixes.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </Card>

          <Card title="🔍 Grammar Notes (English)">
            <ul className="list-disc pl-5">
              {result.grammarNotes.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </Card>

          <Card title="✨ Rephrases (Japanese)">
            <p className="mb-2">
              <b>Polite:</b> {result.rephrases.polite}
            </p>
            <p>
              <b>Casual:</b> {result.rephrases.casual}
            </p>
          </Card>

          <Card title="🎯 Practice (Japanese)">
            <p className="mb-2">
              <b>Q:</b> {result.practice.question}
            </p>
            <p>
              <b>Sample:</b> {result.practice.sampleAnswer}
            </p>
          </Card>
        </section>
      )}
    </main>
  );
}

function Card(props: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <div className="mb-2 font-bold">{props.title}</div>
      {props.children}
    </div>
  );
}
