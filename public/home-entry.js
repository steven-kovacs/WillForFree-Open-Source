{
  const root = document.documentElement;
  root.classList.add("preparing-home");
  // Keep the measured heading space in each language independent of the visible words.
  const localizedLayout = {
    fr: 7.781107, es: 10.853961, de: 11.080604, it: 8.670069, nl: 11.593566,
    da: 11.849857, sv: 11.352194, nb: 12.038304, fi: 13.992315, is: 10.746998,
    pt: 9.455164, et: 12.782182, cs: 13.704793, pl: 10.498757, hr: 10.819118,
    sk: 13.704793, mt: 8.928848, "zh-Hans": 14.732143,
  };
  // This copy is available even when the language catalog and chat bundle are still loading.
  const loadingCopy = {
    en: ["Loading the will chat…", "Read the guide while you wait"],
    fr: ["Chargement du chat testamentaire…", "Lisez le guide pendant que vous attendez"],
    es: ["Cargando el chat del testamento…", "Lea la guía mientras espera"],
    de: ["Lade den Testament-Chat…", "Lesen Sie den Leitfaden, während Sie warten"],
    it: ["Caricamento della chat del testamento…", "Leggi la guida mentre aspetti"],
    nl: ["De testamentenchat wordt geladen…", "Lees de gids terwijl u wacht"],
    da: ["Indlæser testamentschat…", "Læs guiden mens du venter"],
    sv: ["Laddar testamentschatten…", "Läs guiden medan du väntar"],
    nb: ["Laster testament-chatten…", "Les veiledningen mens du venter"],
    fi: ["Ladataan testamenttikeskustelua…", "Lue opas odottaessasi"],
    is: ["Hleður erfðaskrárspjallið…", "Lestu leiðbeininguna meðan þú bíður"],
    pt: ["A carregar o chat do testamento…", "Leia o guia enquanto espera"],
    et: ["Testamendi vestluse laadimine…", "Oodates lugege juhendit"],
    cs: ["Načítá se chat o závěti…", "Přečtěte si průvodce, zatímco čekáte"],
    pl: ["Ładowanie czatu testamentowego…", "Przeczytaj przewodnik podczas oczekiwania"],
    hr: ["Učitavanje razgovora o testamentu…", "Pročitajte vodič dok čekate"],
    sk: ["Načítava sa chat o testamente…", "Prečítajte si príručku počas čakania"],
    mt: ["Qed jitgħabba ċ-chat tat-testment…", "Aqra l-gwida waqt li tistenna"],
    "zh-Hans": ["正在加载遗嘱聊天…", "等待时阅读指南"],
  };
  function loadingLanguage() {
    try {
      const stored = localStorage.getItem("wff-language");
      if (Object.hasOwn(loadingCopy, stored)) return stored;
    } catch { /* Browser preferences still work when storage is unavailable. */ }
    for (const preference of navigator.languages || [navigator.language]) {
      try {
        const locale = new Intl.Locale(preference);
        if (locale.language === "zh") {
          if (locale.maximize().script === "Hans") return "zh-Hans";
          continue;
        }
        if (locale.script && locale.script !== "Latn") continue;
        const supported = locale.language === "no" ? "nb" : locale.language;
        if (Object.hasOwn(loadingCopy, supported)) return supported;
      } catch { /* Try the next browser preference. */ }
    }
    return "en";
  }
  function paintLoading(language, recovery = null) {
    const panel = document.querySelector(".slow-home");
    if (!panel) return;
    const [message, guide] = loadingCopy[language];
    panel.lang = language;
    panel.querySelector("p").textContent = recovery?.message || message;
    const guideLink = panel.querySelector("a");
    guideLink.textContent = guide;
    guideLink.hidden = Boolean(recovery);
    const retry = panel.querySelector("button");
    if (recovery) retry.textContent = recovery.retry;
    retry.hidden = !recovery;
    retry.onclick = recovery ? () => location.reload() : null;
  }
  let localizedLanguage = "";
  let languageUnavailable = false;
  document.addEventListener("wff:language", ({detail}) => {
    if (!Object.hasOwn(loadingCopy, detail)) return;
    localizedLanguage = detail;
    languageUnavailable = false;
    if (root.classList.contains("home-loading")) paintLoading(detail);
    root.classList.remove("home-language-pending");
  });
  const delayed = setTimeout(() => {
    const language = localizedLanguage || loadingLanguage();
    paintLoading(language);
    root.classList.toggle("home-language-pending", !localizedLanguage && language !== "en");
    root.classList.replace("preparing-home", "home-loading");
  }, 1600);
  document.addEventListener("wff:language-unavailable", ({detail}) => {
    if (localizedLanguage) return;
    languageUnavailable = true;
    clearTimeout(delayed);
    paintLoading(detail.language, detail);
    root.classList.add("home-language-pending");
    root.classList.replace("preparing-home", "home-loading");
  });
  function sizeHeadline(title) {
    if (!title.querySelector(".hero-line")) return;
    const layout = title.parentElement.querySelector(".hero-title-layout");
    const desktop = matchMedia("(min-width: 901px)");
    const footer = document.querySelector(".foot");
    let textChanged = true;
    let longestLine = 0;
    function measure() {
      if (!layout.getClientRects().length) return; // Retry when the visitor returns from chat or a guide.
      if (textChanged) {
        title.classList.add("measure-hero-title");
        longestLine = Math.max(title.getBoundingClientRect().width, title.scrollWidth);
        title.classList.remove("measure-hero-title");
        const space = localizedLayout[root.lang];
        layout.style.setProperty("--headline-fit", space ? space + "cqi" : "");
        textChanged = false;
      }

      // Measure the reserved space independently of the visible title. At enlarged
      // text sizes the title can still grow the grid and reflow without overlapping.
      title.classList.add("measure-hero-layout");
      layout.style.removeProperty("font-size");
      if (desktop.matches) {
        const overflow = footer.getBoundingClientRect().bottom + scrollY - root.clientHeight;
        if (overflow > 0) {
          const natural = parseFloat(getComputedStyle(layout).fontSize);
          const height = layout.getBoundingClientRect().height;
          const fit = natural * (height - Math.ceil(overflow)) / height;
          layout.style.fontSize = `min(${natural}px, max(2rem, ${fit}px))`;
        }
      }
      const {width, height} = layout.getBoundingClientRect();
      title.classList.remove("measure-hero-layout");
      const leading = Number(getComputedStyle(title).getPropertyValue("--hero-title-leading"));
      const fit = Math.min(width * 99 / longestLine, height / (2 * leading));
      title.style.setProperty("--hero-title-fit", `${fit}px`);
    }
    // ResizeObserver runs before paint. Deferring its work to another frame
    // would show the old size for a frame when the surrounding copy wraps.
    const surrounding = new ResizeObserver(measure);
    for (const node of document.querySelectorAll(".mast, #info-status, #place-chip, #home-closed-message, .welcome .promises, .hero-chat, .foot")) {
      surrounding.observe(node);
    }
    // A guide can change the language or window size while the home is hidden.
    // Refit in the same turn that restores it, before its first visible frame.
    new MutationObserver(measure).observe(title.closest("#welcome"), {attributes:true, attributeFilter:["hidden"]});
    window.addEventListener("resize", measure);
    window.addEventListener("pageshow", measure);
    const remeasureText = () => { textChanged = true; measure(); };
    document.addEventListener("wff:language", remeasureText);
    document.fonts.addEventListener("loadingdone", remeasureText);
    measure();
  }
  document.addEventListener("wff:home-ready", async () => {
    if (languageUnavailable) return;
    const copy = [...document.querySelectorAll(".mast nav > a, #welcome, .foot")].map(node => node.textContent).join(" ");
    const fonts = [400, 500, 700, 900].map(weight => document.fonts.load(weight + ' 1em "Reddit Sans"', copy));
    const pictures = [...document.querySelectorAll(".mast img, #welcome .scrap img")].map(img => img.decode());
    let limit;
    const timeout = new Promise(resolve => {
      limit = setTimeout(() => resolve(false), 2600);
    });
    const artwork = Promise.allSettled([...fonts, ...pictures]).then(results => results.every(r => r.status === "fulfilled"));
    const complete = await Promise.race([artwork, timeout]);
    clearTimeout(limit);
    clearTimeout(delayed);
    if (!complete) root.classList.add("home-lightweight");
    // The slow-load view uses display:none on the hero. Put it back into layout
    // under visibility:hidden so the very first paint uses its fitted size.
    root.classList.replace("home-loading", "preparing-home");
    try { sizeHeadline(document.getElementById("hero-title")); }
    finally { root.classList.remove("preparing-home", "home-language-pending"); }
  }, {once:true});
}
