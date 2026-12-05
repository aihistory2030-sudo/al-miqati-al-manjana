import {
  ALGERIA_WILAYAS,
  BETWEEN_ADHAN_IQAMA_DUAS,
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_MOSQUE_LESSONS,
  EVENING_ADHKAR,
  MORNING_ADHKAR,
  POST_PRAYER_ADHKAR,
  SPIRITUAL_REMINDERS
} from "./wilayas.js?v=15";
import {
  CALCULATION_METHODS,
  calculateAlgerianPrayerTimes,
  calculateQiblaBearing,
  formatDigits,
  formatDurationHMS,
  formatDurationMS,
  formatTimeHHMM,
  generateMonthlyRoznama,
  getAlgerianGregorianDate,
  getCalculationMethod,
  getHijriDate,
  getSunnahFastingReminder,
  getUpcomingIslamicOccasion
} from "./prayer-engine.js?v=26";
import { getWilayaWeather } from "./weather.js?v=15";
import { getMosqueSceneSVG, initStarlightCanvas, MOSQUE_SCENES } from "./mosque-scenes.js?v=26";
import {
  buildQRImageElement,
  clearAdhanAudioFile,
  clearAnnualCSV,
  downloadSampleRoznamaCSV,
  enableTVRemoteDPad,
  loadAnnualCSV,
  lookupCSVDayTimes,
  parseAnnualRoznamaCSV,
  playCustomAdhanAudio,
  saveAdhanAudioFile,
  saveAnnualCSV,
  SECONDARY_PRAYER_LABELS,
  stopCustomAdhanAudio
} from "./pro-features.js?v=15";
import { getContextualHisnPool } from "./hisn-content.js?v=20";
import { ALGERIA_COMMUNES } from "./communes.js?v=24";
import { playPresetAdhan, stopPresetAdhan } from "./adhan-presets.js?v=24";

const STORAGE_KEY = "masjid_dz_tv_settings_v8";

// كتالوج 27 قالباً إسلامياً (يتصدرها القالب الرسمي لوزارة الشؤون الدينية الجزائرية بالأخضر الفاتح)
const THEME_CATALOG = [
  { id: "algeria-ministry", name: "وزارة الشؤون الدينية (أخضر فاتح)", tag: "قالب رسمي مريح بالأخضر الفاتح والأبيض", bg: "#e7f5ed", accent: "#007a4d", sec: "#059669" },
  // قوالب الخلفية البيضاء الكاملة (#FFFFFF) مع تغيير كامل ألوان الخطوط
  { id: "white-emerald", name: "بياض زمردي", tag: "خلفية بيضاء كاملة · خط زمردي", bg: "#ffffff", accent: "#065f46", sec: "#059669" },
  { id: "white-obsidian", name: "بياض وحبر أسود", tag: "خلفية بيضاء كاملة · خط أسود فاحم", bg: "#ffffff", accent: "#09090b", sec: "#b45309" },
  { id: "white-royal-blue", name: "بياض أزرق ملكي", tag: "خلفية بيضاء كاملة · خط كحلي", bg: "#ffffff", accent: "#1e3a8a", sec: "#0284c7" },
  { id: "white-burgundy", name: "بياض عنابي أندلسي", tag: "خلفية بيضاء كاملة · خط ياقوتي", bg: "#ffffff", accent: "#881337", sec: "#be123c" },
  { id: "white-teal", name: "بياض فيروزي تلمساني", tag: "خلفية بيضاء كاملة · خط فيروزي", bg: "#ffffff", accent: "#0f766e", sec: "#083344" },
  { id: "white-purple", name: "بياض بنفسجي ملكي", tag: "خلفية بيضاء كاملة · خط بنفسجي", bg: "#ffffff", accent: "#5b21b6", sec: "#7c3aed" },
  // القوالب الإسلامية والتراثية الداكنة والرخامية
  { id: "emerald", name: "الجامع الأعظم", tag: "زمردي ملكي وذهبي", bg: "#062119", accent: "#f4c95d", sec: "#10b981" },
  { id: "kaaba", name: "كسوة الكعبة", tag: "أسود مخملي وذهب 24K", bg: "#0b0a08", accent: "#e6c15a", sec: "#d4af37" },
  { id: "nabawi", name: "القبة الخضراء", tag: "أخضر نبوي وعاجي", bg: "#0a2c1a", accent: "#f0d27a", sec: "#4ade80" },
  { id: "aqsa", name: "قبة الصخرة", tag: "لازوردي مقدسي وذهبي", bg: "#071a33", accent: "#f5c542", sec: "#2dd4bf" },
  { id: "alhambra", name: "قصر الحمراء", tag: "ياقوتي عنابي وذهبي", bg: "#2b0912", accent: "#f4c95d", sec: "#fb7185" },
  { id: "cordoba", name: "جامع قرطبة", tag: "قرميدي أندلسي وذهبي", bg: "#260f0a", accent: "#f0c475", sec: "#f59e0b" },
  { id: "qayrawan", name: "جامع القيروان", tag: "زيتوني مغاربي وذهبي", bg: "#17210e", accent: "#e8be5a", sec: "#a3e635" },
  { id: "azhar", name: "الجامع الأزهر", tag: "برونزي فاطمي وكهرمان", bg: "#1f1b17", accent: "#f2b84b", sec: "#e0a94c" },
  { id: "sultan-ahmet", name: "المسجد الأزرق", tag: "خزف إزنيق وفيروزي", bg: "#09233b", accent: "#38d9c0", sec: "#f3c868" },
  { id: "umayyad", name: "الجامع الأموي", tag: "جوزي دمشقي وفسيفساء", bg: "#211710", accent: "#d9b35f", sec: "#34d399" },
  { id: "ramadan-night", name: "ليالي رمضان", tag: "نيلي مرصّع وفانوس ذهبي", bg: "#0c1336", accent: "#ffd166", sec: "#818cf8" },
  { id: "obsidian", name: "ليل الصحراء OLED", tag: "أسود فائق وكهرماني", bg: "#05070c", accent: "#fbbf24", sec: "#34d399" },
  { id: "sapphire", name: "أزرق المتوسط", tag: "كحلي ملكي وسماوي", bg: "#081d3b", accent: "#38bdf8", sec: "#22d3ee" },
  { id: "tassili", name: "غروب الطاسيلي", tag: "بني صحراوي وغروب", bg: "#2b160b", accent: "#fb923c", sec: "#fbbf24" },
  { id: "andalus-teal", name: "فسيفساء تلمسان", tag: "فيروزي ونحاسي ذهبي", bg: "#072830", accent: "#f5b971", sec: "#2dd4bf" },
  { id: "amethyst", name: "ليل قسنطينة", tag: "بنفسجي ملكي وشمباني", bg: "#1c1030", accent: "#f0c969", sec: "#c084fc" },
  { id: "makkah-marble", name: "رخام الحرم المكي", tag: "نهاري ناصع وذهب الكسوة", bg: "#eef1f4", accent: "#14120e", sec: "#c8961e" },
  { id: "ivory", name: "الرخام الأندلسي", tag: "نهاري مضيء وزمردي", bg: "#f4f0e6", accent: "#065f46", sec: "#b45309" },
  { id: "sand-day", name: "رمال غرداية", tag: "نهاري رملي دافئ", bg: "#efe5d3", accent: "#78350f", sec: "#d97706" },
  { id: "pearl-blue", name: "لؤلؤة وهران", tag: "نهاري لؤلؤي وأزرق", bg: "#eaf1f8", accent: "#1e40af", sec: "#0284c7" }
];

const PRAYER_META = [
  {
    key: "fajr",
    label: "الفجر",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`
  },
  {
    key: "dhuhr",
    label: "الظهر",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`
  },
  {
    key: "asr",
    label: "العصر",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="M16 18a4 4 0 0 0-8 0"/></svg>`
  },
  {
    key: "maghrib",
    label: "المغرب",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10V3"/><path d="m16 6-4 4-4-4"/><path d="M2 18h20"/><path d="M16 18a4 4 0 0 0-8 0"/><path d="M5 22h14"/></svg>`
  },
  {
    key: "isha",
    label: "العشاء",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/><circle cx="17.5" cy="5.5" r="1" fill="currentColor"/><circle cx="20" cy="8.5" r="0.8" fill="currentColor"/></svg>`
  }
];

const DEFAULT_SETTINGS = {
  mosqueName: "مسجد الرحمة",
  wilayaCode: "16",
  hijriOffset: 0,
  jumuahLabel: true,
  ramadanMode: "auto",
  showWeather: true,
  includeSpiritual: true,
  layout: "minbar",
  scene: "pure-canvas", // خلفية نقية فائقة الحدة لشاشات التلفاز 4K/FullHD بدون تشويش صور مضغوطة
  customPhotoDataUrl: "",
  theme: "algeria-ministry",
  calcMethod: "algeria",
  asrFactor: 1,
  customFajrAngle: 18,
  customIshaAngle: 17,
  autoTheme: false,
  backrowZoom: false,
  digitStyle: "western",
  use24h: true,
  blackoutStyle: "true-black", // true-black | dim-silent | off
  adhkarMode: true,
  adhkarDurationMin: 7,
  adhkarSpeedSec: 18,
  soundEnabled: true,
  hisnEnabled: true,
  hisnIntervalMin: 5,
  hisnDurationSec: 20,
  communeName: "",
  customLat: null,
  customLon: null,
  jumuahFirstAdhan: "12:30",
  jumuahSecondAdhan: "13:00",
  ramadanTarawih: "20:45",
  ramadanTahajjud: "02:30",
  cloudEnabled: true,
  cloudCode: "DZ-1601",
  adhanPreset: "chime",
  fajrSpecialAdhan: true,
  watchdogEnabled: true,
  worshipperNotifs: false,
  iqamaConfig: {
    fajr: { mode: "relative", value: "20" },
    dhuhr: { mode: "relative", value: "15" },
    asr: { mode: "relative", value: "15" },
    maghrib: { mode: "relative", value: "5" },
    isha: { mode: "relative", value: "15" }
  },
  prayerDurations: {
    fajr: 15,
    dhuhr: 12,
    asr: 12,
    maghrib: 10,
    isha: 14
  },
  offsets: { fajr: 0, shuruq: 0, dhuhr: 2, asr: 0, maghrib: 2, isha: 0 },
  announcements: [...DEFAULT_ANNOUNCEMENTS],
  charityTitle: "حملة صيانة وعمارة بيت الله",
  charityCcp: "0023456789 مفتاح 45",
  charityRip: "00799999 0023456789 45",
  eidTime: "07:00",
  lessons: [...DEFAULT_MOSQUE_LESSONS],
  pinCode: "",
  kioskMode: false,
  nightDimPercent: 0,
  subLang: "none",
  showWorshipperQr: false,
  worshipperQrUrl: "",
  muteFridayAdhan: false,
  muteFajrAdhan: false
};

let settings = loadSettings();
let annualCsvMap = loadAnnualCSV();
let pendingPinCallback = null;
let serverInfo = { remoteUrl: `${location.origin}/remote.html`, tvUrl: location.origin };
let todayTimes = null;
let tomorrowTimes = null;
let lastCalcDateKey = "";
let tickerIdx = 0;
let secondaryIdx = 0;
let shiftStep = 0;
let previewMode = null; // null | "adhan" | "iqama" | "prayer" | "khutbah" | "adhkar" | "urgent"
let previewThemeId = null; // معاينة مؤقتة للقالب أثناء فتح نافذة الإعدادات
let previewStartMs = 0;
let previewExtraIqamaSec = 0;
let liveExtraIqamaSec = 0;
let urgentPayload = { badge: "", title: "", body: "" };
let adhkarStartMs = Date.now();
let lastTriggeredEventKey = "";

const els = {
  tvStage: document.getElementById("tv-stage"),
  nightDimLayer: document.getElementById("night-dim-layer"),
  csvActiveChip: document.getElementById("csv-active-chip"),
  worshipperQrPill: document.getElementById("worshipper-qr-pill"),
  imamRemoteQr: document.getElementById("imam-remote-qr"),
  imamRemoteUrl: document.getElementById("imam-remote-url"),
  pinModal: document.getElementById("pin-modal"),
  inpPinVerify: document.getElementById("inp-pin-verify"),
  pinError: document.getElementById("pin-error"),
  btnClosePin: document.getElementById("btn-close-pin"),
  btnSubmitPin: document.getElementById("btn-submit-pin"),
  bgPhotoLayer: document.getElementById("bg-photo-layer"),
  bgSceneLayer: document.getElementById("bg-scene-layer"),
  starlightCanvas: document.getElementById("starlight-canvas"),
  celestialActivePath: document.getElementById("celestial-active-path"),
  celestialOrb: document.getElementById("celestial-orb"),
  btnSceneCycle: document.getElementById("btn-scene-cycle"),
  sceneGallery: document.getElementById("scene-gallery"),
  btnUploadPhoto: document.getElementById("btn-upload-photo"),
  btnClearPhoto: document.getElementById("btn-clear-photo"),
  inpCustomPhoto: document.getElementById("inp-custom-photo"),
  mosqueName: document.getElementById("mosque-name"),
  wilayaDisplay: document.getElementById("wilaya-display"),
  dayNameHero: document.getElementById("day-name-hero"),
  hijriDate: document.getElementById("hijri-date"),
  gregorianDate: document.getElementById("gregorian-date"),
  occasionPill: document.getElementById("occasion-pill"),
  weatherBadge: document.getElementById("weather-badge"),
  weatherIcon: document.getElementById("weather-icon"),
  weatherTemp: document.getElementById("weather-temp"),
  secondaryIcon: document.getElementById("secondary-time-icon"),
  secondaryLabel: document.getElementById("secondary-time-label"),
  secondaryValue: document.getElementById("secondary-time-value"),
  clockHours: document.getElementById("clock-hours"),
  clockMinutes: document.getElementById("clock-minutes"),
  clockSeconds: document.getElementById("clock-seconds"),
  clockPeriod: document.getElementById("clock-period"),
  astrolabeSecArc: document.getElementById("astrolabe-sec-arc"),
  ramadanRibbon: document.getElementById("ramadan-ribbon"),
  ramadanImsak: document.getElementById("ramadan-imsak"),
  ramadanIftar: document.getElementById("ramadan-iftar"),
  linearProgressFill: document.getElementById("linear-progress-fill"),
  ringPercent: document.getElementById("ring-percent"),
  btnLayoutToggle: document.getElementById("btn-layout-toggle"),
  countdownCaption: document.getElementById("countdown-caption"),
  nextPrayerName: document.getElementById("next-prayer-name"),
  countdownTimer: document.getElementById("countdown-timer"),
  nextIqamaHint: document.getElementById("next-iqama-hint"),
  arcFill: document.getElementById("arc-fill"),
  arcNodes: document.getElementById("arc-nodes"),
  prayersGrid: document.getElementById("prayers-grid"),
  announcementBadge: document.getElementById("announcement-badge"),
  announcementText: document.getElementById("announcement-text"),
  jumuahIndicator: document.getElementById("jumuah-indicator"),
  // الشاشات التلقائية
  overlayAdhan: document.getElementById("overlay-adhan"),
  adhanPrayerName: document.getElementById("adhan-prayer-name"),
  adhanClock: document.getElementById("adhan-clock"),
  overlayIqama: document.getElementById("overlay-iqama"),
  iqamaTopBadge: document.getElementById("iqama-top-badge"),
  iqamaPrayerName: document.getElementById("iqama-prayer-name"),
  iqamaRingFill: document.getElementById("iqama-ring-fill"),
  iqamaCountdownBig: document.getElementById("iqama-countdown-big"),
  iqamaDuaBanner: document.getElementById("iqama-dua-banner"),
  btnIqamaPlus1: document.getElementById("btn-iqama-plus1"),
  btnIqamaStartNow: document.getElementById("btn-iqama-start-now"),
  overlayPrayer: document.getElementById("overlay-prayer"),
  silentClock: document.getElementById("silent-clock"),
  silentRemaining: document.getElementById("silent-remaining"),
  overlayKhutbah: document.getElementById("overlay-khutbah"),
  khutbahClock: document.getElementById("khutbah-clock"),
  overlayAdhkar: document.getElementById("overlay-adhkar"),
  dhikrTitle: document.getElementById("dhikr-title"),
  dhikrStepCounter: document.getElementById("dhikr-step-counter"),
  dhikrMain: document.getElementById("dhikr-main"),
  dhikrSub: document.getElementById("dhikr-sub"),
  dhikrCount: document.getElementById("dhikr-count"),
  dhikrDots: document.getElementById("dhikr-dots"),
  dhikrProgressFill: document.getElementById("dhikr-progress-fill"),
  overlayUrgent: document.getElementById("overlay-urgent"),
  urgentBadge: document.getElementById("urgent-badge"),
  urgentTitle: document.getElementById("urgent-title"),
  urgentBody: document.getElementById("urgent-body"),
  overlayLessons: document.getElementById("overlay-lessons"),
  lessonsBoardMosque: document.getElementById("lessons-board-mosque"),
  lessonsBoardGrid: document.getElementById("lessons-board-grid"),
  overlayCharity: document.getElementById("overlay-charity"),
  charityTitleDisplay: document.getElementById("charity-title-display"),
  charityCcpDisplay: document.getElementById("charity-ccp-display"),
  charityRipDisplay: document.getElementById("charity-rip-display"),
  overlayEid: document.getElementById("overlay-eid"),
  eidTimeDisplay: document.getElementById("eid-time-display"),
  // لوحة الإمام السريعة
  quickModal: document.getElementById("quick-modal"),
  btnQuickImam: document.getElementById("btn-quick-imam"),
  btnCloseQuick: document.getElementById("btn-close-quick"),
  qBlackoutNow: document.getElementById("q-blackout-now"),
  qAdhkarNow: document.getElementById("q-adhkar-now"),
  qKhutbahNow: document.getElementById("q-khutbah-now"),
  qLessonsNow: document.getElementById("q-lessons-now"),
  qCharityNow: document.getElementById("q-charity-now"),
  qEidNow: document.getElementById("q-eid-now"),
  qJanazahNow: document.getElementById("q-janazah-now"),
  inpUrgentMsg: document.getElementById("inp-urgent-msg"),
  btnSendUrgent: document.getElementById("btn-send-urgent"),
  // الرزنامة الشهرية
  roznamaModal: document.getElementById("roznama-modal"),
  roznamaTitle: document.getElementById("roznama-title"),
  roznamaSubtitle: document.getElementById("roznama-subtitle"),
  roznamaTbody: document.getElementById("roznama-tbody"),
  btnRoznama: document.getElementById("btn-roznama"),
  btnCloseRoznama: document.getElementById("btn-close-roznama"),
  btnPrintRoznama: document.getElementById("btn-print-roznama"),
  // الإعدادات
  themeToast: document.getElementById("theme-toast"),
  themeGallery: document.getElementById("theme-gallery"),
  btnThemeCycle: document.getElementById("btn-theme-cycle"),
  settingsModal: document.getElementById("settings-modal"),
  btnSettings: document.getElementById("btn-settings"),
  btnFullscreen: document.getElementById("btn-fullscreen"),
  btnPreviewCycle: document.getElementById("btn-preview-cycle"),
  btnCloseSettings: document.getElementById("btn-close-settings"),
  btnCancelSettings: document.getElementById("btn-cancel-settings"),
  btnSaveSettings: document.getElementById("btn-save-settings"),
  btnResetDefaults: document.getElementById("btn-reset-defaults"),
  btnExportJson: document.getElementById("btn-export-json"),
  btnImportJson: document.getElementById("btn-import-json"),
  inpImportFile: document.getElementById("inp-import-file")
};

function loadSettings() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem("masjid_dz_tv_settings_v2") ||
      localStorage.getItem("masjid_dz_tv_settings_v1");
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_SETTINGS),
      ...parsed,
      iqamaConfig: { ...DEFAULT_SETTINGS.iqamaConfig, ...(parsed.iqamaConfig || {}) },
      prayerDurations: { ...DEFAULT_SETTINGS.prayerDurations, ...(parsed.prayerDurations || {}) },
      offsets: { ...DEFAULT_SETTINGS.offsets, ...(parsed.offsets || {}) }
    };
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

function saveSettings() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

function getSelectedWilaya() {
  const base = ALGERIA_WILAYAS.find((w) => w.code === settings.wilayaCode) || ALGERIA_WILAYAS[15];
  if (typeof settings.customLat === "number" && typeof settings.customLon === "number") {
    return {
      ...base,
      lat: settings.customLat,
      lng: settings.customLon,
      lon: settings.customLon,
      displayLabel: settings.communeName
        ? `بلدية ${settings.communeName} · ولاية ${base.name}`
        : `موقع GPS دقيق · ولاية ${base.name}`
    };
  }
  if (settings.communeName) {
    const list = ALGERIA_COMMUNES[base.code] || [];
    const found = list.find((c) => c.name === settings.communeName);
    if (found) {
      return {
        ...base,
        lat: found.lat,
        lng: found.lon,
        lon: found.lon,
        displayLabel: `بلدية ${found.name} · ولاية ${base.name}`
      };
    }
  }
  return { ...base, lon: base.lng, displayLabel: `ولاية ${base.name} · ${base.code}` };
}

function getPrayerLabel(key, dateObj) {
  if (key === "dhuhr" && settings.jumuahLabel && dateObj.getDay() === 5) {
    return "الجمعة";
  }
  return PRAYER_META.find((p) => p.key === key)?.label || key;
}

/**
 * حساب وقت الإقامة الدقيق سواء كان نسبياً (+دقيقة بعد الأذان) أو وقتاً ثابتاً (HH:MM)
 */
function computeIqamaDate(adhanDate, key) {
  const cfg = settings.iqamaConfig?.[key] || { mode: "relative", value: "15" };
  if (cfg.mode === "fixed" && /^\d{1,2}:\d{2}$/.test(String(cfg.value).trim())) {
    const [hh, mm] = String(cfg.value).trim().split(":").map(Number);
    const fixed = new Date(
      adhanDate.getFullYear(),
      adhanDate.getMonth(),
      adhanDate.getDate(),
      hh,
      mm,
      0,
      0
    );
    // إذا كان الوقت الثابت قبل الأذان نستخدم الأذان + 5 دقائق كحماية
    if (fixed.getTime() >= adhanDate.getTime()) {
      const diffMin = Math.max(1, Math.round((fixed.getTime() - adhanDate.getTime()) / 60000));
      return { iqama: fixed, iqamaMin: diffMin, isFixed: true };
    }
  }
  const mins = Math.max(1, parseInt(cfg.value, 10) || 15);
  return {
    iqama: new Date(adhanDate.getTime() + mins * 60000),
    iqamaMin: mins,
    isFixed: false
  };
}

function getPrayerCalcOptions(hijri) {
  const methodId = settings.calcMethod || "algeria";
  const opts = {
    method: methodId,
    asrFactor: Number(settings.asrFactor) || 1,
    isRamadan: Boolean(hijri?.isRamadan),
    offsets: settings.offsets
  };
  if (methodId === "custom") {
    opts.fajrAngle = Number(settings.customFajrAngle) || 18;
    opts.ishaAngle = Number(settings.customIshaAngle) || 17;
  }
  return opts;
}

function updateMethodDisplayLabel() {
  const el = document.getElementById("method-display-label");
  if (!el) return;
  const m = getCalculationMethod(settings.calcMethod || "algeria");
  const f = settings.calcMethod === "custom" ? (settings.customFajrAngle || 18) : m.fajr;
  const iLabel = m.ishaMin ? `${m.ishaMin}د` : `${settings.calcMethod === "custom" ? (settings.customIshaAngle || 17) : m.isha}°`;
  const shortName = m.id === "algeria" ? "المعيار الجزائري" : m.name.split("—")[0].trim();
  el.textContent = `${shortName} (${f}° / ${iLabel})`;
}

function recomputePrayerTimes(now) {
  const wilaya = getSelectedWilaya();
  const csvSig = annualCsvMap ? Object.keys(annualCsvMap).length : 0;
  const methodSig = `${settings.calcMethod || "algeria"}-${settings.asrFactor || 1}-${settings.customFajrAngle || 18}-${settings.customIshaAngle || 17}`;
  const dateKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${wilaya.code}-${Number(wilaya.lat).toFixed(3)}-${Number(wilaya.lng ?? wilaya.lon).toFixed(3)}-${methodSig}-${csvSig}-${JSON.stringify(settings.offsets)}`;
  if (dateKey === lastCalcDateKey && todayTimes && tomorrowTimes) return;

  const hijriToday = getHijriDate(now, Number(settings.hijriOffset) || 0);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const hijriTomorrow = getHijriDate(tomorrow, Number(settings.hijriOffset) || 0);
  const csvToday = lookupCSVDayTimes(now, annualCsvMap);
  const csvTomorrow = lookupCSVDayTimes(tomorrow, annualCsvMap);

  todayTimes = csvToday || calculateAlgerianPrayerTimes(now, wilaya, getPrayerCalcOptions(hijriToday));
  tomorrowTimes = csvTomorrow || calculateAlgerianPrayerTimes(tomorrow, wilaya, getPrayerCalcOptions(hijriTomorrow));
  els.csvActiveChip?.classList.toggle("hidden", !csvToday);
  updateMethodDisplayLabel();
  lastCalcDateKey = dateKey;
}

function updateSkyMood(now) {
  if (!todayTimes) return;
  let sky = "isha";
  if (now >= todayTimes.fajr && now < todayTimes.shuruq) sky = "fajr";
  else if (now >= todayTimes.shuruq && now < todayTimes.asr) sky = "day";
  else if (now >= todayTimes.asr && now < todayTimes.maghrib) sky = "asr";
  else if (now >= todayTimes.maghrib && now < todayTimes.isha) sky = "maghrib";
  document.documentElement.setAttribute("data-sky", sky);
}

function applyBackgroundScene() {
  const activeTheme = previewThemeId || settings.theme;
  const isPureWhite = activeTheme.startsWith("white-");

  // إذا اختار المستخدم صورة خاصة لمسجده
  if (settings.customPhotoDataUrl) {
    els.bgPhotoLayer.style.backgroundImage = `url("${settings.customPhotoDataUrl}")`;
    els.bgPhotoLayer.classList.add("has-photo");
    document.body.classList.add("has-photo-bg");
    els.bgSceneLayer.innerHTML = "";
    return;
  }

  // في القوالب ذات الخلفية البيضاء الكاملة، نعرض رخام المسجد الأبيض إذا اختار المستخدم ذلك، وإلا نُبقي الخلفية بيضاء نقية تماماً
  const sceneId = settings.scene || "nabawi-photo";
  const sceneObj = MOSQUE_SCENES.find((s) => s.id === sceneId) || MOSQUE_SCENES[0];

  if (isPureWhite && sceneId !== "white-marble-photo") {
    els.bgPhotoLayer.classList.remove("has-photo");
    els.bgPhotoLayer.style.backgroundImage = "";
    document.body.classList.remove("has-photo-bg");
    els.bgSceneLayer.innerHTML = "";
    return;
  }

  if (sceneObj.type === "photo" && sceneObj.src) {
    els.bgPhotoLayer.style.backgroundImage = `url("${sceneObj.src}")`;
    els.bgPhotoLayer.classList.add("has-photo");
    document.body.classList.add("has-photo-bg");
    els.bgSceneLayer.innerHTML = "";
  } else if (sceneObj.type === "svg") {
    els.bgPhotoLayer.classList.remove("has-photo");
    els.bgPhotoLayer.style.backgroundImage = "";
    document.body.classList.remove("has-photo-bg");
    els.bgSceneLayer.innerHTML = getMosqueSceneSVG(sceneObj.id);
  } else {
    els.bgPhotoLayer.classList.remove("has-photo");
    els.bgPhotoLayer.style.backgroundImage = "";
    document.body.classList.remove("has-photo-bg");
    els.bgSceneLayer.innerHTML = "";
  }
}

function applyThemeAndVisuals(now) {
  let activeTheme = previewThemeId || settings.theme;
  if (!previewThemeId && settings.autoTheme && todayTimes) {
    const isDaytime = now >= todayTimes.shuruq && now < todayTimes.maghrib;
    activeTheme = isDaytime ? "white-emerald" : "emerald";
  }
  document.documentElement.setAttribute("data-theme", activeTheme);
  document.body.classList.toggle("backrow-zoom", Boolean(settings.backrowZoom));
  document.body.classList.toggle("kiosk-mode", Boolean(settings.kioskMode));
  // فرض التشغيل الأفقي لشاشات التلفاز (16:9) دائماً
  if (settings.layout === "portrait") settings.layout = "sanctuary";
  els.tvStage.classList.remove("layout-portrait");
  els.tvStage.classList.toggle("layout-minbar", settings.layout === "minbar");
  els.tvStage.classList.toggle("layout-sanctuary", settings.layout !== "minbar");

  // التعتيم الليلي التلقائي بين العشاء والفجر لتوفير الطاقة وحماية عيون المصلين
  if (els.nightDimLayer && todayTimes) {
    const isNightWindow = now >= todayTimes.isha || now < todayTimes.fajr;
    const dimPct = isNightWindow ? Number(settings.nightDimPercent) || 0 : 0;
    els.nightDimLayer.style.opacity = String(dimPct / 100);
  }

  updateSkyMood(now);
  applyBackgroundScene();

  const wilaya = getSelectedWilaya();
  els.mosqueName.textContent = settings.mosqueName;
  els.wilayaDisplay.textContent = wilaya.displayLabel || `ولاية ${wilaya.name} · ${formatDigits(wilaya.code, settings.digitStyle)}`;

  const isFriday = now.getDay() === 5;
  els.jumuahIndicator.classList.toggle("hidden", !isFriday);
}

async function refreshWeather() {
  if (!settings.showWeather) {
    els.weatherBadge.classList.add("hidden");
    return;
  }
  const wilaya = getSelectedWilaya();
  const weather = await getWilayaWeather(wilaya);
  if (!weather) {
    els.weatherBadge.classList.add("hidden");
    return;
  }
  els.weatherIcon.innerHTML = weather.iconSvg || "";
  els.weatherTemp.textContent = formatDigits(`${weather.temp}°`, settings.digitStyle);
  els.weatherBadge.title = `الطقس في ${wilaya.name}: ${weather.label} (${weather.temp}°م)`;
  els.weatherBadge.classList.remove("hidden");
}

const SEC_ICONS = {
  shuruq: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v4M4.93 10.93l1.41 1.41M2 18h2M20 18h2M19.07 10.93l-1.41 1.41M22 22H2M8 6l4-4 4 4M16 18a4 4 0 0 0-8 0"/></svg>`,
  duha: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2"/></svg>`,
  qiyam: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  imsak: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4M21 5h-4"/></svg>`
};

function updateSecondaryTimePill(hijri) {
  if (!todayTimes) return;
  const items = [
    { svg: SEC_ICONS.shuruq, label: "الشروق", time: todayTimes.shuruq },
    { svg: SEC_ICONS.duha, label: "الضحى", time: todayTimes.duha },
    { svg: SEC_ICONS.qiyam, label: "ثلث الليل", time: todayTimes.lastThird }
  ];
  const isRamadan = settings.ramadanMode === "on" || (settings.ramadanMode === "auto" && hijri.isRamadan);
  if (isRamadan) {
    items.unshift({ svg: SEC_ICONS.imsak, label: "الإمساك", time: todayTimes.imsak });
  }
  const item = items[secondaryIdx % items.length];
  els.secondaryIcon.innerHTML = item.svg;
  els.secondaryLabel.textContent = item.label;
  els.secondaryValue.textContent = formatTimeHHMM(item.time, settings.use24h, settings.digitStyle);
}

function buildPrayerCardsSkeleton() {
  els.prayersGrid.innerHTML = PRAYER_META.map(
    (p) => `
      <article class="prayer-card" data-prayer="${p.key}">
        <div class="mihrab-crown" aria-hidden="true">
          <svg viewBox="0 0 200 26" preserveAspectRatio="none">
            <path d="M0 26 Q55 24 100 4 Q145 24 200 26" fill="none" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <div class="prayer-card-top">
          <span class="prayer-icon" aria-hidden="true">${p.svg}</span>
          <span class="prayer-status-badge" data-role="status">—</span>
        </div>
        <h2 class="prayer-name" data-role="name">${p.label}</h2>
        <div class="prayer-sub-label hidden" data-role="subname"></div>
        <div class="prayer-adhan tabular-nums" data-role="adhan">--:--</div>
        <div class="prayer-iqama-pill">
          <span class="iqama-lbl">الإقامة</span>
          <strong class="tabular-nums" data-role="iqama">--:--</strong>
        </div>
        <div class="card-progress-bar">
          <div class="card-progress-fill" data-role="progress"></div>
        </div>
      </article>
    `
  ).join("");
}

function playGentleChime(type = "adhan") {
  if (!settings.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const notes = type === "iqama-warn" ? [587.33, 587.33] : [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.28;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.0);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.05);
    });
  } catch {}
}

function updateDisplay() {
  const now = new Date();
  recomputePrayerTimes(now);
  applyThemeAndVisuals(now);

  // 1. الساعة العملاقة
  let h = now.getHours();
  let period = "";
  if (!settings.use24h) {
    period = h >= 12 ? "مساءً" : "صباحاً";
    h = h % 12 || 12;
  }
  els.clockHours.textContent = formatDigits(String(h).padStart(2, "0"), settings.digitStyle);
  els.clockMinutes.textContent = formatDigits(String(now.getMinutes()).padStart(2, "0"), settings.digitStyle);
  els.clockSeconds.textContent = formatDigits(String(now.getSeconds()).padStart(2, "0"), settings.digitStyle);
  els.clockPeriod.textContent = period;
  if (els.astrolabeSecArc) {
    const secRatio = now.getSeconds() / 60;
    els.astrolabeSecArc.style.strokeDashoffset = String(365 * (1 - secRatio));
  }

  // 2. التاريخ الهجري والميلادي ووضع رمضان والمناسبة الإسلامية القادمة
  const hijri = getHijriDate(now, Number(settings.hijriOffset) || 0);
  const greg = getAlgerianGregorianDate(now);
  if (els.dayNameHero) els.dayNameHero.textContent = greg.dayName;
  els.hijriDate.textContent = formatDigits(hijri.formatted, settings.digitStyle);
  els.gregorianDate.textContent = formatDigits(`${greg.shortFormatted} م`, settings.digitStyle);
  if (els.occasionPill) {
    const occ = getUpcomingIslamicOccasion(hijri);
    if (occ && occ.daysLeft <= 90) {
      els.occasionPill.textContent =
        occ.daysLeft === 0
          ? `✨ اليوم: ${occ.name}`
          : `متبقي ${formatDigits(occ.daysLeft, settings.digitStyle)} يوماً لـ ${occ.name}`;
      els.occasionPill.classList.remove("hidden");
    } else {
      els.occasionPill.classList.add("hidden");
    }
  }
  updateSecondaryTimePill(hijri);

  const showRamadan =
    settings.ramadanMode === "on" || (settings.ramadanMode === "auto" && hijri.isRamadan);
  els.ramadanRibbon.classList.toggle("hidden", !showRamadan);
  if (showRamadan) {
    els.ramadanImsak.textContent = formatTimeHHMM(todayTimes.imsak, settings.use24h, settings.digitStyle);
    els.ramadanIftar.textContent = formatTimeHHMM(todayTimes.maghrib, settings.use24h, settings.digitStyle);
    const tarEl = document.getElementById("ramadan-tarawih");
    if (tarEl) tarEl.textContent = formatDigits(settings.ramadanTarawih || "20:45", settings.digitStyle);
  }

  // شريط يوم الجمعة الذكي (يظهر قبل الخطبة بـ 45 دقيقة)
  const jRibbon = document.getElementById("jumuah-ribbon");
  if (jRibbon) {
    const isFri = now.getDay() === 5;
    const jFirst = settings.jumuahFirstAdhan || "12:30";
    const jSec = settings.jumuahSecondAdhan || "13:00";
    const [jh, jm] = jSec.split(":").map(Number);
    const jSecMin = (jh || 13) * 60 + (jm || 0);
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const showJumuahRibbon = isFri && nowMin >= jSecMin - 45 && nowMin <= jSecMin + 5;
    if (showJumuahRibbon && !showRamadan) {
      const fDisp = document.getElementById("jumuah-first-disp");
      const sDisp = document.getElementById("jumuah-second-disp");
      if (fDisp) fDisp.textContent = formatDigits(jFirst, settings.digitStyle);
      if (sDisp) sDisp.textContent = formatDigits(jSec, settings.digitStyle);
      jRibbon.classList.remove("hidden");
    } else {
      jRibbon.classList.add("hidden");
    }
  }

  // 3. الصلوات الخمس والصلاة القادمة
  const fivePrayers = PRAYER_META.map((p) => {
    const adhan = todayTimes[p.key];
    const { iqama, iqamaMin, isFixed } = computeIqamaDate(adhan, p.key);
    const prayerDurMin = Number(settings.prayerDurations?.[p.key]) || 12;
    return { ...p, adhan, iqama, iqamaMin, isFixed, prayerDurMin };
  });

  let nextIdx = fivePrayers.findIndex((p) => now < p.adhan);
  let nextPrayerObj = null;
  let prevReferenceTime = null;

  if (nextIdx !== -1) {
    nextPrayerObj = fivePrayers[nextIdx];
    prevReferenceTime =
      nextIdx === 0
        ? new Date(todayTimes.fajr.getTime() - 6 * 3600000)
        : fivePrayers[nextIdx - 1].adhan;
  } else {
    const tFajr = tomorrowTimes.fajr;
    const { iqama, iqamaMin, isFixed } = computeIqamaDate(tFajr, "fajr");
    nextPrayerObj = {
      key: "fajr",
      label: "الفجر",
      adhan: tFajr,
      iqama,
      iqamaMin,
      isFixed,
      isTomorrow: true
    };
    prevReferenceTime = fivePrayers[4].adhan;
  }

  const totalSpanMs = Math.max(1, nextPrayerObj.adhan.getTime() - prevReferenceTime.getTime());
  const elapsedMs = Math.max(0, Math.min(totalSpanMs, now.getTime() - prevReferenceTime.getTime()));
  const progressRatio = elapsedMs / totalSpanMs;
  const remainingSec = Math.max(0, Math.ceil((nextPrayerObj.adhan.getTime() - now.getTime()) / 1000));

  const nextLabel = getPrayerLabel(nextPrayerObj.key, nextPrayerObj.adhan);
  els.countdownCaption.textContent = nextPrayerObj.isTomorrow ? "الصلاة القادمة (غداً)" : "الصلاة القادمة";
  els.nextPrayerName.textContent = nextLabel;
  els.countdownTimer.textContent = formatDurationHMS(remainingSec, settings.digitStyle);
  els.nextIqamaHint.textContent = nextPrayerObj.isFixed
    ? `الإقامة في وقت ثابت (${formatTimeHHMM(nextPrayerObj.iqama, settings.use24h, settings.digitStyle)})`
    : `الإقامة بعد ${formatDigits(nextPrayerObj.iqamaMin, settings.digitStyle)} دقيقة من الأذان (${formatTimeHHMM(nextPrayerObj.iqama, settings.use24h, settings.digitStyle)})`;

  if (els.linearProgressFill) {
    els.linearProgressFill.style.width = `${Math.round(progressRatio * 100)}%`;
  }
  els.ringPercent.textContent = formatDigits(`${Math.round(progressRatio * 100)}%`, settings.digitStyle);

  // 4. قوس الشمس والقمر الفلكي الحي (منحنى Bézier متدرّج فوق الصلوات الخمس)
  const passedCount = nextIdx === -1 ? 5 : nextIdx;
  const arcT = nextIdx === -1 ? 1 : Math.min(1, Math.max(0.02, (passedCount + progressRatio * 0.85) / 5));
  if (els.celestialActivePath) {
    els.celestialActivePath.style.strokeDashoffset = String(1160 * (1 - arcT));
  }
  if (els.celestialOrb) {
    // في RTL تبدأ الصلاة الأولى (الفجر) يميناً x=1160 وتنتهي (العشاء) يساراً x=40
    const p0x = 1160, p0y = 46;
    const p1x = 600, p1y = -18;
    const p2x = 40, p2y = 46;
    const u = 1 - arcT;
    const ox = u * u * p0x + 2 * u * arcT * p1x + arcT * arcT * p2x;
    const oy = u * u * p0y + 2 * u * arcT * p1y + arcT * arcT * p2y;
    els.celestialOrb.setAttribute("transform", `translate(${ox.toFixed(1)}, ${oy.toFixed(1)})`);
  }

  els.arcNodes.querySelectorAll(".arc-node").forEach((node, idx) => {
    node.classList.toggle("is-past", nextIdx === -1 || idx < nextIdx);
    node.classList.toggle("is-next", idx === nextIdx || (nextIdx === -1 && idx === 0));
  });

  // 5. الأعمدة الخمسة
  fivePrayers.forEach((p, idx) => {
    const card = els.prayersGrid.querySelector(`[data-prayer="${p.key}"]`);
    if (!card) return;

    const isPast = nextIdx === -1 ? false : idx < nextIdx;
    const isNext = nextIdx === -1 ? idx === 0 : idx === nextIdx;

    const displayAdhan = nextIdx === -1 && idx === 0 ? tomorrowTimes.fajr : p.adhan;
    const displayIqama =
      nextIdx === -1 && idx === 0 ? computeIqamaDate(tomorrowTimes.fajr, "fajr").iqama : p.iqama;

    card.classList.toggle("is-past", isPast || (nextIdx === -1 && idx > 0));
    card.classList.toggle("is-next", isNext);

    card.querySelector('[data-role="name"]').textContent = getPrayerLabel(p.key, displayAdhan);
    const subEl = card.querySelector('[data-role="subname"]');
    if (subEl) {
      const langPack = SECONDARY_PRAYER_LABELS[settings.subLang];
      if (langPack) {
        const subKey = p.key === "dhuhr" && settings.jumuahLabel && displayAdhan.getDay() === 5 ? "jumuah" : p.key;
        subEl.textContent = langPack[subKey] || "";
        subEl.classList.remove("hidden");
      } else {
        subEl.classList.add("hidden");
      }
    }
    card.querySelector('[data-role="adhan"]').textContent = formatTimeHHMM(displayAdhan, settings.use24h, settings.digitStyle);
    card.querySelector('[data-role="iqama"]').textContent = formatTimeHHMM(displayIqama, settings.use24h, settings.digitStyle);

    const statusBadge = card.querySelector('[data-role="status"]');
    if (isNext) {
      statusBadge.textContent = nextIdx === -1 && idx === 0 ? "القادمة غداً" : "القادمة";
    } else if (isPast || (nextIdx === -1 && idx > 0)) {
      statusBadge.textContent = "تمّت";
    } else {
      statusBadge.textContent = "لاحقاً";
    }

    card.querySelector('[data-role="progress"]').style.width = isNext
      ? `${Math.round(progressRatio * 100)}%`
      : isPast
      ? "100%"
      : "0%";
  });

  // 6. أوضاع المسجد التلقائية
  updateMosqueOverlays(now, fivePrayers);
}

function hideAllOverlays(includeHisn = true) {
  els.overlayAdhan.classList.add("hidden");
  els.overlayIqama.classList.add("hidden");
  els.overlayPrayer.classList.add("hidden");
  els.overlayKhutbah.classList.add("hidden");
  els.overlayAdhkar.classList.add("hidden");
  els.overlayUrgent.classList.add("hidden");
  els.overlayLessons?.classList.add("hidden");
  els.overlayCharity?.classList.add("hidden");
  els.overlayEid?.classList.add("hidden");
  if (includeHisn) {
    const hisnEl = document.getElementById("overlay-hisn");
    if (hisnEl) hisnEl.classList.add("hidden");
    hisnActiveUntil = 0;
  }
}

let hisnItemCursor = 0;
let hisnLastShownMs = Date.now();
let hisnActiveUntil = 0;
let hisnActiveDurationMs = 20000;

function isAnyModalOrOverlayOpen() {
  const modalIds = ["settings-modal", "quick-modal", "roznama-modal", "pin-modal"];
  for (const id of modalIds) {
    const el = document.getElementById(id);
    if (el && !el.classList.contains("hidden")) return true;
  }
  const overlays = document.querySelectorAll(".mosque-overlay");
  for (const ov of overlays) {
    if (!ov.classList.contains("hidden")) return true;
  }
  return false;
}

function showHisnBanner() {
  const overlay = document.getElementById("overlay-hisn");
  if (!overlay) return;

  const now = new Date();
  const wilaya = ALGERIA_WILAYAS.find((w) => w.code === settings.wilayaCode) || ALGERIA_WILAYAS[15];
  const hijri = getHijriDate(now, Number(settings.hijriOffset) || 0);
  const times = calculateAlgerianPrayerTimes(now, wilaya.lat, wilaya.lon);
  const pool = getContextualHisnPool(now, hijri, times);
  const item = pool[hisnItemCursor % pool.length];
  hisnItemCursor += 1;

  document.getElementById("hisn-kind-badge").textContent = item.kind;
  document.getElementById("hisn-occasion-badge").textContent = item.occasion;
  document.getElementById("hisn-text").textContent = item.text;
  document.getElementById("hisn-source").textContent = item.source;

  const clockEl = document.getElementById("hisn-mini-clock");
  if (clockEl) clockEl.textContent = formatTimeHHMM(now, settings.use24h, settings.digitStyle);
  const nextEl = document.getElementById("hisn-mini-next");
  const nextTitle = document.getElementById("next-prayer-name")?.textContent || "—";
  const nextTimer = document.getElementById("countdown-timer")?.textContent || "";
  if (nextEl) nextEl.textContent = `الصلاة القادمة: ${nextTitle} ${nextTimer ? "· " + nextTimer : ""}`;

  const durSec = Math.max(10, Number(settings.hisnDurationSec) || 20);
  hisnActiveDurationMs = durSec * 1000;
  hisnActiveUntil = Date.now() + hisnActiveDurationMs;
  hisnLastShownMs = Date.now();

  const fill = document.getElementById("hisn-progress-fill");
  if (fill) fill.style.width = "100%";

  overlay.classList.remove("hidden");
}

function tickHisnBanner() {
  const overlay = document.getElementById("overlay-hisn");
  if (!overlay) return;
  const nowMs = Date.now();

  // إذا كانت لافتة حصن المسلم معروضة حالياً: حدّث شريط التقدّم والساعة وأغلقها عند انتهاء المدة
  if (!overlay.classList.contains("hidden")) {
    const remaining = hisnActiveUntil - nowMs;
    const fill = document.getElementById("hisn-progress-fill");
    if (fill) {
      const pct = Math.max(0, Math.min(100, (remaining / hisnActiveDurationMs) * 100));
      fill.style.width = `${pct.toFixed(1)}%`;
    }
    const clockEl = document.getElementById("hisn-mini-clock");
    if (clockEl) clockEl.textContent = formatTimeHHMM(new Date(), settings.use24h, settings.digitStyle);
    if (remaining <= 0) {
      overlay.classList.add("hidden");
      hisnActiveUntil = 0;
      hisnLastShownMs = nowMs;
    }
    return;
  }

  // الجدولة الدورية الذكية بين الصلوات فقط
  if (settings.hisnEnabled === false) return;
  if (previewMode !== null) return;
  if (isAnyModalOrOverlayOpen()) return;

  // لا تظهر خلال الدقائق الثلاث الأخيرة قبل أي أذان
  const cdText = document.getElementById("countdown-timer")?.textContent || "";
  if (cdText.startsWith("00:00:") || cdText.startsWith("00:01:") || cdText.startsWith("00:02:")) {
    return;
  }

  const intervalMs = Math.max(1, Number(settings.hisnIntervalMin) || 5) * 60 * 1000;
  if (nowMs - hisnLastShownMs >= intervalMs) {
    showHisnBanner();
  }
}

function getAdhkarListForPrayer(prayerKey = "fajr") {
  return POST_PRAYER_ADHKAR.filter(
    (item) => item.prayers === "all" || (Array.isArray(item.prayers) && item.prayers.includes(prayerKey))
  );
}

function updateMosqueOverlays(now, fivePrayers) {
  if (previewMode) {
    const totalPreviewIqama = 5 * 60 + previewExtraIqamaSec;
    const remPreviewIqama = Math.max(0, totalPreviewIqama - Math.floor((Date.now() - previewStartMs) / 1000));
    if (previewMode === "iqama" && remPreviewIqama === 0) {
      previewMode = "prayer";
      previewStartMs = Date.now();
    }
    renderOverlayMode(previewMode, now, {
      prayerKey: "fajr",
      prayerName: "العشاء",
      iqamaTotalSec: totalPreviewIqama,
      iqamaRemSec: remPreviewIqama,
      prayerRemMin: 12
    });
    return;
  }

  for (const p of fivePrayers) {
    const adhanMs = p.adhan.getTime();
    const iqamaMs = p.iqama.getTime() + liveExtraIqamaSec * 1000;
    const prayerEndMs = iqamaMs + p.prayerDurMin * 60000;
    const adhkarEndMs = prayerEndMs + (Number(settings.adhkarDurationMin) || 7) * 60000;
    const nowMs = now.getTime();
    const pName = getPrayerLabel(p.key, p.adhan);

    // 1. الأذان (أول 60 ثانية) مع دعم الأذان MP3 الحقيقي وكتم الجمعة/الفجر
    if (nowMs >= adhanMs && nowMs < adhanMs + 60000) {
      liveExtraIqamaSec = 0;
      const eventKey = `adhan-${p.key}-${now.toDateString()}`;
      if (lastTriggeredEventKey !== eventKey) {
        lastTriggeredEventKey = eventKey;
        const muteNow =
          (settings.muteFridayAdhan && now.getDay() === 5) ||
          (settings.muteFajrAdhan && p.key === "fajr");
        if (!muteNow && settings.soundEnabled) {
          const isFajr = p.key === "fajr";
          const preset = settings.adhanPreset || "chime";
          if (preset === "custom") {
            playCustomAdhanAudio(0.9).then((played) => {
              if (!played) playGentleChime("adhan");
            });
          } else if (preset === "chime") {
            playGentleChime("adhan");
          } else {
            playPresetAdhan(preset, isFajr, settings.fajrSpecialAdhan !== false).then((played) => {
              if (!played) playGentleChime("adhan");
            });
          }
        }
      }
      renderOverlayMode("adhan", now, { prayerName: pName });
      return;
    }

    // 2. العد التنازلي للإقامة
    if (nowMs >= adhanMs + 60000 && nowMs < iqamaMs) {
      const remSec = Math.ceil((iqamaMs - nowMs) / 1000);
      if (remSec === 30 || remSec === 5) {
        const warnKey = `iqama-warn-${remSec}-${p.key}-${now.toDateString()}`;
        if (lastTriggeredEventKey !== warnKey) {
          lastTriggeredEventKey = warnKey;
          playGentleChime("iqama-warn");
        }
      }
      renderOverlayMode("iqama", now, {
        prayerKey: p.key,
        prayerName: pName,
        iqamaTotalSec: p.iqamaMin * 60 + liveExtraIqamaSec,
        iqamaRemSec: remSec
      });
      return;
    }

    // 3. إطفاء الشاشة أثناء الصلاة (سواد تام OLED أو خاشعة خافتة)
    if (settings.blackoutStyle !== "off" && nowMs >= iqamaMs && nowMs < prayerEndMs) {
      const eventKey = `iqama-done-${p.key}-${now.toDateString()}`;
      if (lastTriggeredEventKey !== eventKey) {
        lastTriggeredEventKey = eventKey;
        playGentleChime("adhan");
      }
      renderOverlayMode("prayer", now, {
        prayerName: pName,
        prayerRemMin: Math.max(1, Math.ceil((prayerEndMs - nowMs) / 60000))
      });
      return;
    }

    // 4. أذكار بعد الصلاة المفروضة
    if (settings.adhkarMode && nowMs >= prayerEndMs && nowMs < adhkarEndMs) {
      const eventKey = `adhkar-${p.key}-${now.toDateString()}`;
      if (lastTriggeredEventKey !== eventKey) {
        lastTriggeredEventKey = eventKey;
        adhkarStartMs = Date.now();
      }
      renderOverlayMode("adhkar", now, { prayerKey: p.key, prayerName: pName });
      return;
    }
  }

  hideAllOverlays(false);
}

function renderOverlayMode(mode, now, data) {
  hideAllOverlays();

  if (mode === "adhan") {
    els.overlayAdhan.classList.remove("hidden");
    els.adhanPrayerName.textContent = data.prayerName;
    els.adhanClock.textContent = formatTimeHHMM(now, settings.use24h, settings.digitStyle);
  } else if (mode === "iqama") {
    els.overlayIqama.classList.remove("hidden");
    const isUrgent = data.iqamaRemSec <= 60;
    els.overlayIqama.classList.toggle("is-urgent", isUrgent);
    els.iqamaTopBadge.textContent = isUrgent ? "استووا واعتدلوا — أُقيمت الصلاة تقريباً" : "استعدّوا لإقامة الصلاة";
    els.iqamaPrayerName.textContent = data.prayerName;
    els.iqamaCountdownBig.textContent = formatDurationMS(data.iqamaRemSec, settings.digitStyle);

    const duaIdx = Math.floor(now.getSeconds() / 12) % BETWEEN_ADHAN_IQAMA_DUAS.length;
    els.iqamaDuaBanner.textContent = BETWEEN_ADHAN_IQAMA_DUAS[duaIdx];

    const circ = 2 * Math.PI * 98;
    const ratio = data.iqamaTotalSec > 0 ? data.iqamaRemSec / data.iqamaTotalSec : 0;
    els.iqamaRingFill.style.strokeDashoffset = String(circ * (1 - ratio));
  } else if (mode === "prayer") {
    els.overlayPrayer.classList.remove("hidden");
    const isTrueBlack = settings.blackoutStyle === "true-black";
    els.overlayPrayer.classList.toggle("is-true-black", isTrueBlack);
    els.silentClock.textContent = formatTimeHHMM(now, settings.use24h, settings.digitStyle);
    els.silentRemaining.textContent = settings.adhkarMode
      ? `تُفتح الشاشة تلقائياً لعرض أذكار بعد الصلاة (متبقي ~${formatDigits(data.prayerRemMin || 10, settings.digitStyle)} د)`
      : "الشاشة مطفأة حفاظاً على خشوع المصلين";
  } else if (mode === "khutbah") {
    els.overlayKhutbah.classList.remove("hidden");
    els.khutbahClock.textContent = formatTimeHHMM(now, settings.use24h, settings.digitStyle);
  } else if (mode === "adhkar") {
    els.overlayAdhkar.classList.remove("hidden");
    const list = getAdhkarListForPrayer(data.prayerKey || "fajr");
    const speedSec = Number(settings.adhkarSpeedSec) || 18;
    const elapsedSec = Math.floor((Date.now() - adhkarStartMs) / 1000);
    const idx = Math.floor(elapsedSec / speedSec) % list.length;
    const stepElapsed = elapsedSec % speedSec;
    const item = list[idx];

    els.dhikrTitle.textContent = `أذكار بعد الصلاة — ${item.title}`;
    els.dhikrStepCounter.textContent = formatDigits(`${idx + 1} / ${list.length}`, settings.digitStyle);
    els.dhikrMain.textContent = item.text;
    els.dhikrSub.textContent = item.sub;
    els.dhikrCount.textContent = item.count;
    els.dhikrProgressFill.style.width = `${Math.min(100, ((stepElapsed + 1) / speedSec) * 100)}%`;

    els.dhikrDots.innerHTML = list
      .map((_, i) => `<span class="dhikr-dot ${i === idx ? "active" : ""}"></span>`)
      .join("");
  } else if (mode === "urgent") {
    els.overlayUrgent.classList.remove("hidden");
    els.urgentBadge.textContent = urgentPayload.badge;
    els.urgentTitle.textContent = urgentPayload.title;
    els.urgentBody.textContent = urgentPayload.body;
  } else if (mode === "lessons") {
    els.overlayLessons.classList.remove("hidden");
    const todayName = getAlgerianGregorianDate(now).dayName;
    els.lessonsBoardMosque.textContent = `${settings.mosqueName} — البرنامج الأسبوعي للدروس والحلقات`;
    const list = settings.lessons?.length ? settings.lessons : DEFAULT_MOSQUE_LESSONS;
    els.lessonsBoardGrid.innerHTML = list
      .map(
        (l) => `
        <div class="lesson-item ${l.day === todayName ? "is-today" : ""}">
          <div class="lesson-meta">
            <span>${l.day === todayName ? `⭐ اليوم (${l.day})` : l.day}</span>
            <span>${l.time}</span>
          </div>
          <div class="lesson-title">${l.title}</div>
          <div class="lesson-teacher">${l.teacher}</div>
        </div>
      `
      )
      .join("");
  } else if (mode === "charity") {
    els.overlayCharity.classList.remove("hidden");
    els.charityTitleDisplay.textContent = `${settings.mosqueName} — ${settings.charityTitle || DEFAULT_SETTINGS.charityTitle}`;
    els.charityCcpDisplay.textContent = formatDigits(settings.charityCcp || DEFAULT_SETTINGS.charityCcp, settings.digitStyle);
    els.charityRipDisplay.textContent = formatDigits(settings.charityRip || DEFAULT_SETTINGS.charityRip, settings.digitStyle);
  } else if (mode === "eid") {
    els.overlayEid.classList.remove("hidden");
    els.eidTimeDisplay.textContent = formatDigits(settings.eidTime || "07:00", settings.digitStyle);
  }
}

function rotateTicker() {
  const now = new Date();
  const hijri = getHijriDate(now, Number(settings.hijriOffset) || 0);
  const todayName = getAlgerianGregorianDate(now).dayName;

  const items = (settings.announcements?.length ? settings.announcements : DEFAULT_ANNOUNCEMENTS).map((t) => ({
    badge: "تنبيه المسجد",
    text: t
  }));

  // إضافة درس اليوم تلقائياً إن وُجد في برنامج المسجد
  const todayLesson = (settings.lessons || DEFAULT_MOSQUE_LESSONS).find((l) => l.day === todayName);
  if (todayLesson) {
    items.unshift({
      badge: "درس اليوم",
      text: `${todayLesson.title} — ${todayLesson.time} (${todayLesson.teacher})`
    });
  }

  // إضافة تذكير صيام النوافل (الإثنين / الخميس / الأيام البيض) تلقائياً
  const fastingMsg = getSunnahFastingReminder(now, hijri);
  if (fastingMsg) {
    items.push({ badge: "سُنّة الصيام", text: fastingMsg });
  }

  // إضافة أذكار الصباح (بعد الفجر إلى ما بعد الشروق) أو أذكار المساء (بعد العصر إلى المغرب)
  if (todayTimes && now >= todayTimes.fajr && now <= new Date(todayTimes.shuruq.getTime() + 90 * 60000)) {
    MORNING_ADHKAR.forEach((m) => items.push({ badge: "أذكار الصباح", text: m }));
  } else if (todayTimes && now >= todayTimes.asr && now < todayTimes.maghrib) {
    EVENING_ADHKAR.forEach((e) => items.push({ badge: "أذكار المساء", text: e }));
  }

  const combined = settings.includeSpiritual
    ? items.flatMap((item, i) =>
        SPIRITUAL_REMINDERS[i % SPIRITUAL_REMINDERS.length]
          ? [item, { badge: "آية وحديث", text: SPIRITUAL_REMINDERS[i % SPIRITUAL_REMINDERS.length] }]
          : [item]
      )
    : items;

  const current = combined[tickerIdx % combined.length];
  els.announcementText.style.opacity = "0";
  setTimeout(() => {
    els.announcementBadge.textContent = current.badge;
    els.announcementText.textContent = current.text;
    els.announcementText.style.opacity = "1";
    tickerIdx = (tickerIdx + 1) % combined.length;
  }, 320);
}

// ==========================================================================
// الرزنامة الشهرية الرسمية القابلة للطباعة
// ==========================================================================
function openRoznama() {
  const now = new Date();
  const wilaya = getSelectedWilaya();
  const greg = getAlgerianGregorianDate(now);
  const rows = generateMonthlyRoznama(now.getFullYear(), now.getMonth(), wilaya, {
    offsets: settings.offsets,
    hijriOffset: Number(settings.hijriOffset) || 0
  });

  const qiblaDeg = calculateQiblaBearing(wilaya.lat, wilaya.lng);
  els.roznamaTitle.textContent = `رزنامة شهر ${greg.monthName} ${formatDigits(now.getFullYear(), settings.digitStyle)} — ${settings.mosqueName} (ولاية ${wilaya.name})`;
  els.roznamaSubtitle.textContent = `المعيار الرسمي لوزارة الشؤون الدينية والأوقاف (18° / 17°) · الولاية رقم ${wilaya.code} · 🧭 اتجاه القبلة: ${formatDigits(qiblaDeg, settings.digitStyle)}° شرقاً`;

  els.roznamaTbody.innerHTML = rows
    .map((r) => {
      const isToday = r.dayNumber === now.getDate();
      const cls = [isToday ? "is-today" : "", r.isFriday ? "is-friday" : ""].filter(Boolean).join(" ");
      return `
        <tr class="${cls}">
          <td>${r.dayName}</td>
          <td class="tabular-nums">${formatDigits(`${r.dayNumber} ${greg.monthName}`, settings.digitStyle)}</td>
          <td class="tabular-nums">${formatDigits(r.hijri.shortFormatted, settings.digitStyle)}</td>
          <td class="tabular-nums">${formatTimeHHMM(r.times.fajr, settings.use24h, settings.digitStyle)}</td>
          <td class="tabular-nums">${formatTimeHHMM(r.times.shuruq, settings.use24h, settings.digitStyle)}</td>
          <td class="tabular-nums">${formatTimeHHMM(r.times.dhuhr, settings.use24h, settings.digitStyle)}</td>
          <td class="tabular-nums">${formatTimeHHMM(r.times.asr, settings.use24h, settings.digitStyle)}</td>
          <td class="tabular-nums">${formatTimeHHMM(r.times.maghrib, settings.use24h, settings.digitStyle)}</td>
          <td class="tabular-nums">${formatTimeHHMM(r.times.isha, settings.use24h, settings.digitStyle)}</td>
        </tr>
      `;
    })
    .join("");

  els.roznamaModal.classList.remove("hidden");
}

function closeRoznama() {
  els.roznamaModal.classList.add("hidden");
}

// ==========================================================================
// لوحة الإعدادات ولوحة التحكم السريعة للإمام
// ==========================================================================
function populateWilayaDropdown() {
  const select = document.getElementById("inp-wilaya");
  select.innerHTML = ALGERIA_WILAYAS.map(
    (w) => `<option value="${w.code}">${w.code} — ${w.name}</option>`
  ).join("");
}

function renderThemeGallery(selectedId) {
  if (!els.themeGallery) return;
  els.themeGallery.innerHTML = THEME_CATALOG.map(
    (t) => `
      <button type="button" class="theme-swatch-card ${t.id === selectedId ? "selected" : ""}" data-theme-pick="${t.id}">
        <div class="swatch-preview" style="background:${t.bg}">
          <span class="swatch-dot" style="background:${t.accent}"></span>
          <span class="swatch-dot" style="background:${t.sec}"></span>
        </div>
        <span class="swatch-name">${t.name}</span>
        <span class="swatch-tag">${t.tag}</span>
      </button>
    `
  ).join("");

  els.themeGallery.querySelectorAll("[data-theme-pick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const picked = btn.dataset.themePick;
      previewThemeId = picked;
      document.getElementById("inp-theme").value = picked;
      document.getElementById("inp-auto-theme").value = "false";
      document.documentElement.setAttribute("data-theme", picked); // معاينة حية ثابتة حتى الحفظ أو الإلغاء
      renderThemeGallery(picked);
    });
  });
}

let toastTimer = null;
function showThemeToast(themeObj) {
  if (!els.themeToast) return;
  els.themeToast.textContent = `🎨 القالب: ${themeObj.name} — ${themeObj.tag}`;
  els.themeToast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.themeToast.classList.remove("show");
  }, 2400);
}

function cycleThemeLive() {
  const idx = THEME_CATALOG.findIndex((t) => t.id === settings.theme);
  const next = THEME_CATALOG[(idx + 1) % THEME_CATALOG.length];
  settings.theme = next.id;
  settings.autoTheme = false;
  saveSettings();
  updateDisplay();
  showThemeToast(next);
}

// اختصار W للتنقل المباشر بين القوالب ذات الخلفية البيضاء الكاملة وتغيير ألوان الخطوط
function cycleWhiteThemesLive() {
  const whiteThemes = THEME_CATALOG.filter((t) => t.id.startsWith("white-"));
  const idx = whiteThemes.findIndex((t) => t.id === settings.theme);
  const next = whiteThemes[(idx + 1) % whiteThemes.length];
  settings.theme = next.id;
  settings.autoTheme = false;
  saveSettings();
  updateDisplay();
  showThemeToast(next);
}

function toggleLayoutLive() {
  settings.layout = settings.layout === "minbar" ? "sanctuary" : "minbar";
  saveSettings();
  updateDisplay();
  const names = {
    sanctuary: "📐 التاج المركزي المتناظر (شاشة تلفاز أفقية 16:9)",
    minbar: "📐 تخطيط المنبر الجانبي (شاشة تلفاز أفقية 16:9)"
  };
  if (els.themeToast) {
    els.themeToast.textContent = names[settings.layout];
    els.themeToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.themeToast.classList.remove("show"), 2400);
  }
}

// ==========================================================================
// حماية الرقم السري (PIN) + رمز QR للمصلين + مزامنة ريموت الإمام عبر Wi-Fi
// ==========================================================================
function requirePinThen(actionFn) {
  if (!settings.pinCode) {
    actionFn();
    return;
  }
  pendingPinCallback = actionFn;
  els.inpPinVerify.value = "";
  els.pinError.classList.add("hidden");
  els.pinModal.classList.remove("hidden");
  setTimeout(() => els.inpPinVerify.focus(), 50);
}

function submitPinVerification() {
  if (els.inpPinVerify.value.trim() === String(settings.pinCode).trim()) {
    els.pinModal.classList.add("hidden");
    const cb = pendingPinCallback;
    pendingPinCallback = null;
    cb?.();
  } else {
    els.pinError.classList.remove("hidden");
    els.inpPinVerify.value = "";
    els.inpPinVerify.focus();
  }
}

function buildWorshipperSyncUrl() {
  const base = `${location.origin}${location.pathname}`;
  const iq = PRAYER_META.map((p) => settings.iqamaConfig?.[p.key]?.value || "15").join(",");
  const q = new URLSearchParams({
    m: settings.mosqueName,
    w: settings.wilayaCode,
    iq,
    t: settings.theme
  });
  if (settings.communeName) q.set("c", settings.communeName);
  return `${base}?${q.toString()}`;
}

function applyUrlMosqueParams() {
  try {
    const p = new URLSearchParams(location.search);
    if (!p.has("m") && !p.has("w")) return;
    if (p.get("m")) settings.mosqueName = p.get("m").slice(0, 80);
    if (p.get("w") && ALGERIA_WILAYAS.some((w) => w.code === p.get("w"))) {
      settings.wilayaCode = p.get("w");
    }
    if (p.get("c")) settings.communeName = p.get("c").slice(0, 60);
    if (p.get("t") && THEME_CATALOG.some((t) => t.id === p.get("t"))) {
      settings.theme = p.get("t");
    }
    if (p.get("iq")) {
      const vals = p.get("iq").split(",");
      PRAYER_META.forEach((pr, idx) => {
        if (vals[idx]) settings.iqamaConfig[pr.key] = { mode: "relative", value: vals[idx].trim() };
      });
    }
    saveSettings();
    showThemeToast(`تم ربط هاتفك بـ ${settings.mosqueName} تلقائياً`);
  } catch {}
}

function refreshWorshipperQR() {
  if (!els.worshipperQrPill) return;
  if (!settings.showWorshipperQr) {
    els.worshipperQrPill.classList.add("hidden");
    return;
  }
  const targetUrl = settings.worshipperQrUrl?.trim() || buildWorshipperSyncUrl();
  els.worshipperQrPill.innerHTML = buildQRImageElement(targetUrl, 72);
  els.worshipperQrPill.classList.remove("hidden");
}

function getCloudRemoteUrl() {
  const code = (settings.cloudCode || "DZ-1601").trim().toUpperCase();
  const baseDir = `${location.origin}${location.pathname.replace(/[^/]*$/, "")}`;
  return `${baseDir}remote.html?mosque=${encodeURIComponent(code)}`;
}

async function initLocalRemoteBridge() {
  const remoteUrl = getCloudRemoteUrl();
  if (els.imamRemoteUrl) els.imamRemoteUrl.textContent = remoteUrl;
  if (els.imamRemoteQr) els.imamRemoteQr.innerHTML = buildQRImageElement(remoteUrl, 120);
  refreshWorshipperQR();
}

async function syncStateToServer() {
  if (settings.cloudEnabled === false) return;
  const code = (settings.cloudCode || "DZ-1601").trim().toUpperCase();
  if (code.length < 3) return;
  try {
    const wilaya = getSelectedWilaya();
    const res = await fetch(`./api/sync.php?action=state&code=${encodeURIComponent(code)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        pin: settings.pinCode || "",
        mosqueName: settings.mosqueName,
        wilayaName: wilaya.displayLabel || `ولاية ${wilaya.name}`,
        nextPrayer: document.getElementById("next-prayer-name")?.textContent || "",
        countdown: document.getElementById("countdown-timer")?.textContent || "",
        theme: settings.theme,
        layout: settings.layout
      })
    });
    updateHealthDot(res.ok);
  } catch {
    updateHealthDot(navigator.onLine);
  }
}

async function pollRemoteCommands() {
  if (settings.cloudEnabled === false) return;
  const code = (settings.cloudCode || "DZ-1601").trim().toUpperCase();
  if (code.length < 3) return;
  try {
    const res = await fetch(`./api/sync.php?action=poll&code=${encodeURIComponent(code)}`);
    if (!res.ok) return;
    const data = await res.json();
    if (!data?.commands?.length) return;

    for (const cmd of data.commands) {
      if (cmd.action === "mode") {
        if (cmd.value === "normal") {
          previewMode = null;
          hideAllOverlays();
          stopCustomAdhanAudio();
          stopPresetAdhan();
        } else if (cmd.value === "hisn") {
          showHisnBanner();
        } else if (cmd.value === "janazah") {
          urgentPayload = {
            badge: "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
            title: "صلاة الجنازة",
            body: "تُقام صلاة الجنازة مباشرة بعد صلاة الفريضة — رحم الله الفقيد وغفر له"
          };
          startPreview("urgent");
        } else {
          startPreview(cmd.value);
        }
      } else if (cmd.action === "urgent") {
        urgentPayload = {
          badge: "تنبيه عاجل من الإمام",
          title: cmd.title || "تنبيه للمصلين",
          body: cmd.body || cmd.value || ""
        };
        if (urgentPayload.body) startPreview("urgent");
      } else if (cmd.action === "iqama_plus1") {
        if (previewMode === "iqama") previewExtraIqamaSec += 60;
        else liveExtraIqamaSec += 60;
        updateDisplay();
      } else if (cmd.action === "theme_cycle" || cmd.action === "cycle_theme") {
        cycleThemeLive();
      } else if (cmd.action === "cycle_white") {
        cycleWhiteThemesLive();
      } else if (cmd.action === "cycle_scene") {
        cycleSceneLive();
      } else if (cmd.action === "layout_toggle" || cmd.action === "toggle_layout") {
        toggleLayoutLive();
      } else if (cmd.action === "toggle_kiosk") {
        settings.kioskMode = !settings.kioskMode;
        saveSettings();
        updateDisplay();
      }
    }
  } catch {}
}

function updateHealthDot(isOnline) {
  const dot = document.getElementById("health-status-dot");
  if (!dot) return;
  dot.classList.toggle("offline", !isOnline);
  dot.title = isOnline ? "حالة النظام: متصل وجاهز (حماية 24/7)" : "وضع بدون إنترنت — الحساب الفلكي يعمل محلياً";
}

function checkWatchdogAndNotifs() {
  const now = new Date();
  updateHealthDot(navigator.onLine);

  // 1. حماية التلفاز 24/7: تحديث صامت الساعة 03:00 فجراً لمنع التجمّد
  if (settings.watchdogEnabled !== false && now.getHours() === 3 && now.getMinutes() === 0) {
    const todayTag = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    if (sessionStorage.getItem("almiqati_watchdog_day") !== todayTag && !isAnyModalOrOverlayOpen()) {
      sessionStorage.setItem("almiqati_watchdog_day", todayTag);
      location.reload();
      return;
    }
  }

  // 2. إشعار هاتف المصلي قبل الإقامة بـ 10 دقائق (إذا فعّله المصلي)
  if (settings.worshipperNotifs && "Notification" in window && Notification.permission === "granted" && todayTimes) {
    for (const p of PRAYER_META) {
      const adhan = todayTimes[p.key];
      if (!adhan) continue;
      const { iqama } = computeIqamaDate(adhan, p.key);
      const diffMin = Math.round((iqama.getTime() - now.getTime()) / 60000);
      const notifKey = `notif_${now.getDate()}_${p.key}`;
      if (diffMin === 10 && sessionStorage.getItem(notifKey) !== "1") {
        sessionStorage.setItem(notifKey, "1");
        new Notification(`${settings.mosqueName} — اقتربت إقامة ${p.label}`, {
          body: `متبقي 10 دقائق على إقامة صلاة ${p.label}`,
          icon: "./assets/icon-192.png"
        });
      }
    }
  }
}

function populateCommuneDropdown(wilayaCode, selectedCommune = "") {
  const sel = document.getElementById("inp-commune");
  if (!sel) return;
  const list = ALGERIA_COMMUNES[wilayaCode] || [];
  sel.innerHTML =
    `<option value="">مركز الولاية (افتراضي)</option>` +
    list.map((c) => `<option value="${c.name}">${c.name}</option>`).join("");
  sel.value = selectedCommune || "";
}

function openQiblaModal() {
  const modal = document.getElementById("qibla-modal");
  if (!modal) return;
  const w = getSelectedWilaya();
  const deg = Math.round(calculateQiblaBearing(w.lat, w.lng ?? w.lon));
  const locEl = document.getElementById("qibla-location-label");
  if (locEl) locEl.textContent = `${w.displayLabel || w.name} — الحساب الفلكي الدقيق للكعبة المشرفة`;
  const degEl = document.getElementById("qibla-degree-val");
  if (degEl) degEl.textContent = `${deg}°`;
  const needle = document.getElementById("compass-needle");
  if (needle) needle.style.transform = `rotate(${deg}deg)`;
  modal.classList.remove("hidden");
}

function renderSceneGallery(selectedId) {
  if (!els.sceneGallery) return;
  els.sceneGallery.innerHTML = MOSQUE_SCENES.map(
    (s) => `
      <button type="button" class="scene-card ${s.id === selectedId && !settings.customPhotoDataUrl ? "selected" : ""}" data-scene-pick="${s.id}">
        <div class="scene-thumb" style="background:${s.previewBg}"></div>
        <strong>${s.name}</strong>
        <small>${s.tag}</small>
      </button>
    `
  ).join("");

  els.sceneGallery.querySelectorAll("[data-scene-pick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      settings.scene = btn.dataset.scenePick;
      settings.customPhotoDataUrl = "";
      if (settings.scene === "white-marble-photo" && !settings.theme.startsWith("white-")) {
        settings.theme = "white-emerald";
        previewThemeId = "white-emerald";
      }
      saveSettings();
      renderSceneGallery(settings.scene);
      applyBackgroundScene();
      updateDisplay();
    });
  });
}

function cycleSceneLive() {
  settings.customPhotoDataUrl = "";
  const idx = MOSQUE_SCENES.findIndex((s) => s.id === settings.scene);
  const next = MOSQUE_SCENES[(idx + 1) % MOSQUE_SCENES.length];
  settings.scene = next.id;
  if (next.id === "white-marble-photo" && !settings.theme.startsWith("white-")) {
    settings.theme = "white-emerald";
  } else if (next.id !== "white-marble-photo" && next.id !== "pure-canvas" && settings.theme.startsWith("white-")) {
    settings.theme = "emerald";
  }
  saveSettings();
  updateDisplay();
  if (els.themeToast) {
    els.themeToast.textContent = `🖼️ الخلفية المعمارية: ${next.name} — ${next.tag}`;
    els.themeToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.themeToast.classList.remove("show"), 2600);
  }
}

function openSettings() {
  document.getElementById("inp-mosque-name").value = settings.mosqueName;
  document.getElementById("inp-wilaya").value = settings.wilayaCode;
  populateCommuneDropdown(settings.wilayaCode, settings.communeName || "");
  const gpsStatus = document.getElementById("gps-coords-status");
  if (gpsStatus) {
    gpsStatus.textContent =
      typeof settings.customLat === "number"
        ? `إحداثيات GPS محفوظة: ${settings.customLat.toFixed(4)}, ${settings.customLon.toFixed(4)}`
        : "";
  }
  document.getElementById("inp-hijri-offset").value = String(settings.hijriOffset);
  document.getElementById("inp-jumuah-label").value = String(settings.jumuahLabel);
  document.getElementById("inp-ramadan-mode").value = settings.ramadanMode;
  document.getElementById("inp-weather").value = String(settings.showWeather);

  ["fajr", "dhuhr", "asr", "maghrib", "isha"].forEach((k) => {
    const ic = settings.iqamaConfig?.[k] || { mode: "relative", value: "15" };
    document.getElementById(`iqama-mode-${k}`).value = ic.mode;
    document.getElementById(`iqama-val-${k}`).value = ic.value;
    document.getElementById(`dur-${k}`).value = settings.prayerDurations?.[k] ?? 12;
    document.getElementById(`offset-${k}`).value = settings.offsets?.[k] ?? 0;
  });

  document.getElementById("inp-theme").value = settings.theme;
  renderSceneGallery(settings.scene);
  renderThemeGallery(settings.theme);
  document.getElementById("inp-layout").value = settings.layout || "sanctuary";
  document.getElementById("inp-auto-theme").value = String(settings.autoTheme);
  document.getElementById("inp-backrow-zoom").value = String(settings.backrowZoom);
  document.getElementById("inp-digits").value = settings.digitStyle;
  document.getElementById("inp-24h").value = String(settings.use24h);
  document.getElementById("inp-spiritual").value = String(settings.includeSpiritual);

  document.getElementById("inp-blackout-style").value = settings.blackoutStyle;
  document.getElementById("inp-adhkar-mode").value = String(settings.adhkarMode);
  document.getElementById("inp-adhkar-duration").value = String(settings.adhkarDurationMin);
  document.getElementById("inp-adhkar-speed").value = String(settings.adhkarSpeedSec);
  document.getElementById("inp-sound").value = String(settings.soundEnabled);
  const hisnEnEl = document.getElementById("inp-hisn-enabled");
  if (hisnEnEl) hisnEnEl.value = String(settings.hisnEnabled !== false);
  const hisnIntEl = document.getElementById("inp-hisn-interval");
  if (hisnIntEl) hisnIntEl.value = String(settings.hisnIntervalMin || 5);
  const hisnDurEl = document.getElementById("inp-hisn-duration");
  if (hisnDurEl) hisnDurEl.value = String(settings.hisnDurationSec || 20);
  document.getElementById("inp-announcements").value = (settings.announcements || []).join("\n");

  document.getElementById("inp-charity-title").value = settings.charityTitle || DEFAULT_SETTINGS.charityTitle;
  document.getElementById("inp-charity-ccp").value = settings.charityCcp || DEFAULT_SETTINGS.charityCcp;
  document.getElementById("inp-charity-rip").value = settings.charityRip || DEFAULT_SETTINGS.charityRip;
  document.getElementById("inp-eid-time").value = settings.eidTime || DEFAULT_SETTINGS.eidTime;
  document.getElementById("inp-lessons-list").value = (settings.lessons || DEFAULT_MOSQUE_LESSONS)
    .map((l) => `${l.day} | ${l.time} | ${l.title} | ${l.teacher}`)
    .join("\n");

  document.getElementById("inp-pin-code").value = settings.pinCode || "";
  document.getElementById("inp-kiosk-mode").value = String(Boolean(settings.kioskMode));
  document.getElementById("inp-night-dim").value = String(settings.nightDimPercent || 0);
  document.getElementById("inp-sub-lang").value = settings.subLang || "none";
  document.getElementById("inp-show-qr").value = String(Boolean(settings.showWorshipperQr));
  document.getElementById("inp-qr-url").value = settings.worshipperQrUrl || "";
  document.getElementById("inp-mute-friday").value = String(Boolean(settings.muteFridayAdhan));
  document.getElementById("inp-mute-fajr").value = String(Boolean(settings.muteFajrAdhan));
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  setVal("inp-calc-method", settings.calcMethod || "algeria");
  setVal("inp-asr-madhab", String(settings.asrFactor || 1));
  setVal("inp-custom-fajr", String(settings.customFajrAngle || 18));
  setVal("inp-custom-isha", String(settings.customIshaAngle || 17));
  setVal("inp-jumuah-first", settings.jumuahFirstAdhan || "12:30");
  setVal("inp-jumuah-second", settings.jumuahSecondAdhan || "13:00");
  setVal("inp-tarawih-time", settings.ramadanTarawih || "20:45");
  setVal("inp-tahajjud-time", settings.ramadanTahajjud || "02:30");
  setVal("inp-cloud-enabled", String(settings.cloudEnabled !== false));
  setVal("inp-cloud-code", settings.cloudCode || "DZ-1601");
  setVal("inp-adhan-preset", settings.adhanPreset || "chime");
  setVal("inp-fajr-special-adhan", String(settings.fajrSpecialAdhan !== false));
  setVal("inp-watchdog-enabled", String(settings.watchdogEnabled !== false));

  const csvStatus = document.getElementById("csv-status-label");
  if (csvStatus) {
    const count = annualCsvMap ? Object.keys(annualCsvMap).length : 0;
    csvStatus.textContent = count
      ? `📅 الرزنامة السنوية الرسمية (CSV): مفعّلة بنجاح (${count} يوماً)`
      : "📅 الرزنامة السنوية الرسمية لوزارة الشؤون الدينية (CSV — 365 يوماً): غير مرفوعة";
  }

  els.settingsModal.classList.remove("hidden");
}

function closeSettings() {
  previewThemeId = null;
  els.settingsModal.classList.add("hidden");
}

function openQuickModal() {
  els.quickModal.classList.remove("hidden");
}

function closeQuickModal() {
  els.quickModal.classList.add("hidden");
}

function applySettingsFromForm() {
  settings.mosqueName = document.getElementById("inp-mosque-name").value.trim() || DEFAULT_SETTINGS.mosqueName;
  settings.wilayaCode = document.getElementById("inp-wilaya").value;
  settings.communeName = document.getElementById("inp-commune")?.value || "";
  settings.hijriOffset = parseInt(document.getElementById("inp-hijri-offset").value, 10) || 0;
  settings.jumuahLabel = document.getElementById("inp-jumuah-label").value === "true";
  settings.ramadanMode = document.getElementById("inp-ramadan-mode").value;
  settings.showWeather = document.getElementById("inp-weather").value === "true";

  ["fajr", "dhuhr", "asr", "maghrib", "isha"].forEach((k) => {
    settings.iqamaConfig[k] = {
      mode: document.getElementById(`iqama-mode-${k}`).value,
      value: document.getElementById(`iqama-val-${k}`).value.trim() || DEFAULT_SETTINGS.iqamaConfig[k].value
    };
    settings.prayerDurations[k] = Math.max(
      3,
      parseInt(document.getElementById(`dur-${k}`).value, 10) || DEFAULT_SETTINGS.prayerDurations[k]
    );
    settings.offsets[k] = parseInt(document.getElementById(`offset-${k}`).value, 10) || 0;
  });

  settings.theme = document.getElementById("inp-theme").value;
  settings.layout = document.getElementById("inp-layout").value;
  settings.autoTheme = document.getElementById("inp-auto-theme").value === "true";
  settings.backrowZoom = document.getElementById("inp-backrow-zoom").value === "true";
  settings.digitStyle = document.getElementById("inp-digits").value;
  settings.use24h = document.getElementById("inp-24h").value === "true";
  settings.includeSpiritual = document.getElementById("inp-spiritual").value === "true";

  settings.blackoutStyle = document.getElementById("inp-blackout-style").value;
  settings.adhkarMode = document.getElementById("inp-adhkar-mode").value === "true";
  settings.adhkarDurationMin = Math.max(2, parseInt(document.getElementById("inp-adhkar-duration").value, 10) || 7);
  settings.adhkarSpeedSec = Math.max(8, parseInt(document.getElementById("inp-adhkar-speed").value, 10) || 18);
  settings.soundEnabled = document.getElementById("inp-sound").value === "true";
  const hisnEnEl = document.getElementById("inp-hisn-enabled");
  if (hisnEnEl) settings.hisnEnabled = hisnEnEl.value === "true";
  const hisnIntEl = document.getElementById("inp-hisn-interval");
  if (hisnIntEl) settings.hisnIntervalMin = Math.max(1, Number(hisnIntEl.value) || 5);
  const hisnDurEl = document.getElementById("inp-hisn-duration");
  if (hisnDurEl) settings.hisnDurationSec = Math.max(10, Number(hisnDurEl.value) || 20);

  const rawAnn = document
    .getElementById("inp-announcements")
    .value.split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  settings.announcements = rawAnn.length ? rawAnn : [...DEFAULT_ANNOUNCEMENTS];

  settings.charityTitle = document.getElementById("inp-charity-title").value.trim() || DEFAULT_SETTINGS.charityTitle;
  settings.charityCcp = document.getElementById("inp-charity-ccp").value.trim() || DEFAULT_SETTINGS.charityCcp;
  settings.charityRip = document.getElementById("inp-charity-rip").value.trim() || DEFAULT_SETTINGS.charityRip;
  settings.eidTime = document.getElementById("inp-eid-time").value.trim() || DEFAULT_SETTINGS.eidTime;
  const parsedLessons = document
    .getElementById("inp-lessons-list")
    .value.split("\n")
    .map((line) => line.split("|").map((p) => p.trim()))
    .filter((parts) => parts.length >= 3 && parts[0] && parts[2])
    .map(([day, time, title, teacher]) => ({
      day,
      time: time || "بعد المغرب",
      title,
      teacher: teacher || "إمام المسجد"
    }));
  settings.lessons = parsedLessons.length ? parsedLessons : [...DEFAULT_MOSQUE_LESSONS];

  settings.pinCode = document.getElementById("inp-pin-code").value.trim();
  settings.kioskMode = document.getElementById("inp-kiosk-mode").value === "true";
  settings.nightDimPercent = parseInt(document.getElementById("inp-night-dim").value, 10) || 0;
  settings.subLang = document.getElementById("inp-sub-lang").value;
  settings.showWorshipperQr = document.getElementById("inp-show-qr").value === "true";
  settings.worshipperQrUrl = document.getElementById("inp-qr-url").value.trim();
  settings.muteFridayAdhan = document.getElementById("inp-mute-friday").value === "true";
  settings.muteFajrAdhan = document.getElementById("inp-mute-fajr").value === "true";
  const getVal = (id, fb) => document.getElementById(id)?.value ?? fb;
  settings.calcMethod = getVal("inp-calc-method", "algeria");
  settings.asrFactor = Number(getVal("inp-asr-madhab", "1")) || 1;
  settings.customFajrAngle = Number(getVal("inp-custom-fajr", "18")) || 18;
  settings.customIshaAngle = Number(getVal("inp-custom-isha", "17")) || 17;
  settings.jumuahFirstAdhan = getVal("inp-jumuah-first", "12:30");
  settings.jumuahSecondAdhan = getVal("inp-jumuah-second", "13:00");
  settings.ramadanTarawih = getVal("inp-tarawih-time", "20:45");
  settings.ramadanTahajjud = getVal("inp-tahajjud-time", "02:30");
  settings.cloudEnabled = getVal("inp-cloud-enabled", "true") === "true";
  settings.cloudCode = (getVal("inp-cloud-code", "DZ-1601").trim() || "DZ-1601").toUpperCase();
  settings.adhanPreset = getVal("inp-adhan-preset", "chime");
  settings.fajrSpecialAdhan = getVal("inp-fajr-special-adhan", "true") === "true";
  settings.watchdogEnabled = getVal("inp-watchdog-enabled", "true") === "true";

  lastCalcDateKey = "";
  saveSettings();
  closeSettings();
  updateDisplay();
  rotateTicker();
  refreshWeather();
  refreshWorshipperQR();
  syncStateToServer();
}

function exportSettingsJson() {
  const blob = new Blob([JSON.stringify(settings, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `masjid-algeria-${settings.wilayaCode}-config.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importSettingsJson(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      settings = {
        ...structuredClone(DEFAULT_SETTINGS),
        ...parsed,
        iqamaConfig: { ...DEFAULT_SETTINGS.iqamaConfig, ...(parsed.iqamaConfig || {}) },
        prayerDurations: { ...DEFAULT_SETTINGS.prayerDurations, ...(parsed.prayerDurations || {}) },
        offsets: { ...DEFAULT_SETTINGS.offsets, ...(parsed.offsets || {}) }
      };
      lastCalcDateKey = "";
      saveSettings();
      openSettings();
      updateDisplay();
      refreshWeather();
    } catch {
      alert("ملف الإعدادات غير صالح.");
    }
  };
  reader.readAsText(file);
}

function startPreview(mode) {
  previewMode = mode;
  previewStartMs = Date.now();
  previewExtraIqamaSec = 0;
  if (mode === "adhkar") adhkarStartMs = Date.now();
  closeSettings();
  closeQuickModal();
  if (mode === "adhan") playGentleChime("adhan");
  updateDisplay();
}

function cyclePreviewMode() {
  const modes = [null, "adhan", "iqama", "prayer", "khutbah", "adhkar"];
  const idx = modes.indexOf(previewMode);
  const next = modes[(idx + 1) % modes.length];
  previewMode = next;
  previewStartMs = Date.now();
  previewExtraIqamaSec = 0;
  if (next === "adhkar") adhkarStartMs = Date.now();
  updateDisplay();
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement
      .requestFullscreen?.()
      .then(() => screen.orientation?.lock?.("landscape").catch(() => {}))
      .catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
}

function applyOledPixelShift() {
  els.tvStage.classList.remove("pixel-shift-1", "pixel-shift-2", "pixel-shift-3");
  shiftStep = (shiftStep + 1) % 4;
  if (shiftStep > 0) {
    els.tvStage.classList.add(`pixel-shift-${shiftStep}`);
  }
}

let idleTimer = null;
function resetIdleCursor() {
  document.body.classList.remove("idle-cursor");
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (
      els.settingsModal.classList.contains("hidden") &&
      els.roznamaModal.classList.contains("hidden") &&
      els.quickModal.classList.contains("hidden")
    ) {
      document.body.classList.add("idle-cursor");
    }
  }, 4500);
}

function bindEvents() {
  els.btnSettings.addEventListener("click", () => requirePinThen(openSettings));
  els.btnSceneCycle.addEventListener("click", cycleSceneLive);
  els.btnLayoutToggle.addEventListener("click", toggleLayoutLive);
  els.btnThemeCycle.addEventListener("click", cycleThemeLive);

  // شريط التنقل السفلي للهواتف (Portrait Mobile Nav)
  document.querySelectorAll("[data-mnav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.mnav;
      if (target === "home") {
        closeSettings();
        closeRoznama();
        closeQuickModal();
        previewMode = null;
        hideAllOverlays();
      } else if (target === "adhkar") {
        startPreview("adhkar");
      } else if (target === "roznama") {
        openRoznama();
      } else if (target === "quick") {
        requirePinThen(openQuickModal);
      } else if (target === "settings") {
        requirePinThen(openSettings);
      }
    });
  });

  // نافذة التحقق من الرقم السري PIN
  els.btnClosePin?.addEventListener("click", () => els.pinModal.classList.add("hidden"));
  els.btnSubmitPin?.addEventListener("click", submitPinVerification);
  els.inpPinVerify?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitPinVerification();
  });

  // رفع وتشغيل الأذان الحقيقي MP3
  document.getElementById("btn-upload-adhan")?.addEventListener("click", () => {
    document.getElementById("inp-adhan-file").click();
  });
  document.getElementById("inp-adhan-file")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await saveAdhanAudioFile(file);
    alert(`تم حفظ صوت الأذان بنجاح: ${file.name}`);
    e.target.value = "";
  });
  document.getElementById("btn-test-adhan")?.addEventListener("click", async () => {
    const played = await playCustomAdhanAudio(0.85);
    if (!played) playGentleChime("adhan");
  });
  document.getElementById("btn-clear-adhan")?.addEventListener("click", async () => {
    stopCustomAdhanAudio();
    await clearAdhanAudioFile();
    alert("تم حذف ملف الأذان المخصّص.");
  });

  // استيراد وتصدير الرزنامة السنوية الرسمية CSV (365 يوماً)
  document.getElementById("btn-upload-csv")?.addEventListener("click", () => {
    document.getElementById("inp-csv-file").click();
  });
  document.getElementById("inp-csv-file")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const map = parseAnnualRoznamaCSV(String(reader.result));
      const count = Object.keys(map).length;
      if (count > 0) {
        annualCsvMap = map;
        saveAnnualCSV(map);
        lastCalcDateKey = "";
        updateDisplay();
        openSettings();
        alert(`تم استيراد الرزنامة السنوية بنجاح (${count} يوماً)!`);
      } else {
        alert("تعذر قراءة ملف CSV. تأكد من الصيغة: MM-DD,Fajr,Shuruq,Dhuhr,Asr,Maghrib,Isha");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });
  document.getElementById("btn-download-csv-sample")?.addEventListener("click", () => {
    const wilaya = getSelectedWilaya();
    downloadSampleRoznamaCSV(wilaya.name, new Date().getFullYear(), calculateAlgerianPrayerTimes, wilaya, settings.offsets);
  });
  document.getElementById("btn-clear-csv")?.addEventListener("click", () => {
    annualCsvMap = null;
    clearAnnualCSV();
    lastCalcDateKey = "";
    updateDisplay();
    openSettings();
  });

  // رفع صورة حقيقية لمسجدك كخلفية 4K
  els.btnUploadPhoto?.addEventListener("click", () => els.inpCustomPhoto.click());
  els.btnClearPhoto?.addEventListener("click", () => {
    settings.customPhotoDataUrl = "";
    saveSettings();
    renderSceneGallery(settings.scene);
    applyBackgroundScene();
  });
  els.inpCustomPhoto?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      settings.customPhotoDataUrl = String(reader.result);
      saveSettings();
      renderSceneGallery(settings.scene);
      applyBackgroundScene();
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  });
  els.btnCloseSettings.addEventListener("click", () => {
    closeSettings();
    updateDisplay(); // استعادة القالب المحفوظ إذا أُلغيت المعاينة
  });
  els.btnCancelSettings.addEventListener("click", () => {
    closeSettings();
    updateDisplay();
  });
  els.btnSaveSettings.addEventListener("click", applySettingsFromForm);
  els.btnFullscreen.addEventListener("click", toggleFullscreen);
  els.btnPreviewCycle.addEventListener("click", cyclePreviewMode);

  // لوحة الإمام السريعة
  els.btnQuickImam.addEventListener("click", () => requirePinThen(openQuickModal));
  els.btnCloseQuick.addEventListener("click", closeQuickModal);
  els.qBlackoutNow.addEventListener("click", () => startPreview("prayer"));
  els.qAdhkarNow.addEventListener("click", () => startPreview("adhkar"));
  els.qKhutbahNow.addEventListener("click", () => startPreview("khutbah"));
  els.qLessonsNow?.addEventListener("click", () => startPreview("lessons"));
  els.qCharityNow?.addEventListener("click", () => startPreview("charity"));
  els.qEidNow?.addEventListener("click", () => startPreview("eid"));
  els.qJanazahNow.addEventListener("click", () => {
    urgentPayload = {
      badge: "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
      title: "صلاة الجنازة",
      body: "تُقام صلاة الجنازة مباشرة بعد صلاة الفريضة — رحم الله الفقيد وغفر له وألهم أهله الصبر والسلوان"
    };
    startPreview("urgent");
  });
  els.btnSendUrgent.addEventListener("click", () => {
    const msg = els.inpUrgentMsg.value.trim();
    if (!msg) return;
    urgentPayload = {
      badge: "📢 تنبيه عاجل من إدارة المسجد",
      title: "تنبيه للمصلين",
      body: msg
    };
    els.inpUrgentMsg.value = "";
    startPreview("urgent");
  });

  // أزرار التحكم السريعة أثناء العد التنازلي للإقامة
  els.btnIqamaPlus1.addEventListener("click", () => {
    if (previewMode === "iqama") previewExtraIqamaSec += 60;
    else liveExtraIqamaSec += 60;
    updateDisplay();
  });
  els.btnIqamaStartNow.addEventListener("click", () => {
    startPreview("prayer");
  });

  // الرزنامة الشهرية
  els.btnRoznama.addEventListener("click", openRoznama);
  els.btnCloseRoznama.addEventListener("click", closeRoznama);
  els.btnPrintRoznama.addEventListener("click", () => window.print());

  // تصدير واستيراد JSON
  els.btnExportJson.addEventListener("click", exportSettingsJson);
  els.btnImportJson.addEventListener("click", () => els.inpImportFile.click());
  els.inpImportFile.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) importSettingsJson(file);
    e.target.value = "";
  });

  els.btnResetDefaults.addEventListener("click", () => {
    settings = structuredClone(DEFAULT_SETTINGS);
    lastCalcDateKey = "";
    saveSettings();
    openSettings();
    updateDisplay();
    refreshWeather();
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
      const scrollArea = document.getElementById("settings-body-scroll");
      if (scrollArea) scrollArea.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-preview]").forEach((btn) => {
    btn.addEventListener("click", () => startPreview(btn.dataset.preview));
  });

  document.getElementById("btn-preview-hisn")?.addEventListener("click", () => {
    closeSettings();
    showHisnBanner();
  });

  document.getElementById("btn-hisn-next-item")?.addEventListener("click", () => {
    showHisnBanner();
  });

  // تحديث قائمة البلديات عند تغيير الولاية
  document.getElementById("inp-wilaya")?.addEventListener("change", (e) => {
    populateCommuneDropdown(e.target.value, "");
  });

  // تحديد GPS الدقيق للمسجد
  document.getElementById("btn-detect-gps")?.addEventListener("click", () => {
    const gpsStatus = document.getElementById("gps-coords-status");
    if (!navigator.geolocation) {
      if (gpsStatus) gpsStatus.textContent = "المتصفح لا يدعم تحديد الموقع GPS";
      return;
    }
    if (gpsStatus) gpsStatus.textContent = "جاري تحديد موقع المسجد الدقيق...";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        settings.customLat = pos.coords.latitude;
        settings.customLon = pos.coords.longitude;
        if (gpsStatus) {
          gpsStatus.textContent = `تم التحديد: ${settings.customLat.toFixed(4)}, ${settings.customLon.toFixed(4)} (اضغط حفظ وتطبيق)`;
        }
      },
      () => {
        if (gpsStatus) gpsStatus.textContent = "تعذّر الحصول على GPS — يرجى السماح بصلاحية الموقع";
      }
    );
  });

  document.getElementById("btn-clear-gps")?.addEventListener("click", () => {
    settings.customLat = null;
    settings.customLon = null;
    const gpsStatus = document.getElementById("gps-coords-status");
    if (gpsStatus) gpsStatus.textContent = "تم إلغاء إحداثيات GPS المخصّصة";
  });

  // ريموت الإمام السحابي + نسخ رابط المصلين + تجربة الأذان المدمج
  document.getElementById("btn-open-cloud-remote")?.addEventListener("click", () => {
    settings.cloudCode = (document.getElementById("inp-cloud-code")?.value || "DZ-1601").trim().toUpperCase();
    saveSettings();
    window.open(getCloudRemoteUrl(), "_blank");
  });

  document.getElementById("btn-copy-worshipper-link")?.addEventListener("click", async () => {
    const url = buildWorshipperSyncUrl();
    try {
      await navigator.clipboard.writeText(url);
      showThemeToast("تم نسخ رابط المسجد للمصلين");
    } catch {
      prompt("انسخ رابط المسجد للمصلين:", url);
    }
  });

  document.getElementById("btn-test-preset-adhan")?.addEventListener("click", async () => {
    const preset = document.getElementById("inp-adhan-preset")?.value || "chime";
    const specialFajr = document.getElementById("inp-fajr-special-adhan")?.value === "true";
    if (preset === "custom") {
      const ok = await playCustomAdhanAudio(0.9);
      if (!ok) playGentleChime("adhan");
    } else if (preset === "chime") {
      playGentleChime("adhan");
    } else {
      const ok = await playPresetAdhan(preset, false, specialFajr);
      if (!ok) playGentleChime("adhan");
    }
  });

  // بوصلة القبلة وتنبيهات المصلي
  document.getElementById("btn-qibla")?.addEventListener("click", openQiblaModal);
  document.getElementById("btn-close-qibla")?.addEventListener("click", () => {
    document.getElementById("qibla-modal")?.classList.add("hidden");
  });
  document.getElementById("btn-enable-compass")?.addEventListener("click", async () => {
    const msg = document.getElementById("qibla-status-msg");
    const w = getSelectedWilaya();
    const qiblaDeg = calculateQiblaBearing(w.lat, w.lng ?? w.lon);
    const handler = (ev) => {
      const heading = ev.webkitCompassHeading ?? (ev.alpha != null ? 360 - ev.alpha : null);
      if (heading == null) return;
      const needle = document.getElementById("compass-needle");
      if (needle) needle.style.transform = `rotate(${qiblaDeg - heading}deg)`;
    };
    try {
      if (typeof DeviceOrientationEvent?.requestPermission === "function") {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== "granted") {
          if (msg) msg.textContent = "لم يتم منح صلاحية البوصلة";
          return;
        }
      }
      window.addEventListener("deviceorientation", handler, true);
      if (msg) msg.textContent = "البوصلة الحية مفعّلة — وجّه هاتفك نحو السهم الذهبي للقبلة";
    } catch {
      if (msg) msg.textContent = `اتجاه القبلة الثابت هو ${Math.round(qiblaDeg)}° من الشمال الحقيقي`;
    }
  });
  document.getElementById("btn-enable-notifs")?.addEventListener("click", async () => {
    const msg = document.getElementById("qibla-status-msg");
    if (!("Notification" in window)) {
      if (msg) msg.textContent = "متصفحك لا يدعم الإشعارات المحلية";
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      settings.worshipperNotifs = true;
      saveSettings();
      if (msg) msg.textContent = "تم تفعيل تنبيه الإقامة قبل 10 دقائق على هذا الجهاز بنجاح";
    } else {
      if (msg) msg.textContent = "يرجى السماح بالإشعارات من إعدادات المتصفح";
    }
  });

  document.querySelectorAll("[data-close-overlay]").forEach((btn) => {
    btn.addEventListener("click", () => {
      previewMode = null;
      hideAllOverlays();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea, select")) return;
    const key = e.key.toLowerCase();
    if (key === "s" || key === "m") {
      els.settingsModal.classList.contains("hidden") ? requirePinThen(openSettings) : closeSettings();
    } else if (key === "b") {
      cycleSceneLive();
    } else if (key === "l") {
      toggleLayoutLive();
    } else if (key === "c") {
      cycleThemeLive();
    } else if (key === "w") {
      cycleWhiteThemesLive();
    } else if (key === "q") {
      els.quickModal.classList.contains("hidden") ? requirePinThen(openQuickModal) : closeQuickModal();
    } else if (key === "d") {
      previewMode === "lessons" ? ((previewMode = null), hideAllOverlays()) : startPreview("lessons");
    } else if (key === "r") {
      els.roznamaModal.classList.contains("hidden") ? openRoznama() : closeRoznama();
    } else if (key === "f") {
      toggleFullscreen();
    } else if (key === "h") {
      const ov = document.getElementById("overlay-hisn");
      if (ov && !ov.classList.contains("hidden")) {
        hideAllOverlays();
      } else {
        showHisnBanner();
      }
    } else if (key === "t") {
      cyclePreviewMode();
    } else if (key === "escape") {
      closeSettings();
      closeRoznama();
      closeQuickModal();
      els.pinModal?.classList.add("hidden");
      stopCustomAdhanAudio();
      previewMode = null;
      hideAllOverlays();
    }
  });

  document.addEventListener("mousemove", resetIdleCursor);
  document.addEventListener("keydown", resetIdleCursor);
}

function populateCalcMethodsDropdown() {
  const sel = document.getElementById("inp-calc-method");
  if (!sel) return;
  sel.innerHTML = CALCULATION_METHODS.map((m) => {
    const info = m.ishaMin ? `${m.fajr}° / ${m.ishaMin}د` : `${m.fajr}° / ${m.isha}°`;
    return `<option value="${m.id}">${m.name} (${info})</option>`;
  }).join("");
}

function init() {
  applyUrlMosqueParams();
  populateWilayaDropdown();
  populateCalcMethodsDropdown();
  buildPrayerCardsSkeleton();
  bindEvents();
  updateDisplay();
  initStarlightCanvas(els.starlightCanvas);
  enableTVRemoteDPad();
  initLocalRemoteBridge();
  syncStateToServer();
  refreshWorshipperQR();
  rotateTicker();
  refreshWeather();
  resetIdleCursor();

  setInterval(() => {
    updateDisplay();
    tickHisnBanner();
  }, 1000);
  setInterval(pollRemoteCommands, 5000);
  setInterval(syncStateToServer, 30000);
  setInterval(checkWatchdogAndNotifs, 60000);
  setInterval(rotateTicker, 11000);
  setInterval(() => {
    secondaryIdx += 1;
  }, 8000);
  setInterval(refreshWeather, 30 * 60 * 1000);
  setInterval(applyOledPixelShift, 5 * 60 * 1000);

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}

init();
