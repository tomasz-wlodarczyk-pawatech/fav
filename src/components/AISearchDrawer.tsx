import React, { useEffect, useState, useCallback } from "react";
import { X, Search, Loader2 } from "lucide-react";
import { MatchCard } from "./MatchCard";
import { useAISearch } from "../hooks/useAISearch";
import { favoritesStore } from "../lib/favoritesStore";

type Props = {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
};

export function AISearchDrawer({ isOpen, initialQuery = "", onClose }: Props) {
  const [q, setQ] = useState(initialQuery);
  const [mounted, setMounted] = useState(false);
  const { search, clearResults, results, isLoading, error } = useAISearch();

  useEffect(() => setQ(initialQuery), [initialQuery]);
  useEffect(() => { if (isOpen) setMounted(true); }, [isOpen]);

  // Close on ESC
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  // Clear results when drawer closes
  useEffect(() => {
    if (!isOpen) {
      clearResults();
      setQ("");
    }
  }, [isOpen, clearResults]);

  // Debounced search effect
  useEffect(() => {
    if (!q.trim() || q.trim().length < 2) {
      clearResults();
      return;
    }

    const timeoutId = setTimeout(() => {
      search(q.trim());
    }, 500); // 500ms debounce

    return () => clearTimeout(timeoutId);
  }, [q, search, clearResults]);

  if (!mounted) return null;

  return (
    <>
      {/* Backdrop */}
      {isOpen && <div className="fixed inset-0 z-50 bg-black/40" onClick={onClose} />}

      {/* Sheet */}
      <div
        className={`fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
        role="dialog"
        aria-modal="true"
      >
        <div className="mx-auto w-full max-w-md bg-white rounded-t-2xl shadow-2xl">
          {/* Handle */}
          <div className="flex items-center justify-center pt-2">
            <div className="h-1.5 w-12 rounded-full bg-gray-200" />
          </div>

          {/* Header */}
          <div className="flex items-center gap-2 px-4 py-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Try: Arsenal over 2.5 goals, Premier League matches..."
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:ring-2 focus:ring-black/10"
              />
            </div>
            <button
              className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-600 flex items-center justify-center hover:bg-gray-50 active:bg-gray-100"
              onClick={onClose}
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Results */}
          <div className="max-h-[65vh] overflow-y-auto px-4 pb-6 space-y-3">
            {!q && (
              <div className="text-xs text-gray-500 px-1 py-2">
                Try: "Arsenal over 2.5 goals", "Premier League 1X2 matches", "Liverpool odds above 2.0"
              </div>
            )}

            {isLoading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                <span className="ml-2 text-sm text-gray-500">Searching...</span>
              </div>
            )}

            {error && (
              <div className="text-xs text-red-500 px-1 py-2 bg-red-50 rounded-lg">
                Error: {error}
              </div>
            )}

            {q && !isLoading && !error && results.length === 0 && (
              <div className="text-xs text-gray-500 px-1 py-2">No results for "{q}".</div>
            )}

            {results.map((match) => (
              <MatchCard
                key={`ai-${match.id}`}
                id={match.id}
                isLive={match.isLive}
                teams={match.teams}
                league={match.league}
                odds={match.odds}
                oddsValues={match.oddsValues}
                betCount={match.betCount}
                timestamp={match.timestamp}
                badges={match.badges}
                isPopular={match.isPopular}
                boostedOddsIndex={match.boostedOddsIndex}
                isFavorite={favoritesStore.has(match.id)}
                onFavoriteToggle={() => favoritesStore.toggle(match.id)}
                markets={match.markets}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}