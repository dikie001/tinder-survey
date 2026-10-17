/**
 * Multi-language translations for the survey
 */

export interface Translation {
  // Landing page
  limitedTime: string;
  heroTitle1: string;
  heroTitle2: string;
  heroDescription: string;
  chooseReward: string;
  tinderGold: string;
  cash: string;
  startSurvey: string;
  tinderByNumbers: string;
  tinderByNumbersDesc: string;
  activeUsers: string;
  swipesDaily: string;
  matchesDaily: string;
  countries: string;
  privacyPolicy: string;
  terms: string;
  officialSurvey: string;

  // Survey page
  experienceSurvey: string;
  questionOf: string;
  nextButton: string;
  backButton: string;
  submitSurvey: string;
  selectAnswer: string;
  enterAtLeast5: string;
  enterAtLeast20: string;
  selectAtLeastOne: string;
}

export const translations: Record<string, Translation> = {
  en: {
    limitedTime: "Limited Time Offer",
    heroTitle1: "Your Tinder Story",
    heroTitle2: "Earns You",
    heroDescription: "Tell us about your real Tinder experience. Answer all 8 questions — multiple choice, typed answers, and more — and claim your reward.",
    chooseReward: "Choose your reward:",
    tinderGold: "Tinder Gold",
    cash: "$29 Cash",
    startSurvey: "Start Survey",
    tinderByNumbers: "Tinder by the numbers",
    tinderByNumbersDesc: "Real data from the world's most popular dating app",
    activeUsers: "Active users\nworldwide",
    swipesDaily: "Swipes every single\nday",
    matchesDaily: "Matches made daily",
    countries: "Countries available in",
    privacyPolicy: "Privacy Policy",
    terms: "Terms",
    officialSurvey: "This is an official Tinder survey. Your data is secure and will not be shared.",
    experienceSurvey: "Experience Survey",
    questionOf: "Question {current} of {total}",
    nextButton: "Next →",
    backButton: "← Back",
    submitSurvey: "Submit Survey →",
    selectAnswer: "Please select an answer",
    enterAtLeast5: "Please enter at least 5 characters",
    enterAtLeast20: "Please enter at least 20 characters",
    selectAtLeastOne: "Please select at least one option",
  },

  id: {
    limitedTime: "Penawaran Terbatas",
    heroTitle1: "Cerita Tinder Anda",
    heroTitle2: "Dapat Hadiah",
    heroDescription: "Ceritakan pengalaman Tinder Anda yang nyata. Jawab 8 pertanyaan — pilihan ganda, jawaban tertulis, dan lainnya — dan klaim hadiah Anda.",
    chooseReward: "Pilih hadiah Anda:",
    tinderGold: "Tinder Gold",
    cash: "$29 Tunai",
    startSurvey: "Mulai Survei",
    tinderByNumbers: "Tinder dalam angka",
    tinderByNumbersDesc: "Data nyata dari aplikasi kencan paling populer di dunia",
    activeUsers: "Pengguna aktif\ndi seluruh dunia",
    swipesDaily: "Geseran setiap\nhari",
    matchesDaily: "Kecocokan per hari",
    countries: "Negara tersedia",
    privacyPolicy: "Kebijakan Privasi",
    terms: "Ketentuan",
    officialSurvey: "Ini adalah survei resmi Tinder. Data Anda aman dan tidak akan dibagikan.",
    experienceSurvey: "Survei Pengalaman",
    questionOf: "Pertanyaan {current} dari {total}",
    nextButton: "Berikutnya →",
    backButton: "← Kembali",
    submitSurvey: "Kirim Survei →",
    selectAnswer: "Silakan pilih jawaban",
    enterAtLeast5: "Silakan masukkan minimal 5 karakter",
    enterAtLeast20: "Silakan masukkan minimal 20 karakter",
    selectAtLeastOne: "Silakan pilih setidaknya satu opsi",
  },

  ms: {
    limitedTime: "Tawaran Masa Terhad",
    heroTitle1: "Kisah Tinder Anda",
    heroTitle2: "Dapat Ganjaran",
    heroDescription: "Beritahu kami tentang pengalaman Tinder sebenar anda. Jawab 8 soalan — pilihan berganda, jawapan bertulis, dan banyak lagi — dan tuntut ganjaran anda.",
    chooseReward: "Pilih ganjaran anda:",
    tinderGold: "Tinder Gold",
    cash: "$29 Tunai",
    startSurvey: "Mula Tinjauan",
    tinderByNumbers: "Tinder dalam angka",
    tinderByNumbersDesc: "Data sebenar dari aplikasi dating paling popular di dunia",
    activeUsers: "Pengguna aktif\ndi seluruh dunia",
    swipesDaily: "Swipe setiap\nhari",
    matchesDaily: "Match dibuat setiap hari",
    countries: "Negara tersedia",
    privacyPolicy: "Dasar Privasi",
    terms: "Terma",
    officialSurvey: "Ini adalah tinjauan rasmi Tinder. Data anda selamat dan tidak akan dikongsi.",
    experienceSurvey: "Tinjauan Pengalaman",
    questionOf: "Soalan {current} daripada {total}",
    nextButton: "Seterusnya →",
    backButton: "← Kembali",
    submitSurvey: "Hantar Tinjauan →",
    selectAnswer: "Sila pilih jawapan",
    enterAtLeast5: "Sila masukkan sekurang-kurangnya 5 aksara",
    enterAtLeast20: "Sila masukkan sekurang-kurangnya 20 aksara",
    selectAtLeastOne: "Sila pilih sekurang-kurangnya satu pilihan",
  },

  fr: {
    limitedTime: "Offre à Durée Limitée",
    heroTitle1: "Votre Histoire Tinder",
    heroTitle2: "Gagne des Récompenses",
    heroDescription: "Parlez-nous de votre vraie expérience Tinder. Répondez aux 8 questions — choix multiples, réponses écrites, et plus — et réclamez votre récompense.",
    chooseReward: "Choisissez votre récompense :",
    tinderGold: "Tinder Gold",
    cash: "29$ Argent",
    startSurvey: "Commencer l'Enquête",
    tinderByNumbers: "Tinder en chiffres",
    tinderByNumbersDesc: "Données réelles de l'application de rencontre la plus populaire au monde",
    activeUsers: "Utilisateurs actifs\ndans le monde",
    swipesDaily: "Swipes chaque\njour",
    matchesDaily: "Matchs par jour",
    countries: "Pays disponibles",
    privacyPolicy: "Politique de Confidentialité",
    terms: "Conditions",
    officialSurvey: "Ceci est une enquête officielle Tinder. Vos données sont sécurisées et ne seront pas partagées.",
    experienceSurvey: "Enquête d'Expérience",
    questionOf: "Question {current} sur {total}",
    nextButton: "Suivant →",
    backButton: "← Retour",
    submitSurvey: "Soumettre l'Enquête →",
    selectAnswer: "Veuillez sélectionner une réponse",
    enterAtLeast5: "Veuillez saisir au moins 5 caractères",
    enterAtLeast20: "Veuillez saisir au moins 20 caractères",
    selectAtLeastOne: "Veuillez sélectionner au moins une option",
  },

  es: {
    limitedTime: "Oferta por Tiempo Limitado",
    heroTitle1: "Tu Historia de Tinder",
    heroTitle2: "Gana Recompensas",
    heroDescription: "Cuéntanos sobre tu experiencia real en Tinder. Responde 8 preguntas — opción múltiple, respuestas escritas, y más — y reclama tu recompensa.",
    chooseReward: "Elige tu recompensa:",
    tinderGold: "Tinder Gold",
    cash: "$29 Efectivo",
    startSurvey: "Comenzar Encuesta",
    tinderByNumbers: "Tinder en números",
    tinderByNumbersDesc: "Datos reales de la aplicación de citas más popular del mundo",
    activeUsers: "Usuarios activos\nen todo el mundo",
    swipesDaily: "Swipes cada\ndía",
    matchesDaily: "Matches diarios",
    countries: "Países disponibles",
    privacyPolicy: "Política de Privacidad",
    terms: "Términos",
    officialSurvey: "Esta es una encuesta oficial de Tinder. Tus datos están seguros y no se compartirán.",
    experienceSurvey: "Encuesta de Experiencia",
    questionOf: "Pregunta {current} de {total}",
    nextButton: "Siguiente →",
    backButton: "← Atrás",
    submitSurvey: "Enviar Encuesta →",
    selectAnswer: "Por favor selecciona una respuesta",
    enterAtLeast5: "Por favor ingresa al menos 5 caracteres",
    enterAtLeast20: "Por favor ingresa al menos 20 caracteres",
    selectAtLeastOne: "Por favor selecciona al menos una opción",
  },

  pt: {
    limitedTime: "Oferta por Tempo Limitado",
    heroTitle1: "Sua História no Tinder",
    heroTitle2: "Ganha Recompensas",
    heroDescription: "Conte-nos sobre sua experiência real no Tinder. Responda 8 perguntas — múltipla escolha, respostas escritas, e mais — e reivindique sua recompensa.",
    chooseReward: "Escolha sua recompensa:",
    tinderGold: "Tinder Gold",
    cash: "$29 Dinheiro",
    startSurvey: "Iniciar Pesquisa",
    tinderByNumbers: "Tinder em números",
    tinderByNumbersDesc: "Dados reais do aplicativo de namoro mais popular do mundo",
    activeUsers: "Usuários ativos\nem todo o mundo",
    swipesDaily: "Swipes todos\nos dias",
    matchesDaily: "Matches por dia",
    countries: "Países disponíveis",
    privacyPolicy: "Política de Privacidade",
    terms: "Termos",
    officialSurvey: "Esta é uma pesquisa oficial do Tinder. Seus dados estão seguros e não serão compartilhados.",
    experienceSurvey: "Pesquisa de Experiência",
    questionOf: "Pergunta {current} de {total}",
    nextButton: "Próximo →",
    backButton: "← Voltar",
    submitSurvey: "Enviar Pesquisa →",
    selectAnswer: "Por favor selecione uma resposta",
    enterAtLeast5: "Por favor digite pelo menos 5 caracteres",
    enterAtLeast20: "Por favor digite pelo menos 20 caracteres",
    selectAtLeastOne: "Por favor selecione pelo menos uma opção",
  },

  ar: {
    limitedTime: "عرض لفترة محدودة",
    heroTitle1: "قصتك على تيندر",
    heroTitle2: "تكسبك مكافآت",
    heroDescription: "أخبرنا عن تجربتك الحقيقية على تيندر. أجب عن 8 أسئلة — اختيارات متعددة، إجابات مكتوبة، والمزيد — واحصل على مكافأتك.",
    chooseReward: "اختر مكافأتك:",
    tinderGold: "تيندر جولد",
    cash: "29 دولار نقداً",
    startSurvey: "ابدأ الاستطلاع",
    tinderByNumbers: "تيندر بالأرقام",
    tinderByNumbersDesc: "بيانات حقيقية من تطبيق المواعدة الأكثر شعبية في العالم",
    activeUsers: "مستخدمون نشطون\nحول العالم",
    swipesDaily: "تمريرات كل\nيوم",
    matchesDaily: "تطابقات يومية",
    countries: "دولة متاحة",
    privacyPolicy: "سياسة الخصوصية",
    terms: "الشروط",
    officialSurvey: "هذا استطلاع رسمي من تيندر. بياناتك آمنة ولن تتم مشاركتها.",
    experienceSurvey: "استطلاع التجربة",
    questionOf: "السؤال {current} من {total}",
    nextButton: "التالي →",
    backButton: "← رجوع",
    submitSurvey: "إرسال الاستطلاع →",
    selectAnswer: "الرجاء اختيار إجابة",
    enterAtLeast5: "الرجاء إدخال 5 أحرف على الأقل",
    enterAtLeast20: "الرجاء إدخال 20 حرفاً على الأقل",
    selectAtLeastOne: "الرجاء اختيار خيار واحد على الأقل",
  },

  sw: {
    limitedTime: "Ofa ya Muda Mfupi",
    heroTitle1: "Hadithi Yako ya Tinder",
    heroTitle2: "Inapata Tuzo",
    heroDescription: "Tuambie kuhusu uzoefu wako halisi wa Tinder. Jibu maswali 8 — chaguo nyingi, majibu yaliyoandikwa, na zaidi — na dai tuzo yako.",
    chooseReward: "Chagua tuzo yako:",
    tinderGold: "Tinder Gold",
    cash: "$29 Pesa Taslimu",
    startSurvey: "Anza Utafiti",
    tinderByNumbers: "Tinder kwa nambari",
    tinderByNumbersDesc: "Data halisi kutoka kwa programu maarufu zaidi ya kupatana duniani",
    activeUsers: "Watumiaji hai\nulimwenguni kote",
    swipesDaily: "Swipes kila\nsiku",
    matchesDaily: "Mechi zilizofanywa kila siku",
    countries: "Nchi zinazopatikana",
    privacyPolicy: "Sera ya Faragha",
    terms: "Masharti",
    officialSurvey: "Huu ni utafiti rasmi wa Tinder. Data yako ni salama na haitashirikiwa.",
    experienceSurvey: "Utafiti wa Uzoefu",
    questionOf: "Swali {current} kati ya {total}",
    nextButton: "Ifuatayo →",
    backButton: "← Rudi",
    submitSurvey: "Wasilisha Utafiti →",
    selectAnswer: "Tafadhali chagua jibu",
    enterAtLeast5: "Tafadhali ingiza angalau herufi 5",
    enterAtLeast20: "Tafadhali ingiza angalau herufi 20",
    selectAtLeastOne: "Tafadhali chagua angalau chaguo moja",
  },

  ha: {
    limitedTime: "Tayin Lokaci Mai Iyaka",
    heroTitle1: "Labarin Tinder Naku",
    heroTitle2: "Yana Samun Lada",
    heroDescription: "Faɗa mana game da ainihin gogewar Tinder naku. Amsa tambayoyi 8 — zaɓi da yawa, amsoshi rubuce-rubuce, da ƙari — kuma ku sami ladan ku.",
    chooseReward: "Zaɓi ladan ku:",
    tinderGold: "Tinder Gold",
    cash: "$29 Kuɗi",
    startSurvey: "Fara Binciken",
    tinderByNumbers: "Tinder da lambobi",
    tinderByNumbersDesc: "Bayanan gaske daga aikace-aikacen saduwa mafi shahara a duniya",
    activeUsers: "Masu amfani masu aiki\na duk duniya",
    swipesDaily: "Swipes kowace\nrana",
    matchesDaily: "Wasanni da aka yi kowace rana",
    countries: "Ƙasashe da ake samu",
    privacyPolicy: "Manufar Sirri",
    terms: "Sharuɗɗa",
    officialSurvey: "Wannan bincike ne na hukuma na Tinder. Bayanan ku suna da tsaro kuma ba za a raba su ba.",
    experienceSurvey: "Binciken Gwaninta",
    questionOf: "Tambaya {current} daga {total}",
    nextButton: "Na gaba →",
    backButton: "← Komawa",
    submitSurvey: "Tura Binciken →",
    selectAnswer: "Da fatan za a zaɓi amsa",
    enterAtLeast5: "Da fatan za a shigar da aƙalla haruffa 5",
    enterAtLeast20: "Da fatan za a shigar da aƙalla haruffa 20",
    selectAtLeastOne: "Da fatan za a zaɓi aƙalla zaɓi ɗaya",
  },

  yo: {
    limitedTime: "Ìfilọlẹ Àkókò Díẹ",
    heroTitle1: "Ìtàn Tinder Rẹ",
    heroTitle2: "Ń Gba Ẹbùn",
    heroDescription: "Sọ fún wa nípa ìrírí Tinder gidi rẹ. Dáhùn ìbéèrè 8 — àwọn ìyàn púpọ, àwọn ìdáhùn kíkọ, àti díẹ síi — kí o sì gba ẹbùn rẹ.",
    chooseReward: "Yan ẹbùn rẹ:",
    tinderGold: "Tinder Gold",
    cash: "$29 Owó",
    startSurvey: "Bẹrẹ Ìwádìí",
    tinderByNumbers: "Tinder pẹlu àwọn nọmba",
    tinderByNumbersDesc: "Dátà gidi láti ọdọ àpilíkéṣọnì ìfẹsẹwọnsẹ tí ó gbajúmọ jù lọ ní ayé",
    activeUsers: "Àwọn olùlò tí ń ṣiṣẹ\nkáàkiri ayé",
    swipesDaily: "Swipes lójoojúmọ",
    matchesDaily: "Àwọn ìbámu tí a ṣe lójoojúmọ",
    countries: "Àwọn orílẹ-èdè tí ó wà",
    privacyPolicy: "Ìlànà Ìkọkọ",
    terms: "Àwọn Òfin",
    officialSurvey: "Èyí jẹ ìwádìí òfíṣíàlì Tinder. Dátà rẹ wà láìléwu kò sì ní pín rẹ.",
    experienceSurvey: "Ìwádìí Ìrírí",
    questionOf: "Ìbéèrè {current} nínú {total}",
    nextButton: "Tókàn →",
    backButton: "← Padà",
    submitSurvey: "Fi Ìwádìí Ránṣẹ →",
    selectAnswer: "Jọwọ yan ìdáhùn kan",
    enterAtLeast5: "Jọwọ tẹ àwọn lẹta 5 ó kéré jù",
    enterAtLeast20: "Jọwọ tẹ àwọn lẹta 20 ó kéré jù",
    selectAtLeastOne: "Jọwọ yan ìyàn kan ó kéré jù",
  },
};

/**
 * Get translation for a specific language code
 * Falls back to English for missing keys
 */
export function getTranslation(languageCode: string): Translation {
  const selectedTranslation = translations[languageCode];
  const defaultTranslation = translations.en;

  if (!selectedTranslation) {
    return defaultTranslation;
  }

  // Merge with English as fallback for missing keys
  return {
    ...defaultTranslation,
    ...selectedTranslation,
  };
}
