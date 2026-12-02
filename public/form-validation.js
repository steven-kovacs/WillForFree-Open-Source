import { currentLanguage, display, sentence, wholeNumber } from "./locale.js";

const messages = new WeakMap();

function clearMessage(field) {
  if (messages.has(field) && field.validationMessage === messages.get(field)) field.setCustomValidity("");
  messages.delete(field);
}

function validityCopy(field) {
  const issue = field.validity;
  if (issue.valueMissing) {
    if (field.type === "email") return "Enter your email address.";
    if (field.type === "checkbox") return "Select the checkbox to continue.";
    if (field instanceof HTMLSelectElement || field.type === "radio") return "Choose an option.";
    return "Complete this field.";
  }
  if (issue.typeMismatch && field.type === "email") return "Enter a valid email address.";
  if (issue.typeMismatch && field.type === "url") return "Enter a full web address.";
  if (issue.patternMismatch && field.dataset.patternMessage) return field.dataset.patternMessage;
  if (issue.patternMismatch && field.autocomplete === "one-time-code") return "Enter the six-digit code.";
  if (issue.tooShort) return sentence("Enter at least {0} characters.", wholeNumber(field.minLength));
  if (issue.tooLong) return sentence("Enter no more than {0} characters.", wholeNumber(field.maxLength));
  if (issue.rangeUnderflow && field.type === "date") {
    const minimum = new Date(field.min);
    const date = new Intl.DateTimeFormat(currentLanguage(), { dateStyle: "medium", timeZone: "UTC" }).format(minimum);
    return sentence("Choose {0} or a later date.", date);
  }
}

function localizeMessage(field) {
  clearMessage(field);
  if (field.validity.customError) return;
  const copy = validityCopy(field);
  if (!copy) return;
  const text = display(copy);
  field.setCustomValidity(text);
  messages.set(field, text);
}

if (typeof document !== "undefined") {
  document.addEventListener("invalid", ({target}) => {
    if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement) localizeMessage(target);
  }, true);
  for (const event of ["input", "change"]) document.addEventListener(event, ({target}) => clearMessage(target), true);
  document.addEventListener("reset", ({target}) => {
    if (target instanceof HTMLFormElement) for (const field of target.elements) clearMessage(field);
  }, true);
  document.addEventListener("wff:language", () => {
    for (const field of document.querySelectorAll(":invalid")) {
      if (messages.has(field)) localizeMessage(field);
    }
  });
}
