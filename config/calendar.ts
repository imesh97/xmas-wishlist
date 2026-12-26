export type CalendarDayContentType =
  | "message"
  | "activity"
  | "trivia"
  | "playlist"
  | "announcement";

export type CalendarDay = {
  day: number; // 1-24
  title: string;
  description: string;
  contentType: CalendarDayContentType;
  imageUrl?: string;
  externalUrl?: string;
  urlLabel?: string;
};

export type CalendarDayWithMeta = CalendarDay & {
  locked: boolean;
  isToday: boolean;
  isRevealed: boolean;
};

const calendarDays: CalendarDay[] = [
  {
    day: 1,
    title: "field medals",
    description:
      "bouquets. for the real ones. the ones who been there since day one.",
    contentType: "message",
  },
  {
    day: 2,
    title: "comme des garcons",
    description: "two hearts ❤️",
    contentType: "message",
  },
  {
    day: 3,
    title: "bust down rollie avalanche",
    description: "for the model citizen.",
    contentType: "trivia",
  },
  {
    day: 4,
    title: "b.y.o.w.",
    description: "i brought recreation to class.",
    contentType: "activity",
  },
  {
    day: 5,
    title: "sourdough",
    description: "we'll get some bagels... and cream cheese.",
    contentType: "message",
  },
  {
    day: 6,
    title: "ovo sound",
    description: "any ting for any ting.",
    contentType: "activity",
  },
  {
    day: 7,
    title: "hoops only",
    description: "ball is life.",
    contentType: "activity",
  },
  {
    day: 8,
    title: "red bottoms",
    description: "step on 'em.",
    contentType: "activity",
  },
  {
    day: 9,
    title: "les canadiens",
    description: "allez allez.",
    contentType: "activity",
  },
  {
    day: 10,
    title: "apple music",
    description: "https://apple.ca",
    contentType: "trivia",
  },
  {
    day: 11,
    title: "trip",
    description: "one of wun.",
    contentType: "activity",
  },
  {
    day: 12,
    title: "cuffs",
    description: "yeah...",
    contentType: "activity",
  },
  {
    day: 13,
    title: "courtside w/ NBA",
    description: "wear your jersey.",
    contentType: "activity",
  },
  {
    day: 14,
    title: "arsenal booth",
    description: "studio time.",
    contentType: "activity",
  },
  {
    day: 15,
    title: "california gurls",
    description: "from snoop dogg.",
    contentType: "announcement",
  },
  {
    day: 16,
    title: "ALL RED",
    description: "yo, i put snow bunnies on.",
    externalUrl: "https://open.spotify.com/album/2QRedhP5RmKJiJ1i8VgDGR",
    urlLabel: "whole lotta red",
    contentType: "playlist",
  },
  {
    day: 17,
    title: "vinyl player",
    description: "we'll get vinyls.",
    contentType: "playlist",
  },
  {
    day: 18,
    title: "stockings",
    description: "lingerie? pick your poison.",
    contentType: "activity",
  },
  {
    day: 19,
    title: "street hockey",
    description: "Team Canada ting.",
    contentType: "activity",
  },
  {
    day: 20,
    title: "automobile",
    description: "from your Bat-man >:)",
    contentType: "announcement",
  },
  {
    day: 21,
    title: "bling ring",
    description: "for my crown jewel.",
    contentType: "trivia",
  },
  {
    day: 22,
    title: "exorcism",
    description: "yeah...",
    contentType: "trivia",
  },
  {
    day: 23,
    title: "christmas eve eve",
    description: "a ring 💍",
    contentType: "announcement",
  },
  {
    day: 24,
    title: "christmas eve",
    description: "vacation time!",
    contentType: "activity",
  },
];

export const calendarConfig = {
  days: calendarDays,
  timezone: "America/New_York",
};
