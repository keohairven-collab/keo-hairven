/** The fallback poster for an uploaded video should be that video, even
 * on low power mode or when autoplay is disabled. Keep custom posters. */
export function filmPoster(src: string, poster?: string) {
  if (poster && !poster.startsWith("/assets/campaign/")) return poster;
  if (!/^https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/v\d+\//.test(src)) return poster;
  return src
    .replace("/video/upload/", "/video/upload/so_0,c_limit,w_900,q_auto/")
    .replace(/\.(mp4|mov|webm)(?=$|\?)/i, ".jpg");
}
export function isClip(src: string) {
  return /\.(mp4|webm|mov)(?:[?#]|$)/i.test(src) || /\/video\/upload\//i.test(src);
}
