const STORAGE_KEY = "kidoedu_ref";
const REFERRAL_PATTERN = /^[A-Z0-9]{4,16}$/;
const REFERRAL_TTL = 30 * 24 * 60 * 60 * 1000;

export function captureReferral() {
  const { location, history } = window;
  const url = new URL(location.href);
  const code = url.searchParams.get("ref")?.trim().toUpperCase();
  if (!code || !REFERRAL_PATTERN.test(code)) return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ code, at: Date.now() }));
    url.searchParams.delete("ref");
    history.replaceState(history.state, "", url);
  } catch {
    // Checkout can continue when storage or history is unavailable.
  }
}

export function getReferralCode() {
  try {
    const referral = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (
      typeof referral?.code !== "string" ||
      !REFERRAL_PATTERN.test(referral.code) ||
      !Number.isFinite(referral.at) ||
      Date.now() - referral.at >= REFERRAL_TTL
    ) {
      return null;
    }

    return referral.code;
  } catch {
    return null;
  }
}
