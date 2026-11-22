// Redirect the dedicated portal host before the public page is painted.
if (location.hostname === "partners.willforfree.com") {
  location.replace("/partner-portal/");
} else {
  const root = document.documentElement;
  root.classList.add("preparing-home");
  // Keep the measured heading space in each language independent of the visible words.
  const localizedLayout = {
    fr: 7.781107, es: 10.853961, de: 11.080604, it: 8.670069, nl: 11.593566,
    da: 11.849857, sv: 11.352194, nb: 12.038304, fi: 13.992315, is: 10.746998,
    pt: 9.455164, et: 12.782182, cs: 13.704793, pl: 10.498757, hr: 10.819118,
    sk: 13.704793, mt: 8.928848, "zh-Hans": 14.732143,
  };
  // Keep informational links usable when the chat bundle or runtime is unavailable.
  const delayed = setTimeout(() => {
    root.classList.replace("preparing-home", "home-loading");
  }, 1600);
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
    const copy = [...document.querySelectorAll(".mast nav > a, #welcome, .foot")].map(node => node.textContent).join(" ");
    const fonts = [400, 500, 700, 900].map(weight => document.fonts.load(weight + ' 1em "Reddit Sans"', copy));
    const pictures = [...document.querySelectorAll(".mast img")].map(img => img.decode());
    for (const frame of document.querySelectorAll("#welcome .scrap")) {
      const portrait = getComputedStyle(frame, "::before").backgroundImage.match(/^url\("([^"]+)"\)$/)?.[1];
      if (!portrait) continue;
      const image = new Image();
      image.src = portrait;
      pictures.push(image.decode());
    }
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
    finally { root.classList.remove("preparing-home"); }
  }, {once:true});
}
