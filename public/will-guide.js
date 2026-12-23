import { currentLanguage, sentence, wording } from "./locale.js";
import { markets, profile, validPlace } from "./markets.js";
import { readHomeLocation, resolveHomeLocation } from "./home-location.js";
import { renderLocalRules } from "./legal-locations.js";
import { guideResources } from "./guide-sources.js";
import { serviceOpen } from "./release.js";
import { downloadLiability, readDownloadTermsLink } from "./download-notice.js";

const defaultChildren = "Think about two jobs. Who would you want to care for your children if they needed a guardian? Who would you trust with money you leave them? A will can record your choices where local law allows. A surviving parent’s rights and a court’s decision can affect who cares for a child.";

function sourceLink(label, url) {
  const link = document.createElement("a");
  link.href = url;
  link.textContent = label;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function renderWillGuide(root, place) {
  const children = root.querySelector("[data-guide-children]");
  const family = root.querySelector("[data-guide-family-sources]");
  const business = root.querySelector("[data-guide-business-source]");
  const sources = place && guideResources(place, currentLanguage());
  children.textContent = sources?.example?.text || defaultChildren;
  family.replaceChildren();
  business.replaceChildren();
  family.hidden = !sources;
  business.hidden = !sources;
  if (!sources) return;
  family.append(sourceLink(sentence("Wills and estates · {0}", wording(place.name)), sources.family));
  if (sources.example) family.append(" · ", sourceLink(sources.example.label, sources.example.href));
  business.append(sourceLink(sentence("Business ownership · {0}", wording(markets[place.country])), sources.business));
}

export async function setupLocationGuidance(root) {
  const rules = root.querySelector("[data-rules-result]");
  const guide = root.querySelector("[data-guide-children]");
  const after = root.querySelector("[data-after-location]");
  const section = rules || guide || after;
  if (!section) return;

  const terms = root.querySelector("#responsibility");
  const kitFromLink = () => terms && readDownloadTermsLink(location.hash)?.place;
  const confirmed = kitFromLink() || readHomeLocation({confirmedOnly: true});
  if (terms) {
    const kit = confirmed && profile(confirmed);
    const clause = terms.querySelector("[data-download-liability]");
    clause.textContent = downloadLiability(kit);
    clause.hidden = !kit;
    const source = terms.querySelector("[data-download-source]");
    if (kit) {
      const link = sourceLink(sentence("Read the source for {0}", wording(kit.name)), kit.legalSource);
      link.className = "with-arrow";
      source.replaceChildren(link);
    } else {
      const choose = document.createElement("a");
      choose.href = "/#place-chip";
      choose.textContent = "Choose your location";
      source.replaceChildren(choose);
    }
  }
  let place = confirmed || readHomeLocation();
  if (!place && await serviceOpen()) place = await resolveHomeLocation();
  if (!section.isConnected) return;
  place = kitFromLink() || readHomeLocation() || place;
  const jurisdiction = validPlace(place) ? profile(place) : null;
  if (rules) {
    root.querySelector("[data-location-fallback]").hidden = Boolean(jurisdiction);
    renderLocalRules(rules, jurisdiction);
  }
  if (guide) renderWillGuide(root, jurisdiction);
  if (after) {
    const {renderAfterWill} = await import("./after-will.js");
    if (after.isConnected) renderAfterWill(after.closest(".after-guide"), jurisdiction);
  }
}

export function focusDownloadTerms(root, hash) {
  if (hash !== "#responsibility" && !readDownloadTermsLink(hash)) return false;
  const terms = root.querySelector("#responsibility");
  if (!terms) return false;
  terms.querySelector("details").open = true;
  terms.focus({preventScroll: true});
  terms.scrollIntoView({block: "start", behavior: "instant"});
  return true;
}

if (typeof document !== "undefined") {
  const terms = document.getElementById("responsibility");
  if (terms) {
    window.addEventListener("hashchange", async () => {
      const requested = location.hash;
      // Let the language observer translate the new rules above the disclosure
      // before scrolling. Their final height can differ by several lines.
      await setupLocationGuidance(document);
      if (location.hash !== requested) return;
      if (requested) focusDownloadTerms(document, requested);
      else terms.querySelector("details").open = false;
    });
    const initialHash = location.hash;
    if (focusDownloadTerms(document, initialHash)) {
      // The translated site is initially hidden, so the first focus and scroll
      // can have no effect. Position once it is visible, unless the visitor
      // has already moved to another control or closed the disclosure.
      const pending = () => document.documentElement.matches(".preparing-language, .preparing-artwork");
      const position = () => {
        if (location.hash!==initialHash || !terms.querySelector("details").open) return;
        if (document.activeElement===terms || document.activeElement===document.body)
          focusDownloadTerms(document, initialHash);
      };
      if (pending()) {
        const ready = new MutationObserver(() => {
          if (pending()) return;
          ready.disconnect();
          requestAnimationFrame(position);
        });
        ready.observe(document.documentElement, {attributes:true,attributeFilter:["class"]});
      } else requestAnimationFrame(position);
    }
  }
  setupLocationGuidance(document);
  if (location.hash === "#privacy") {
    const policy = document.getElementById("privacy");
    if (policy) policy.open = true;
  }
  window.addEventListener("pageshow", event => {
    if (event.persisted) setupLocationGuidance(document);
  });
  document.addEventListener("wff:language", () => setupLocationGuidance(document));
}
