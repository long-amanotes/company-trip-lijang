const DICEBEAR_BASE = "https://api.dicebear.com/9.x/adventurer/svg";

/**
 * Returns a deterministic avatar URL for anonymous Q&A.
 * DiceBear uses any string as seed → mỗi id khác nhau = avatar khác nhau (không giới hạn số lượng).
 * Same id always gets the same avatar. Without id uses default seed.
 */
export function getAnonymousAvatarUrl(id?: string): string {
  const seed = id ?? "Anonymous";
  return `${DICEBEAR_BASE}?seed=${encodeURIComponent(seed)}`;
}

/** Default avatar URL when no id (e.g. composer). */
export const ANONYMOUS_AVATAR_URL = `${DICEBEAR_BASE}?seed=TripAdmin`;

/**
 * Pool avatar: dùng khi user chưa có avatar (chưa login hoặc chưa set ảnh).
 * Cùng seed (vd. user id) luôn trả về cùng một ảnh. Khi user login và có avatar thật thì dùng avatar thật.
 */
export function getPoolAvatarUrl(seed?: string): string {
  return getAnonymousAvatarUrl(seed ?? "default");
}
