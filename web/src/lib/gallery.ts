import type { TemplateGallery } from "./types";

const SET_PHOTO = /^\/images\/wedding\/(set\d+)-\d+\.(?:jpe?g|png|webp|avif)$/i;

/** Returns the uploaded folder/set identifier (e.g. "set3") for built-in wedding photos. */
export function photoSetId(src: string | undefined | null): string | null {
  if (!src) return null;
  const match = src.match(SET_PHOTO);
  return match ? match[1].toLowerCase() : null;
}

/**
 * Built-in gallery photos must come from the exact same uploaded set as the cover.
 * Photos from other sets are dropped so two different couples never appear in one invitation.
 * Custom host uploads (which are not `/images/wedding/set*` paths) are always kept as-is.
 */
export function sameSetPhotos(cover: string | undefined | null, photos: string[] | undefined | null): string[] {
  const list = (photos ?? []).filter(Boolean);
  if (list.length === 0) return [];
  const setKey = photoSetId(cover);
  if (!setKey) return list;
  return list.filter((src) => photoSetId(src) === setKey);
}

export function sameSetGallery(gallery: TemplateGallery | undefined): TemplateGallery | undefined {
  if (!gallery) return gallery;
  const photos = sameSetPhotos(gallery.cover, gallery.photos);
  if (photos.length === (gallery.photos ?? []).filter(Boolean).length) return gallery;
  return { ...gallery, photos };
}
