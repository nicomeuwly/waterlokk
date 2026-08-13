// Rules about the active window (wake → sleep).
//
// The window lives inside a single calendar day: reminders fire at
// wake + n × interval, strictly before sleep, and the steppers on both
// schedule screens keep sleep > wake. It therefore cannot cross midnight —
// a deliberate limit, not an oversight: the dose maths, the notification
// schedule and the native DeviceActivity window all assume one day.

/** Minutes from midnight past which a bedtime is late enough that the user is
 *  plausibly reaching for a window the app can't express. Screens surface the
 *  midnight cut-off from here so a night owl doesn't read silence as a bug.
 *
 *  Strictly above the 22:00 default: a note everyone sees on arrival is
 *  wallpaper, and this one has to still register when it matters. */
export const LATE_SLEEP_MIN = 22 * 60 + 15;

/** True when the chosen bedtime warrants telling the user reminders stop at
 *  midnight. `sleepMin` is minutes from midnight. */
export function estCoucheTardif(sleepMin: number): boolean {
  return sleepMin >= LATE_SLEEP_MIN;
}
