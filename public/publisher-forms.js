import {currentLanguage} from "./locale.js";
const texasForms = [
  "tx-married-children", "tx-married-no-children",
  "tx-single-children", "tx-single-no-children",
];
const editions = new Map();
export const unavailableKitFile = "A file needed to create your documents could not be loaded. Please try again.";
const maineDigest = "f136d8cb5492dfbeb50e359300bd36b026bf6a1f4bf038e99c44dc0520f7e525";
export const maineFormPath = "/forms/me-statutory.pdf?edition=" + maineDigest;
let maineForm;
let mainePreview;

// An older installation can have a different, valid PDF at this path with no spouse-amount line.
export function loadMaineForm(signal) {
  if (!maineForm) {
    maineForm = (async () => {
      const response = await fetch(maineFormPath, {credentials:"same-origin",signal});
      if (!response.ok) throw Error("The publisher’s form is unavailable here.");
      const data = await response.arrayBuffer();
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
      const hex = Array.from(digest, byte => byte.toString(16).padStart(2,"0")).join("");
      if (hex !== maineDigest) throw Error("The publisher’s form is unavailable here.");
      return data;
    })().catch(error => {
      maineForm = undefined;
      throw error;
    });
  }
  return maineForm;
}

export async function mainePreviewUrl() {
  const bytes = await loadMaineForm();
  // Reuse one public blank PDF for this page's lifetime, including when the maker edits answers.
  mainePreview ??= URL.createObjectURL(new Blob([bytes], {type:"application/pdf"}));
  return mainePreview;
}

const texasEdition = () => currentLanguage() === "es" ? "-es" : "";

export function invalidateTexasForms(request) {
  const suffix = texasEdition();
  if (editions.get(suffix) === request) editions.set(suffix, null);
}

// Request the same set for everyone. Only the browser chooses a form from it.
export function loadTexasForms(signal) {
  const suffix = texasEdition();
  const cached = editions.get(suffix);
  if (cached) return cached;
  const cache = cached === null ? "reload" : "default";
  const bundle = Promise.all(texasForms.map(async name => {
    const response = await fetch("/forms/" + name + suffix + ".pdf", { credentials: "same-origin", cache, signal });
    if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf"))
      throw Error(unavailableKitFile);
    return [name, await response.arrayBuffer()];
  })).then(entries => new Map(entries)).catch(cause => {
    editions.set(suffix, null);
    throw Error(unavailableKitFile, { cause });
  });
  editions.set(suffix, bundle);
  return bundle;
}

export async function hasPublisherForm(p) {
  try {
    if (p.route === "official" && p.key === "US-TX") {
      await loadTexasForms();
      return true;
    }
    if (p.route === "statutory" && p.key === "US-ME") {
      await loadMaineForm();
      return true;
    }
    if (p.route !== "official") return true;
    const response = await fetch("/forms/ca-statutory.pdf", {method:"HEAD", credentials:"same-origin"});
    return response.ok && response.headers.get("content-type")?.includes("application/pdf");
  } catch { return false; }
}
