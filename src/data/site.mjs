// Global site configuration: contact, tracking, social, languages.
// SITE_DOMAIN / SITE_BASE: önizleme hostu için (ör. GitHub Pages). Boş = üretim (kök domain).
const previewDomain = process.env.SITE_DOMAIN || "";
const previewBase = process.env.SITE_BASE || "";

export const site = {
  domain: previewDomain || "https://medidentistanbul.com",
  // Örn. "/medident-web-site" — GitHub Pages proje URL'si. Üretimde boş.
  basePath: previewBase.replace(/\/$/, ""),
  brand: "MediDent İstanbul",
  // Real clinic contact (Kartal branch as primary — düzeltildi 2026-12-14, önceki Üsküdar/Acıbadem bilgisi yanlıştı)
  // tel: cep hattı — değiştirme. WhatsApp: santral (wa.me / form yönlendirme / schema).
  phone: "+90 549 119 08 19",
  phoneRaw: "+905491190819",
  whatsapp: "+90 216 606 23 98",
  whatsappRaw: "902166062398",
  email: "info@medidentistanbul.com",
  // Not: tam sokak/bina bilgisi elimizde yok — sadece ilçe doğrulandı (Kartal). Enes'ten tam adres gelince güncellenmeli.
  address: "Kartal, İstanbul",
  addressShort: "Kartal / İstanbul",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=MediDent+%C4%B0stanbul+Kartal",
  mapsEmbed:
    "https://www.google.com/maps?q=Medident%20İstanbul%20Kartal&output=embed",
  hours: "Pazartesi – Cumartesi: 09:00 – 18:00",
  openingHours: ["Mo-Sa 09:00-18:00"],
  // Kartal ilçe merkezi yaklaşık koordinatı (sokak seviyesinde kesin konum doğrulanınca güncellenmeli)
  geo: { lat: 40.905, lng: 29.1886 },
  social: {
    instagram: "https://www.instagram.com/medidentistanbul/",
    facebook: "https://www.facebook.com/medidentistanbul",
    youtube: "https://www.youtube.com/channel/UC6p0LW7fys7WSpEJQwMfl1g",
  },
  // Migrated from legacy WordPress site (keeps analytics history intact)
  tracking: {
    gtm: "GTM-NTDLLHF",
    metaPixel: "3052551521644159",
    gscVerify: "D1pF9pwynq5nBW7V0fFMFIvcgZuTc49glS3A18XsOvw",
    // Legacy WP GA4 measurement ID (active on medidentistanbul.com since ~2025)
    ga4: "G-WP6XMC87YB",
    // İstanbul Dent conversion tracking ID = AW-346086325 (customer 5670078321).
    // GTM Yeniden Pazarlama aynı ID; head yedek config.
    googleAds: "AW-346086325",
  },
  // Estesof form integration point (plan faz 5).
  // endpoint doluysa site.js JSON POST atar; boşsa WhatsApp fallback.
  // Bağlamak için: endpoint'i yaz → npm run build → deploy.
  estesof: {
    endpoint: "", // ör. "https://panel.estesof.com/api/leads/xxxx"
    method: "POST",
  },
  // Form kaydı → Nefalix CRM (public uç; anahtar yok, CORS sadece medidentistanbul.com).
  // JSON POST CORS preflight ister — tracking.js keepalive kullanmaz (Chrome keser).
  // SADECE form gönderiminde (telefon dolu) JSON POST edilir; doğrudan WhatsApp
  // tıklamaları CRM'e gitmez. Kesin URL: Nefalix-CRM #26 (docs/site-lead-ucu.md). LEAD_ENDPOINT= (boş) ile kapatılır.
  // Ayarlamak: LEAD_ENDPOINT=<url> node build.mjs  (veya aşağıya yaz).
  // Tahmini: https://crm.nefalix.com/api/public/site-lead
  leadRecord: {
    endpoint: process.env.LEAD_ENDPOINT ?? "https://crm.nefalix.com/api/public/site-lead",
  },
  rating: { value: "4.9", count: "350" }, // Enes, Kas 2026: Google 4,9 / 350 yorum
  languages: ["tr", "en", "de", "fr", "ar", "ru"],
  defaultLang: "tr",
  // Optional homepage intro video. Empty → facade opens YouTube channel.
  youtubeIntroId: "",
  // Instagram reels from @medidentistanbul (covers under assets/img/instagram/).
  instagramFeed: [
    { url: "https://www.instagram.com/reel/DBlb0rUqn_3/", cover: "instagram/ig-DBlb0rUqn_3.webp" },
    { url: "https://www.instagram.com/reel/DFNQ_-AMf2s/", cover: "instagram/ig-DFNQ_-AMf2s.webp" },
    { url: "https://www.instagram.com/reel/DZFMDvPjHGr/", cover: "instagram/ig-DZFMDvPjHGr.webp" },
    { url: "https://www.instagram.com/reel/DGN1puJJxhq/", cover: "instagram/ig-DGN1puJJxhq.webp" },
  ],
};

// Language -> URL prefix. TR lives at root; others under /en, /de, /ar, /ru.
export const langPrefix = { tr: "", en: "/en", de: "/de", fr: "/fr", ar: "/ar", ru: "/ru", it: "/it" };
// Kısmi diller: tam site üretilmez, yalnız belirli landing/SEO sayfaları (IT: reklam + fiyat sayfası).
export const partialLangs = ["it"];
export const htmlLang = { tr: "tr", en: "en", de: "de", fr: "fr", ar: "ar", ru: "ru", it: "it" };
export const ogLocale = {
  tr: "tr_TR",
  en: "en_US",
  de: "de_DE",
  fr: "fr_FR",
  it: "it_IT",
  ar: "ar_SA",
  ru: "ru_RU",
};
