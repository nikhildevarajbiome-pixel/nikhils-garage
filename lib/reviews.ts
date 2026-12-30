export interface Review {
  /** The client's own words, unedited. */
  quote: string;
  /** Person who wrote it. */
  name: string;
  /** Their business, e.g. "Beauty Trendz". */
  business: string;
  /** Stars the client actually gave, 1 to 5. Leave out if they gave none. */
  rating?: 1 | 2 | 3 | 4 | 5;
}

/** Real client reviews only. While this is empty, the live site shows no reviews at all. */
const REVIEWS: Review[] = [];

/** Layout placeholders for `npm run dev`. Never shown in a production build. */
const PLACEHOLDERS: Review[] = [
  {
    quote: "Placeholder. Your client’s review goes here, in their own words. Two or three sentences reads best.",
    name: "Client name",
    business: "Business name",
    rating: 5,
  },
  { quote: "Placeholder. A short review looks like this.", name: "Client name", business: "Business name", rating: 5 },
  {
    quote:
      "Placeholder. A longer review also fits. It can say what the business needed, how the work went and what changed once the website was live.",
    name: "Client name",
    business: "Business name",
    rating: 5,
  },
];

export function getReviews(): Review[] {
  if (REVIEWS.length > 0) return REVIEWS;
  return process.env.NODE_ENV === "production" ? [] : PLACEHOLDERS;
}
