import { ownsBusiness } from "./business.js";
import { describesWorkEquipment } from "./local-wording.js";
import { currentLanguage, sentence, translatedList, wholeNumber, wording } from "./locale.js";
import {organizationEntries, planningReview, skipped} from "./planning.js";
import {survivalHelp} from "./survival.js";
// Supported gifts use the jurisdiction’s currency and distinguish an heir’s duty from an outright disposition.
// Free text about care or family wishes is always a separate file, never a will clause.
export const doneGifts = "I’m done";
export const moreGiftsTitle = "Anything else?";
export const differentTerms = "I need different terms";
export const keepForAdvice = "Keep it for local advice";
export const adviceForPatterns = {
  recordedGift: "Replace or reconsider gift {0}: {1} to {2}.",
  incompleteGift: "Reconsider gift {0}.",
  earlierChoices: "Reconsider the previously recorded choices at {0}.",
};
export const giftRequestPatterns = {
  keepsake: "Keepsake: {0}",
  cash: "Cash gift: {0} {1}",
  charity: "{0}. Intended charity: {1}",
  adult: "{0}. Intended adult: {1}",
  recipient: "{0}. Intended recipient: {1}",
};
export const cancelAdvice = "Keep my recorded choices";
export const correctCash = "Change this gift";
export const confirmCash = (currency,total) => sentence("Yes, {0} {1} in total", currency, wholeNumber(total));
export const combinedGiftHint = "Confirm only if these entries are for the same recipient and the name shown here is the name to use for their combined cash gift.";
export const giftEntryLimit = "You have reached the interview limit for gift entries on this form.";
export const noExtra = "Nothing else";
export const personal = "Add personal notes";
export const personalNotesChoice = "Leave a message";
export const bespoke = "I need another gift or different terms";
export const item = "Give a particular keepsake";
export const cash = "Give a fixed sum of money";
export const finishNotes = "Continue to review";
export const finishForm = "Finish other permitted gifts in the court PDF";
export const adviceOption = "Something for local advice";
export const adviceChoice = "Something different";
export const separateGiftAdvice = () => sentence("This template does not make separate gifts. If you want to leave a separate gift, choose “{0}” to write it down for local advice.", wording(adviceChoice));
const ordinary = "These are practical wishes only";
export function supportsGifts(p) {
  return !["fixed","planning","professional","deposit"].includes(p.route) && !["CA-QC","US-LA","GB-SCT","SK"].includes(p.key);
}
const topics = {
  "Pet care": "Who has agreed to look after your pet, who is the backup, and what should they know on day one? This note does not transfer the pet or set aside money.",
  "Funeral or memorial": "What would you like people to know about a funeral, memorial or existing arrangement? Tell someone now, so they can find it in time.",
  "Digital belongings": "Which photos, files or services should someone know about, and where can they find your separate inventory? Use each service’s legacy settings. Leave out logins, PINs, passwords and recovery phrases.",
  "A message or another wish": "What else would you like people to know? This is a personal message. Choose a gift or local advice if you want to change who inherits.",
};
const choice = (id, label, prompt, values) => ({ id, label, prompt, values });
const field = (id, label, prompt, kind) => ({ id, label, prompt, kind, values: [] });
export const giftCurrency = p => ({US:"USD",CA:"CAD",GB:"GBP",IE:"EUR",NL:"EUR",MT:"EUR",PT:"EUR",SK:"EUR",AT:"EUR",BE:"EUR",DE:"EUR",EE:"EUR",FI:"EUR",HR:"EUR",LU:"EUR",CH:"CHF",CZ:"CZK",DK:"DKK",IS:"ISK",NO:"NOK",PL:"PLN",SE:"SEK",AU:"AUD",NZ:"NZD",SG:"SGD"})[p.country];
const isGift = value => value === item || value === cash;
export const giftLimit = p => p.key === "US-CA" ? 5 : p.key === "US-TX" ? 8 : Infinity;
// Keep the original first-gift keys. For later gifts, the previous “anything else?” is the type choice.
export const giftKey = (stem, n) => n === 1 ? stem : stem + n;
// A notes or court-form choice can occur between gifts. Its own return menu keeps earlier notes
// and gifts intact when the maker adds another gift on the review screen.
function* itinerary(a) {
  let slot="extra", n=1, notes=false, court=false;
  for (;;) {
    const value=a[slot];
    const stop={slot,n,value,notes,court};
    if (value===personal && !notes) {
      yield {...stop,kind:"notes"}; notes=true; slot="afterPersonal";
    } else if (value===finishForm && !court) {
      yield {...stop,kind:"court"}; court=true; notes ||= a.formNotes===personal; slot="afterCourt";
    } else if (isGift(value)) {
      yield {...stop,kind:"gift"}; slot=giftKey("extraAfter",n++);
    } else { yield {...stop,kind:"end"}; return; }
  }
}
// The terms can be answered before an item has a description or recipient.
// Follow the same menu sequence as the interview, including notes and court forms.
export function itemConfirmationIds(answers) {
  const ids = new Set();
  for (const step of itinerary(answers)) {
    if (step.kind === "gift" && step.value === item) ids.add(giftKey("extraFit",step.n));
  }
  return ids;
}
const giftAt = (a,step) => ({ n:step.n, type:step.value, start:step.slot,
  description:a[giftKey("extraItem",step.n)], amount:a[giftKey("extraAmount",step.n)],
  recipient:a[giftKey("extraRecipient",step.n)], who:a[giftKey("extraWho",step.n)],
  confirmedTotal:a[giftKey("extraTotal",step.n)] });
export function ordinaryGifts(a) {
  const gifts=[];
  for (const step of itinerary(a)) if (step.kind==="gift") {
    const g=giftAt(a,step);
    if (g.recipient && g.recipient!==skipped && ![undefined,skipped].includes(g.type===item ? g.description : g.amount)) gifts.push(g);
  }
  return gifts;
}
export function giftList(a) {
  const first=ordinaryGifts(a);
  return [...first,...organizationEntries(a).filter(g=>g.recipient && g.recipient!==skipped && ![undefined,skipped].includes(g.amount || g.description)).map(g=>({...g,n:first.length+g.n,organization:true,type:g.kind==="item"?item:cash,confirmedTotal:a["orgTotal"+g.n]}))];
}
const cashRecipientKey = (gift, identity = giftIdentity) => (gift.organization || gift.who === "A charity" ? "charity|" : "person|") + identity(gift.recipient);

// A total approves the exact entries that precede it, including the spelling
// to print. California can combine charity payments from both gift menus.
export function cashApprovals(answers) {
  const groups = new Map(), approvals = new Map();
  function add(gift, id) {
    const key = cashRecipientKey(gift);
    if (!groups.has(key)) groups.set(key, []);
    const payments = groups.get(key);
    payments.push([id, gift.recipient, gift.amount]);
    if (payments.length > 1 && answers[id])
      approvals.set(id, JSON.stringify([key, payments]));
  }
  for (const gift of ordinaryGifts(answers))
    if (gift.type === cash) add(gift, giftKey("extraTotal", gift.n));
  for (const gift of organizationEntries(answers))
    if (gift.kind === "cash" && gift.amount && gift.recipient && gift.recipient !== skipped)
      add({...gift, organization:true}, "orgTotal" + gift.n);
  return approvals;
}

// The receipt keeps the individual entries. A will uses the total and name the visitor confirmed.
export function instrumentGifts(p, answers) {
  const result = [];
  const cashByRecipient = new Map();
  const currency = giftCurrency(p);
  for (const gift of giftList(answers)) {
    const row = {...gift, n: result.length + 1};
    if (gift.type === cash) {
      const key = cashRecipientKey(gift);
      const previous = cashByRecipient.get(key);
      if (previous) {
        const total = Number(previous.amount) + Number(gift.amount);
        if (gift.confirmedTotal === confirmCash(currency,total)) {
          previous.amount = String(total);
          previous.recipient = gift.recipient;
          continue;
        }
      }
      cashByRecipient.set(key,row);
    }
    result.push(row);
  }
  return result;
}
export function courtDeferred(a) {
  for (const step of itinerary(a)) if (step.kind==="court") return true;
  return false;
}
export function needsAdvice(a) {
  if (a.adviceOverride===keepForAdvice || a.noteCheck===bespoke) return true;
  for (const step of itinerary(a)) {
    if ([adviceOption,bespoke,differentTerms].includes(step.value)) return true;
    if (step.kind==="gift" && [bespoke,differentTerms].includes(a[giftKey("extraFit",step.n)])) return true;
  }
  return false;
}
// Keep the original separators in free-text notes. A left quotation mark
// can occur in those notes, but is not accepted in printed recipient names.
export const earlierGiftIdentity = v => (v || "").normalize("NFKC").toLocaleLowerCase("en").replace(/[’']/gu,"").replace(/[^\p{L}\p{M}\p{N}]+/gu," ").trim();
export const giftIdentity = v => earlierGiftIdentity((v || "").replaceAll("ʼ",""));
// Compare descriptions in their original language even when the interview
// has since changed language. These words do not distinguish two objects.
// Leave the visitor's actual description, markings and numbers intact.
const itemPrefix = /^(?:(?:my|the|a|an|mon|ma|mes|mi|mis|mein(?:e[rsnm]?)?|il mio|la mia|i miei|le mie|mio|mia|miei|mie|mijn|min|mit|mitt|mine|mina|minun|minu|minn|mín|o meu|a minha|os meus|as minhas|meu|minha|meus|minhas|můj|má|mé|moje|moji|môj|mój|moj|moja|moją|moju|mojí|moich) )+/u;
const itemSuffix = / (?:min|mitt|mit|minn|mín|mine|tiegħi)$/u;
// Previously distinct keepsakes can now match. Keep both editable until
// the owner distinguishes them. New entries and preparation use the full check.
export function itemIdentity(v, draft = false) {
  const key = draft ? earlierGiftIdentity(v) : giftIdentity(v);
  return key.replace(/^我的\s*/u,"").replace(itemPrefix,"").replace(itemSuffix,"") || key;
}
// Identify only the kind of gift in ordinary conversation. Never infer a binding amount, recipient or description.
// An outright item gift cannot contradict its own ownership confirmation.
export function itemOwnershipIssue(text) {
  // Do not treat an explicit no-loan or fully repaid description as current
  // borrowing. Keep checking the rest for any conflicting ownership terms.
  const description = text.replace(/(?<!\bnot )\b(?:without a loan|with (?:no loan|a (?:fully repaid|paid[ -]off) loan|(?:the |my )?loan (?:fully repaid|paid (?:off|in full))))[.!]?$/iu, "");
  return purchaseInProgress(description) || /(?<![\p{L}\p{M}\p{N}_])(?:leased|lease|leasing|financed|financing|rented|rental|borrowed|on loan|lien|mortgaged|encumbered|loan|owing|owe|co[ -]?own(?:ed|s)?|joint(?:ly)?[ -]owned|shared ownership|not (?:mine|solely mine)|(?:does|do) not belong to (?:me|us)|on behalf of|for the account of|(?:has|have) lent (?:it )?to me|(?:lent|loaned) to (?:me|us)|(?:lent|loaned|lends|loans) (?:me|us)|(?:i|we) (?:have|need) to return (?:it )?to|(?:do not|don['’]t|only partly|partially) own|own (?:together|jointly|with)|(?:i|we) (?:(?:am|are) )?(?:still )?paying (?:off|for)|(?:on|in) instal{1,2}ments|(?:i|we) (?:(?:currently|still) )?(?:rent|lease|owe on)|not (?:yet |fully )?paid off|belongs to (?:my|our|another|someone)|owned by (?:my|our|someone))(?![\p{L}\p{M}\p{N}_])/iu.test(description);
}
export function giftIntents(v) {
  const types=[];
  if (/\b(?:car|truck|van|vehicle|motorbike|motorcycle|bike|bicycle|piano|camera|furniture|books?|artwork|sculpture|collectibles?|keepsake|heirloom|ring|necklace|watch|guitar|violin|brooch|bracelet|painting|earrings?|jewell?ery|clock)\b/i.test(v)) types.push(item);
  if (/\b(?:cash|money|dollars?|pounds?|euros?|cad|usd|gbp|eur)\b|[$£€]\s*\d/i.test(v)) types.push(cash);
  return types;
}
export const giftText = (p,g) => g.type === item ? g.description : giftCurrency(p)+" "+Number(g.amount).toLocaleString(currentLanguage());
// A keepsake title is the visitor's text, even if it is also a place or a menu label.
// Store the numeric amount so that a later edition formats it in its own language.
export const giftValue = (p,g) => g.type === item ? g.description :
  wording(sentence("{0} {1}",giftCurrency(p),wholeNumber(Number(g.amount))));
export const recordedGiftReference = (p,g) =>
  sentence(adviceForPatterns.recordedGift,g.n,giftValue(p,g),g.recipient);
export const businessItemAdvice = "You chose to leave your interest in the business with the rest of your estate. Choose a personal keepsake here. If you want a business asset to go to someone else, save that request for separate advice.";
// An older draft may already contain work equipment. Keep the gift in the
// answers and explain why it needs review before issuing a will.
export function workGiftsForReview(answers) {
  if (answers.businessOwnership !== ownsBusiness) return [];
  return giftList(answers).filter(g => g.type === item && describesWorkEquipment(g.description));
}
export const giftNameAdvice = "The will PDF cannot print that spelling faithfully. Keep the exact name for local advice, or change the gift choice.";
// In both editions only the married-with-children form allows 50 characters
// in the separate gift recipient boxes. Keep earlier spellings in notes.
export const texasGiftNameLimit = a => a.marriage === "Married, spouse living" && a.descendants === "I have children or grandchildren" ? 50 : 40;
export function texasGiftsForReview(p, a) {
  if (p.key !== "US-TX") return [];
  return instrumentGifts(p,a).filter(g => !g.organization && g.recipient.length > texasGiftNameLimit(a));
}
export function wishesProfile(p, a, issues={}) {
  return (needsAdvice(a) || Object.keys(issues).length || workGiftsForReview(a).length || texasGiftsForReview(p,a).length || planningReview(p,a,ordinaryGifts(a).length)) && !["planning","professional"].includes(p.route)
    ? { ...p, route: "planning", use: "planning" } : p;
}
export function notesEntries(a) {
  return Object.keys(topics).flatMap(t => {
    const i = [1,2,3,4].find(n => a["noteTopic"+n] === t && a["noteText"+n] && a["noteText"+n]!==skipped);
    return i ? [[t, a["noteText"+i]]] : [];
  });
}
function appendNotes(list,a) {
    const left = Object.keys(topics);
    for (let i=1; i<=Object.keys(topics).length; i++) {
      const id="noteTopic"+i;
      list.push(choice(id, i===1?"Personal notes":"Another personal note", i===1?"What would you like to leave a note about? You can pick more than one, one at a time.":"Want to add another kind of note?",[...left, finishNotes]));
      if (!left.includes(a[id])) break;
      list.push(field("noteText"+i,sentence("Note: {0}", wording(a[id])),topics[a[id]],"notes"));
      left.splice(left.indexOf(a[id]),1);
      if (!left.length) break;
    }
    if (notesEntries(a).length)
      list.push(choice("noteCheck","Purpose of your notes","Did you put a gift or a condition in these notes that you expect your will to carry out? Notes do not make gifts or change who inherits. If something is missing, we’ll make a planning kit so you can resolve it before signing.",[ordinary,bespoke]));
}
export function extraQuestions(p, a) {
  const notesRoute = ["professional", "planning"].includes(p.route);
  const supported = !notesRoute && supportsGifts(p);
  const ca = p.key === "US-CA";
  const choices = [noExtra, ...(supported ? [...(ca ? [] : [item]), cash] : []), personal, adviceOption];
  const guide = notesRoute ? "This kit records plans, including gifts you want to discuss locally."
    : supported ? (ca ? "You can name people or charities for cash gifts, one gift at a time." : "You can give keepsakes or money to adults you name, one gift at a time.")
    : separateGiftAdvice();
  const list = [{...choice("extra",moreGiftsTitle, sentence("Anything else you want to make room for? Think of a ring, a charity, your pet, memorial plans or family photos. {0} Personal notes stay separate from the will.", wording(guide)), choices),giftMenu:true}];
  if (!a.extra || a.extra === noExtra) return list;
  const currency=giftCurrency(p), limit=giftLimit(p);
  const totals=new Map();
  const menu=(n,notes,court)=>[doneGifts,...(n<=limit ? [...(ca ? [] : [item]),cash] : []),...(!notes ? [personal] : []),...(p.route==="official" && !court ? [finishForm] : []),adviceOption];
  for (const step of itinerary(a)) {
    if (step.kind==="end") break;
    const { n,slot }=step;
    if (step.kind==="notes" || step.kind==="court") {
      if (step.kind==="court" && !step.notes)
        list.push(choice("formNotes",ca ? "Personal wishes" : "Notes alongside the court form",ca ? "Would you like to leave a separate message for your family?" : "You can complete other available sections in your court PDF. Would you also like separate practical notes for your family?", [finishNotes, personal]));
      const notes=step.notes || step.kind==="notes" || a.formNotes===personal;
      const court=step.court || step.kind==="court";
      if (!step.notes && notes) appendNotes(list,a);
      const id=step.kind==="notes" ? "afterPersonal" : "afterCourt";
      // An existing gift after an edited message must remain in the record
      // for discussion. A new request for advice still ends gift collection.
      if (!supported || (a.noteCheck===bespoke && !Object.hasOwn(a,id))) break;
      const prompt=n>limit ? giftEntryLimit : sentence("Anything else? Your earlier gifts are on the list.{0}", "");
      list.push({...choice(id,moreGiftsTitle,prompt,menu(n,notes,court)),giftMenu:true});
      continue;
    }
    if (!supported || n>limit) break;
    const g=giftAt(a,step);
    const add=(stem,q) => list.push({ ...q, id:giftKey(stem,n), label:sentence("Gift {0} · {1}", n, wording(q.label)), giftNumber:n, giftStart:slot, giftField:stem, giftMenu:stem==="extraAfter" });
    const opt=(stem,label,prompt,values) => add(stem,choice("",label,prompt,values));
    const input=(stem,label,prompt,kind) => add(stem,field("",label,prompt,kind));
    const fit = p.civil ? (sentence("Do you want your heir to {0} to one independent adult, only if they survive you? If they die first, nobody takes this gift in their place and it remains with the rest of the estate. All these gifts together must leave most of the estate for the heir after debts.{1}{2}{3}", wording(g.type===item ? "deliver one specific, solely owned, unencumbered keepsake, with no replacement if it is no longer yours" : sentence("pay a fixed estate gift in {0}", currency)), wording(p.country==="CZ" ? " An heir may claim reduction to keep a quarter of their inheritance free of legacies." : ""), wording(p.country==="NO" ? " This chooses a different outcome from Norway’s usual substitution of the recipient’s descendants." : ""), wording(p.country==="PL" ? " This is a direction to your heir to perform the gift; ownership does not pass automatically to the recipient." : "")))
      : p.key === "US-TX"
      ? sentence("Is this {0} for one adult under the Texas form’s section 3.3? Its survival rule requires the recipient to be living 30 days after your death. The printed form governs if the gift cannot take effect. For a condition, a different survival period or a different fallback, choose local advice.", wording(g.type === item ? "one physical keepsake you own outright" : "one fixed amount in US dollars"))
      : g.type === item
        ? "Is this one physical keepsake you own outright, free of any loan or security interest, for one adult who survives you? If you no longer own it at death, there is no replacement gift except any proceeds protected by law. If they die first, the item follows the rest of your estate. For joint property, a pet, land or different terms, choose local advice."
        : ca ? "Is this one fixed US-dollar gift to one adult or one charity on the California form’s terms? An individual generally must live at least 120 hours (five days) after your death. For a charity, verify its full legal name. You will sign the box beside each gift."
        : sentence("Is this a fixed cash gift in {0} for one adult who survives you? Cash gifts are paid before the residue and may be reduced if the estate is short. If they die first, the gift follows the residue. For a charity, conditions or another arrangement, choose local advice.", currency);
    // Keep the full question translatable when an earlier record uses the
    // combined text instead of the short cards shown in the interview.
    const terms = [fit];
    if (p.route!=="official") terms.push(survivalHelp(p));
    if (p.country==="GB" && ["Partner, then children","Children first"].includes(a.household))
      terms.push("Even if this recipient is your child, the recipient’s descendants will not take this separate gift if the recipient dies before you.");
    opt("extraFit","Terms",translatedList(terms," "),["Yes, that fits",differentTerms]);
    // A new request can stop here. Changing the terms of a recorded cash
    // gift must keep its details and the later choices in the planning kit.
    const recordedCash=g.type===cash && (g.amount || g.who || g.recipient || a[giftKey("extraAfter",n)]);
    if ([bespoke,differentTerms].includes(a[giftKey("extraFit",n)]) && !recordedCash) break;
    if (g.type===item) input("extraItem","Keepsake","Which item? Give a short, identifying description, for example “gold wedding ring engraved June 1984”. Each keepsake should be distinguishable from the others.","item");
    else input("extraAmount",sentence("Fixed sum ({0})", currency),sentence("How much in {0} for this gift? Enter a whole amount from 1 to 999,999, for example 500.", currency),"amount");
    if (ca) opt("extraWho","Recipient type","Who should receive this cash gift?",["An adult","A charity"]);
    input("extraRecipient","Recipient",ca && g.who==="A charity" ? "Enter the charity’s full registered name exactly as you verified it." : "What is the full legal name of the adult receiving this gift? A relationship like “my sister” alone is not enough.",ca && g.who==="A charity" ? "charity":"name");
    if (g.type===cash && g.recipient && g.amount) {
      const key=cashRecipientKey(g,p.archivedGiftIdentity);
      const earlier=totals.get(key) || 0, total=earlier+Number(g.amount);
      if (earlier) opt("extraTotal","Combined cash gifts",sentence("You have already entered a cash gift for {0}. These entries add up to {1} {2}. Is that the total you want to leave to this recipient?", g.recipient, currency, wholeNumber(total)),[confirmCash(currency,total),correctCash]);
      totals.set(key,total);
    }
    const full=n===limit;
    const summary=g.recipient && (g.description || g.amount) ? sentence("Gift {0}: {1} → {2}. ", n, giftText(p,g), g.recipient) : "";
    // An empty substitution would register the prompt under the plain menu title.
    let prompt=summary ? sentence("{0}Anything else?", wording(summary)) : moreGiftsTitle;
    if (full) prompt=giftEntryLimit;
    else prompt=translatedList([prompt,sentence("Add another gift or choose “{0}”.", wording(doneGifts))]," ");
    opt("extraAfter",moreGiftsTitle,prompt,menu(n+1,step.notes,step.court));
  }
  if (a.adviceOverride===keepForAdvice && !list.some(q=>q.id==="extraRequest")) {
    list.push(choice("adviceOverride","Earlier choices and a change for advice","Keep the earlier choices as context for a local professional? The change below is unresolved. This kit will have no will to sign.",[keepForAdvice,cancelAdvice]));
    list.push(field("adviceFor","Earlier choice to revisit","Which earlier choice needs to change? Name the gift or other entry so the reviewer can compare it with your request.","notes"));
  }
  if (needsAdvice(a)) list.push(field("extraRequest","For local advice","What gift, condition or instruction do you want to discuss? This download will be a planning or appointment kit, with your answers and this request. It won’t include a will to sign. Do not enter passwords or account details.","notes"));
  return list;
}

// A present purchase arrangement conflicts with the outright ownership check.
// Keep a subject such as "my book on finance" separate from a financed item.
function purchaseInProgress(description) {
  const text = description.normalize("NFKC").replace(/[\p{Pd}\s]+/gu, " ")
    .replace(/\b(?:on finance|on (?:a )?hire purchase) now (?:fully )?paid (?:off|in full)[.!]?$/iu, "");
  return /(?<![\p{L}\p{M}\p{N}_])(?:(?:still|currently) on (?:finance|credit)|(?:on|under) (?:a )?hire purchase|(?:on|under) (?:(?:an? )?(?:active |current )?)finance agreement|(?:with )?finance (?:still )?outstanding|outstanding finance|(?:still )?being paid off|(?:car|vehicle|van|motorcycle|motorbike|truck|watch|ring|bicycle|bike|piano|guitar|camera) (?:is )?on finance)(?![\p{L}\p{M}\p{N}_])/iu.test(text);
}
