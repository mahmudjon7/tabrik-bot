import type { MusicMood, MusicTrack } from "./types";

/**
 * Every audio file from ../BlissDay_music was copied into /public/music
 * with a URL-safe slug. This registry keeps the original filename so the
 * display titles stay human readable.
 */
export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: "tamally-maak",
    title: "Tamally Maak",
    artist: "Amr Diab",
    mood: "wedding",
    src: "/music/tamally-maak.mp3",
    sourceFile: "@AmrDiab - Tamally Maak.mp3",
    durationHint: "4:10",
    startAt: 58,
  },
  {
    id: "lovesong",
    title: "Love Song",
    artist: "Adele",
    mood: "romance",
    src: "/music/lovesong.mp3",
    sourceFile: "Adele - Lovesong (Lyric Video).mp3",
    durationHint: "5:16",
    startAt: 64,
  },
  {
    id: "ja-tebia-liubliu",
    title: "Ja Tebia Liubliu",
    artist: "Adriano Celentano",
    mood: "wedding",
    src: "/music/ja-tebia-liubliu.mp3",
    sourceFile: "Adriano Celentano Official - Ja Tebia Liubliu (Remastered).mp3",
    durationHint: "4:10",
    startAt: 44,
  },
  {
    id: "ordinary",
    title: "Ordinary",
    artist: "Alex Warren",
    mood: "romance",
    src: "/music/ordinary.mp3",
    sourceFile: "Alex Warren - Ordinary (Official Video).mp3",
    durationHint: "3:14",
    startAt: 54,
  },
  {
    id: "anil-emre-daldal-m",
    title: "M",
    artist: "Anıl Emre Daldal",
    mood: "birthday",
    src: "/music/anil-emre-daldal-m.mp3",
    sourceFile: "Anıl Emre Daldal - M.mp3",
    durationHint: "3:46",
    startAt: 49,
  },
  {
    id: "wildflower",
    title: "Wildflower",
    artist: "Billie Eilish",
    mood: "romance",
    src: "/music/wildflower.mp3",
    sourceFile: "Billie Eilish - WILDFLOWER (Official Lyric Video).mp3",
    durationHint: "4:21",
    startAt: 57,
  },
  {
    id: "perfect",
    title: "Perfect",
    artist: "Ed Sheeran",
    mood: "wedding",
    src: "/music/perfect.mp3",
    sourceFile: "Ed Sheeran - Perfect.mp3",
    durationHint: "4:23",
    startAt: 61,
  },
  {
    id: "die-with-a-smile",
    title: "Die With A Smile",
    artist: "Lady Gaga & Bruno Mars",
    mood: "romance",
    src: "/music/die-with-a-smile.mp3",
    sourceFile: "Lady_Gaga,_Bruno_Mars_Die_With_A_Smile_Official_Music_Video.mp3",
    durationHint: "4:12",
    startAt: 66,
  },
  {
    id: "i-wanna-be-yours",
    title: "I Wanna Be Yours",
    artist: "Arctic Monkeys",
    mood: "romance",
    src: "/music/i-wanna-be-yours.mp3",
    sourceFile: "Official Arctic Monkeys - I Wanna Be Yours.mp3",
    durationHint: "3:03",
    startAt: 37,
  },
  {
    id: "everything-is-romantic-remix",
    title: "Everything Is Romantic",
    artist: "purple drip boy · Alina Kay remix",
    mood: "birthday",
    src: "/music/everything-is-romantic-remix.mp3",
    sourceFile: "purple_drip_boy_Everything_is_romantic_Alina_Kay_TikTok_Remix.mp3",
    durationHint: "3:28",
    startAt: 24,
  },
  {
    id: "sweater-weather",
    title: "Sweater Weather",
    artist: "The Neighbourhood",
    mood: "romance",
    src: "/music/sweater-weather.mp3",
    sourceFile: "The Neighbourhood - Sweater Weather (Official Video).mp3",
    durationHint: "4:00",
    startAt: 51,
  },
  {
    id: "arusat-al-noor",
    title: "Arusat Al Noor",
    artist: "Mohammed Al Muqit",
    mood: "nasheed",
    src: "/music/arusat-al-noor.mp3",
    sourceFile: "عروسة النور - محمد المقيط.mp3",
    durationHint: "4:34",
    startAt: 42,
  },
];

export const MOOD_LABELS: Record<MusicMood, { uz: string; ru: string }> = {
  wedding: { uz: "To'y & Nikoh", ru: "Свадьба и никох" },
  romance: { uz: "Romantika", ru: "Романтика" },
  birthday: { uz: "Tug'ilgan kun", ru: "День рождения" },
  nasheed: { uz: "Nashida", ru: "Нашид" },
};

export function getTrack(id: string | null | undefined): MusicTrack {
  return MUSIC_TRACKS.find((track) => track.id === id) ?? MUSIC_TRACKS[6];
}

export function getTrackIndex(id: string): number {
  const index = MUSIC_TRACKS.findIndex((track) => track.id === id);
  return index < 0 ? 0 : index;
}
