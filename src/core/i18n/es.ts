import type { Catalogue } from './fr';

// Spanish catalogue. Informal "tú" throughout, matching the French "tu".
//
// Neutral Spanish: no "vosotros", no region-specific slang, so it reads
// naturally in Spain and Latin America alike.
export const es: Catalogue = {
  // ─── Common ────────────────────────────────────────────────────────────────
  'common.continue': 'Continuar',
  'common.cancel': 'Cancelar',
  'common.save': 'Guardar',
  'common.later': 'Más tarde',
  'common.ok': 'OK',
  'common.day': 'día',
  'common.days': 'días',
  'common.ml': 'ml',
  'common.now': 'ahora',

  'common.decrease': 'Disminuir',
  'common.increase': 'Aumentar',
  'notifPrime.title': 'El bloqueo es el corazón del ritual.',
  'notifPrime.activate': 'Activar recordatorios',

  // ─── Onboarding: welcome ───────────────────────────────────────────────────
  'welcome.headline': 'Bebe.\nDesbloquea.\nSigue.',
  'welcome.body':
    'Un ritual de hidratación, no un contador. Cada recordatorio bloquea tu teléfono. Bebe tu dosis de agua y se desbloquea. Así de simple.',
  'welcome.cta': 'Empezar',

  // ─── Onboarding: weight ────────────────────────────────────────────────────
  'weight.title': '¿Cuánto pesas?',
  'weight.subtitle': 'Con eso calculamos tu objetivo diario de hidratación.',
  'weight.goalLabel': 'OBJETIVO DIARIO',
  'weight.cardLabel': 'Peso',
  'weight.a11ySlider': 'Selecciona tu peso en kilogramos',

  // ─── Onboarding: schedule ──────────────────────────────────────────────────
  'schedule.title': '¿Cuándo estás activo?',
  'schedule.subtitle': 'Los recordatorios solo llegan dentro de esta franja.',
  'schedule.wake': 'Despertar',
  'schedule.sleep': 'Dormir',
  'schedule.summary': 'Activo de {start} a {end} · {hours} h',
  'schedule.midnightNote':
    'Los recordatorios se detienen a medianoche: la franja no puede pasar al día siguiente.',

  // ─── Onboarding: interval ──────────────────────────────────────────────────
  'interval.title': '¿Cada cuánto?',
  'interval.subtitle': 'A intervalos regulares, tu teléfono se bloquea hasta que bebas.',
  'interval.every1h': 'Cada hora',
  'interval.every1h30': 'Cada 1 h 30',
  'interval.every2h': 'Cada 2 horas',
  'interval.mostRegular': 'lo más constante',
  'interval.balanced': 'equilibrado',
  'interval.discreet': 'discreto',

  'interval.summary': 'Es decir ≈ {count} recordatorios entre {start} y {end}',

  // ─── Onboarding: goal reveal ───────────────────────────────────────────────
  'goalReveal.eyebrow': 'TU RITUAL ESTÁ LISTO',
  'goalReveal.title': 'Ya está. Este es tu día de hidratación.',
  'goalReveal.goalLabel': 'OBJETIVO DIARIO',
  'goalReveal.remindersPerDay': 'recordatorios/día',
  'goalReveal.pace': 'ritmo',
  'goalReveal.start': 'inicio',

  // ─── Home ──────────────────────────────────────────────────────────────────
  'home.title': 'Hoy',
  'home.remaining': 'faltan {amount} ml',
  'home.over': '+{amount} ml por encima del objetivo',
  'home.addWater': 'Añadir agua',
  'home.nextReminder': 'Próximo recordatorio',
  'home.reminderFired': '¡Hora de beber!',
  'home.drinkYourDose': 'Bebe tu dosis →',
  'home.remindersOff': 'Recordatorios desactivados',
  'home.tomorrowAt': 'Mañana {time}',
  'home.ritualPaused': 'Ritual en pausa',
  'home.ritualUnlock': 'Activa el bloqueo y los recordatorios',
  'home.a11yActivateRitual': 'Activar el ritual',
  'home.a11yNextReminder': 'Próximo recordatorio',

  // ─── Add water ─────────────────────────────────────────────────────────────
  'addWater.title': 'Añadir agua',
  'addWater.placeholder': 'Otra cantidad (ml)',
  'addWater.add': 'Añadir',
  'addWater.a11yCustom': 'Cantidad personalizada en mililitros',
  'addWater.outOfRange': 'Introduce una cantidad entre 1 y {max} ml.',

  // ─── Unlock ────────────────────────────────────────────────────────────────
  'unlock.locked': 'TELÉFONO BLOQUEADO',
  'unlock.lockedSub': 'Una dosis de agua y vuelves a tenerlo',
  'unlock.question': '¿Cómo te sientes\nahora mismo?',
  'unlock.ressentiOk': 'Estoy bien',
  'unlock.ressentiChaud': 'Tengo calor, algo de sed',
  'unlock.ressentiTresSoif': 'Mucha sed',
  'unlock.temperature': 'Ahora mismo hay {temp}°C',
  'unlock.doseLabel': 'DOSIS RECOMENDADA',
  'unlock.doseSub': 'Justo lo que necesitas para seguir el ritmo.',
  'unlock.drank': 'Ya bebí',
  'unlock.pouredSub': '¡Salud! Tu teléfono ha vuelto.',

  // ─── History ───────────────────────────────────────────────────────────────
  'history.title': 'Tu constancia',
  'history.subtitle': 'Últimos 7 días',
  'history.currentStreak': 'racha actual',
  'history.daysReached': 'objetivos logrados',
  'history.thisWeek': 'Esta semana',
  'history.average': 'med. {value} L',
  'history.bestStreak': 'Mejor racha',

  // ─── Settings ──────────────────────────────────────────────────────────────
  'settings.title': 'Ajustes',
  'settings.sectionHydration': 'HIDRATACIÓN',
  'settings.dailyGoal': 'Objetivo diario',
  'settings.activeHours': 'Horario activo',
  'settings.reminderInterval': 'Intervalo de recordatorio',
  'settings.sectionReminders': 'RECORDATORIOS',
  'settings.notifications': 'Notificaciones',
  'settings.sectionLock': 'BLOQUEO DE APPS',
  'settings.screenTime': 'Tiempo de uso',
  'settings.appBlocking': 'Bloqueo de apps',
  'settings.permissionGranted': 'Permitido',
  'settings.permissionNeeded': 'Necesario para el bloqueo de apps',
  'settings.blockedApps': 'Apps bloqueadas',
  'settings.chooseApps': 'Elegir',
  'settings.noAppsSelected': 'Ninguna app seleccionada — el bloqueo está inactivo',
  'settings.sectionWeather': 'CLIMA Y UBICACIÓN',
  'settings.locationAccess': 'Acceso a la ubicación',
  'settings.locationDenied': 'Denegado — la dosis ignora el clima',
  'settings.currentWeather': 'Clima actual',
  'settings.sectionSubscription': 'SUSCRIPCIÓN',
  'settings.plan': 'Plan',
  'settings.planPremium': 'Premium',
  'settings.planFree': 'Gratis',
  'settings.manageSubscription': 'Gestionar suscripción',
  'settings.goPremium': 'Pasar a Premium',
  'settings.goPremiumSub': 'Desbloquea el bloqueo y los recordatorios',
  'settings.sectionData': 'DATOS',
  'settings.deleteHistory': 'Borrar historial',
  'settings.erase': 'Borrar',
  'settings.weightModalTitle': 'Tu peso',
  'settings.scheduleModalTitle': 'Horario activo',
  'settings.intervalModalTitle': 'Frecuencia de recordatorios',
  'settings.scheduleSummary': 'Franja activa de {start} a {end} · {hours} h',
  'settings.deleteConfirmTitle': 'Borrar todos los datos',
  'settings.deleteConfirmBody':
    'Todo tu historial de consumo se borrará definitivamente. Esta acción no se puede deshacer.',
  'settings.delete': 'Borrar',
  'settings.deletedTitle': 'Datos borrados',
  'settings.deletedBody': 'Tu historial se ha borrado.',
  'settings.restoredTitle': 'Compras restauradas',
  'settings.restoredBody': 'Tu suscripción está activa.',
  'settings.noPurchaseTitle': 'No se encontró ninguna compra',
  'settings.noPurchaseBody': 'No hay suscripción activa que restaurar.',
  'settings.openFailedTitle': 'No se pudo abrir',
  'settings.openFailedBody': 'Gestiona tus suscripciones desde los Ajustes de tu teléfono.',
  'settings.blockerDeniedTitle': 'Acceso denegado',
  'settings.blockerDeniedBody':
    'Para activarlo, ve a Ajustes → Tiempo de uso → WaterLokk.',
  'settings.openSettings': 'Abrir Ajustes',

  // ─── Tabs ──────────────────────────────────────────────────────────────────
  'tabs.home': 'Inicio',
  'tabs.history': 'Constancia',
  'tabs.settings': 'Ajustes',


  // ─── Onboarding: notifications recover ─────────────────────────────────────
  'notifRecover.title': 'Sin recordatorios, el ritual se apaga.',
  'notifRecover.body': 'Esto es lo que cambia en una semana normal.',
  'notifRecover.activate': 'Activarlos igualmente',
  'notifRecover.skip': 'Continuar sin recordatorios',

  // ─── Onboarding: screen time ───────────────────────────────────────────────
  'screenTime.titleIos': 'Permitir acceso a Tiempo de uso',
  'screenTime.titleAndroid': 'Permisos de bloqueo',
  'screenTime.bodyIos':
    'Se necesita un permiso del sistema para bloquear tus apps cuando llegan los recordatorios. Sin él la app funciona, pero sin el bloqueo.',
  'screenTime.bodyAndroid':
    'Para bloquear tus apps cuando llegan los recordatorios, WaterLokk necesita dos permisos en los ajustes de Android.',
  'screenTime.grant': 'Permitir acceso',

  // ─── Paywall ───────────────────────────────────────────────────────────────
  'paywall.feature1': 'Tu teléfono se bloquea en cada recordatorio',
  'paywall.feature2': 'Dosis ajustada al clima y a tu sed',
  'paywall.feature3': 'Tu racha, sin complicaciones',
  'paywall.introTitle': 'Prueba WaterLokk\ngratis',
  'paywall.introSub': '7 días para crear el ritual. Sin compromiso.',
  'paywall.timelineTodayText': 'Acceso completo: bloqueo, dosis y ritual.',
  'paywall.timelineDay5': 'Día 5',
  'paywall.timelineDay5Text': 'Te avisamos de que la prueba está por terminar.',
  'paywall.timelineDay7': 'Día 7',
  'paywall.timelineDay7Text': 'Primer cobro el {date}, solo si te quedas.',
  'paywall.planTitle': 'Elige tu plan',
  'paywall.planYearly': 'Anual',
  'paywall.planMonthly': 'Mensual',
  'paywall.planYearlyPerMonth': 'es decir {price} €/mes',
  'paywall.planLegal':
    'Se renueva automáticamente tras los 7 días gratis. Primer cobro el {date}. Cancela cuando quieras desde los ajustes.',
  'paywall.cta': 'Empezar mis 7 días gratis',
  'paywall.ctaSub': 'Sin compromiso · Cancela cuando quieras',
  'paywall.skipApp': 'Ahora no',
  'paywall.skipOnboarding': 'Quizá más tarde',
  'paywall.terms': 'Términos',
  'paywall.privacy': 'Privacidad',
  'paywall.restore': 'Restaurar',
  'paywall.errorTitle': 'Algo salió mal',
  'paywall.errorBody': 'No se pudo completar la compra. Inténtalo de nuevo en un momento.',

  'weight.hint': 'El objetivo se recalcula automáticamente.',
  'location.today': 'Hoy cerca de ti',
  'screenTime.step1Ios': 'El sistema pedirá acceso a Tiempo de uso. Es la función de Apple que permite bloquear apps.',
  'screenTime.step2Ios': 'WaterLokk no puede ver ninguno de tus datos de Tiempo de uso. Solo activa el bloqueo en el momento adecuado.',
  'screenTime.step3Ios': 'Puedes retirar este permiso cuando quieras en Ajustes → Tiempo de uso.',
  'screenTime.step1Android': 'Mostrar sobre otras apps: es lo que permite mostrar la pantalla de bloqueo cuando llega el recordatorio.',
  'screenTime.step2Android': 'Acceso al uso de apps: para detectar cuándo se abre una app y aplicar el bloqueo.',
  'screenTime.step3Android': 'Estos permisos están en los ajustes del sistema de Android. Te llevamos directamente.',
  'notifPrime.body': 'Sin recordatorio no hay bloqueo. WaterLokk bloquea tu teléfono en el momento justo. Para reabrirlo, bebes justo lo que necesitas, ni más ni menos.',


  // ─── App shield (native Screen Time overlay) ───────────────────────────────
  // {appName} is substituted by the extension with the blocked app's name.
  'shield.title': 'Hora de beber 💧',
  'shield.subtitle': '{appName} esperará a que bebas.',
  'shield.primaryButton': 'Beber mi dosis',
  'shield.secondaryButton': 'Ahora no',
  'shield.tempUnlockTitle': '¡Listo!',
  'shield.tempUnlockSubtitle': 'Tu pausa se está activando. Inténtalo en un segundo.',
  'shield.tempUnlockButton': 'OK',

  'shield.notifTitle': 'Tu dosis te espera 💧',
  'shield.notifBody': 'Toca aquí: bebes y todo se desbloquea.',

  'android.overlayText': 'Abre WaterLokk y bebe tu dosis para recuperar el control.',
  'android.notifText': 'Tu dosis te espera. Bebe para desbloquear tus apps.',

  // ─── Notifications ─────────────────────────────────────────────────────────
  // The French title puns on "à l'eau" / "allô". Spanish has no equivalent play
  // on "agua", so it goes for a short, direct call rather than a forced pun.
  'notif.reminderTitle': 'Hora de beber 💧',
  // "teléfono" over "móvil": neutral across Spain and Latin America.
  'notif.reminderBody1': 'Deja de hacer scroll. Una dosis de agua y tu teléfono es tuyo.',
  'notif.reminderBody2': 'Tu teléfono está en pausa. Bebe tu dosis para despertarlo.',
  'notif.reminderBody3': 'Pequeño sorbo, gran victoria. Bebe para desbloquear.',
  'notif.reminderBody4': 'Tu dosis te espera. Tu teléfono también.',
  'notif.trialEndTitle': 'Tu prueba gratuita termina en 2 días',
  'notif.trialEndBody':
    'Como prometimos, te avisamos. Puedes cancelar en dos toques, o no hacer nada para continuar.',
};
