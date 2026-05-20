"use client";

import { useCallback, useMemo, useState } from "react";
import { FunExperienceSection } from "@/components/FunExperienceSection";
import type { ExperienceResponses } from "@/lib/experience-feedback";
import { getExperienceTone } from "@/lib/experience-feedback";
import { createClient } from "@/lib/supabase/client";
import { FormFieldRow } from "@/components/FormFieldRow";
import { formatCurrency, getTotalCost } from "@/lib/concert-metrics";
import type { CostFields } from "@/types/concert";
import { CONCERT_GENRES } from "@/lib/genres";
import {
  FunMeter,
  IconMic,
  IconTicket,
  SectionTitle,
} from "@/components/concert-ui";

const EMPTY_COSTS: CostFields = {
  ticket_cost: 0,
  ticket_fees: 0,
  parking_cost: 0,
  food_drink_cost: 0,
  merchandise_cost: 0,
  lodging_cost: 0,
  travel_cost: 0,
  other_cost: 0,
};

const initialForm = {
  concert_name: "",
  artist: "",
  genre: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
  distance_from_home: "",
  hours_at_event: "",
  notes: "",
  fun_rating: 7,
  ticket_cost: "",
  ticket_fees: "",
  parking_cost: "",
  food_drink_cost: "",
  merchandise_cost: "",
  lodging_cost: "",
  travel_cost: "",
  other_cost: "",
};

export function ConcertForm() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [experience, setExperience] = useState<ExperienceResponses | null>(
    null
  );

  const handleExperienceChange = useCallback((data: ExperienceResponses) => {
    setExperience(data);
  }, []);

  const costPreview = useMemo(() => {
    const costs: Partial<CostFields> = {};
    for (const key of Object.keys(EMPTY_COSTS) as (keyof CostFields)[]) {
      costs[key] = parseFloat(form[key]) || 0;
    }
    return getTotalCost(costs);
  }, [form]);

  const update = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSuccess(false);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("You need to be logged in to save a concert.");
      setLoading(false);
      return;
    }

    const hours = parseFloat(form.hours_at_event);
    if (!hours || hours <= 0) {
      setError("Please enter how many hours you were at the event (must be greater than 0).");
      setLoading(false);
      return;
    }

    if (!experience || experience.mainFactors.length === 0) {
      setError(
        "Please answer the experience questions below your fun rating (pick at least one option)."
      );
      setLoading(false);
      return;
    }

    const payload = {
      user_id: user.id,
      concert_name: form.concert_name.trim(),
      artist: form.artist.trim(),
      genre: form.genre || null,
      venue: form.venue.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      concert_date: form.concert_date,
      distance_from_home: form.distance_from_home
        ? parseFloat(form.distance_from_home)
        : null,
      hours_at_event: hours,
      ticket_cost: parseFloat(form.ticket_cost) || 0,
      ticket_fees: parseFloat(form.ticket_fees) || 0,
      parking_cost: parseFloat(form.parking_cost) || 0,
      food_drink_cost: parseFloat(form.food_drink_cost) || 0,
      merchandise_cost: parseFloat(form.merchandise_cost) || 0,
      lodging_cost: parseFloat(form.lodging_cost) || 0,
      travel_cost: parseFloat(form.travel_cost) || 0,
      other_cost: parseFloat(form.other_cost) || 0,
      fun_rating: form.fun_rating,
      experience_responses: {
        ...experience,
        tone: getExperienceTone(form.fun_rating),
      },
      notes: form.notes.trim() || null,
    };

    const { error: insertError } = await supabase.from("concerts").insert(payload);

    setLoading(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setSuccess(true);
    setForm(initialForm);
    setExperience(null);
  };

  const costFields: { key: keyof CostFields; label: string }[] = [
    { key: "ticket_cost", label: "Ticket cost" },
    { key: "ticket_fees", label: "Ticket fees" },
    { key: "parking_cost", label: "Parking cost" },
    { key: "food_drink_cost", label: "Food and drink cost" },
    { key: "merchandise_cost", label: "Merchandise cost" },
    { key: "lodging_cost", label: "Hotel or lodging cost" },
    { key: "travel_cost", label: "Travel or gas cost" },
    { key: "other_cost", label: "Other cost" },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {success && (
        <div role="alert" className="alert alert-success">
          <span>Concert saved! Your dashboard and list are updated.</span>
        </div>
      )}
      {error && (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <section className="concert-card">
        <div className="concert-card-body">
          <SectionTitle icon={<IconMic />}>Concert details</SectionTitle>
          <FormFieldRow label="Concert name" htmlFor="concert_name">
            <input
              id="concert_name"
              className="input input-bordered w-full"
              value={form.concert_name}
              onChange={(e) => update("concert_name", e.target.value)}
              required
            />
          </FormFieldRow>
          <FormFieldRow label="Artist or band" htmlFor="artist">
            <input
              id="artist"
              className="input input-bordered w-full"
              value={form.artist}
              onChange={(e) => update("artist", e.target.value)}
              required
            />
          </FormFieldRow>
          <FormFieldRow
            label="Genre"
            htmlFor="genre"
            helper="Used for concert suggestions on your dashboard"
          >
            <select
              id="genre"
              className="select select-bordered w-full"
              value={form.genre}
              onChange={(e) => update("genre", e.target.value)}
              required
            >
              <option value="" disabled>
                Choose a genre
              </option>
              {CONCERT_GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </FormFieldRow>
          <FormFieldRow label="Venue" htmlFor="venue">
            <input
              id="venue"
              className="input input-bordered w-full"
              value={form.venue}
              onChange={(e) => update("venue", e.target.value)}
              required
            />
          </FormFieldRow>
          <FormFieldRow label="City" htmlFor="city">
            <input
              id="city"
              className="input input-bordered w-full"
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
              required
            />
          </FormFieldRow>
          <FormFieldRow label="State" htmlFor="state">
            <input
              id="state"
              className="input input-bordered w-full"
              value={form.state}
              onChange={(e) => update("state", e.target.value)}
              required
            />
          </FormFieldRow>
          <FormFieldRow label="Concert date" htmlFor="concert_date">
            <input
              id="concert_date"
              type="date"
              className="input input-bordered w-full"
              value={form.concert_date}
              onChange={(e) => update("concert_date", e.target.value)}
              required
            />
          </FormFieldRow>
          <FormFieldRow
            label="Distance from home"
            htmlFor="distance_from_home"
            helper="Miles (optional)"
          >
            <input
              id="distance_from_home"
              type="number"
              min="0"
              step="0.1"
              className="input input-bordered w-full"
              value={form.distance_from_home}
              onChange={(e) => update("distance_from_home", e.target.value)}
            />
          </FormFieldRow>
          <FormFieldRow
            label="Hours at event"
            htmlFor="hours_at_event"
            helper="Used to calculate cost per hour"
          >
            <input
              id="hours_at_event"
              type="number"
              min="0.25"
              step="0.25"
              className="input input-bordered w-full"
              value={form.hours_at_event}
              onChange={(e) => update("hours_at_event", e.target.value)}
              required
            />
          </FormFieldRow>
          <FormFieldRow label="Notes" htmlFor="notes" helper="Optional">
            <textarea
              id="notes"
              className="textarea textarea-bordered w-full min-h-[80px]"
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
            />
          </FormFieldRow>
        </div>
      </section>

      <section className="concert-card">
        <div className="concert-card-body">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <SectionTitle icon={<IconTicket />}>Costs</SectionTitle>
            <div className="stat bg-gradient-to-br from-primary/15 to-secondary/10 rounded-lg px-4 py-2 ring-1 ring-primary/20">
              <div className="stat-title text-xs">Total concert cost</div>
              <div className="stat-value text-xl text-primary">
                {formatCurrency(costPreview)}
              </div>
            </div>
          </div>
          <p className="text-sm text-base-content/60 -mt-2">
            Enter what you spent in each category. Leave blank for $0.
          </p>
          {costFields.map(({ key, label }) => (
            <FormFieldRow key={key} label={label} htmlFor={key}>
              <label className="input input-bordered flex items-center gap-2 w-full">
                <span className="text-base-content/50">$</span>
                <input
                  id={key}
                  type="number"
                  min="0"
                  step="0.01"
                  className="grow min-w-0"
                  value={form[key]}
                  onChange={(e) => update(key, e.target.value)}
                />
              </label>
            </FormFieldRow>
          ))}
        </div>
      </section>

      <section className="concert-card">
        <div className="concert-card-body">
          <SectionTitle icon={<span className="text-lg">🎸</span>}>
            How fun was it?
          </SectionTitle>
          <FormFieldRow label="Fun rating" htmlFor="fun_rating">
            <div className="w-full space-y-4">
              <FunMeter rating={form.fun_rating} />
              <input
                id="fun_rating"
                type="range"
                min={1}
                max={10}
                step={1}
                className="range range-primary w-full"
                value={form.fun_rating}
                onChange={(e) =>
                  update("fun_rating", parseInt(e.target.value, 10))
                }
              />
              <div className="flex justify-between text-xs text-base-content/60 px-1">
                <span>1 — Terrible</span>
                <span>10 — Best ever</span>
              </div>
            </div>
          </FormFieldRow>

          <FunExperienceSection
            funRating={form.fun_rating}
            genre={form.genre}
            onChange={handleExperienceChange}
          />
        </div>
      </section>

      <button
        type="submit"
        className="btn btn-primary btn-lg w-full sm:w-auto shadow-md"
        disabled={loading}
      >
        {loading ? (
          <span className="loading loading-spinner loading-sm" />
        ) : (
          "Save concert"
        )}
      </button>
    </form>
  );
}
