import type { ExperienceResponses } from "@/lib/experience-feedback";

export type Concert = {
  id: string;
  user_id: string;
  concert_name: string;
  artist: string;
  genre: string | null;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  distance_from_home: number | null;
  hours_at_event: number;
  ticket_cost: number;
  ticket_fees: number;
  parking_cost: number;
  food_drink_cost: number;
  merchandise_cost: number;
  lodging_cost: number;
  travel_cost: number;
  other_cost: number;
  fun_rating: number;
  experience_responses: ExperienceResponses | null;
  notes: string | null;
  created_at: string;
};

export type ConcertInsert = Omit<Concert, "id" | "created_at">;

export type CostFields = Pick<
  Concert,
  | "ticket_cost"
  | "ticket_fees"
  | "parking_cost"
  | "food_drink_cost"
  | "merchandise_cost"
  | "lodging_cost"
  | "travel_cost"
  | "other_cost"
>;
