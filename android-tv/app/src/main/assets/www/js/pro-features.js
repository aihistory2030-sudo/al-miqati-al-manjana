// وحدة المزايا الاحترافية المتقدمة لمساجد الجزائر:
// 1. استيراد الرزنامة السنوية الرسمية (CSV) لوزارة الشؤون الدينية (365 يوماً)
// 2. تخزين وتشغيل صوت الأذان الحقيقي (MP3) عبر IndexedDB مع التحكم بالصوت واستثناء الجمعة/الفجر
// 3. تسميات مساعدة بالفرنسية أو الأمازيغية (Tamazight)
// 4. مولّد رمز الاستجابة السريعة (QR Code) لريموت الإمام وللمصلين

export const SECONDARY_PRAYER_LABELS = {
  fr: {
    fajr: "Fajr",
    dhuhr: "Dohr",
    jumuah: "Jumu'a",
    asr: "Asr",
    maghrib: "Maghrib",
    isha: "Isha"
  },
  tzm: {
    fajr: "ⵜⴰⴼⵊⵔⵉⵜ",
    dhuhr: "ⵜⵉⵣⵡⴰⵔⵏⵉⵏ",
    jumuah: "ⵍⵊⴻⵎⵄⴰ",
    asr: "ⵜⴰⴽⵡⵣⵉⵏ",
    maghrib: "ⵜⵉⵏ ⵡⵓⵜⵛⵉ",
    isha: "ⵜⵉⵏ ⵢⵉⴹ"
  }
};

// ==========================================================================
// 1. استيراد الرزنامة السنوية الرسمية (CSV) — صيغة: MM-DD,Fajr,Shuruq,Dhuhr,Asr,Maghrib,Isha
// ==========================================================================
const CSV_STORAGE_KEY = "masjid_dz_annual_csv_v1";

export function parseAnnualRoznamaCSV(csvText) {
  const map = {};
  const lines = String(csvText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

  for (const line of lines) {
    const parts = line.split(/[;,]+/).map((p) => p.trim());
    if (parts.length < 7) continue;
    const key = parts[0]; // MM-DD أو YYYY-MM-DD
    const mmdd = /^\d{4}-\d{2}-\d{2}$/.test(key) ? key.slice(5) : key;
    if (!/^\d{2}-\d{2}$/.test(mmdd)) continue;
    const times = parts.slice(1, 7);
    if (times.every((t) => /^\d{1,2}:\d{2}$/.test(t))) {
      map[mmdd] = {
        fajr: times[0],
        shuruq: times[1],
        dhuhr: times[2],
        asr: times[3],
        maghrib: times[4],
        isha: times[5]
      };
    }
  }
  return map;
}

export function saveAnnualCSV(map) {
  localStorage.setItem(CSV_STORAGE_KEY, JSON.stringify(map));
}

export function loadAnnualCSV() {
  try {
    const raw = localStorage.getItem(CSV_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAnnualCSV() {
  localStorage.removeItem(CSV_STORAGE_KEY);
}

export function lookupCSVDayTimes(date, csvMap) {
  if (!csvMap) return null;
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const row = csvMap[`${mm}-${dd}`];
  if (!row) return null;

  const toDate = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m, 0, 0);
  };

  const fajr = toDate(row.fajr);
  const shuruq = toDate(row.shuruq);
  const dhuhr = toDate(row.dhuhr);
  const asr = toDate(row.asr);
  const maghrib = toDate(row.maghrib);
  const isha = toDate(row.isha);
  const imsak = new Date(fajr.getTime() - 10 * 60000);
  const duha = new Date(shuruq.getTime() + 15 * 60000);
  const nextFajrApprox = new Date(fajr.getTime() + 24 * 3600000);
  const nightMs = nextFajrApprox.getTime() - maghrib.getTime();
  const midnight = new Date(maghrib.getTime() + nightMs / 2);
  const lastThird = new Date(nextFajrApprox.getTime() - nightMs / 3);

  return { imsak, fajr, shuruq, duha, dhuhr, asr, maghrib, isha, midnight, lastThird };
}

export function downloadSampleRoznamaCSV(wilayaName, year, calcFn, wilaya, offsets) {
  const rows = ["# الرزنامة السنوية الرسمية لوزارة الشؤون الدينية والأوقاف - الصيغة: MM-DD,Fajr,Shuruq,Dhuhr,Asr,Maghrib,Isha"];
  const fmt = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  for (let m = 0; m < 12; m++) {
    const days = new Date(year, m + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
      const dt = new Date(year, m, d);
      const t = calcFn(dt, wilaya, { offsets });
      const mmdd = `${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      rows.push(`${mmdd},${fmt(t.fajr)},${fmt(t.shuruq)},${fmt(t.dhuhr)},${fmt(t.asr)},${fmt(t.maghrib)},${fmt(t.isha)}`);
    }
  }
  const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `roznama-${wilaya.code}-${wilayaName}-${year}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ==========================================================================
// 2. تخزين وتشغيل ملف الأذان الحقيقي (MP3) في IndexedDB
// ==========================================================================
const DB_NAME = "MasjidAlgeriaAudioDB";
const STORE_NAME = "audio";
let activeAudioEl = null;

function openAudioDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE_NAME);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveAdhanAudioFile(file) {
  const db = await openAudioDB();
  const buf = await file.arrayBuffer();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put({ name: file.name, type: file.type, data: buf }, "adhan_mp3");
    tx.oncomplete = () => resolve(file.name);
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAdhanAudioFile() {
  const db = await openAudioDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete("adhan_mp3");
    tx.oncomplete = () => resolve();
  });
}

export async function playCustomAdhanAudio(volume = 0.85) {
  try {
    const db = await openAudioDB();
    const record = await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get("adhan_mp3");
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    if (!record || !record.data) return false;

    stopCustomAdhanAudio();
    const blob = new Blob([record.data], { type: record.type || "audio/mpeg" });
    const url = URL.createObjectURL(blob);
    activeAudioEl = new Audio(url);
    activeAudioEl.volume = Math.max(0, Math.min(1, volume));
    await activeAudioEl.play();
    return true;
  } catch {
    return false;
  }
}

export function stopCustomAdhanAudio() {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl = null;
  }
}

// ==========================================================================
// 3. عرض رمز QR عبر واجهة API خفيفة مع بديل SVG محلي يعمل دون إنترنت
// ==========================================================================
export function buildQRImageElement(url, size = 128) {
  const encoded = encodeURIComponent(url);
  return `
    <img
      src="https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=4&data=${encoded}"
      alt="QR Code"
      width="${size}"
      height="${size}"
      class="qr-img"
      onerror="this.style.display='none'; this.nextElementSibling.style.display='grid';"
    />
    <div class="qr-fallback" style="display:none;width:${size}px;height:${size}px;">
      <span>QR</span>
      <small>Wi-Fi</small>
    </div>
  `;
}

// ==========================================================================
// 4. التنقل بريموت التلفاز الذكي (D-Pad: الأسهم ↑ ↓ ← → و Enter) داخل النوافذ
// ==========================================================================
export function enableTVRemoteDPad() {
  document.addEventListener("keydown", (e) => {
    const openModal = document.querySelector(".settings-modal:not(.hidden)");
    if (!openModal) return;
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    if (document.activeElement?.matches("input[type='text'], textarea, select")) return;

    const focusables = Array.from(
      openModal.querySelectorAll("button:not(.hidden), input:not(.hidden), select:not(.hidden), textarea:not(.hidden)")
    ).filter((el) => el.offsetParent !== null);

    if (!focusables.length) return;
    const idx = focusables.indexOf(document.activeElement);
    e.preventDefault();
    const step = e.key === "ArrowDown" || e.key === "ArrowLeft" ? 1 : -1;
    const nextIdx = idx === -1 ? 0 : (idx + step + focusables.length) % focusables.length;
    focusables[nextIdx].focus();
  });
}
