type Haptic = "aim" | "dodge" | "hit" | "victory";
type Bridge = {
  selectionChanged(): void;
  impactOccurred(style: "light" | "heavy"): void;
  notificationOccurred(type: "error" | "success"): void;
};
export function triggerHaptic(type: Haptic) {
  if (typeof window === "undefined") return;
  const telegram = (window as Window & { Telegram?: { WebApp?: { HapticFeedback?: Bridge } } }).Telegram
    ?.WebApp;
  try {
    const feedback = telegram?.HapticFeedback;
    if (feedback) {
      if (type === "aim") feedback.selectionChanged();
      else if (type === "dodge") feedback.impactOccurred("light");
      else feedback.notificationOccurred(type === "hit" ? "error" : "success");
      return;
    }
  } catch {
    /* Older WebViews may reject the bridge call. */
  }
  try {
    navigator.vibrate?.({ aim: 7, dodge: 13, hit: 33, victory: [18, 36, 32] }[type]);
  } catch {
    /* Optional hardware. */
  }
}
