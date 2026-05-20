"use client";

import type { Concert } from "@/types/concert";
import {
  formatCurrency,
  formatDate,
  getCostPerHour,
  getFunPointsPer100,
  getTopCategories,
  getTotalCost,
} from "@/lib/concert-metrics";
import {
  getExperienceSuggestions,
  getExperienceSummaryLabels,
  getExperienceTone,
  getFactorLabel,
  parseExperienceResponses,
} from "@/lib/experience-feedback";

export function ConcertCard({ concert }: { concert: Concert }) {
  const totalCost = getTotalCost(concert);
  const costPerHour = getCostPerHour(totalCost, concert.hours_at_event);
  const funPoints = getFunPointsPer100(concert.fun_rating, totalCost);
  const topCategories = getTopCategories(concert);
  const experience = parseExperienceResponses(concert.experience_responses);
  const tone = experience?.tone ?? getExperienceTone(concert.fun_rating);
  const tips =
    experience
      ? getExperienceSuggestions(experience, concert.genre)
      : [];
  const experienceDetails = experience
    ? getExperienceSummaryLabels(experience)
    : [];

  const funAccent =
    concert.fun_rating >= 7
      ? "fun-card-good"
      : concert.fun_rating <= 4
        ? "fun-card-low"
        : "fun-card-mid";

  return (
    <article className={`card concert-card ticket-card ${funAccent}`}>
      <div className="card-body gap-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
          <div>
            <h2 className="card-title text-xl">{concert.concert_name}</h2>
            <p className="text-base-content/70">{concert.artist}</p>
            {concert.genre && (
              <span className="badge badge-outline badge-sm mt-1">
                {concert.genre}
              </span>
            )}
            <p className="text-sm text-base-content/60">
              {concert.venue} · {concert.city}, {concert.state}
            </p>
            <p className="text-sm font-medium mt-1">
              {formatDate(concert.concert_date)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 sm:justify-end">
            <span className="badge badge-primary badge-lg">
              Fun: {concert.fun_rating}/10
            </span>
            <span className="badge badge-secondary badge-lg">
              {formatCurrency(totalCost)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="stat bg-base-200 rounded-lg p-3">
            <div className="stat-title text-xs">Cost per hour</div>
            <div className="stat-value text-lg">
              {costPerHour !== null ? formatCurrency(costPerHour) : "—"}
            </div>
          </div>
          <div className="stat bg-base-200 rounded-lg p-3">
            <div className="stat-title text-xs">Fun Points per $100</div>
            <div className="stat-value text-lg">
              {funPoints !== null ? funPoints.toFixed(2) : "—"}
            </div>
          </div>
          {concert.distance_from_home != null && (
            <div className="stat bg-base-200 rounded-lg p-3 col-span-2 sm:col-span-1">
              <div className="stat-title text-xs">Distance from home</div>
              <div className="stat-value text-lg">
                {concert.distance_from_home} mi
              </div>
            </div>
          )}
        </div>

        {experience && experience.mainFactors.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">What stood out</p>
            <div className="flex flex-wrap gap-2">
              {experience.mainFactors.map((id) => (
                <span key={id} className="badge badge-ghost badge-sm">
                  {getFactorLabel(id, tone)}
                </span>
              ))}
            </div>
            {experienceDetails.length > 0 && (
              <p className="text-xs text-base-content/60 mt-2">
                Crowd: {experienceDetails[0]} · Spot: {experienceDetails[1]} ·
                Recommend: {experienceDetails[2]}
              </p>
            )}
          </div>
        )}

        {tips.length > 0 && (
          <div className="rounded-lg bg-base-200/80 p-3 space-y-2">
            <p className="text-sm font-medium">Ideas for next time</p>
            {tips.slice(0, 2).map((t, i) => (
              <p key={i} className="text-xs text-base-content/70">
                <span className="font-medium">{t.title}:</span> {t.message}
              </p>
            ))}
          </div>
        )}

        {topCategories.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Main cost categories</p>
            <div className="flex flex-wrap gap-2">
              {topCategories.map((cat) => (
                <span key={cat.label} className="badge badge-outline">
                  {cat.label}: {formatCurrency(cat.amount)}
                </span>
              ))}
            </div>
          </div>
        )}

        {concert.notes && (
          <div className="border-t border-base-300 pt-3">
            <p className="text-sm font-medium">Notes</p>
            <p className="text-sm text-base-content/80 whitespace-pre-wrap">
              {concert.notes}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
