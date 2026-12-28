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

// Use the existing restart dialog styles. Cancel and Escape always preserve
// the current selection. Supplied text stays separate from the catalog.
function confirmChange(title, message, action, kind, signal) {
  if (signal?.aborted || document.querySelector("dialog[data-will-change]")) return Promise.resolve(false);
  const dialog = document.createElement("dialog");
  dialog.dataset.willChange = kind;
  dialog.dataset.verbatim = "";
  dialog.setAttribute("aria-labelledby", "will-change-title");
  dialog.setAttribute("aria-describedby", "will-change-detail");
  const heading = document.createElement("h2"), detail = document.createElement("p");
  heading.id = "will-change-title";
  heading.textContent = title;
  detail.id = "will-change-detail";
  detail.textContent = message;
  const buttons = document.createElement("div");
  buttons.className = "dialog-buttons";
  const stay = document.createElement("button"), proceed = document.createElement("button");
  stay.type = proceed.type = "button";
  stay.className = "outline-btn";
  stay.autofocus = true;
  stay.textContent = display(kind === "clarify" ? "Edit" : "Cancel");
  proceed.className = "primary-btn";
  proceed.textContent = display(action);
  buttons.append(stay,proceed);
  dialog.append(heading,detail,buttons);
  document.body.append(dialog);
  return new Promise(resolve => {
    const cancel = () => dialog.close();
    stay.onclick = cancel;
    proceed.onclick = () => dialog.close("confirmed");
    signal?.addEventListener("abort",cancel,{once:true});
    dialog.addEventListener("close", () => {
      signal?.removeEventListener("abort",cancel);
      dialog.remove();
      resolve(dialog.returnValue === "confirmed" && !signal?.aborted);
    },{once:true});
    dialog.showModal();
  });
}
export function confirmLanguageRestart(from, to, saved, signal) {
  const consequence = saved ? "Your saved will stays in your account. Unsaved changes will be lost."
    : "This removes your messages and answers from this tab. Files you already downloaded stay on your device.";
  return confirmChange(languages[from]+" → "+languages[to],
    display("To change the language of this will, you need to start over.")+" "+display(consequence),
    "Start over", "language", signal);
}
export function confirmAnswerRemoval() {
  return confirmChange(display("Change this answer?"),
    display("This change will remove some of your other answers. You may need to enter them again."),
    "Continue", "answers");
}

const clarificationPrompts = {
  person: "Is this the full name of one person?",
  ownership: "Do you own this one item alone, with nothing left to pay?",
  picture: "Are you giving only the picture, which you own outright?",
  money: "Are you giving this specific physical item with no cash payment?",
};
export async function confirmWording({kind, entries}) {
  // Never translate, interpolate or parse the text that will be printed.
  for (const text of entries) {
    if (!await usingPageLanguage(() => confirmChange(display(clarificationPrompts[kind]),text,"Yes","clarify")))
      return false;
  }
  return true;
}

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
    try { await choose(select.value); select.value = languagePreference(); select.setCustomValidity(""); }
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
