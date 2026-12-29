import { AppLanguage } from '../types/iptv';

export interface Translations {
  brandTagline: string;
  skipIntro: string;
  nav: {
    home: string;
    live: string;
    films: string;
    series: string;
    kids: string;
    sport: string;
    subscriptions: string;
    settings: string;
  };
  home: {
    watchNow: string;
    manageSubs: string;
    direct: string;
    newFilms: string;
    newSeries: string;
    popularFilms: string;
    popularSeries: string;
    trendingNow: string;
    streamingPlatforms: string;
    activeSub: string;
    noExpiry: string;
    daysLeft: string;
    remoteHint: string;
  };
  live: {
    title: string;
    countries: string;
    allCountries: string;
    bouquets: string;
    allBouquets: string;
    favorites: string;
    searchPlaceholder: string;
    sortDefault: string;
    sortAz: string;
    sortFav: string;
    reload: string;
    previewHint: string;
    fullscreen: string;
    prevChannel: string;
    nextChannel: string;
    nowPlaying: string;
    upNext: string;
    noEpg: string;
    streamError: string;
    retry: string;
    adultLocked: string;
    unlockAdult: string;
    noChannels: string;
  };
  films: {
    title: string;
    allCategories: string;
    allCountries: string;
    newest: string;
    popular: string;
    favorites: string;
    searchPlaceholder: string;
    resume: string;
    play: string;
    addToFav: string;
    removeFav: string;
    synopsis: string;
    audio: string;
    subtitles: string;
    year: string;
    duration: string;
    genre: string;
    noFilms: string;
  };
  series: {
    title: string;
    seasons: string;
    season: string;
    episodes: string;
    episode: string;
    continueWatching: string;
    autoNextIn: string;
    playNextNow: string;
    cancelAutoNext: string;
    searchPlaceholder: string;
    noSeries: string;
  };
  sport: {
    title: string;
    liveMatches: string;
    allSports: string;
    channels: string;
    watchChannel: string;
    liveBadge: string;
    upcoming: string;
    finished: string;
    noChannelLinked: string;
  };
  kids: {
    title: string;
    channels: string;
    cartoons: string;
    movies: string;
    series: string;
    parentalBadge: string;
    unlockToExit: string;
  };
  subscriptions: {
    title: string;
    mySubscriptions: string;
    addManual: string;
    pairQr: string;
    typeLabel: string;
    nameLabel: string;
    serverUrlLabel: string;
    usernameLabel: string;
    passwordLabel: string;
    macLabel: string;
    m3uUrlLabel: string;
    rawM3uLabel: string;
  smartPasteLabel: string;
  smartPasteHint: string;
  smartPastePlaceholder: string;
  smartFailed: string;
  smartDetectedXtream: string;
  smartDetectedM3u: string;
  smartDetectedStalker: string;
    addButton: string;
    saveChanges: string;
    cancelEdit: string;
    edit: string;
    delete: string;
    activate: string;
    active: string;
    refresh: string;
    connected: string;
    checking: string;
    errorStatus: string;
    channelsCount: string;
    filmsCount: string;
    seriesCount: string;
    expires: string;
    unlimited: string;
    expiredError: string;
    qrTitle: string;
    qrDesc: string;
    qrCountdown: string;
    qrRegenerate: string;
    qrReceived: string;
    qrSecurityNote: string;
    qrWorkerNote: string;
    openPhoneDemo: string;
  };
  settings: {
    title: string;
    tabs: {
      general: string;
      player: string;
      parental: string;
      wallpapers: string;
      updates: string;
    };
    languageLabel: string;
    introToggle: string;
    tvRemoteToggle: string;
    proxyToggle: string;
    autoNextToggle: string;
    audioLang: string;
    subtitleLang: string;
    quality: string;
    wallpaperRotate: string;
    wallpaperSelect: string;
    parentalEnable: string;
    blockAdult: string;
    lockSettings: string;
    lockKidsExit: string;
    changePin: string;
    currentPin: string;
    newPin: string;
    pinSaved: string;
    pinInvalid: string;
    appVersion: string;
    checkUpdates: string;
    updateAvailable: string;
    upToDate: string;
    downloadInstall: string;
    installing: string;
    updateInstalled: string;
    deviceInfo: string;
    clearCache: string;
    cacheCleared: string;
    replayIntro: string;
  };
  pinModal: {
    title: string;
    subtitle: string;
    defaultHint: string;
    incorrect: string;
    confirm: string;
    cancel: string;
  };
  player: {
    live: string;
    buffering: string;
    reconnecting: string;
    errorTitle: string;
    retry: string;
    close: string;
    mute: string;
    unmute: string;
    fullscreen: string;
    exitFullscreen: string;
    audioTrack: string;
    subtitleTrack: string;
    off: string;
    proxyActive: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  fr: {
    brandTagline: 'PREMIUM IPTV • SMART ENTERTAINMENT',
    skipIntro: 'Passer l’introduction',
    nav: {
      home: 'Accueil',
      live: 'Live TV',
      films: 'Films',
      series: 'Series',
      kids: 'Kids',
      sport: 'Sport',
      subscriptions: 'Abonnements',
      settings: 'Paramètres',
    },
    home: {
      watchNow: 'Regarder maintenant',
      manageSubs: 'Gérer les abonnements',
      direct: 'Direct',
      newFilms: 'Nouveau Film',
      newSeries: 'Nouvelle Série',
      popularFilms: 'Films populaires',
      popularSeries: 'Séries populaires',
      trendingNow: 'Trending Now',
      streamingPlatforms: 'Plateformes de streaming',
      activeSub: 'Abonnement actif',
      noExpiry: 'Sans date d’expiration',
      daysLeft: 'jours restants',
      remoteHint: 'Navigation Télécommande : Flèches + OK / Retour',
    },
    live: {
      title: 'Télévision en Direct',
      countries: 'Pays',
      allCountries: 'Tous les pays',
      bouquets: 'Bouquets & Catégories',
      allBouquets: 'Tous les bouquets',
      favorites: 'Favoris',
      searchPlaceholder: 'Rechercher une chaîne...',
      sortDefault: 'Ordre par défaut',
      sortAz: 'A → Z',
      sortFav: 'Favoris en premier',
      reload: 'Recharger',
      previewHint: 'Cliquez une fois pour prévisualiser, une seconde fois pour le plein écran',
      fullscreen: 'Plein écran',
      prevChannel: 'Chaîne précédente',
      nextChannel: 'Chaîne suivante',
      nowPlaying: 'En cours',
      upNext: 'À suivre',
      noEpg: 'Guide des programmes indisponible',
      streamError: 'Flux indisponible ou bloqué par le serveur source.',
      retry: 'Réessayer',
      adultLocked: 'Chaîne protégée par le contrôle parental',
      unlockAdult: 'Déverrouiller (PIN)',
      noChannels: 'Aucune chaîne ne correspond à votre sélection.',
    },
    films: {
      title: 'Catalogue Films',
      allCategories: 'Toutes les catégories',
      allCountries: 'Tous les pays',
      newest: 'Nouveautés',
      popular: 'Populaires',
      favorites: 'Favoris',
      searchPlaceholder: 'Rechercher un film...',
      resume: 'Reprendre la lecture',
      play: 'Lire le film',
      addToFav: 'Ajouter aux favoris',
      removeFav: 'Retirer des favoris',
      synopsis: 'Synopsis',
      audio: 'Audio',
      subtitles: 'Sous-titres',
      year: 'Année',
      duration: 'Durée',
      genre: 'Genre',
      noFilms: 'Aucun film disponible pour ce filtre.',
    },
    series: {
      title: 'Séries & Saisons',
      seasons: 'Saisons',
      season: 'Saison',
      episodes: 'Épisodes',
      episode: 'Épisode',
      continueWatching: 'Reprendre le dernier épisode',
      autoNextIn: 'Prochain épisode dans',
      playNextNow: 'Lire l’épisode suivant',
      cancelAutoNext: 'Annuler',
      searchPlaceholder: 'Rechercher une série...',
      noSeries: 'Aucune série disponible.',
    },
    sport: {
      title: 'Espace Sport',
      liveMatches: 'Matchs & Compétitions',
      allSports: 'Tous les sports',
      channels: 'Chaînes sportives',
      watchChannel: 'Voir la chaîne',
      liveBadge: 'EN DIRECT',
      upcoming: 'À venir',
      finished: 'Terminé',
      noChannelLinked: 'Chaîne non incluse dans cet abonnement',
    },
    kids: {
      title: 'Espace Enfants',
      channels: 'Chaînes Jeunesse',
      cartoons: 'Dessins animés',
      movies: 'Films Enfants',
      series: 'Séries Enfants',
      parentalBadge: 'Protection parentale active',
      unlockToExit: 'PIN requis pour quitter l’espace Enfants',
    },
    subscriptions: {
      title: 'Gestion des Abonnements IPTV',
      mySubscriptions: 'Mes abonnements',
      addManual: 'Ajouter manuellement',
      pairQr: 'Connexion QR Code',
      typeLabel: 'Protocole IPTV',
      nameLabel: 'Nom de l’abonnement',
      serverUrlLabel: 'URL du serveur (http://...)',
      usernameLabel: 'Nom d’utilisateur',
      passwordLabel: 'Mot de passe',
      macLabel: 'Adresse MAC (00:1A:79:...)',
      m3uUrlLabel: 'Lien M3U / M3U8',
      rawM3uLabel: 'Ou coller le contenu #EXTM3U',
  smartPasteLabel: 'Coller un abonnement (détection automatique)',
  smartPasteHint: 'Collez n’importe quel lien ou message d’abonnement (M3U, Xtream, Stalker, ou texte avec identifiants et MAC) : le type est détecté et les champs sont remplis automatiquement.',
  smartPastePlaceholder: 'Ex. : http://host:8080/get.php?username=...&password=... ou le message complet du fournisseur',
  smartFailed: 'Aucun abonnement reconnu dans ce texte. Vérifiez le lien ou les données.',
  smartDetectedXtream: 'Abonnement Xtream détecté, champs remplis.',
  smartDetectedM3u: 'Lien de playlist M3U détecté, champs remplis.',
  smartDetectedStalker: 'Portail Stalker détecté, adresse et MAC remplies.',
      addButton: 'Connecter et enregistrer',
      saveChanges: 'Mettre à jour',
      cancelEdit: 'Annuler',
      edit: 'Modifier',
      delete: 'Supprimer',
      activate: 'Utiliser',
      active: 'Actif',
      refresh: 'Actualiser',
      connected: 'Connecté',
      checking: 'Vérification...',
      errorStatus: 'Erreur de connexion',
      channelsCount: 'Chaînes',
      filmsCount: 'Films',
      seriesCount: 'Séries',
      expires: 'Expiration',
      unlimited: 'Sans expiration',
      expiredError: 'Abonnement expiré : la date d’expiration est dépassée.',
      qrTitle: 'Ajouter depuis votre téléphone via QR Code',
      qrDesc: 'Scannez ce QR Code avec l’appareil photo de votre téléphone (fonctionne sur n’importe quel réseau Internet).',
      qrCountdown: 'Validité du code',
      qrRegenerate: 'Nouveau QR Code',
      qrReceived: 'Abonnement reçu du téléphone et ajouté avec succès !',
      qrSecurityNote: 'Sécurité : usage unique, valable 10 minutes, ajout uniquement (le téléphone ne peut ni supprimer ni modifier les paramètres TV).',
      qrWorkerNote: 'Service de relais configuré : serveur HTTPS intégré + compatibilité rokhou-cinema-pairing.rokhoualin.workers.dev',
      openPhoneDemo: 'Ouvrir la page mobile (Test)',
    },
    settings: {
      title: 'Paramètres FARAH3D',
      tabs: {
        general: 'Général & Langue',
        player: 'Lecteur & Flux',
        parental: 'Contrôle Parental',
        wallpapers: 'Fonds d’écran',
        updates: 'Mises à jour & Système',
      },
      languageLabel: 'Langue de l’interface',
      introToggle: 'Afficher l’animation d’introduction au démarrage',
      tvRemoteToggle: 'Mode focus Télécommande TV',
      proxyToggle: 'Utiliser le proxy HTTPS anti-CORS pour les flux IPTV',
      autoNextToggle: 'Lecture automatique de l’épisode suivant',
      audioLang: 'Langue audio préférée',
      subtitleLang: 'Sous-titres par défaut',
      quality: 'Qualité vidéo par défaut',
      wallpaperRotate: 'Rotation automatique toutes les 60 secondes',
      wallpaperSelect: 'Bibliothèque des fonds d’écran cinématiques',
      parentalEnable: 'Activer la protection par code PIN',
      blockAdult: 'Bloquer uniquement les chaînes adultes (+18 / XXX)',
      lockSettings: 'Verrouiller l’accès aux Paramètres',
      lockKidsExit: 'Verrouiller la sortie du mode Enfants',
      changePin: 'Modifier le code PIN',
      currentPin: 'Code PIN actuel (défaut : 0000)',
      newPin: 'Nouveau code PIN (4 chiffres)',
      pinSaved: 'Code PIN mis à jour.',
      pinInvalid: 'Code PIN actuel incorrect ou format invalide (4 chiffres).',
      appVersion: 'Version actuelle',
      checkUpdates: 'Vérifier les mises à jour',
      updateAvailable: 'Une nouvelle mise à jour est disponible',
      upToDate: 'Votre application est à jour.',
      downloadInstall: 'Télécharger et installer',
      installing: 'Vérification de signature et installation...',
      updateInstalled: 'Mise à jour installée avec succès. Vos abonnements ont été préservés.',
      deviceInfo: 'Informations de l’appareil',
      clearCache: 'Vider le cache (sans supprimer les abonnements)',
      cacheCleared: 'Cache nettoyé. Tous vos abonnements sont intactes.',
      replayIntro: 'Rejouer l’introduction',
    },
    pinModal: {
      title: 'Contrôle Parental',
      subtitle: 'Veuillez saisir votre code PIN à 4 chiffres pour continuer.',
      defaultHint: 'Code PIN par défaut : 0000',
      incorrect: 'Code PIN incorrect.',
      confirm: 'Valider',
      cancel: 'Annuler',
    },
    player: {
      live: 'DIRECT',
      buffering: 'Chargement du flux...',
      reconnecting: 'Reconnexion au serveur IPTV...',
      errorTitle: 'Impossible de lire ce flux vidéo',
      retry: 'Réessayer la lecture',
      close: 'Fermer',
      mute: 'Couper le son',
      unmute: 'Activer le son',
      fullscreen: 'Plein écran',
      exitFullscreen: 'Quitter plein écran',
      audioTrack: 'Piste audio',
      subtitleTrack: 'Sous-titres',
      off: 'Désactivé',
      proxyActive: 'Relais HTTPS actif',
    },
  },
  ar: {
    brandTagline: 'IPTV احترافي • ترفيه ذكي',
    skipIntro: 'تخطي المقدمة',
    nav: {
      home: 'الرئيسية',
      live: 'البث المباشر',
      films: 'الأفلام',
      series: 'المسلسلات',
      kids: 'الأطفال',
      sport: 'الرياضة',
      subscriptions: 'الاشتراكات',
      settings: 'الإعدادات',
    },
    home: {
      watchNow: 'شاهد الآن',
      manageSubs: 'إدارة الاشتراكات',
      direct: 'مباشر',
      newFilms: 'أحدث الأفلام',
      newSeries: 'أحدث المسلسلات',
      popularFilms: 'الأفلام الأكثر شعبية',
      popularSeries: 'المسلسلات الأكثر شعبية',
      trendingNow: 'الرائج الآن',
      streamingPlatforms: 'منصات البث العالمية',
      activeSub: 'الاشتراك النشط',
      noExpiry: 'بدون تاريخ انتهاء',
      daysLeft: 'يوماً متبقياً',
      remoteHint: 'التحكم بالريموت: الأسهم + موافق / رجوع',
    },
    live: {
      title: 'القنوات المباشرة',
      countries: 'الدول',
      allCountries: 'جميع الدول',
      bouquets: 'الباقات والتصنيفات',
      allBouquets: 'جميع الباقات',
      favorites: 'المفضلة',
      searchPlaceholder: 'ابحث عن قناة...',
      sortDefault: 'الترتيب الافتراضي',
      sortAz: 'أ - ي',
      sortFav: 'المفضلة أولاً',
      reload: 'إعادة تحميل',
      previewHint: 'اضغط مرة للمعاينة، ومرة ثانية للتكبير إلى ملء الشاشة',
      fullscreen: 'ملء الشاشة',
      prevChannel: 'القناة السابقة',
      nextChannel: 'القناة التالية',
      nowPlaying: 'يُعرض الآن',
      upNext: 'البرنامج التالي',
      noEpg: 'دليل البرامج غير متوفر حالياً',
      streamError: 'البث متوقف حالياً أو غير متاح من المصدر.',
      retry: 'إعادة المحاولة',
      adultLocked: 'قناة محمية بالرقابة الأبوية',
      unlockAdult: 'فتح القفل (PIN)',
      noChannels: 'لا توجد قنوات مطابقة لاختيارك.',
    },
    films: {
      title: 'مكتبة الأفلام',
      allCategories: 'كل التصنيفات',
      allCountries: 'كل الدول',
      newest: 'الأحدث',
      popular: 'الأكثر مشاهدة',
      favorites: 'المفضلة',
      searchPlaceholder: 'ابحث عن فيلم...',
      resume: 'استكمال المشاهدة',
      play: 'تشغيل الفيلم',
      addToFav: 'إضافة للمفضلة',
      removeFav: 'إزالة من المفضلة',
      synopsis: 'القصة',
      audio: 'الصوت',
      subtitles: 'الترجمة',
      year: 'السنة',
      duration: 'المدة',
      genre: 'النوع',
      noFilms: 'لا توجد أفلام مطابقة.',
    },
    series: {
      title: 'المسلسلات والمواسم',
      seasons: 'المواسم',
      season: 'الموسم',
      episodes: 'الحلقات',
      episode: 'الحلقة',
      continueWatching: 'متابعة آخر حلقة',
      autoNextIn: 'تشغيل الحلقة التالية خلال',
      playNextNow: 'تشغيل التالية الآن',
      cancelAutoNext: 'إلغاء',
      searchPlaceholder: 'ابحث عن مسلسل...',
      noSeries: 'لا توجد مسلسلات متوفرة.',
    },
    sport: {
      title: 'قسم الرياضة',
      liveMatches: 'المباريات والنتائج',
      allSports: 'جميع الرياضات',
      channels: 'القنوات الرياضية',
      watchChannel: 'مشاهدة القناة',
      liveBadge: 'مباشر',
      upcoming: 'قادمة',
      finished: 'انتهت',
      noChannelLinked: 'القناة غير متوفرة في هذا الاشتراك',
    },
    kids: {
      title: 'قسم الأطفال',
      channels: 'قنوات الأطفال',
      cartoons: 'الرسوم المتحركة',
      movies: 'أفلام الأطفال',
      series: 'مسلسلات الأطفال',
      parentalBadge: 'الحماية الأبوية مفعلة',
      unlockToExit: 'يتطلب رمز PIN للخروج من وضع الأطفال',
    },
    subscriptions: {
      title: 'إدارة اشتراكات IPTV',
      mySubscriptions: 'اشتراكاتي',
      addManual: 'إضافة يدوية',
      pairQr: 'الربط عبر QR Code',
      typeLabel: 'نوع الاشتراك',
      nameLabel: 'اسم الاشتراك',
      serverUrlLabel: 'رابط السيرفر (http://...)',
      usernameLabel: 'اسم المستخدم',
      passwordLabel: 'كلمة المرور',
      macLabel: 'عنوان MAC (00:1A:79:...)',
      m3uUrlLabel: 'رابط M3U / M3U8',
      rawM3uLabel: 'أو الصق محتوى #EXTM3U مباشرة',
  smartPasteLabel: 'لصق اشتراك جاهز (اكتشاف تلقائي)',
  smartPasteHint: 'الصق أي رابط أو رسالة اشتراك (M3U، Xtream، Stalker، أو نص مع المستخدم وكلمة المرور و MAC) وسنكتشف النوع ونملأ الخانات تلقائياً.',
  smartPastePlaceholder: 'مثال: http://host:8080/get.php?username=...&password=... أو رسالة المزوّد كاملة',
  smartFailed: 'تعذّر التعرّف على اشتراك في هذا النص. تأكّد من الرابط أو البيانات.',
  smartDetectedXtream: 'تم اكتشاف اشتراك Xtream وملء الخانات.',
  smartDetectedM3u: 'تم اكتشاف رابط قائمة M3U وملء الخانات.',
  smartDetectedStalker: 'تم اكتشاف بوابة Stalker وملء العنوان و MAC.',
      addButton: 'اتصال وحفظ الاشتراك',
      saveChanges: 'حفظ التعديلات',
      cancelEdit: 'إلغاء',
      edit: 'تعديل',
      delete: 'حذف',
      activate: 'تشغيل',
      active: 'نشط',
      refresh: 'تحديث',
      connected: 'متصل',
      checking: 'جاري التحقق...',
      errorStatus: 'خطأ في الاتصال',
      channelsCount: 'القنوات',
      filmsCount: 'الأفلام',
      seriesCount: 'المسلسلات',
      expires: 'الانتهاء',
      unlimited: 'بدون تاريخ انتهاء',
      expiredError: 'تم رفض الاشتراك: تاريخ الانتهاء قد مضى بالفعل.',
      qrTitle: 'أضف اشتراكك من الهاتف عبر QR Code',
      qrDesc: 'امسح الرمز بكاميرا الهاتف لإرسال الاشتراك مباشرة إلى التلفاز عبر الإنترنت من أي شبكة.',
      qrCountdown: 'صلاحية الرمز',
      qrRegenerate: 'توليد رمز جديد',
      qrReceived: 'تم استلام الاشتراك من الهاتف وإضافته بنجاح!',
      qrSecurityNote: 'حماية: رمز صالح لمرة واحدة لمدة 10 دقائق، يسمح للهاتف بإضافة اشتراك فقط دون تعديل إعدادات التلفاز.',
      qrWorkerNote: 'خدمة الربط: خادم HTTPS مدمج + دعم rokhou-cinema-pairing.rokhoualin.workers.dev',
      openPhoneDemo: 'فتح صفحة الهاتف (تجربة)',
    },
    settings: {
      title: 'إعدادات FARAH3D',
      tabs: {
        general: 'عام واللغة',
        player: 'المشغل والبث',
        parental: 'الرقابة الأبوية',
        wallpapers: 'الخلفيات',
        updates: 'التحديثات والجهاز',
      },
      languageLabel: 'لغة التطبيق',
      introToggle: 'إظهار مقدمة الشعار عند الفتح',
      tvRemoteToggle: 'تفعيل تحديد الريموت كنترول',
      proxyToggle: 'استخدام وسيط HTTPS لتجاوز قيود المتصفح على البث',
      autoNextToggle: 'الانتقال التلقائي للحلقة التالية',
      audioLang: 'لغة الصوت المفضلة',
      subtitleLang: 'الترجمة الافتراضية',
      quality: 'جودة الفيديو الافتراضية',
      wallpaperRotate: 'تغيير الخلفية تلقائياً كل 60 ثانية',
      wallpaperSelect: 'مكتبة الخلفيات السينمائية',
      parentalEnable: 'تفعيل قفل الرقابة الأبوية برمز PIN',
      blockAdult: 'حجب قنوات البالغين فقط (+18)',
      lockSettings: 'قفل الدخول إلى الإعدادات',
      lockKidsExit: 'قفل الخروج من قسم الأطفال',
      changePin: 'تغيير رمز الحماية PIN',
      currentPin: 'الرمز الحالي (الافتراضي: 0000)',
      newPin: 'الرمز الجديد (4 أرقام)',
      pinSaved: 'تم تحديث رمز الحماية بنجاح.',
      pinInvalid: 'الرمز الحالي غير صحيح أو يجب أن يكون 4 أرقام.',
      appVersion: 'الإصدار الحالي',
      checkUpdates: 'فحص التحديثات',
      updateAvailable: 'Une nouvelle mise à jour est disponible',
      upToDate: 'لديك أحدث إصدار من التطبيق.',
      downloadInstall: 'تنزيل وتثبيت التحديث',
      installing: 'جاري التحقق من التوقيع والتثبيت...',
      updateInstalled: 'تم تثبيت التحديث بنجاح مع الحفاظ على جميع اشتراكاتك وإعداداتك.',
      deviceInfo: 'معلومات الجهاز',
      clearCache: 'مسح التخزين المؤقت دون حذف الاشتراكات',
      cacheCleared: 'تم مسح التخزين المؤقت وبقيت الاشتراكات محفوظة.',
      replayIntro: 'إعادة عرض المقدمة',
    },
    pinModal: {
      title: 'الرقابة الأبوية',
      subtitle: 'أدخل رمز الحماية المكون من 4 أرقام للمتابعة.',
      defaultHint: 'الرمز الافتراضي: 0000',
      incorrect: 'رمز الحماية غير صحيح.',
      confirm: 'تأكيد',
      cancel: 'إلغاء',
    },
    player: {
      live: 'مباشر',
      buffering: 'جاري تحميل البث...',
      reconnecting: 'جاري إعادة الاتصال بالسيرفر...',
      errorTitle: 'تعذر تشغيل هذا البث',
      retry: 'إعادة المحاولة',
      close: 'إغلاق',
      mute: 'كتم الصوت',
      unmute: 'تشغيل الصوت',
      fullscreen: 'ملء الشاشة',
      exitFullscreen: 'إنهاء ملء الشاشة',
      audioTrack: 'مسار الصوت',
      subtitleTrack: 'الترجمة',
      off: 'إيقاف',
      proxyActive: 'الوسيط الآمن مفعل',
    },
  },
  en: {
    brandTagline: 'PREMIUM IPTV • SMART ENTERTAINMENT',
    skipIntro: 'Skip Intro',
    nav: {
      home: 'Home',
      live: 'Live TV',
      films: 'Films',
      series: 'Series',
      kids: 'Kids',
      sport: 'Sport',
      subscriptions: 'Subscriptions',
      settings: 'Settings',
    },
    home: {
      watchNow: 'Watch Now',
      manageSubs: 'Manage Subscriptions',
      direct: 'Direct',
      newFilms: 'New Films',
      newSeries: 'New Series',
      popularFilms: 'Popular Films',
      popularSeries: 'Popular Series',
      trendingNow: 'Trending Now',
      streamingPlatforms: 'Streaming Platforms',
      activeSub: 'Active Subscription',
      noExpiry: 'No expiration date',
      daysLeft: 'days left',
      remoteHint: 'Remote Control: Arrow keys + Enter / Esc',
    },
    live: {
      title: 'Live Television',
      countries: 'Countries',
      allCountries: 'All Countries',
      bouquets: 'Bouquets & Categories',
      allBouquets: 'All Bouquets',
      favorites: 'Favorites',
      searchPlaceholder: 'Search channels...',
      sortDefault: 'Default Order',
      sortAz: 'A → Z',
      sortFav: 'Favorites First',
      reload: 'Reload',
      previewHint: 'Click once to preview, click again for fullscreen',
      fullscreen: 'Fullscreen',
      prevChannel: 'Previous Channel',
      nextChannel: 'Next Channel',
      nowPlaying: 'Now Playing',
      upNext: 'Up Next',
      noEpg: 'No EPG program guide available',
      streamError: 'Stream offline or blocked by upstream server.',
      retry: 'Retry',
      adultLocked: 'Protected by Parental Control',
      unlockAdult: 'Unlock (PIN)',
      noChannels: 'No channels match your filter.',
    },
    films: {
      title: 'Movies Library',
      allCategories: 'All Categories',
      allCountries: 'All Countries',
      newest: 'Newest',
      popular: 'Popular',
      favorites: 'Favorites',
      searchPlaceholder: 'Search movies...',
      resume: 'Resume Playback',
      play: 'Play Movie',
      addToFav: 'Add to Favorites',
      removeFav: 'Remove Favorite',
      synopsis: 'Synopsis',
      audio: 'Audio',
      subtitles: 'Subtitles',
      year: 'Year',
      duration: 'Duration',
      genre: 'Genre',
      noFilms: 'No movies available for this filter.',
    },
    series: {
      title: 'Series & Seasons',
      seasons: 'Seasons',
      season: 'Season',
      episodes: 'Episodes',
      episode: 'Episode',
      continueWatching: 'Continue Last Episode',
      autoNextIn: 'Next episode in',
      playNextNow: 'Play Next Now',
      cancelAutoNext: 'Cancel',
      searchPlaceholder: 'Search series...',
      noSeries: 'No series available.',
    },
    sport: {
      title: 'Sports Hub',
      liveMatches: 'Matches & Scores',
      allSports: 'All Sports',
      channels: 'Sports Channels',
      watchChannel: 'Watch Channel',
      liveBadge: 'LIVE',
      upcoming: 'Upcoming',
      finished: 'Finished',
      noChannelLinked: 'Channel not included in active playlist',
    },
    kids: {
      title: 'Kids Zone',
      channels: 'Kids Channels',
      cartoons: 'Cartoons',
      movies: 'Kids Movies',
      series: 'Kids Series',
      parentalBadge: 'Parental Lock Active',
      unlockToExit: 'PIN required to leave Kids Zone',
    },
    subscriptions: {
      title: 'IPTV Subscription Manager',
      mySubscriptions: 'My Subscriptions',
      addManual: 'Add Manually',
      pairQr: 'QR Code Pairing',
      typeLabel: 'IPTV Protocol',
      nameLabel: 'Subscription Name',
      serverUrlLabel: 'Server URL (http://...)',
      usernameLabel: 'Username',
      passwordLabel: 'Password',
      macLabel: 'MAC Address (00:1A:79:...)',
      m3uUrlLabel: 'M3U / M3U8 URL',
      rawM3uLabel: 'Or paste #EXTM3U content',
  smartPasteLabel: 'Paste a subscription (auto-detect)',
  smartPasteHint: 'Paste any subscription link or message (M3U, Xtream, Stalker, or text with username, password and MAC). The type is detected and the fields are filled automatically.',
  smartPastePlaceholder: 'e.g. http://host:8080/get.php?username=...&password=... or the full provider message',
  smartFailed: 'No subscription recognized in this text. Check the link or details.',
  smartDetectedXtream: 'Xtream subscription detected — fields filled.',
  smartDetectedM3u: 'M3U playlist link detected — fields filled.',
  smartDetectedStalker: 'Stalker portal detected — address and MAC filled.',
      addButton: 'Connect & Save',
      saveChanges: 'Save Changes',
      cancelEdit: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      activate: 'Activate',
      active: 'Active',
      refresh: 'Refresh',
      connected: 'Connected',
      checking: 'Checking...',
      errorStatus: 'Connection Error',
      channelsCount: 'Channels',
      filmsCount: 'Films',
      seriesCount: 'Series',
      expires: 'Expires',
      unlimited: 'No Expiration',
      expiredError: 'Subscription rejected: expiration date has passed.',
      qrTitle: 'Add Subscription from Phone via QR Code',
      qrDesc: 'Scan this QR code with your phone camera (works across any Internet network).',
      qrCountdown: 'Code expires in',
      qrRegenerate: 'New QR Code',
      qrReceived: 'Subscription received from phone and added!',
      qrSecurityNote: 'Security: single-use, valid 10 minutes, add-only (phone cannot modify TV settings or delete subscriptions).',
      qrWorkerNote: 'Pairing relay: built-in HTTPS server + rokhou-cinema-pairing.rokhoualin.workers.dev compatible',
      openPhoneDemo: 'Open Phone Page (Test)',
    },
    settings: {
      title: 'FARAH3D Settings',
      tabs: {
        general: 'General & Language',
        player: 'Player & Streams',
        parental: 'Parental Control',
        wallpapers: 'Wallpapers',
        updates: 'Updates & Device',
      },
      languageLabel: 'Interface Language',
      introToggle: 'Show intro animation on launch',
      tvRemoteToggle: 'TV Remote focus ring mode',
      proxyToggle: 'Use HTTPS CORS proxy for external IPTV streams',
      autoNextToggle: 'Auto-play next episode',
      audioLang: 'Preferred Audio Language',
      subtitleLang: 'Default Subtitles',
      quality: 'Default Video Quality',
      wallpaperRotate: 'Auto-rotate wallpaper every 60 seconds',
      wallpaperSelect: 'Cinematic Wallpaper Library',
      parentalEnable: 'Enable PIN Parental Protection',
      blockAdult: 'Block Adult-Only Channels (+18 / XXX)',
      lockSettings: 'Lock Settings Access',
      lockKidsExit: 'Require PIN to exit Kids Zone',
      changePin: 'Change PIN Code',
      currentPin: 'Current PIN (default: 0000)',
      newPin: 'New 4-Digit PIN',
      pinSaved: 'PIN updated successfully.',
      pinInvalid: 'Incorrect current PIN or invalid format (4 digits).',
      appVersion: 'Current Version',
      checkUpdates: 'Check for Updates',
      updateAvailable: 'Une nouvelle mise à jour est disponible',
      upToDate: 'You are on the latest version.',
      downloadInstall: 'Download & Install',
      installing: 'Verifying signature & installing update...',
      updateInstalled: 'Update installed. All subscriptions and settings preserved.',
      deviceInfo: 'Device Information',
      clearCache: 'Clear Cache (Preserves Subscriptions)',
      cacheCleared: 'Cache cleared. All subscriptions preserved.',
      replayIntro: 'Replay Intro',
    },
    pinModal: {
      title: 'Parental Control',
      subtitle: 'Enter your 4-digit PIN to continue.',
      defaultHint: 'Default PIN: 0000',
      incorrect: 'Incorrect PIN.',
      confirm: 'Confirm',
      cancel: 'Cancel',
    },
    player: {
      live: 'LIVE',
      buffering: 'Loading stream...',
      reconnecting: 'Reconnecting to IPTV server...',
      errorTitle: 'Unable to play this video stream',
      retry: 'Retry Playback',
      close: 'Close',
      mute: 'Mute',
      unmute: 'Unmute',
      fullscreen: 'Fullscreen',
      exitFullscreen: 'Exit Fullscreen',
      audioTrack: 'Audio Track',
      subtitleTrack: 'Subtitles',
      off: 'Off',
      proxyActive: 'HTTPS Relay Active',
    },
  },
};
