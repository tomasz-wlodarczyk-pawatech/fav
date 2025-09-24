import React, { useEffect, useState } from "react";
import { X, Search, Loader2 } from "lucide-react";
import { MatchCard } from "./MatchCard";
import { useAISearch } from "../hooks/useAISearch";
import { favoritesStore } from "../lib/favoritesStore";

type Props = {
  isOpen: boolean;
  topOffset: number; // height of header in px
  onClose: () => void;
};

export default function AISearchHeaderPanel({ isOpen, topOffset, onClose }: Props) {
  const [q, setQ] = useState("");
  const [favoriteIds, setFavoriteIds] = useState<string[]>(favoritesStore.get());
  const { search, clearResults, results, isLoading, error } = useAISearch();

  // Subscribe to favorites changes
  useEffect(() => {
    const unsubscribe = favoritesStore.subscribe(() => {
      setFavoriteIds(favoritesStore.get());
    });
    return unsubscribe;
  }, []);

  // Close on ESC
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  // Optional scroll lock (prevents body scroll when open)
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [isOpen]);

  // Clear results when panel closes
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

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel under header */}
      <div
        className="fixed left-0 right-0 z-50"
        style={{ top: topOffset }}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto w-full max-w-md">
          <div className="bg-white rounded-b-2xl shadow-2xl overflow-hidden border border-gray-200">
            {/* Search bar */}
            <div className="flex items-center gap-2 p-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && q.trim()) {
                      search(q.trim());
                    }
                  }}
                  placeholder="Try: Arsenal over 2.5 goals, Premier League matches..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:ring-2 focus:ring-black/10"
                />
              </div>
              {q.trim() && (
                <button
                  className="px-3 py-2 bg-[#9ce800] text-black rounded-lg hover:bg-[#8ac400] transition-colors text-sm font-medium"
                  onClick={() => search(q.trim())}
                >
                  Search
                </button>
              )}
              <button
                className="w-8 h-8 rounded-lg border border-gray-200 bg-white text-gray-600 flex items-center justify-center hover:bg-gray-50 active:bg-gray-100"
                onClick={onClose}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Results */}
            <div
              className="max-h-[calc(100vh-200px)] overflow-y-auto px-3 pb-4 space-y-3"
            >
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
                  key={`ai-header-${match.id}`}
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
                  isFavorite={favoriteIds.includes(match.id)}
                  onFavoriteToggle={() => favoritesStore.toggle(match.id)}
                  markets={match.markets}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}