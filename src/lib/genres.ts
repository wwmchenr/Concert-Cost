export const CONCERT_GENRES = [
  "Rock",
  "Pop",
  "Country",
  "Hip-Hop / Rap",
  "R&B / Soul",
  "Electronic / EDM",
  "Jazz",
  "Classical",
  "Metal",
  "Indie",
  "Alternative",
  "Folk / Americana",
  "Latin",
  "Other",
] as const;

export type ConcertGenre = (typeof CONCERT_GENRES)[number];

export function isValidGenre(value: string): value is ConcertGenre {
  return (CONCERT_GENRES as readonly string[]).includes(value);
}
