"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CROWD_ENERGY_OPTIONS,
  DEFAULT_EXPERIENCE_FIELDS,
  getExperienceSuggestions,
  getExperienceTone,
  getMainFactorOptions,
  getMainQuestionTitle,
  RECOMMEND_OPTIONS,
  RETURN_OPTIONS,
  SEAT_TYPE_OPTIONS,
  VALUE_OPTIONS,
  VENUE_OPTIONS,
  type ExperienceResponses,
} from "@/lib/experience-feedback";
import { IconSparkle } from "@/components/concert-ui";

const emptyExperience = (): Omit<ExperienceResponses, "tone"> => ({
  mainFactors: [],
  ...DEFAULT_EXPERIENCE_FIELDS,
});

type FunExperienceSectionProps = {
  funRating: number;
  genre: string;
  onChange: (data: ExperienceResponses) => void;
};

export function FunExperienceSection({
  funRating,
  genre,
  onChange,
}: FunExperienceSectionProps) {
  const tone = getExperienceTone(funRating);
  const [exp, setExp] = useState(() => ({
    ...emptyExperience(),
    tone,
  }));

  useEffect(() => {
    const newTone = getExperienceTone(funRating);
    setExp((prev) => {
      if (prev.tone === newTone) return { ...prev, tone: newTone };
      return { ...emptyExperience(), tone: newTone };
    });
  }, [funRating]);

  const fullResponses: ExperienceResponses = useMemo(
    () => ({ ...exp, tone }),
    [exp, tone]
  );

  useEffect(() => {
    onChange(fullResponses);
  }, [fullResponses, onChange]);

  const factorOptions = getMainFactorOptions(tone);
  const suggestions = getExperienceSuggestions(
    fullResponses,
    genre || null
  );

  const toggleFactor = (id: string) => {
    setExp((prev) => ({
      ...prev,
      mainFactors: prev.mainFactors.includes(id)
        ? prev.mainFactors.filter((f) => f !== id)
        : [...prev.mainFactors, id],
    }));
  };

  const toneAlert =
    tone === "good"
      ? "alert-success"
      : tone === "bad"
        ? "alert-error"
        : "alert-warning";

  const toneMessage =
    tone === "good"
      ? `You rated this ${funRating}/10 — nice! Tell us what went right.`
      : tone === "bad"
        ? `You rated this ${funRating}/10 — we'll help you learn from it.`
        : `You rated this 5/10 — a mixed bag. Pick what stood out either way.`;

  const toneEmoji =
    tone === "good" ? "✨" : tone === "bad" ? "🎭" : "🎪";

  return (
    <div className="concert-experience-panel space-y-5">
      <div className={`alert ${toneAlert} text-sm shadow-sm`}>
        <span className="text-lg" aria-hidden>
          {toneEmoji}
        </span>
        <span>{toneMessage}</span>
      </div>

      <div>
        <p className="font-medium text-sm mb-2">{getMainQuestionTitle(tone)}</p>
        <p className="text-xs text-base-content/60 mb-2">
          Select all that apply
        </p>
        <div className="flex flex-wrap gap-2">
          {factorOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`btn btn-sm chip-select ${
                exp.mainFactors.includes(opt.id)
                  ? "btn-primary"
                  : "btn-outline"
              }`}
              onClick={() => toggleFactor(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <RadioQuestion
        label="How was the venue?"
        name="venueRating"
        value={exp.venueRating}
        options={VENUE_OPTIONS}
        onChange={(venueRating) =>
          setExp((p) => ({
            ...p,
            venueRating: venueRating as ExperienceResponses["venueRating"],
          }))
        }
      />

      <RadioQuestion
        label="Was it worth the money?"
        name="valueRating"
        value={exp.valueRating}
        options={VALUE_OPTIONS}
        onChange={(valueRating) =>
          setExp((p) => ({
            ...p,
            valueRating: valueRating as ExperienceResponses["valueRating"],
          }))
        }
      />

      <RadioQuestion
        label="Would you see this artist again?"
        name="wouldReturn"
        value={exp.wouldReturn}
        options={RETURN_OPTIONS}
        onChange={(wouldReturn) =>
          setExp((p) => ({
            ...p,
            wouldReturn: wouldReturn as ExperienceResponses["wouldReturn"],
          }))
        }
      />

      <RadioQuestion
        label="How was the crowd energy?"
        name="crowdEnergy"
        value={exp.crowdEnergy}
        options={CROWD_ENERGY_OPTIONS}
        onChange={(crowdEnergy) =>
          setExp((p) => ({
            ...p,
            crowdEnergy: crowdEnergy as ExperienceResponses["crowdEnergy"],
          }))
        }
      />

      <RadioQuestion
        label="Where were you for the show?"
        name="seatType"
        value={exp.seatType}
        options={SEAT_TYPE_OPTIONS}
        onChange={(seatType) =>
          setExp((p) => ({
            ...p,
            seatType: seatType as ExperienceResponses["seatType"],
          }))
        }
      />

      <RadioQuestion
        label="Would you tell a friend to see this exact show?"
        name="recommendToFriend"
        value={exp.recommendToFriend}
        options={RECOMMEND_OPTIONS}
        onChange={(recommendToFriend) =>
          setExp((p) => ({
            ...p,
            recommendToFriend:
              recommendToFriend as ExperienceResponses["recommendToFriend"],
          }))
        }
      />

      {suggestions.length > 0 && (
        <div className="concert-tip-panel">
          <p className="font-semibold text-sm flex items-center gap-2">
            <IconSparkle className="h-4 w-4 text-secondary" />
            Suggestions for next time
          </p>
          {suggestions.map((s, i) => (
            <div
              key={i}
              className="text-sm pl-3 border-l-2 border-primary/40"
            >
              <p className="font-medium">{s.title}</p>
              <p className="text-base-content/70">{s.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RadioQuestion({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
}) {
  return (
    <div>
      <p className="font-medium text-sm mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <label
            key={opt.id}
            className={`btn btn-sm cursor-pointer chip-select ${
              value === opt.id ? "btn-secondary" : "btn-outline"
            }`}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              value={opt.id}
              checked={value === opt.id}
              onChange={() => onChange(opt.id)}
            />
            {opt.label}
          </label>
        ))}
      </div>
    </div>
  );
}
