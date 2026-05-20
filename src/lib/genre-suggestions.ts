export type ConcertSuggestion = {
  artist: string;
  genre: string;
  blurb: string;
  source: "itunes" | "curated";
};

/** Fallback artists when online lookup is unavailable. */
export const CURATED_SUGGESTIONS: Record<string, ConcertSuggestion[]> = {
  Rock: [
    { artist: "Foo Fighters", genre: "Rock", blurb: "Stadium rock — frequent US tours", source: "curated" },
    { artist: "The Killers", genre: "Rock", blurb: "Arena rock with strong live energy", source: "curated" },
    { artist: "Green Day", genre: "Rock", blurb: "Punk-rock stadium shows", source: "curated" },
    { artist: "Muse", genre: "Rock", blurb: "High-production rock performances", source: "curated" },
  ],
  Pop: [
    { artist: "Taylor Swift", genre: "Pop", blurb: "Major stadium tours — plan travel early", source: "curated" },
    { artist: "Harry Styles", genre: "Pop", blurb: "Arena pop with strong resale demand", source: "curated" },
    { artist: "Dua Lipa", genre: "Pop", blurb: "Dance-pop arena shows", source: "curated" },
    { artist: "Olivia Rodrigo", genre: "Pop", blurb: "Growing arena tour circuit", source: "curated" },
  ],
  Country: [
    { artist: "Luke Combs", genre: "Country", blurb: "Stadium country tours", source: "curated" },
    { artist: "Morgan Wallen", genre: "Country", blurb: "Large outdoor amphitheater shows", source: "curated" },
    { artist: "Chris Stapleton", genre: "Country", blurb: "Soulful country — strong live reviews", source: "curated" },
  ],
  "Hip-Hop / Rap": [
    { artist: "Drake", genre: "Hip-Hop / Rap", blurb: "Arena hip-hop — high production value", source: "curated" },
    { artist: "Kendrick Lamar", genre: "Hip-Hop / Rap", blurb: "Critical favorite live act", source: "curated" },
    { artist: "J. Cole", genre: "Hip-Hop / Rap", blurb: "Frequent US festival and arena dates", source: "curated" },
  ],
  "R&B / Soul": [
    { artist: "SZA", genre: "R&B / Soul", blurb: "Arena R&B — tickets sell quickly", source: "curated" },
    { artist: "Usher", genre: "R&B / Soul", blurb: "Veteran arena performer", source: "curated" },
    { artist: "Summer Walker", genre: "R&B / Soul", blurb: "Growing tour presence", source: "curated" },
  ],
  "Electronic / EDM": [
    { artist: "Fred again..", genre: "Electronic / EDM", blurb: "Festival and arena electronic sets", source: "curated" },
    { artist: "Calvin Harris", genre: "Electronic / EDM", blurb: "Festival headliner circuit", source: "curated" },
    { artist: "Disclosure", genre: "Electronic / EDM", blurb: "Club and festival electronic shows", source: "curated" },
  ],
  Jazz: [
    { artist: "Norah Jones", genre: "Jazz", blurb: "Theater and jazz festival dates", source: "curated" },
    { artist: "Robert Glasper", genre: "Jazz", blurb: "Jazz fusion — club and festival shows", source: "curated" },
  ],
  Classical: [
    { artist: "Yo-Yo Ma", genre: "Classical", blurb: "Orchestra and special event performances", source: "curated" },
    { artist: "Lang Lang", genre: "Classical", blurb: "Symphony hall tours", source: "curated" },
  ],
  Metal: [
    { artist: "Metallica", genre: "Metal", blurb: "Stadium metal — long-running tours", source: "curated" },
    { artist: "Ghost", genre: "Metal", blurb: "Theatrical arena metal shows", source: "curated" },
    { artist: "Gojira", genre: "Metal", blurb: "Festival and arena metal circuit", source: "curated" },
  ],
  Indie: [
    { artist: "The National", genre: "Indie", blurb: "Indie rock — theater and arena runs", source: "curated" },
    { artist: "Phoebe Bridgers", genre: "Indie", blurb: "Indie — theater tours", source: "curated" },
    { artist: "Arctic Monkeys", genre: "Indie", blurb: "Arena indie rock", source: "curated" },
  ],
  Alternative: [
    { artist: "Radiohead", genre: "Alternative", blurb: "Rare but major arena events", source: "curated" },
    { artist: "Tame Impala", genre: "Alternative", blurb: "Psychedelic arena productions", source: "curated" },
    { artist: "Paramore", genre: "Alternative", blurb: "Arena alternative rock", source: "curated" },
  ],
  "Folk / Americana": [
    { artist: "Mumford & Sons", genre: "Folk / Americana", blurb: "Amphitheater folk-rock tours", source: "curated" },
    { artist: "Brandi Carlile", genre: "Folk / Americana", blurb: "Strong live Americana act", source: "curated" },
  ],
  Latin: [
    { artist: "Bad Bunny", genre: "Latin", blurb: "Stadium Latin pop — high demand", source: "curated" },
    { artist: "Karol G", genre: "Latin", blurb: "Arena reggaeton tours", source: "curated" },
    { artist: "Peso Pluma", genre: "Latin", blurb: "Rapidly growing US tour presence", source: "curated" },
  ],
  Other: [
    { artist: "Check local listings", genre: "Other", blurb: "Browse Songkick or Bandsintown for your city", source: "curated" },
  ],
};

const ITUNES_GENRE_TERMS: Record<string, string> = {
  Rock: "rock",
  Pop: "pop",
  Country: "country",
  "Hip-Hop / Rap": "hip hop",
  "R&B / Soul": "r&b",
  "Electronic / EDM": "electronic",
  Jazz: "jazz",
  Classical: "classical",
  Metal: "metal",
  Indie: "indie",
  Alternative: "alternative",
  "Folk / Americana": "folk",
  Latin: "latin",
  Other: "live music",
};

function normalizeArtist(name: string) {
  return name.trim().toLowerCase();
}

export function filterAlreadySeen(
  suggestions: ConcertSuggestion[],
  excludeArtists: string[]
): ConcertSuggestion[] {
  const seen = new Set(excludeArtists.map(normalizeArtist));
  return suggestions.filter((s) => !seen.has(normalizeArtist(s.artist)));
}

export async function fetchOnlineSuggestions(
  genre: string
): Promise<ConcertSuggestion[]> {
  const term = ITUNES_GENRE_TERMS[genre] ?? genre.toLowerCase();
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=musicArtist&limit=15`;

  const res = await fetch(url, {
    next: { revalidate: 86400 },
    headers: { Accept: "application/json" },
  });

  if (!res.ok) return [];

  const data = (await res.json()) as {
    results?: { artistName?: string; primaryGenreName?: string }[];
  };

  return (data.results ?? [])
    .filter((r) => r.artistName)
    .map((r) => ({
      artist: r.artistName!,
      genre,
      blurb: `Popular ${r.primaryGenreName ?? genre} artist — check tour dates online`,
      source: "itunes" as const,
    }));
}

export function getCuratedSuggestions(genre: string): ConcertSuggestion[] {
  return CURATED_SUGGESTIONS[genre] ?? CURATED_SUGGESTIONS.Other ?? [];
}

export async function getSuggestionsForGenre(
  genre: string,
  excludeArtists: string[] = []
): Promise<{ suggestions: ConcertSuggestion[]; dataSource: string }> {
  let online: ConcertSuggestion[] = [];
  try {
    online = await fetchOnlineSuggestions(genre);
  } catch {
    online = [];
  }

  const curated = getCuratedSuggestions(genre);
  const merged = [...online, ...curated];
  const unique = new Map<string, ConcertSuggestion>();
  for (const s of merged) {
    const key = normalizeArtist(s.artist);
    if (!unique.has(key)) unique.set(key, s);
  }

  let suggestions = filterAlreadySeen(Array.from(unique.values()), excludeArtists);
  suggestions = suggestions.slice(0, 8);

  const dataSource =
    online.length > 0
      ? "Artist ideas from the iTunes Search API, plus our curated picks."
      : "Curated artist ideas (online lookup was unavailable).";

  return { suggestions, dataSource };
}

export function getTopGenresFromConcerts(
  concerts: { genre?: string | null; artist: string }[]
): string[] {
  const counts = new Map<string, number>();
  for (const c of concerts) {
    if (c.genre) counts.set(c.genre, (counts.get(c.genre) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([g]) => g);
}
