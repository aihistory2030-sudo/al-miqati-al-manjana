// محرك حساب مواقيت الصلاة الفلكي المتوافق مع وزارة الشؤون الدينية والأوقاف الجزائرية
// المعيار الجزائري الرسمي: زاوية الفجر 18° | زاوية العشاء 17° | المذهب المالكي (العصر = مثل واحد) | التوقيت: UTC+1

import { ALGERIAN_GREGORIAN_MONTHS, ARABIC_DAYS, HIJRI_MONTHS } from "./wilayas.js?v=15";

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function dsin(d) { return Math.sin(d * DEG2RAD); }
function dcos(d) { return Math.cos(d * DEG2RAD); }
function dtan(d) { return Math.tan(d * DEG2RAD); }
function darcsin(x) { return Math.asin(Math.max(-1, Math.min(1, x))) * RAD2DEG; }
function darccos(x) { return Math.acos(Math.max(-1, Math.min(1, x))) * RAD2DEG; }
function darctan2(y, x) { return Math.atan2(y, x) * RAD2DEG; }
function darccot(x) { return Math.atan(1 / x) * RAD2DEG; }

function fixAngle(a) {
  a = a - 360 * Math.floor(a / 360);
  return a < 0 ? a + 360 : a;
}

function fixHour(a) {
  a = a - 24 * Math.floor(a / 24);
  return a < 0 ? a + 24 : a;
}

function julianDate(year, month, day) {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dsin(g) + 0.020 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = darctan2(dcos(e) * dsin(L), dcos(L)) / 15;
  const decl = darcsin(dsin(e) * dsin(L));
  const eqTime = q / 15 - fixHour(RA);
  return { decl, eqTime };
}

function midDay(jDate, t) {
  const { eqTime } = sunPosition(jDate + t);
  return fixHour(12 - eqTime);
}

function sunAngleTime(jDate, lat, angle, t, ccw = false) {
  const { decl } = sunPosition(jDate + t);
  const noon = midDay(jDate, t);
  const numerator = -dsin(angle) - dsin(decl) * dsin(lat);
  const denominator = dcos(decl) * dcos(lat);
  const ratio = numerator / denominator;
  if (ratio < -1 || ratio > 1) return NaN;
  const delta = (1 / 15) * darccos(ratio);
  return noon + (ccw ? -delta : delta);
}

function asrTime(jDate, lat, factor, t) {
  const { decl } = sunPosition(jDate + t);
  const angle = -darccot(factor + dtan(Math.abs(lat - decl)));
  return sunAngleTime(jDate, lat, angle, t, false);
}

/**
 * طرق الحساب المعتمدة رسمياً في مختلف دول العالم الإسلامي والجاليات
 * fajr/isha = زاوية انخفاض الشمس | ishaMin = دقائق ثابتة بعد المغرب | maghrib = زاوية المغرب (المذهب الجعفري)
 */
export const CALCULATION_METHODS = [
  { id: "algeria", name: "الجزائر — وزارة الشؤون الدينية والأوقاف", fajr: 18, isha: 17 },
  { id: "morocco", name: "المغرب — وزارة الأوقاف والشؤون الإسلامية", fajr: 19, isha: 17 },
  { id: "tunisia", name: "تونس — وزارة الشؤون الدينية", fajr: 18, isha: 18 },
  { id: "libya", name: "ليبيا — الهيئة العامة للأوقاف", fajr: 18.5, isha: 17.5 },
  { id: "egypt", name: "مصر — الهيئة المصرية العامة للمساحة", fajr: 19.5, isha: 17.5 },
  { id: "ummalqura", name: "السعودية — تقويم أم القرى (مكة المكرمة)", fajr: 18.5, ishaMin: 90, ishaMinRamadan: 120 },
  { id: "mwl", name: "رابطة العالم الإسلامي (MWL)", fajr: 18, isha: 17 },
  { id: "karachi", name: "باكستان — جامعة العلوم الإسلامية كراتشي", fajr: 18, isha: 18 },
  { id: "isna", name: "أمريكا الشمالية — ISNA", fajr: 15, isha: 15 },
  { id: "uoif", name: "فرنسا — اتحاد المنظمات الإسلامية (12°)", fajr: 12, isha: 12 },
  { id: "france15", name: "فرنسا — مسجد باريس الكبير (15°)", fajr: 15, isha: 15 },
  { id: "france18", name: "فرنسا / أوروبا — 18° (الأكثر احتياطاً)", fajr: 18, isha: 18 },
  { id: "turkey", name: "تركيا — رئاسة الشؤون الدينية (ديانت)", fajr: 18, isha: 17 },
  { id: "gulf", name: "الخليج العربي — (90 دقيقة بعد المغرب)", fajr: 19.5, ishaMin: 90 },
  { id: "uae", name: "الإمارات — الهيئة العامة للشؤون الإسلامية", fajr: 18.2, isha: 18.2 },
  { id: "kuwait", name: "الكويت — وزارة الأوقاف", fajr: 18, isha: 17.5 },
  { id: "qatar", name: "قطر — وزارة الأوقاف", fajr: 18, ishaMin: 90 },
  { id: "jordan", name: "الأردن — وزارة الأوقاف والمقدسات", fajr: 18, isha: 18 },
  { id: "singapore", name: "سنغافورة / ماليزيا / إندونيسيا", fajr: 20, isha: 18 },
  { id: "russia", name: "روسيا — الإدارة الدينية لمسلمي روسيا", fajr: 16, isha: 15 },
  { id: "tehran", name: "إيران — معهد الجيوفيزياء طهران", fajr: 17.7, isha: 14, maghrib: 4.5 },
  { id: "custom", name: "زوايا مخصّصة يدوياً", fajr: 18, isha: 17 }
];

export function getCalculationMethod(id) {
  return CALCULATION_METHODS.find((m) => m.id === id) || CALCULATION_METHODS[0];
}

/**
 * حساب مواقيت الصلاة ليوم معين وفق المعيار الجزائري الرسمي (أو أي طريقة حساب عالمية مختارة)
 * يشمل: الفجر، الإمساك، الشروق، الضحى، الظهر، العصر، المغرب، العشاء، منتصف الليل، والثلث الأخير من الليل
 */
export function calculateAlgerianPrayerTimes(date, location, options = {}) {
  const method = options.method ? getCalculationMethod(options.method) : null;
  const {
    fajrAngle = method?.fajr ?? 18.0,   // وزارة الشؤون الدينية والأوقاف الجزائرية
    ishaAngle = method?.isha ?? 17.0,   // وزارة الشؤون الدينية والأوقاف الجزائرية
    ishaMinutes = (options.isRamadan && method?.ishaMinRamadan) ? method.ishaMinRamadan : (method?.ishaMin ?? null),
    maghribAngle = method?.maghrib ?? null,
    asrFactor = 1,      // 1 = الجمهور (مالكي/شافعي/حنبلي) | 2 = الحنفي
    timezoneOffset = 1, // التوقيت الرسمي الجزائري UTC+1
    offsets = { fajr: 0, shuruq: 0, dhuhr: 2, asr: 0, maghrib: 2, isha: 0 }
  } = options;

  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const jDate = julianDate(year, month, day) - location.lng / (15 * 24);
  const riseSetAngle = 0.833 + 0.0347 * Math.sqrt(Math.max(0, location.elev || 0));

  let tFajr = 5 / 24;
  let tShuruq = 6 / 24;
  let tDhuhr = 12 / 24;
  let tAsr = 15 / 24;
  let tMaghrib = 18 / 24;
  let tIsha = 19.5 / 24;

  for (let i = 0; i < 2; i++) {
    const fajr = sunAngleTime(jDate, location.lat, fajrAngle, tFajr, true);
    const shuruq = sunAngleTime(jDate, location.lat, riseSetAngle, tShuruq, true);
    const dhuhr = midDay(jDate, tDhuhr);
    const asr = asrTime(jDate, location.lat, asrFactor, tAsr);
    const sunset = sunAngleTime(jDate, location.lat, riseSetAngle, tMaghrib, false);
    const maghrib = maghribAngle ? sunAngleTime(jDate, location.lat, maghribAngle, tMaghrib, false) : sunset;
    const isha = ishaMinutes ? sunset + ishaMinutes / 60 : sunAngleTime(jDate, location.lat, ishaAngle, tIsha, false);

    tFajr = fajr / 24;
    tShuruq = shuruq / 24;
    tDhuhr = dhuhr / 24;
    tAsr = asr / 24;
    tMaghrib = maghrib / 24;
    tIsha = isha / 24;
  }

  const tzAdjust = timezoneOffset - location.lng / 15;

  const toDate = (dayFraction, offsetMin = 0) => {
    const totalMinutes = Math.round((dayFraction * 24 + tzAdjust) * 60) + (offsetMin || 0);
    const d = new Date(year, month - 1, day, 0, 0, 0, 0);
    d.setMinutes(totalMinutes);
    return d;
  };

  const fajr = toDate(tFajr, offsets.fajr);
  const shuruq = toDate(tShuruq, offsets.shuruq);
  const dhuhr = toDate(tDhuhr, offsets.dhuhr);
  const asr = toDate(tAsr, offsets.asr);
  const maghrib = toDate(tMaghrib, offsets.maghrib);
  const isha = toDate(tIsha, offsets.isha);

  // أوقات إضافية نافعة: الإمساك (قبل الفجر بـ 10 دقائق)، الضحى (بعد الشروق بـ 15 دقيقة)، الثلث الأخير من الليل
  const imsak = new Date(fajr.getTime() - 10 * 60000);
  const duha = new Date(shuruq.getTime() + 15 * 60000);

  // حساب طول الليل الشرعي من المغرب إلى فجر الغد التقريبي (+24 ساعة)
  const nextFajrApprox = new Date(fajr.getTime() + 24 * 3600000);
  const nightMs = nextFajrApprox.getTime() - maghrib.getTime();
  const midnight = new Date(maghrib.getTime() + nightMs / 2);
  const lastThird = new Date(nextFajrApprox.getTime() - nightMs / 3);

  return {
    imsak,
    fajr,
    shuruq,
    duha,
    dhuhr,
    asr,
    maghrib,
    isha,
    midnight,
    lastThird
  };
}

/**
 * توليد الرزنامة الشهرية الكاملة للولاية (للعرض والطباعة في لوحة إعلانات المسجد)
 */
export function generateMonthlyRoznama(year, monthIndex, location, options = {}) {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const rows = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day);
    const times = calculateAlgerianPrayerTimes(d, location, options);
    const hijri = getHijriDate(d, options.hijriOffset || 0);
    rows.push({
      date: d,
      dayNumber: day,
      dayName: ARABIC_DAYS[d.getDay()],
      isFriday: d.getDay() === 5,
      hijri,
      times
    });
  }
  return rows;
}

/**
 * تحويل التاريخ الميلادي إلى هجري مع دعم تعديل الرؤية الشرعية للجنة الأهلة (-2 إلى +2)
 */
export function getHijriDate(date, dayOffset = 0) {
  const adjusted = new Date(date.getTime() + dayOffset * 86400000);

  try {
    const fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "numeric",
      year: "numeric"
    });
    const parts = fmt.formatToParts(adjusted);
    const day = parseInt(parts.find((p) => p.type === "day")?.value || "1", 10);
    const monthIdx = parseInt(parts.find((p) => p.type === "month")?.value || "1", 10) - 1;
    const year = parseInt(parts.find((p) => p.type === "year")?.value || "1448", 10);
    if (!Number.isNaN(day) && monthIdx >= 0 && monthIdx < 12) {
      return {
        day,
        month: HIJRI_MONTHS[monthIdx],
        monthNumber: monthIdx + 1,
        year,
        isRamadan: monthIdx === 8,
        formatted: `${day} ${HIJRI_MONTHS[monthIdx]} ${year} هـ`,
        shortFormatted: `${day} ${HIJRI_MONTHS[monthIdx]}`
      };
    }
  } catch (_) {}

  const jd = Math.floor(julianDate(adjusted.getFullYear(), adjusted.getMonth() + 1, adjusted.getDate()) + 0.5);
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const monthIdx = Math.floor((24 * l) / 709) - 1;
  const day = l - Math.floor((709 * (monthIdx + 1)) / 24);
  const year = 30 * n + j - 30;
  const safeIdx = Math.max(0, Math.min(11, monthIdx));
  return {
    day,
    month: HIJRI_MONTHS[safeIdx],
    monthNumber: safeIdx + 1,
    year,
    isRamadan: safeIdx === 8,
    formatted: `${day} ${HIJRI_MONTHS[safeIdx]} ${year} هـ`,
    shortFormatted: `${day} ${HIJRI_MONTHS[safeIdx]}`
  };
}

export function getAlgerianGregorianDate(date) {
  const dayName = ARABIC_DAYS[date.getDay()];
  const day = date.getDate();
  const month = ALGERIAN_GREGORIAN_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return {
    dayName,
    monthName: month,
    formatted: `${dayName} ${day} ${month} ${year} م`,
    shortFormatted: `${day} ${month} ${year}`
  };
}

export function formatDigits(str, digitStyle = "western") {
  const text = String(str);
  if (digitStyle !== "arabic") return text;
  const arabicDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  return text.replace(/\d/g, (d) => arabicDigits[Number(d)]);
}

export function formatTimeHHMM(date, use24h = true, digitStyle = "western") {
  let h = date.getHours();
  const m = date.getMinutes();
  let suffix = "";
  if (!use24h) {
    suffix = h >= 12 ? " م" : " ص";
    h = h % 12 || 12;
  }
  const hh = String(h).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  return formatDigits(`${hh}:${mm}${suffix}`, digitStyle);
}

export function formatDurationHMS(totalSeconds, digitStyle = "western") {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return formatDigits(
    `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`,
    digitStyle
  );
}

export function formatDurationMS(totalSeconds, digitStyle = "western") {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return formatDigits(`${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`, digitStyle);
}

/**
 * حساب زاوية اتجاه القبلة بدقة فلكية لأي ولاية جزائرية نحو الكعبة المشرفة
 */
export function calculateQiblaBearing(lat, lng) {
  const kaabaLat = 21.4225 * DEG2RAD;
  const kaabaLng = 39.8262 * DEG2RAD;
  const phi = lat * DEG2RAD;
  const deltaLng = kaabaLng - lng * DEG2RAD;
  const y = Math.sin(deltaLng);
  const x = Math.cos(phi) * Math.tan(kaabaLat) - Math.sin(phi) * Math.cos(deltaLng);
  let deg = Math.atan2(y, x) * RAD2DEG;
  deg = (deg + 360) % 360;
  return Math.round(deg);
}

/**
 * حساب أقرب مناسبة إسلامية كبرى من التاريخ الهجري الحالي (رمضان، عيد الفطر، عرفة، عيد الأضحى، عاشوراء...)
 */
export function getUpcomingIslamicOccasion(hijri) {
  const events = [
    { month: 1, day: 10, name: "يوم عاشوراء" },
    { month: 3, day: 12, name: "ذكرى المولد النبوي الشريف" },
    { month: 7, day: 27, name: "ليلة الإسراء والمعراج" },
    { month: 9, day: 1, name: "شهر رمضان المبارك" },
    { month: 10, day: 1, name: "عيد الفطر المبارك" },
    { month: 12, day: 9, name: "يوم عرفة المبارك" },
    { month: 12, day: 10, name: "عيد الأضحى المبارك" }
  ];

  const todayDoy = (hijri.monthNumber - 1) * 29.53 + hijri.day;
  let best = null;
  let minDiff = Infinity;

  for (const ev of events) {
    const evDoy = (ev.month - 1) * 29.53 + ev.day;
    let diff = Math.round(evDoy - todayDoy);
    if (diff < 0) diff += 354;
    if (diff < minDiff) {
      minDiff = diff;
      best = { name: ev.name, daysLeft: diff };
    }
  }
  return best;
}

/**
 * تذكير تلقائي بصيام النوافل (الإثنين والخميس والأيام البيض 13-14-15 هجري)
 */
export function getSunnahFastingReminder(date, hijri) {
  const dow = date.getDay(); // 0=الأحد, 3=الأربعاء
  if (hijri.monthNumber === 9) return null; // في رمضان الصيام فرض
  if (hijri.day === 12 || hijri.day === 13 || hijri.day === 14) {
    return `تذكير بسُنّة صيام الأيام البيض (13 · 14 · 15 ${hijri.month}) — صيامها كصيام الدهر`;
  }
  if (dow === 0) return "تذكير بسُنّة صيام يوم الإثنين غداً — تُعرض فيه الأعمال على الله";
  if (dow === 3) return "تذكير بسُنّة صيام يوم الخميس غداً — تُعرض فيه الأعمال على الله";
  return null;
}
