export interface Review {
  /** Project slug from lib/projects.ts. Sets the picture, the business name and the case study it appears on. */
  project: string;
  /** The client's own words, unedited. */
  quote: string;
  /** Person who wrote it. */
  name: string;
  /** Their role, e.g. "Owner". Optional. */
  role?: string;
}

/** Real client reviews only. While this is empty, the live site shows no reviews at all. */
const REVIEWS: Review[] = [];

/** Layout placeholders for `npm run dev`. Never shown in a production build. */
const PLACEHOLDERS: Review[] = [
  {
    project: "sadharma",
    quote: "Placeholder. The client's review goes here, in their own words. This one is two or three sentences, which is the length that reads best.",
    name: "Client name",
    role: "Role",
  },
  {
    project: "beauty-trendz",
    quote: "Placeholder. A short review looks like this.",
    name: "Client name",
    role: "Role",
  },
  {
    project: "krishna-vaibhav",
    quote:
      "Placeholder. A longer review also fits. It can describe what the business needed, how the work went and what changed once the website was live. The row simply grows with the text, so nothing has to be cut.",
    name: "Client name",
    role: "Role",
  },
];

export function getReviews(): Review[] {
  if (REVIEWS.length > 0) return REVIEWS;
  return process.env.NODE_ENV === "production" ? [] : PLACEHOLDERS;
}

export function getProjectReviews(slug: string): Review[] {
  return getReviews().filter((review) => review.project === slug);
}
