import type { Catalogue } from './fr';

// English catalogue. Same playful, second-person voice as the French.
//
// Where the French leans on a pun, this carries its own rather than a literal
// rendering — see the notification title.
export const en: Catalogue = {
  // ─── Common ────────────────────────────────────────────────────────────────
  'common.continue': 'Continue',
  'common.cancel': 'Cancel',
  'common.save': 'Save',
  'common.later': 'Later',
  'common.ok': 'OK',
  'common.day': 'day',
  'common.days': 'days',
  'common.ml': 'ml',
  'common.now': 'now',

  'common.decrease': 'Decrease',
  'common.increase': 'Increase',
  'notifPrime.title': 'The lock is the heart of the ritual.',
  'notifPrime.activate': 'Turn on reminders',

  // ─── Onboarding: welcome ───────────────────────────────────────────────────
  'welcome.headline': 'Drink.\nUnlock.\nCarry on.',
  'welcome.body':
    "A hydration ritual, not a tracker. Every reminder locks your phone. Drink your dose of water and it unlocks. That's it.",
  'welcome.cta': 'Get started',

  // ─── Onboarding: weight ────────────────────────────────────────────────────
  'weight.title': 'How much do you weigh?',
  'weight.subtitle': "We'll work out your daily hydration goal from it.",
  'weight.goalLabel': 'DAILY GOAL',
  'weight.cardLabel': 'Weight',
  'weight.a11ySlider': 'Select your weight in kilograms',

  // ─── Onboarding: schedule ──────────────────────────────────────────────────
  'schedule.title': "When are you up?",
  'schedule.subtitle': 'Reminders only arrive inside this window.',
  'schedule.wake': 'Wake up',
  'schedule.sleep': 'Bedtime',
  'schedule.summary': 'Active from {start} to {end} · {hours} h',
  'schedule.midnightNote':
    "Reminders stop at midnight: the window can't run into the next day.",

  // ─── Onboarding: interval ──────────────────────────────────────────────────
  'interval.title': 'How often?',
  'interval.subtitle': 'At a steady beat, your phone locks until you drink.',
  'interval.every1h': 'Every hour',
  'interval.every1h30': 'Every 1 h 30',
  'interval.every2h': 'Every 2 hours',
  'interval.mostRegular': 'the steadiest',
  'interval.balanced': 'balanced',
  'interval.discreet': 'low-key',

  'interval.summary': 'That is ≈ {count} reminders between {start} and {end}',

  // ─── Onboarding: goal reveal ───────────────────────────────────────────────
  'goalReveal.eyebrow': 'YOUR RITUAL IS READY',
  'goalReveal.title': "Here we go. This is your hydration day.",
  'goalReveal.goalLabel': 'DAILY GOAL',
  'goalReveal.remindersPerDay': 'reminders/day',
  'goalReveal.pace': 'pace',
  'goalReveal.start': 'start',

  // ─── Home ──────────────────────────────────────────────────────────────────
  'home.title': 'Today',
  'home.remaining': '{amount} ml to go',
  'home.over': '+{amount} ml past your goal',
  'home.addWater': 'Add water',
  'home.nextReminder': 'Next reminder',
  'home.reminderFired': 'Reminder time!',
  'home.drinkYourDose': 'Drink your dose →',
  'home.remindersOff': 'Reminders off',
  'home.tomorrowAt': 'Tomorrow {time}',
  'home.ritualPaused': 'Ritual paused',
  'home.ritualUnlock': 'Turn on the lock and reminders',
  'home.a11yActivateRitual': 'Turn on the ritual',
  'home.a11yNextReminder': 'Next reminder',

  // ─── Add water ─────────────────────────────────────────────────────────────
  'addWater.title': 'Add water',
  'addWater.placeholder': 'Other amount (ml)',
  'addWater.add': 'Add',
  'addWater.a11yCustom': 'Custom amount in millilitres',
  'addWater.outOfRange': 'Enter an amount between 1 and {max} ml.',

  // ─── Unlock ────────────────────────────────────────────────────────────────
  'unlock.locked': 'PHONE LOCKED',
  'unlock.lockedSub': 'One dose of water and you’re back in',
  'unlock.question': 'How are you feeling,\nright now?',
  'unlock.ressentiOk': "I'm fine",
  'unlock.ressentiChaud': "I'm warm, a bit thirsty",
  'unlock.ressentiTresSoif': 'Really thirsty',
  'unlock.temperature': "It's {temp}°C right now",
  'unlock.doseLabel': 'RECOMMENDED DOSE',
  'unlock.doseSub': 'Exactly what you need to stay on pace.',
  'unlock.drank': 'Done, I drank it',
  'unlock.pouredSub': 'Cheers! Your phone is back.',

  // ─── History ───────────────────────────────────────────────────────────────
  'history.title': 'Your consistency',
  'history.subtitle': 'Last 7 days',
  'history.currentStreak': 'current streak',
  'history.daysReached': 'goals hit',
  'history.thisWeek': 'This week',
  'history.average': 'avg. {value} L',
  'history.bestStreak': 'Best streak',

  // ─── Settings ──────────────────────────────────────────────────────────────
  'settings.title': 'Settings',
  'settings.sectionHydration': 'HYDRATION',
  'settings.dailyGoal': 'Daily goal',
  'settings.activeHours': 'Active hours',
  'settings.reminderInterval': 'Reminder interval',
  'settings.sectionReminders': 'REMINDERS',
  'settings.notifications': 'Notifications',
  'settings.sectionLock': 'APP LOCK',
  'settings.screenTime': 'Screen Time',
  'settings.appBlocking': 'App blocking',
  'settings.permissionGranted': 'Allowed',
  'settings.permissionNeeded': 'Required for the app lock',
  'settings.blockedApps': 'Blocked apps',
  'settings.chooseApps': 'Choose',
  'settings.noAppsSelected': 'No app selected — the lock is inactive',
  'settings.sectionWeather': 'WEATHER & LOCATION',
  'settings.locationAccess': 'Location access',
  'settings.locationDenied': 'Denied — the dose ignores the weather',
  'settings.currentWeather': 'Current weather',
  'settings.sectionSubscription': 'SUBSCRIPTION',
  'settings.plan': 'Plan',
  'settings.planPremium': 'Premium',
  'settings.planFree': 'Free',
  'settings.manageSubscription': 'Manage subscription',
  'settings.goPremium': 'Go Premium',
  'settings.goPremiumSub': 'Unlock the lock and the reminders',
  'settings.sectionData': 'DATA',
  'settings.deleteHistory': 'Delete history',
  'settings.erase': 'Erase',
  'settings.weightModalTitle': 'Your weight',
  'settings.scheduleModalTitle': 'Active hours',
  'settings.intervalModalTitle': 'Reminder frequency',
  'settings.scheduleSummary': 'Active window from {start} to {end} · {hours} h',
  'settings.deleteConfirmTitle': 'Delete all data',
  'settings.deleteConfirmBody':
    'Your entire intake history will be erased for good. This cannot be undone.',
  'settings.delete': 'Delete',
  'settings.deletedTitle': 'Data deleted',
  'settings.deletedBody': 'Your history has been erased.',
  'settings.restoredTitle': 'Purchases restored',
  'settings.restoredBody': 'Your subscription is active.',
  'settings.noPurchaseTitle': 'No purchase found',
  'settings.noPurchaseBody': 'No active subscription to restore.',
  'settings.openFailedTitle': "Couldn't open",
  'settings.openFailedBody': 'Manage your subscriptions from your phone Settings.',
  'settings.blockerDeniedTitle': 'Access denied',
  'settings.blockerDeniedBody': 'To turn it on, go to Settings → Screen Time → WaterLokk.',
  'settings.openSettings': 'Open Settings',

  // ─── Tabs ──────────────────────────────────────────────────────────────────
  'tabs.home': 'Home',
  'tabs.history': 'Consistency',
  'tabs.settings': 'Settings',


  // ─── Onboarding: notifications recover ─────────────────────────────────────
  'notifRecover.title': 'Without reminders, the ritual dies out.',
  'notifRecover.body': "Here's what that changes over a typical week.",
  'notifRecover.activate': 'Turn them on after all',
  'notifRecover.skip': 'Continue without reminders',

  // ─── Onboarding: screen time ───────────────────────────────────────────────
  'screenTime.titleIos': 'Allow Screen Time access',
  'screenTime.titleAndroid': 'Blocking permissions',
  'screenTime.bodyIos':
    'A system permission is needed to lock your apps when reminders fire. Without it the app still works, just without the lock.',
  'screenTime.bodyAndroid':
    'To block your apps when reminders fire, WaterLokk needs two permissions in the Android settings.',
  'screenTime.grant': 'Allow access',

  // ─── Paywall ───────────────────────────────────────────────────────────────
  'paywall.feature1': 'Your phone locks at every reminder',
  'paywall.feature2': 'A dose tuned to the weather and your thirst',
  'paywall.feature3': 'Your streak, tracked without the fuss',
  'paywall.introTitle': 'Try WaterLokk\nfor free',
  'paywall.introSub': '7 days to build the ritual. No commitment.',
  'paywall.timelineTodayText': 'Full access unlocked: the lock, the doses, the ritual.',
  'paywall.timelineDay5': 'Day 5',
  'paywall.timelineDay5Text': "We'll let you know the trial is nearly over.",
  'paywall.timelineDay7': 'Day 7',
  'paywall.timelineDay7Text': 'First charge on {date}, only if you stay.',
  'paywall.planTitle': 'Choose your plan',
  'paywall.planYearly': 'Yearly',
  'paywall.planMonthly': 'Monthly',
  'paywall.planYearlyPerMonth': 'that is {price} €/month',
  'paywall.planLegal':
    'Renews automatically after the 7 free days. First charge on {date}. Cancel any time from your settings.',
  'paywall.cta': 'Start my 7 free days',
  'paywall.ctaSub': 'No commitment · Cancel any time',
  'paywall.skipApp': 'Not now',
  'paywall.skipOnboarding': 'Maybe later',
  'paywall.terms': 'Terms',
  'paywall.privacy': 'Privacy',
  'paywall.restore': 'Restore',
  'paywall.errorTitle': 'Something went wrong',
  'paywall.errorBody': "The purchase couldn't be completed. Try again in a moment.",

  'weight.hint': 'The goal is recalculated automatically.',
  'location.today': 'Today near you',
  'screenTime.step1Ios': "The system will ask for Screen Time access. That's the Apple feature that can block apps.",
  'screenTime.step2Ios': 'WaterLokk cannot see any of your Screen Time data. It only turns the lock on at the right moment.',
  'screenTime.step3Ios': 'You can revoke this permission any time in Settings → Screen Time.',
  'screenTime.step1Android': 'Display over other apps: this is what lets the lock screen appear when a reminder fires.',
  'screenTime.step2Android': 'Usage access: to detect when an app is opened and apply the lock.',
  'screenTime.step3Android': "These permissions live in Android's system settings. We'll take you straight there.",
  'notifPrime.body': "No reminder, no lock. WaterLokk locks your phone at the right moment. To reopen it, you drink just what you need — no more, no less.",


  // ─── App shield (native Screen Time overlay) ───────────────────────────────
  // {appName} is substituted by the extension with the blocked app's name.
  'shield.title': 'Water break 💧',
  'shield.subtitle': '{appName} is waiting until you drink.',
  'shield.primaryButton': 'Drink my dose',
  'shield.secondaryButton': 'Not now',
  'shield.tempUnlockTitle': 'All set!',
  'shield.tempUnlockSubtitle': 'Your break is starting. Try again in a second.',
  'shield.tempUnlockButton': 'OK',

  'shield.notifTitle': 'Your dose is waiting 💧',
  'shield.notifBody': 'Tap here: drink, and everything unlocks.',

  'android.overlayText': 'Open WaterLokk and drink your dose to take back control.',
  'android.notifText': 'Your dose is waiting. Drink to unlock your apps.',

  // ─── Notifications ─────────────────────────────────────────────────────────
  // The French title puns on "à l'eau" / "allô". English gets its own play on
  // "water break" rather than a literal translation.
  'notif.reminderTitle': 'Water break, no excuses 💧',
  'notif.reminderBody1': 'Stop scrolling. One dose of water and your phone is yours.',
  'notif.reminderBody2': 'Your phone is taking a break. Drink your dose to wake it up.',
  'notif.reminderBody3': 'Small sip, big win. Drink to unlock.',
  'notif.reminderBody4': 'Your dose is waiting. So is your phone.',
  'notif.trialEndTitle': 'Your free trial ends in 2 days',
  'notif.trialEndBody':
    'Just as promised, here’s your heads-up. Cancel in two taps, or do nothing to carry on.',
};
