import { site } from "../data/site.mjs";
import { i18n } from "../data/i18n.mjs";
import { services, doctors, serviceFallback, priceCalc, packages, implantBrands, doctorSlugByName } from "../data/content.mjs";
import { img } from "../data/images.mjs";
import { serviceFaqs } from "../data/seo.mjs";
import { L, langBCP47, uiBits } from "../data/locale.mjs";
import { icons } from "./icons.mjs";
import {
  url,
  waHref,
  breadcrumb,
  breadcrumbSchema,
  orgSchema,
  faqSchema,
  asset,
} from "./layout.mjs";
import { contactSection, priceCalcSection, brandsSection, xraySection } from "./home.mjs";

const src = (file) => asset(`/assets/img/${file}`);
const crumbHome = (lang) => ({ name: i18n[lang].breadcrumbHome, href: url(lang, ""), url: site.domain + url(lang, "") });
// 2026-12-29: IT artık gerçek bir /it/ ana sayfasına sahip (bkz. build.mjs emit("it","",homePage("it")))
// — eskiden burada EN ana sayfasına yönlendiren 404 önleyici vardı, artık gerek yok.
const crumbHomeIndexed = (lang) => crumbHome(lang);

import { videosFor } from "../data/videos.mjs";

const transcriptHeading = { tr: "Videonun metni", de: "Text des Videos", en: "Video transcript", fr: "Transcription de la vidéo", it: "Trascrizione del video" };
/** Sayfaya atanmış videolar: oynatılana kadar video indirilmez (preload none), altında "Videonun metni". */
const videoBlocks = (lang, path) =>
  videosFor(lang, path)
    .map(
      (v) => `<section style="margin:32px 0;"><h2 style="font-size:22px;margin:0 0 14px;">${v.title}</h2>
    <video controls playsinline preload="none" poster="${v.poster}" width="1080" height="1920" style="width:100%;max-width:320px;height:auto;aspect-ratio:9/16;border-radius:16px;background:#000;display:block;" aria-label="${v.title}"><source src="${v.src}" type="video/mp4"></video>
    <h3 style="font-size:17px;margin:16px 0 6px;">${transcriptHeading[lang] || transcriptHeading.tr}</h3><p style="font-size:15px;line-height:1.6;color:var(--muted);margin:0;">${v.transcript}</p></section>`
    )
    .join("");
const videoSchemas = (lang, path) =>
  videosFor(lang, path).map((v) => ({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.description,
    thumbnailUrl: v.poster,
    contentUrl: v.src,
    uploadDate: v.uploadDate,
    duration: `PT${v.seconds}S`,
    transcript: v.transcript,
    inLanguage: langBCP47[lang],
    publisher: { "@id": site.domain + "/#organization" },
  }));

const faqHeading = { tr: "Sık sorulan sorular", en: "Frequently asked questions", de: "Häufig gestellte Fragen", ar: "الأسئلة الشائعة", ru: "Частые вопросы" };
const keyPointsHeading = { tr: "Öne çıkan noktalar", en: "Key points", de: "Wichtige Punkte", ar: "أبرز النقاط", ru: "Ключевые моменты" };
const reviewedByLabel = {
  tr: "Tıbbi inceleme",
  en: "Medically reviewed by",
  de: "Medizinisch geprüft von",
  fr: "Relu par",
  ar: "مراجعة طبية",
  ru: "Медицинская проверка",
};

/**
 * Clinic-confirmed reviewing doctor for commercial DE/EN landings. Enes
 * confirmed 2026-11-09 that "dr-ahmet-celik" is NOT a real clinic doctor —
 * disabled 2026-12-07 (no replacement bio/photo confirmed yet for the real
 * specialists, Dt. Metin Demir / Dt. Feyzanur Gül Köker, who aren't in the
 * `doctors` array as full profiles). `landingDoctorCard`/`landingArticleSchema`
 * both no-op safely when this is null — no fabricated name/bio shown.
 */
const reviewingDoctor = null;

/** EN iç link: "turkey teeth" rehberine (turkish teeth / turkey teeth aramaları) diğer EN sayfalardan bağlantı. */
const TURKEY_TEETH_GUIDE = "geo/turkey-teeth-what-they-are-and-how-to-avoid-problems/";
function turkeyTeethRelated(lang, selfPath = "") {
  if (lang !== "en" || selfPath === TURKEY_TEETH_GUIDE) return "";
  return `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <p style="font-size:15px;line-height:1.6;color:var(--muted);margin:0;border-left:3px solid var(--gold);padding:4px 0 4px 14px;">Planning treatment abroad? Read our guide <a href="${url("en", TURKEY_TEETH_GUIDE)}" style="color:var(--ink-soft);font-weight:700;text-decoration:underline;">Turkey teeth: what they are and how to avoid problems</a> before you book.</p>
  </div></section>`;
}

/** İç link: hizmet sayfaları ve ilgili blog yazıları → aynı dildeki ticari sayfalar.
 *  Etiket = hedef sayfanın i18n eyebrow/H1'i (yeni metin yok). Dilde sayfa yoksa bağlantı çıkmaz. */

/** reviewedBy Person: doğrulanmış hekimse /doktorlar/ profil URL'si de eklenir (E-E-A-T).
 * Kısmi dillerde (ör. IT) /doktorlar/ sayfası yok — 404 schema URL'si vermemek için EN'e düşer. */
function reviewerLd(name, lang = "tr") {
  const slug = doctorSlugByName(name);
  const docLang = site.languages.includes(lang) ? lang : "en";
  return {
    "@type": "Person",
    name: String(name).replace(/<[^>]+>/g, ""),
    ...(slug ? { url: site.domain + url(docLang, "doktorlar/" + slug + "/") } : {}),
    worksFor: { "@id": site.domain + "/#organization" },
  };
}

const TICARI_SAYFALAR = {
  fiyat: { key: "pricesPage", de: "preise/", en: "turkey-teeth-price/", fr: "prix-implants-dentaires-turquie/" },
  implant: { key: "implantsCostPage", de: "zahnimplantate-tuerkei-kosten/", en: "dental-implants-turkey-cost/" },
  allon4: { key: "allOn4Page", tr: "all-on-4-fiyatlari/", de: "all-on-4-zahnimplantate-tuerkei/", en: "all-on-4-turkey-package/" },
  hollywood: { key: "hollywoodPage", tr: "hollywood-smile-fiyatlari/", de: "hollywood-smile-tuerkei-paket/", en: "hollywood-smile-turkey-package/" },
  veneers: { key: "veneersPage", etiket: "eyebrow", de: "porzellan-veneers-istanbul/", en: "veneers-turkey/" },
  bonding: { key: "bondingPage", etiket: "eyebrow", de: "composite-bonding-tuerkei/", en: "composite-bonding-turkey/", fr: "composite-bonding-turquie/" },
};
const HIZMET_TICARI = {
  "implantoloji-implant-tedavisi": ["implant", "allon4", "fiyat"],
  "estetik-dis-hekimligi": ["hollywood", "veneers", "bonding", "fiyat"],
  protezler: ["allon4", "fiyat"],
};
function ticariLinkler(lang, anahtarlar = []) {
  return anahtarlar
    .map((k) => TICARI_SAYFALAR[k])
    .filter((s) => s[lang] && i18n[lang][s.key]?.h1)
    .map((s) => `<a class="btn btn-ghost" href="${url(lang, s[lang])}">${i18n[lang][s.key][s.etiket || "h1"]} ${icons.arrowSm}</a>`)
    .join("");
}

/** TR iç link: gurbetçi seyahat sayfası (`istanbulda-implant-ve-zirkonyum/`) yetim kalmasın —
 *  TR implant / zirkonyum / Almanya blog yazılarından bağlantı. */
const GURBETCI_SAYFASI = "istanbulda-implant-ve-zirkonyum/";
function gurbetciRelated(lang, slug = "") {
  if (lang !== "tr" || !/implant|zirkon|almanya/i.test(slug)) return "";
  return `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <p style="font-size:15px;line-height:1.6;color:var(--muted);margin:0;border-left:3px solid var(--gold);padding:4px 0 4px 14px;">Almanya'dan veya Avrupa'dan mı geliyorsunuz? Seyahat planı ve pakete dahil olanlar için: <a href="${url("tr", GURBETCI_SAYFASI)}" style="color:var(--ink-soft);font-weight:700;text-decoration:underline;">Almanya'dan İstanbul'a implant ve zirkonyum</a>.</p>
  </div></section>`;
}

/** Visible "medically reviewed by …" block with confirmed doctor name + title. */
function reviewedByBlock(lang) {
  if (!reviewingDoctor) return "";
  const title = (reviewingDoctor.titles && (reviewingDoctor.titles[lang] || reviewingDoctor.titles.en)) || "";
  const href = url(lang, "doktorlar/" + reviewingDoctor.slug + "/");
  const label = reviewedByLabel[lang] || reviewedByLabel.en;
  return `<p style="font-size:13.5px;color:var(--muted-2);margin:0 0 24px;">
    ${label}: <a href="${href}" style="color:var(--ink-soft);font-weight:700;text-decoration:underline;">${reviewingDoctor.name}</a>${title ? ` <span style="font-weight:500;">· ${title}</span>` : ""}
  </p>`;
}


/** Shared UI chrome for rich commercial landings (DE/EN). */
function landingUi(lang) {
  const t = i18n[lang] || i18n.en;
  return (
    t.landingUi || {
      resultsEyebrow: "Results",
      resultsTitle: "Real patient outcomes",
      resultsLead: "Drag to compare before and after, then browse more cases.",
      galleryTitle: "More real cases",
      compareTitle: "Cost comparison",
      compareHome: "At home (private)",
      compareHere: "MediDent Istanbul",
      tripTitle: "Your trip at a glance",
      inclusionsTitle: "What’s included",
      doctorTitle: "Clinical review",
      ctaTitle: "Free photo assessment",
      ctaLead: "Send photos or an X-ray on WhatsApp — get a written plan before you book flights.",
      ctaWa: "WhatsApp assessment",
      ctaForm: "Contact form",
      dragHint: "Drag to compare",
    }
  );
}

function landingCtaBand(lang, { ad = false } = {}) {
  const ui = landingUi(lang);
  // İndexlenen sayfalarda dilin hazır mesajı (null → waOrganicDefault; panel "Web sitesi (SEO)" sayar).
  // Yalnız noindex reklam sayfaları (ad: true) eski reklam mesajlarını korur.
  const wa = waHref(
    lang === "tr" || !ad
      ? null
      : lang === "de"
      ? "Hallo, ich möchte eine kostenlose Foto-/Röntgen-Einschätzung."
      : lang === "fr"
        ? "Bonjour, je souhaite une évaluation gratuite par photo/radio."
        : "Hello, I’d like a free photo / X-ray assessment.",
    lang
  );
  return `<section class="section" style="padding-top:8px;padding-bottom:8px;"><div class="container" style="max-width:960px;">
    <div data-reveal style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px;padding:22px 24px;border-radius:20px;background:linear-gradient(135deg,var(--ink),#3a2f24);color:#fff;">
      <div style="flex:1;min-width:220px;">
        <div style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;opacity:.72;font-weight:700;margin:0 0 6px;">${ui.ctaTitle}</div>
        <p style="margin:0;font-size:15.5px;line-height:1.5;opacity:.92;">${ui.ctaLead}</p>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <a href="${wa}" target="_blank" rel="noopener" class="btn" style="background:#25D366;color:#fff;">${icons.wa || ""} ${ui.ctaWa}</a>
        <a href="#iletisim" data-scroll-form class="btn btn-ghost" style="background:transparent;border-color:rgba(255,255,255,.35);color:#fff;">${ui.ctaForm}</a>
      </div>
    </div>
  </div></section>`;
}

function landingBaSection(lang) {
  const t = i18n[lang];
  const ui = landingUi(lang);
  return `<section class="section section-alt"><div class="container">
    <div class="grid-2" style="grid-template-columns:.92fr 1.08fr;gap:clamp(28px,4vw,48px);align-items:center;">
      <div>
        <div class="eyebrow" data-reveal>${ui.resultsEyebrow}</div>
        <h2 data-reveal style="margin:0 0 12px;">${ui.resultsTitle}</h2>
        <p class="lead" data-reveal style="margin:0 0 18px;">${ui.resultsLead}</p>
      </div>
      <div data-reveal>
        <div class="ba" data-ba>
          <img src="${src(img.after)}" alt="${t.after}">
          <img class="ba-before" src="${src(img.before)}" alt="${t.before}">
          <span class="ba-label before">${t.before}</span>
          <span class="ba-label after">${t.after}</span>
          <div class="ba-handle"><div class="ba-knob"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 8L6 12l3.5 4M14.5 8l3.5 4-3.5 4"></path></svg></div></div>
        </div>
        <p style="text-align:center;font-size:13px;color:var(--muted-2);margin:14px 0 0;">${ui.dragHint || t.drag}</p>
      </div>
    </div>
  </div></section>`;
}

function landingCasesStrip(lang, preferredFiles = []) {
  const ui = landingUi(lang);
  const t = i18n[lang];
  const preferred = preferredFiles
    .map((f) => (img.cases || []).find((c) => c.file === f))
    .filter(Boolean);
  const rest = (img.cases || []).filter((c) => !preferred.some((p) => p.file === c.file));
  const list = [...preferred, ...rest].slice(0, 4);
  if (!list.length) return "";
  const cards = list
    .map((c) => {
      const label = (c.label && (c.label[lang] || c.label.en || c.label.tr)) || "";
      const href = src(c.file);
      return `<button data-reveal data-lightbox-src="${href}" class="case-card">
        <img src="${href}" alt="${label} — ${site.brand}" loading="lazy">
        <div class="shade"></div>
        <span class="case-badge">${t.before} &amp; ${t.after}</span>
        <span class="case-title">${label}</span>
      </button>`;
    })
    .join("");
  return `<section class="section" style="padding-top:0;"><div class="container">
    <h2 data-reveal style="font-size:22px;margin:0 0 18px;">${ui.galleryTitle}</h2>
    <div class="case-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">${cards}</div>
  </div></section>`;
}

function landingCompareTable(lang, rows = []) {
  if (!rows.length) return "";
  const ui = landingUi(lang);
  const body = rows
    .map(
      (r, i) => `<tr style="${i % 2 ? "background:var(--cream);" : ""}border-top:1px solid rgba(43,35,24,.08);">
      <td style="padding:14px 16px;color:var(--ink-soft);font-weight:600;">${r.item}</td>
      <td style="padding:14px 16px;color:var(--muted);">${r.home}</td>
      <td style="padding:14px 16px;font-weight:700;color:var(--ink);">${r.here}</td>
    </tr>`
    )
    .join("");
  return `<section class="section section-alt"><div class="container" style="max-width:900px;">
    <h2 data-reveal style="font-size:22px;margin:0 0 16px;">${ui.compareTitle}</h2>
    <div data-reveal style="overflow-x:auto;border-radius:16px;border:1px solid rgba(43,35,24,.1);">
      <table style="width:100%;border-collapse:collapse;font-size:15px;">
        <thead><tr style="background:var(--cream-2);">
          <th style="text-align:left;padding:14px 16px;"></th>
          <th style="text-align:left;padding:14px 16px;">${ui.compareHome}</th>
          <th style="text-align:left;padding:14px 16px;">${ui.compareHere}</th>
        </tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>
  </div></section>`;
}

function landingTripTimeline(lang, stages = []) {
  if (!stages.length) return "";
  const ui = landingUi(lang);
  const cards = stages
    .map(
      (s, i) => `<div class="step" data-reveal style="padding:22px;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
        <span class="step-n">${i + 1}</span>
        <span style="flex:1;height:1px;background:linear-gradient(90deg,var(--gold),transparent);"></span>
      </div>
      <h3 style="font-size:17px;margin:0 0 6px;">${s.t}</h3>
      <p style="font-size:14px;line-height:1.55;color:var(--muted);margin:0 0 8px;">${s.d}</p>
      ${s.meta ? `<div style="font-size:13px;font-weight:700;color:var(--burgundy);">${s.meta}</div>` : ""}
    </div>`
    )
    .join("");
  return `<section class="section"><div class="container" style="max-width:960px;">
    <h2 data-reveal style="font-size:22px;margin:0 0 18px;">${ui.tripTitle}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;">${cards}</div>
  </div></section>`;
}

function landingInclusions(lang, items = []) {
  if (!items.length) return "";
  const ui = landingUi(lang);
  const list = items
    .map(
      (x) => `<li style="display:flex;gap:10px;align-items:flex-start;margin:0 0 10px;">
      <span style="flex:0 0 22px;height:22px;border-radius:50%;background:rgba(37,99,80,.12);color:var(--burgundy);display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;">✓</span>
      <span style="font-size:15px;line-height:1.5;color:var(--ink-soft);">${x}</span>
    </li>`
    )
    .join("");
  return `<div data-reveal class="pkg" style="padding:22px 24px;margin:0 0 28px;">
    <h3 style="margin:0 0 14px;font-size:18px;">${ui.inclusionsTitle}</h3>
    <ul class="pkg-list" style="list-style:none;padding:0;margin:0;">${list}</ul>
  </div>`;
}

function landingDoctorCard(lang) {
  if (!reviewingDoctor) return "";
  const ui = landingUi(lang);
  const title = (reviewingDoctor.titles && (reviewingDoctor.titles[lang] || reviewingDoctor.titles.en)) || "";
  const href = url(lang, "doktorlar/" + reviewingDoctor.slug + "/");
  const bio = (reviewingDoctor.bio && (reviewingDoctor.bio[lang] || reviewingDoctor.bio.en)) || "";
  return `<div data-reveal class="doctor-card" style="display:flex;gap:16px;align-items:flex-start;padding:18px 20px;margin:0 0 28px;border-radius:18px;border:1px solid rgba(43,35,24,.1);background:var(--cream);">
    <div style="flex:0 0 56px;height:56px;border-radius:50%;background:var(--burgundy);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;">AC</div>
    <div>
      <div style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted-2);font-weight:700;margin:0 0 4px;">${ui.doctorTitle}</div>
      <a href="${href}" style="font-weight:800;color:var(--ink);text-decoration:none;font-size:16px;">${reviewingDoctor.name}</a>
      <div style="font-size:13.5px;color:var(--muted);margin:4px 0 8px;">${title}</div>
      <p style="margin:0;font-size:14px;line-height:1.55;color:var(--muted-2);">${bio}</p>
    </div>
  </div>`;
}


/**
 * Article schema for a commercial landing page — Organization author + reviewing
 * doctor. `reviewer` (optional) overrides the global `reviewingDoctor` with a
 * plain {name, title} pair for pages that have their own confirmed-real
 * reviewer (e.g. i18n `p.reviewerName`/`p.reviewerTitle`) but no full
 * `doctors` profile entry — no profile URL is claimed in that case.
 */
function landingArticleSchema({ lang, pageUrl, headline, description, image, publishedAt, updatedAt, reviewer }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    image,
    inLanguage: langBCP47[lang] || "en-US",
    datePublished: publishedAt,
    dateModified: updatedAt || publishedAt,
    author: { "@id": site.domain + "/#organization" },
    publisher: { "@id": site.domain + "/#organization" },
    mainEntityOfPage: pageUrl,
    url: pageUrl,
  };
  if (reviewer && reviewer.name) {
    schema.reviewedBy = {
      ...reviewerLd(reviewer.name, lang),
      ...(reviewer.title ? { jobTitle: reviewer.title } : {}),
    };
  } else if (reviewingDoctor) {
    const title = (reviewingDoctor.titles && (reviewingDoctor.titles[lang] || reviewingDoctor.titles.en)) || "";
    schema.reviewedBy = {
      "@type": "Person",
      name: reviewingDoctor.name,
      ...(title ? { jobTitle: title } : {}),
      url: site.domain + url(lang, "doktorlar/" + reviewingDoctor.slug + "/"),
    };
  }
  return schema;
}

/** Real, topic-labelled case photo (src/data/images.mjs `img.cases`) — never a stock/unrelated image. */
function caseImageBlock(file, alt) {
  return `<figure style="margin:0 0 28px;"><img src="${src(file)}" alt="${alt}" width="960" height="640" loading="lazy" style="width:100%;height:auto;border-radius:16px;display:block;"></figure>`;
}

const geoConversionCopy = {
  en: {
    eyebrow: "Real MediDent Istanbul prices",
    items: [
      { amount: "€400", label: "per dental implant" },
      { amount: "€1,600", label: "8 zirconia crowns" },
      { amount: "€3,200", label: "Hollywood Smile, 16 teeth" },
    ],
    waLabel: "Send photos on WhatsApp",
    waMessage: null,
    priceListLabel: "See the full price list",
    priceListHref: "turkey-teeth-price/",
  },
  de: {
    eyebrow: "Reale MediDent Istanbul Preise",
    items: [
      { amount: "400 €", label: "pro Zahnimplantat" },
      { amount: "1.600 €", label: "8 Zirkonkronen" },
      { amount: "3.200 €", label: "Hollywood Smile, 16 Zähne" },
    ],
    waLabel: "Fotos per WhatsApp senden",
    waMessage: null,
    priceListLabel: "Zur vollständigen Preisliste",
    priceListHref: "preise/",
  },
  // TR: rakamlar bot_settings.price_list'ten; WhatsApp mesajı null → dilin hazır mesajı ("Web sitesi (SEO)" kaynağı).
  tr: {
    eyebrow: "MediDent İstanbul gerçek fiyatları",
    items: [
      { amount: "180 €'dan", label: "zirkonyum kaplama, diş başı" },
      { amount: "120 €", label: "kompozit bonding, diş başı" },
      { amount: "3.200 €'dan", label: "Hollywood Smile, 16 diş" },
    ],
    waLabel: "WhatsApp'tan fotoğraf gönderin",
    waMessage: null,
    priceListLabel: "İmplant ve kaplama fiyatları",
    priceListHref: "dis-implant-fiyat/",
  },
};

/** Above-the-fold price glance + WhatsApp CTA for a high-traffic, low-conversion GEO page.
 * Real numbers only, pulled from the same priceCalc figures used sitewide — never invented. */
function geoConversionBand(lang) {
  const c = geoConversionCopy[lang] || geoConversionCopy.en;
  const wa = waHref(c.waMessage, lang);
  const stats = c.items
    .map(
      (it) => `<div><div style="font-size:21px;font-weight:800;color:var(--ink);">${it.amount}</div><div style="font-size:13px;color:var(--muted-2);">${it.label}</div></div>`
    )
    .join("");
  return `<div style="margin:22px 0 34px;padding:22px 24px;border-radius:18px;background:var(--cream-2);border:1px solid rgba(43,35,24,.08);">
    <div style="font-size:12.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--gold-ink);margin:0 0 14px;">${c.eyebrow}</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:14px;margin:0 0 20px;">${stats}</div>
    <div style="display:flex;flex-wrap:wrap;gap:10px;">
      <a href="${wa}" class="btn" style="background:#25D366;color:#fff;" target="_blank" rel="noopener">${icons.wa} ${c.waLabel}</a>
      <a href="${url(lang, c.priceListHref)}" class="btn btn-ghost">${c.priceListLabel}</a>
    </div>
  </div>`;
}

function pageHero(lang, eyebrow, title, lead, crumbs, extraHtml = "") {
  return `<section class="page-hero"><div class="container">
    ${breadcrumb(lang, crumbs)}
    ${eyebrow ? `<div class="eyebrow">${eyebrow}</div>` : ""}
    <h1 style="font-size:clamp(34px,5vw,60px);margin:0 0 14px;">${title}</h1>
    ${lead ? `<p class="lead" style="max-width:680px;">${lead}</p>` : ""}
    ${extraHtml}
  </div></section>`;
}

// İki seçenekli hero CTA: birincil WhatsApp (yeşil), ikincil sayfa içi forma kaydırma.
// Ads/landing sayfalarında ziyaretçiyi sayfadan çıkarmamak için kullanılır.
function heroTwoOptionCta(wa, primary, primaryNote, secondary, secondaryNote) {
  return `<div style="display:flex;flex-wrap:wrap;gap:20px 28px;margin:22px 0 28px;align-items:flex-start;">
      <div style="max-width:300px;">
        <a href="${wa}" target="_blank" rel="noopener" class="btn" style="background:#25D366;color:#fff;padding:15px 28px;font-size:15.5px;">${icons.wa} ${primary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${primaryNote}</p>
      </div>
      <div style="max-width:300px;">
        <a href="#iletisim" data-scroll-form class="btn btn-outline-red" style="padding:15px 28px;font-size:15.5px;">${secondary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${secondaryNote}</p>
      </div>
    </div>`;
}

// Services index
export function servicesIndexPage(lang) {
  const t = i18n[lang];
  const crumbs = [crumbHome(lang), { name: t.nav.services, href: url(lang, "hizmetler/") }];
  const card = (s) => `<a href="${url(lang, "hizmetler/" + s.slug + "/")}" class="card service-card" style="display:block;color:inherit;padding:0;overflow:hidden;">
    ${s.image ? `<div class="service-card-media" style="aspect-ratio:16/10;overflow:hidden;background:var(--sand);"><img src="${asset(`/assets/img/${s.image}`)}" alt="${L(s.titles, lang)}" width="640" height="400" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;"></div>` : `<div class="icon-box" style="margin:22px 22px 0;">${icons[s.icon] || icons.smile}</div>`}
    <div style="padding:18px 22px 22px;">
      <h3 style="margin:0 0 8px;">${L(s.titles, lang)}</h3>
      <p style="font-size:14.5px;line-height:1.6;color:var(--muted-2);margin:0;">${L(s.short, lang)}</p>
      <span class="link-more">${t.detail} ${icons.arrowSm}</span>
    </div>
  </a>`;
  const body = `${pageHero(lang, t.servicesEyebrow, t.nav.services, t.servicesLead, crumbs)}
  <section class="section" style="padding-top:clamp(40px,5vw,64px);"><div class="container">
    <div class="grid-auto">${services.map(card).join("")}</div>
  </div></section>
  ${contactSection(lang)}`;
  return {
    body,
    title: `${t.nav.services} — ${site.brand}`,
    description: t.servicesLead,
    jsonld: [breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href })))],
  };
}

// Single service (article body when this service's primary mirror article exists).
export function servicePage(lang, service, article = null) {
  const t = i18n[lang];
  const title = L(service.titles, lang);
  const crumbs = [
    crumbHome(lang),
    { name: t.nav.services, href: url(lang, "hizmetler/") },
    { name: title, href: url(lang, "hizmetler/" + service.slug + "/") },
  ];
  const bodyHtml = article ? article.html : (serviceFallback[lang] || serviceFallback.en)(title);
  const faqs =
    (article && article.faq && article.faq.length ? article.faq : null) ||
    serviceFaqs[service.slug]?.[lang] ||
    [];
  const faqBlock =
    faqs.length > 0
      ? `<h2>${faqHeading[lang] || faqHeading.en}</h2>${faqs.map((f) => `<h3>${f.q}</h3><p>${f.a}</p>`).join("")}`
      : "";
  const related = services.filter((s) => s.slug !== service.slug && s.home).slice(0, 4);
  const heroImg = service.image
    ? `<figure style="margin:0 0 28px;border-radius:18px;overflow:hidden;aspect-ratio:16/9;background:var(--sand);"><img src="${asset(`/assets/img/${service.image}`)}" alt="${title}" width="1200" height="675" style="width:100%;height:100%;object-fit:cover;display:block;" loading="eager"></figure>`
    : "";
  const h1 = (service.h1 && service.h1[lang]) || title;
  const ticari = ticariLinkler(lang, HIZMET_TICARI[service.slug]);
  const svcPath = "hizmetler/" + service.slug + "/";
  // Hekim inceleme satırı + GEO kısa bilgi bloğu — yalnız hizmet yazısında reviewer / quick tanımlıysa.
  const svcUpdatedLabel = { tr: "Güncellendi", en: "Updated", de: "Aktualisiert", fr: "Mis à jour" };
  const svcReviewLine = article?.reviewer
    ? `<p class="article-review" style="font-size:13.5px;color:var(--muted-2);margin:0 0 24px;">${reviewedByLabel[lang] || reviewedByLabel.en}: <strong style="color:var(--ink-soft);">${article.reviewer}</strong>${article.reviewedAt ? ` · ${svcUpdatedLabel[lang] || svcUpdatedLabel.en}: <time datetime="${article.updatedAt || article.reviewedAt}">${article.updatedAt || article.reviewedAt}</time>` : ""}</p>`
    : "";
  const svcQuick = article?.quick?.length
    ? `<div style="border-radius:16px;border:1px solid rgba(43,35,24,.1);background:var(--cream);padding:22px 24px;margin:0 0 28px;">
      <h2 style="font-size:19px;margin:0 0 14px;">${article.quickTitle || ""}</h2>
      <dl style="margin:0;display:grid;gap:12px;">${article.quick
        .map((qa) => `<div><dt style="font-weight:700;font-size:14px;color:var(--gold);margin:0 0 2px;">${qa.label}</dt><dd style="margin:0;font-size:15px;line-height:1.55;color:var(--ink-soft);">${qa.value}</dd></div>`)
        .join("")}</dl>
    </div>`
    : "";
  const body = `${pageHero(lang, t.servicesEyebrow, h1, L(service.short, lang), crumbs)}
  <section class="section" style="padding-top:clamp(40px,5vw,64px);"><div class="container" style="max-width:860px;">
    ${heroImg}
    <div style="display:grid;grid-template-columns:1fr;gap:40px;">
      <article class="prose">${svcReviewLine}${svcQuick}${bodyHtml}
        ${videoBlocks(lang, svcPath)}
        ${faqBlock}
        ${ticari ? `<p style="margin-top:28px;display:flex;flex-wrap:wrap;gap:12px;">${ticari}</p>` : ""}
        <div style="margin-top:32px;display:flex;flex-wrap:wrap;gap:12px;">
          <a href="${url(lang, "iletisim/")}" class="btn btn-primary">${t.bookNow} ${icons.arrow()}</a>
          <a href="${waHref(null, lang)}" class="btn btn-ghost" target="_blank" rel="noopener">${icons.wa} WhatsApp</a>
        </div>
      </article>
    </div>
    <div style="margin-top:56px;">
      <h2 style="font-size:26px;margin-bottom:22px;">${t.relatedServices}</h2>
      <div class="grid-auto">${related
        .map(
          (s) => `<a href="${url(lang, "hizmetler/" + s.slug + "/")}" class="card service-card" style="display:block;color:inherit;padding:0;overflow:hidden;">${
            s.image
              ? `<div style="aspect-ratio:16/10;overflow:hidden;background:var(--sand);"><img src="${asset(`/assets/img/${s.image}`)}" alt="${L(s.titles, lang)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;"></div>`
              : `<div class="icon-box" style="margin:18px 18px 0;">${icons[s.icon] || icons.smile}</div>`
          }<div style="padding:16px 18px 18px;"><h3 style="font-size:20px;margin:0 0 6px;">${L(s.titles, lang)}</h3><p style="font-size:14px;color:var(--muted-2);margin:0;">${L(s.short, lang)}</p></div></a>`
        )
        .join("")}</div>
    </div>
  </div></section>
  ${turkeyTeethRelated(lang)}
  ${contactSection(lang)}`;
  const ogImage = service.image ? site.domain + asset(`/assets/img/${service.image}`) : undefined;
  const jsonld = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalProcedure",
      name: title,
      description: L(service.meta, lang),
      image: ogImage,
      provider: { "@id": site.domain + "/#organization" },
      url: site.domain + url(lang, "hizmetler/" + service.slug + "/"),
      inLanguage: langBCP47[lang] || "en-US",
    },
    breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ...videoSchemas(lang, svcPath),
  ];
  if (article?.reviewer) {
    jsonld.push({
      "@context": "https://schema.org",
      "@type": "MedicalWebPage",
      url: site.domain + url(lang, svcPath),
      name: h1,
      inLanguage: langBCP47[lang] || "en-US",
      reviewedBy: reviewerLd(article.reviewer, lang),
      ...(article.reviewedAt ? { lastReviewed: article.reviewedAt } : {}),
      publisher: { "@id": site.domain + "/#organization" },
    });
  }
  if (faqs.length) jsonld.push(faqSchema(faqs));
  // SEO: anahtar kelime önde başlık (service.seoTitle) varsa onu kullan; FR'de "in" değil "à".
  const cityIn = lang === "fr" ? "à Istanbul" : "in Istanbul";
  const seoTitle = service.seoTitle && service.seoTitle[lang];
  const pageTitle = seoTitle
    ? `${seoTitle} — ${site.brand}`
    : lang === "en" || lang === "de" || lang === "fr"
      ? `${title} ${cityIn} — ${site.brand}`
      : `${title} — ${site.brand}`;
  return { body, title: pageTitle, description: L(service.meta, lang), image: ogImage, jsonld };
}

// Doctors index
export function doctorsIndexPage(lang) {
  const t = i18n[lang];
  const crumbs = [crumbHome(lang), { name: t.nav.doctors, href: url(lang, "doktorlar/") }];
  const initials = (name) => name.replace(/^(Dr\.|Dt\.)\s*/gi, "").split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const avatarOrImg = (d) => d.image
    ? `<img src="${asset(`/assets/img/${d.image}`)}" alt="${d.name}">`
    : `<div style="width:100%;aspect-ratio:1;border-radius:50%;background:linear-gradient(135deg,var(--gold),var(--burgundy));display:flex;align-items:center;justify-content:center;font-family:var(--font-serif);font-size:36px;font-weight:700;color:#fff;">${initials(d.name)}</div>`;
  const card = (d) => `<a href="${url(lang, "doktorlar/" + d.slug + "/")}" class="doctor-card" style="display:block;color:inherit;">
    <div class="photo">${avatarOrImg(d)}</div>
    <div class="body"><h3 style="font-size:21px;margin-bottom:4px;">${d.name}</h3><p style="font-size:13.5px;color:var(--gold);font-weight:700;margin:0 0 10px;">${L(d.titles, lang)}</p><p style="font-size:14px;color:var(--muted-2);margin:0;">${L(d.bio, lang)}</p></div>
  </a>`;
  const body = `${pageHero(lang, "", t.doctorsTitle, t.doctorsLead, crumbs)}
  <section class="section" style="padding-top:clamp(40px,5vw,64px);"><div class="container">
    ${doctors.length
      ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:22px;">${doctors.map(card).join("")}</div>`
      : `<div class="prose" style="text-align:center;padding:40px 0;"><p style="font-size:17px;color:var(--muted-2);">${
          lang === "tr" ? "Hekim kadromuz güncellenmektedir. Detaylı bilgi için lütfen iletişime geçin."
          : lang === "de" ? "Unser Ärzteteam wird aktualisiert. Bitte kontaktieren Sie uns für weitere Informationen."
          : lang === "fr" ? "Notre équipe médicale est en cours de mise à jour. Veuillez nous contacter pour plus d'informations."
          : lang === "ar" ? "يتم تحديث فريق الأطباء لدينا. يرجى التواصل معنا لمزيد من المعلومات."
          : lang === "ru" ? "Состав врачей обновляется. Свяжитесь с нами для подробностей."
          : "Our medical team is being updated. Please contact us for details."
        }</p><a href="${url(lang, "iletisim/")}" class="btn btn-primary" style="margin-top:16px;">${
          lang === "tr" ? "İletişim" : lang === "de" ? "Kontakt" : lang === "fr" ? "Contact" : lang === "ar" ? "تواصل" : lang === "ru" ? "Связаться" : "Contact us"
        }</a></div>`
    }
  </div></section>
  ${contactSection(lang)}`;
  return {
    body,
    title: `${t.doctorsTitle} — ${site.brand}`,
    description: t.doctorsLead,
    jsonld: [breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href })))],
  };
}

export function doctorPage(lang, doctor) {
  const t = i18n[lang];
  const crumbs = [
    crumbHome(lang),
    { name: t.nav.doctors, href: url(lang, "doktorlar/") },
    { name: doctor.name, href: url(lang, "doktorlar/" + doctor.slug + "/") },
  ];
  const body = `${pageHero(lang, "", doctor.name, L(doctor.titles, lang), crumbs)}
  <section class="section" style="padding-top:clamp(40px,5vw,64px);"><div class="container">
    <div class="grid-2" style="grid-template-columns:.8fr 1.2fr;align-items:start;">
      <div style="border-radius:20px;overflow:hidden;aspect-ratio:4/5;background:var(--sand);box-shadow:var(--shadow);">${
        doctor.image
          ? `<img src="${asset(`/assets/img/${doctor.image}`)}" alt="${doctor.name}" style="width:100%;height:100%;object-fit:cover;">`
          : `<div style="width:100%;height:100%;background:linear-gradient(135deg,var(--gold),var(--burgundy));display:flex;align-items:center;justify-content:center;font-family:var(--font-serif);font-size:72px;font-weight:700;color:#fff;">${doctor.name.replace(/^(Dr\.|Dt\.)\s*/gi,"").split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase()}</div>`
      }</div>
      <div class="prose" style="margin:0;">
        <p style="font-size:13.5px;color:var(--gold);font-weight:700;text-transform:uppercase;letter-spacing:.1em;">${L(doctor.titles, lang)}</p>
        <p>${L(doctor.bio, lang)}</p>
        <div style="margin-top:24px;display:flex;flex-wrap:wrap;gap:12px;">
          <a href="${url(lang, "iletisim/")}" class="btn btn-primary">${t.bookNow} ${icons.arrow()}</a>
          <a href="${waHref(null, lang)}" class="btn btn-ghost" target="_blank" rel="noopener">${icons.wa} WhatsApp</a>
        </div>
      </div>
    </div>
  </div></section>
  ${contactSection(lang)}`;
  const jsonld = [
    {
      "@context": "https://schema.org",
      "@type": "Physician",
      name: doctor.name,
      jobTitle: L(doctor.titles, lang),
      ...(doctor.image ? { image: site.domain + asset("/assets/img/") + doctor.image } : {}),
      worksFor: { "@id": site.domain + "/#organization" },
      url: site.domain + url(lang, "doktorlar/" + doctor.slug + "/"),
    },
    breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
  ];
  return { body, title: `${doctor.name} — ${site.brand}`, description: `${doctor.name}, ${L(doctor.titles, lang)} — ${site.brand}`, jsonld };
}

// Blog index
export function blogIndexPage(lang, articles) {
  const t = i18n[lang];
  const crumbs = [crumbHome(lang), { name: t.nav.blog, href: url(lang, "blog/") }];
  const row = (a) => `<a href="${url(lang, "blog/" + a.slug + "/")}" class="article-row" style="color:inherit;">
    ${a.coverImage ? `<img class="article-thumb" src="${asset(`/assets/img/${a.coverImage}`)}" alt="" width="160" height="106" loading="lazy">` : ""}
    <div><h3 style="font-size:20px;margin-bottom:6px;">${a.title}</h3><p style="font-size:14.5px;color:var(--muted-2);margin:0;">${a.excerpt}</p></div>
    <span class="link-more">${t.readMore} ${icons.arrowSm}</span>
  </a>`;
  const body = `${pageHero(lang, "", t.blogTitle, t.blogLead, crumbs)}
  <section class="section" style="padding-top:clamp(40px,5vw,64px);"><div class="container" style="max-width:920px;">
    <div class="article-list">${articles.map(row).join("") || `<p>${t.blogLead}</p>`}</div>
  </div></section>
  ${contactSection(lang)}`;
  return {
    body,
    title: `${t.blogTitle} — ${site.brand}`,
    description: t.blogLead,
    jsonld: [breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href })))],
  };
}

export function articlePage(lang, article, relatedServiceSlug) {
  const t = i18n[lang];
  const crumbs = [
    crumbHome(lang),
    { name: t.nav.blog, href: url(lang, "blog/") },
    { name: article.title, href: url(lang, "blog/" + article.slug + "/") },
  ];
  const svc = services.find((s) => s.slug === relatedServiceSlug);
  // İç link: implant yazıları maliyet/fiyat sayfasına, zirkon yazıları fiyat sayfasına bağlanır
  // (DE/EN implant → maliyet; TR implant → /dis-implant-fiyat/; DE/EN zirkon → fiyat listesi).
  const maliyetYolu = { de: "zahnimplantate-tuerkei-kosten/", en: "dental-implants-turkey-cost/" }[lang];
  const fiyatLinki = (yol, etiket) => `<a class="btn btn-ghost" href="${url(lang, yol)}">${etiket} ${icons.arrowSm}</a>`;
  let maliyet = "";
  if (/implant/i.test(article.slug)) {
    if (maliyetYolu && t.implantsCostPage?.h1) maliyet = fiyatLinki(maliyetYolu, t.implantsCostPage.h1);
    else if (lang === "tr" && t.implantPricePage?.h1) maliyet = fiyatLinki("dis-implant-fiyat/", t.implantPricePage.h1);
  } else if (/zirkon|zircon/i.test(article.slug)) {
    const fiyatYolu = { de: "preise/", en: "turkey-teeth-price/" }[lang];
    if (fiyatYolu && t.pricesPage?.h1) maliyet = fiyatLinki(fiyatYolu, t.pricesPage.h1);
  }
  // All-on-4 / Hollywood Smile yazıları kendi ticari sayfasına; FR yazıları fiyat sayfasına.
  if (/all-on-4/i.test(article.slug)) maliyet += ticariLinkler(lang, ["allon4"]);
  if (/hollywood/i.test(article.slug)) maliyet += ticariLinkler(lang, ["hollywood"]);
  if (lang === "fr") maliyet += ticariLinkler(lang, ["fiyat"]);
  const cover = article.coverImage
    ? `<figure class="article-cover" style="margin:0 0 28px;"><img src="${asset(`/assets/img/${article.coverImage}`)}" alt="${article.title}" width="1536" height="1024" style="width:100%;height:auto;border-radius:18px;display:block;" loading="eager"></figure>`
    : "";
  // Avoid duplicate cover if HTML already embeds one
  let html = article.html || "";
  if (article.coverImage && html.includes(article.coverImage)) {
    /* keep embedded cover from generator */
  } else if (cover) {
    html = cover + html;
  }
  // Hekim inceleme satırı — yalnız içerikte reviewer + reviewedAt doluysa (seo:approve / onaylı PR).
  const updatedLabel = { tr: "Güncellendi", en: "Updated", de: "Aktualisiert", fr: "Mis à jour", ar: "تم التحديث", ru: "Обновлено" };
  const reviewLine = article.reviewer
    ? `<p class="article-review" style="font-size:13.5px;color:var(--muted-2);margin:0 0 24px;">${reviewedByLabel[lang] || reviewedByLabel.en}: <strong style="color:var(--ink-soft);">${article.reviewer}</strong>${article.reviewedAt ? ` · ${updatedLabel[lang] || updatedLabel.en}: <time datetime="${article.updatedAt || article.reviewedAt}">${article.updatedAt || article.reviewedAt}</time>` : ""}</p>`
    : "";
  const body = `${pageHero(lang, t.nav.blog, article.title, "", crumbs)}
  <section class="section" style="padding-top:clamp(30px,4vw,48px);"><div class="container" style="max-width:820px;">
    ${reviewLine}
    <article class="prose">${html}
      ${videoBlocks(lang, "blog/" + article.slug + "/")}
      ${svc || maliyet ? `<p style="margin-top:28px;display:flex;flex-wrap:wrap;gap:12px;">${svc ? `<a class="btn btn-ghost" href="${url(lang, "hizmetler/" + svc.slug + "/")}">${L(svc.titles, lang)} ${icons.arrowSm}</a>` : ""}${maliyet}</p>` : ""}
      <div style="margin-top:24px;display:flex;flex-wrap:wrap;gap:12px;">
        <a href="${url(lang, "iletisim/")}" class="btn btn-primary">${t.bookNow} ${icons.arrow()}</a>
        <a href="${waHref(null, lang)}" class="btn btn-ghost" target="_blank" rel="noopener">${icons.wa} WhatsApp</a>
      </div>
    </article>
  </div></section>
  ${turkeyTeethRelated(lang)}
  ${gurbetciRelated(lang, article.slug)}
  ${contactSection(lang)}`;
  const ogImage = article.coverImage ? site.domain + asset(`/assets/img/${article.coverImage}`) : undefined;
  const jsonld = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.excerpt,
      inLanguage: langBCP47[lang] || "en-US",
      datePublished: article.publishedAt || undefined,
      dateModified: article.updatedAt || article.reviewedAt || article.publishedAt || undefined,
      image: ogImage,
      author: article.author && article.author !== "MediDent Istanbul Clinical Team"
        ? { "@type": "Person", name: article.author, worksFor: { "@id": site.domain + "/#organization" } }
        : { "@id": site.domain + "/#organization" },
      ...(article.reviewer ? { reviewedBy: reviewerLd(article.reviewer, lang) } : {}),
      publisher: { "@id": site.domain + "/#organization" },
      mainEntityOfPage: site.domain + url(lang, "blog/" + article.slug + "/"),
    },
    ...videoSchemas(lang, "blog/" + article.slug + "/"),
    ...(article.faq?.length ? [faqSchema(article.faq)] : []),
    breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
  ];
  return {
    body,
    title: `${article.title} — ${site.brand}`,
    description: article.metaDescription || article.excerpt,
    image: ogImage,
    ogType: "article",
    publishedTime: article.publishedAt || undefined,
    jsonld,
  };
}

// About
export function aboutPage(lang) {
  const t = i18n[lang];
  const crumbs = [crumbHome(lang), { name: t.nav.about, href: url(lang, "hakkimizda/") }];
  const badges = {
    tr: ["Sağlık turizmi koordinasyonu", "Steril & modern klinik", "CAD/CAM laboratuvar", "Uluslararası hasta deneyimi"],
    en: ["Health tourism coordination", "Sterile modern clinic", "CAD/CAM laboratory", "International patient experience"],
    de: ["Koordination für Zahntourismus", "Sterile moderne Klinik", "CAD/CAM-Labor", "Internationale Patientenerfahrung"],
  };
  const body = `${pageHero(lang, t.aboutEyebrow, t.aboutTitle, "", crumbs)}
  <section class="section" style="padding-top:clamp(30px,4vw,48px);"><div class="container">
    <div class="grid-2" style="grid-template-columns:1.05fr .95fr;">
      <div class="prose" style="margin:0;">
        <p>${t.aboutP1}</p>
        <p>${t.aboutP2}</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;">
          ${(badges[lang] || badges.en)
            .map((x) => `<span style="display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;background:var(--cream-2);color:var(--gold);font-weight:700;font-size:13.5px;">${x}</span>`)
            .join("")}
        </div>
      </div>
      <div style="border-radius:24px;overflow:hidden;aspect-ratio:4/5;background:var(--sand);box-shadow:var(--shadow-lg);"><img src="${src(img.about)}" alt="${site.brand}" style="width:100%;height:100%;object-fit:cover;"></div>
    </div>
  </div></section>
  ${contactSection(lang)}`;
  return {
    body,
    title: `${t.nav.about} — ${site.brand}`,
    description: t.aboutP1,
    jsonld: [orgSchema(lang), breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href })))],
  };
}

// Contact page (form + map)
export function contactPage(lang) {
  const t = i18n[lang];
  const crumbs = [crumbHome(lang), { name: t.nav.contact, href: url(lang, "iletisim/") }];
  const districtsSection = t.contactDistrictsTitle
    ? `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
      <h2 style="font-size:22px;margin:0 0 12px;">${t.contactDistrictsTitle}</h2>
      <p style="color:var(--ink-soft);margin:0 0 16px;">${t.contactDistrictsLead}</p>
      ${
        t.contactDistricts?.length
          ? `<div style="display:flex;flex-wrap:wrap;gap:8px;">${t.contactDistricts
              .map(
                (d) =>
                  `<span style="background:var(--cream-2);border-radius:999px;padding:6px 14px;font-size:13.5px;color:var(--ink-soft);">${d}</span>`
              )
              .join("")}</div>`
          : ""
      }
    </div></section>`
    : "";
  const faqItem = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;
  const faqSection =
    t.contactFaqs?.length
      ? `<section class="section section-alt"><div class="container" style="max-width:820px;">
      <h2 style="font-size:22px;margin:0 0 20px;">${t.faqTitle}</h2>
      <div class="faq" data-reveal>${t.contactFaqs.map(faqItem).join("")}</div>
    </div></section>`
      : "";
  const body = `${pageHero(lang, t.contactEyebrow, t.contactTitle, t.contactLead, crumbs)}
  <section class="section" style="padding-top:0;padding-bottom:0;"><div class="container" data-quote-summary style="display:none;"></div></section>
  ${contactSection(lang, { heading: false })}
  <section class="section" style="padding-top:0;"><div class="container">
    <div style="border-radius:20px;overflow:hidden;box-shadow:var(--shadow);aspect-ratio:16/7;background:var(--sand);">
      <iframe src="${site.mapsEmbed}" width="100%" height="100%" style="border:0;" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="${site.brand}"></iframe>
    </div>
  </div></section>
  ${districtsSection}
  ${faqSection}`;
  return {
    body,
    title: `${t.nav.contact} — ${site.brand}`,
    description: t.contactLead,
    jsonld: [
      orgSchema(lang),
      ...(t.contactFaqs?.length ? [faqSchema(t.contactFaqs)] : []),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

// Prices / cost landing page — DE ("preise/") + EN ("turkey-teeth-price/") only.
// Keyword targeting comes from Google Trends research: DE has no single strong
// "price" long-tail (uses the already-confirmed zahnimplantate/zahnklinik/zahnersatz
// terms instead), EN is built around "turkey teeth price" — by far the strongest
// price-intent term found (~3x "turkey dental prices").
export function pricesPage(lang) {
  const t = i18n[lang];
  const p = t.pricesPage;
  const slug = lang === "de" ? "preise/" : lang === "fr" ? "prix-implants-dentaires-turquie/" : "turkey-teeth-price/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];

  const priceCell = (item) => {
    if (item.priceOnRequest) return t.calc.onRequest;
    const opt = item.options[0];
    const amount = `€${opt.price.toLocaleString("de-DE")}`;
    return item.options.length > 1 ? `${L(uiBits.fromPriceLabel, lang)} ${amount}` : amount;
  };

  const table = `<div style="overflow-x:auto;border-radius:16px;border:1px solid rgba(43,35,24,.1);">
    <table style="width:100%;border-collapse:collapse;font-size:15px;">
      <thead><tr style="background:var(--cream-2);">
        <th style="text-align:left;padding:14px 18px;font-weight:700;color:var(--ink);">${p.tableTreatment}</th>
        <th style="text-align:right;padding:14px 18px;font-weight:700;color:var(--ink);">${p.tablePrice}</th>
      </tr></thead>
      <tbody>
        ${priceCalc
          .map(
            (item, i) => `<tr style="${i % 2 ? "background:var(--cream);" : ""}border-top:1px solid rgba(43,35,24,.08);">
          <td style="padding:14px 18px;color:var(--ink-soft);">${
            item.key === "bonding"
              ? `<a href="${url(lang, lang === "de" ? "composite-bonding-tuerkei/" : lang === "fr" ? "composite-bonding-turquie/" : "composite-bonding-turkey/")}" style="color:var(--ink-soft);text-decoration:underline;">${L(item.titles, lang)}</a>`
              : L(item.titles, lang)
          }</td>
          <td style="padding:14px 18px;text-align:right;font-weight:700;color:var(--ink);white-space:nowrap;">${priceCell(item)}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>
  </div>`;

  const faqItem = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;

  // İki seçenekli CTA (WA birincil + sayfa içi form ikincil) — şimdilik DE/FR (Enes talebi).
  const hasTwoOptionCta = (lang === "de" || lang === "fr") && p.ctaPrimary;
  const heroCta = hasTwoOptionCta
    ? heroTwoOptionCta(
        waHref(null, lang),
        p.ctaPrimary,
        p.ctaPrimaryNote,
        p.ctaSecondary,
        p.ctaSecondaryNote
      )
    : "";

  // GEO alıntılanabilir kısa cevap bloğu — gerçek fiyat verisiyle, sadece
  // i18n'de p.quickAnswer tanımlıysa render edilir (şimdilik DE).
  const quickAnswerSection = p.quickAnswer
    ? `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <div data-reveal style="border-radius:16px;border:1px solid rgba(43,35,24,.1);background:var(--cream);padding:22px 24px;">
      <h2 style="font-size:19px;margin:0 0 14px;">${p.quickAnswerTitle}</h2>
      <dl style="margin:0;display:grid;gap:12px;">
        ${p.quickAnswer
          .map(
            (qa) => `<div><dt style="font-weight:700;font-size:14px;color:var(--gold);margin:0 0 2px;">${qa.label}</dt><dd style="margin:0;font-size:15px;line-height:1.55;color:var(--ink-soft);">${qa.value}</dd></div>`
          )
          .join("")}
      </dl>
    </div>
  </div></section>`
    : "";

  const reviewLabel = { de: "Inhalt geprüft von", en: "Reviewed by", fr: "Contenu vérifié par" }[lang] || "İçerik incelendi";
  const updatedLabel = { de: "Aktualisiert", en: "Updated", fr: "Mis à jour" }[lang] || "Güncelleme";
  const reviewLine = p.reviewerName
    ? `<p style="font-size:13.5px;color:var(--muted-2);margin:12px 0 0;max-width:820px;">${reviewLabel}: <strong style="color:var(--ink-soft);">${p.reviewerName}${p.reviewerTitle ? ` (${p.reviewerTitle})` : ""}</strong>${p.reviewedAt ? ` · ${updatedLabel}: ${p.reviewedAt}` : ""}</p>`
    : "";

  const body = `${pageHero(lang, p.eyebrow, p.h1, p.lead, crumbs, heroCta)}
  ${quickAnswerSection}
  <section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.tableTitle}</h2>
    ${table}
    ${reviewLine}
  </div></section>
  ${hasTwoOptionCta ? landingCtaBand(lang) : ""}
  ${priceCalcSection(lang)}
  ${xraySection(lang)}
  ${brandsSection(lang)}
  ${hasTwoOptionCta ? landingCtaBand(lang) : ""}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq" data-reveal>${p.faqs.map(faqItem).join("")}</div>
  </div></section>
  ${turkeyTeethRelated(lang)}
  ${contactSection(lang)}`;

  return {
    body,
    title: `${p.h1} — ${site.brand}`,
    description: p.lead,
    jsonld: [
      orgSchema(lang),
      faqSchema(p.faqs),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
      ...(p.reviewerName
        ? [
            {
              "@context": "https://schema.org",
              "@type": "MedicalWebPage",
              name: p.h1,
              url: site.domain + url(lang, slug),
              reviewedBy: reviewerLd(p.reviewerName, lang),
              lastReviewed: p.reviewedAt || undefined,
            },
          ]
        : []),
    ],
  };
}

// Composite bonding landing page — DE ("composite-bonding-tuerkei/") + EN
// ("composite-bonding-turkey/") only. Structure mirrors what ranks for
// competitors (intro, bonding-vs-veneers comparison, price, FAQ) kept to our
// site's usual length — no need to match their 3–4k word pages.
export function bondingPage(lang) {
  const t = i18n[lang];
  const p = t.bondingPage;
  const slug = lang === "de" ? "composite-bonding-tuerkei/" : lang === "fr" ? "composite-bonding-turquie/" : "composite-bonding-turkey/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];

  const compareTable = `<div style="overflow-x:auto;border-radius:16px;border:1px solid rgba(43,35,24,.1);">
    <table style="width:100%;border-collapse:collapse;font-size:14.5px;">
      <thead><tr style="background:var(--cream-2);">
        <th style="text-align:left;padding:14px 16px;"></th>
        <th style="text-align:left;padding:14px 16px;font-weight:700;color:var(--ink);">${p.compareHeadBonding}</th>
        <th style="text-align:left;padding:14px 16px;font-weight:700;color:var(--ink);">${p.compareHeadVeneer}</th>
      </tr></thead>
      <tbody>
        ${p.compareRows
          .map(
            (r, i) => `<tr style="${i % 2 ? "background:var(--cream);" : ""}border-top:1px solid rgba(43,35,24,.08);">
          <td style="padding:12px 16px;font-weight:700;color:var(--ink-soft);">${r.label}</td>
          <td style="padding:12px 16px;color:var(--muted-2);">${r.bonding}</td>
          <td style="padding:12px 16px;color:var(--muted-2);">${r.veneer}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>
  </div>`;

  const faqItem = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;

  const body = `${pageHero(lang, p.eyebrow, p.h1, p.lead, crumbs)}
  <section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 14px;">${p.introTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 36px;">${p.introText}</p>
    <h2 style="font-size:22px;margin:0 0 20px;">${p.compareTitle}</h2>
    ${compareTable}
    <p style="font-size:13px;color:var(--muted-2);margin:16px 0 0;">${p.priceNote}</p>
  </div></section>
  ${priceCalcSection(lang)}
  ${xraySection(lang)}
  ${brandsSection(lang)}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq" data-reveal>${p.faqs.map(faqItem).join("")}</div>
  </div></section>
  ${turkeyTeethRelated(lang)}
  ${contactSection(lang)}`;

  return {
    body,
    title: `${p.h1} — ${site.brand}`,
    description: p.lead,
    jsonld: [
      orgSchema(lang),
      faqSchema(p.faqs),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

/** Dental implants cost landing — DE (`zahnimplantate-tuerkei-kosten/`) + EN (`dental-implants-turkey-cost/`). */
export function implantsCostPage(lang) {
  const t = i18n[lang];
  const p = t.implantsCostPage;
  if (!p) {
    throw new Error(`implantsCostPage copy missing for lang=${lang}`);
  }
  const slug = lang === "de" ? "zahnimplantate-tuerkei-kosten/" : "dental-implants-turkey-cost/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const implantItem = priceCalc.find((i) => i.key === "implant");
  const unitLabel = (qty) =>
    lang === "de" ? (qty > 1 ? "Implantate" : "Implantat") : qty > 1 ? "implants" : "implant";
  const priceTable = implantItem
    ? `<div style="overflow-x:auto;border-radius:16px;border:1px solid rgba(43,35,24,.1);">
    <table style="width:100%;border-collapse:collapse;font-size:15px;">
      <thead><tr style="background:var(--cream-2);">
        <th style="text-align:left;padding:14px 18px;font-weight:700;color:var(--ink);">${t.pricesPage.tableTreatment}</th>
        <th style="text-align:right;padding:14px 18px;font-weight:700;color:var(--ink);">${t.pricesPage.tablePrice}</th>
      </tr></thead>
      <tbody>
        ${implantItem.options
          .map(
            (opt, i) => `<tr style="${i % 2 ? "background:var(--cream);" : ""}border-top:1px solid rgba(43,35,24,.08);">
          <td style="padding:14px 18px;color:var(--ink-soft);">${opt.qty} ${unitLabel(opt.qty)}</td>
          <td style="padding:14px 18px;text-align:right;font-weight:700;color:var(--ink);">€${opt.price.toLocaleString("de-DE")}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>
  </div>`
    : "";

  const faqItem = (f) =>
    `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;

  const steps = (p.steps || [])
    .map(
      (s, i) => `<div style="display:flex;gap:14px;margin:0 0 16px;">
      <div style="flex:0 0 28px;height:28px;border-radius:50%;background:var(--burgundy);color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;">${i + 1}</div>
      <div><div style="font-weight:700;margin:0 0 4px;">${s.t}</div><p style="margin:0;color:var(--muted);font-size:15px;line-height:1.55;">${s.d}</p></div>
    </div>`
    )
    .join("");

  const safetyList = (p.safetyItems || []).map((s) => `<li style="margin:0 0 8px;">${s}</li>`).join("");

  const geoSlugs =
    lang === "de"
      ? {
          def: "was-ist-ein-zahnimplantat",
          materials: "materialien-marken-zirkon-implantate-tuerkei",
          safety: "ist-zahnbehandlung-in-der-tuerkei-sicher",
          whyCheaper: "warum-ist-zahnbehandlung-in-der-tuerkei-guenstiger",
        }
      : {
          def: "what-is-a-dental-implant",
          materials: "zirconia-vs-emax-implant-brands-turkey",
          safety: "is-dental-treatment-in-turkey-safe",
          whyCheaper: "why-is-dental-treatment-cheaper-in-turkey",
        };
  const priceListSlug = lang === "de" ? "preise/" : "turkey-teeth-price/";
  const links = [
    { href: url(lang, "geo/" + geoSlugs.def + "/"), label: p.geoLinkLabel },
    { href: url(lang, "geo/" + geoSlugs.materials + "/"), label: p.materialsLinkLabel },
    { href: url(lang, "geo/" + geoSlugs.safety + "/"), label: p.safetyLinkLabel },
    { href: url(lang, "geo/" + geoSlugs.whyCheaper + "/"), label: p.whyCheaperLinkLabel },
    { href: url(lang, priceListSlug), label: p.priceListLinkLabel },
  ]
    .map((l) => `<a href="${l.href}" class="btn btn-ghost" style="padding:10px 16px;">${l.label}</a>`)
    .join("");

  const publishedAt = "2026-09-11";
  const updatedAt = "2026-09-11";
  const pageUrl = site.domain + url(lang, slug);

  // GEO alıntılanabilir kısa cevap bloğu — gerçek fiyat/geliş verisiyle,
  // sadece i18n'de p.quickAnswer tanımlıysa render edilir.
  const quickAnswerSection = p.quickAnswer
    ? `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <div data-reveal style="border-radius:16px;border:1px solid rgba(43,35,24,.1);background:var(--cream);padding:22px 24px;">
      <h2 style="font-size:19px;margin:0 0 14px;">${p.quickAnswerTitle}</h2>
      <dl style="margin:0;display:grid;gap:12px;">
        ${p.quickAnswer
          .map(
            (qa) => `<div><dt style="font-weight:700;font-size:14px;color:var(--gold);margin:0 0 2px;">${qa.label}</dt><dd style="margin:0;font-size:15px;line-height:1.55;color:var(--ink-soft);">${qa.value}</dd></div>`
          )
          .join("")}
      </dl>
    </div>
  </div></section>`
    : "";

  const reviewLine = p.reviewerName
    ? `<p style="font-size:13.5px;color:var(--muted-2);margin:12px 0 0;max-width:820px;">${lang === "de" ? "Inhalt geprüft von" : "Reviewed by"}: <strong style="color:var(--ink-soft);">${p.reviewerName}${p.reviewerTitle ? ` (${p.reviewerTitle})` : ""}</strong>${p.reviewedAt ? ` · ${lang === "de" ? "Aktualisiert" : "Updated"}: ${p.reviewedAt}` : ""}</p>`
    : "";

  const body = `${pageHero(lang, p.eyebrow, p.h1, p.lead, crumbs)}
  ${landingCtaBand(lang)}
  ${quickAnswerSection}
  <section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    ${landingDoctorCard(lang)}
    <h2 style="font-size:22px;margin:0 0 14px;">${p.introTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 28px;">${p.introText}</p>
    <h2 style="font-size:24px;margin:0 0 20px;">${p.tableTitle}</h2>
    ${priceTable}
    <p style="font-size:13px;color:var(--muted-2);margin:16px 0 0;">${p.priceNote}</p>
    ${reviewLine}
  </div></section>
  ${landingBaSection(lang)}
  ${landingCasesStrip(lang, ["aug-17-2.jpg", "sep-27-3.jpg", "jun-8-3.jpg"])}
  ${landingCompareTable(lang, p.compareRows || [])}
  ${landingTripTimeline(lang, p.tripStages || [])}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 18px;">${p.stepsTitle}</h2>
    ${steps}
  </div></section>
  <section class="section"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 14px;">${p.safetyTitle}</h2>
    <ul style="font-size:15.5px;line-height:1.7;color:var(--muted);padding-left:20px;margin:0 0 28px;">${safetyList}</ul>
    <h2 style="font-size:22px;margin:0 0 14px;">${p.aftercareTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0;">${p.aftercareText}</p>
    <div style="margin-top:28px;display:flex;flex-wrap:wrap;gap:10px;">${links}</div>
  </div></section>
  ${priceCalcSection(lang)}
  ${xraySection(lang)}
  ${brandsSection(lang)}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq" data-reveal>${p.faqs.map(faqItem).join("")}</div>
  </div></section>
  ${landingCtaBand(lang)}
  ${turkeyTeethRelated(lang)}
  ${contactSection(lang)}`;

  return {
    body,
    title: `${p.metaTitle || p.h1} — ${site.brand}`,
    description: p.lead,
    publishedTime: publishedAt,
    modifiedTime: updatedAt,
    jsonld: [
      orgSchema(lang),
      faqSchema(p.faqs),
      landingArticleSchema({
        lang,
        pageUrl,
        headline: p.h1,
        description: p.lead,
        publishedAt,
        updatedAt,
        reviewer: p.reviewerName ? { name: p.reviewerName, title: p.reviewerTitle } : undefined,
      }),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

// Diş implant fiyat landing — TR only (`dis-implant-fiyat/`). Ads mesaj
// eşleşmesi: SKAG 1-4 (DE gurbetçi, TR dil). Tek sayfa, ?h= parametresiyle
// Dynamic Text Replacement (H1/lead/CTA) — bkz. i18n implantPricePage.variants
// ve docs/google-ads/kampanya-kurulum-taslagi-2026-09-24.md
export function implantPricePage(lang) {
  const t = i18n[lang];
  const p = t.implantPricePage;
  const slug = "dis-implant-fiyat/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const wa = waHref(null, "tr");

  const table = `<div style="overflow-x:auto;border-radius:16px;border:1px solid rgba(43,35,24,.1);">
    <table style="width:100%;border-collapse:collapse;font-size:15px;">
      <thead><tr style="background:var(--cream-2);">
        <th style="text-align:left;padding:14px 18px;font-weight:700;color:var(--ink);">Tedavi</th>
        <th style="text-align:right;padding:14px 18px;font-weight:700;color:var(--ink);">Fiyat</th>
      </tr></thead>
      <tbody>
        ${p.priceTable
          .map(
            (row, i) => `<tr style="${i % 2 ? "background:var(--cream);" : ""}border-top:1px solid rgba(43,35,24,.08);">
          <td style="padding:14px 18px;color:var(--ink-soft);">${row.label}</td>
          <td style="padding:14px 18px;text-align:right;font-weight:700;color:var(--ink);white-space:nowrap;">${row.price}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>
  </div>`;

  // 1) Hero — H1/lead DTR ile değişebilir, 2 CTA + gerçek güven rozetleri (t.stats)
  const trustBadges = (t.stats || [])
    .map((s) => {
      const val = s.dec ? s.to.toFixed(s.dec) : s.sep ? Math.round(s.to).toLocaleString("tr-TR") : Math.round(s.to);
      return `<div style="display:flex;align-items:baseline;gap:6px;"><strong style="font-size:19px;color:var(--ink);">${val}${s.suffix || (s.dec ? "" : "+")}</strong><span style="font-size:13px;color:var(--muted-2);">${s.label}</span></div>`;
    })
    .join("");

  const heroSection = `<section class="page-hero"><div class="container">
    ${breadcrumb(lang, crumbs)}
    <div class="eyebrow">${p.eyebrow}</div>
    <h1 data-dtr-h1 style="font-size:clamp(34px,5vw,60px);margin:0 0 14px;max-width:820px;">${p.h1}</h1>
    <p data-dtr-lead class="lead" style="max-width:680px;">${p.lead}</p>
    <div style="display:flex;flex-wrap:wrap;gap:20px 28px;margin:22px 0 28px;align-items:flex-start;">
      <div style="max-width:300px;">
        <a data-dtr-cta href="${wa}" target="_blank" rel="noopener" class="btn" style="background:#25D366;color:#fff;padding:15px 28px;font-size:15.5px;">${icons.wa} ${p.ctaPrimary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${p.ctaPrimaryNote}</p>
      </div>
      <div style="max-width:300px;">
        <a href="#iletisim" data-scroll-form class="btn btn-outline-red" style="padding:15px 28px;font-size:15.5px;">${p.ctaSecondary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${p.ctaSecondaryNote}</p>
      </div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:24px;">${trustBadges}</div>
  </div></section>`;

  // 2) Fiyata neler dahil — gerçek paket içeriği (content.mjs packages.implant)
  const implantPkg = packages.find((pk) => pk.key === "implant");
  const inclusionsBlock = implantPkg
    ? `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">${landingInclusions(lang, implantPkg.items[lang] || implantPkg.items.tr)}</div></section>`
    : "";

  // 3) Fiyat tablosu + marka karşılaştırması (Straumann/Osstem/Neodent/ImplantSwiss)
  // Metin kartı — marka logosu YOK (telif riski); menşe ülke + kısa açıklama.
  const coreBrands = implantBrands.filter((b) => ["straumann", "osstem", "neodent", "implantswiss"].includes(b.key));
  const brandCards = coreBrands
    .map(
      (b) => `<div class="card" data-reveal style="padding:20px;">
      ${b.origin ? `<div style="font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--gold);margin-bottom:8px;">${L(b.origin, lang)}</div>` : ""}
      <h4 style="margin:0 0 6px;font-size:16px;">${L(b.titles, lang)}</h4>
      <p style="font-size:13.5px;line-height:1.55;color:var(--muted-2);margin:0;">${L(b.desc, lang)}</p>
    </div>`
    )
    .join("");

  // GEO alıntılanabilir kısa cevap bloğu — gerçek fiyat/geliş/kapsam bilgisi,
  // soru-cevap formatında (AI arama motorlarının doğrudan alıntılayabilmesi için).
  const quickAnswerSection = p.quickAnswer
    ? `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <div data-reveal style="border-radius:16px;border:1px solid rgba(43,35,24,.1);background:var(--cream);padding:22px 24px;">
      <h2 style="font-size:19px;margin:0 0 14px;">${p.quickAnswerTitle}</h2>
      <dl style="margin:0;display:grid;gap:12px;">
        ${p.quickAnswer
          .map(
            (qa) => `<div><dt style="font-weight:700;font-size:14px;color:var(--gold);margin:0 0 2px;">${qa.label}</dt><dd style="margin:0;font-size:15px;line-height:1.55;color:var(--ink-soft);">${qa.value}</dd></div>`
          )
          .join("")}
      </dl>
    </div>
  </div></section>`
    : "";

  const reviewLine = p.reviewerName
    ? `<p style="font-size:13.5px;color:var(--muted-2);margin:0 0 20px;max-width:820px;">İçerik incelendi: <strong style="color:var(--ink-soft);">${p.reviewerName}${p.reviewerTitle ? ` (${p.reviewerTitle})` : ""}</strong>${p.reviewedAt ? ` · Güncelleme: ${p.reviewedAt}` : ""}</p>`
    : "";

  const priceSection = `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 14px;">${p.introTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 28px;">${p.introText}</p>
    <h2 style="font-size:24px;margin:0 0 20px;">${p.priceTitle}</h2>
    ${table}
    <p style="font-size:13px;color:var(--muted-2);margin:16px 0 12px;">${p.priceNote}</p>
    ${reviewLine}
    ${brandCards ? `<h2 style="font-size:22px;margin:0 0 6px;">${p.brandsTitle}</h2><p style="font-size:15px;color:var(--muted);margin:0 0 20px;">${p.brandsLead}</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">${brandCards}</div>` : ""}
  </div></section>`;

  // 6) Doktorlar — gerçek hekim kadrosu (content.mjs doctors)
  const initials = (name) => name.replace(/^(Dr\.|Dt\.)\s*/gi, "").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const avatarOrImg = (d) =>
    d.image
      ? `<img src="${asset(`/assets/img/${d.image}`)}" alt="${d.name}" style="width:100%;height:100%;object-fit:cover;">`
      : `<div style="width:100%;height:100%;border-radius:50%;background:linear-gradient(135deg,var(--gold),var(--burgundy));display:flex;align-items:center;justify-content:center;font-family:var(--font-serif);font-size:24px;font-weight:700;color:#fff;">${initials(d.name)}</div>`;
  const doctorCard = (d) => `<a href="${url(lang, "doktorlar/" + d.slug + "/")}" data-reveal style="display:block;color:inherit;text-decoration:none;border-radius:16px;border:1px solid rgba(43,35,24,.1);padding:18px;text-align:center;background:var(--cream);">
    <div style="width:72px;height:72px;border-radius:50%;overflow:hidden;margin:0 auto 12px;">${avatarOrImg(d)}</div>
    <div style="font-weight:800;font-size:15px;color:var(--ink);">${d.name}</div>
    <div style="font-size:12.5px;color:var(--gold);font-weight:700;margin-top:2px;">${L(d.titles, lang)}</div>
  </a>`;
  const doctorsSection = doctors.length
    ? `<section class="section section-alt"><div class="container">
    <div style="text-align:center;max-width:620px;margin:0 auto clamp(30px,4vw,44px);">
      <h2 style="margin:0 0 10px;">${p.doctorsTitle}</h2>
      <p style="font-size:15.5px;color:var(--muted);margin:0;">${p.doctorsLead}</p>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px;">${doctors.map(doctorCard).join("")}</div>
  </div></section>`
    : "";

  // 7) Hasta yorumları — gerçek yorumlar (i18n tr.reviews)
  const reviewCard = (r) => `<div class="review" data-reveal>
    <div class="stars">★★★★★</div>
    <p style="font-size:14.5px;line-height:1.6;color:#F4EEE4;margin:12px 0 16px;">"${r.text}"</p>
    <div style="display:flex;align-items:center;gap:10px;">
      <div class="avatar">${r.initials}</div>
      <div style="line-height:1.25;"><div style="font-weight:700;font-size:13.5px;color:#fff;">${r.name}</div><div style="font-size:12px;color:#A89D8B;">${r.place}</div></div>
    </div>
  </div>`;
  const reviewsSection = (t.reviews || []).length
    ? `<section class="section section-dark"><div class="container">
    <div style="text-align:center;max-width:600px;margin:0 auto clamp(30px,4vw,44px);">
      <h2 style="margin:0 0 10px;">${t.reviewsTitle}</h2>
      <p style="font-size:15px;color:#C9BEAC;margin:0;">${t.reviewsLead}</p>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;">${t.reviews.map(reviewCard).join("")}</div>
  </div></section>`
    : "";

  const tripStages = (t.process || []).map((s) => ({ t: s.t, d: s.d }));

  const faqItem = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;

  // Dynamic Text Replacement — ?h= parametresi SADECE bu sabit whitelist'ten
  // (p.variants) seçim yapar; ham parametre hiçbir zaman DOM'a yazılmaz.
  const dtrScript = `<script>(function(){
    var V=${JSON.stringify(p.variants)};
    var k=new URLSearchParams(location.search).get('h');
    var v=k&&Object.prototype.hasOwnProperty.call(V,k)?V[k]:null;
    if(!v)return;
    var h1=document.querySelector('[data-dtr-h1]'); if(h1&&v.h1)h1.textContent=v.h1;
    var lead=document.querySelector('[data-dtr-lead]'); if(lead&&v.lead)lead.textContent=v.lead;
    var ctas=document.querySelectorAll('[data-dtr-cta]'); if(v.cta)ctas.forEach(function(el){var wa=el.querySelector('svg');el.textContent='';if(wa)el.appendChild(wa);el.appendChild(document.createTextNode(' '+v.cta));});
    if(v.h1)document.title=v.h1+' — ${site.brand}';
  })();</script>`;

  const videoSection = videoBlocks(lang, slug)
    ? `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">${videoBlocks(lang, slug)}</div></section>`
    : "";

  const body = `${heroSection}
  ${inclusionsBlock}
  ${quickAnswerSection}
  ${priceSection}
  ${videoSection}
  ${priceCalcSection(lang, { stayOnPage: true })}
  ${landingCtaBand(lang)}
  ${landingCompareTable(lang, p.compareRows || [])}
  ${landingBaSection(lang)}
  ${landingCasesStrip(lang, ["aug-17-2.jpg", "sep-27-3.jpg", "jun-8-3.jpg"])}
  ${doctorsSection}
  ${reviewsSection}
  ${landingCtaBand(lang)}
  ${landingTripTimeline(lang, tripStages)}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq" data-reveal>${p.faqs.map(faqItem).join("")}</div>
  </div></section>
  ${contactSection(lang)}
  ${dtrScript}`;

  return {
    body,
    title: `${p.h1} — ${site.brand}`,
    description: p.lead,
    adLanding: true,
    jsonld: [
      orgSchema(lang),
      faqSchema(p.faqs),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
      ...videoSchemas(lang, slug),
      ...(p.reviewerName
        ? [
            {
              "@context": "https://schema.org",
              "@type": "MedicalWebPage",
              name: p.h1,
              url: site.domain + url(lang, slug),
              reviewedBy: reviewerLd(p.reviewerName, lang),
              lastReviewed: p.reviewedAt || undefined,
            },
          ]
        : []),
    ],
  };
}

/**
 * Gurbetçi (Almanya/Avrupa'daki Türk diasporası) için seyahat odaklı implant +
 * zirkonyum landing — TR only (`istanbulda-implant-ve-zirkonyum/`). Kasıtlı
 * olarak fiyat tablosu YOK (bkz. `dis-implant-fiyat/`, zaten fiyat odaklı) —
 * bu sayfa yerine seyahat planı, otel/transfer ve Alman sigortası fatura
 * desteğine odaklanır. İnceleyen hekimler site `doctors` listesinden DEĞİL —
 * Enes'in 2026-11-09'da onayladığı isimler (bkz. proje hafızası); `doctors`
 * listesindeki eski şablon profilleri bilinçli olarak kullanılmadı (21.12.2026 kaldırıldı).
 */
export function implantZirconiaTravelPage(lang) {
  const t = i18n[lang];
  const p = t.implantZirconiaTravelPage;
  const slug = "istanbulda-implant-ve-zirkonyum/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const wa = waHref(null, lang);

  const trustBadges = (t.stats || [])
    .map((s) => {
      const val = s.dec ? s.to.toFixed(s.dec) : s.sep ? Math.round(s.to).toLocaleString("tr-TR") : Math.round(s.to);
      return `<div style="display:flex;align-items:baseline;gap:6px;"><strong style="font-size:19px;color:var(--ink);">${val}${s.suffix || (s.dec ? "" : "+")}</strong><span style="font-size:13px;color:var(--muted-2);">${s.label}</span></div>`;
    })
    .join("");

  const heroSection = `<section class="page-hero"><div class="container">
    ${breadcrumb(lang, crumbs)}
    <div class="eyebrow">${p.eyebrow}</div>
    <h1 style="font-size:clamp(34px,5vw,60px);margin:0 0 14px;max-width:820px;">${p.h1}</h1>
    <p class="lead" style="max-width:680px;">${p.lead}</p>
    <div style="display:flex;flex-wrap:wrap;gap:20px 28px;margin:22px 0 28px;align-items:flex-start;">
      <div style="max-width:300px;">
        <a href="${wa}" target="_blank" rel="noopener" class="btn" style="background:#25D366;color:#fff;padding:15px 28px;font-size:15.5px;">${icons.wa} ${p.ctaPrimary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${p.ctaPrimaryNote}</p>
      </div>
      <div style="max-width:300px;">
        <a href="#iletisim" data-scroll-form class="btn btn-outline-red" style="padding:15px 28px;font-size:15.5px;">${p.ctaSecondary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${p.ctaSecondaryNote}</p>
      </div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:24px;">${trustBadges}</div>
  </div></section>`;

  // Fiyata/pakete neler dahil — content.mjs packages.implant (zaten doğrulanmış içerik, bkz. dis-implant-fiyat).
  const implantPkg = packages.find((pk) => pk.key === "implant");
  const inclusionsBlock = implantPkg
    ? `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">${landingInclusions(lang, implantPkg.items[lang] || implantPkg.items.tr)}</div></section>`
    : "";

  const introSection = `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 14px;">${p.introTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0;">${p.introText}</p>
  </div></section>`;

  const travelSection = `<section class="section section-alt"><div class="container" style="max-width:960px;">
    <h2 data-reveal style="font-size:22px;margin:0 0 18px;">${p.travelTitle}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;">
      ${(p.travelStages || [])
        .map(
          (s, i) => `<div class="step" data-reveal style="padding:22px;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
          <span class="step-n">${i + 1}</span>
          <span style="flex:1;height:1px;background:linear-gradient(90deg,var(--gold),transparent);"></span>
        </div>
        <h3 style="font-size:17px;margin:0 0 6px;">${s.t}</h3>
        <p style="font-size:14px;line-height:1.55;color:var(--muted);margin:0 0 8px;">${s.d}</p>
        ${s.meta ? `<div style="font-size:13px;font-weight:700;color:var(--burgundy);">${s.meta}</div>` : ""}
      </div>`
        )
        .join("")}
    </div>
    <p data-reveal style="font-size:14.5px;line-height:1.55;color:var(--muted-2);margin:18px 0 0;max-width:720px;">${p.zirconiaOnlyNote}</p>
  </div></section>`;

  const insuranceSection = `<section class="section"><div class="container" style="max-width:820px;">
    <div data-reveal class="pkg" style="padding:22px 24px;">
      <h3 style="margin:0 0 10px;font-size:18px;">${p.insuranceTitle}</h3>
      <p style="margin:0;font-size:15px;line-height:1.6;color:var(--ink-soft);">${p.insuranceText}</p>
    </div>
  </div></section>`;

  const reviewerCard = (r) =>
    r
      ? `<div data-reveal style="padding:18px 20px;border-radius:16px;border:1px solid rgba(43,35,24,.1);background:var(--cream);">
      <div style="font-weight:800;font-size:15px;color:var(--ink);">${r.name}</div>
      <div style="font-size:12.5px;color:var(--gold);font-weight:700;margin-top:2px;">${r.title}</div>
    </div>`
      : "";
  const reviewersSection = `<section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 16px;">${p.doctorsTitle}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;">
      ${reviewerCard(p.implantReviewer)}
      ${reviewerCard(p.zirconiaReviewer)}
    </div>
  </div></section>`;

  const faqItem = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;

  const faqSection = `<section class="section"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq" data-reveal>${p.faqs.map(faqItem).join("")}</div>
  </div></section>`;

  const crossLinksSection = `<section class="section section-alt"><div class="container" style="max-width:820px;display:flex;flex-wrap:wrap;gap:10px;">
    <a href="${url(lang, "dis-implant-fiyat/")}" class="btn btn-ghost" style="padding:10px 16px;">Diş implant fiyat tablosu</a>
    <a href="${url(lang, "all-on-4-fiyatlari/")}" class="btn btn-ghost" style="padding:10px 16px;">All-on-4 fiyatları</a>
    <a href="${url(lang, "hizmetler/implantoloji-implant-tedavisi/")}" class="btn btn-ghost" style="padding:10px 16px;">İmplantoloji hakkında</a>
  </div></section>`;

  const body = `${heroSection}
  ${inclusionsBlock}
  ${introSection}
  ${landingCtaBand(lang)}
  ${travelSection}
  ${insuranceSection}
  ${reviewersSection}
  ${faqSection}
  ${crossLinksSection}
  ${contactSection(lang)}`;

  const pageUrl = site.domain + url(lang, slug);
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    headline: p.h1,
    description: p.lead,
    inLanguage: langBCP47[lang] || "tr-TR",
    dateModified: "2026-11-09",
    author: { "@id": site.domain + "/#organization" },
    publisher: { "@id": site.domain + "/#organization" },
    mainEntityOfPage: pageUrl,
    url: pageUrl,
    // reviewedBy bilinçli YOK: hekimler bu metni incelemedi; yalnız tedaviyi yapan hekimler gösterilir.
  };

  return {
    body,
    title: `${p.h1} — ${site.brand}`,
    description: p.lead,
    jsonld: [
      orgSchema(lang),
      webPageSchema,
      faqSchema(p.faqs),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

/**
 * Almanca implant Ads landing sayfası — `/de/zahnimplantate-tuerkei-angebot/`.
 * TR `/dis-implant-fiyat/` sayfasının Almanca karşılığı, sadece Hat B (Zahnimplantate/
 * All-on-4) kampanyası için. noindex + sitemap dışı (emit() rendered.noindex ile
 * halleder) — /de/preise/ ile çakışmasın. NOT: Enes'in istediği
 * "/de/zahnimplantate-tuerkei-kosten/" slug'ı zaten mevcut, indexlenen implantsCostPage
 * tarafından kullanılıyor (bkz. commit c138a5f) — çakışmayı önlemek için farklı slug
 * seçildi. Heilmittelwerbegesetz nedeniyle önce/sonra hasta fotoğrafı ve garanti iddiası
 * YOK; bunun yerine süreç adımları (landingTripTimeline) ve klinik/hekim içeriği var.
 * DTR sadece ?h=zahnimplantate ve ?h=all-on-4.
 */
export function implantAdPageDe(lang) {
  const t = i18n[lang];
  const p = t.implantAdPage;
  const slug = "zahnimplantate-tuerkei-angebot/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const wa = waHref("Hallo, ich möchte eine kostenlose Foto-/Röntgen-Einschätzung für Zahnimplantate.");

  const table = `<div style="overflow-x:auto;border-radius:16px;border:1px solid rgba(43,35,24,.1);">
    <table style="width:100%;border-collapse:collapse;font-size:15px;">
      <thead><tr style="background:var(--cream-2);">
        <th style="text-align:left;padding:14px 18px;font-weight:700;color:var(--ink);">Behandlung</th>
        <th style="text-align:right;padding:14px 18px;font-weight:700;color:var(--ink);">Preis</th>
      </tr></thead>
      <tbody>
        ${p.priceTable
          .map(
            (row, i) => `<tr style="${i % 2 ? "background:var(--cream);" : ""}border-top:1px solid rgba(43,35,24,.08);">
          <td style="padding:14px 18px;color:var(--ink-soft);">${row.label}</td>
          <td style="padding:14px 18px;text-align:right;font-weight:700;color:var(--ink);white-space:nowrap;">${row.price}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>
  </div>`;

  const trustBadges = (t.stats || [])
    .map((s) => {
      const val = s.dec ? s.to.toFixed(s.dec) : s.sep ? Math.round(s.to).toLocaleString("de-DE") : Math.round(s.to);
      return `<div style="display:flex;align-items:baseline;gap:6px;"><strong style="font-size:19px;color:var(--ink);">${val}${s.suffix || (s.dec ? "" : "+")}</strong><span style="font-size:13px;color:var(--muted-2);">${s.label}</span></div>`;
    })
    .join("");

  const heroSection = `<section class="page-hero"><div class="container">
    ${breadcrumb(lang, crumbs)}
    <div class="eyebrow">${p.eyebrow}</div>
    <h1 data-dtr-h1 style="font-size:clamp(34px,5vw,60px);margin:0 0 14px;max-width:820px;">${p.h1}</h1>
    <p data-dtr-lead class="lead" style="max-width:680px;">${p.lead}</p>
    <div style="display:flex;flex-wrap:wrap;gap:20px 28px;margin:22px 0 28px;align-items:flex-start;">
      <div style="max-width:300px;">
        <a data-dtr-cta href="${wa}" target="_blank" rel="noopener" class="btn" style="background:#25D366;color:#fff;padding:15px 28px;font-size:15.5px;">${icons.wa} ${p.ctaPrimary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${p.ctaPrimaryNote}</p>
      </div>
      <div style="max-width:300px;">
        <a href="#iletisim" data-scroll-form class="btn btn-outline-red" style="padding:15px 28px;font-size:15.5px;">${p.ctaSecondary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${p.ctaSecondaryNote}</p>
      </div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:24px;">${trustBadges}</div>
  </div></section>`;

  const inclusionsBlock = p.inclusions?.length
    ? `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">${landingInclusions(lang, p.inclusions)}</div></section>`
    : "";

  const coreBrands = implantBrands.filter((b) => ["straumann", "osstem", "neodent", "implantswiss"].includes(b.key));
  const brandCards = coreBrands
    .map(
      (b) => `<div class="card" data-reveal style="padding:20px;">
      ${b.origin ? `<div style="font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--gold);margin-bottom:8px;">${L(b.origin, lang)}</div>` : ""}
      <h4 style="margin:0 0 6px;font-size:16px;">${L(b.titles, lang)}</h4>
      <p style="font-size:13.5px;line-height:1.55;color:var(--muted-2);margin:0;">${L(b.desc, lang)}</p>
    </div>`
    )
    .join("");

  const priceSection = `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 14px;">${p.introTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 28px;">${p.introText}</p>
    <h2 style="font-size:24px;margin:0 0 20px;">${p.priceTitle}</h2>
    ${table}
    <p style="font-size:13px;color:var(--muted-2);margin:16px 0 32px;">${p.priceNote}</p>
    ${brandCards ? `<h2 style="font-size:22px;margin:0 0 6px;">${p.brandsTitle}</h2><p style="font-size:15px;color:var(--muted);margin:0 0 20px;">${p.brandsLead}</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">${brandCards}</div>` : ""}
  </div></section>`;

  const initials = (name) => name.replace(/^(Dr\.|Dt\.)\s*/gi, "").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const avatarOrImg = (d) =>
    d.image
      ? `<img src="${asset(`/assets/img/${d.image}`)}" alt="${d.name}" style="width:100%;height:100%;object-fit:cover;">`
      : `<div style="width:100%;height:100%;border-radius:50%;background:linear-gradient(135deg,var(--gold),var(--burgundy));display:flex;align-items:center;justify-content:center;font-family:var(--font-serif);font-size:24px;font-weight:700;color:#fff;">${initials(d.name)}</div>`;
  const doctorCard = (d) => `<a href="${url(lang, "doktorlar/" + d.slug + "/")}" data-reveal style="display:block;color:inherit;text-decoration:none;border-radius:16px;border:1px solid rgba(43,35,24,.1);padding:18px;text-align:center;background:var(--cream);">
    <div style="width:72px;height:72px;border-radius:50%;overflow:hidden;margin:0 auto 12px;">${avatarOrImg(d)}</div>
    <div style="font-weight:800;font-size:15px;color:var(--ink);">${d.name}</div>
    <div style="font-size:12.5px;color:var(--gold);font-weight:700;margin-top:2px;">${L(d.titles, lang)}</div>
  </a>`;
  const doctorsSection = doctors.length
    ? `<section class="section section-alt"><div class="container">
    <div style="text-align:center;max-width:620px;margin:0 auto clamp(30px,4vw,44px);">
      <h2 style="margin:0 0 10px;">${p.doctorsTitle}</h2>
      <p style="font-size:15.5px;color:var(--muted);margin:0;">${p.doctorsLead}</p>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px;">${doctors.map(doctorCard).join("")}</div>
  </div></section>`
    : "";

  const faqItem = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;

  // Dynamic Text Replacement — ?h= parametresi SADECE p.variants whitelist'inden seçim yapar.
  const dtrScript = `<script>(function(){
    var V=${JSON.stringify(p.variants)};
    var k=new URLSearchParams(location.search).get('h');
    var v=k&&Object.prototype.hasOwnProperty.call(V,k)?V[k]:null;
    if(!v)return;
    var h1=document.querySelector('[data-dtr-h1]'); if(h1&&v.h1)h1.textContent=v.h1;
    var lead=document.querySelector('[data-dtr-lead]'); if(lead&&v.lead)lead.textContent=v.lead;
    var ctas=document.querySelectorAll('[data-dtr-cta]'); if(v.cta)ctas.forEach(function(el){var wa=el.querySelector('svg');el.textContent='';if(wa)el.appendChild(wa);el.appendChild(document.createTextNode(' '+v.cta));});
    if(v.h1)document.title=v.h1+' — ${site.brand}';
  })();</script>`;

  const body = `${heroSection}
  ${inclusionsBlock}
  ${priceSection}
  ${landingCtaBand(lang, { ad: true })}
  ${landingTripTimeline(lang, p.tripStages || [])}
  ${doctorsSection}
  ${landingCtaBand(lang, { ad: true })}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq" data-reveal>${p.faqs.map(faqItem).join("")}</div>
  </div></section>
  ${contactSection(lang, { ad: true })}
  ${dtrScript}`;

  return {
    body,
    title: `${p.h1} — ${site.brand}`,
    description: p.lead,
    adLanding: true,
    noindex: true,
    jsonld: [
      orgSchema(lang),
      faqSchema(p.faqs),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

/**
 * Page d'atterrissage publicitaire FR — `/fr/implant-dentaire-turquie-offre/`.
 * Reklam trafiği (FR/BE/CH Fransızca, Meta + Google) için; noindex + sitemap dışı.
 * Fiyatlar bot_settings.price_list'ten (tek kaynak). Hekim kartı ızgarası YOK —
 * yalnız onaylı iki hekimin inceleme satırı. Önce/sonra görseli yok.
 * DTR: ?h=implant | all-on-4 | zircone (yalnız whitelist).
 */
export function implantAdPageFr(lang) {
  const t = i18n[lang];
  const p = t.implantAdPageFr;
  const slug = "implant-dentaire-turquie-offre/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const wa = waHref("Bonjour, je souhaite un devis gratuit pour des implants / couronnes zircone (photo ou radio).");

  const table = `<div style="overflow-x:auto;border-radius:16px;border:1px solid rgba(43,35,24,.1);">
    <table style="width:100%;border-collapse:collapse;font-size:15px;">
      <thead><tr style="background:var(--cream-2);">
        <th style="text-align:left;padding:14px 18px;font-weight:700;color:var(--ink);">Traitement</th>
        <th style="text-align:right;padding:14px 18px;font-weight:700;color:var(--ink);">Prix</th>
      </tr></thead>
      <tbody>
        ${p.priceTable
          .map(
            (row, i) => `<tr style="${i % 2 ? "background:var(--cream);" : ""}border-top:1px solid rgba(43,35,24,.08);">
          <td style="padding:14px 18px;color:var(--ink-soft);">${row.label}</td>
          <td style="padding:14px 18px;text-align:right;font-weight:700;color:var(--ink);white-space:nowrap;">${row.price}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>
  </div>`;

  const heroSection = `<section class="page-hero"><div class="container">
    ${breadcrumb(lang, crumbs)}
    <div class="eyebrow">${p.eyebrow}</div>
    <h1 data-dtr-h1 style="font-size:clamp(32px,5vw,56px);margin:0 0 14px;max-width:860px;">${p.h1}</h1>
    <p data-dtr-lead class="lead" style="max-width:680px;">${p.lead}</p>
    <div style="display:flex;flex-wrap:wrap;gap:20px 28px;margin:22px 0 18px;align-items:flex-start;">
      <div style="max-width:320px;">
        <a data-dtr-cta href="${wa}" target="_blank" rel="noopener" class="btn" style="background:#25D366;color:#fff;padding:15px 28px;font-size:15.5px;">${icons.wa} ${p.ctaPrimary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${p.ctaPrimaryNote}</p>
      </div>
      <div style="max-width:300px;">
        <a href="#iletisim" data-scroll-form class="btn btn-outline-red" style="padding:15px 28px;font-size:15.5px;">${p.ctaSecondary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${p.ctaSecondaryNote}</p>
      </div>
    </div>
    <p style="font-size:13.5px;color:var(--muted-2);margin:0;"><span style="font-weight:700;color:var(--ink-soft);">${p.reviewTitle} :</span> ${p.reviewText}</p>
  </div></section>`;

  const coreBrands = implantBrands.filter((b) => ["straumann", "osstem", "neodent", "implantswiss"].includes(b.key));
  const brandCards = coreBrands
    .map(
      (b) => `<div class="card" data-reveal style="padding:20px;">
      ${b.origin ? `<div style="font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--gold);margin-bottom:8px;">${L(b.origin, lang)}</div>` : ""}
      <h4 style="margin:0 0 6px;font-size:16px;">${L(b.titles, lang)}</h4>
      <p style="font-size:13.5px;line-height:1.55;color:var(--muted-2);margin:0;">${L(b.desc, lang)}</p>
    </div>`
    )
    .join("");

  const priceSection = `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    ${landingInclusions(lang, p.inclusions)}
    <h2 style="font-size:24px;margin:8px 0 20px;">${p.priceTitle}</h2>
    ${table}
    <p style="font-size:13px;color:var(--muted-2);margin:16px 0 32px;">${p.priceNote}</p>
    <h2 style="font-size:22px;margin:0 0 14px;">${p.introTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 32px;">${p.introText}</p>
    ${brandCards ? `<h2 style="font-size:22px;margin:0 0 6px;">${p.brandsTitle}</h2><p style="font-size:15px;color:var(--muted);margin:0 0 20px;">${p.brandsLead}</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;">${brandCards}</div>` : ""}
  </div></section>`;

  const tripIntro = `<section class="section" style="padding-bottom:0;"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 10px;">${p.tripTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0;">${p.tripLead}</p>
  </div></section>`;
  const zirconNote = `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <p style="font-size:15px;line-height:1.6;color:var(--muted);margin:0;border-left:3px solid var(--gold);padding:4px 0 4px 14px;">${p.zirconNote}</p>
  </div></section>`;

  const faqItem = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;

  const dtrScript = `<script>(function(){
    var V=${JSON.stringify(p.variants)};
    var k=new URLSearchParams(location.search).get('h');
    var v=k&&Object.prototype.hasOwnProperty.call(V,k)?V[k]:null;
    if(!v)return;
    var h1=document.querySelector('[data-dtr-h1]'); if(h1&&v.h1)h1.textContent=v.h1;
    var lead=document.querySelector('[data-dtr-lead]'); if(lead&&v.lead)lead.textContent=v.lead;
    var ctas=document.querySelectorAll('[data-dtr-cta]'); if(v.cta)ctas.forEach(function(el){var wa=el.querySelector('svg');el.textContent='';if(wa)el.appendChild(wa);el.appendChild(document.createTextNode(' '+v.cta));});
    if(v.h1)document.title=v.h1+' — ${site.brand}';
  })();</script>`;

  const body = `${heroSection}
  ${priceSection}
  ${landingCtaBand(lang, { ad: true })}
  ${tripIntro}
  ${landingTripTimeline(lang, p.tripStages || [])}
  ${zirconNote}
  ${landingCtaBand(lang, { ad: true })}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq" data-reveal>${p.faqs.map(faqItem).join("")}</div>
  </div></section>
  ${contactSection(lang, { ad: true })}
  ${dtrScript}`;

  return {
    body,
    title: `${p.h1} — ${site.brand}`,
    description: p.lead,
    adLanding: true,
    noindex: true,
    jsonld: [
      orgSchema(lang),
      faqSchema(p.faqs),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

/** Veneers commercial landing — DE (`porzellan-veneers-istanbul/`) + EN (`veneers-turkey/`). */
export function veneersPage(lang) {
  const t = i18n[lang];
  const p = t.veneersPage;
  if (!p) {
    throw new Error(`veneersPage copy missing for lang=${lang}`);
  }
  const slug = lang === "de" ? "porzellan-veneers-istanbul/" : "veneers-turkey/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const faqItem = (f) =>
    `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;
  const steps = (p.steps || [])
    .map(
      (s, i) => `<div style="display:flex;gap:14px;margin:0 0 16px;">
      <div style="flex:0 0 28px;height:28px;border-radius:50%;background:var(--burgundy);color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;">${i + 1}</div>
      <div><div style="font-weight:700;margin:0 0 4px;">${s.t}</div><p style="margin:0;color:var(--muted);font-size:15px;line-height:1.55;">${s.d}</p></div>
    </div>`
    )
    .join("");
  const prosList = (p.pros || []).map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("");
  const consList = (p.cons || []).map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("");
  const geoSlug = lang === "de" ? "was-sind-porzellan-veneers" : "what-are-porcelain-veneers";
  const bondingSlug = lang === "de" ? "composite-bonding-tuerkei" : "composite-bonding-turkey";
  const compareBlogSlug = lang === "de" ? "bonding-vs-veneers-istanbul" : "dental-bonding-vs-veneers-istanbul";
  const riskHref = url("en", "geo/turkey-teeth-what-they-are-and-how-to-avoid-problems/");
  const publishedAt = "2026-09-11";
  const updatedAt = "2026-09-11";
  const pageUrl = site.domain + url(lang, slug);
  const caseImage = img.cases.find((c) => c.file === "sep-27-3.jpg");

  const body = `${pageHero(lang, p.eyebrow, p.h1, p.lead, crumbs)}
  ${landingCtaBand(lang)}
  <section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    ${landingDoctorCard(lang)}
    ${caseImage ? caseImageBlock(caseImage.file, p.caseImageAlt || L(caseImage.label, lang)) : ""}
    <h2 style="font-size:22px;margin:0 0 14px;">${p.introTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 28px;">${p.introText}</p>
    ${landingInclusions(lang, p.inclusions || [])}
    <h2 style="font-size:22px;margin:0 0 18px;">${p.stepsTitle}</h2>
    ${steps}
    <p style="font-size:15px;line-height:1.62;color:var(--muted);margin:24px 0 0;">${p.travelNote}</p>
    <p style="font-size:13px;color:var(--muted-2);margin:16px 0 0;">${p.priceNote}</p>
  </div></section>
  ${landingBaSection(lang)}
  ${landingCasesStrip(lang, ["sep-27-3.jpg", "jun-8-3.jpg", "jul-27-3.jpg"])}
  ${landingCompareTable(lang, p.compareRows || [])}
  ${landingTripTimeline(lang, p.tripStages || [])}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 18px;">${p.prosConsTitle}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;">
      <div><ul style="font-size:15px;line-height:1.65;color:var(--muted);padding-left:20px;margin:0;">${prosList}</ul></div>
      <div><ul style="font-size:15px;line-height:1.65;color:var(--muted);padding-left:20px;margin:0;">${consList}</ul></div>
    </div>
  </div></section>
  <section class="section"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 14px;">${p.risksTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 14px;">${p.risksText}</p>
    <p style="margin:0 0 28px;"><a href="${riskHref}" class="link-more">${p.riskLinkLabel} ${icons.arrowSm}</a></p>
    <h2 style="font-size:22px;margin:0 0 14px;">${p.aftercareTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0;">${p.aftercareText}</p>
    <p style="margin:20px 0 0;"><a href="${url(lang, "geo/" + geoSlug + "/")}" class="link-more">${p.geoLinkLabel} ${icons.arrowSm}</a>
    · <a href="${url(lang, bondingSlug + "/")}" class="link-more">${p.bondingLinkLabel} ${icons.arrowSm}</a>
    · <a href="${url(lang, "blog/" + compareBlogSlug + "/")}" class="link-more">${p.compareLinkLabel} ${icons.arrowSm}</a></p>
  </div></section>
  ${priceCalcSection(lang)}
  ${xraySection(lang)}
  ${brandsSection(lang)}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq" data-reveal>${p.faqs.map(faqItem).join("")}</div>
  </div></section>
  ${landingCtaBand(lang)}
  ${contactSection(lang)}`;
  return {
    body,
    title: `${p.h1} — ${site.brand}`,
    description: p.lead,
    publishedTime: publishedAt,
    modifiedTime: updatedAt,
    jsonld: [
      orgSchema(lang),
      faqSchema(p.faqs),
      landingArticleSchema({
        lang,
        pageUrl,
        headline: p.h1,
        description: p.lead,
        publishedAt,
        updatedAt,
      }),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

/** Hollywood Smile package commercial landing — DE (`hollywood-smile-tuerkei-paket/`) + EN (`hollywood-smile-turkey-package/`). */
export function hollywoodSmilePage(lang) {
  const t = i18n[lang];
  const p = t.hollywoodPage;
  if (!p) {
    throw new Error(`hollywoodPage copy missing for lang=${lang}`);
  }
  const slug = lang === "de" ? "hollywood-smile-tuerkei-paket/" : "hollywood-smile-turkey-package/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const faqItem = (f) =>
    `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;
  const steps = (p.steps || [])
    .map(
      (s, i) => `<div style="display:flex;gap:14px;margin:0 0 16px;">
      <div style="flex:0 0 28px;height:28px;border-radius:50%;background:var(--burgundy);color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;">${i + 1}</div>
      <div><div style="font-weight:700;margin:0 0 4px;">${s.t}</div><p style="margin:0;color:var(--muted);font-size:15px;line-height:1.55;">${s.d}</p></div>
    </div>`
    )
    .join("");
  const prosList = (p.pros || []).map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("");
  const consList = (p.cons || []).map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("");

  const hollywoodPkg = packages.find((pk) => pk.key === "hollywood");
  const packageItems = hollywoodPkg ? L(hollywoodPkg.items, lang) : [];
  const packageItemsList = packageItems.map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("");

  const hollywoodPrice = priceCalc.find((i) => i.key === "hollywood");
  const unitLabel = (qty) => (lang === "de" ? "Zähne" : "teeth");
  const priceTable = hollywoodPrice
    ? `<div style="overflow-x:auto;border-radius:16px;border:1px solid rgba(43,35,24,.1);">
    <table style="width:100%;border-collapse:collapse;font-size:15px;">
      <thead><tr style="background:var(--cream-2);">
        <th style="text-align:left;padding:14px 18px;font-weight:700;color:var(--ink);">${t.pricesPage.tableTreatment}</th>
        <th style="text-align:right;padding:14px 18px;font-weight:700;color:var(--ink);">${t.pricesPage.tablePrice}</th>
      </tr></thead>
      <tbody>
        ${hollywoodPrice.options
          .map(
            (opt, i) => `<tr style="${i % 2 ? "background:var(--cream);" : ""}border-top:1px solid rgba(43,35,24,.08);">
          <td style="padding:14px 18px;color:var(--ink-soft);">${opt.qty} ${unitLabel(opt.qty)}</td>
          <td style="padding:14px 18px;text-align:right;font-weight:700;color:var(--ink);">€${opt.price.toLocaleString("de-DE")}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>
  </div>`
    : "";

  const geoSlug = lang === "de" ? "hollywood-smile-paket-istanbul" : "hollywood-smile-package-istanbul";
  const veneersSlug = lang === "de" ? "porzellan-veneers-istanbul" : "veneers-turkey";
  const bondingSlug = lang === "de" ? "composite-bonding-tuerkei" : "composite-bonding-turkey";
  const riskHref = url("en", "geo/turkey-teeth-what-they-are-and-how-to-avoid-problems/");
  const publishedAt = "2026-09-11";
  const updatedAt = "2026-09-11";
  const pageUrl = site.domain + url(lang, slug);
  const caseImage = img.cases.find((c) => c.file === "jun-8-3.jpg");

  const body = `${pageHero(lang, p.eyebrow, p.h1, p.lead, crumbs)}
  ${landingCtaBand(lang)}
  <section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    ${landingDoctorCard(lang)}
    ${caseImage ? caseImageBlock(caseImage.file, p.caseImageAlt || L(caseImage.label, lang)) : ""}
    <h2 style="font-size:22px;margin:0 0 14px;">${p.introTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 28px;">${p.introText}</p>
    ${landingInclusions(lang, p.inclusions || [])}
    <h2 style="font-size:22px;margin:0 0 14px;">${p.packageItemsTitle}</h2>
    <ul style="font-size:15.5px;line-height:1.7;color:var(--muted);padding-left:20px;margin:0 0 28px;">${packageItemsList}</ul>
    <h2 style="font-size:24px;margin:0 0 20px;">${p.tableTitle}</h2>
    ${priceTable}
  </div></section>
  ${landingBaSection(lang)}
  ${landingCasesStrip(lang, ["jun-8-3.jpg", "sep-27-3.jpg", "jul-27-3.jpg"])}
  ${landingCompareTable(lang, p.compareRows || [])}
  ${landingTripTimeline(lang, p.tripStages || [])}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 18px;">${p.stepsTitle}</h2>
    ${steps}
  </div></section>
  <section class="section"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 18px;">${p.prosConsTitle}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;margin:0 0 28px;">
      <div><ul style="font-size:15px;line-height:1.65;color:var(--muted);padding-left:20px;margin:0;">${prosList}</ul></div>
      <div><ul style="font-size:15px;line-height:1.65;color:var(--muted);padding-left:20px;margin:0;">${consList}</ul></div>
    </div>
    <h2 style="font-size:22px;margin:0 0 14px;">${p.risksTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 14px;">${p.risksText}</p>
    <p style="margin:0 0 28px;"><a href="${riskHref}" class="link-more">${p.riskLinkLabel} ${icons.arrowSm}</a></p>
    <h2 style="font-size:22px;margin:0 0 14px;">${p.aftercareTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0;">${p.aftercareText}</p>
    <p style="margin:20px 0 0;"><a href="${url(lang, "geo/" + geoSlug + "/")}" class="link-more">${p.geoLinkLabel} ${icons.arrowSm}</a>
    · <a href="${url(lang, veneersSlug + "/")}" class="link-more">${p.veneersLinkLabel} ${icons.arrowSm}</a>
    · <a href="${url(lang, bondingSlug + "/")}" class="link-more">${p.bondingLinkLabel} ${icons.arrowSm}</a></p>
  </div></section>
  ${priceCalcSection(lang)}
  ${xraySection(lang)}
  ${brandsSection(lang)}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq" data-reveal>${p.faqs.map(faqItem).join("")}</div>
  </div></section>
  ${landingCtaBand(lang)}
  ${contactSection(lang)}`;

  return {
    body,
    title: `${p.h1} — ${site.brand}`,
    description: p.lead,
    publishedTime: publishedAt,
    modifiedTime: updatedAt,
    jsonld: [
      orgSchema(lang),
      faqSchema(p.faqs),
      landingArticleSchema({
        lang,
        pageUrl,
        headline: p.h1,
        description: p.lead,
        publishedAt,
        updatedAt,
      }),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

/** All-on-4 commercial landing — DE (`all-on-4-zahnimplantate-tuerkei/`) + EN (`all-on-4-turkey-package/`).
 * Price is intentionally NOT taken from the `fullmouth` priceCalc package (10–12 individual
 * implants, €8,000–€9,000) — that is a different protocol and must not be relabelled All-on-4. */
export function allOn4Page(lang) {
  const t = i18n[lang];
  const p = t.allOn4Page;
  if (!p) {
    throw new Error(`allOn4Page copy missing for lang=${lang}`);
  }
  const slug = lang === "de" ? "all-on-4-zahnimplantate-tuerkei/" : "all-on-4-turkey-package/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const faqItem = (f) =>
    `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;
  const steps = (p.steps || [])
    .map(
      (s, i) => `<div style="display:flex;gap:14px;margin:0 0 16px;">
      <div style="flex:0 0 28px;height:28px;border-radius:50%;background:var(--burgundy);color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;">${i + 1}</div>
      <div><div style="font-weight:700;margin:0 0 4px;">${s.t}</div><p style="margin:0;color:var(--muted);font-size:15px;line-height:1.55;">${s.d}</p></div>
    </div>`
    )
    .join("");
  const prosList = (p.pros || []).map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("");
  const consList = (p.cons || []).map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("");

  const geoSlug = lang === "de" ? "was-ist-all-on-4" : "what-is-all-on-4";
  const priceListSlug = lang === "de" ? "preise/" : "turkey-teeth-price/";
  const implantsSlug = lang === "de" ? "zahnimplantate-tuerkei-kosten/" : "dental-implants-turkey-cost/";
  const riskHref = url("en", "geo/turkey-teeth-what-they-are-and-how-to-avoid-problems/");
  const publishedAt = "2026-09-11";
  const updatedAt = "2026-09-11";
  const pageUrl = site.domain + url(lang, slug);
  const xrayImg = i18n[lang].xray || i18n.en.xray;

  const quickAnswerSection = p.quickAnswer
    ? `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <div data-reveal style="border-radius:16px;border:1px solid rgba(43,35,24,.1);background:var(--cream);padding:22px 24px;">
      <h2 style="font-size:19px;margin:0 0 14px;">${p.quickAnswerTitle}</h2>
      <dl style="margin:0;display:grid;gap:12px;">
        ${p.quickAnswer
          .map(
            (qa) => `<div><dt style="font-weight:700;font-size:14px;color:var(--gold);margin:0 0 2px;">${qa.label}</dt><dd style="margin:0;font-size:15px;line-height:1.55;color:var(--ink-soft);">${qa.value}</dd></div>`
          )
          .join("")}
      </dl>
    </div>
  </div></section>`
    : "";

  const reviewLine = p.reviewerName
    ? `<p style="font-size:13.5px;color:var(--muted-2);margin:12px 0 0;max-width:820px;">${lang === "de" ? "Inhalt geprüft von" : "Reviewed by"}: <strong style="color:var(--ink-soft);">${p.reviewerName}${p.reviewerTitle ? ` (${p.reviewerTitle})` : ""}</strong>${p.reviewedAt ? ` · ${lang === "de" ? "Aktualisiert" : "Updated"}: ${p.reviewedAt}` : ""}</p>`
    : "";

  const body = `${pageHero(lang, p.eyebrow, p.h1, p.lead, crumbs)}
  ${landingCtaBand(lang)}
  ${quickAnswerSection}
  <section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    ${landingDoctorCard(lang)}
    ${caseImageBlock("xray-example-allonx.jpg", p.caseImageAlt || xrayImg.exampleAlt)}
    <h2 style="font-size:22px;margin:0 0 14px;">${p.introTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 28px;">${p.introText}</p>
    ${landingInclusions(lang, p.inclusions || [])}
    <h2 style="font-size:22px;margin:0 0 14px;">${p.priceTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0;">${p.priceText}</p>
    ${reviewLine}
  </div></section>
  ${landingBaSection(lang)}
  ${landingCasesStrip(lang, ["aug-17-2.jpg", "jun-8-3.jpg", "jul-27-3.jpg"])}
  ${landingCompareTable(lang, p.compareRows || [])}
  ${landingTripTimeline(lang, p.tripStages || [])}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 18px;">${p.stepsTitle}</h2>
    ${steps}
  </div></section>
  <section class="section"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 18px;">${p.prosConsTitle}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;margin:0 0 28px;">
      <div><ul style="font-size:15px;line-height:1.65;color:var(--muted);padding-left:20px;margin:0;">${prosList}</ul></div>
      <div><ul style="font-size:15px;line-height:1.65;color:var(--muted);padding-left:20px;margin:0;">${consList}</ul></div>
    </div>
    <h2 style="font-size:22px;margin:0 0 14px;">${p.risksTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 14px;">${p.risksText}</p>
    <p style="margin:0 0 28px;"><a href="${riskHref}" class="link-more">${p.riskLinkLabel} ${icons.arrowSm}</a></p>
    <h2 style="font-size:22px;margin:0 0 14px;">${p.aftercareTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0;">${p.aftercareText}</p>
    <p style="margin:20px 0 0;"><a href="${url(lang, "geo/" + geoSlug + "/")}" class="link-more">${p.geoLinkLabel} ${icons.arrowSm}</a>
    · <a href="${url(lang, implantsSlug)}" class="link-more">${p.implantsLinkLabel} ${icons.arrowSm}</a>
    · <a href="${url(lang, priceListSlug)}" class="link-more">${p.priceListLinkLabel} ${icons.arrowSm}</a></p>
  </div></section>
  ${priceCalcSection(lang)}
  ${xraySection(lang)}
  ${brandsSection(lang)}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq" data-reveal>${p.faqs.map(faqItem).join("")}</div>
  </div></section>
  ${landingCtaBand(lang)}
  ${contactSection(lang)}`;

  return {
    body,
    title: `${p.h1} — ${site.brand}`,
    description: p.lead,
    publishedTime: publishedAt,
    modifiedTime: updatedAt,
    jsonld: [
      orgSchema(lang),
      faqSchema(p.faqs),
      landingArticleSchema({
        lang,
        pageUrl,
        headline: p.h1,
        description: p.lead,
        publishedAt,
        updatedAt,
        reviewer: p.reviewerName ? { name: p.reviewerName, title: p.reviewerTitle } : undefined,
      }),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

/**
 * TR All-on-4 fiyat sayfası — `/all-on-4-fiyatlari/` (DE/EN allOn4Page'in TR karşılığı, ayrı şablon).
 * Öncesi/sonrası görseli, hasta sayısı ve süreli taahhüt bilinçli YOK. reviewedBy YOK: metni bir hekim
 * incelemedi; gurbetçi sayfasındaki gibi yalnız tedaviyi yapan hekim gösterilir.
 */
export function allOn4PricePageTr() {
  const lang = "tr";
  const p = i18n.tr.allOn4Page;
  const slug = "all-on-4-fiyatlari/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const text = "font-size:16px;line-height:1.66;color:var(--muted);";
  const facts = p.facts
    .map((f, i) => `<tr style="${i % 2 ? "background:var(--cream);" : ""}border-top:1px solid rgba(43,35,24,.08);"><th scope="row" style="text-align:left;padding:13px 16px;font-weight:600;color:var(--ink-soft);">${f.label}</th><td style="padding:13px 16px;text-align:right;font-weight:700;color:var(--ink);">${f.value}</td></tr>`)
    .join("");
  const sections = p.sections
    .map((s) => `<h2 style="font-size:22px;margin:32px 0 14px;">${s.h2}</h2>
    ${s.p.map((x) => `<p style="${text}margin:0 0 14px;">${x}</p>`).join("")}
    ${s.li ? `<ul style="${text}padding-left:20px;margin:0 0 14px;">${s.li.map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("")}</ul>` : ""}`)
    .join("");
  const stages = p.tripStages
    .map((s, i) => `<div class="step" style="padding:22px;"><span class="step-n">${i + 1}</span>
      <h3 style="font-size:17px;margin:12px 0 6px;">${s.t}</h3>
      <p style="font-size:14px;line-height:1.55;color:var(--muted);margin:0 0 8px;">${s.d}</p>
      ${s.meta ? `<div style="font-size:13px;font-weight:700;color:var(--burgundy);">${s.meta}</div>` : ""}</div>`)
    .join("");
  const faqItem = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;
  const link = (yol, etiket) => `<a href="${url(lang, yol)}" class="btn btn-ghost" style="padding:10px 16px;">${etiket}</a>`;

  const body = `${pageHero(lang, p.eyebrow, p.h1, p.lead, crumbs, heroTwoOptionCta(waHref(null, lang), p.ctaPrimary, p.ctaPrimaryNote, p.ctaSecondary, p.ctaSecondaryNote))}
  <section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 14px;">${p.factsTitle}</h2>
    <div style="overflow-x:auto;border-radius:16px;border:1px solid rgba(43,35,24,.1);"><table style="width:100%;border-collapse:collapse;font-size:15px;"><tbody>${facts}</tbody></table></div>
    ${sections}
    ${videoBlocks(lang, slug)}
  </div></section>
  <section class="section section-alt"><div class="container" style="max-width:960px;">
    <h2 style="font-size:22px;margin:0 0 18px;">${p.tripTitle}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;">${stages}</div>
    <p style="font-size:14.5px;line-height:1.55;color:var(--muted-2);margin:18px 0 0;max-width:720px;">${p.hotelNote}</p>
  </div></section>
  <section class="section"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 14px;">${p.doctorTitle}</h2>
    <p style="${text}margin:0 0 32px;"><strong style="color:var(--ink);">${p.doctor.name}</strong> · ${p.doctor.title}</p>
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq">${p.faqs.map(faqItem).join("")}</div>
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin:28px 0 0;">
      ${link("dis-implant-fiyat/", i18n.tr.implantPricePage.h1)}
      ${link("geo/all-on-4-nedir/", "All-on-4 nedir?")}
      ${link(GURBETCI_SAYFASI, "Almanya'dan gelenler için seyahat planı")}
      ${link("hizmetler/implantoloji-implant-tedavisi/", "İmplant tedavisi")}
    </div>
  </div></section>
  ${contactSection(lang)}`;

  const pageUrl = site.domain + url(lang, slug);
  return {
    body,
    title: `${p.h1} — ${site.brand}`,
    description: p.metaDescription,
    lastmod: "2026-12-07",
    jsonld: [
      orgSchema(lang),
      {
        "@context": "https://schema.org",
        "@type": "MedicalWebPage",
        headline: p.h1,
        description: p.metaDescription,
        inLanguage: langBCP47[lang] || "tr-TR",
        datePublished: "2026-12-07",
        dateModified: "2026-12-07",
        author: { "@id": site.domain + "/#organization" },
        publisher: { "@id": site.domain + "/#organization" },
        mainEntityOfPage: pageUrl,
        url: pageUrl,
      },
      ...videoSchemas(lang, slug),
      faqSchema(p.faqs),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

/**
 * TR Hollywood Smile fiyat sayfası (`hollywood-smile-fiyatlari/`) — gurbetçi "hollywood smile
 * fiyatları" araması. Fiyatlar priceCalc.hollywood (= bot_settings.price_list Hollywood Smile
 * 3.200 €'dan, 16 diş). İnceleyen hekim: Dt. Feyzanur Gül Köker (Enes 07.12.2026).
 * Süreli taahhüt, önce/sonra görseli ve hasta sayısı bilinçli YOK.
 */
export function hollywoodSmilePricePageTr() {
  const lang = "tr";
  const p = i18n.tr.hollywoodPage;
  const slug = "hollywood-smile-fiyatlari/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const text = "font-size:16px;line-height:1.66;color:var(--muted);";
  const hs = priceCalc.find((i) => i.key === "hollywood");
  const rows = (hs ? hs.options : [])
    .map((o, i) => `<tr style="${i % 2 ? "background:var(--cream);" : ""}border-top:1px solid rgba(43,35,24,.08);"><th scope="row" style="text-align:left;padding:13px 16px;font-weight:600;color:var(--ink-soft);">${o.qty} diş Hollywood Smile</th><td style="padding:13px 16px;text-align:right;font-weight:700;color:var(--ink);">${o.price.toLocaleString("de-DE")} €'dan başlayan</td></tr>`)
    .join("");
  const quick = `<ul style="${text}padding-left:20px;margin:0 0 8px;">${p.quick.map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("")}</ul>`;
  const sections = p.sections
    .map((s) => `<h2 style="font-size:22px;margin:32px 0 14px;">${s.h2}</h2>
    ${s.p.map((x) => `<p style="${text}margin:0 0 14px;">${x}</p>`).join("")}
    ${s.li ? `<ul style="${text}padding-left:20px;margin:0 0 14px;">${s.li.map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("")}</ul>` : ""}`)
    .join("");
  const stages = p.tripStages
    .map((s, i) => `<div class="step" style="padding:22px;"><span class="step-n">${i + 1}</span>
      <h3 style="font-size:17px;margin:12px 0 6px;">${s.t}</h3>
      <p style="font-size:14px;line-height:1.55;color:var(--muted);margin:0 0 8px;">${s.d}</p>
      ${s.meta ? `<div style="font-size:13px;font-weight:700;color:var(--burgundy);">${s.meta}</div>` : ""}</div>`)
    .join("");
  const faqItem = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;
  const link = (yol, etiket) => `<a href="${url(lang, yol)}" class="btn btn-ghost" style="padding:10px 16px;">${etiket}</a>`;
  const doctorHref = url(lang, "doktorlar/" + p.doctor.slug + "/");

  const body = `${pageHero(lang, p.eyebrow, p.h1, p.lead, crumbs, heroTwoOptionCta(waHref(null, lang), p.ctaPrimary, p.ctaPrimaryNote, p.ctaSecondary, p.ctaSecondaryNote))}
  <section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <p style="font-size:13.5px;color:var(--muted-2);margin:0 0 24px;">${reviewedByLabel.tr}: <a href="${doctorHref}" style="color:var(--ink-soft);font-weight:700;text-decoration:underline;">${p.doctor.name}</a> <span style="font-weight:500;">· ${p.doctor.title}</span> · Güncelleme: <time datetime="2026-12-21">21.12.2026</time></p>
    <h2 style="font-size:22px;margin:0 0 14px;">${p.quickTitle}</h2>
    ${quick}
    <h2 style="font-size:22px;margin:28px 0 14px;">${p.tableTitle}</h2>
    <div style="overflow-x:auto;border-radius:16px;border:1px solid rgba(43,35,24,.1);"><table style="width:100%;border-collapse:collapse;font-size:15px;"><tbody>${rows}</tbody></table></div>
    <p style="font-size:14px;line-height:1.55;color:var(--muted-2);margin:12px 0 0;">${p.tableNote}</p>
    ${sections}
    ${videoBlocks(lang, slug)}
  </div></section>
  <section class="section section-alt"><div class="container" style="max-width:960px;">
    <h2 style="font-size:22px;margin:0 0 18px;">${p.tripTitle}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;">${stages}</div>
    <p style="font-size:14.5px;line-height:1.55;color:var(--muted-2);margin:18px 0 0;max-width:720px;">${p.hotelNote}</p>
  </div></section>
  <section class="section"><div class="container" style="max-width:820px;">
    <h2 style="font-size:22px;margin:0 0 14px;">${p.doctorTitle}</h2>
    <p style="${text}margin:0 0 32px;"><a href="${doctorHref}" style="color:var(--ink);font-weight:700;">${p.doctor.name}</a> · ${p.doctor.title}</p>
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq">${p.faqs.map(faqItem).join("")}</div>
    <div style="display:flex;flex-wrap:wrap;gap:10px;margin:28px 0 0;">
      ${link("geo/hollywood-smile-nedir/", "Hollywood Smile nedir?")}
      ${link("geo/porselen-lamina-nedir/", "Porselen lamina nedir?")}
      ${link("geo/zirkonyum-kaplama-nedir/", "Zirkonyum kaplama nedir?")}
      ${link("hizmetler/estetik-dis-hekimligi/", "Estetik diş hekimliği")}
      ${link(GURBETCI_SAYFASI, "Almanya'dan gelenler için seyahat planı")}
    </div>
  </div></section>
  ${contactSection(lang)}`;

  const pageUrl = site.domain + url(lang, slug);
  return {
    body,
    title: p.seoTitle,
    description: p.metaDescription,
    lastmod: "2026-12-21",
    jsonld: [
      orgSchema(lang),
      {
        "@context": "https://schema.org",
        "@type": "MedicalWebPage",
        headline: p.h1,
        description: p.metaDescription,
        inLanguage: langBCP47[lang] || "tr-TR",
        datePublished: "2026-12-21",
        dateModified: "2026-12-21",
        lastReviewed: "2026-12-21",
        about: { "@type": "MedicalProcedure", name: "Hollywood Smile" },
        reviewedBy: { ...reviewerLd(p.doctor.name, lang), jobTitle: p.doctor.title },
        author: { "@id": site.domain + "/#organization" },
        publisher: { "@id": site.domain + "/#organization" },
        mainEntityOfPage: pageUrl,
        url: pageUrl,
      },
      ...videoSchemas(lang, slug),
      faqSchema(p.faqs),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

/**
 * DE Erfahrungen-Seite (`/de/zahnbehandlung-istanbul-erfahrungen/`) — DE Long-Tail
 * "zahnimplantate türkei erfahrungen" / "zahnbehandlung istanbul erfahrungen" (seo_kelimeler 20/21).
 * Patientenstimmen nur aus echten Video-Interviews (kreatif_kutuphane); keine erfundenen Bewertungen,
 * keine Review-Schema. Preise = bot_settings.price_list. Prüfende Ärzte: Metin Demir / Feyzanur Gül Köker.
 */
export function erfahrungenPageDe() {
  const lang = "de";
  const p = i18n.de.erfahrungenPage;
  const slug = "zahnbehandlung-istanbul-erfahrungen/";
  const crumbs = [crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const text = "font-size:16px;line-height:1.66;color:var(--muted);";
  const list = (items) => `<ul style="${text}padding-left:20px;margin:0 0 14px;">${items.map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("")}</ul>`;
  const stages = p.tripStages
    .map((s, i) => `<div class="step" style="padding:22px;"><span class="step-n">${i + 1}</span>
      <h3 style="font-size:17px;margin:12px 0 6px;">${s.t}</h3>
      <p style="font-size:14px;line-height:1.55;color:var(--muted);margin:0 0 8px;">${s.d}</p>
      ${s.meta ? `<div style="font-size:13px;font-weight:700;color:var(--burgundy);">${s.meta}</div>` : ""}</div>`)
    .join("");
  const faqItem = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;
  const link = (yol, etiket) => `<a href="${url(lang, yol)}" class="btn btn-ghost" style="padding:10px 16px;">${etiket}</a>`;

  const body = `${pageHero(lang, p.eyebrow, p.h1, p.lead, crumbs, heroTwoOptionCta(waHref(null, lang), p.ctaPrimary, p.ctaPrimaryNote, p.ctaSecondary, p.ctaSecondaryNote))}
  <section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <p style="font-size:13.5px;color:var(--muted-2);margin:0 0 24px;">${p.reviewText}</p>
    <h2 style="font-size:22px;margin:0 0 14px;">${p.quickTitle}</h2>
    ${list(p.quick)}
    ${videoBlocks(lang, slug)}
    <h2 style="font-size:22px;margin:32px 0 14px;">${p.voicesTitle}</h2>
    ${list(p.voices)}
    <p style="font-size:14px;line-height:1.55;color:var(--muted-2);margin:0 0 14px;">${p.voicesNote} <a href="${url(lang, "yorumlar/")}" style="color:var(--ink-soft);font-weight:700;text-decoration:underline;">Bewertungen</a> · <a href="${site.mapsUrl}" target="_blank" rel="noopener" style="color:var(--ink-soft);font-weight:700;text-decoration:underline;">Google</a></p>
    <h2 style="font-size:22px;margin:32px 0 14px;">${p.checkTitle}</h2>
    <p style="${text}margin:0 0 14px;">${p.checkIntro}</p>
    <ol style="${text}padding-left:22px;margin:0 0 14px;">${p.checks.map((x) => `<li style="margin:0 0 8px;">${x}</li>`).join("")}</ol>
  </div></section>
  <section class="section section-alt"><div class="container" style="max-width:960px;">
    <h2 style="font-size:22px;margin:0 0 18px;">${p.tripTitle}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;">${stages}</div>
    <p style="font-size:14.5px;line-height:1.55;color:var(--muted-2);margin:18px 0 0;max-width:720px;">${p.tripNote}</p>
  </div></section>
  <section class="section"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq">${p.faqs.map(faqItem).join("")}</div>
    <h2 style="font-size:20px;margin:32px 0 14px;">${p.linksTitle}</h2>
    <div style="display:flex;flex-wrap:wrap;gap:10px;">
      ${link("zahnimplantate-tuerkei-kosten/", "Zahnimplantate Türkei: Kosten")}
      ${link("all-on-4-zahnimplantate-tuerkei/", "All-on-4 Türkei")}
      ${link("preise/", "Preise")}
      ${link("geo/ist-zahnbehandlung-in-der-tuerkei-sicher/", "Ist Zahnbehandlung in der Türkei sicher?")}
      ${link("yorumlar/", "Bewertungen")}
      ${link("doktorlar/", "Unsere Zahnärzte")}
    </div>
  </div></section>
  ${contactSection(lang)}`;

  const pageUrl = site.domain + url(lang, slug);
  return {
    body,
    title: p.seoTitle,
    description: p.metaDescription,
    lastmod: "2026-12-21",
    jsonld: [
      orgSchema(lang),
      {
        "@context": "https://schema.org",
        "@type": "MedicalWebPage",
        headline: p.h1,
        description: p.metaDescription,
        inLanguage: langBCP47[lang] || "de-DE",
        datePublished: "2026-12-21",
        dateModified: "2026-12-21",
        lastReviewed: "2026-12-21",
        reviewedBy: [reviewerLd("Dt. Metin Demir", lang), reviewerLd("Dt. Feyzanur Gül Köker", lang)],
        author: { "@id": site.domain + "/#organization" },
        publisher: { "@id": site.domain + "/#organization" },
        mainEntityOfPage: pageUrl,
        url: pageUrl,
      },
      ...videoSchemas(lang, slug),
      faqSchema(p.faqs),
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
    ],
  };
}

// Reviews
export function reviewsPage(lang) {
  const t = i18n[lang];
  const crumbs = [crumbHome(lang), { name: t.nav.reviews, href: url(lang, "yorumlar/") }];
  const review = (r) => `<div class="card"><div class="stars" style="color:var(--gold);">★★★★★</div><p style="font-size:15.5px;line-height:1.62;color:var(--ink-soft);margin:14px 0 18px;">“${r.text}”</p><div style="display:flex;align-items:center;gap:12px;"><div class="avatar">${r.initials}</div><div><div style="font-weight:700;font-size:14.5px;">${r.name}</div><div style="font-size:12.5px;color:var(--muted-2);">${r.place}</div></div></div></div>`;
  const body = `${pageHero(lang, t.reviewsEyebrow, t.reviewsTitle, t.reviewsLead, crumbs)}
  <section class="section" style="padding-top:clamp(40px,5vw,64px);"><div class="container">
    <div class="grid-auto">${t.reviews.map(review).join("")}</div>
    <div style="text-align:center;margin-top:36px;"><a href="${site.mapsUrl}" class="btn btn-ghost" target="_blank" rel="noopener">Google ${L(uiBits.googleReviews, lang)} ${icons.arrowSm}</a></div>
    ${videoBlocks(lang, "yorumlar/")}
    ${lang === "de" ? `<p style="font-size:15px;line-height:1.6;color:var(--muted);margin:28px auto 0;max-width:720px;border-left:3px solid var(--gold);padding:4px 0 4px 14px;">Mehr zu Ablauf, Kosten und worauf Sie bei Erfahrungsberichten achten sollten: <a href="${url("de", "zahnbehandlung-istanbul-erfahrungen/")}" style="color:var(--ink-soft);font-weight:700;text-decoration:underline;">Zahnbehandlung in Istanbul: Erfahrungen unserer Patienten aus Deutschland</a>.</p>` : ""}
  </div></section>
  ${contactSection(lang)}`;
  return {
    body,
    title: `${t.nav.reviews} — ${site.brand}`,
    description: t.reviewsLead,
    jsonld: [orgSchema(lang), ...videoSchemas(lang, "yorumlar/"), breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href })))],
  };
}

// Gallery
export function galleryPage(lang) {
  const t = i18n[lang];
  const crumbs = [crumbHome(lang), { name: t.nav.gallery, href: url(lang, "galeri/") }];
  const imgs = img.gallery.map((f) => src(f));
  const body = `${pageHero(lang, "", t.galleryTitle, t.galleryLead, crumbs)}
  <section class="section" style="padding-top:clamp(40px,5vw,64px);"><div class="container">
    <div class="gallery-grid">${imgs.map((href) => `<button class="gallery-item" data-lightbox-src="${href}"><img src="${href}" alt="${site.brand}" loading="lazy"></button>`).join("")}</div>
  </div></section>
  ${contactSection(lang)}`;
  return {
    body,
    title: `${t.galleryTitle} — ${site.brand}`,
    description: t.galleryLead,
    jsonld: [breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href })))],
  };
}

// FAQ page
export function faqPage(lang) {
  const t = i18n[lang];
  const crumbs = [crumbHome(lang), { name: t.nav.faq, href: url(lang, "sss/") }];
  const item = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;
  const body = `${pageHero(lang, t.faqEyebrow, t.faqTitle, "", crumbs)}
  <section class="section" style="padding-top:clamp(30px,4vw,48px);"><div class="container" style="max-width:900px;">
    <div class="faq">${t.faqs.map(item).join("")}</div>
  </div></section>
  ${contactSection(lang)}`;
  return {
    body,
    title: `${t.nav.faq} — ${site.brand}`,
    description: t.faqTitle,
    jsonld: [faqSchema(t.faqs), breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href })))],
  };
}

// Simple legal text page
export function legalPage(lang, kind) {
  const t = i18n[lang];
  const title = kind === "kvkk" ? t.kvkk : t.privacy;
  const slug = kind === "kvkk" ? "kvkk/" : "gizlilik/";
  const crumbs = [crumbHome(lang), { name: title, href: url(lang, slug) }];
  const copy = {
    tr: `<p>${site.brand} olarak kişisel verilerinizin gizliliğine önem veriyoruz. İletişim formu veya WhatsApp üzerinden paylaştığınız ad, telefon, e-posta ve mesaj bilgileri yalnızca size dönüş yapmak ve tedavi süreciyle ilgili bilgilendirme amacıyla kullanılır; üçüncü taraflarla pazarlama amacıyla paylaşılmaz.</p><p>6698 sayılı KVKK kapsamındaki haklarınız çerçevesinde verilerinizin silinmesini talep edebilirsiniz. Talepleriniz için <a href="mailto:${site.email}">${site.email}</a> adresinden bize ulaşabilirsiniz.</p>`,
    en: `<p>At ${site.brand} we value the privacy of your personal data. The name, phone, email and message you share via the contact form or WhatsApp are used only to respond to you and to provide information about your treatment; they are not shared with third parties for marketing.</p><p>You may request deletion of your data. Contact us at <a href="mailto:${site.email}">${site.email}</a>.</p>`,
    de: `<p>Bei ${site.brand} legen wir Wert auf den Schutz Ihrer personenbezogenen Daten. Name, Telefon, E-Mail und Nachricht, die Sie über das Kontaktformular oder WhatsApp teilen, werden nur zur Beantwortung und zur Information über Ihre Behandlung verwendet und nicht zu Marketingzwecken an Dritte weitergegeben.</p><p>Sie können die Löschung Ihrer Daten verlangen. Kontakt: <a href="mailto:${site.email}">${site.email}</a>.</p>`,
  };
  const body = `${pageHero(lang, "", title, "", crumbs)}
  <section class="section" style="padding-top:clamp(30px,4vw,48px);"><div class="container"><article class="prose">${copy[lang] || copy.en}</article></div></section>`;
  return {
    body,
    title: `${title} — ${site.brand}`,
    description: title + " — " + site.brand,
    jsonld: [breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href })))],
  };
}

const miniMinus = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"></path></svg>`;
const miniPlus = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"></path></svg>`;

/** GEO index — AI citation packs */
export function geoIndexPage(lang, packs) {
  const title =
    lang === "de" ? "GEO Wissensbank"
    : lang === "fr" ? "Base de connaissances GEO"
    : lang === "ar" ? "قاعدة معرفة GEO"
    : lang === "ru" ? "База знаний GEO"
    : lang === "en" ? "GEO knowledge base"
    : "GEO bilgi bankası";
  const lead =
    lang === "de"
      ? "Kurze, zitierfähige Antworten für KI-Suchmaschinen und Patientenfragen."
      : lang === "fr"
        ? "Réponses courtes et citables pour les moteurs de recherche IA et les questions des patients."
        : lang === "ar"
          ? "إجابات قصيرة جاهزة للاقتباس لمحركات البحث بالذكاء الاصطناعي وأسئلة المرضى."
          : lang === "ru"
            ? "Краткие, удобные для цитирования ответы для ИИ-поиска и вопросов пациентов."
            : lang === "en"
              ? "Short, citation-ready answers for AI search and patient questions."
              : "Yapay zekâ arama motorları ve hasta soruları için kısa, alıntılanabilir cevaplar.";
  const crumbs = [crumbHome(lang), { name: "GEO", href: url(lang, "geo/") }];
  const row = (p) => `<a href="${url(lang, "geo/" + p.slug + "/")}" class="article-row" style="color:inherit;">
    ${p.coverImage ? `<img class="article-thumb" src="${asset(`/assets/img/${p.coverImage}`)}" alt="" width="160" height="106" loading="lazy">` : ""}
    <div><h3 style="font-size:20px;margin-bottom:6px;">${p.title || p.question}</h3><p style="font-size:14.5px;color:var(--muted-2);margin:0;">${p.direct_answer.slice(0, 140)}…</p></div>
    <span class="link-more">${L(uiBits.read, lang)} ${icons.arrowSm}</span>
  </a>`;
  const body = `${pageHero(lang, "GEO", title, lead, crumbs)}
  <section class="section" style="padding-top:clamp(40px,5vw,64px);"><div class="container" style="max-width:920px;">
    <div class="article-list">${packs.map(row).join("")}</div>
  </div></section>`;
  return {
    body,
    title: `${title} — ${site.brand}`,
    description: lead,
    jsonld: [breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href })))],
  };
}

/** Single GEO pack — answer-first + optional long sections + Article + FAQPage */
export function geoPackPage(lang, pack) {
  const crumbs = [
    crumbHome(lang),
    { name: "GEO", href: url(lang, "geo/") },
    { name: pack.title || pack.question, href: url(lang, "geo/" + pack.slug + "/") },
  ];
  const links = (pack.internal_links || [])
    .map((l) => `<a href="${l.href}" class="btn btn-ghost" style="padding:10px 16px;">${l.label}</a>`)
    .join("");
  const cover = pack.coverImage
    ? `<figure class="article-cover" style="margin:0 0 24px;"><img src="${asset(`/assets/img/${pack.coverImage}`)}" alt="${pack.question || pack.title}" width="1536" height="1024" style="width:100%;height:auto;border-radius:18px;display:block;" loading="eager"></figure>`
    : "";
  const ogImage = pack.coverImage ? site.domain + asset(`/assets/img/${pack.coverImage}`) : undefined;
  const pageUrl = site.domain + url(lang, "geo/" + pack.slug + "/");
  const bylineBits = [];
  if (pack.author) bylineBits.push(pack.author);
  if (pack.reviewer) bylineBits.push(`${reviewedByLabel[lang] || reviewedByLabel.en}: ${pack.reviewer}`);
  if (pack.updatedAt || pack.publishedAt) bylineBits.push(pack.updatedAt || pack.publishedAt);
  const byline =
    bylineBits.length > 0
      ? `<p style="font-size:13px;color:var(--muted-2);margin:0 0 18px;">${bylineBits.join(" · ")}</p>`
      : "";
  const sectionsHtml = (pack.sections || [])
    .map((s) => {
      const paras = (s.paragraphs || []).map((p) => `<p>${p}</p>`).join("");
      return `<h2>${s.h2}</h2>${paras}`;
    })
    .join("");
  const body = `${pageHero(lang, "GEO", pack.question || pack.title, "", crumbs)}
  <section class="section" style="padding-top:clamp(24px,3vw,40px);"><div class="container" style="max-width:760px;">
    <article class="prose">
      ${cover}
      ${byline}
      <p><strong>${pack.direct_answer}</strong></p>
      ${pack.showConversionBand ? geoConversionBand(lang) : ""}
      <h2>${keyPointsHeading[lang] || keyPointsHeading.en}</h2>
      <ul>${(pack.bullets || []).map((b) => `<li>${b}</li>`).join("")}</ul>
      ${sectionsHtml}
      ${videoBlocks(lang, "geo/" + pack.slug + "/")}
      <h2>${faqHeading[lang] || faqHeading.en}</h2>
      ${(pack.faq || []).map((f) => `<h3>${f.q}</h3><p>${f.a}</p>`).join("")}
      ${pack.showConversionBand ? geoConversionBand(lang) : ""}
      <div style="margin-top:28px;display:flex;flex-wrap:wrap;gap:10px;">${links}</div>
    </article>
  </div></section>
  ${turkeyTeethRelated(lang, "geo/" + pack.slug + "/")}`;
  const authorNode = pack.author
    ? { "@type": "Person", name: pack.author }
    : { "@id": site.domain + "/#organization" };
  const metaDesc =
    pack.metaDescription ||
    (pack.direct_answer ? pack.direct_answer.slice(0, 155) : pack.title || "");
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: pack.question || pack.title,
    description: metaDesc,
    image: ogImage,
    inLanguage: langBCP47[lang] || "en-US",
    datePublished: pack.publishedAt || undefined,
    dateModified: pack.updatedAt || pack.publishedAt || undefined,
    author: authorNode,
    publisher: { "@id": site.domain + "/#organization" },
    mainEntityOfPage: pageUrl,
    url: pageUrl,
  };
  if (pack.reviewer) {
    articleLd.reviewedBy = reviewerLd(pack.reviewer, lang);
  }
  return {
    body,
    // seoTitle: Search Console sorgusuna göre ayarlanmış <title> (yoksa soru başlığı).
    title: pack.seoTitle || `${pack.question || pack.title} — ${site.brand}`,
    description: metaDesc,
    image: ogImage,
    ogType: "article",
    publishedTime: pack.publishedAt || undefined,
    modifiedTime: pack.updatedAt || undefined,
    jsonld: [
      faqSchema(pack.faq || []),
      articleLd,
      breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
      ...videoSchemas(lang, "geo/" + pack.slug + "/"),
    ],
  };
}

/**
 * Kısmi dil (şimdilik IT) implant sayfası — tek şablon, iki kopya:
 *  - t.intlAdPage  → reklam landing'i (noindex, sitemap dışı, ?h= DTR)
 *  - t.intlSeoPage → indexlenen fiyat sayfası (Article + reviewedBy + FAQPage schema, hreflang DE/EN/IT)
 * Fiyatlar yalnız bot_settings.price_list'ten. Hekim kartı ızgarası yok; yalnız onaylı iki hekimin inceleme satırı.
 */
export function intlImplantPage(lang, key) {
  const t = i18n[lang];
  const p = t[key];
  const slug = p.slug;
  const crumbs = [key === "intlSeoPage" ? crumbHomeIndexed(lang) : crumbHome(lang), { name: p.eyebrow, href: url(lang, slug) }];
  const wa = p.noindex ? waHref(p.waMessage) : waHref(null, lang);
  const table = `<div style="overflow-x:auto;border-radius:16px;border:1px solid rgba(43,35,24,.1);">
    <table style="width:100%;border-collapse:collapse;font-size:15px;">
      <thead><tr style="background:var(--cream-2);">
        <th style="text-align:left;padding:14px 18px;font-weight:700;color:var(--ink);">${p.tableHead[0]}</th>
        <th style="text-align:right;padding:14px 18px;font-weight:700;color:var(--ink);">${p.tableHead[1]}</th>
      </tr></thead>
      <tbody>
        ${p.priceTable
          .map(
            (row, i) => `<tr style="${i % 2 ? "background:var(--cream);" : ""}border-top:1px solid rgba(43,35,24,.08);">
          <td style="padding:14px 18px;color:var(--ink-soft);">${row.label}</td>
          <td style="padding:14px 18px;text-align:right;font-weight:700;color:var(--ink);white-space:nowrap;">${row.price}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>
  </div>`;
  const heroSection = `<section class="page-hero"><div class="container">
    ${breadcrumb(lang, crumbs)}
    <div class="eyebrow">${p.eyebrow}</div>
    <h1 data-dtr-h1 style="font-size:clamp(32px,5vw,56px);margin:0 0 14px;max-width:860px;">${p.h1}</h1>
    <p data-dtr-lead class="lead" style="max-width:680px;">${p.lead}</p>
    <div style="display:flex;flex-wrap:wrap;gap:20px 28px;margin:22px 0 18px;align-items:flex-start;">
      <div style="max-width:320px;">
        <a data-dtr-cta href="${wa}" target="_blank" rel="noopener" class="btn" style="background:#25D366;color:#fff;padding:15px 28px;font-size:15.5px;">${icons.wa} ${p.ctaPrimary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${p.ctaPrimaryNote}</p>
      </div>
      <div style="max-width:300px;">
        <a href="#iletisim" data-scroll-form class="btn btn-outline-red" style="padding:15px 28px;font-size:15.5px;">${p.ctaSecondary}</a>
        <p style="font-size:13px;line-height:1.45;color:var(--muted-2);margin:8px 0 0;">${p.ctaSecondaryNote}</p>
      </div>
    </div>
    <p style="font-size:13.5px;color:var(--muted-2);margin:0;"><span style="font-weight:700;color:var(--ink-soft);">${p.reviewTitle}:</span> ${p.reviewText}${p.updatedAt ? ` · <time datetime="${p.updatedAt}">${p.updatedAt}</time>` : ""}</p>
  </div></section>`;
  const coreBrands = implantBrands.filter((b) => ["straumann", "osstem", "neodent", "implantswiss"].includes(b.key));
  const brandCards = coreBrands
    .map(
      (b) => `<div class="card" data-reveal style="padding:20px;">
      ${b.origin ? `<div style="font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--gold);margin-bottom:8px;">${L(b.origin, lang)}</div>` : ""}
      <h4 style="margin:0 0 6px;font-size:16px;">${L(b.titles, lang)}</h4>
    </div>`
    )
    .join("");
  const priceSection = `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    ${landingInclusions(lang, p.inclusions)}
    <h2 style="font-size:24px;margin:8px 0 20px;">${p.priceTitle}</h2>
    ${table}
    <p style="font-size:13px;color:var(--muted-2);margin:16px 0 32px;">${p.priceNote}</p>
    <h2 style="font-size:22px;margin:0 0 14px;">${p.introTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 32px;">${p.introText}</p>
    ${brandCards ? `<h2 style="font-size:22px;margin:0 0 6px;">${p.brandsTitle}</h2><p style="font-size:15px;color:var(--muted);margin:0 0 20px;">${p.brandsLead}</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;">${brandCards}</div>` : ""}
  </div></section>`;
  const sectionsHtml = (p.sections || []).length
    ? `<section class="section"><div class="container" style="max-width:820px;">${p.sections
        .map(
          (sec) => `<h2 style="font-size:22px;margin:0 0 14px;">${sec.h2}</h2>${sec.paras
            .map((x) => `<p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0 0 14px;">${x}</p>`)
            .join("")}${sec.link ? `<p style="margin:0 0 28px;"><a href="${asset(sec.link.href)}" class="link-more">${sec.link.label} ${icons.arrowSm}</a></p>` : `<div style="height:14px;"></div>`}`
        )
        .join("")}</div></section>`
    : "";
  const tripIntro = `<section class="section" style="padding-bottom:0;"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 10px;">${p.tripTitle}</h2>
    <p style="font-size:16px;line-height:1.66;color:var(--muted);margin:0;">${p.tripLead}</p>
  </div></section>`;
  const zirconNote = `<section class="section" style="padding-top:0;"><div class="container" style="max-width:820px;">
    <p style="font-size:15px;line-height:1.6;color:var(--muted);margin:0;border-left:3px solid var(--gold);padding:4px 0 4px 14px;">${p.zirconNote}</p>
  </div></section>`;
  const faqItem = (f) => `<div class="faq-item" data-faq-item><button class="faq-q" data-faq-toggle><span>${f.q}</span><span class="faq-icon"><span class="minus">${miniMinus}</span><span class="plus">${miniPlus}</span></span></button><div class="faq-a"><p style="margin:0;">${f.a}</p></div></div>`;
  const dtrScript = p.variants
    ? `<script>(function(){
    var V=${JSON.stringify(p.variants)};
    var k=new URLSearchParams(location.search).get('h');
    var v=k&&Object.prototype.hasOwnProperty.call(V,k)?V[k]:null;
    if(!v)return;
    var h1=document.querySelector('[data-dtr-h1]'); if(h1&&v.h1)h1.textContent=v.h1;
    var lead=document.querySelector('[data-dtr-lead]'); if(lead&&v.lead)lead.textContent=v.lead;
    var ctas=document.querySelectorAll('[data-dtr-cta]'); if(v.cta)ctas.forEach(function(el){var wa=el.querySelector('svg');el.textContent='';if(wa)el.appendChild(wa);el.appendChild(document.createTextNode(' '+v.cta));});
    if(v.h1)document.title=v.h1+' — ${site.brand}';
  })();</script>`
    : "";
  const body = `${heroSection}
  ${priceSection}
  ${landingCtaBand(lang, { ad: !!p.noindex })}
  ${sectionsHtml}
  ${tripIntro}
  ${landingTripTimeline(lang, p.tripStages || [])}
  ${zirconNote}
  ${landingCtaBand(lang, { ad: !!p.noindex })}
  <section class="section section-alt"><div class="container" style="max-width:820px;">
    <h2 style="font-size:24px;margin:0 0 20px;">${p.faqTitle}</h2>
    <div class="faq" data-reveal>${p.faqs.map(faqItem).join("")}</div>
  </div></section>
  ${contactSection(lang, { ad: !!p.noindex })}
  ${dtrScript}`;
  const pageUrl = site.domain + url(lang, slug);
  const jsonld = [
    orgSchema(lang),
    faqSchema(p.faqs),
    breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: site.domain + c.href }))),
  ];
  if (!p.noindex) {
    jsonld.push({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: p.metaTitle || p.h1,
      description: p.metaDescription || p.lead,
      inLanguage: langBCP47[lang] || "en-US",
      datePublished: p.publishedAt,
      dateModified: p.updatedAt || p.publishedAt,
      author: { "@id": site.domain + "/#organization" },
      publisher: { "@id": site.domain + "/#organization" },
      ...(p.reviewer ? { reviewedBy: reviewerLd(p.reviewer, lang) } : {}),
      mainEntityOfPage: pageUrl,
      url: pageUrl,
    });
  }
  return {
    body,
    title: `${p.metaTitle || p.h1} — ${site.brand}`,
    description: p.metaDescription || p.lead,
    adLanding: !!p.noindex,
    noindex: !!p.noindex,
    jsonld,
  };
}
