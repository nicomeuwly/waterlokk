import type { Catalogue } from './fr';

// German catalogue. Informal "du" throughout, matching the French "tu".
//
// German compounds run long and the UI has tight pills and buttons, so labels
// are kept deliberately short where they sit in a constrained box (tabs,
// stat labels, buttons) — the shorter of two correct options wins.
export const de: Catalogue = {
  // ─── Common ────────────────────────────────────────────────────────────────
  'common.continue': 'Weiter',
  'common.cancel': 'Abbrechen',
  'common.save': 'Sichern',
  'common.later': 'Später',
  'common.ok': 'OK',
  'common.day': 'Tag',
  'common.days': 'Tage',
  'common.ml': 'ml',
  'common.now': 'jetzt',

  'common.decrease': 'Verringern',
  'common.increase': 'Erhöhen',
  'notifPrime.title': 'Die Sperre ist das Herz des Rituals.',
  'notifPrime.activate': 'Erinnerungen aktivieren',

  // ─── Onboarding: welcome ───────────────────────────────────────────────────
  'welcome.headline': 'Trink.\nEntsperr.\nWeiter.',
  'welcome.body':
    'Ein Trinkritual, kein Zähler. Bei jeder Erinnerung sperrt sich dein Handy. Trink deine Portion Wasser und es entsperrt sich. Ganz einfach.',
  'welcome.cta': 'Los geht’s',

  // ─── Onboarding: weight ────────────────────────────────────────────────────
  'weight.title': 'Wie viel wiegst du?',
  'weight.subtitle': 'Daraus berechnen wir dein tägliches Trinkziel.',
  'weight.goalLabel': 'TAGESZIEL',
  'weight.cardLabel': 'Gewicht',
  'weight.a11ySlider': 'Dein Gewicht in Kilogramm wählen',

  // ─── Onboarding: schedule ──────────────────────────────────────────────────
  'schedule.title': 'Wann bist du aktiv?',
  'schedule.subtitle': 'Erinnerungen kommen nur in diesem Zeitfenster.',
  'schedule.wake': 'Aufstehen',
  'schedule.sleep': 'Schlafen',
  'schedule.summary': 'Aktiv von {start} bis {end} · {hours} Std.',
  'schedule.midnightNote':
    'Erinnerungen enden um Mitternacht: Das Fenster kann nicht in den nächsten Tag reichen.',

  // ─── Onboarding: interval ──────────────────────────────────────────────────
  'interval.title': 'Wie oft?',
  'interval.subtitle': 'In festen Abständen sperrt sich dein Handy, bis du trinkst.',
  'interval.every1h': 'Jede Stunde',
  'interval.every1h30': 'Alle 1,5 Std.',
  'interval.every2h': 'Alle 2 Std.',
  'interval.mostRegular': 'am gleichmäßigsten',
  'interval.balanced': 'ausgewogen',
  'interval.discreet': 'dezent',

  'interval.summary': 'Das sind ≈ {count} Erinnerungen zwischen {start} und {end}',

  // ─── Onboarding: goal reveal ───────────────────────────────────────────────
  'goalReveal.eyebrow': 'DEIN RITUAL STEHT',
  'goalReveal.title': 'Fertig. Das ist dein Trinktag.',
  'goalReveal.goalLabel': 'TAGESZIEL',
  'goalReveal.remindersPerDay': 'Erinnerungen/Tag',
  'goalReveal.pace': 'Rhythmus',
  'goalReveal.start': 'Start',

  // ─── Home ──────────────────────────────────────────────────────────────────
  'home.title': 'Heute',
  'home.remaining': 'noch {amount} ml',
  'home.over': '+{amount} ml über dem Ziel',
  'home.addWater': 'Wasser hinzufügen',
  'home.nextReminder': 'Nächste Erinnerung',
  'home.reminderFired': 'Zeit zu trinken!',
  'home.drinkYourDose': 'Trink deine Portion →',
  'home.remindersOff': 'Erinnerungen aus',
  'home.tomorrowAt': 'Morgen {time}',
  'home.ritualPaused': 'Ritual pausiert',
  'home.ritualUnlock': 'Sperre und Erinnerungen aktivieren',
  'home.a11yActivateRitual': 'Ritual aktivieren',
  'home.a11yNextReminder': 'Nächste Erinnerung',

  // ─── Add water ─────────────────────────────────────────────────────────────
  'addWater.title': 'Wasser hinzufügen',
  'addWater.placeholder': 'Andere Menge (ml)',
  'addWater.add': 'Hinzufügen',
  'addWater.a11yCustom': 'Eigene Menge in Millilitern',
  'addWater.outOfRange': 'Gib eine Menge zwischen 1 und {max} ml ein.',

  // ─── Unlock ────────────────────────────────────────────────────────────────
  'unlock.locked': 'HANDY GESPERRT',
  'unlock.lockedSub': 'Eine Portion Wasser und du bist zurück',
  'unlock.question': 'Wie fühlst du dich\ngerade jetzt?',
  'unlock.ressentiOk': 'Passt schon',
  'unlock.ressentiChaud': 'Mir ist warm, etwas durstig',
  'unlock.ressentiTresSoif': 'Sehr durstig',
  'unlock.temperature': 'Es sind gerade {temp}°C',
  'unlock.doseLabel': 'EMPFOHLENE MENGE',
  'unlock.doseSub': 'Genau das, was du brauchst, um im Rhythmus zu bleiben.',
  'unlock.drank': 'Getrunken',
  'unlock.pouredSub': 'Prost! Dein Handy ist zurück.',

  // ─── History ───────────────────────────────────────────────────────────────
  'history.title': 'Deine Beständigkeit',
  'history.subtitle': 'Letzte 7 Tage',
  'history.currentStreak': 'aktuelle Serie',
  'history.daysReached': 'Ziele erreicht',
  'history.thisWeek': 'Diese Woche',
  'history.average': 'Ø {value} L',
  'history.bestStreak': 'Beste Serie',

  // ─── Settings ──────────────────────────────────────────────────────────────
  'settings.title': 'Einstellungen',
  'settings.sectionHydration': 'HYDRATION',
  'settings.dailyGoal': 'Tagesziel',
  'settings.activeHours': 'Aktive Zeiten',
  'settings.reminderInterval': 'Erinnerungsabstand',
  'settings.sectionReminders': 'ERINNERUNGEN',
  'settings.notifications': 'Mitteilungen',
  'settings.sectionLock': 'APP-SPERRE',
  'settings.screenTime': 'Bildschirmzeit',
  'settings.appBlocking': 'App-Blockierung',
  'settings.permissionGranted': 'Erlaubt',
  'settings.permissionNeeded': 'Für die App-Sperre nötig',
  'settings.blockedApps': 'Gesperrte Apps',
  'settings.chooseApps': 'Wählen',
  'settings.noAppsSelected': 'Keine App gewählt — die Sperre ist inaktiv',
  'settings.sectionWeather': 'WETTER & STANDORT',
  'settings.locationAccess': 'Standortzugriff',
  'settings.locationDenied': 'Abgelehnt — Wetter fließt nicht ein',
  'settings.currentWeather': 'Aktuelles Wetter',
  'settings.sectionSubscription': 'ABO',
  'settings.plan': 'Tarif',
  'settings.planPremium': 'Premium',
  'settings.planFree': 'Gratis',
  'settings.manageSubscription': 'Abo verwalten',
  'settings.goPremium': 'Auf Premium wechseln',
  'settings.goPremiumSub': 'Schaltet Sperre und Erinnerungen frei',
  'settings.sectionData': 'DATEN',
  'settings.deleteHistory': 'Verlauf löschen',
  'settings.erase': 'Löschen',
  'settings.weightModalTitle': 'Dein Gewicht',
  'settings.scheduleModalTitle': 'Aktive Zeiten',
  'settings.intervalModalTitle': 'Häufigkeit der Erinnerungen',
  'settings.scheduleSummary': 'Aktives Fenster von {start} bis {end} · {hours} Std.',
  'settings.deleteConfirmTitle': 'Alle Daten löschen',
  'settings.deleteConfirmBody':
    'Dein gesamter Trinkverlauf wird endgültig gelöscht. Das lässt sich nicht rückgängig machen.',
  'settings.delete': 'Löschen',
  'settings.deletedTitle': 'Daten gelöscht',
  'settings.deletedBody': 'Dein Verlauf wurde gelöscht.',
  'settings.restoredTitle': 'Käufe wiederhergestellt',
  'settings.restoredBody': 'Dein Abo ist aktiv.',
  'settings.noPurchaseTitle': 'Kein Kauf gefunden',
  'settings.noPurchaseBody': 'Kein aktives Abo zum Wiederherstellen.',
  'settings.openFailedTitle': 'Öffnen nicht möglich',
  'settings.openFailedBody': 'Verwalte deine Abos in den Einstellungen deines Handys.',
  'settings.blockerDeniedTitle': 'Zugriff verweigert',
  'settings.blockerDeniedBody':
    'Zum Aktivieren: Einstellungen → Bildschirmzeit → WaterLokk.',
  'settings.openSettings': 'Einstellungen öffnen',

  // ─── Tabs ──────────────────────────────────────────────────────────────────
  'tabs.home': 'Start',
  'tabs.history': 'Verlauf',
  'tabs.settings': 'Einstellungen',


  // ─── Onboarding: notifications recover ─────────────────────────────────────
  'notifRecover.title': 'Ohne Erinnerungen schläft das Ritual ein.',
  'notifRecover.body': 'Das ändert sich konkret in einer typischen Woche.',
  'notifRecover.activate': 'Doch aktivieren',
  'notifRecover.skip': 'Ohne Erinnerungen fortfahren',

  // ─── Onboarding: screen time ───────────────────────────────────────────────
  'screenTime.titleIos': 'Zugriff auf Bildschirmzeit erlauben',
  'screenTime.titleAndroid': 'Berechtigungen zum Sperren',
  'screenTime.bodyIos':
    'Für das Sperren deiner Apps bei Erinnerungen ist eine Systemberechtigung nötig. Ohne sie funktioniert die App weiterhin — nur ohne Sperre.',
  'screenTime.bodyAndroid':
    'Um deine Apps bei Erinnerungen zu sperren, braucht WaterLokk zwei Berechtigungen in den Android-Einstellungen.',
  'screenTime.grant': 'Zugriff erlauben',

  // ─── Paywall ───────────────────────────────────────────────────────────────
  'paywall.feature1': 'Dein Handy sperrt sich bei jeder Erinnerung',
  'paywall.feature2': 'Menge passend zu Wetter und Durst',
  'paywall.feature3': 'Deine Serie, ganz ohne Aufwand',
  'paywall.introTitle': 'Teste WaterLokk\nkostenlos',
  'paywall.introSub': '7 Tage, um das Ritual aufzubauen. Ohne Verpflichtung.',
  'paywall.timelineTodayText': 'Voller Zugriff: Sperre, Mengen und Ritual.',
  'paywall.timelineDay5': 'Tag 5',
  'paywall.timelineDay5Text': 'Wir sagen dir Bescheid, dass die Testphase endet.',
  'paywall.timelineDay7': 'Tag 7',
  'paywall.timelineDay7Text': 'Erste Abbuchung am {date}, nur wenn du bleibst.',
  'paywall.planTitle': 'Wähle deinen Tarif',
  'paywall.planYearly': 'Jährlich',
  'paywall.planMonthly': 'Monatlich',
  'paywall.planYearlyPerMonth': 'also {price} €/Monat',
  'paywall.planLegal':
    'Verlängert sich automatisch nach den 7 Gratistagen. Erste Abbuchung am {date}. Jederzeit in den Einstellungen kündbar.',
  'paywall.cta': 'Meine 7 Gratistage starten',
  'paywall.ctaSub': 'Ohne Verpflichtung · Jederzeit kündbar',
  'paywall.skipApp': 'Nicht jetzt',
  'paywall.skipOnboarding': 'Vielleicht später',
  'paywall.terms': 'AGB',
  'paywall.privacy': 'Datenschutz',
  'paywall.restore': 'Wiederherstellen',
  'paywall.errorTitle': 'Etwas ist schiefgelaufen',
  'paywall.errorBody': 'Der Kauf konnte nicht abgeschlossen werden. Versuche es gleich noch einmal.',

  'weight.hint': 'Das Ziel wird automatisch neu berechnet.',
  'location.today': 'Heute in deiner Nähe',
  'screenTime.step1Ios': 'Das System fragt nach Zugriff auf die Bildschirmzeit. Das ist die Apple-Funktion, die Apps sperren kann.',
  'screenTime.step2Ios': 'WaterLokk sieht keine deiner Bildschirmzeit-Daten. Es aktiviert nur die Sperre im richtigen Moment.',
  'screenTime.step3Ios': 'Du kannst diese Berechtigung jederzeit unter Einstellungen → Bildschirmzeit widerrufen.',
  'screenTime.step1Android': 'Über anderen Apps anzeigen: damit erscheint der Sperrbildschirm, wenn eine Erinnerung kommt.',
  'screenTime.step2Android': 'Nutzungszugriff: um zu erkennen, wann eine App geöffnet wird, und die Sperre anzuwenden.',
  'screenTime.step3Android': 'Diese Berechtigungen liegen in den Android-Systemeinstellungen. Wir bringen dich direkt hin.',
  'notifPrime.body': 'Keine Erinnerung, keine Sperre. WaterLokk sperrt dein Handy im richtigen Moment. Zum Entsperren trinkst du genau so viel, wie du brauchst — nicht mehr, nicht weniger.',


  // ─── App shield (native Screen Time overlay) ───────────────────────────────
  // {appName} is substituted by the extension with the blocked app's name.
  'shield.title': 'Zeit zu trinken 💧',
  'shield.subtitle': '{appName} wartet, bis du getrunken hast.',
  'shield.primaryButton': 'Meine Portion trinken',
  'shield.secondaryButton': 'Nicht jetzt',
  'shield.tempUnlockTitle': 'Alles klar!',
  'shield.tempUnlockSubtitle': 'Deine Pause startet. Versuch es gleich noch einmal.',
  'shield.tempUnlockButton': 'OK',

  'shield.notifTitle': 'Deine Portion wartet 💧',
  'shield.notifBody': 'Tippe hier: trinken, und alles ist wieder frei.',

  'android.overlayText': 'Öffne WaterLokk und trink deine Portion, um weiterzumachen.',
  'android.notifText': 'Deine Portion wartet. Trink, um deine Apps freizuschalten.',

  // ─── Notifications ─────────────────────────────────────────────────────────
  // The French title puns on "à l'eau" / "allô". German has no equivalent play
  // on "Wasser", so it goes for a short, direct call instead of a laboured pun.
  'notif.reminderTitle': 'Zeit zu trinken 💧',
  'notif.reminderBody1': 'Schluss mit Scrollen. Eine Portion Wasser und dein Handy gehört dir.',
  'notif.reminderBody2': 'Dein Handy macht Pause. Trink deine Portion, um es zu wecken.',
  'notif.reminderBody3': 'Kleiner Schluck, großer Sieg. Trink zum Entsperren.',
  'notif.reminderBody4': 'Deine Portion wartet. Dein Handy auch.',
  'notif.trialEndTitle': 'Deine Testphase endet in 2 Tagen',
  'notif.trialEndBody':
    'Wie versprochen sagen wir dir Bescheid. Mit zwei Tipps kündigen — oder einfach weitermachen.',
};
