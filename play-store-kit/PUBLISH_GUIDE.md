# دليل نشر تطبيق «المِيقَاتي · المَنجَانة» على متجر Google Play (Android TV)

تم تجهيز كل ما تحتاجه للنشر داخل مجلد `masjid-algeria-tv`:

## 1. الملفات الجاهزة لديك الآن
- **مشروع Android TV جاهز لـ `targetSdk 35`**: مجلد `android-tv/` (مع `WebViewAssetLoader` الآمن، بانر التلفاز `320×180`، الأيقونات بجميع المقاسات، دعم ريموت `D-Pad`، والتشغيل التلقائي عند الإقلاع `BootReceiver`).
- **الأيقونات والبانرات الرسمية للمتجر**: مجلد `play-store-kit/graphics/`:
  - `app-icon-512x512.png` (أيقونة المتجر 512×512)
  - `feature-graphic-1024x500.png` (الصورة الترويجية 1024×500)
  - `tv-banner-1280x720.png` (بانر Android TV الرسمي 1280×720)
- **لقطات شاشة 16:9 عالية الدقة**: مجلد `play-store-kit/screenshots/` (3 لقطات جاهزة للرفع مباشرة).
- **سياسة الخصوصية**: `play-store-kit/privacy-policy.html` (ارفعها على GitHub Pages أو Netlify وضع رابطها في المتجر).
- **نصوص المتجر (عربي / فرنسي / إنجليزي)**: `play-store-kit/STORE_LISTING_AR_FR_EN.md`.

---

## 2. خطوة بناء ملف `app-release.aab` الموقّع (بطريقتين)

### الطريقة الأسرع (دون تثبيت Android Studio — عبر GitHub Actions تلقائياً)
1. أنشئ مستودعاً جديداً على GitHub وارفع مجلد `masjid-algeria-tv` إليه.
2. الملف `.github/workflows/build-android-tv.yml` جاهز مسبقاً؛ سيبني لك تلقائياً:
   - `app-release.aab` (للنشر على Google Play Console)
   - `app-release.apk` (للتثبيت المباشر على تلفاز المسجد عبر USB)
3. أضف الأسرار الأربعة التالية في إعدادات مستودع GitHub (`Settings -> Secrets -> Actions`) ليخرج الملف موقّعاً وجاهزاً للرفع:
   - `KEYSTORE_BASE64` (مفتاح التوقيع مشفّر Base64)
   - `KEYSTORE_PASSWORD`
   - `KEY_ALIAS`
   - `KEY_PASSWORD`

### الطريقة الثانية (محلياً عبر Android Studio)
1. افتح مجلد `android-tv` داخل **Android Studio**.
2. من القائمة العلوية اختر: **Build → Generate Signed App Bundle or APK → Android App Bundle (`.aab`)**.
3. أنشئ مفتاح توقيع جديد (`Create new...`) واحتفظ به في مكان آمن.
4. ارفع ملف `app-release.aab` الناتج إلى **Google Play Console**.

---

## 3. خطوات الرفع على Google Play Console
1. أنشئ تطبيقاً جديداً باسم **«المِيقَاتي · المَنجَانة للمساجد»** (اللغة الأساسية: العربية).
2. انسخ النصوص من `STORE_LISTING_AR_FR_EN.md` وارفع الأيقونة والبانر ولقطات الشاشة.
3. من **Release → Setup → Advanced settings → Form factors** أضف **Android TV**.
4. أضف رابط صفحة `privacy-policy.html` في قسم **App content → Privacy policy**.
5. ارفع ملف `app-release.aab` وقدّم للمراجعة!
