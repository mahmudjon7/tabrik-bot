export type Lang = "uz" | "ru";

export type L10n = { uz: string; ru: string };

export type Category = "wedding" | "birthday" | "mom" | "girl" | "celebration";

/** Milliy bayramlar. */
export type HolidayId = "navroz" | "ramazon" | "qurbon" | "mustaqillik" | "ustoz" | "yangiyil" | "himoyachi" | "konstitutsiya" | "til";

export type Level = "calm" | "medium" | "rich";

export type Mechanic =
  | "none"
  | "curtains"
  | "scratch"
  | "envelope"
  | "cake"
  | "ribbon"
  | "treasure"
  | "wheel"
  | "origami"
  | "hold"
  | "swipe"
  | "balloons"
  | "moon"
  | "silk"
  | "scroll"
  | "bloom"
  | "rings"
  | "pearl"
  | "mihrab"
  | "key"
  | "petals"
  | "lanterns"
  | "butterfly"
  | "cord"
  | "bouquet"
  | "letters"
  | "crown"
  | "clock"
  | "sumalak";

/** Shablon ortidagi jonli manzara turi. */
export type BackdropKind = "floral" | "stars" | "aurora" | "clouds" | "bokeh" | "hearts" | "petals" | "none";

export type Motif =
  | "silk"
  | "olive"
  | "roseLine"
  | "goldFrame"
  | "lavender"
  | "terracotta"
  | "pearl"
  | "dew"
  | "swiss"
  | "mihrab"
  | "sapphire"
  | "gate"
  | "moon"
  | "burgundyRose"
  | "emeraldArch"
  | "eiffel"
  | "boarding"
  | "blossom"
  | "crown"
  | "balloons"
  | "curtain"
  | "waxSeal"
  | "playful"
  | "cake"
  | "foil"
  | "ribbon"
  | "galaxy"
  | "chest"
  | "wheel"
  | "origami";

export type TemplateTheme = {
  background: string;
  surface: string;
  surfaceStrong: string;
  border: string;
  ink: string;
  muted: string;
  accent: string;
  accentSoft: string;
  glow: string;
  dark: boolean;
};

export type ScheduleItem = {
  id: string;
  time: string;
  title: string;
  note?: string;
};

export type InvitationData = {
  eventTitle: string;
  names: string;
  guestName: string;
  date: string;
  venue: string;
  mapUrl: string;
  message: string;
  schedule: ScheduleItem[];
  trackId: string;
  dressCode: string;
  hostLine: string;
  /** Host-uploaded photos, shown in this order inside the invitation. */
  photos?: string[];
  /** Optional custom cover photo; falls back to the template's own cover. */
  coverPhoto?: string;
  /** Tug'ilgan kun kimga: tilaklar va gullar shunga qarab tanlanadi. */
  audience?: Audience;
  /** Tanlangan orqa fon: tayyor fon nomi yoki yuklangan rasm manzili. */
  bg?: string;
};

export type Audience = "mom" | "love" | "girl" | "friend";

export type TemplateGallery = {
  /** Full-bleed cover photo used in the catalogue card, hero and entry gate. */
  cover?: string;
  /** Extra photos shown as a "love story" strip inside the invitation. */
  photos?: string[];
  /** Palace / wedding-hall photo shown above the map and schedule. */
  venue?: string;
  /** CSS object-position for the cover, e.g. "50% 30%". */
  focus?: string;
  /** How the love-story photos move: continuous marquee or auto-advancing 2-up pages. */
  storyLayout?: "marquee" | "duo";
};

export type TemplateDef = {
  id: string;
  order: number;
  name: string;
  nameRu: string;
  category: Category;
  level: Level;
  tagline: L10n;
  description: L10n;
  motif: Motif;
  mechanic: Mechanic;
  secondary?: "scratch";
  theme: TemplateTheme;
  backdrop?: BackdropKind;
  /** Tabrik: joy, vaqt, dastur va mehmonlar javobi yo'q, matni ismga qarab tanlanadi. */
  greeting?: boolean;
  holiday?: HolidayId;
  /** public/bg dagi fon surati nomi. */
  photo?: string;
  gallery?: TemplateGallery;
  trackId: string;
  demo: {
    names: string;
    namesRu?: string;
    eventTitle: string;
    eventTitleRu?: string;
    guestName: string;
    guestNameRu?: string;
    date: string;
    venue: string;
    mapUrl: string;
    message: string;
    messageRu?: string;
    schedule: { time: string; title: string; titleRu?: string; note?: string; noteRu?: string }[];
    dressCode: string;
    dressCodeRu?: string;
    hostLine: string;
    hostLineRu?: string;
  };
};

export type MusicMood = "wedding" | "romance" | "birthday" | "nasheed";

export type MusicTrack = {
  id: string;
  title: string;
  artist: string;
  mood: MusicMood;
  src: string;
  sourceFile: string;
  durationHint: string;
  /** Second where the emotional core (chorus / main melody) begins. */
  startAt: number;
};
