"use strict";

const REPO = "https://github.com/Dieg0-andrade/Arquitectura-de-Computadoras-Final";
const SHEET = "https://docs.google.com/spreadsheets/d/13oXSHVaRQuWlUSj4PYN13QRjcHq-YjIuygGE0FeFRxw/copy";
const KANBAN = REPO + "/projects";
const videoPairs = [
  {
    theory: {id: "fmbs5ZYRKE0", es: "par-1-teoria-von-neumann.es.srt", en: "par-1-teoria-von-neumann.en.srt"},
    practice: {id: "5iyBYC83sR0", es: "par-1-practica-von-neumann.es.srt", en: "par-1-practica-von-neumann.en.srt"}
  },
  {
    theory: {id: "uMzNrTH4cAs", es: "par-2-teoria-buses.es.srt", en: "par-2-teoria-buses.en.srt"},
    practice: {id: "mTxYiFCHm2g", es: "par-2-practica-buses.es.srt", en: "par-2-practica-buses.en.srt"}
  },
  {
    theory: {id: "1gSlGeEeCpo", es: "par-3-teoria-cache.es.srt", en: "par-3-teoria-cache.en.srt"},
    practice: {id: "UJ8YOMhJy3s", es: "par-3-practica-cache.es.srt", en: "par-3-practica-cache.en.srt"}
  },
  {
    theory: {id: "wI_SuY3cmk8", es: "par-4-teoria-es.es.srt", en: "par-4-teoria-es.en.srt"},
    practice: {id: "OCP_KuqJXXw", es: "par-4-practica-es.es.srt", en: "par-4-practica-es.en.srt"}
  },
  {
    theory: {id: "whX2i6e634Y", es: "par-5-teoria-es.es.srt", en: "par-5-teoria-es.en.srt"},
    practice: {id: "Vo1PL_1NlZQ", es: "par-5-practica-es.es.srt", en: "par-5-practica-es.en.srt"}
  },
  {
    theory: {id: "YDxlzXyss4w", es: "par-6-teoria-es.es.srt", en: "par-6-teoria-es.en.srt"},
    practice: {id: "onc4G956Z5o", es: "par-6-practica-es.es.srt", en: "par-6-practica-es.en.srt"}
  },
  {
    theory: {id: "yVZWbNBoBc8", es: "par-7-teoria-kanban-gitflow.es.srt", en: "par-7-teoria-kanban-gitflow.en.srt"},
    practice: {id: "Ff-T-R6HSfo", es: "par-7-practica-kanban-gitflow.es.srt", en: "par-7-practica-kanban-gitflow.en.srt"}
  },
  {
    theory: {id: "m3I_KXxxWBY", es: "par-8-teoria-es.es.srt", en: "par-8-teoria-es.en.srt"},
    practice: {id: "bf6NK4VNCW0", es: "par-8-practica-es.es.srt", en: "par-8-practica-es.en.srt"}
  }
];
const docPaths = {
  es: ["README.md", "docs/memoria-virtual.md", "docs/cache-io.md", "docs/testing.md"],
  en: ["README_EN.md", "docs/virtual-memory.md", "docs/cache-io.md", "docs/testing.md"]
};
const materials = [REPO, KANBAN, SHEET, "https://canva.link/wte82i1lr0gi9jn"];
const dictionaries = {};
let displayedLanguage = "es";
let translationRequest = 0;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = String(text);
  return element;
}
function link(label, url, cssClass) {
  const element = node("a", cssClass || "", label);
  element.href = url;
  element.target = "_blank";
  element.rel = "noopener noreferrer";
  return element;
}
function keyValue(obj, key) {
  return key.split(".").reduce(function(value, part) {
    return value && Object.prototype.hasOwnProperty.call(value, part) ? value[part] : undefined;
  }, obj);
}
function renderTeam(t) {
  const root = document.getElementById("team-grid");
  root.replaceChildren();
  t.team.members.forEach(function(member) {
    const card = node("article", "card team-card");
    const portrait = member.photo ? node("img", "team-avatar team-photo") : node("div", "team-avatar", member.initials);
    if (member.photo) {
      portrait.src = member.photo;
      portrait.alt = member.photoAlt || member.name;
      portrait.loading = "lazy";
      portrait.decoding = "async";
      portrait.addEventListener("error", function() {
        const fallback = node("div", "team-avatar", member.initials);
        fallback.setAttribute("aria-hidden", "true");
        portrait.replaceWith(fallback);
      });
    } else {
      portrait.setAttribute("aria-hidden", "true");
    }
    card.append(portrait, node("h3", "team-name", member.name), node("p", "team-role", member.role));
    card.append(node("p", "team-bio", member.bio));
    root.append(card);
  });
}
function renderFeatures(t) {
  const root = document.getElementById("feature-grid");
  root.replaceChildren();
  t.simulator.features.forEach(function(item, i) {
    const card = node("article", "feature");
    card.append(node("div", "feature-number", String(i + 1).padStart(2, "0")),
                node("h3", "", item.title), node("p", "", item.description));
    root.append(card);
  });
}
function renderDocs(t, lang) {
  const root = document.getElementById("docs-grid");
  root.replaceChildren();
  t.docs.items.forEach(function(item, i) {
    const card = node("article", "card");
    card.append(node("span", "doc-number", "0" + (i + 1)),
                node("h3", "", item.title), node("p", "", item.description));
    card.append(link(t.docs.open, REPO + "/blob/main/" + docPaths[lang][i], "text-link"));
    root.append(card);
  });
}
function makeVideo(video, type, t, pairNumber) {
  const item = node("div", "video-item");
  item.append(node("p", "video-topline", type));
  const frame = node("div", "video-frame");
  if (!video) {
    frame.append(node("span", "video-pending", t.videos.pending));
    item.append(frame);
    return item;
  }
  const poster = node("img", "poster");
  poster.src = "https://i.ytimg.com/vi/" + video.id + "/hqdefault.jpg";
  poster.alt = "";
  poster.loading = "lazy";
  const play = node("button", "play-video");
  play.type = "button";
  play.setAttribute("aria-label", t.videos.play + ": " + type + " " + pairNumber);
  const circle = node("span", "play-circle", "▶");
  circle.setAttribute("aria-hidden", "true");
  play.append(circle, node("span", "", t.videos.play));
  play.addEventListener("click", function() {
    const iframe = node("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + video.id + "?autoplay=1&rel=0";
    iframe.title = type + " · " + t.videos.pair + " " + pairNumber;
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.setAttribute("allowfullscreen", "");
    iframe.loading = "lazy";
    frame.replaceChildren(iframe);
  });
  frame.append(poster, play);
  item.append(frame);
  const meta = node("div", "video-meta");
  meta.append(link(t.videos.youtube, "https://youtu.be/" + video.id, "text-link"));
  item.append(meta);
  if (video.es || video.en) {
    const captions = node("div", "subtitle-links");
    if (video.es) captions.append(link("CC ES", REPO + "/blob/main/videos/subtitulos/" + video.es));
    if (video.en) captions.append(link("CC EN", REPO + "/blob/main/videos/subtitulos/" + video.en));
    item.append(captions);
  }
  return item;
}
function renderVideos(t) {
  const root = document.getElementById("video-gallery");
  root.replaceChildren();
  const published = videoPairs.reduce(function(sum, pair) {
    return sum + Number(Boolean(pair.theory)) + Number(Boolean(pair.practice));
  }, 0);
  document.getElementById("video-progress").textContent = published + " / " + (videoPairs.length * 2) + " · " + t.videos.progress;
  videoPairs.forEach(function(pair, i) {
    const number = i + 1;
    const card = node("article", "pair-card");
    const heading = node("div", "pair-heading");
    heading.append(node("span", "pair-index", t.videos.pair + " " + number),
                   node("h3", "", t.videos.topics[i]));
    const videos = node("div", "pair-videos");
    videos.append(makeVideo(pair.theory, t.videos.theory, t, number),
                  makeVideo(pair.practice, t.videos.practice, t, number));
    card.append(heading, videos);
    root.append(card);
  });
}
function renderLinks(t) {
  const root = document.getElementById("links-grid");
  root.replaceChildren();
  t.links.items.forEach(function(item, i) {
    const url = materials[i];
    const card = url ? link("", url, "link-card") : node("div", "link-card pending-link");
    card.append(node("strong", "", item.title), node("span", "", item.description));
    if (!url) card.append(node("em", "", t.links.pending));
    root.append(card);
  });
}
async function changeLanguage(lang) {
  if (lang !== "es" && lang !== "en") return;
  const requestNumber = ++translationRequest;
  try {
    if (!dictionaries[lang]) {
      const response = await fetch(new URL("i18n/" + lang + ".json", document.baseURI));
      if (!response.ok) throw new Error("Unable to fetch portal translations: " + response.status);
      dictionaries[lang] = await response.json();
    }
    if (requestNumber !== translationRequest) return;
    const t = dictionaries[lang];
    displayedLanguage = lang;
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
    document.querySelectorAll("[data-i18n]").forEach(function(el) {
      const replacement = keyValue(t, el.dataset.i18n);
      if (typeof replacement === "string") el.textContent = replacement;
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(function(el) {
      const replacement = keyValue(t, el.dataset.i18nAlt);
      if (typeof replacement === "string") el.alt = replacement;
    });
    document.getElementById("lang-es").setAttribute("aria-pressed", String(lang === "es"));
    document.getElementById("lang-en").setAttribute("aria-pressed", String(lang === "en"));
    renderTeam(t);
    renderFeatures(t);
    renderDocs(t, lang);
    renderVideos(t);
    renderLinks(t);
    try { localStorage.setItem("los-tigris-language", lang); } catch (_) { /* private browsing */ }
  } catch (error) {
    console.error("Translation load error:", error);
    if (lang !== "es" && !dictionaries.es) changeLanguage("es");
  }
}
document.getElementById("lang-es").addEventListener("click", function() { changeLanguage("es"); });
document.getElementById("lang-en").addEventListener("click", function() { changeLanguage("en"); });
let initialLanguage = "es";
try { if (localStorage.getItem("los-tigris-language") === "en") initialLanguage = "en"; }
catch (_) { /* storage can be disabled */ }
changeLanguage(initialLanguage);
