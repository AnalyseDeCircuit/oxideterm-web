export function downloadPlatform({
  userAgent,
  platform,
  maxTouchPoints,
}: Pick<Navigator, "userAgent" | "platform" | "maxTouchPoints">) {
  if (/cros|windows phone/i.test(userAgent)) return null;
  // Android also advertises Linux, and iPadOS can present a desktop Mac UA.
  const device = userAgent + " " + platform;
  if (/android/i.test(device)) return "Android";
  if (/iphone|ipad|ipod/i.test(device) || (/mac/i.test(platform) && maxTouchPoints > 1)) {
    return "iOS";
  }
  if (/^win/i.test(platform) || /windows/i.test(userAgent)) return "Windows";
  if (/^mac/i.test(platform) || /macintosh/i.test(userAgent)) return "macOS";
  if (/linux/i.test(device)) return "Linux";
  return null;
}
