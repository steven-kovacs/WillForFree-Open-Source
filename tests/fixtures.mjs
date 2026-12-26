import { item } from "../public/extras.js";
import { profile } from "../public/markets.js";
import { interviewCards } from "../public/interview-copy.js";
import { recordsPlanningChoice, confirmedOrganizationGift, questions, readAnswer, recordedCard } from "../public/will.js";
export const choiceValues = {
  maker: "Renée Morgan",
  wishes: "I want to discuss my beneficiaries and the family home.",
  txAlternates: "Robin Taylor, Morgan Chen",
  txOthers: "Luca Smith, Alex Lee",
  town: "Ottawa",
  executor: "Jordan Lee",
  alternate: "Robin Taylor",
  recipient: "Élodie Rivera",
  backup: "Morgan Chen",
  partner: "Alex Morgan",
  spouse: "Alex Morgan",
  children: "Avery Morgan, Quinn Morgan",
  care: "River Lin",
  trustee: "Robin Taylor",
  coTrustee: "Drew Patel",
  multiple: "Élodie Rivera, Morgan Chen",
  formChildren: "Avery Morgan, Quinn Morgan",
  familyGuardian: "River Lin",
  custodian: "Jordan Lee",
  oneAdult: "Élodie Rivera",
};
export function fixture(place, overrides = {}, purpose) {
  const base=profile(place), p=purpose?{...base,route:purpose}:base,
    answers = {}, confirmedChecks = {};
  for (let i = 0; i < 64 + Object.keys(overrides).length * 7; i++) {
    const q = questions(p, answers).find((k) => !(k.id in answers));
    if (!q) break;
    const input = overrides[q.id] ?? choiceValues[q.id] ?? q.values[0];
    const res = readAnswer(q, input, answers);
    if (!res.value) throw Error(q.id + " " + JSON.stringify(res));
    answers[q.id] = res.value;
    if (confirmedOrganizationGift(q.id, res.value, answers) || recordsPlanningChoice(q.id,res.value) ||
        (q.giftField === "extraFit" && (answers[q.giftStart] === item || p.country === "PL") && res.value === "Yes, that fits") ||
        (res.value === "Yes, all apply" && (["priorSpouseHeirs","recipientsCheck","slovakHeir","adultResidueRecipients",
          "australianClaims","saFamilyCare","saVulnerableStepchild","caRegistered","protectedShares"].includes(q.id) ||
          ["declinedGiftGB","quebecTerms","territorialChildShare","txCustodyTerms","caDescendantShares"].includes(q.id) ||
          q.id === "separateGiftRefusal" && ["US-AK","US-AR","US-TN","CA-AB","CA-BC","CA-NB","CA-YT"].includes(p.key) ||
          q.id === "intent" && !p.civil && p.country !== "GB" && p.key !== "CA-ON" ||
          ["assetCheck","blankAssets","englandWales"].includes(q.id) ||
          ["tasmanianPowerOfAppointment","earlierPowerOfAppointment","courtPowerOfAppointment"].includes(q.id) ||
          q.id === "residueRefusal" && ["CA-AB","CA-YT","AT","NO"].includes(p.key) ||
          q.id === "businessTransfer" || q.id === "businessWishes" || q.id === "estateScope" || q.id === "officialMeeting" || (q.id === "localLaw" && p.country === "NZ") ||
          q.id === "undividedEstate" && ["DK","IS","NO"].includes(p.key) ||
          q.id === "estonianPriorNotarial" && p.key === "EE" ||
          q.id === "giftFit" && p.key === "US-TX" ||
          q.id === "alaskaNativeStock" && p.key === "US-AK" ||
          q.id === "courtOutright" && p.key === "US-TX" && answers.descendants === "No children or grandchildren" ||
          q.id === "txFamilyScope" && answers.descendants === "I have children or grandchildren" ||
          q.id === "quebecCareRecipients" && p.key === "CA-QC" ||
          q.id === "familyMeaning" && p.key === "CA-ON" ||
          q.id === "usExecutorQualification" && ["US-IL","US-MD"].includes(p.key) ||
          q.id === "txGuardianScope" && p.key === "US-TX" ||
          q.id === "supportCheck" ||
          q.id === "hawaiianHomeLands" && p.key === "US-HI" ||
          q.id === "okCourtOrder" && p.key === "US-OK" ||
          q.id === "austrianCare" && p.key === "AT" ||
          (q.id === "guardianGB" || q.id === "familyTermsGB") && p.country === "GB" ||
          q.id === "fiduciaryFit" || q.id === "priorJointWill" ||
          q.id === "familyFit" && answers.household === "Partner, then children"))) {
      // Record the terms required to distinguish a new answer from an older one.
      confirmedChecks[q.id] = interviewCards(q,p,answers).map(card => {
        const option = card.options.find(choice => choice.value === res.value);
        return recordedCard(card.title,option.label,card.lines);
      });
    }
  }
  return { version: 2, place, answers, ...(purpose?{purpose}:{}),
    ...(Object.keys(confirmedChecks).length ? {confirmedChecks} : {}) };
}

// Reproduce what an earlier interview actually saved, including its language.
// Preserve the source and any formatting metadata for the rest of the card.
export function withEarlierWording(state, id, current, earlier) {
  const copy = structuredClone(state);
  let count = 0;
  for (const card of copy.confirmedChecks[id]) {
    for (const part of card) {
      if (!Array.isArray(part) || !part[1].includes(current)) continue;
      part[1] = part[1].replace(current, earlier);
      count++;
    }
  }
  if (count !== 1) throw Error(`Expected one occurrence for ${id}, found ${count}`);
  return copy;
}
