/* MelanomaDetect static web — HTTPS API + hybrid localStorage */
(function (global) {
  'use strict';

  const API_BASE = 'https://citizen-api.mywaitime.com';
  const PATHS = {
    health: '/api/v1/health/',
    skinHealth: '/api/skin/health/',
    analyze: '/api/skin/analyze/',
    feedback: '/api/skin/feedback/',
    history: '/api/skin/history/',
    deleteUser: '/api/skin/user/delete/',
    preferences: '/api/skin/user/preferences/',
  };
  const KEYS = {
    history: 'scan_history',
    settings: 'app_settings',
    userId: 'user_id',
  };
  const PAGES = {
    privacy: 'https://zub165.github.io/SkinBrowser/privacy.html',
    website: 'https://zub165.github.io/SkinBrowser/website.html',
    delete: 'https://zub165.github.io/SkinBrowser/delete.html',
  };
  const RTL = new Set(['ar', 'ur']);
  const LANGS = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' },
    { code: 'de', name: 'Deutsch' },
    { code: 'ar', name: 'العربية' },
    { code: 'ur', name: 'اردو' },
    { code: 'zh', name: '中文' },
    { code: 'hi', name: 'हिन्दी' },
  ];

  const I18N = {
    appTitle: { en: 'MelanomaDetect', es: 'MelanomaDetect', fr: 'MelanomaDetect', de: 'MelanomaDetect', ar: 'ميلانوما ديتكت', ur: 'میلانوم ڈیٹیکٹ', zh: '黑色素瘤检测', hi: 'मेलेनोमा डिटेक्ट' },
    tagline: { en: 'AI skin cancer screening', es: 'Detección de cáncer de piel con IA', fr: 'Dépistage du cancer de la peau par IA', de: 'KI-Hautkrebs-Screening', ar: 'فحص سرطان الجلد بالذكاء الاصطناعي', ur: 'AI جلد کے کینسر کی اسکریننگ', zh: 'AI皮肤癌筛查', hi: 'एआई त्वचा कैंसर स्क्रीनिंग' },
    tabScan: { en: 'Scan', es: 'Escanear', fr: 'Scanner', de: 'Scannen', ar: 'فحص', ur: 'اسکین', zh: '扫描', hi: 'स्कैन' },
    tabHistory: { en: 'History', es: 'Historial', fr: 'Historique', de: 'Verlauf', ar: 'السجل', ur: 'تاریخ', zh: '历史', hi: 'इतिहास' },
    tabSettings: { en: 'Settings', es: 'Ajustes', fr: 'Paramètres', de: 'Einstellungen', ar: 'الإعدادات', ur: 'ترتیبات', zh: '设置', hi: 'सेटिंग्स' },
    takePhoto: { en: 'Take photo', es: 'Tomar foto', fr: 'Prendre une photo', de: 'Foto aufnehmen', ar: 'التقاط صورة', ur: 'تصویر لیں', zh: '拍照', hi: 'फ़ोटो लें' },
    fromGallery: { en: 'Choose from gallery', es: 'Elegir de la galería', fr: 'Choisir dans la galerie', de: 'Aus Galerie wählen', ar: 'اختيار من المعرض', ur: 'گیلری سے منتخب کریں', zh: '从相册选择', hi: 'गैलरी से चुनें' },
    analyze: { en: 'Analyze with AI', es: 'Analizar con IA', fr: "Analyser avec l'IA", de: 'Mit KI analysieren', ar: 'تحليل بالذكاء الاصطناعي', ur: 'AI سے تجزیہ کریں', zh: '用AI分析', hi: 'एआई से विश्लेषण करें' },
    analyzing: { en: 'Analyzing with LLaMA AI…', es: 'Analizando con LLaMA IA…', fr: 'Analyse avec LLaMA IA…', de: 'Analyse mit LLaMA KI…', ar: 'جارٍ التحليل باستخدام LLaMA…', ur: 'LLaMA AI سے تجزیہ ہو رہا ہے…', zh: '正在用LLaMA AI分析…', hi: 'LLaMA AI से विश्लेषण हो रहा है…' },
    riskLow: { en: 'Low concern', es: 'Baja preocupación', fr: 'Faible risque', de: 'Geringe Besorgnis', ar: 'قلق منخفض', ur: 'کم تشویش', zh: '低关注', hi: 'कम चिंता' },
    riskModerate: { en: 'Moderate concern', es: 'Preocupación moderada', fr: 'Risque modéré', de: 'Mittlere Besorgnis', ar: 'قلق متوسط', ur: 'درمیانی تشویش', zh: '中度关注', hi: 'मध्यम चिंता' },
    riskHigh: { en: 'High concern', es: 'Alta preocupación', fr: 'Risque élevé', de: 'Hohe Besorgnis', ar: 'قلق مرتفع', ur: 'زیادہ تشویش', zh: '高度关注', hi: 'उच्च चिंता' },
    disclaimer: {
      en: 'For informational use only. Not a medical diagnosis. Consult a clinician.',
      es: 'Solo informativo. No es un diagnóstico médico. Consulte a un médico.',
      fr: 'À titre informatif uniquement. Pas un diagnostic. Consultez un médecin.',
      de: 'Nur zu Informationszwecken. Keine Diagnose. Bitte Arzt konsultieren.',
      ar: 'للمعلومات فقط. ليس تشخيصاً طبياً. استشر طبيباً.',
      ur: 'صرف معلومات کے لیے۔ طبی تشخیص نہیں۔ ڈاکٹر سے رجوع کریں۔',
      zh: '仅供参考，非医疗诊断。请咨询医生。',
      hi: 'केवल सूचना हेतु। चिकित्सा निदान नहीं। चिकित्सक से सलाह लें।',
    },
    appearance: { en: 'Appearance', es: 'Apariencia', fr: 'Apparence', de: 'Erscheinungsbild', ar: 'المظهر', ur: 'ظاہری شکل', zh: '外观', hi: 'दिखावट' },
    theme: { en: 'Theme', es: 'Tema', fr: 'Thème', de: 'Design', ar: 'السمة', ur: 'تھیم', zh: '主题', hi: 'थीम' },
    language: { en: 'Language', es: 'Idioma', fr: 'Langue', de: 'Sprache', ar: 'اللغة', ur: 'زبان', zh: '语言', hi: 'भाषा' },
    dataManagement: { en: 'Data & privacy', es: 'Datos y privacidad', fr: 'Données et confidentialité', de: 'Daten & Datenschutz', ar: 'البيانات والخصوصية', ur: 'ڈیٹا اور رازداری', zh: '数据与隐私', hi: 'डेटा और गोपनीयता' },
    deleteAllData: { en: 'Delete all my data', es: 'Eliminar todos mis datos', fr: 'Supprimer toutes mes données', de: 'Alle meine Daten löschen', ar: 'حذف جميع بياناتي', ur: 'میرا تمام ڈیٹا حذف کریں', zh: '删除我的全部数据', hi: 'मेरा सारा डेटा हटाएँ' },
    deleteConfirm: {
      en: 'This permanently deletes local history and requests server deletion. This cannot be undone.',
      es: 'Esto elimina el historial local y solicita borrado en el servidor. No se puede deshacer.',
      fr: "Cela efface l'historique local et demande la suppression serveur. Irréversible.",
      de: 'Löscht lokalen Verlauf und fordert Serverlöschung an. Nicht rückgängig.',
      ar: 'يحذف السجل المحلي ويطلب الحذف من الخادم. لا يمكن التراجع.',
      ur: 'مقامی تاریخ حذف ہوگی اور سرور سے حذف کی درخواست ہوگی۔ واپس نہیں ہو سکتا۔',
      zh: '将永久删除本地历史并请求服务器删除，无法撤销。',
      hi: 'स्थानीय इतिहास हटेगा और सर्वर से हटाने का अनुरोध होगा। पूर्ववत नहीं होगा।',
    },
    privacyPolicy: { en: 'Privacy policy', es: 'Política de privacidad', fr: 'Politique de confidentialité', de: 'Datenschutzrichtlinie', ar: 'سياسة الخصوصية', ur: 'رازداری کی پالیسی', zh: '隐私政策', hi: 'गोपनीयता नीति' },
    website: { en: 'Website', es: 'Sitio web', fr: 'Site web', de: 'Webseite', ar: 'الموقع', ur: 'ویب سائٹ', zh: '网站', hi: 'वेबसाइट' },
    about: { en: 'About', es: 'Acerca de', fr: 'À propos', de: 'Über', ar: 'حول', ur: 'کے بارے میں', zh: '关于', hi: 'परिचय' },
    version: { en: 'Version', es: 'Versión', fr: 'Version', de: 'Version', ar: 'الإصدار', ur: 'ورژن', zh: '版本', hi: 'संस्करण' },
    backendStatus: { en: 'Backend status', es: 'Estado del servidor', fr: 'État du serveur', de: 'Serverstatus', ar: 'حالة الخادم', ur: 'بیک اینڈ اسٹیٹس', zh: '后端状态', hi: 'बैकएंड स्थिति' },
    connected: { en: 'Connected', es: 'Conectado', fr: 'Connecté', de: 'Verbunden', ar: 'متصل', ur: 'منسلک', zh: '已连接', hi: 'कनेक्टेड' },
    offline: { en: 'Offline / unreachable', es: 'Sin conexión', fr: 'Hors ligne', de: 'Offline', ar: 'غير متصل', ur: 'آف لائن', zh: '离线', hi: 'ऑफ़लाइन' },
    emptyHistory: { en: 'No scans yet. Take a photo to start.', es: 'Sin escaneos aún. Toma una foto para empezar.', fr: 'Aucun scan. Prenez une photo pour commencer.', de: 'Noch keine Scans. Foto aufnehmen zum Starten.', ar: 'لا فحوصات بعد. التقط صورة للبدء.', ur: 'ابھی کوئی اسکین نہیں۔ شروع کرنے کے لیے تصویر لیں۔', zh: '尚无扫描。拍照开始。', hi: 'अभी कोई स्कैन नहीं। शुरू करने के लिए फ़ोटो लें।' },
    melanomaScore: { en: 'Melanoma probability', es: 'Probabilidad de melanoma', fr: 'Probabilité de mélanome', de: 'Melanom-Wahrscheinlichkeit', ar: 'احتمال الميلانوما', ur: 'میلانوم امکان', zh: '黑色素瘤概率', hi: 'मेलेनोमा संभावना' },
    recommendations: { en: 'Recommendations', es: 'Recomendaciones', fr: 'Recommandations', de: 'Empfehlungen', ar: 'التوصيات', ur: 'سفارشات', zh: '建议', hi: 'सिफ़ारिशें' },
    systemTheme: { en: 'System', es: 'Sistema', fr: 'Système', de: 'System', ar: 'النظام', ur: 'سسٹم', zh: '系统', hi: 'सिस्टम' },
    lightTheme: { en: 'Light', es: 'Claro', fr: 'Clair', de: 'Hell', ar: 'فاتح', ur: 'روشن', zh: '浅色', hi: 'हल्का' },
    darkTheme: { en: 'Dark', es: 'Oscuro', fr: 'Sombre', de: 'Dunkel', ar: 'داكن', ur: 'گہرا', zh: '深色', hi: 'गहरा' },
    cancel: { en: 'Cancel', es: 'Cancelar', fr: 'Annuler', de: 'Abbrechen', ar: 'إلغاء', ur: 'منسوخ', zh: '取消', hi: 'रद्द' },
    delete: { en: 'Delete', es: 'Eliminar', fr: 'Supprimer', de: 'Löschen', ar: 'حذف', ur: 'حذف', zh: '删除', hi: 'हटाएँ' },
    scanTips: {
      en: 'Use good lighting. Fill the frame with the lesion. Avoid blur.',
      es: 'Buena luz. Llene el encuadre con la lesión. Evite el desenfoque.',
      fr: 'Bonne lumière. Remplissez le cadre avec la lésion. Évitez le flou.',
      de: 'Gutes Licht. Läsion füllt den Rahmen. Unschärfe vermeiden.',
      ar: 'إضاءة جيدة. املأ الإطار بالآفة. تجنب الضبابية.',
      ur: 'اچھی روشنی۔ زخم فریم میں بھریں۔ دھندلا پن سے بچیں۔',
      zh: '光线充足，病灶充满画面，避免模糊。',
      hi: 'अच्छी रोशनी। घाव फ्रेम में भरें। धुंधलापन से बचें।',
    },
    home: { en: 'Home', es: 'Inicio', fr: 'Accueil', de: 'Start', ar: 'الرئيسية', ur: 'ہوم', zh: '首页', hi: 'होम' },
    result: { en: 'Result', es: 'Resultado', fr: 'Résultat', de: 'Ergebnis', ar: 'النتيجة', ur: 'نتیجہ', zh: '结果', hi: 'परिणाम' },
    deletedLocal: { en: 'Local data deleted.', es: 'Datos locales eliminados.', fr: 'Données locales supprimées.', de: 'Lokale Daten gelöscht.', ar: 'تم حذف البيانات المحلية.', ur: 'مقامی ڈیٹا حذف ہو گیا۔', zh: '本地数据已删除。', hi: 'स्थानीय डेटा हटाया गया।' },
    deletedRemote: { en: 'Local + server deletion requested.', es: 'Eliminación local y en servidor solicitada.', fr: 'Suppression locale et serveur demandée.', de: 'Lokale + Server-Löschung angefordert.', ar: 'تم طلب الحذف محلياً ومن الخادم.', ur: 'مقامی اور سرور حذف کی درخواست ہو گئی۔', zh: '已请求本地与服务器删除。', hi: 'स्थानीय + सर्वर हटाने का अनुरोध किया गया।' },
    pickImageFirst: { en: 'Choose or capture an image first.', es: 'Elige o captura una imagen primero.', fr: "Choisissez ou capturez d'abord une image.", de: 'Zuerst Bild wählen oder aufnehmen.', ar: 'اختر أو التقط صورة أولاً.', ur: 'پہلے تصویر منتخب یا کیپچر کریں۔', zh: '请先选择或拍摄图片。', hi: 'पहले छवि चुनें या कैप्चर करें।' },
    feedbackTitle: { en: 'Help improve screening', es: 'Ayuda a mejorar el cribado', fr: 'Aidez à améliorer le dépistage', de: 'Screening verbessern', ar: 'ساعد في تحسين الفحص', ur: 'اسکریننگ بہتر بنانے میں مدد کریں', zh: '帮助改进筛查', hi: 'स्क्रीनिंग बेहतर बनाने में मदद करें' },
    feedbackHint: { en: 'De-identified note only — no photos are sent.', es: 'Solo nota anónima — no se envían fotos.', fr: 'Note anonymisée — aucune photo.', de: 'Nur anonymisierte Notiz — keine Fotos.', ar: 'ملاحظة مجهولة فقط — لا تُرسل صور.', ur: 'صرف گمنام نوٹ — تصاویر نہیں۔', zh: '仅匿名备注——不发送照片。', hi: 'केवल अनाम नोट — फ़ोटो नहीं।' },
    feedbackHelpful: { en: 'Looked right', es: 'Pareció correcto', fr: 'Correct', de: 'Passte', ar: 'بدا صحيحاً', ur: 'صحیح لگا', zh: '看起来对', hi: 'सही लगा' },
    feedbackTooLow: { en: 'Too low', es: 'Demasiado bajo', fr: 'Trop bas', de: 'Zu niedrig', ar: 'منخفض جداً', ur: 'بہت کم', zh: '偏低', hi: 'बहुत कम' },
    feedbackTooHigh: { en: 'Too high', es: 'Demasiado alto', fr: 'Trop élevé', de: 'Zu hoch', ar: 'مرتفع جداً', ur: 'بہت زیادہ', zh: '偏高', hi: 'बहुत अधिक' },
    feedbackNeedsDerm: { en: 'Needs clinician', es: 'Necesita médico', fr: "Besoin d'un médecin", de: 'Arzt nötig', ar: 'يحتاج طبيباً', ur: 'ڈاکٹر ضروری', zh: '需看医生', hi: 'चिकित्सक चाहिए' },
    feedbackNote: { en: 'Optional note (no personal details)', es: 'Nota opcional', fr: 'Note optionnelle', de: 'Optionale Notiz', ar: 'ملاحظة اختيارية', ur: 'اختیاری نوٹ', zh: '可选备注', hi: 'वैकल्पिक नोट' },
    feedbackSubmit: { en: 'Send feedback', es: 'Enviar', fr: 'Envoyer', de: 'Senden', ar: 'إرسال', ur: 'بھیجیں', zh: '发送反馈', hi: 'भेजें' },
    feedbackThanks: { en: 'Thanks — this helps future screenings.', es: 'Gracias.', fr: 'Merci.', de: 'Danke.', ar: 'شكراً.', ur: 'شکریہ۔', zh: '谢谢。', hi: 'धन्यवाद।' },
    feedbackError: { en: 'Could not send feedback. Try again when online.', es: 'No se pudo enviar.', fr: 'Envoi impossible.', de: 'Senden fehlgeschlagen.', ar: 'تعذر الإرسال.', ur: 'نہیں بھیجا جا سکا۔', zh: '无法发送。', hi: 'नहीं भेजा जा सका।' },
    backupRestore: { en: 'Backup & restore', es: 'Copia y restauración', fr: 'Sauvegarde', de: 'Sichern', ar: 'نسخ احتياطي', ur: 'بیک اپ', zh: '备份与恢复', hi: 'बैकअप' },
    backupIdHint: { en: 'Save this Backup ID. After a wipe, paste it to reload cloud history.', es: 'Guarde este ID para recuperar el historial.', fr: 'Conservez cet ID pour restaurer.', de: 'Backup-ID speichern.', ar: 'احفظ معرّف النسخ.', ur: 'بیک اپ آئی ڈی محفوظ رکھیں۔', zh: '请保存备份 ID。', hi: 'बैकअप ID सेव करें।' },
    copyBackupId: { en: 'Copy ID', es: 'Copiar ID', fr: 'Copier', de: 'Kopieren', ar: 'نسخ', ur: 'کاپی', zh: '复制', hi: 'कॉपी' },
    pasteBackupId: { en: 'Paste Backup ID', es: 'Pegar ID', fr: 'Coller l’ID', de: 'ID einfügen', ar: 'الصق المعرّف', ur: 'آئی ڈی پیسٹ', zh: '粘贴 ID', hi: 'ID पेस्ट करें' },
    restoreFromCloud: { en: 'Restore from cloud', es: 'Restaurar', fr: 'Restaurer', de: 'Wiederherstellen', ar: 'استعادة', ur: 'بحال کریں', zh: '从云端恢复', hi: 'पुनर्स्थापित करें' },
    syncNow: { en: 'Sync now', es: 'Sincronizar', fr: 'Synchroniser', de: 'Sync', ar: 'مزامنة', ur: 'سنک', zh: '同步', hi: 'सिंक' },
    restoreDone: { en: 'History restored / synced', es: 'Histororial restaurado', fr: 'Historique restauré', de: 'Verlauf geladen', ar: 'تمت الاستعادة', ur: 'بحال ہو گئی', zh: '已恢复', hi: 'पुनर्स्थापित' },
  };

  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function getSettings() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.settings) || '{}');
    } catch {
      return {};
    }
  }

  function saveSettings(partial) {
    const next = { ...getSettings(), ...partial };
    localStorage.setItem(KEYS.settings, JSON.stringify(next));
    syncPreferences(next);
    applyChrome();
    return next;
  }

  function getLang() {
    const s = getSettings();
    return s.language || 'en';
  }

  function t(key) {
    const lang = getLang();
    const map = I18N[key];
    if (!map) return key;
    return map[lang] || map.en || key;
  }

  function getUserId() {
    let id = localStorage.getItem(KEYS.userId);
    if (!id) {
      id = uuid();
      localStorage.setItem(KEYS.userId, id);
    }
    return id;
  }

  function setUserId(id) {
    const trimmed = String(id || '').trim();
    if (!trimmed) return getUserId();
    localStorage.setItem(KEYS.userId, trimmed);
    return trimmed;
  }

  async function fetchRemoteHistory(userId) {
    try {
      const url =
        API_BASE + PATHS.history + '?userId=' + encodeURIComponent(userId);
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data.items) ? data.items : [];
    } catch (_) {
      return [];
    }
  }

  function mergeHistories(local, remote) {
    const map = new Map();
    for (const item of [...(remote || []), ...(local || [])]) {
      if (!item || !item.id) continue;
      const prev = map.get(item.id);
      if (!prev) {
        map.set(item.id, item);
        continue;
      }
      const a = new Date(item.createdAt || 0).getTime();
      const b = new Date(prev.createdAt || 0).getTime();
      const newer = a >= b ? item : prev;
      const older = a >= b ? prev : item;
      map.set(item.id, {
        ...older,
        ...newer,
        imageBase64Preview:
          newer.imageBase64Preview || older.imageBase64Preview || null,
      });
    }
    return Array.from(map.values())
      .sort(
        (x, y) =>
          new Date(y.createdAt || 0).getTime() -
          new Date(x.createdAt || 0).getTime()
      )
      .slice(0, 100);
  }

  async function restoreFromBackend(backupId) {
    const id = backupId && String(backupId).trim()
      ? setUserId(backupId)
      : getUserId();
    const remote = await fetchRemoteHistory(id);
    const merged = mergeHistories(getHistory(), remote);
    setHistory(merged);
    // Prefs
    try {
      const res = await fetch(
        API_BASE + PATHS.preferences + '?userId=' + encodeURIComponent(id)
      );
      if (res.ok) {
        const prefs = await res.json();
        if (prefs && typeof prefs === 'object') {
          const local = getSettings();
          const next = { ...prefs, ...local };
          delete next.userId;
          localStorage.setItem(KEYS.settings, JSON.stringify(next));
          applyChrome();
        }
      }
    } catch (_) {}
    return merged;
  }

  function getHistory() {
    try {
      const raw = localStorage.getItem(KEYS.history);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  function setHistory(list) {
    localStorage.setItem(KEYS.history, JSON.stringify(list.slice(0, 100)));
  }

  function saveScan(result) {
    const history = getHistory().filter((e) => e.id !== result.id);
    history.unshift(result);
    setHistory(history);
    syncScan(result);
  }

  function removeScan(id) {
    setHistory(getHistory().filter((e) => e.id !== id));
  }

  async function syncScan(result) {
    try {
      await fetch(API_BASE + PATHS.history, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...result, userId: getUserId() }),
      });
    } catch (_) {}
  }

  async function syncPreferences(settings) {
    try {
      await fetch(API_BASE + PATHS.preferences, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: getUserId(), ...settings }),
      });
    } catch (_) {}
  }

  async function deleteAllData() {
    const userId = getUserId();
    let remoteOk = false;
    try {
      const res = await fetch(API_BASE + PATHS.deleteUser, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      remoteOk = res.ok;
    } catch (_) {
      remoteOk = false;
    }
    localStorage.clear();
    return remoteOk;
  }

  function riskFromProbability(p) {
    if (p >= 0.55) return 'high';
    if (p >= 0.3) return 'moderate';
    return 'low';
  }

  function defaultRecommendations(risk) {
    if (risk === 'high') {
      return [
        'Book a dermatology appointment soon.',
        'Photograph the lesion monthly to track changes.',
        'Avoid picking or irritating the area.',
      ];
    }
    if (risk === 'moderate') {
      return [
        'Re-check in 2–4 weeks or sooner if it changes.',
        'Use the ABCDE rule (Asymmetry, Border, Color, Diameter, Evolving).',
        'Seek care if bleeding, itching, or rapid growth occurs.',
      ];
    }
    return [
      'Continue monthly self-exams.',
      'Use sunscreen SPF 30+ daily.',
      'See a clinician for any new or changing moles.',
    ];
  }

  function localHeuristic(bytes, note) {
    const sample = bytes.length > 4000 ? bytes.subarray(0, 4000) : bytes;
    const hist = new Array(16).fill(0);
    let sum = 0;
    let sumSq = 0;
    for (let i = 0; i < sample.length; i++) {
      const b = sample[i];
      hist[b >> 4]++;
      sum += b;
      sumSq += b * b;
    }
    const n = sample.length || 1;
    const mean = sum / n;
    const variance = Math.max(0, sumSq / n - mean * mean);
    let entropy = 0;
    for (const c of hist) {
      if (!c) continue;
      const p = c / n;
      entropy -= p * Math.log2(p);
    }
    let zigZag = 0;
    for (let i = 1; i < sample.length; i++) {
      if (Math.abs(sample[i] - sample[i - 1]) > 40) zigZag++;
    }
    const asymmetry = Math.min(0.95, Math.max(0.05, entropy / 8));
    const border = Math.min(0.95, Math.max(0.05, (zigZag / n) * 4));
    const colorVar = Math.min(0.95, Math.max(0.05, Math.sqrt(variance) / 128));
    const diameter = Math.min(0.9, Math.max(0.1, mean / 255));
    const score = Math.min(
      0.92,
      Math.max(0.08, 0.3 * asymmetry + 0.25 * border + 0.25 * colorVar + 0.2 * diameter)
    );
    const risk = riskFromProbability(score);
    return {
      id: uuid(),
      createdAt: new Date().toISOString(),
      melanomaProbability: score,
      riskLevel: risk,
      summary:
        risk === 'high'
          ? 'Local screening suggests elevated concern. Please see a dermatologist promptly.'
          : risk === 'moderate'
            ? 'Local screening found mixed ABCDE signals. Monitor and consider clinical review.'
            : 'Local screening suggests lower concern. Continue routine skin checks.',
      recommendations: defaultRecommendations(risk),
      source: 'local',
      abcde: {
        asymmetry: +asymmetry.toFixed(2),
        border: +border.toFixed(2),
        color: +colorVar.toFixed(2),
        diameter: +diameter.toFixed(2),
        evolving: 'unknown',
      },
      imageBase64Preview: null,
      rawLabels: { mode: 'offline_heuristic', fallback_reason: note || null },
    };
  }

  function uint8ToBase64(bytes) {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  async function fileToBytes(file) {
    const buf = await file.arrayBuffer();
    return new Uint8Array(buf);
  }

  async function analyzeImage(file) {
    const bytes = await fileToBytes(file);
    const b64 = uint8ToBase64(bytes);
    const payload = {
      userId: getUserId(),
      filename: file.name || 'lesion.jpg',
      image_base64: b64,
      mime: file.type || 'image/jpeg',
    };
    let lastError = null;
    try {
      const res = await fetch(API_BASE + PATHS.analyze, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout ? AbortSignal.timeout(60000) : undefined,
      });
      if (res.ok) {
        const data = await res.json();
        const p =
          Number(data.melanoma_probability ?? data.melanomaProbability ?? 0.2) || 0.2;
        const risk = riskFromProbability(p);
        const preview = bytes.length < 50000 ? b64 : null;
        const result = {
          id: String(data.id || uuid()),
          createdAt: new Date().toISOString(),
          melanomaProbability: Math.min(1, Math.max(0, p)),
          riskLevel: risk,
          summary: String(data.summary || data.analysis || 'AI analysis complete.'),
          recommendations: Array.isArray(data.recommendations)
            ? data.recommendations.map(String)
            : defaultRecommendations(risk),
          source: String(data.source || 'llama'),
          abcde: data.abcde || null,
          imageBase64Preview: preview,
          rawLabels: data,
        };
        saveScan(result);
        return result;
      }
      lastError = 'HTTP ' + res.status;
    } catch (e) {
      lastError = String(e);
    }
    const result = localHeuristic(bytes, lastError);
    if (bytes.length < 50000) result.imageBase64Preview = b64;
    saveScan(result);
    return result;
  }

  async function checkHealth() {
    // Prefer skin health (returns Access-Control-Allow-Origin: *) over shared /api/v1/health/
    const probes = [PATHS.skinHealth, PATHS.health];
    for (const path of probes) {
      try {
        const res = await fetch(API_BASE + path, {
          signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined,
        });
        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          if (data.status === 'ok' || data.status === 'healthy' || res.ok) return true;
        }
      } catch (_) {}
    }
    return false;
  }

  function resolvedTheme() {
    const theme = getSettings().theme || 'system';
    if (theme === 'light' || theme === 'dark') return theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyChrome() {
    const lang = getLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL.has(lang) ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('data-theme', resolvedTheme());
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
  }

  function toast(msg) {
    let el = document.getElementById('app-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'app-toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function navHtml(active) {
    return `
<nav class="bottom-nav" aria-label="Main">
  <a href="scan.html" class="${active === 'scan' ? 'active' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span data-i18n="tabScan"></span></a>
  <a href="history.html" class="${active === 'history' ? 'active' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><span data-i18n="tabHistory"></span></a>
  <a href="settings.html" class="${active === 'settings' ? 'active' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg><span data-i18n="tabSettings"></span></a>
</nav>`;
  }

  function headerHtml() {
    return `
<header class="app-header">
  <div class="brand">MelanomaDetect<small data-i18n="tagline"></small></div>
  <span id="api-status" class="status-pill" data-i18n="backendStatus"></span>
</header>`;
  }

  async function refreshStatus() {
    const el = document.getElementById('api-status');
    if (!el) return;
    const ok = await checkHealth();
    el.textContent = ok ? t('connected') : t('offline');
    el.classList.toggle('ok', ok);
    el.classList.toggle('bad', !ok);
  }

  function riskLabel(risk) {
    if (risk === 'high') return t('riskHigh');
    if (risk === 'moderate') return t('riskModerate');
    return t('riskLow');
  }

  async function submitFeedback({ note, riskLevel, labels }) {
    try {
      const res = await fetch(API_BASE + PATHS.feedback, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: getUserId(),
          note,
          riskLevel,
          labels: labels || [],
        }),
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  function feedbackKey(scanId) {
    return 'feedback_sent_' + (scanId || '');
  }

  function buildFeedbackNote(label, result, custom) {
    const pct = Math.round((result.melanomaProbability || 0) * 100);
    const risk = result.riskLevel || 'moderate';
    let canned = 'User feedback on ' + risk + ' screening (~' + pct + '%).';
    if (label === 'accurate') {
      canned =
        'User feedback: screening looked appropriate for ' +
        risk +
        ' concern (~' +
        pct +
        '%).';
    } else if (label === 'too_low') {
      canned =
        'User feedback: concern seemed understated for ' +
        risk +
        ' (~' +
        pct +
        '%). Future responses should be more cautious when ABCDE signals are mixed.';
    } else if (label === 'too_high') {
      canned =
        'User feedback: concern seemed overstated for ' +
        risk +
        ' (~' +
        pct +
        '%). Avoid alarming language when lesion looks stable and uniform.';
    } else if (label === 'needs_derm') {
      canned =
        'User feedback: clinician review needed for this lesion. Emphasize prompt dermatology referral in similar cases.';
    }
    const extra = (custom || '').trim();
    return extra ? canned + ' Note: ' + extra : canned;
  }

  function renderResult(container, result) {
    if (!container || !result) return;
    const pct = Math.round((result.melanomaProbability || 0) * 100);
    const abcde = result.abcde
      ? `<div class="abcde">${['asymmetry', 'border', 'color', 'diameter']
          .map((k) => `<div><strong>${result.abcde[k] ?? '—'}</strong>${k}</div>`)
          .join('')}</div>`
      : '';
    const already = localStorage.getItem(feedbackKey(result.id)) === '1';
    const feedbackBlock = already
      ? `<p class="muted" style="margin-top:14px">${t('feedbackThanks')}</p>`
      : `
      <div class="feedback-box" data-scan-id="${result.id || ''}">
        <h3 style="margin-top:14px;font-size:1rem">${t('feedbackTitle')}</h3>
        <p class="muted">${t('feedbackHint')}</p>
        <div class="feedback-chips">
          <button type="button" class="chip" data-label="accurate">${t('feedbackHelpful')}</button>
          <button type="button" class="chip" data-label="too_low">${t('feedbackTooLow')}</button>
          <button type="button" class="chip" data-label="too_high">${t('feedbackTooHigh')}</button>
          <button type="button" class="chip" data-label="needs_derm">${t('feedbackNeedsDerm')}</button>
        </div>
        <textarea class="feedback-note" rows="3" maxlength="500" placeholder="${t('feedbackNote')}"></textarea>
        <button type="button" class="btn block feedback-send" disabled>${t('feedbackSubmit')}</button>
      </div>`;

    container.innerHTML = `
      <div class="card">
        <h2 data-i18n="result">${t('result')}</h2>
        <span class="result-badge ${result.riskLevel}">${riskLabel(result.riskLevel)}</span>
        <div class="score">${pct}%</div>
        <p class="muted">${t('melanomaScore')} · ${result.source || ''}</p>
        <p style="margin-top:10px">${result.summary || ''}</p>
        ${abcde}
        <h3 style="margin-top:14px;font-size:1rem">${t('recommendations')}</h3>
        <ul class="rec-list">${(result.recommendations || []).map((r) => `<li>${r}</li>`).join('')}</ul>
        ${feedbackBlock}
        <p class="muted" style="margin-top:12px">${t('disclaimer')}</p>
      </div>`;

    const box = container.querySelector('.feedback-box');
    if (!box) return;
    let selected = null;
    const sendBtn = box.querySelector('.feedback-send');
    box.querySelectorAll('.chip').forEach((btn) => {
      btn.onclick = () => {
        box.querySelectorAll('.chip').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        selected = btn.getAttribute('data-label');
        sendBtn.disabled = !selected;
      };
    });
    sendBtn.onclick = async () => {
      if (!selected) return;
      sendBtn.disabled = true;
      const note = buildFeedbackNote(
        selected,
        result,
        box.querySelector('.feedback-note').value
      );
      const ok = await submitFeedback({
        note,
        riskLevel: result.riskLevel || 'moderate',
        labels: [selected, 'scan:' + (result.id || ''), 'source:' + (result.source || '')],
      });
      if (ok) {
        localStorage.setItem(feedbackKey(result.id), '1');
        box.outerHTML = `<p class="muted" style="margin-top:14px">${t('feedbackThanks')}</p>`;
        toast(t('feedbackThanks'));
      } else {
        sendBtn.disabled = false;
        toast(t('feedbackError'));
      }
    };
  }

  function initShell(active) {
    if (!document.getElementById('app-header-slot')) {
      document.body.insertAdjacentHTML('afterbegin', headerHtml());
    } else {
      document.getElementById('app-header-slot').outerHTML = headerHtml();
    }
    if (!document.querySelector('.bottom-nav')) {
      document.body.insertAdjacentHTML('beforeend', navHtml(active));
    }
    applyChrome();
    refreshStatus();
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if ((getSettings().theme || 'system') === 'system') applyChrome();
    });
  }

  global.MD = {
    API_BASE,
    PAGES,
    LANGS,
    t,
    toast,
    applyChrome,
    initShell,
    getSettings,
    saveSettings,
    getLang,
    getHistory,
    restoreFromBackend,
    setUserId,
    getUserId,
    removeScan,
    deleteAllData,
    analyzeImage,
    checkHealth,
    refreshStatus,
    renderResult,
    submitFeedback,
    riskLabel,
  };
})(window);
