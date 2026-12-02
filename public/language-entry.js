// Keep the static page available without JavaScript. With JavaScript, wait for
// the selected translation before displaying its English source text.
(() => {
  const root = document.documentElement;
  const artworkWait = 650;
  const artworkDeadline = Date.now() + artworkWait;
  root.classList.add("preparing-artwork");
  const timer = setTimeout(revealArtwork, artworkWait);
  function revealArtwork() {
    clearTimeout(timer);
    root.classList.remove("preparing-artwork");
  }
  function readPageArtwork() {
    void import("./page-artwork.js").then(async ({ preparePageArtwork }) => {
      const page = document.querySelector("body > .site-frame");
      if (page && root.classList.contains("preparing-artwork")) {
        await preparePageArtwork(page, Math.max(0, artworkDeadline - Date.now()));
      }
    }).then(revealArtwork, revealArtwork);
  }
  document.addEventListener("readystatechange", readPageArtwork, { once: true });

  const waiting = {
    en: ["Loading…", "Try again"], fr: ["Chargement…", "Réessayer"],
    es: ["Cargando…", "Reintentar"], de: ["Wird geladen…", "Erneut versuchen"],
    it: ["Caricamento…", "Riprova"], nl: ["Laden…", "Opnieuw proberen"],
    da: ["Indlæser…", "Prøv igen"], sv: ["Läser in…", "Försök igen"],
    nb: ["Laster inn…", "Prøv igjen"], fi: ["Ladataan…", "Yritä uudelleen"],
    is: ["Hleður…", "Reyna aftur"], pt: ["A carregar…", "Tentar novamente"],
    et: ["Laadimine…", "Proovi uuesti"], cs: ["Načítání…", "Zkusit znovu"],
    pl: ["Wczytywanie…", "Spróbuj ponownie"], hr: ["Učitavanje…", "Pokušaj ponovno"],
    sk: ["Načítavanie…", "Skúsiť znova"], mt: ["Qed jitgħabba…", "Erġa’ pprova"],
    "zh-Hans": ["正在加载…", "重试"],
  };
  const known = code => Object.hasOwn(waiting, code) ? code : "";
  function browserLanguage() {
    for (const preference of navigator.languages || [navigator.language]) {
      try {
        const locale = new Intl.Locale(preference);
        if (locale.language === "zh") {
          if (locale.maximize().script === "Hans") return "zh-Hans";
          continue;
        }
        if (locale.script && locale.script !== "Latn") continue;
        const code = known(locale.language === "no" ? "nb" : locale.language);
        if (code) return code;
      } catch { /* Try the next browser preference. */ }
    }
    return "en";
  }
  let saved = "";
  try { saved = known(localStorage.getItem("wff-language")); } catch { /* Use the browser choice. */ }
  const linkKind = document.currentScript.dataset.languageLink;
  const terms = linkKind === "terms" && /^#responsibility\/[A-Z]{2}(?:-[A-Z]{1,3})?\/([A-Za-z-]+)$/.exec(location.hash);
  const legacy = linkKind === "legacy" && new URLSearchParams(location.search).get("lang");
  const language = (terms && known(terms[1])) || saved || (legacy && known(legacy)) || browserLanguage();
  if (language === "en") return;

  const originalTitle = document.title;
  const [message, retry] = waiting[language];
  root.lang = language;
  root.classList.add("preparing-language");
  document.title = message + " | WillForFree";
  let panel, action;
  const show = setTimeout(() => {
    if (!document.body) return;
    panel = document.createElement("main");
    panel.className = "language-recovery";
    panel.lang = language;
    panel.dataset.languageLoading = "";
    panel.dataset.verbatim = "";
    const notice = document.createElement("p");
    notice.setAttribute("role", "status");
    notice.textContent = message;
    action = document.createElement("button");
    action.className = "outline-btn";
    action.type = "button";
    action.hidden = true;
    action.textContent = retry;
    action.addEventListener("click", () => location.reload());
    panel.append(notice, action);
    document.body.prepend(panel);
  }, 400);
  const revealRetry = setTimeout(() => { if (action) action.hidden = false; }, 8000);
  function finish(restoreTitle) {
    clearTimeout(show);
    clearTimeout(revealRetry);
    panel?.remove();
    if (restoreTitle) document.title = originalTitle;
    root.classList.remove("preparing-language");
  }
  document.addEventListener("wff:language", () => finish(true), {once:true});
  document.addEventListener("wff:language-unavailable", () => finish(false), {once:true});
})();
