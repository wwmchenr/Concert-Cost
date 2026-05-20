import { NextResponse } from "next/server";
import { CONCERT_GENRES, isValidGenre } from "@/lib/genres";
import { getSuggestionsForGenre } from "@/lib/genre-suggestions";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const genre = searchParams.get("genre");
  const excludeParam = searchParams.get("exclude") ?? "";

  if (!genre || !isValidGenre(genre)) {
    return NextResponse.json(
      { error: "A valid genre is required.", genres: CONCERT_GENRES },
      { status: 400 }
    );
  }

  const excludeArtists = excludeParam
    .split("|")
    .map((a) => a.trim())
    .filter(Boolean);

  const { suggestions, dataSource } = await getSuggestionsForGenre(
    genre,
    excludeArtists
  );

  return NextResponse.json({
    genre,
    suggestions,
    dataSource,
  });
}
