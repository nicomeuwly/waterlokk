// French catalogue — the source of truth for every other language.
//
// Keys are namespaced by screen (`home.*`, `unlock.*`) so a string's home is
// obvious when translating. Interpolation uses {name} placeholders, filled by
// `t()`; anything inside braces must survive translation untouched.
//
// The brand voice is playful and second-person ("tu"). Where a line leans on a
// French pun — "À l'eau, c'est l'heure" hears "allô" — the other catalogues
// carry an equivalent joke of their own rather than a literal rendering; the
// comment on such keys says so.
export const fr = {
  // ─── Common ────────────────────────────────────────────────────────────────
  'common.continue': 'Continuer',
  'common.cancel': 'Annuler',
  'common.save': 'Enregistrer',
  'common.later': 'Plus tard',
  'common.ok': 'OK',
  'common.day': 'jour',
  'common.days': 'jours',
  'common.ml': 'ml',
  'common.now': 'maintenant',

  'common.decrease': 'Diminuer',
  'common.increase': 'Augmenter',
  'notifPrime.title': "Le verrou, c'est le cœur du rituel.",
  'notifPrime.activate': 'Activer les rappels',

  // ─── Onboarding: welcome ───────────────────────────────────────────────────
  'welcome.headline': 'Bois.\nDébloque.\nAvance.',
  'welcome.body':
    "Un rituel d'hydratation, pas un compteur. À chaque rappel, ton téléphone se verrouille. Bois ta dose d'eau et il se déverrouille, tout simplement.",
  'welcome.cta': 'Commencer',

  // ─── Onboarding: weight ────────────────────────────────────────────────────
  'weight.title': 'Quel est ton poids ?',
  'weight.subtitle': "On en déduit ton objectif d'hydratation quotidien.",
  'weight.goalLabel': 'OBJECTIF QUOTIDIEN',
  'weight.cardLabel': 'Poids',
  'weight.a11ySlider': 'Sélectionner ton poids en kilogrammes',

  // ─── Onboarding: schedule ──────────────────────────────────────────────────
  'schedule.title': 'Quand es-tu actif ?',
  'schedule.subtitle': "Les rappels n'arrivent que dans cette plage horaire.",
  'schedule.wake': 'Réveil',
  'schedule.sleep': 'Coucher',
  'schedule.summary': 'Active de {start} à {end} · {hours} h',
  'schedule.midnightNote':
    "Les rappels s'arrêtent à minuit : la fenêtre ne peut pas déborder sur le lendemain.",

  // ─── Onboarding: interval ──────────────────────────────────────────────────
  'interval.title': 'À quelle fréquence ?',
  'interval.subtitle': "À intervalle régulier, ton téléphone se verrouille jusqu'à ce que tu boives.",
  'interval.every1h': 'Toutes les 1 h',
  'interval.every1h30': 'Toutes les 1 h 30',
  'interval.every2h': 'Toutes les 2 h',
  'interval.mostRegular': 'le plus régulier',
  'interval.balanced': 'équilibré',
  'interval.discreet': 'discret',

  'interval.summary': 'Soit ≈ {count} rappels entre {start} et {end}',

  // ─── Onboarding: goal reveal ───────────────────────────────────────────────
  'goalReveal.eyebrow': 'TON RITUEL EST PRÊT',
  'goalReveal.title': "On y est. Voici ta journée d'hydratation.",
  'goalReveal.goalLabel': 'OBJECTIF QUOTIDIEN',
  'goalReveal.remindersPerDay': 'rappels/jour',
  'goalReveal.pace': 'rythme',
  'goalReveal.start': 'démarrage',

  // ─── Home ──────────────────────────────────────────────────────────────────
  'home.title': "Aujourd'hui",
  'home.remaining': 'il reste {amount} ml',
  'home.over': '+{amount} ml au-delà de l’objectif',
  'home.addWater': "Ajouter de l'eau",
  'home.nextReminder': 'Prochain rappel',
  'home.reminderFired': 'Rappel déclenché !',
  'home.drinkYourDose': 'Bois ta dose →',
  'home.remindersOff': 'Rappels désactivés',
  'home.tomorrowAt': 'Demain {time}',
  'home.ritualPaused': 'Rituel en pause',
  'home.ritualUnlock': 'Activer le verrou et les rappels',
  'home.a11yActivateRitual': 'Activer le rituel',
  'home.a11yNextReminder': 'Prochain rappel',

  // ─── Add water ─────────────────────────────────────────────────────────────
  'addWater.title': "Ajouter de l'eau",
  'addWater.placeholder': 'Autre quantité (ml)',
  'addWater.add': 'Ajouter',
  'addWater.a11yCustom': 'Quantité personnalisée en millilitres',
  'addWater.outOfRange': 'Entre une quantité entre 1 et {max} ml.',

  // ─── Unlock ────────────────────────────────────────────────────────────────
  'unlock.locked': 'TÉLÉPHONE VERROUILLÉ',
  'unlock.lockedSub': 'Une dose d’eau et tu reprends la main',
  'unlock.question': 'Comment tu te sens,\nlà, maintenant ?',
  'unlock.ressentiOk': 'Ça va',
  'unlock.ressentiChaud': "J'ai chaud, un peu soif",
  'unlock.ressentiTresSoif': 'Très soif',
  'unlock.temperature': 'Il fait {temp}°C actuellement',
  'unlock.doseLabel': 'DOSE RECOMMANDÉE',
  'unlock.doseSub': "Pile ce qu'il te faut pour rester dans le rythme.",
  'unlock.drank': "J'ai bu",
  'unlock.pouredSub': 'Santé ! Ton téléphone est de retour.',

  // ─── History ───────────────────────────────────────────────────────────────
  'history.title': 'Ta régularité',
  'history.subtitle': '7 derniers jours',
  'history.currentStreak': 'série en cours',
  'history.daysReached': 'jours atteints',
  'history.thisWeek': 'Cette semaine',
  'history.average': 'moy. {value} L',
  'history.bestStreak': 'Meilleure série',

  // ─── Settings ──────────────────────────────────────────────────────────────
  'settings.title': 'Réglages',
  'settings.sectionHydration': 'HYDRATATION',
  'settings.dailyGoal': 'Objectif quotidien',
  'settings.activeHours': 'Horaires actifs',
  'settings.reminderInterval': 'Intervalle de rappel',
  'settings.sectionReminders': 'RAPPELS',
  'settings.notifications': 'Notifications',
  'settings.sectionLock': 'VERROU DES APPS',
  'settings.screenTime': "Temps d'écran",
  'settings.appBlocking': 'Blocage des apps',
  'settings.permissionGranted': 'Autorisé',
  'settings.permissionNeeded': 'Requis pour le verrou des apps',
  'settings.blockedApps': 'Apps bloquées',
  'settings.chooseApps': 'Choisir',
  'settings.noAppsSelected': 'Aucune app sélectionnée — le verrou est inactif',
  'settings.sectionWeather': 'MÉTÉO & LOCALISATION',
  'settings.locationAccess': 'Accès à la position',
  'settings.locationDenied': 'Refusé — la dose ignore la météo',
  'settings.currentWeather': 'Météo actuelle',
  'settings.sectionSubscription': 'ABONNEMENT',
  'settings.plan': 'Plan',
  'settings.planPremium': 'Premium',
  'settings.planFree': 'Gratuit',
  'settings.manageSubscription': "Gérer l'abonnement",
  'settings.goPremium': 'Passer à Premium',
  'settings.goPremiumSub': 'Débloque le verrou et les rappels',
  'settings.sectionData': 'DONNÉES',
  'settings.deleteHistory': "Supprimer l'historique",
  'settings.erase': 'Effacer',
  'settings.weightModalTitle': 'Ton poids',
  'settings.scheduleModalTitle': 'Horaires actifs',
  'settings.intervalModalTitle': 'Fréquence des rappels',
  'settings.scheduleSummary': 'Fenêtre active de {start} à {end} · {hours} h',
  'settings.deleteConfirmTitle': 'Supprimer toutes les données',
  'settings.deleteConfirmBody':
    "Tout l'historique de consommation sera effacé définitivement. Cette action est irréversible.",
  'settings.delete': 'Supprimer',
  'settings.deletedTitle': 'Données supprimées',
  'settings.deletedBody': 'Ton historique a été effacé.',
  'settings.restoredTitle': 'Achats restaurés',
  'settings.restoredBody': 'Ton abonnement est actif.',
  'settings.noPurchaseTitle': 'Aucun achat trouvé',
  'settings.noPurchaseBody': 'Aucun abonnement actif à restaurer.',
  'settings.openFailedTitle': "Impossible d'ouvrir",
  'settings.openFailedBody': 'Accède à tes abonnements depuis les Réglages de ton téléphone.',
  'settings.blockerDeniedTitle': 'Accès refusé',
  'settings.blockerDeniedBody': "Pour l'activer, va dans Réglages → Temps d'écran → WaterLokk.",
  'settings.openSettings': 'Ouvrir les réglages',

  // ─── Tabs ──────────────────────────────────────────────────────────────────
  'tabs.home': 'Accueil',
  'tabs.history': 'Régularité',
  'tabs.settings': 'Réglages',


  // ─── Onboarding: notifications recover ─────────────────────────────────────
  'notifRecover.title': "Sans rappels, le rituel s'éteint.",
  'notifRecover.body': 'Voici ce que ça change, concrètement, sur une semaine type.',
  'notifRecover.activate': 'Activer finalement',
  'notifRecover.skip': 'Continuer sans rappels',

  // ─── Onboarding: screen time ───────────────────────────────────────────────
  'screenTime.titleIos': "Autoriser l'accès au Temps d'écran",
  'screenTime.titleAndroid': 'Autorisations de blocage',
  'screenTime.bodyIos':
    "Une autorisation système est nécessaire pour verrouiller tes apps au moment des rappels. Sans elle, l'app fonctionne, mais sans le verrou.",
  'screenTime.bodyAndroid':
    'Pour bloquer tes apps au moment des rappels, WaterLokk a besoin de deux autorisations dans les réglages Android.',
  'screenTime.grant': "Autoriser l'accès",

  // ─── Paywall ───────────────────────────────────────────────────────────────
  'paywall.feature1': 'Ton téléphone se verrouille à chaque rappel',
  'paywall.feature2': 'Dose adaptée à la météo et à ta soif',
  'paywall.feature3': 'Ta série de jours, sans prise de tête',
  'paywall.introTitle': 'Essaie WaterLokk\ngratuitement',
  'paywall.introSub': '7 jours pour installer le rituel. Sans engagement.',
  'paywall.timelineTodayText': 'Accès complet débloqué : verrou, doses et rituel.',
  'paywall.timelineDay5': 'Jour 5',
  'paywall.timelineDay5Text': "On te prévient que l'essai touche à sa fin.",
  'paywall.timelineDay7': 'Jour 7',
  'paywall.timelineDay7Text': 'Premier prélèvement le {date}, seulement si tu restes.',
  'paywall.planTitle': 'Choisis ton plan',
  'paywall.planYearly': 'Annuel',
  'paywall.planMonthly': 'Mensuel',
  'paywall.planYearlyPerMonth': 'soit {price} €/mois',
  'paywall.planLegal':
    'Renouvellement automatique après les 7 jours gratuits. Premier prélèvement le {date}. Annulable à tout moment depuis les réglages.',
  'paywall.cta': 'Démarrer mes 7 jours gratuits',
  'paywall.ctaSub': 'Sans engagement · Annule à tout moment',
  'paywall.skipApp': 'Pas maintenant',
  'paywall.skipOnboarding': 'Peut-être plus tard',
  'paywall.terms': 'CGU',
  'paywall.privacy': 'Confidentialité',
  'paywall.restore': 'Restaurer',
  'paywall.errorTitle': 'Erreur',
  'paywall.errorBody': "L'achat n'a pas pu être complété. Réessaie dans un instant.",

  'weight.hint': "L'objectif est recalculé automatiquement.",
  'location.today': "Aujourd'hui près de chez toi",
  'screenTime.step1Ios': "Le système te demandera l'accès au Temps d'écran. C'est la fonctionnalité Apple qui permet de bloquer des apps.",
  'screenTime.step2Ios': "WaterLokk ne peut voir aucune de tes données de Temps d'écran. Il se contente d'activer le verrou au bon moment.",
  'screenTime.step3Ios': "Tu pourras désactiver cette autorisation à tout moment dans Réglages → Temps d'écran.",
  'screenTime.step1Android': "Afficher par-dessus les autres apps : c'est ce qui permet d'afficher l'écran de verrou au moment du rappel.",
  'screenTime.step2Android': "Accès à l'utilisation des apps : pour détecter quand une app est ouverte et appliquer le verrou.",
  'screenTime.step3Android': "Ces autorisations se gèrent dans les Réglages système d'Android. On t'y emmène directement.",
  'notifPrime.body': "Sans rappel, pas de verrou. WaterLokk verrouille ton téléphone au bon moment. Pour le rouvrir, tu bois juste ce qu'il te faut, ni trop ni trop peu.",


  // ─── App shield (native Screen Time overlay) ───────────────────────────────
  // {appName} is substituted by the extension with the blocked app's name.
  'shield.title': "À l'eau, c'est l'heure 💧",
  'shield.subtitle': '{appName} attendra que tu aies bu.',
  'shield.primaryButton': 'Boire ma dose',
  'shield.secondaryButton': 'Pas maintenant',
  'shield.tempUnlockTitle': 'C’est tout bon !',
  'shield.tempUnlockSubtitle': 'Ta pause s’active. Réessaie dans une seconde.',
  'shield.tempUnlockButton': 'OK',

  'shield.notifTitle': 'Ta dose t’attend 💧',
  'shield.notifBody': 'Touche ici : tu bois, tout se débloque.',

  'android.overlayText': 'Ouvre WaterLokk et bois ta dose pour reprendre la main.',
  'android.notifText': 'Ta dose t’attend. Bois pour débloquer tes apps.',

  // ─── Notifications ─────────────────────────────────────────────────────────
  // Pun: "à l'eau" sounds like "allô" (hello). Other languages carry their own.
  'notif.reminderTitle': "À l'eau, c'est l'heure 💧",
  'notif.reminderBody1': 'Stop le scroll. Une dose d’eau et ton tel est à toi.',
  'notif.reminderBody2': 'Ton téléphone fait une pause. Bois ta dose pour le réveiller.',
  'notif.reminderBody3': 'Petite gorgée, grande victoire. Bois pour débloquer.',
  'notif.reminderBody4': 'Ta dose t’attend. Ton téléphone aussi.',
  'notif.trialEndTitle': 'Ton essai gratuit se termine dans 2 jours',
  'notif.trialEndBody':
    'Comme promis, on te prévient. Tu peux annuler en 2 taps, ou ne rien faire pour continuer.',
} as const;

/** Every translatable key in the app. Other catalogues must satisfy this. */
export type TranslationKey = keyof typeof fr;
export type Catalogue = Record<TranslationKey, string>;
