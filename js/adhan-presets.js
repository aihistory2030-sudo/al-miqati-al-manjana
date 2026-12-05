// مكتبة أصوات الأذان الجاهزة المدمجة (مع دعم أذان الفجر الخاص تلقائياً ونغمة مسجدية احتياطية بدون إنترنت)

export const ADHAN_PRESETS = [
  {
    id: "chime",
    name: "نغمة مسجدية هادئة (بدون إنترنت)",
    url: "",
    fajrUrl: ""
  },
  {
    id: "makkah",
    name: "أذان المسجد الحرام — مكة المكرمة",
    url: "https://cdn.aladhan.com/audio/adhans/a1.mp3",
    fajrUrl: "https://cdn.aladhan.com/audio/adhans/a9.mp3"
  },
  {
    id: "madinah",
    name: "أذان المسجد النبوي — المدينة المنورة",
    url: "https://cdn.aladhan.com/audio/adhans/a2.mp3",
    fajrUrl: "https://cdn.aladhan.com/audio/adhans/a9.mp3"
  },
  {
    id: "maghrebi",
    name: "أذان مغاربي / جامع الجزائر الهادئ",
    url: "https://cdn.aladhan.com/audio/adhans/a4.mp3",
    fajrUrl: "https://cdn.aladhan.com/audio/adhans/a9.mp3"
  },
  {
    id: "custom",
    name: "ملف أذان MP3 مخصّص (المرفوع محلياً)",
    url: "",
    fajrUrl: ""
  }
];

let presetAudioEl = null;

export function stopPresetAdhan() {
  if (presetAudioEl) {
    try {
      presetAudioEl.pause();
      presetAudioEl.currentTime = 0;
    } catch {}
    presetAudioEl = null;
  }
}

export async function playPresetAdhan(presetId, isFajr = false, useFajrSpecial = true) {
  stopPresetAdhan();
  const preset = ADHAN_PRESETS.find((p) => p.id === presetId);
  if (!preset || !preset.url) return false;

  const targetUrl = isFajr && useFajrSpecial && preset.fajrUrl ? preset.fajrUrl : preset.url;
  try {
    presetAudioEl = new Audio(targetUrl);
    presetAudioEl.volume = 0.95;
    await presetAudioEl.play();
    return true;
  } catch {
    return false;
  }
}
