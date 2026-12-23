// These references are independent of a will form. They are displayed locally
// and are only opened at the visitor's request. No interview values enter a URL.
const benefits = {
  "US": "https://www.ssa.gov/ssi/spotlights/spot-trusts.htm",
  "CA": "https://www.canada.ca/en/services/benefits/finder.html",
  "CA-ON": "https://www.ontario.ca/document/ontario-disability-support-program-policy-directives-income-support/47-funds-held-trust",
  "GB": "https://www.gov.uk/guidance/universal-credit-money-savings-and-investments",
  "GB-NIR": "https://www.nidirect.gov.uk/articles/what-will-affect-your-universal-credit-payments",
  "AU": "https://www.servicesaustralia.gov.au/benefits-special-disability-trusts?context=21876",
  "NZ": "https://www.workandincome.govt.nz/on-a-benefit/tell-us/income/one-off-payment/will-lump-sum",
  "IE": "https://assets.gov.ie/static/documents/09fe3ad4/20261113_-_YG_-_Illness_Disability_and_Caring_-_English_-_July_2026.pdf#page=56",
  "SG": "https://www.msf.gov.sg/media-room/article/Role-of-the-Special-Needs-Trust-Company",
  "DK": "https://www.borger.dk/arbejde-dagpenge-ferie/dagpenge-kontanthjaelp-og-sygedagpenge/kontanthjaelp/kontanthjaelp",
  "SE": "https://www.forsakringskassan.se/privatperson/vuxen-med-funktionsnedsattning/sa-raknar-forsakringskassan-ut-ditt-bostadstillagg",
  "FI": "https://www.kela.fi/social-assistance-income-and-assets",
  "NO": "https://www.nav.no/okonomisk-sosialhjelp/en",
  "IS": "https://island.is/en/housing-benefits/amount",
  "EE": "https://www.riigiteataja.ee/en/akt/519012026002",
  "DE": "https://www.gesetze-im-internet.de/sgb_2/__12.html",
  "AT": "https://www.oesterreich.gv.at/de/themen/hilfe_und_finanzielle_unterstuetzung_erhalten/4/Seite.1693908",
  "CH": "https://www.ahv-iv.ch/en/Social-insurances/Supplementary-benefits-EL",
  "BE": "https://primabook.mi-is.be/fr/droit-lintegration-sociale/le-calcul-des-ressources",
  "LU": "https://guichet.public.lu/fr/citoyens/famille-education/aides-financieres/menages-revenus-modestes/revenu-inclusion-sociale-revis.html",
  "CZ": "https://mpsv.gov.cz/davka-statni-socialni-pomoci",
  "PL": "https://eli.gov.pl/api/acts/DU/2026/639/text/T/D20260639L.pdf#page=10",
  "HR": "https://gov.hr/?id=715&url=print",
  "SK": "https://www.upsvr.gov.sk/socialne-veci-a-rodina/socialne-veci/pomoc-v-hmotnej-nudzi-nahradne-vyzivne-statne-socialne-davky-a-dotacie-pre-deti/pomoc-v-hmotnej-nudzi.html?lang=sk&page_id=964362",
  "NL": "https://www.rijksoverheid.nl/themas/belastingen-uitkeringen-en-toeslagen/uitkering-oudere-werklozen-ioaw-iow-ioaz/vraag-en-antwoord/bijstand/wat-zijn-mijn-rechten-en-plichten-in-de-bijstand",
  "MT": "https://socialsecurity.gov.mt/en/information-and-applications-for-benefits-and-services/non-contributory-benefits/social-assistance/",
  "PT": "https://www.gov.pt/servicos/pedir-o-rendimento-social-de-insercao",
};
const funeral = {
  "AT": "https://www.oesterreich.gv.at/de/themen/gesundheit/patientenrechte/3",
  "AU": "https://www.servicesaustralia.gov.au/what-to-organise-before-you-die?context=60101",
  "AU-NSW": "https://www.nsw.gov.au/family-and-relationships/planning-for-end-of-life/funeral-wishes",
  "AU-QLD": "https://www.qld.gov.au/community/fair-trading/consumer-rights-complaints-and-scams/buying-products-and-services/buying-services/arranging-a-funeral/pre-plan-your-funeral",
  "AU-VIC": "https://www.betterhealth.vic.gov.au/health/servicesandsupport/making-plans-and-decisions-for-the-end-of-your-life",
  "BE": "https://www.ibz.rrn.fgov.be/sites/default/files/documents/fr/registre-national/instructions/liste-TI/TI152-mode-sepulture.pdf",
  "CA": "https://www.canada.ca/en/employment-social-development/corporate/seniors-forum-federal-provincial-territorial/will-funeral-plan.html",
  "CA-AB": "https://www.alberta.ca/deceased-persons-estates",
  "CA-BC": "https://www.bclaws.gov.bc.ca/civix/document/id/complete/statreg/04035_01#section6",
  "CA-MB": "https://www.gov.mb.ca/asset_library/en/publictrustee/pdf/deceased_estate_handbook.en.pdf#page=6",
  "CA-ON": "https://www.ontario.ca/page/arrange-funeral-burial-cremation-alkaline-hydrolysis-or-scattering",
  "CA-QC": "https://www.quebec.ca/en/justice-and-civil-status/wills-estate/wills/before/preparation",
  "CH": "https://relevancy.bger.ch/php/clir/http/index.php?highlight_docid=atf%3A%2F%2F111-IA-231%3Afr&lang=fr&type=show_document",
  "CZ": "https://portal.gov.cz/informace/vyber-pohrebni-sluzby-a-vypraveni-pohrbu-INF-338",
  "DE": "https://www.bmj.de/SharedDocs/Publikationen/DE/Betreuungsrecht.pdf#page=53",
  "DK": "https://www.borger.dk/sundhed-og-sygdom/doedsfald--hospice-og-behandlingstestamente/foer-du-gaar-bort/jeg-vil-gerne-planlaegge",
  "EE": "https://www.eesti.ee/et/syndmusteenused/enda-voi-laehedase-surmaks-valmistumine/matusekorralduse-valikud",
  "FI": "https://www.finlex.fi/fi/lainsaadanto/2003/457",
  "GB-ENG": "https://www.gov.uk/after-a-death/arrange-the-funeral",
  "GB-NIR": "https://www.nidirect.gov.uk/articles/arranging-funeral",
  "GB-SCT": "https://www.gov.scot/publications/planning-funeral-2/",
  "GB-WLS": "https://www.gov.uk/after-a-death/arrange-the-funeral",
  "HR": "https://narodne-novine.nn.hr/clanci/sluzbeni/full/2025_05_78_1014.html",
  "IE": "https://www2.hse.ie/conditions/palliative-care/recording-care-wishes/",
  "IS": "https://island.is/utfor-og-legstadur",
  "LU": "https://guichet.public.lu/fr/citoyens/life-event/famille-education/deces-proche.html",
  "MT": "https://legislation.mt/getpdf/673b33940dba9f0950741c9d#page=6",
  "NL": "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/overlijden/wat-kan-ik-regelen-voor-mijn-uitvaart",
  "NO": "https://lovdata.no/dokument/NL/lov/1996-06-07-32#%C2%A79",
  "NZ": "https://www.govt.nz/browse/family-and-whanau/death-and-bereavement/what-to-organise-before-you-die/",
  "PL": "https://eli.gov.pl/api/acts/DU/2025/1590/text/O/D20251590.pdf#page=4",
  "PT": "https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/1966-34509075-50033475",
  "SE": "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/begravningslag-19901144_sfs-1990-1144/",
  "SG": "https://mylegacy.life.gov.sg/end-of-life-planning/why-plan-ahead/start-your-plan/",
  "SK": "https://static.slov-lex.sk/static/SK/ZZ/2010/131/20260715.html",
  "US-AK": "https://courts.alaska.gov/shc/probate/before-death.htm",
  "US-AL": "https://alison.legislature.state.al.us/code-of-alabama?section=34-13-11",
  "US-AR": "https://arkleg.state.ar.us/Home/FTPDocument?path=%2FACTS%2F2009%2FPublic%2FACT402.pdf",
  "US-AZ": "https://www.azleg.gov/ars/36/00831.htm",
  "US-CA": "https://www.cfb.ca.gov/consumer/consumer_guide.pdf#page=6",
  "US-CO": "https://content.leg.colorado.gov/sites/default/files/images/olls/crs2023-title-15.pdf#page=560",
  "US-CT": "https://www.cga.ct.gov/current/pub/chap_802b.htm#sec_45a-318",
  "US-DC": "https://code.dccouncil.gov/us/dc/council/code/sections/3-413",
  "US-DE": "https://delcode.delaware.gov/title12/c002/sc03/",
  "US-FL": "https://flsenate.gov/Laws/Statutes/2026/497.005",
  "US-GA": "https://aging.georgia.gov/document/publication/directivespdf/download#page=21",
  "US-HI": "https://data.capitol.hawaii.gov/hrscurrent/Vol12_Ch0501-0588/HRS0531B/HRS_0531B-0005.htm",
  "US-IA": "https://www.legis.iowa.gov/docs/code/2026/144C.6.pdf",
  "US-ID": "https://legislature.idaho.gov/statutesrules/idstat/Title54/T54CH11/SECT54-1142/",
  "US-IL": "https://www.ilga.gov/Legislation/ILCS/Articles?ActID=2737&ChapterID=0&Print=True",
  "US-IN": "https://www.in.gov/pla/files/1.1.23-Funeral-Statutes-and-Rules.pdf#page=68",
  "US-KS": "https://www.kslegislature.gov/media/statute/065_000_0000_chapter/065_017_0000_article/065_017_0034_section/065_017_0034_k.pdf",
  "US-KY": "https://apps.legislature.ky.gov/law/kar/titles/040/012/100/",
  "US-LA": "https://legis.la.gov/legis/Law.aspx?d=106436",
  "US-MA": "https://www.mass.gov/files/documents/2017/09/20/239cmr3.pdf#page=10",
  "US-MD": "https://mgaleg.maryland.gov/mgawebsite/laws/StatuteText?article=ghg&section=5-509",
  "US-ME": "https://www.mainelegislature.org/Legis/Statutes/22/title22sec2843-A.html",
  "US-MI": "https://www.legislature.mi.gov/Home/RenderDoc?objectName=mcl-700-3206",
  "US-MN": "https://www.revisor.mn.gov/statutes/cite/149A.80",
  "US-MO": "https://revisor.mo.gov/main/OneSection.aspx?section=194.119",
  "US-MS": "https://www.msbfs.ms.gov/secure/pdf/State%20Board%20of%20Funeral%20Service%2073-11-33%20to%2073-11-73%20%2812.8.2025%29.pdf#page=25",
  "US-MT": "https://mca.legmt.gov/bills/mca/title_0370/chapter_0190/part_0090/section_0040/0370-0190-0090-0040.html",
  "US-NC": "https://ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_130A/GS_130A-420.html",
  "US-ND": "https://ndlegis.gov/prod/cencode/t23c06.pdf#page=10",
  "US-NE": "https://nebraskalegislature.gov/laws/statutes.php?statute=30-2223",
  "US-NH": "https://gc.nh.gov/rsa/html/XXVI/290/290-17.htm",
  "US-NJ": "https://www.njconsumeraffairs.gov/cem/Applications/Cemetery-Appointment-of-Agent-to-Control-the-Funeral-and-Disposition-of-Remains.pdf",
  "US-NM": "https://www.nmlegis.gov/Sessions/23%20Regular/final/HB0407.PDF#page=8",
  "US-NV": "https://www.leg.state.nv.us/Division/Legal/LawLibrary/NRS/NRS-451.html#NRS451Sec024",
  "US-NY": "https://www.health.ny.gov/forms/doh-5211.pdf",
  "US-OH": "https://codes.ohio.gov/ohio-revised-code/section-2108.72",
  "US-OK": "https://www.oklegislature.gov/OK_Statutes/CompleteTitles/os21.pdf#page=606",
  "US-OR": "https://www.oregon.gov/omcb/Documents/Reference/Appointment-to-Direct.pdf",
  "US-PA": "https://www.legis.state.pa.us/WU01/LI/LI/CT/HTM/20/00.003.005.000..HTM",
  "US-RI": "https://webserver.rilegislature.gov/Statutes/TITLE5/5-33.3/5-33.3-4.htm",
  "US-SC": "https://www.scstatehouse.gov/code/t32c008",
  "US-SD": "https://sdlegislature.gov/api/Statutes/34-26-77.html",
  "US-TN": "https://wapp.capitol.tn.gov/apps/BillInfo/Default?BillNumber=SB2916&ga=107",
  "US-TX": "https://tcss.legis.texas.gov/resources/HS/htm/HS.711.htm#711.002",
  "US-UT": "https://le.utah.gov/xcode/Title58/Chapter9/58-9-S602.html",
  "US-VA": "https://law.lis.virginia.gov/vacode/title54.1/chapter28/section54.1-2825/",
  "US-VT": "https://legislature.vermont.gov/statutes/section/18/231/09702",
  "US-WA": "https://app.leg.wa.gov/RCW/default.aspx?cite=68.50.160",
  "US-WI": "https://www.dhs.wisconsin.gov/sites/default/files/dam/data_collection/b/f00086.pdf",
  "US-WV": "https://code.wvlegislature.gov/30-6-22/",
  "US-WY": "https://wyoleg.gov/statutes/compress/title02.pdf#page=194",
};
const proof = {
  "US-CT": "https://www.cga.ct.gov/current/pub/chap_802b.htm#sec_45a-285",
  "US-NY": "https://www.nysenate.gov/legislation/laws/SCP/1406",
  "US-WA": "https://app.leg.wa.gov/rcw/default.aspx?cite=11.20.020",
  "CA-ON": "https://ontariocourtforms.on.ca/en/rules-of-civil-procedure-forms/pre-formatted-fillable-estates-forms/",
  "CA-AB": "https://www.alberta.ca/surrogate-applications-non-contentious-matters",
  "US-AZ": "https://www.azleg.gov/viewdocument/?docName=http%3A%2F%2Fwww.azleg.gov%2Fars%2F14%2F02504.htm",
  "US-MN": "https://www.revisor.mn.gov/statutes/cite/524.2-504/pdf#page=1",
};
export const livingTrustUrl = "https://willforfree.com/why-do-i-need-a-will/after-the-will/#trusts";
export const benefitSource = p => benefits[p.key] || benefits[p.country];
export const funeralSource = p => funeral[p.key] || funeral[p.country];
export const proofSource = p => p.route === "handwriting" && p.key !== "CA-ON" ? undefined : proof[p.key];
// Some jurisdictions request a witness's occupation in the attestation or
// in the later evidence of execution. Retain the existing line in those kits.
const occupationPlaces = new Set(["SE","FI","DK","CA","AU","IE","NZ"]);
export function witnessDetails(p) {
  if (p.key==="US-CT") return "Contact address (optional)";
  if (p.country==="NO") return "Residential address, date of birth, place and date of signing";
  return occupationPlaces.has(p.country)
    ? "Residential address, occupation, place and date of signing"
    : "Residential address, place and date of signing";
}

export const benefitsQuestion = "Does anyone who could inherit, including a backup beneficiary, get or expect to need benefits based on income or assets?";
export const supportQuestion = "Would anyone need help managing their inheritance beyond what this form provides?";
export const noDetails = "You don’t need to give a name, diagnosis or payment amount here.";
export const signingHelp = "Someone else would need to sign the will for you.";
export const estateConcerns = [
  "There is an agreement with someone else about who inherits.",
  "There’s a disagreement about who you must support.",
  signingHelp,
];
export const propertyExamples = "Include a home or land, a bank account, a business interest or property you own jointly.";
export const propertyAdvice = "Ask an adviser in each place to check who owns the property and how it passes. Bring the deed, account beneficiary designations or business agreement, as applicable.";
export const usProbate = "A home or land in another state may need a second probate proceeding. Joint ownership with a right of survivorship can change that.";
export const trustAdvice = "Ask whether a revocable living trust would help. Assets transferred to it may pass outside probate and be managed during incapacity. Consider the cost of setting it up, funding it and keeping it current.";
export const benefitsAdvice = "A direct inheritance could reduce or end some benefits. Before making the gift, ask a local specialist how the specific program counts income and assets.";
export const usTrustAdvice = "Ask an estate planning attorney whether a third-party supplemental needs trust could protect the beneficiary’s eligibility.";
export const managementAdvice = "Ask a local estates professional who could manage the gift and what legal arrangements the recipient would need.";
export const trustLabel = "How a revocable living trust works";
export const benefitsLabel = "Check local benefit and support rules";
export const funeralLabel = "Local guidance on funeral arrangements";
export const proofLabel = "Local rules on proving the will";
export const ctFuneral = "Share your wishes now. In Connecticut, an adult of sound mind can sign separate directions or name someone to decide, with two witnesses. See the model in subsection (g). A new document can revoke an earlier one.";
export const ctProof = "A notary is optional for this will. To help prove it later, you may ask either or both witnesses to swear to the signing facts before someone authorized to administer oaths. Put the affidavit on the will or, if impracticable, on an attached sheet. You still need both witnesses to sign the will.";
export const optionalProof = "Ask about a sworn witness statement to help prove the will later. Check the local procedure before signing. The statement is separate from the required signing steps.";
export const norwayWitness = "Both witnesses must know this is a will. Ask them to record their full names, addresses, dates of birth, and the date and place of signing. They should confirm what they observed.";
export const ctAssetRule = "My executor may manage my digital assets to the extent permitted by law.";
export const ctChoices = [
  {
    id:"ctBond",
    prompt:"Do you want to waive the probate bond for the executors you name?",
    detail:"A bond can protect the estate if an executor breaches a duty. It can cost money. A court can still require a bond after a waiver.",
    clause:"I direct that no probate bond be required of any executor named in this will, to the extent permitted by law.",
  },
  {
    id:"ctSale",
    prompt:"Do you want to give your executor express authority to sell real estate?",
    detail:"Without specific authority in the will, a sale may require prior probate court approval.",
    clause:"I expressly authorize my executor to sell and convey real estate belonging to my estate, subject to applicable law.",
  },
  {
    id:"ctKind",
    prompt:"May your executor give beneficiaries the assets directly instead of selling them and distributing the cash?",
    detail:"This allows a distribution in cash, in property or in both, while respecting the gifts in your will.",
    clause:"My executor may distribute assets in cash, in kind or both, at their value at distribution, subject to this will and applicable law.",
  },
  {
    id:"ctDigital",
    prompt:"Do you consent to service providers disclosing the contents of your private electronic messages to your executor?",
    detail:"This includes email. A direction you can always change or delete in a provider’s online tool takes priority. If you decline, this will gives no direction on disclosure.",
    clause:"I consent to service providers disclosing to my executor the contents of electronic communications I sent or received, subject to applicable law.",
  },
];
export const ctSources = [
  "https://www.cga.ct.gov/current/pub/chap_802b.htm#sec_45a-289",
  "https://www.cga.ct.gov/current/pub/chap_802.htm#sec_45a-234",
  "https://www.cga.ct.gov/current/pub/chap_802b.htm#sec_45a-334e",
  "https://www.cga.ct.gov/current/pub/chap_802b.htm#sec_45a-334h",
];
export function adviceFor(p,topic) {
  switch (topic) {
    case "property": return p.country==="US" ? [propertyAdvice, usProbate, trustAdvice] : [propertyAdvice];
    case "benefits": return p.country==="US" ? [benefitsAdvice, usTrustAdvice] : [benefitsAdvice];
    case "management": return [managementAdvice];
    default: return [];
  }
}
export function resourceFor(p,topic) {
  if (topic==="property" && p.country==="US") return [trustLabel,livingTrustUrl];
  if (topic==="benefits" && benefitSource(p)) return [benefitsLabel,benefitSource(p)];
}
