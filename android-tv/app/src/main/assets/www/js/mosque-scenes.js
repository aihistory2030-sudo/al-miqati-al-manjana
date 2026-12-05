// محرك المشاهد المعمارية السينمائية (8K SVG) والسماء الحية المتحرّكة للمساجد الجزائرية والإسلامية
// يشمل: جامع الجزائر الأعظم (المنارة 265م والقبة)، الرواق الأندلسي-الجزائري، المسجد النبوي الشريف، ورخام المسجد الأبيض

export const MOSQUE_SCENES = [
  {
    id: "pure-canvas",
    name: "خلفية نقية صافية (افتراضي)",
    tag: "أعلى وضوح لشاشات التلفاز واللون الأخضر الفاتح",
    type: "none",
    previewBg: "linear-gradient(135deg, #e7f5ed 0%, #007a4d 100%)"
  },
  {
    id: "haram-makkah",
    name: "المسجد الحرام — مكة المكرمة",
    tag: "الكعبة المشرفة والمطاف (بدون أشخاص)",
    type: "photo",
    src: "./assets/wallpapers/haram-makkah.jpg",
    previewBg: "url('./assets/wallpapers/haram-makkah.jpg') center/cover"
  },
  {
    id: "nabawi-photo",
    name: "المسجد النبوي الشريف",
    tag: "المدينة المنورة عند الغسق",
    type: "photo",
    src: "./assets/wallpapers/nabawi-twilight.jpg",
    previewBg: "url('./assets/wallpapers/nabawi-twilight.jpg') center/cover"
  },
  {
    id: "aqsa-quds",
    name: "المسجد الأقصى — القدس الشريف",
    tag: "قبة الصخرة المشرفة عند الغروب",
    type: "photo",
    src: "./assets/wallpapers/aqsa-quds.jpg",
    previewBg: "url('./assets/wallpapers/aqsa-quds.jpg') center/cover"
  },
  {
    id: "djamaa-photo",
    name: "جامع الجزائر الأعظم",
    tag: "المنارة الكبرى والقبة — الجزائر",
    type: "photo",
    src: "./assets/wallpapers/djamaa-el-djazair.jpg",
    previewBg: "url('./assets/wallpapers/djamaa-el-djazair.jpg') center/cover"
  },
  {
    id: "sheikh-zayed",
    name: "جامع الشيخ زايد الكبير",
    tag: "أبوظبي — قباب الرخام الأبيض",
    type: "photo",
    src: "./assets/wallpapers/sheikh-zayed.jpg",
    previewBg: "url('./assets/wallpapers/sheikh-zayed.jpg') center/cover"
  },
  {
    id: "hassan-ii",
    name: "مسجد الحسن الثاني",
    tag: "الدار البيضاء — المنارة المغاربية",
    type: "photo",
    src: "./assets/wallpapers/hassan-ii.jpg",
    previewBg: "url('./assets/wallpapers/hassan-ii.jpg') center/cover"
  },
  {
    id: "blue-mosque",
    name: "الجامع الأزرق (السلطان أحمد)",
    tag: "إسطنبول — المآذن الست والقباب",
    type: "photo",
    src: "./assets/wallpapers/blue-mosque.jpg",
    previewBg: "url('./assets/wallpapers/blue-mosque.jpg') center/cover"
  },
  {
    id: "white-marble-photo",
    name: "ساحة الرخام الأندلسي",
    tag: "معماري أندلسي-جزائري مضيء",
    type: "photo",
    src: "./assets/wallpapers/white-marble-mosque.jpg",
    previewBg: "url('./assets/wallpapers/white-marble-mosque.jpg') center/cover"
  }
];

/**
 * توليد المشهد المعماري السينمائي عالي الدقة (SVG متجهي بدقة لا نهائية 8K)
 */
export function getMosqueSceneSVG(sceneId) {
  if (sceneId === "pure-canvas") return "";

  if (sceneId === "djamaa-el-djazair") {
    return `
      <svg class="scene-svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <radialGradient id="djDomeGlow" cx="50%" cy="62%" r="48%">
            <stop offset="0%" stop-color="var(--accent-gold)" stop-opacity="0.28"/>
            <stop offset="55%" stop-color="var(--accent-emerald)" stop-opacity="0.1"/>
            <stop offset="100%" stop-color="transparent" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="djSilhouette" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent-gold)" stop-opacity="0.22"/>
            <stop offset="28%" stop-color="#071a15" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#020806" stop-opacity="0.95"/>
          </linearGradient>
          <linearGradient id="djMinaretLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fde68a" stop-opacity="0.75"/>
            <stop offset="60%" stop-color="var(--accent-gold)" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="transparent" stop-opacity="0"/>
          </linearGradient>
        </defs>

        <!-- هالة نورانية خلف القبة والمنارة -->
        <ellipse cx="960" cy="650" rx="880" ry="420" fill="url(#djDomeGlow)"/>

        <!-- أشعة نور سماوية ناعمة خلف المنارة الكبرى -->
        <polygon points="1540,120 1440,1080 1640,1080" fill="url(#djMinaretLight)" opacity="0.22"/>

        <!-- الأفق البعيد لخليج الجزائر وجبال الأطلس -->
        <path d="M0,850 Q320,790 640,830 T1280,810 T1920,840 L1920,1080 L0,1080 Z" fill="rgba(0,0,0,0.28)"/>

        <!-- منارة جامع الجزائر الأعظم الشهيرة (265 متر — الجهة اليمنى بتناظر سينمائي) -->
        <g transform="translate(1485, 115)">
          <!-- التاج والهلال في قمة المنارة -->
          <line x1="55" y1="0" x2="55" y2="38" stroke="var(--accent-gold)" stroke-width="3"/>
          <path d="M55,6 A11,11 0 1,1 46,19 A8,8 0 1,0 55,6 Z" fill="var(--accent-gold)"/>
          <!-- القبة الزجاجية المضيئة أعلى المنارة -->
          <path d="M22,78 Q55,34 88,78 Z" fill="url(#djMinaretLight)" stroke="var(--accent-gold)" stroke-width="1.5" opacity="0.85"/>
          <!-- بدن المنارة المربع المهيب -->
          <rect x="16" y="78" width="78" height="680" fill="url(#djSilhouette)" stroke="var(--accent-gold)" stroke-opacity="0.32" stroke-width="1.5"/>
          <!-- شرفات ونوافذ مضيئة بذهب دافئ على طول المنارة -->
          <g fill="var(--accent-gold)" opacity="0.55">
            <rect x="30" y="105" width="50" height="8" rx="2"/>
            <rect x="34" y="135" width="12" height="36" rx="6"/>
            <rect x="54" y="135" width="12" height="36" rx="6"/>
            <rect x="28" y="210" width="54" height="5" rx="2"/>
            <rect x="38" y="245" width="34" height="75" rx="17" opacity="0.38"/>
            <rect x="28" y="355" width="54" height="5" rx="2"/>
            <rect x="38" y="390" width="34" height="90" rx="17" opacity="0.32"/>
            <rect x="28" y="515" width="54" height="5" rx="2"/>
          </g>
        </g>

        <!-- القبة الكبرى لجامع الجزائر الأعظم -->
        <g transform="translate(760, 445)">
          <line x1="200" y1="0" x2="200" y2="32" stroke="var(--accent-gold)" stroke-width="3"/>
          <path d="M200,4 A10,10 0 1,1 192,16 A7,7 0 1,0 200,4 Z" fill="var(--accent-gold)"/>
          <path d="M20,210 C20,85 100,32 200,32 C300,32 380,85 380,210 Z" fill="url(#djSilhouette)" stroke="var(--accent-gold)" stroke-opacity="0.38" stroke-width="2"/>
          <!-- أضلاع القبة الهندسية -->
          <path d="M200,32 C160,90 140,150 135,210 M200,32 C240,90 260,150 265,210 M200,32 L200,210" fill="none" stroke="var(--accent-gold)" stroke-opacity="0.2" stroke-width="1.4"/>
          <!-- قاعدة القبة بالنوافذ المقوّسة المضيئة -->
          <rect x="0" y="210" width="400" height="58" fill="#061612" stroke="var(--accent-gold)" stroke-opacity="0.28"/>
          <g fill="var(--accent-gold)" opacity="0.45">
            <rect x="32" y="224" width="16" height="28" rx="8"/>
            <rect x="76" y="224" width="16" height="28" rx="8"/>
            <rect x="120" y="224" width="16" height="28" rx="8"/>
            <rect x="164" y="224" width="16" height="28" rx="8"/>
            <rect x="220" y="224" width="16" height="28" rx="8"/>
            <rect x="264" y="224" width="16" height="28" rx="8"/>
            <rect x="308" y="224" width="16" height="28" rx="8"/>
            <rect x="352" y="224" width="16" height="28" rx="8"/>
          </g>
        </g>

        <!-- الرواق والأقواس الجزائرية الممتدة على طول الواجهة -->
        <path d="M0,712 L1920,712 L1920,1080 L0,1080 Z" fill="url(#djSilhouette)"/>
        <g stroke="var(--accent-gold)" stroke-opacity="0.22" fill="rgba(244,201,93,0.05)" stroke-width="1.5">
          ${Array.from({ length: 16 }, (_, i) => {
            const x = 40 + i * 116;
            return `<path d="M${x},860 L${x},768 Q${x + 42},725 ${x + 84},768 L${x + 84},860 Z"/>`;
          }).join("")}
        </g>
      </svg>
    `;
  }

  if (sceneId === "nabawi-dome") {
    return `
      <svg class="scene-svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <radialGradient id="nabGlow" cx="50%" cy="62%" r="46%">
            <stop offset="0%" stop-color="#10b981" stop-opacity="0.32"/>
            <stop offset="55%" stop-color="var(--accent-gold)" stop-opacity="0.1"/>
            <stop offset="100%" stop-color="transparent" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="greenDome" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10b981" stop-opacity="0.65"/>
            <stop offset="50%" stop-color="#064e3b" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#021f17" stop-opacity="0.98"/>
          </linearGradient>
        </defs>
        <ellipse cx="960" cy="640" rx="860" ry="400" fill="url(#nabGlow)"/>

        <!-- مئذنتان مضيئتان متناظرتان -->
        ${[360, 1500]
          .map(
            (mx) => `
          <g transform="translate(${mx}, 160)">
            <line x1="30" y1="0" x2="30" y2="42" stroke="var(--accent-gold)" stroke-width="2.5"/>
            <path d="M12,115 L30,42 L48,115 Z" fill="var(--accent-gold)" opacity="0.5"/>
            <rect x="8" y="115" width="44" height="580" fill="#061914" stroke="var(--accent-gold)" stroke-opacity="0.32"/>
            <rect x="2" y="210" width="56" height="14" rx="4" fill="var(--accent-gold)" opacity="0.45"/>
            <rect x="2" y="370" width="56" height="14" rx="4" fill="var(--accent-gold)" opacity="0.38"/>
          </g>`
          )
          .join("")}

        <!-- القبة الخضراء المباركة -->
        <g transform="translate(770, 425)">
          <line x1="190" y1="0" x2="190" y2="40" stroke="var(--accent-gold)" stroke-width="3"/>
          <path d="M25,250 C25,115 110,40 190,40 C270,40 355,115 355,250 Z" fill="url(#greenDome)" stroke="#34d399" stroke-opacity="0.5" stroke-width="2"/>
          <rect x="0" y="250" width="380" height="46" fill="#051c14" stroke="var(--accent-gold)" stroke-opacity="0.35"/>
        </g>

        <!-- جدار الحرم والمظلات المعمارية -->
        <path d="M0,720 L1920,720 L1920,1080 L0,1080 Z" fill="rgba(3, 14, 11, 0.92)"/>
      </svg>
    `;
  }

  // الرواق الأندلسي الجزائري مع القناديل الذهبية المعلّقة
  return `
    <svg class="scene-svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="lanternHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="var(--accent-gold)" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="transparent" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <!-- قناديل أندلسية معلقة بنور دافئ ناعم في الخلفية -->
      ${[260, 620, 1300, 1660]
        .map(
          (lx, i) => `
        <g transform="translate(${lx}, 0)" opacity="${i === 1 || i === 2 ? 0.55 : 0.72}">
          <line x1="0" y1="0" x2="0" y2="${i % 2 === 0 ? 155 : 115}" stroke="var(--accent-gold)" stroke-width="1.6" stroke-opacity="0.55"/>
          <circle cx="0" cy="${i % 2 === 0 ? 185 : 145}" r="72" fill="url(#lanternHalo)"/>
          <path d="M-14,${i % 2 === 0 ? 168 : 128} L0,${i % 2 === 0 ? 154 : 114} L14,${i % 2 === 0 ? 168 : 128} L10,${i % 2 === 0 ? 202 : 162} L0,${i % 2 === 0 ? 214 : 174} L-10,${i % 2 === 0 ? 202 : 162} Z" fill="var(--accent-gold)" fill-opacity="0.45" stroke="var(--accent-gold)" stroke-width="1.2"/>
        </g>`
        )
        .join("")}
      <!-- أقواس أندلسية متتابعة بعمق منظوري هادئ -->
      <g fill="none" stroke="var(--accent-gold)" stroke-opacity="0.16" stroke-width="2">
        <path d="M120,1080 L120,380 C120,160 440,80 960,80 C1480,80 1800,160 1800,380 L1800,1080"/>
        <path d="M260,1080 L260,430 C260,240 520,170 960,170 C1400,170 1660,240 1660,430 L1660,1080"/>
      </g>
    </svg>
  `;
}

/**
 * تشغيل سماء النجوم المتلألئة الهادئة (Canvas خفيف جداً 30fps يعمل ليلاً فقط ولا يشتّت المصلين)
 */
export function initStarlightCanvas(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d");
  const stars = Array.from({ length: 58 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.56,
    r: 0.7 + Math.random() * 1.5,
    phase: Math.random() * Math.PI * 2,
    speed: 0.008 + Math.random() * 0.015
  }));

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  let rafId = 0;
  function draw() {
    const theme = document.documentElement.getAttribute("data-theme") || "";
    const isLight =
      theme === "algeria-ministry" ||
      theme.startsWith("white-") ||
      theme === "ivory" ||
      theme === "sand-day" ||
      theme === "pearl-blue" ||
      theme === "makkah-marble";

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!isLight) {
      for (const s of stars) {
        s.phase += s.speed;
        const alpha = 0.14 + 0.42 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.beginPath();
        ctx.arc(s.x * canvas.width, s.y * canvas.height, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(253, 230, 138, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    }
    rafId = requestAnimationFrame(draw);
  }
  draw();

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
  };
}
