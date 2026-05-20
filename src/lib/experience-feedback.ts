export type ExperienceTone = "good" | "bad" | "mixed";

export type ExperienceResponses = {
  tone: ExperienceTone;
  mainFactors: string[];
  venueRating: "great" | "ok" | "poor";
  valueRating: "great_deal" | "fair" | "overpriced";
  wouldReturn: "yes" | "maybe" | "no";
  crowdEnergy: "electric" | "fine" | "weak" | "hostile";
  seatType: "floor_ga" | "reserved" | "lawn" | "upper";
  recommendToFriend: "yes" | "maybe" | "no";
};

export type FactorOption = {
  id: string;
  label: string;
};

export function getExperienceTone(funRating: number): ExperienceTone {
  if (funRating > 5) return "good";
  if (funRating < 5) return "bad";
  return "mixed";
}

export function getMainQuestionTitle(tone: ExperienceTone): string {
  if (tone === "good") return "What made this a GOOD experience?";
  if (tone === "bad") return "What made this a BAD experience?";
  return "What stood out about this concert? (good and bad)";
}

export function getMainFactorOptions(tone: ExperienceTone): FactorOption[] {
  if (tone === "good") {
    return [
      { id: "performance", label: "Amazing live performance" },
      { id: "venue", label: "Great venue & sound" },
      { id: "crowd", label: "Great crowd energy" },
      { id: "setlist", label: "Memorable setlist" },
      { id: "value", label: "Felt worth the money" },
      { id: "travel_easy", label: "Easy travel & parking" },
      { id: "food", label: "Food & drinks were good" },
    ];
  }
  if (tone === "bad") {
    return [
      { id: "performance", label: "Weak or disappointing performance" },
      { id: "venue", label: "Bad venue, sound, or sightlines" },
      { id: "crowd", label: "Uncomfortable crowd" },
      { id: "setlist", label: "Boring or short setlist" },
      { id: "value", label: "Felt overpriced" },
      { id: "travel_hard", label: "Travel or parking was a hassle" },
      { id: "waits", label: "Long lines or waits" },
    ];
  }
  return [
    { id: "performance_ok", label: "Performance was fine" },
    { id: "venue_mixed", label: "Venue was just okay" },
    { id: "crowd_mixed", label: "Crowd was hit or miss" },
    { id: "value_mixed", label: "Price felt average" },
    { id: "travel_mixed", label: "Travel was manageable" },
    { id: "nothing_special", label: "Nothing special stood out" },
  ];
}

export function getFactorLabel(id: string, tone: ExperienceTone): string {
  return getMainFactorOptions(tone).find((o) => o.id === id)?.label ?? id;
}

export const VENUE_OPTIONS = [
  { id: "great" as const, label: "Great" },
  { id: "ok" as const, label: "OK" },
  { id: "poor" as const, label: "Poor" },
];

export const VALUE_OPTIONS = [
  { id: "great_deal" as const, label: "Great deal" },
  { id: "fair" as const, label: "Fair" },
  { id: "overpriced" as const, label: "Overpriced" },
];

export const RETURN_OPTIONS = [
  { id: "yes" as const, label: "Definitely" },
  { id: "maybe" as const, label: "Maybe" },
  { id: "no" as const, label: "No thanks" },
];

export const CROWD_ENERGY_OPTIONS = [
  { id: "electric" as const, label: "Electric" },
  { id: "fine" as const, label: "Fine" },
  { id: "weak" as const, label: "Flat / quiet" },
  { id: "hostile" as const, label: "Rough" },
];

export const SEAT_TYPE_OPTIONS = [
  { id: "floor_ga" as const, label: "Floor / GA" },
  { id: "reserved" as const, label: "Reserved seats" },
  { id: "lawn" as const, label: "Lawn / GA lawn" },
  { id: "upper" as const, label: "Upper bowl / far" },
];

export const RECOMMEND_OPTIONS = [
  { id: "yes" as const, label: "Yes, they'd love it" },
  { id: "maybe" as const, label: "Depends on the friend" },
  { id: "no" as const, label: "Probably not" },
];

export const DEFAULT_EXPERIENCE_FIELDS: Omit<ExperienceResponses, "tone" | "mainFactors"> = {
  venueRating: "ok",
  valueRating: "fair",
  wouldReturn: "maybe",
  crowdEnergy: "fine",
  seatType: "reserved",
  recommendToFriend: "maybe",
};

function optionLabel(
  options: readonly { id: string; label: string }[],
  id: string
): string {
  return options.find((o) => o.id === id)?.label ?? id;
}

export function getExperienceSummaryLabels(
  r: ExperienceResponses
): string[] {
  return [
    optionLabel(CROWD_ENERGY_OPTIONS, r.crowdEnergy),
    optionLabel(SEAT_TYPE_OPTIONS, r.seatType),
    optionLabel(RECOMMEND_OPTIONS, r.recommendToFriend),
  ];
}

export type ExperienceSuggestion = {
  title: string;
  message: string;
  category: SuggestionCategory;
};

type SuggestionCategory =
  | "venue"
  | "value"
  | "artist"
  | "crowd"
  | "seating"
  | "social"
  | "logistics"
  | "discovery"
  | "benchmark";

type SuggestionRule = {
  category: SuggestionCategory;
  priority: number;
  when: (r: ExperienceResponses) => boolean;
  title: string;
  message: (genre: string | null) => string;
};

const GENRE_VENUE_HINTS: Record<string, string> = {
  Rock: "mid-size theaters and outdoor sheds",
  Pop: "arenas with strong in-house sound teams",
  Country: "amphitheaters and fairground stages with lawn seating",
  "Hip-Hop / Rap": "indoor halls with shorter reverb tails",
  "R&B / Soul": "theaters with seated sections for clearer vocals",
  "Electronic / EDM": "clubs or warehouses built for bass-heavy systems",
  Jazz: "small jazz clubs and listening rooms",
  Classical: "symphony halls and performing-arts centers",
  Metal: "venues with barrier rails and good ventilation",
  Indie: "500–1,500 cap rooms (The Fillmore-style scale)",
  Alternative: "festival side stages or boutique venues",
  "Folk / Americana": "seated listening rooms and outdoor folk festivals",
  Latin: "dance-floor venues with open sightlines",
  Other: "dedicated live-music rooms rather than multi-use arenas",
};

function hasFactor(r: ExperienceResponses, ...ids: string[]): boolean {
  return ids.some((id) => r.mainFactors.includes(id));
}

function venueProblem(r: ExperienceResponses): boolean {
  return (
    r.venueRating === "poor" ||
    (r.tone === "bad" && hasFactor(r, "venue")) ||
    hasFactor(r, "venue_mixed")
  );
}

const SUGGESTION_RULES: SuggestionRule[] = [
  // —— Venue & room ——
  {
    category: "venue",
    priority: 90,
    when: (r) => r.venueRating === "poor",
    title: "Switch the room, not just the artist",
    message: (genre) => {
      const hint = genre ? GENRE_VENUE_HINTS[genre] ?? "smaller dedicated music venues" : "smaller dedicated music venues";
      return `Before buying again, shortlist ${hint}. Check setlist.fm or the venue’s Instagram for crowd photos — sightlines matter as much as the lineup.`;
    },
  },
  {
    category: "venue",
    priority: 75,
    when: (r) => r.venueRating === "poor" || (r.tone === "bad" && hasFactor(r, "venue")),
    title: "Use a 10-minute venue vetting ritual",
    message: () =>
      "Search “[venue name] sound” and “[venue name] view from section” on Reddit or YouTube. One bad review is noise; a pattern of muffled sound or blocked views is a pass.",
  },
  {
    category: "venue",
    priority: 70,
    when: (r) => r.venueRating === "ok" && r.tone === "mixed",
    title: "Try the opposite venue size once",
    message: (genre) =>
      genre
        ? `If this ${genre} show felt “fine but flat,” try the same genre in a room half the size — intimacy often bumps fun scores without raising ticket price much.`
        : "If the show felt “fine but flat,” try the same artist type in a room half the size — intimacy often bumps fun scores without raising ticket price much.",
  },
  {
    category: "venue",
    priority: 65,
    when: (r) => r.venueRating === "great" || (r.tone === "good" && hasFactor(r, "venue")),
    title: "Bookmark this venue type",
    message: () =>
      "Note the venue name in your concert notes. When you filter future shows, prioritize rooms with similar capacity and layout — repeat winners are underrated.",
  },

  // —— Value & money ——
  {
    category: "value",
    priority: 88,
    when: (r) => r.valueRating === "overpriced" || (r.tone === "bad" && hasFactor(r, "value")),
    title: "Beat the “fun per dollar” trap",
    message: () =>
      "On your Dashboard, sort past trips by Fun Points per $100. Target shows that historically land above your average — often local weeknights, lawn seats, or all-in pricing without surprise fees.",
  },
  {
    category: "value",
    priority: 72,
    when: (r) =>
      r.valueRating === "overpriced" &&
      (hasFactor(r, "travel_hard") || r.tone === "bad"),
    title: "Shrink the trip, keep the night",
    message: () =>
      "A shorter drive plus a cheaper ticket often beats a “big” show with gas, parking, and hotel stacked on. Run the cost-per-hour stat before you commit to another road trip.",
  },
  {
    category: "value",
    priority: 68,
    when: (r) => r.valueRating === "great_deal" || (r.tone === "good" && hasFactor(r, "value")),
    title: "Clone this spending pattern",
    message: () =>
      "Log what you skipped (merch, VIP, premium parking) when the night still felt great. Reuse that budget template on the next show — consistency beats splurging every time.",
  },
  {
    category: "value",
    priority: 55,
    when: (r) => r.valueRating === "fair" && r.tone === "mixed",
    title: "Wait for the second market dip",
    message: () =>
      "For arena tours, prices often soften 1–2 weeks out if inventory is high — set a price alert and cap what you’ll pay based on your best Fun Points per $100 concert.",
  },

  // —— Artist & performance ——
  {
    category: "artist",
    priority: 85,
    when: (r) => r.wouldReturn === "no",
    title: "Same vibe, different headliner",
    message: (genre) =>
      genre
        ? `Browse the Dashboard “Concerts you might like” list for ${genre} — swap the headliner but keep the genre and venue style that usually work for you.`
        : "Browse the Dashboard “Concerts you might like” list — swap the headliner but keep the venue style that usually works for you.",
  },
  {
    category: "artist",
    priority: 80,
    when: (r) => r.tone === "bad" && hasFactor(r, "performance"),
    title: "Go smaller for better energy",
    message: (genre) =>
      genre
        ? `Many ${genre} acts play tighter sets at club dates than festival slots. Filter upcoming shows by capacity under 2,000 before writing off the genre.`
        : "Many acts play tighter sets at club dates than festival slots. Filter upcoming shows by capacity under 2,000 before writing off the artist.",
  },
  {
    category: "artist",
    priority: 78,
    when: (r) => r.tone === "bad" && hasFactor(r, "setlist"),
    title: "Check the tour leg",
    message: () =>
      "Setlists vary by city and night. Look up recent setlist.fm entries for nearby dates — if deep cuts matter to you, pick a city where they’ve been playing longer sets.",
  },
  {
    category: "artist",
    priority: 76,
    when: (r) => r.wouldReturn === "yes" && r.tone === "good",
    title: "Catch them in a different format",
    message: () =>
      "If the full band show hit, try an acoustic session, festival appearance, or support-slot bill — same artist, different energy, often half the price.",
  },
  {
    category: "artist",
    priority: 60,
    when: (r) => r.wouldReturn === "maybe" && r.tone === "mixed",
    title: "Try a festival set first",
    message: (genre) =>
      genre
        ? `A 45-minute ${genre} festival set is a low-commitment way to decide if you want a full headline ticket later.`
        : "A 45-minute festival set is a low-commitment way to decide if you want a full headline ticket later.",
  },

  // —— Crowd & timing ——
  {
    category: "crowd",
    priority: 82,
    when: (r) => r.tone === "bad" && hasFactor(r, "crowd"),
    title: "Change when you go, not who you see",
    message: () =>
      "Tuesday or Wednesday shows, earlier doors, or reserved seating sections routinely thin the crowd. Same artist, calmer room.",
  },
  {
    category: "crowd",
    priority: 74,
    when: (r) => r.tone === "bad" && hasFactor(r, "waits"),
    title: "Buy time back at the door",
    message: () =>
      "Arrive at doors-open, skip merch until after the set, or use venue fast-lane parking if offered — 30 minutes saved often beats a “better” seat with 90 minutes in line.",
  },
  {
    category: "crowd",
    priority: 62,
    when: (r) => r.tone === "good" && hasFactor(r, "crowd"),
    title: "Recreate the crowd vibe",
    message: () =>
      "General admission floor vs seated balcony changes everything. For the next show, match the section type that made this night work, even if the artist changes.",
  },
  {
    category: "crowd",
    priority: 84,
    when: (r) => r.crowdEnergy === "hostile" || r.crowdEnergy === "weak",
    title: "Pick a night the room wakes up",
    message: () =>
      "Opening weekend, album-release dates, and Saturday closers usually carry more energy than Sunday openers. Check social clips from recent tour stops before you buy.",
  },
  {
    category: "crowd",
    priority: 61,
    when: (r) => r.crowdEnergy === "electric",
    title: "Stack the hype nights",
    message: () =>
      "When the crowd carried the night, prioritize tour openers, hometown shows, or finale dates — they tend to repeat that electricity.",
  },

  // —— Seating ——
  {
    category: "seating",
    priority: 83,
    when: (r) => r.seatType === "upper" && (r.venueRating === "poor" || r.venueRating === "ok"),
    title: "Trade height for closeness",
    message: () =>
      "Upper-bowl tickets often look cheap until you factor in binocular sightlines and distant sound. Next time, compare a lower-bowl or lawn pass — sometimes only $20–40 more.",
  },
  {
    category: "seating",
    priority: 79,
    when: (r) => r.seatType === "floor_ga" && (r.crowdEnergy === "hostile" || hasFactor(r, "crowd")),
    title: "Keep GA, change the zone",
    message: () =>
      "If the pit was too much, try side-stage GA or back-of-floor where you still hear the PA mix without the crush. Earplugs with music filters help too.",
  },
  {
    category: "seating",
    priority: 67,
    when: (r) => r.seatType === "lawn" && r.tone === "good",
    title: "Lawn nights are a cheat code",
    message: () =>
      "Bring a blanket, arrive early for the rail gap, and budget for a rental chair if the venue offers one — you keep the low ticket price with better comfort.",
  },
  {
    category: "seating",
    priority: 63,
    when: (r) => r.seatType === "reserved" && r.venueRating === "great",
    title: "Note your row and section",
    message: () =>
      "Drop the section/row in your concert notes. When resale opens, search that exact zone first — you already know the sightline works.",
  },

  // —— Social / word of mouth ——
  {
    category: "social",
    priority: 81,
    when: (r) => r.recommendToFriend === "no",
    title: "Match the friend to the show",
    message: (genre) =>
      genre
        ? `This might be a “you” show, not a universal ${genre} night. For group trips, pick artists your crew already streams — shared hype beats a surprise bill.`
        : "This might be a solo-win show. For group trips, pick artists everyone already streams — shared hype beats a surprise bill.",
  },
  {
    category: "social",
    priority: 59,
    when: (r) => r.recommendToFriend === "yes" && r.tone === "good",
    title: "Plan a group trip clone",
    message: () =>
      "Screenshot the setlist and venue map, start a group chat, and buy on the same on-sale — group memory often beats going alone even when the ticket costs a bit more.",
  },

  // —— Logistics ——
  {
    category: "logistics",
    priority: 77,
    when: (r) => hasFactor(r, "travel_hard"),
    title: "Pre-book the boring stuff",
    message: () =>
      "Reserve parking or a transit pass the day tickets go on sale — last-minute lots and surge pricing are silent fun-killers that won’t show up in the ticket price.",
  },
  {
    category: "logistics",
    priority: 64,
    when: (r) => r.tone === "good" && hasFactor(r, "travel_easy"),
    title: "Reuse this trip playbook",
    message: () =>
      "Write down what made travel easy (lot name, train line, leave time). Paste it in your notes field so the next concert copy-pastes the plan.",
  },
  {
    category: "logistics",
    priority: 58,
    when: (r) => r.tone === "good" && hasFactor(r, "food"),
    title: "Eat outside the venue when it works",
    message: () =>
      "If food was a highlight, note the spot. Venue markup is brutal — a pre-show dinner nearby can free budget for a better seat.",
  },

  // —— Discovery & mixed nights ——
  {
    category: "discovery",
    priority: 71,
    when: (r) => r.tone === "mixed" && hasFactor(r, "nothing_special"),
    title: "Raise the bar on “worth leaving home”",
    message: (genre) =>
      genre
        ? `Pick one ${genre} show this season that’s clearly different — reunion tour, album play-through, or a venue you’ve never tried — instead of another “default” arena date.`
        : "Pick one show this season that’s clearly different — reunion tour, album play-through, or a new venue — instead of another “default” arena date.",
  },
  {
    category: "discovery",
    priority: 66,
    when: (r) => r.tone === "mixed",
    title: "Contrast your last two fun scores",
    message: () =>
      "On My Concerts, compare this show’s fun rating and cost per hour to your best and worst entries. The gap usually points to venue size or trip length, not just the artist.",
  },
];

const ACTIVE_RULES = SUGGESTION_RULES;

export function getExperienceSuggestions(
  responses: ExperienceResponses,
  genre: string | null
): ExperienceSuggestion[] {
  const matched = ACTIVE_RULES.filter((rule) => rule.when(responses))
    .map((rule) => ({
      category: rule.category,
      priority: rule.priority,
      title: rule.title,
      message: rule.message(genre),
    }))
    .sort((a, b) => b.priority - a.priority);

  const seenCategories = new Set<SuggestionCategory>();
  const picked: ExperienceSuggestion[] = [];

  for (const tip of matched) {
    if (seenCategories.has(tip.category)) continue;
    seenCategories.add(tip.category);
    picked.push({
      title: tip.title,
      message: tip.message,
      category: tip.category,
    });
    if (picked.length >= 4) break;
  }

  if (picked.length < 2) {
    const fallbacks: ExperienceSuggestion[] = [
      {
        category: "benchmark",
        title: "Build your personal “best show” profile",
        message:
          "After three or more logged concerts, your Dashboard charts which spending categories and fun scores cluster together — use that as a buying guide.",
      },
      {
        category: "discovery",
        title: "Let the data pick the next ticket",
        message: genre
          ? `Sort My Concerts by Fun Points per $100 and filter mentally for ${genre} — double down on what already beat your average.`
          : "Sort My Concerts by Fun Points per $100 and double down on trips that already beat your average.",
      },
    ];
    for (const fb of fallbacks) {
      if (picked.length >= 3) break;
      if (!seenCategories.has(fb.category)) {
        seenCategories.add(fb.category);
        picked.push(fb);
      }
    }
  }

  return picked.slice(0, 4);
}

export function parseExperienceResponses(
  raw: unknown
): ExperienceResponses | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (
    !o.tone ||
    !Array.isArray(o.mainFactors) ||
    !o.venueRating ||
    !o.valueRating ||
    !o.wouldReturn
  ) {
    return null;
  }
  return {
    tone: o.tone as ExperienceTone,
    mainFactors: o.mainFactors as string[],
    venueRating: o.venueRating as ExperienceResponses["venueRating"],
    valueRating: o.valueRating as ExperienceResponses["valueRating"],
    wouldReturn: o.wouldReturn as ExperienceResponses["wouldReturn"],
    crowdEnergy:
      (o.crowdEnergy as ExperienceResponses["crowdEnergy"]) ??
      DEFAULT_EXPERIENCE_FIELDS.crowdEnergy,
    seatType:
      (o.seatType as ExperienceResponses["seatType"]) ??
      DEFAULT_EXPERIENCE_FIELDS.seatType,
    recommendToFriend:
      (o.recommendToFriend as ExperienceResponses["recommendToFriend"]) ??
      DEFAULT_EXPERIENCE_FIELDS.recommendToFriend,
  };
}
