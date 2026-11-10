export const APPOINTMENT_STATUS = {
  pending: {
    label: "در انتظار تأیید",
    tone: "amber",
    description: "در انتظار بررسی مسئول پذیرش",
  },
  confirmed: {
    label: "تأیید شده",
    tone: "emerald",
    description: "تأیید شده توسط پذیرش",
  },
  cancelled: {
    label: "لغو شده",
    tone: "rose",
    description: "لغو شده توسط پذیرش یا مراجعه‌کننده",
  },
  completed: {
    label: "انجام شده",
    tone: "sky",
    description: "خدمت انجام شده است",
  },
  no_show: {
    label: "عدم مراجعه",
    tone: "slate",
    description: "مراجعه‌کننده حاضر نشد",
  },
};

export const APPOINTMENT_STATUS_KEYS = Object.keys(APPOINTMENT_STATUS);

export const SOURCE_LABELS = {
  website: "وب‌سایت",
  phone: "تلفنی",
  in_person: "حضوری",
};

export const STORAGE_BUCKETS = {
  public: "clinic-public",
  doctors: "doctor-images",
  services: "service-images",
  equipment: "equipment-images",
  gallery: "gallery-images",
};

export const SAMPLE_BADGE_TEXT = "اطلاعات نمونه - غیرواقعی";

export const SETTING_DEFAULTS = {
  clinic_name: "کلینیک هموطن",
  clinic_name_en: "HAMVATAN MEDICAL CLINIC",
  tagline: "همراه شما در مسیر سلامت",
  hero_title: "کلینیک هموطن؛ همراه شما در مسیر سلامت",
  hero_subtitle:
    "ارائه خدمات پزشکی و تصویربرداری با بهره‌گیری از فناوری‌های پیشرفته و کادر تخصصی در شهر بوکان.",
  hero_image: "/images/hero-mri.jpg",
  about_short:
    "کلینیک هموطن در بوکان، با تمرکز بر تصویربرداری پزشکی و خدمات درمانگاهی، فضایی آرام و منظم برای مراجعه‌کنندگان فراهم می‌کند.",
  about_text:
    "کلینیک هموطن یک مرکز درمانگاهی و تصویربرداری پزشکی در شهر بوکان است که خدمات تصویربرداری و ویزیت پزشکان متخصص را در یک مجموعه یکجا ارائه می‌کند. هدف ما این است که مراجعه‌کنندگان بتوانند بدون رفت‌وآمد اضافه، خدمات تشخیصی و درمانی مورد نیاز خود را در محیطی آرام و منظم دریافت کنند.\n\nفرآیند پذیرش، ثبت نوبت و پیگیری وضعیت نوبت در این مجموعه به‌صورت منظم انجام می‌شود و تلاش می‌کنیم زمان انتظار مراجعه‌کنندگان را کاهش دهیم. اطلاعات تکمیلی و جزئیات خدمات پس از تأیید نهایی توسط مدیریت کلینیک در همین بخش به‌روزرسانی می‌شود.",
  phone: "۰۴۴-۰۰۰۰۰۰۰۰",
  mobile: "",
  email: "info@hamvatan-clinic.example",
  address:
    "بوکان، استان آذربایجان غربی — نشانی دقیق پس از تأیید کارفرما در پنل مدیریت ثبت می‌شود.",
  map_url: "",
  instagram: "",
  telegram: "",
  whatsapp: "",
  working_hours_summary:
    "شنبه تا چهارشنبه: ۸:۰۰ تا ۲۰:۰۰ — پنجشنبه: ۸:۰۰ تا ۱۳:۰۰",
  price_unit: "تومان",
  booking_lead_hours: "2",
  booking_max_days_ahead: "45",
  notice_text:
    "برای دریافت نوبت، ثبت درخواست از طریق همین سایت کافی است؛ نوبت شما پس از تماس یا تأیید پذیرش نهایی می‌شود.",
  footer_note: "کلینیک هموطن — مرکز درمانگاهی و تصویربرداری پزشکی، بوکان",
};

export const SETTING_GROUPS = {
  general: "اطلاعات عمومی",
  home: "صفحه اصلی",
  contact: "تماس و نشانی",
  booking: "قواعد نوبت‌دهی",
  social: "شبکه‌های اجتماعی",
};

export const IMAGE_ACCEPT = "image/png,image/jpeg,image/webp,image/svg+xml";
