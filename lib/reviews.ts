export interface Review {
  /** The client's own words, unedited. A blank line starts a new paragraph. */
  quote: string;
  /** Person or business that wrote it. */
  name: string;
  /** Role and/or business, when known. */
  detail?: string;
  /** Stars the client actually gave, 1 to 5. Leave out if unknown. */
  rating?: 1 | 2 | 3 | 4 | 5;
}

/** Real client reviews only. If the list is empty, the section is hidden. */
export const REVIEWS: Review[] = [
  {
    name: "Thaslim Arif",
    rating: 5,
    detail: "Owner, Seema Enterprises",
    quote: `I'm Taslim, owner of Seema Enterprises. I had the pleasure of working with Nikhil Devaraj to develop two websites for our business, including a fully functional e-commerce platform.

Nikhil is a highly skilled senior web developer who understands business needs and delivers professional solutions. He developed both websites within a total budget of ₹40,000, without compromising on design, functionality, or quality.

I truly appreciate his dedication, technical knowledge, creativity, and commitment to our project. His pricing is very reasonable compared to the quality of work he delivers.

In my experience, Nikhil Devaraj is one of the best and most affordable web developers in Bengaluru. I would highly recommend him to anyone looking to establish or grow their business online.`,
  },
  {
    name: "Brindavana Party Hall",
    rating: 5,
    quote: `Excellent work on developing our Brindavana Party Hall website! The design is elegant, professional, and user-friendly. We really appreciate the effort, creativity, and attention to detail that went into bringing our business online.

We are very happy with the final result and would highly recommend their services to anyone looking for professional website development.

Thank you for the wonderful work!`,
  },
  {
    name: "Sanath J",
    rating: 5,
    quote:
      "Great web development service from start to finish. They understood my requirements quickly, suggested practical improvements, and handled revisions without any hassle. The site runs smoothly on both mobile and desktop.",
  },
  {
    name: "Sadharma Tech",
    rating: 5,
    detail: "FabWoven",
    quote:
      "Nikhil did an excellent job developing our website, FabWoven, for our textile business. He understood our requirements and delivered a modern, professional, and user-friendly website that beautifully showcases our textile products. His technical expertise, creativity, attention to detail, and professionalism made the entire development process smooth. We are extremely happy with the final result and highly recommend Nikhil to anyone looking for high-quality website development services.",
  },
  {
    name: "Subash",
    rating: 5,
    quote:
      "I had a great experience with their website development services. The website is professionally designed, modern, user-friendly, and works smoothly across all devices. Their creativity, technical knowledge, attention to detail, and commitment to quality are truly impressive. They understood the requirements perfectly and delivered excellent work. Highly recommended for anyone looking for professional website design and development services!",
  },
];
