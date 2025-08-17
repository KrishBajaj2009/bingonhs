import React, { useEffect, useMemo, useState } from "react";

// Bingo prompts (5x5)
const PROMPTS = [
  [
    "Science is their fav. subject",
    "Has been to a concert",
    "Plays a sport",
    "Has traveled out of the country",
    "Loves K-Pop",
  ],
  [
    "Marvel fan",
    "Wants to study medicine",
    "In the IB program",
    "Lives outside of Sanford",
    "Has been to a national park",
  ],
  [
    "They can do the taco tongue",
    "Hates math",
    "FREE SPACE (NHS)",
    "Plays a musical instrument",
    "Drinks matcha",
  ],
  [
    "Listens to Clairo",
    "In the Health Academy program",
    "Wants to study abroad",
    "In the Health Academy program",
    "Plays video games",
  ],
  [
    "A Swiftie",
    "DC fan",
    "Employed",
    "Does not have social media",
    "Has 6+ hours of screen time",
  ],
];

const STORAGE_KEY = "bingo_names_v1";

export default function App() {
  const [names, setNames] = useState(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  });

  // helper to index cells by r-c key
  const cellKey = (r, c) => `${r}-${c}`;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(names));
    } catch (_) {}
  }, [names]);

  const resetBoard = () => setNames({});

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ names }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bingo-names.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data && data.names && typeof data.names === "object") {
          setNames(data.names);
        }
      } catch (_) {}
    };
    reader.readAsText(file);
  };

  const boardComplete = useMemo(() => {
    // simple check: every non-free cell has something typed
    const coords = [];
    PROMPTS.forEach((row, r) =>
      row.forEach((p, c) => {
        if (!(r === 2 && c === 2)) coords.push(cellKey(r, c));
      })
    );
    return coords.every((k) => (names[k] || "").trim().length > 0);
  }, [names]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Class Bingo – Write Names In Each Box</h1>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={resetBoard}
              className="rounded-2xl border px-4 py-2 text-sm shadow-sm hover:bg-white"
            >
              Reset
            </button>
            <button
              onClick={exportJson}
              className="rounded-2xl border px-4 py-2 text-sm shadow-sm hover:bg-white"
            >
              Export
            </button>
            <label className="cursor-pointer rounded-2xl border px-4 py-2 text-sm shadow-sm hover:bg-white">
              Import
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])}
              />
            </label>
            <button
              onClick={() => window.print()}
              className="rounded-2xl border px-4 py-2 text-sm shadow-sm hover:bg-white"
            >
              Print
            </button>
          </div>
        </header>

        <div className="grid grid-cols-5 gap-3">
          {PROMPTS.map((row, r) =>
            row.map((prompt, c) => {
              const isFree = r === 2 && c === 2;
              const k = cellKey(r, c);
              return (
                <div
                  key={k}
                  className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-gray-200 print:break-inside-avoid"
                >
                  <div className="mb-2 text-center text-sm font-semibold leading-snug">
                    {prompt}
                  </div>
                  {isFree ? (
                    <div className="flex h-28 items-center justify-center rounded-xl border border-dashed p-2 text-xs uppercase opacity-80">
                      Free Space
                    </div>
                  ) : (
                    <textarea
                      value={names[k] || ""}
                      onChange={(e) =>
                        setNames((prev) => ({ ...prev, [k]: e.target.value }))
                      }
                      placeholder="Type names here (comma-separated if multiple)"
                      className="h-28 w-full resize-none rounded-xl border p-2 text-sm outline-none focus:ring"
                    />
                  )}
                </div>
              );
            })
          )}
        </div>

        <p className="mt-6 text-sm text-gray-600">
          Tip: add multiple names per box using commas. Your entries auto-save in this browser.
        </p>
      </div>
    </div>
  );
}
