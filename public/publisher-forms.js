import {currentLanguage} from "./locale.js";
const texasForms = [
  "tx-married-children", "tx-married-no-children",
  "tx-single-children", "tx-single-no-children",
];
const editions = new Map();
export const unavailableKitFile = "A file needed to create your documents could not be loaded. Please try again.";
// A cached, corrupted or wrong-jurisdiction template must never be issued.
// Match each file independently, including the four bilingual Texas editions.
const templateDigests = Object.freeze({
  "basic/AZ.pdf": "2ac073eb96630f323b8b59d705229ac3c4ece8d09fa6fdffb4eb275db33c36d8",
  "basic/CO.pdf": "6513cd492185bac16b3f47ca10693e570250703d1ef4dd0ed07f5a78382e52d2",
  "basic/FL.pdf": "724d166aa6e7c1660f75d24bb16ec7e266f6f25868f00690f64eeacf92ca9c33",
  "basic/KY.pdf": "d6fd191d6e20a4470fe690169437ee6cb4caf4ebfa679cff7d33c569155fac75",
  "basic/MN.pdf": "3a6964477304dfea9f26b828abb692c27d24b4abb9bb39fd1ca27e02e810bf71",
  "basic/NC.pdf": "34e42213efd6f28deccc35eb4faafbd618c713cd3bc8e2ddf55fe696c6e13f49",
  "basic/OH.pdf": "c65f301854d490fc00b910542a61f3b47ed24a4f0f1f17c4c35ea920b20ac8ae",
  "ca-statutory.pdf": "4d9b3f3c6f7cca24d59dec16c9043a4a09d19b1ed4ad8cde3a216f6233ddb08a",
  "me-statutory.pdf": "f136d8cb5492dfbeb50e359300bd36b026bf6a1f4bf038e99c44dc0520f7e525",
  "tx-married-children-es.pdf": "d922e886be76f736b73e065d7fb5e43080f1f4895dfc1e09c210fa2b07c6aed8",
  "tx-married-children.pdf": "fa6aaf4c2c55398201156a404a073ab0ac1b28edebc5ac586348d02af5ad0b0f",
  "tx-married-no-children-es.pdf": "ab2c51cfafadec4e583df3d7b9322ed7d8c3156f0279c721bbddd9cc569a0073",
  "tx-married-no-children.pdf": "1dbefddc607cbff908922041c7c22ea9fc25ed77c92f9ff4a98d925e58c68116",
  "tx-single-children-es.pdf": "c05dc5ded1f80bdb317dcd438756f6163f1f109215faca86b509861effd6e16e",
  "tx-single-children.pdf": "8f7cf212b5d75eb4292b45c1b2dba255c9cf941e50f71f406da0abdbfd9cd7e9",
  "tx-single-no-children-es.pdf": "996b90569e1f77ea4e400361846895ceab39af14fc1e51d8382076b074976e21",
  "tx-single-no-children.pdf": "4c17ccd5f66f4ba9bc14b2e7c855fcc74ba45f03604c5c2b0a08e94190f53bc7"
});
export async function verifyFormTemplate(file, data) {
  if (!Object.hasOwn(templateDigests, file)) throw Error(unavailableKitFile);
  const sum = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  const hex = Array.from(sum, byte => byte.toString(16).padStart(2,"0")).join("");
  if (hex !== templateDigests[file]) throw Error(unavailableKitFile);
}

const maineDigest = templateDigests["me-statutory.pdf"];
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
      await verifyFormTemplate("me-statutory.pdf",data);
      return data;
    })().catch(cause => {
      maineForm = undefined;
      throw Error("The publisher’s form is unavailable here.", {cause});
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
