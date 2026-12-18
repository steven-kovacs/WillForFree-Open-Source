// The will nominates one person at a time. Check the same rules for a backup,
// without collecting an address, citizenship or any other private detail.
// See docs/review/executor-residence-2026-12-11.md for the local authorities.
export const eligibleAdultName = "Enter the full legal name of an eligible adult.";

const checkLocal = "If the person lives elsewhere, check whether they can serve here and what extra steps are needed.";
const checkAbroad = "If the person lives abroad, check how they could act from there and whether they need a local representative.";
const checkSecurity = "If your executor lives elsewhere, check whether the court requires financial security or can waive it.";
const checkService = "For a nonresident executor, check who must receive legal papers on their behalf, what to file and whether a bond is required.";

// The prescribed recipient can be a court official, a lawyer or a resident.
// Never tell everyone to choose a friend who lives in the state.
const serviceStates = new Set([
  "AR", "CO", "DC", "DE", "IN", "KS", "LA", "MD", "MO", "NC", "NH",
  "OK", "RI", "TN", "TX", "VA", "VT", "WA", "WI", "WV"
]);
const securityPlaces = new Set(["CA-AB", "CA-MB", "CA-NS", "CA-NT", "CA-NU", "CA-ON", "US-NJ"]);
const localRules = {
  "US-CT": "You can choose someone who lives outside Connecticut. To serve, they must first file papers with the probate court.",
  "US-IA": "A nonresident executor usually needs an Iowa resident to serve alongside them. The court can allow them to serve alone for good cause. A backup only takes over if needed.",
  "US-IL": "An executor must live in the United States but can live outside Illinois.",
  "US-KY": "If your proposed executor lives outside Kentucky, check which family relationships qualify and what the court requires.",
  "US-NY": "Someone who is neither a U.S. citizen nor domiciled in New York cannot serve alone as executor. A backup only takes over if needed."
};

export function executorResidence(p) {
  if (p.civil || ["planning", "professional", "deposit"].includes(p.route)) return "";
  if (localRules[p.key]) return localRules[p.key];
  if (p.country === "US" && serviceStates.has(p.region)) return checkService;
  if (securityPlaces.has(p.key)) return checkSecurity;
  if (["AU", "GB", "IE", "NZ", "SG"].includes(p.country)) return checkAbroad;
  return checkLocal;
}

// Only add specific steps to the guide. Illinois and Maryland already include
// their full qualification rules there. The Connecticut filing comes later.
export function executorResidenceGuide(p) {
  if (["US-CT", "US-IL", "US-MD"].includes(p.key)) return "";
  const rule = executorResidence(p);
  return rule === checkLocal || rule === checkAbroad ? "" : rule;
}

export const connecticutService = {
  law: "https://www.cga.ct.gov/current/pub/chap_896.htm#sec_52-60",
  form: "https://www.ctprobate.gov/Forms/PC-482.pdf",
  instruction: "After your death, a nonresident executor must file a certificate with the probate court before their appointment takes effect. It names the probate judge and successors to receive legal papers. The executor must sign the certificate and acknowledge the signature. Both steps must take place before an authorized official."
};
