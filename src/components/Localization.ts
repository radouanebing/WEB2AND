/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type LanguageCode = 'en' | 'ar' | 'fr';

export const translations = {
  en: {
    title: "Web2Android Studio Builder Pro",
    tagline: "Enterprise Web-to-Android Studio Conversion Engine",
    dashboard: "Dashboard",
    converterDesc: "Convert any React, Vue, HTML5, PWA or Ionic web project into a fully functional native Android Studio project with one click.",
    convert: "Convert Project",
    history: "Conversion History",
    aiCoach: "Conversations & AI Coach",
    settings: "Settings",
    diagnostics: "Environment Diagnostics",
    version: "Version",
    status: "Status",
    installed: "Installed",
    missing: "Missing",
    activeProject: "Active conversion wizard pipeline is active.",
    navDashboard: "Diagnostics Hub",
    navWizard: "Conversion Wizard",
    navHistory: "Local Build DB Logs",
    navSettings: "Device Configs",
    
    // Wizard steps
    step1: "Web Preset / package.json",
    step2: "Framework Detector",
    step3: "Android Configs",
    step4: "Firebase Hub",
    step5: "Branding Studio",
    step6: "Studio Compiler",

    // Actions
    back: "Back",
    next: "Next",
    cancel: "Cancel",
    executeBuild: "Execute Android Build",
    downloadProject: "Download Zip Package",
    
    // Step details
    selectPreset: "Select base Web Application template:",
    customPkg: "Or paste your web app package.json configuration here:",
    detecting: "Analyzing package structures...",
    detectorReport: "Framework Detector Report",
    detectedFramework: "Detected Framework Target",
    detectedBuild: "Output Build Script",
    detectedDir: "Web Assets Target Folder",
    appName: "Android App Name",
    packageName: "Package Name (reverse DNS)",
    targetSdk: "Android Target SDK API",
    useKotlin: "Integrate Native Kotlin",
    enableFirebase: "Equip Firebase Services",
    uploadGoogleService: "Import google-services.json details here:",
    iconDesigner: "Adaptive Launcher Icon Designer",
    splashDesigner: "Adaptive Android 12+ Splash Screens Editor",
    bgColor: "Background Hex Color",
    fgColor: "Foreground Symbol Color",
    iconSymbol: "Launcher Symbol",
    iconShape: "Launcher Icon Shape",
    logoText: "Splash Core Letters",
    splashTheme: "Splash Color Palette Scheme",
    
    // History
    noHistory: "No records found in conversions database. Complete a conversion in the compiler workspace to log builds description."
  },
  ar: {
    title: "مطور ويب٢أندرويد ستوديو برو",
    tagline: "محرك تحويل مشاريع الويب إلى مشاريع أندرويد ستوديو متكاملة",
    dashboard: "لوحة التحكم",
    converterDesc: "قم بتحويل أي مشروع ويب (رياكت، فيو، جافا سكريبت، أو أيونك) إلى مشروع أندرويد ستوديو حقيقي قابل للتثبيت بضغطة زر واحدة.",
    convert: "بدء تحويل مشروع",
    history: "سجلات العمليات",
    aiCoach: "مستشار الذكاء الاصطناعي",
    settings: "إعدادات البيئة",
    diagnostics: "فحص بيئة التطوير والأنظمة",
    version: "الإصدار",
    status: "الحالة",
    installed: "مُثبت",
    missing: "غير مُثبت",
    activeProject: "معالج تحويل المشاريع نشط حالياً.",
    navDashboard: "لوحة المؤشرات",
    navWizard: "معالج التحويل",
    navHistory: "سجلات قاعدة البيانات",
    navSettings: "محاكاة الأجهزة",
    
    // Wizard steps
    step1: "قوالب الويب / الحزمة",
    step2: "محلل بيئة الويب",
    step3: "تكوين الأندرويد",
    step4: "بوابة فايربيز",
    step5: "مرسم الهوية الكودية",
    step6: "مترجم البيئة الشامل",

    // Actions
    back: "الرجوع",
    next: "التالي",
    cancel: "إلغاء",
    executeBuild: "إطلاق مترجم أندرويد",
    downloadProject: "تحميل الحزمة البرمجية الكاملة",
    
    // Step details
    selectPreset: "اختر قالب الويب الأساسي:",
    customPkg: "أو الصق ملف package.json لتطبيقبك هنا:",
    detecting: "جاري تحليل هيكلة التطبيقات...",
    detectorReport: "تقرير الكشف وتحليل الهيكل",
    detectedFramework: "إطار عمل الويب المُكتشف",
    detectedBuild: "أمر بناء أصول الويب",
    detectedDir: "مجلد المخرجات المستهدف",
    appName: "اسم التطبيق بالأندرويد",
    packageName: "معرّف الحزمة (Package Name)",
    targetSdk: "مستوى الـ Android SDK المستهدف",
    useKotlin: "دمج لغة كوتلن البرمجية",
    enableFirebase: "تمكين خدمات فايربيز السحابية",
    uploadGoogleService: "أدخل محتويات ملف google-services.json:",
    iconDesigner: "مرسم أيقونة التطبيق التكيفية",
    splashDesigner: "محرر شاشات الاستهلال أندرويد ١٢+",
    bgColor: "لون الخلفية (Hex)",
    fgColor: "لون الرمز البرمجي",
    iconSymbol: "رمز الأيقونة",
    iconShape: "شكل الأيقونة",
    logoText: "الأحرف المركزية للاستهلال",
    splashTheme: "نسق ألوان شاشة الاستهلال",
    
    // History
    noHistory: "لم يتم العثور على سجلات سابقة في قاعدة البيانات. قم بإنهاء بناء وتعديل أول مشروع برمجى لإضافته تلقائياً."
  },
  fr: {
    title: "Web2Android Studio Builder Pro",
    tagline: "Moteur de Conversion d'Applications Web vers Android Studio",
    dashboard: "Tableau de Bord",
    converterDesc: "Convertissez n'importe quel projet web (React, Vue, HTML5, PWA ou Ionic) en un projet Android Studio natif entièrement fonctionnel en un clic.",
    convert: "Convertir Projet",
    history: "Historique des Builds",
    aiCoach: "Coach AI Mobile",
    settings: "Options & Variantes",
    diagnostics: "Diagnostics de l'Environnement",
    version: "Version",
    status: "Statut",
    installed: "Installé",
    missing: "Absent",
    activeProject: "Le pipeline de conversion active est en cours.",
    navDashboard: "Diagnostics",
    navWizard: "Convertisseur",
    navHistory: "Historique SQLite",
    navSettings: "Simulateurs",
    
    // Wizard steps
    step1: "Modèle / package.json",
    step2: "Détecteur Framework",
    step3: "Fichier de Configuration",
    step4: "Module Firebase",
    step5: "Studio d'Icônes",
    step6: "Compilateur Android",

    // Actions
    back: "Retour",
    next: "Suivant",
    cancel: "Annuler",
    executeBuild: "Compiler le Projet Web",
    downloadProject: "Télécharger l'Archive",
    
    // Step details
    selectPreset: "Sélectionnez un modèle d'application Web :",
    customPkg: "Ou collez le fichier package.json de votre application :",
    detecting: "Analyse en cours des modules...",
    detectorReport: "Rapport d'Analyse du Framework",
    detectedFramework: "Framework Web Détecté",
    detectedBuild: "Commande de Build Web",
    detectedDir: "Répertoire de Sortie Dist",
    appName: "Nom de l'App Android",
    packageName: "Nom de Package (Reverse DNS)",
    targetSdk: "Target SDK Android API",
    useKotlin: "Activer Support Kotlin",
    enableFirebase: "Ajouter Composants Firebase",
    uploadGoogleService: "Importer le contenu de google-services.json :",
    iconDesigner: "Concepteur de l'Icône Adaptive",
    splashDesigner: "Éditeur de l'Écran de Démarrage Splash",
    bgColor: "Couleur de Fond Hex",
    fgColor: "Couleur de Symbole",
    iconSymbol: "Symbole Central",
    iconShape: "Forme de l'Icône",
    logoText: "Lettres Centrales de Logo",
    splashTheme: "Schéma d'Écran Splash",
    
    // History
    noHistory: "Aucun enregistrement trouvé dans la base de données. Terminez un cycle de build pour enregistrer des projets."
  }
};
