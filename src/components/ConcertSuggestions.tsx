"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Concert } from "@/types/concert";
import { CONCERT_GENRES } from "@/lib/genres";
import { getTopGenresFromConcerts } from "@/lib/genre-suggestions";
import type { ConcertSuggestion } from "@/lib/genre-suggestions";

type SuggestionsResponse = {
  genre: string;
  suggestions: ConcertSuggestion[];
  dataSource: string;
};

export function ConcertSuggestions({ concerts }: { concerts: Concert[] }) {
  const userGenres = useMemo(() => getTopGenresFromConcerts(concerts), [concerts]);
  const excludeArtists = useMemo(
    () => concerts.map((c) => c.artist).join("|"),
    [concerts]
  );

  const [selectedGenre, setSelectedGenre] = useState<string>("");
  const [data, setData] = useState<SuggestionsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const genreOptions = useMemo(() => {
    const fromUser = userGenres.filter((g) =>
      (CONCERT_GENRES as readonly string[]).includes(g)
    );
    const rest = CONCERT_GENRES.filter((g) => !fromUser.includes(g));
    return [...fromUser, ...rest];
  }, [userGenres]);

  useEffect(() => {
    if (!selectedGenre && genreOptions.length > 0) {
      setSelectedGenre(userGenres[0] ?? genreOptions[0]);
    }
  }, [genreOptions, selectedGenre, userGenres]);

  const loadSuggestions = useCallback(async () => {
    if (!selectedGenre) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        genre: selectedGenre,
        exclude: excludeArtists,
      });
      const res = await fetch(`/api/suggestions?${params}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Could not load suggestions.");
        setData(null);
        return;
      }
      setData(json as SuggestionsResponse);
    } catch {
      setError("Could not reach the suggestion service. Try again later.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [selectedGenre, excludeArtists]);

  useEffect(() => {
    loadSuggestions();
  }, [loadSuggestions]);

  return (
    <section className="concert-card">
      <div className="concert-card-body space-y-4">
      <div>
        <h3 className="text-xl font-bold flex items-center gap-2">
          <span className="text-lg" aria-hidden>🎟️</span>
          Concerts you might like
        </h3>
        <p className="text-sm text-base-content/70 mt-1 max-w-3xl">
          Pick a genre to see artists and live shows to explore. Suggestions use
          online artist data (iTunes Search) based on your genre, and skip artists
          you already logged.
        </p>
      </div>

      {userGenres.length > 0 ? (
        <p className="text-sm">
          <span className="font-medium">Your genres: </span>
          {userGenres.map((g) => (
            <button
              key={g}
              type="button"
              className={`badge badge-sm mr-1 mb-1 cursor-pointer ${
                selectedGenre === g ? "badge-primary" : "badge-outline"
              }`}
              onClick={() => setSelectedGenre(g)}
            >
              {g}
            </button>
          ))}
        </p>
      ) : (
        <div className="alert alert-warning text-sm">
          <span>
            Add a <strong>genre</strong> when you log concerts so we can tailor
            suggestions to your taste.
          </span>
        </div>
      )}

      <label className="form-control w-full max-w-xs">
        <span className="label-text font-medium">Genre</span>
        <select
          className="select select-bordered w-full"
          value={selectedGenre}
          onChange={(e) => setSelectedGenre(e.target.value)}
        >
          {genreOptions.map((g) => (
            <option key={g} value={g}>
              {g}
              {userGenres.includes(g) ? " (your concerts)" : ""}
            </option>
          ))}
        </select>
      </label>

      {loading && (
        <div className="flex justify-center py-8">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      )}

      {error && (
        <div className="alert alert-error text-sm">
          <span>{error}</span>
        </div>
      )}

      {!loading && data && (
        <>
          <p className="text-xs text-base-content/60">{data.dataSource}</p>
          {data.suggestions.length === 0 ? (
            <p className="text-sm text-base-content/70">
              No new suggestions for this genre — you may already follow these
              artists, or try another genre.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.suggestions.map((s) => (
                <SuggestionCard key={s.artist} suggestion={s} />
              ))}
            </div>
          )}
        </>
      )}
      </div>
    </section>
  );
}

function SuggestionCard({ suggestion }: { suggestion: ConcertSuggestion }) {
  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(
    `${suggestion.artist} concert tickets near me`
  )}`;

  return (
    <article className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body p-4 gap-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h4 className="font-semibold">{suggestion.artist}</h4>
          <span className="badge badge-outline badge-sm">{suggestion.genre}</span>
        </div>
        <p className="text-sm text-base-content/70">{suggestion.blurb}</p>
        <p className="text-xs text-base-content/50">
          Source: {suggestion.source === "itunes" ? "Online lookup" : "Curated"}
        </p>
        <a
          href={searchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-sm btn-outline btn-primary mt-1"
        >
          Search for shows
        </a>
      </div>
    </article>
  );
}
