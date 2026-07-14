import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// Haptics are reserved for meaningful moments (dose drunk, goal reached,
// unlock) plus light touch feedback on primary actions. Everything is
// fire-and-forget and silently no-ops on web.

const supported = Platform.OS === 'ios' || Platform.OS === 'android';

export function tapLight() {
  if (supported) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

export function tapMedium() {
  if (supported) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

export function selectionTick() {
  if (supported) void Haptics.selectionAsync();
}

export function notifySuccess() {
  if (supported) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

// Ceremonial pattern for the big moments: goal at 100%, unlock confirmed.
export async function celebrate() {
  if (!supported) return;
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise((r) => setTimeout(r, 110));
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await new Promise((r) => setTimeout(r, 90));
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // haptics are never critical
  }
}
