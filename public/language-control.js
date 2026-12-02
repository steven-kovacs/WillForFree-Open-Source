import { currentLanguage, detectLanguage, display, languagePreference, languages, setLanguage, usingPageLanguage } from "./locale.js";
import { installChoicePicker } from "./choice-picker.js";
import "./form-validation.js";
import "./input-modality.js";

document.addEventListener("click", event => {
  for (const menu of document.querySelectorAll(".mobile-navigation[open]")) {
    if (!menu.querySelector("summary").contains(event.target)) menu.open = false;
  }
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  const menu = document.querySelector(".mobile-navigation[open]");
  if (menu) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});

export function paintLanguageControl(host, preference = languagePreference(), disabled = false) {
  return usingPageLanguage(()=>paintControl(host,preference,disabled));
}
function paintControl(host, preference, disabled) {
  const language = currentLanguage();
  const label = display("Language");
  const select = host.querySelector("select");
  const badge = host.querySelector("[data-code]");
  const trigger = host.querySelector(".language-trigger");
  const code = language === "zh-Hans" ? "中文" : language.toUpperCase();
  const automatic = display("Automatic (browser language)") + " · " +
    languages[detectLanguage(navigator.languages || [navigator.language])];
  if (badge.textContent !== code) badge.textContent = code;
  select.setAttribute("aria-label", label);
  select.title = label + " · " + languages[language];
  if (select.options[0].textContent !== automatic) select.options[0].textContent = automatic;
  select.value = preference;
  select.disabled = disabled;
  if (trigger) {
    trigger.setAttribute("aria-label", select.title);
    trigger.title = select.title;
    trigger.disabled = disabled;
  }
}

export function createLanguageControl(pick = (value, signal) => setLanguage(value, { signal })) {
  const host = document.createElement("div");
  host.className = "language-control";
  host.dataset.languageControl = "";
  host.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.2" ry="9"/><path d="M3 12h18"/></svg><span data-code aria-hidden="true"></span><span aria-hidden="true" class="language-caret">▾</span>';
  const select = document.createElement("select");
  select.add(new Option("Automatic (browser language)", ""));
  for (const [code, name] of Object.entries(languages)) {
    const option = new Option(name, code);
    option.lang = code;
    select.add(option);
  }
  host.append(select);
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "language-trigger";
  async function choose(value, signal) {
    try { await pick(value, signal); }
    catch (error) {
      throw Error(display(error?.message === "Wait for the download to finish." ? error.message : "This language could not be loaded. Please try again."));
    }
  }
  if (installChoicePicker(select, trigger, () => display("Language"), choose)) host.append(trigger);
  select.addEventListener("change", async () => {
    try { await choose(select.value); select.setCustomValidity(""); }
    catch (error) {
      select.value = languagePreference();
      if (!select.classList.contains("picker-select")) {
        select.setCustomValidity(error.message);
        select.reportValidity();
      }
    }
  });
  paintLanguageControl(host);
  return host;
}
