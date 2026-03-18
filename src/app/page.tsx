"use client";

import { useState } from "react";

type ReviewResult = {
  issues: { severity: "error" | "warning" | "info"; line: number; message: string }[];
  suggestions: string[];
  score: number;
};

const LANGUAGES = ["javascript", "typescript", "python", "go", "rust", "java", "cpp"];

export default function Home() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("typescript");
  const [isReviewing, setIsReviewing] = useState(false);
  const [review, setReview] = useState<ReviewResult | null>(null);

  const handleReview = async () => {
    if (!code.trim() || isReviewing) return;
    setIsReviewing(true);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });
      const data = await res.json();
      setReview(data.review);
    } catch (err) {
      console.error(err);
    } finally {
      setIsReviewing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-amber-500 bg-clip-text text-transparent">
          AI Code Reviewer
        </h1>
        <p className="text-zinc-400 mt-1">Instant code analysis & suggestions</p>
      </header>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Code Input */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex gap-2">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>{l.toUpperCase()}</option>
              ))}
            </select>
            <button
              onClick={handleReview}
              disabled={isReviewing || !code.trim()}
              className="bg-orange-600 hover:bg-orange-500 disabled:opacity-50 px-6 py-2 rounded-lg font-medium transition-colors"
            >
              {isReviewing ? "Reviewing..." : "Review Code"}
            </button>
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your code here..."
            className="w-full h-96 bg-zinc-900 border border-zinc-800 rounded-xl p-4 font-mono text-sm focus:outline-none focus:border-orange-500 resize-none"
          />
        </div>

        {/* Review Results */}
        <div className="space-y-4">
          {/* Score */}
          {review && (
            <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-4">
              <h3 className="font-medium mb-2">Code Score</h3>
              <div className={`text-4xl font-bold ${getScoreColor(review.score)}`}>
                {review.score}/100
              </div>
            </div>
          )}

          {/* Issues */}
          {review?.issues && (
            <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-4">
              <h3 className="font-medium mb-3">Issues Found</h3>
              {review.issues.length === 0 ? (
                <p className="text-green-400 text-sm">No issues found! 🎉</p>
              ) : (
                <ul className="space-y-2">
                  {review.issues.map((issue, i) => (
                    <li key={i} className="text-sm">
                      <span className={`inline-block w-2 h-2 rounded-full mr-2 ${
                        issue.severity === "error" ? "bg-red-500" :
                        issue.severity === "warning" ? "bg-yellow-500" : "bg-blue-500"
                      }`}></span>
                      <span className="text-zinc-400">Line {issue.line}:</span>{" "}
                      <span className="text-zinc-300">{issue.message}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Suggestions */}
          {review?.suggestions && (
            <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-4">
              <h3 className="font-medium mb-3">Suggestions</h3>
              {review.suggestions.length === 0 ? (
                <p className="text-zinc-500 text-sm">No suggestions</p>
              ) : (
                <ul className="space-y-2">
                  {review.suggestions.map((s, i) => (
                    <li key={i} className="text-sm text-orange-400 bg-orange-500/10 rounded-lg p-2">
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {!review && !isReviewing && (
            <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-8 text-center text-zinc-500">
              <p>No review yet</p>
              <p className="text-sm mt-1">Paste your code and click Review</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
