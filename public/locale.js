// UI language is independent of the jurisdiction the maker confirms.
export const languages = Object.freeze({
  en:"English", fr:"Français", es:"Español", de:"Deutsch", it:"Italiano", nl:"Nederlands",
  da:"Dansk", sv:"Svenska", nb:"Norsk bokmål", fi:"Suomi", is:"Íslenska", pt:"Português",
  et:"Eesti", cs:"Čeština", pl:"Polski", hr:"Hrvatski", sk:"Slovenčina", mt:"Malti", "zh-Hans":"简体中文"
});
export const preferenceKey = "wff-language";
// These two strings are available when the requested catalog cannot be loaded.
export const startupLanguageRecovery = Object.freeze({
  en: ["This language could not be loaded. Please try again.", "Try again"],
  fr: ["Impossible de charger cette langue. Veuillez réessayer.", "Réessayer"],
  es: ["No se pudo cargar este idioma. Vuelva a intentarlo.", "Reintentar"],
  de: ["Diese Sprache konnte nicht geladen werden. Bitte versuchen Sie es erneut.", "Erneut versuchen"],
  it: ["Questa lingua non è stata caricata. Riprova.", "Riprova"],
  nl: ["Deze taal kon niet worden geladen. Probeer het opnieuw.", "Opnieuw proberen"],
  da: ["Dette sprog kunne ikke indlæses. Prøv venligst igen.", "Prøv igen"],
  sv: ["Detta språk kunde inte laddas. Försök igen.", "Försök igen"],
  nb: ["Dette språket kunne ikke lastes inn. Vennligst prøv igjen.", "Prøv igjen"],
  fi: ["Tätä kieltä ei voitu ladata. Yritä uudelleen.", "Yritä uudelleen"],
  is: ["Ekki tókst að hlaða þessu tungumáli. Vinsamlegast reyndu aftur.", "Reyna aftur"],
  pt: ["Não foi possível carregar este idioma. Por favor, tente novamente.", "Tentar novamente"],
  et: ["Seda keelt ei õnnestunud laadida. Palun proovi uuesti.", "Proovi uuesti"],
  cs: ["Tento jazyk nelze načíst. Zkuste to prosím znovu.", "Zkusit znovu"],
  pl: ["Nie udało się załadować tego języka. Spróbuj ponownie.", "Spróbuj ponownie"],
  hr: ["Ovaj jezik nije se mogao učitati. Molimo pokušajte ponovno.", "Pokušaj ponovno"],
  sk: ["Tento jazyk sa nedal načítať. Skúste to znova, prosím.", "Skúsiť znova"],
  mt: ["Ma setgħetx titgħabba din il-lingwa. Jekk jogħġbok erġa’ pprova.", "Erġa’ pprova"],
  "zh-Hans": ["无法加载此语言。请重试。", "重试"],
});
export function detectLanguage(preferences = []) {
  for (const input of preferences) {
    try {
      const loc = new Intl.Locale(input);
      if (loc.language === "zh") { if (loc.maximize().script === "Hans") return "zh-Hans"; continue; }
      if (loc.script && loc.script !== "Latn") continue;
      if (loc.language === "no") return "nb";
      if (Object.hasOwn(languages, loc.language)) return loc.language;
    } catch { /* Try the next browser preference. */ }
  }
  return "en";
}
// Interactive changes can require a restart. Initial page loads and internal
// document rendering have their own locale and never request a restart.
let languageGuard;
export function guardLanguageChanges(check) {
  languageGuard = check;
  return () => { if (languageGuard === check) languageGuard = undefined; };
}
const catalogCache = new Map();
const catalogControls = ["Language", "Loading…", "Try again", startupLanguageRecovery.en[0]];
// Later releases can add messages while an existing tab still uses this bundle.
const minimumCatalogEntries = 2818;
let catalog = {}, locale = "en", choice = "", revision = 0, generating = 0;
let kitLocale = null, kitTail = Promise.resolve();
function catalogFor(language) {
  if (language === "en") return {};
  if (!catalogCache.has(language)) {
    catalogCache.set(language,fetch("/locales/" + language + ".json",{credentials:"same-origin",cache:"no-cache"})
      .then(async response => {
        const copy = response.ok ? await response.json() : null;
        const [failure, retry] = startupLanguageRecovery[language];
        if (!copy || typeof copy !== "object" || Array.isArray(copy) ||
            Object.keys(copy).length < minimumCatalogEntries ||
            catalogControls.some(key => !Object.hasOwn(copy,key)) ||
            copy[startupLanguageRecovery.en[0]] !== failure || copy["Try again"] !== retry ||
            Object.values(copy).some(value => typeof value !== "string" || !value.trim())) {
          throw Error(startupLanguageRecovery.en[0]);
        }
        return copy;
      })
      .catch(() => {
        catalogCache.delete(language);
        throw Error(startupLanguageRecovery.en[0]);
      }));
  }
  return catalogCache.get(language);
}
export function duringKit(action, language = "") {
  // Serialize PDF builds that share formatting and catalog state. The page keeps
  // its selected language when an account document uses its saved edition.
  const next = kitTail.then(async () => {
    generating++;
    try {
      const selected = language && Object.hasOwn(languages,language) ? language : locale;
      const messages = selected === locale ? catalog : await catalogFor(selected);
      kitLocale = { language:selected, catalog:messages, wording:new Map(formatting) };
      return await action();
    } finally {
      kitLocale = null;
      generating--;
    }
  });
  kitTail = next.then(()=>{},()=>{});
  return next;
}
export function usingPageLanguage(action) {
  const previous = kitLocale;
  kitLocale = null;
  try { return action(); } finally { kitLocale = previous; }
}
export const pageLanguage = () => locale;
export const currentLanguage = () => kitLocale?.language || locale;
const currentCatalog = () => kitLocale?.catalog || catalog;
export const languagePreference = () => choice;
export function savedLanguage() {
  try {
    const value = localStorage.getItem(preferenceKey);
    return Object.hasOwn(languages,value) ? value : "";
  } catch { return ""; }
}
/**
 * @param {string} preference
 * @param {{remember?: boolean, announce?: boolean, signal?: AbortSignal, ready?: Promise<unknown>}} [options]
 */
export async function setLanguage(preference, {remember = true, announce = true, signal, ready} = {}) {
  if (signal?.aborted) return;
  if(generating)throw Error("Wait for the download to finish.");
  const explicit = Object.hasOwn(languages,preference) ? preference : "";
  const requested = explicit || detectLanguage(globalThis.navigator?.languages || [globalThis.navigator?.language]);
  const version = ++revision;
  const next = await catalogFor(requested);
  if (ready) await ready;
  if (revision !== version || signal?.aborted) return;
  if (generating)throw Error("Wait for the download to finish.");
  if (remember && requested !== locale && languageGuard) {
    const check = languageGuard;
    const apply = await check(requested, signal);
    if (!apply || revision !== version || signal?.aborted || check !== languageGuard) return;
    if (generating) throw Error("Wait for the download to finish.");
    // A saved will opens the requested language in a different interview.
    if (apply() === false) return;
  }
  locale = requested; catalog = next; choice = explicit;
  if (remember) try {
    if (explicit) localStorage.setItem(preferenceKey,explicit);
    else localStorage.removeItem(preferenceKey);
  } catch { /* A private tab can still change language. */ }
  if (announce && typeof document !== "undefined") {
    document.documentElement.lang = requested;
    document.dispatchEvent(new CustomEvent("wff:language",{detail:requested}));
  }
}
const tidy = text => text.replace(/\s+/gu," ").trim();
const formatting = new Map();
const currentWording = () => kitLocale?.wording || formatting;
const marker = Symbol("localize authored substitution");
export const wording = value => ({[marker]:true, value});
// The English spelling is part of saved cash confirmations. Localize only their displayed amount.
export const wholeNumber = number => ({[marker]:true, value:number.toLocaleString("en"), number});
const fill = (pattern, pick, source = pattern) => pattern.replace(/\{(\d+)\}([.。])?/g, (_, index, period = "") => {
  const text = String(pick(Number(index)));
  // This saved key inserts a menu title, sometimes prefixed by the gift number.
  // Keep the title’s question mark and any surrounding localized quotation marks.
  const menuQuestion = source === "Reconsider the previously recorded choices at {0}." && /[?？]$/u.test(text);
  return period && (text.endsWith(period) || menuQuestion) ? text : text + period;
});
export function sentence(pattern,...values) {
  // Keep canonical choices and identifiers intact. Only the view resolves these messages.
  const key = fill(pattern,i=> values[i]?.[marker] ? values[i].value : values[i]);
  if (values.length && !values.some(v=>v?.[marker] && v.value===key)) currentWording().set(key,{pattern,values});
  return key;
}
export function sourcePattern(value) { return currentWording().get(value)?.pattern ?? value; }
export function captureWording(value, depth=0) {
  const record = currentWording().get(value);
  if (!record || depth>=16) return null;
  return [record.pattern,record.values.map(part => {
    if (!part?.[marker]) return String(part);
    return [part.value,part.number ?? captureWording(part.value,depth+1)];
  })];
}
export function restoreWording([pattern,values]) {
  return sentence(pattern,...values.map(part => {
    if (typeof part === "string") return part;
    const [source,format] = part;
    return typeof format === "number" ? wholeNumber(format) : wording(format ? restoreWording(format) : source);
  }));
}
export function clearWording() { formatting.clear(); }
export function translatedList(words, separator) {
  return words.reduce((all,word,i) => i ? sentence("{0}"+separator+"{1}",wording(all),wording(word)) : word, "");
}
// Earlier planning records retain the authored keys that were current when saved.
const earlierCopy = new Map([
  [
    "Before filling in the Ohio executor line, check the person’s eligibility. An individual living outside Ohio may qualify if related to you by blood or marriage, or if the state where the person lives makes the reciprocal appointment permitted by Ohio Revised Code section 2109.21(B).",
    "Before filling in the Ohio executor line, check the person’s eligibility. An individual living outside Ohio may qualify if related to you by blood or marriage, or if the state where the person lives allows the reciprocal appointment described in Ohio Revised Code section 2109.21(B).",
  ],
  [
    "Think about a current or former partner, someone you raised as a child, or someone you now help or used to help with money, housing or care, including someone who lived with you.",
    "Think about a current or former partner, someone you raised as a child, or someone you now help or used to help with money, housing or care. Think also about people who lived with you.",
  ],
  [
    "Ask an adviser in each place to check who owns the property and how it passes. Bring the deed, account designations or business agreement, as applicable.",
    "Ask an adviser in each place to check who owns the property and how it passes. Bring the deed, account beneficiary designations or business agreement, as applicable.",
  ],
  [
    "Check your first choice and any backup for the person who will administer your estate under Maryland Estates and Trusts section 5-105. U.S. citizens and people with U.S. permanent resident status meet the citizenship or immigration condition. Anyone else must be domiciled in the United States (have their permanent home there) and must be your spouse, ancestor, descendant or sibling. A nominee who is not a Maryland resident must file an irrevocable designation with the register naming a Maryland resident to receive legal papers. Age, capacity, serious criminal convictions and some court offices can also affect appointment.",
    "Check your first choice and any backup for the person who will administer your estate under Maryland Estates and Trusts section 5-105. U.S. citizens and people with U.S. permanent resident status meet the citizenship or immigration condition. Anyone else must be domiciled in the United States (have their permanent home there) and must be your spouse, ancestor, descendant or sibling. A nominee who is not a Maryland resident must file an irrevocable designation with the Register of Wills naming a Maryland resident to accept formal service of legal papers on the nominee’s behalf. Age, capacity, serious criminal convictions and some court offices can also affect appointment.",
  ],
  [
    "Should each person have to live 30 days after you to inherit?",
    "Should each individual have to outlive you by at least 30 days to receive a gift under this will?",
  ],
  [
    "This will asks that each person receiving a gift live at least 30 days after you.",
    "This will requires each individual receiving a gift to outlive you by at least 30 days. This condition does not apply to organizations.",
  ],
  [
    "Oklahoma guardianship or conservatorship",
    "Oklahoma rules on guardianship or conservatorship",
  ],
  ["Your partner’s gift", "What you leave to your partner"],
  [
    "If someone is helping you read the screen, that is different from someone choosing your answers. This form needs to be your own decision.",
    "Someone can help you read the text on the screen. You must choose your own answers and make your own decisions about your will.",
  ],
  [
    "Adults manage a child’s share until 18. If the child dies after you but before 18, their remaining share goes to their own estate.",
    "Adults manage a minor beneficiary’s share until the beneficiary turns 18. If the beneficiary dies after you and before turning 18, their remaining share goes to their own estate.",
  ],
]);
export const currentCopy = key => earlierCopy.get(key) ?? key;
export function hasCopy(key) { return Object.hasOwn(currentCatalog(), currentCopy(key)); }
const kitFiles = {
  "00-Start-here.pdf":"Start here", "01-Last-will-and-testament.pdf":"Last will and testament",
  "01-Will-for-formal-completion.pdf":"Will requiring formal completion", "01-Maine-statutory-will.pdf":"Maine statutory family will",
  "01-California-statutory-will.pdf":"California statutory will",
  "01-Official-will-form.pdf":"Official will form", "01-Simple-will-form.pdf":"Blank will form",
  "01-Will-text-to-handwrite.pdf":"Text to copy entirely by hand", "01-Will-text-to-copy.pdf":"Will text to copy",
  "01-My-planning-notes.pdf":"My planning notes",
  "01-Notes-for-my-appointment.pdf":"Notes for my appointment", "02-Local-next-steps.pdf":"Your next steps",
  "02-Signing-and-next-steps.pdf":"Signing and next steps", "03-My-answers.pdf":"Your interview answers",
  "04-Personal-wishes.pdf":"Personal wishes", "05-Business-next-steps.pdf":"Your business and your personal will",
  "WillForFree-my-answers.pdf":"Your answers so far",
  "Sponsor-offer.pdf":"An offer from our sponsor"
};
const filenamePart = text => text.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu,"-").replace(/^-+|-+$/g,"");
function localizedKitFileName(name, language, copy) {
  if(language==="en" || !Object.hasOwn(kitFiles,name))return name;
  const title=copy[kitFiles[name]];
  if(!title)return name;
  const safe=filenamePart(title);
  return (name.match(/^(?:\d+|WillForFree)-/)?.[0] || "")+safe+".pdf";
}
export function kitFileName(name) {
  return localizedKitFileName(name,currentLanguage(),currentCatalog());
}
export async function kitFileNamesFor(language) {
  const copy = await catalogFor(language);
  return name => localizedKitFileName(name,language,copy);
}
export function kitArchiveName(place, notesOnly) {
  const language=currentLanguage();
  const location=place.region ? `${place.country}-${place.region}` : place.country;
  const type=notesOnly ? "notes" : "kit";
  const suffix=language === "en" ? type : `${filenamePart(display(notesOnly ? "Planning notes" : "Will kit"))}-${language}`;
  return `WillForFree-${location}-${suffix}.zip`;
}
const fileReferences = (text, filename) => text.replace(/(?:\d{2}-[A-Za-z-]+|Sponsor-offer)\.pdf/g,
  name => Object.hasOwn(kitFiles,name) ? filename(name) : name);
export function display(value, depth=0) {
  return displayWithKitFileNames(value,kitFileName,depth);
}
export function displayWithKitFileNames(value, filename, depth=0) {
  const locale = currentLanguage(), catalog = currentCatalog(), patterns = currentWording();
  if (typeof value !== "string" || !value || depth>16) return value;
  value = currentCopy(value);
  if (locale === "en") return filename === kitFileName ? value : fileReferences(value,filename);
  const record = patterns.get(value);
  if (record) {
    const pattern = catalog[tidy(record.pattern)];
    const replace = i => {
      const part = record.values[i];
      if (!part?.[marker]) return part;
      return typeof part.number === "number" ? part.number.toLocaleString(locale) : displayWithKitFileNames(part.value,filename,depth+1);
    };
    return fill(fileReferences(pattern ? edgeSpaces(record.pattern,pattern) : record.pattern,filename),replace,record.pattern);
  }
  if(Object.hasOwn(kitFiles,value))return filename(value);
  const trimmed=tidy(value);
  if(!Object.hasOwn(catalog,trimmed) && value.trim()!==value && patterns.has(value.trim()))return edgeSpaces(value,displayWithKitFileNames(value.trim(),filename,depth+1));
  const translated = catalog[trimmed];
  return typeof translated === "string" ? edgeSpaces(value,fileReferences(translated,filename)) : fileReferences(value,filename);
}
function edgeSpaces(source, content) {
  return (source.match(/^\s+/u)?.[0] || "") + content + (source.match(/\s+$/u)?.[0] || "");
}
export function editionNotice(place, locale = place?.documentLanguage || currentLanguage()) {
  if (locale === "en" || !place) return "";
  if (place.route === "fixed" || place.route === "statutory")
    return "The blank will is in English. The signing guide is in your chosen language. Use the form only if you understand the entire will.";
  if (place.route !== "official") return "";
  if (place.key === "US-CA") return "The will is in English. Use it only if you understand it in full. Your guide and answers are in your chosen language.";
  return place.key === "US-TX" && locale === "es" ? "The official Texas form is bilingual in English and Spanish."
    : "The official form is in English. Your signing instructions and interview answers are in your chosen language. Only use the form if you can read and understand all of it.";
}
export function sourceChoice(input,options) {
  if (locale==="en") return null;
  const normalize = v=>String(v).normalize("NFKC").trim().toLocaleLowerCase(locale).replace(/[.!?。！？]+$/u,"");
  const matches = options.filter(option=>normalize(display(option.label))===normalize(input));
  return matches.length && matches.every(o=>o.value===matches[0].value) ? matches[0] : null;
}

export function parseWholeAmount(input) {
  // Fold fullwidth input only. Normalizing the entire string turns a
  // superscript footnote, subscript or circled digit into extra money.
  const digits = input.trim()
    .replace(/[０-９，．]/gu, char => char.normalize("NFKC"))
    .replace(/\p{Zs}/gu, " ");
  if(/^[1-9]\d{0,5}$/.test(digits))return digits;
  const separator = digits.includes(" ") ? " " : new Intl.NumberFormat(locale, {useGrouping: true})
    .formatToParts(12345).find(part => part.type === "group")?.value.normalize("NFKC");
  if (!separator) return null;
  const parts = digits.split(separator);
  return parts.length===2 && /^[1-9]\d{0,2}$/.test(parts[0]) && /^\d{3}$/.test(parts[1]) ? parts.join("") : null;
}
