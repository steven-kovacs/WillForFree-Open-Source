import {previousAdvice,orgGiftHelp,petAdvice,funeralInstructions,maineCharity} from "./planning.js";
import {help} from "./flow.js";
import {fold, questionSubjects} from "./help-language.js";
import {propertyPlaceForms} from "./help-terms.js";
import {currentLanguage, display, editionNotice, sentence, translatedList, wording} from "./locale.js";
import {completionSummary} from "./legal-locations.js";
import {estateNotice, fixedSigning, signing, witnessedSigningOrder, ordinaryWitnesses, originalCustody, scottishWitnessIdentity} from "./document.js";
import {survivalHelp} from "./survival.js";
import {businessHelp, businessWords} from "./business.js";
import {personalNotesChoice, separateGiftAdvice, supportsGifts} from "./extras.js";
import {markets,regions} from "./markets.js";
import {executorResidence} from "./executor-residence.js";
import {appointmentRequest, californiaCustodianScope, dutchWitnessEligibility, executorAgeInstruction, malteseCourt, malteseNotary, portugueseWitnesses, texasGuardianGuidance, texasCustody, maineAuthoredFit, maineSpouseAmount, maineSpouseRights, maineWitnesses, texasFamilyHome} from "./procedures.js";

export const guidance = {
  giftDefinition:"A gift in a will is an instruction for a person or organization to receive money or property from your estate after you die. The form you choose determines which separate gifts it can make.",
  keepsakeDefinition:"A keepsake is a personal item such as a watch, painting or piece of jewellery. For a separate gift, identify one item you own alone. Any loan used to buy it must be fully repaid, and the item must not secure any debt.",
  handwriting:"A handwritten will is one you write yourself by hand. Local law determines whether you can use this method and which signing steps are required.",
  locationRules:"Choose your permanent home to see the rules and signing instructions for that location.",
  blankEdition:"The blank will is in English. The signing guide is in your chosen language. Use the form only if you understand the entire will.",
  language:"Some include choices for parents. The chat explains what the selected form can do. You can change the language of the chat and kit. Publisher forms keep their original wording. California and Maine supply English forms. Texas also supplies an English–Spanish form. A location in the list does not mean every family or estate there can use the same form.",
  unknown:"I don’t have a prepared answer to that question. You can explore the help topics or check the local guidance. If your decision depends on the answer, ask a qualified estates professional where you live before signing.",
  expenses:"Keep receipts and a record of trips you make for the estate. Repayment of expenses and payment for an executor’s time are separate questions. This kit sets no mileage rate or fee. Check what the local rules allow before claiming either.",
  tax:"This kit doesn’t calculate taxes. What the estate or a beneficiary might owe depends on the property and the tax rules that apply. A local tax authority or a tax professional can help you check before you distribute anything.",
  debt:"Make a list of what the estate owns and owes. If there may be too little to pay everyone, ask a local estates professional about the order of payment before paying creditors or giving anything to beneficiaries.",
  probate:"After a death, a court or another local authority may need to confirm the will or who can handle the estate. A signed will alone doesn’t settle that question. The process depends on the location and the property involved.",
  familyRights:"Local law can protect a spouse, children or other dependants even if the will leaves them nothing. If you want to leave someone out, have a blended family, or a gift could affect benefits someone receives now or may need later, get advice about that situation before signing.",
  limitedFamily:"This version leaves the remainder of your estate to one adult. It has no place to appoint a guardian or set aside money for a child. If you need either, choose a form that covers your family or get local advice.",
  capacity:"A will records the maker’s own choices. If someone needs help understanding the will or signing it, or you’re helping another person make theirs, ask a local estates professional about the options before using this kit.",
  international:"If you have property or a permanent home in more than one place, a single location choice may miss rules that affect your estate. Get advice covering each place before signing. Bring details of any existing will.",
  previous:previousAdvice,
  danishWillChallenge:"Keep the signed original and changes. If a privately witnessed Danish will is challenged, the person relying on it must show it was made properly. The witnesses’ signed statement is evidence unless there is a specific reason to doubt the ceremony happened as stated. The procedure depends on where and how the earlier will was made.",
  change:"After a move, marriage, separation, birth, adoption, death or change of beneficiary, reconsider the whole plan under the law that then applies. Do not hand-edit a signed will. Completing this chat again produces a new unsigned document.",
  outside:"Check beneficiary nominations and jointly owned assets with the relevant institution. Keep account credentials outside the will.",
  home:"Check whose name is on the title, what type of ownership you have, and whether there is a mortgage. Your will can only pass the interest that forms part of your estate. If you want to leave a particular home to someone, check that the form has that option.",
  lifetime:"This is a will concerning your estate after death. It does not appoint someone to make medical or financial decisions for you during your lifetime. An account that already names a beneficiary, or property owned jointly, may pass outside your will.",
  family:"Think about two jobs. Who would you want to care for your children if they needed a guardian? Who would you trust with money you leave them? A will can record your choices where local law allows. A surviving parent’s rights and a court’s decision can affect who cares for a child.",
  cost:"WillForFree charges nothing. If your local signing process involves a notary, court or other professional, they may charge for their part.",
  download:"Download your kit to keep a copy. It contains personal information, so store it somewhere private. If you close or refresh this page, your next chat starts fresh.",
  accountPrivacy:"Your browser creates the kit. In this interview, your answers are saved to your account as you go, and the finished kit is saved there too. WillForFree does not send your questions, names, answers or kit to an AI provider.",
  accountDownload:"You can reopen your saved draft from your account and continue the interview. Download your kit to keep a copy and store it somewhere private.",
  personal:"Pet-care instructions, memorial preferences, digital information and messages stay in a separate file. Those notes do not change who inherits or give anyone permission to sign into an account. Keep passwords, access codes and banking details out of the chat and the will.",
  notesOnly:"Keep these private notes for a future will. There is no will to sign in this kit.",
  id:"Use the full name a person uses on official papers.",
  edit:"You can change any answer on the review screen.",
  ai:"When you ask a question, your browser first checks the explanations we’ve already written. If you’re choosing between general help topics, AI can suggest one. If we don’t have an answer, the chat says so. AI doesn’t look up or write a new answer.",
  intestacy:"Local inheritance rules decide who receives the money and property in your estate. Someone important to you, like a close friend, could receive nothing under those rules. Some places also protect a spouse’s or child’s share even when you do make a will.",
  executorRole:"In many places, you can name someone you trust to settle bills and carry out your wishes. You may hear this person called an executor. Ask whether they’re willing to do it, and tell them where to find the signed original.",
  executorFit:"Check your first and backup choices against the local rules on where they live, their age, their ability to act and any convictions. No need to enter those private details.",
  beneficiary:"A beneficiary is a person or organization that gets something through your will.",
  guardianRole:"In the part about children, a guardian is the person you would like to look after them if one is needed.",
  trustee:"In the part about children, this is someone chosen to look after their money or property. They don’t have to be the child’s caregiver.",
  residue:"It means what’s left of your money and property after bills, expenses and any separate gifts.",
  dependant:"Someone who relies on you for support, such as money, care or a place to live.",
  witnessRole:"A will witness signs to confirm what they observed. Your kit explains who can witness, what each witness must observe, and how they must sign.",
  intestacyTerm:"It means local law decides who inherits property your will doesn’t pass to someone.",
  permanentHome:"Your permanent home is the place you consider home long term, even when you’re away temporarily.",
  notesRole:"Notes are a file you can keep or share. They don’t give away property and don’t replace a will.",
  codicil:"A codicil is a formal change to a will you’ve already made.",
  beforeMethod:"You can print your will and sign it while both witnesses are present at the same time. Or write out the entire will by hand yourself and sign at the end. The kit explains the method you choose.",
  maine:"The official form includes options for a spouse, children and a guardian. The chat option leaves what’s left to one adult, with a backup.",
};

// The destination is the actual output profile, including a visitor's choice of notes for advice.
// These topics are also available by tapping translated labels without typing a question.
export const helpMenu=[
  ["witness","Witness"],["guardian","Children, trustees and guardian"],["familyRights","Family rights"],
  ["outside","What can pass through your estate"],["survival","If a beneficiary dies too soon"],
  ["expenses","Executor expenses and pay"],["tax","Estate taxes"],["debt","Debts"],["probate","Probate, witness affidavits and proof of handwriting"],
  ["international","Property in another country"],["existing","An earlier will"],["lifetime","Health and financial decisions during life"],
  ["personal","Personal wishes"],["custody","After signing"],["edition","Language"],["download","Download your kit"],["cost","Is it actually free?"],["privacy","Is this private?"],
  ["intestacy","What happens if I leave no will?"],["executorRole","Who will take care of the paperwork?"],["gifts","Can I add more gifts or personal wishes?"],["home","Property covered by this will"]
];
export function helpTopicForLabel(value) {
  const text=fold(value);
  return helpMenu.find(([,label])=>fold(display(label))===text)?.[0] || null;
}
export function helpFor(subject,p,{execution,household,descendants,maineChoice=false,savesToAccount=false}={}) {
  const notes=p.route==="planning" || p.route==="professional";
  if(subject==="edition")return editionNotice(p) || (p.route==="fixed" || p.route==="statutory" ? guidance.blankEdition : guidance.language);
  if(subject==="cost")return guidance.cost;
  if(subject==="locationRules")return translatedList([guidance.permanentHome,guidance.locationRules]," ");
  if(subject==="handwriting"){
    if(p.key==="CA-NU"){
      if(notes)return translatedList([p.handRule,guidance.notesOnly]," ");
      return p.handOption && p.route==="paper" && !execution
        ? translatedList(["Print and sign with two witnesses",p.handRule]," · ")
        : p.handRule;
    }
    if(notes)return translatedList([guidance.handwriting,guidance.notesOnly]," ");
    if(p.route==="handwriting")return translatedList([guidance.handwriting,completionSummary(p)]," ");
    if(p.handOption && !execution)return translatedList([guidance.handwriting,guidance.beforeMethod]," ");
    return guidance.handwriting;
  }
  if(subject==="childrenPlan"){
    if(!notes && p.key==="US-ME")return translatedList([guidance.maine,maineAuthoredFit]," ");
    subject="guardian";
  }
  if(subject==="privacy")return savesToAccount ? guidance.accountPrivacy : help.privacy;
  if(subject==="download" && savesToAccount)return guidance.accountDownload;
  if(subject==="expenseTax")return translatedList([guidance.expenses,guidance.tax]," ");
  if(subject==="executorRole" && p.key==="CA-QC")
    return sentence("{0} This person pays bills and carries out your will.",wording("In Québec this person is called a liquidator."));
  if(subject==="home" && notes)return guidance.notesOnly;
  if(!notes && p.key==="US-TX" && (subject==="home" || subject==="familyRights"))
    return translatedList([texasFamilyHome,subject==="home" ? guidance.home : guidance.familyRights]," ");
  if(subject==="familyRights" && p.route==="statutory")return maineSpouseRights;
  if(subject==="outside")return translatedList(["A surviving joint owner may receive jointly owned property outside your will. A named beneficiary may receive money directly from an account, pension plan or insurance policy. Property held in a trust may also pass separately.",guidance.outside]," ");
  if(subject==="notesAdd")return sentence("Choose “{0}” when the interview asks if you want to add anything else. For a message to your family, choose “{1}”. These notes go in a separate PDF and do not change who inherits.",wording(personalNotesChoice),wording("A message or another wish"));
  if(subject==="pet")return petAdvice;
  if(subject==="funeral")return funeralInstructions(p);
  if(subject==="personalNotes")return guidance.personal;
  if(subject==="personal")return translatedList([petAdvice,funeralInstructions(p)]," ");
  if(subject==="process")return notes?"This path lets you write down your plans and download them to take to an appointment.":help.process;
  if(subject==="business")return businessHelp;
  if(subject==="executorFit" && !notes)
    return translatedList([executorResidence(p),executorAgeInstruction(p),guidance.executorFit].filter(Boolean)," ");
  if(subject==="age")return translatedList([sentence("Is {0} your permanent home, and are you at least {1}?",wording(p.name),p.minimum),"Use the place you consider your permanent home, even if you’re visiting somewhere else. The age shown is the minimum for this service."]," ");
  if(subject==="individualGifts") {
    if(notes)return "This kit records plans, including gifts you want to discuss locally.";
    if(maineChoice)return translatedList([guidance.maine,maineAuthoredFit,maineSpouseAmount]," ");
    if(p.key==="US-CA")return "You can name people or charities for cash gifts, one gift at a time.";
    if(supportsGifts(p))return "You can give keepsakes or money to adults you name, one gift at a time.";
    return separateGiftAdvice();
  }
  if(subject==="gifts") {
    if(notes)return orgGiftHelp;
    if(maineChoice)return translatedList([guidance.maine,maineAuthoredFit,maineSpouseAmount]," ");
    if(p.route==="statutory")return translatedList([maineCharity,maineSpouseAmount]," ");
    if(p.key==="US-CA")return "You can name people or charities for cash gifts, one gift at a time.";
    return orgGiftHelp;
  }
  if(["witness","signing","guardian","survival","custody"].includes(subject)) {
    if(notes)return guidance.notesOnly;
    if(maineChoice && ["witness","signing","guardian","survival"].includes(subject))return guidance.maine;
  }
  if(subject==="guardian"){
    if(p.parentPlan && household==="One adult beneficiary")return translatedList([guidance.limitedFamily,guidance.edit]," ");
    if(p.key==="US-TX" && descendants==="No children or grandchildren")
      return translatedList([sentence("{0} · {1}",wording("Children or grandchildren"),wording(descendants)),guidance.edit]," ");
    if(p.key==="US-TX" && descendants==="I have children or grandchildren")
      return translatedList([...texasGuardianGuidance(p.documentLanguage || currentLanguage()),texasCustody]," ");
    return p.parentPlan || ["official","statutory"].includes(p.route)?guidance.family:guidance.limitedFamily;
  }
  if(subject==="custodian"){
    if(p.key==="US-CA" && !notes)return californiaCustodianScope;
    if(p.key==="US-TX" && !notes)return texasCustody;
    return guidance.trustee;
  }
  if(subject==="survival")return survivalHelp(p);
  if(subject==="custody")return originalCustody(p);
  if(subject==="probate" && !notes && estateNotice(p))
    return translatedList([guidance.probate, estateNotice(p)], " ");
  if(subject==="danishWillChallenge")return guidance.danishWillChallenge;
  if(subject==="existing")return guidance.previous;
  if(subject==="signingOrder"){
    if(notes)return guidance.notesOnly;
    if(maineChoice)return maineWitnesses;
    const steps=signing(p);
    for(const instruction of [witnessedSigningOrder, fixedSigning, maineWitnesses]){
      if(steps.includes(instruction))return instruction;
    }
    return translatedList(steps," ");
  }
  if(subject==="signing" || subject==="witness") {
    if(p.handOption && !execution && p.route==="paper"){
      const methods = p.key === "CA-NU" ? translatedList(["Print and sign with two witnesses",p.handRule]," · ") : guidance.beforeMethod;
      if(subject==="signing")return methods;
      const witnessedSigning = p.key === "CA-NU" ? signing(p)[1] : translatedList(["Print and sign with two witnesses",signing(p)[1]]," · ");
      return translatedList([methods,witnessedSigning]," ");
    }
    if(p.route==="deposit"){
      if(subject==="signing")return translatedList([completionSummary(p),appointmentRequest[p.country]]," ");
      if(p.country==="MT")return translatedList([malteseNotary,malteseCourt]," ");
      return p.country==="PT" ? portugueseWitnesses : translatedList([appointmentRequest.NL,dutchWitnessEligibility]," ");
    }
    if(subject==="signing")return completionSummary(p);
    const rules=signing(p);
    if(p.route==="handwriting")return p.key==="CA-ON"?rules[1]:p.key==="US-LA"?rules[3]:completionSummary(p);
    if(p.route==="statutory")return maineWitnesses;
    if(p.route==="official")return completionSummary(p);
    if(p.key==="GB-SCT")return translatedList([rules[0], scottishWitnessIdentity]," ");
    if(["GB-ENG","GB-WLS"].includes(p.key))return rules[0];
    if(p.country==="EE")return completionSummary(p);
    return p.route === "fixed" ? ordinaryWitnesses : rules[1];
  }
  return guidance[subject] || guidance.unknown;
}

const definitionStarts={
  en:"what is required of|what must|what is|what are|what s|who is|who are|what does it mean to|what does|what do|define",fr:"qu est ce qu|qu est ce que|qu entend on par|que veut dire|que signifie|que signifient|que sont|c est quoi|quel est le rôle|à quoi sert|que fait",es:"a qué se refiere con|qué se entiende por|qué es|qué son|qué significa|qué significan|quién es|quiénes son|qué hace",de:"was ist|was sind|was bedeutet|was bedeuten|wer ist|was macht",
  it:"che cosa si intende per|cosa si intende per|che cos è|cos è|che cosa sono|cosa sono|che cosa significa|cosa significa|chi è|che cosa fa|cosa fa",nl:"wat wordt bedoeld met|wat is|wat zijn|wat betekent|wat betekenen|wie is|wat doet",da:"hvad menes der med|hvad menes med|hvad forstår man ved|hvad er|hvad betyder|hvad laver",sv:"vad är|vad betyder|vad menas med|vad innebär|vad gör",nb:"hva mener dere med|hva mener du med|hva menes med|hva er|hva betyr|hva gjør",fi:"mikä on|kuka on|mitkä ovat|mitä ovat|mitä tarkoittaa|mitä tarkoittavat|mitä tekee",is:"hvað er|hvað eru|hvað þýðir|hvað þýða|hvað merkir|hver er|hverjir eru|hverjar eru|hvað gerir",pt:"o que se entende por|o que quer dizer|o que é|o que são|o que significa|quem é|o que faz",et:"mis on|kes on|mida tähendab|mida tähendavad|mida teeb",cs:"co je to|co je|co jsou to|co jsou|co znamená|co znamenají|kdo je|co dělá",pl:"co to jest|co to są|czym jest|czym są|co oznacza|co oznaczają|kto to jest|kim jest|co robi",hr:"što je|što su|što znači|što znače|tko je|što radi",sk:"čo je to|čo je|čo sú to|čo sú|čo znamená|čo znamenajú|kto je|čo robí",mt:"x inhu|x inhi|x inhuma|xi jfisser|xi tfisser|xi jfissru|min hu|x jagħmel","zh-Hans":"什么是|什么叫|何谓"
};
const articles=/^(?:(?:an?|the|un[ae]?|le|la|l|el|ein(?:e[rnms]?)?|de|het|een|en|ett|et|uma?|o|a|os|as|il|lo|i|gli|los|las|les|die|der|das|den|dem|di|del|du|d) )+/u;
const definitionLabels = {
  en:"word|term|phrase", cs:"slovo|pojem|výraz", da:"ordet|begrebet|udtrykket",
  de:"Wort|Begriff|Ausdruck", es:"palabra|término|expresión", et:"sõna|termin|väljend|mõiste",
  fi:"sana|termi|ilmaus", fr:"mot|terme|expression", hr:"riječ|pojam|izraz",
  is:"orðið|hugtakið|orðasambandið", it:"parola|termine|espressione", mt:"kelma|terminu|espressjoni",
  nb:"ordet|begrepet|uttrykket", nl:"woord|term|begrip|uitdrukking", pl:"słowo|termin|pojęcie|wyrażenie",
  pt:"palavra|termo|expressão", sk:"slovo|pojem|výraz", sv:"ordet|termen|begreppet|uttrycket",
};
const explanationRequests = {
  en:/^(?:(?:can|could|would) you |please )?explain (.+)$/u,
  cs:/^(?:(?:muzete|muzes) mi vysvetlit|vysvetlete(?: mi)?) (.+)$/u,
  da:/^(?:kan du forklare|forklar) (.+)$/u,
  de:/^(?:(?:konnen sie mir|kannst du mir) (.+) erklaren|(?:erklaren sie mir|erklare mir) (.+))$/u,
  es:/^(?:puede explicarme|puedes explicarme|expliqueme|explicame) (.+)$/u,
  et:/^(?:kas saate mulle selgitada|kas saad mulle selgitada|selgitage|selgita)(?: moistet)? (.+)$/u,
  fi:/^(?:voitko selittaa|voisitteko selittaa|selita)(?: kasitteen)? (.+)$/u,
  fr:/^(?:pouvez vous m expliquer|peux tu m expliquer|expliquez moi|explique moi) (.+)$/u,
  hr:/^(?:mozete li mi objasniti|mozes li mi objasniti|objasnite mi|objasni mi) (.+)$/u,
  is:/^(?:geturdu utskyrt|utskyrdu)(?: hugtakid)? (.+)$/u,
  it:/^(?:puoi spiegarmi|puo spiegarmi|spiegami) (.+)$/u,
  mt:/^(?:tista tispjega|spjega) (?:t )?(.+)$/u,
  nb:/^(?:kan du forklare|forklar) (.+)$/u,
  nl:/^(?:(?:kunt u|kun je) (.+) uitleggen|leg (.+) uit)$/u,
  pl:/^(?:czy mozesz wyjasnic|czy moglby pan wyjasnic|wyjasnij) (.+)$/u,
  pt:/^(?:pode explicar|podes explicar|explique|explica) (.+)$/u,
  sk:/^(?:(?:mozete|mozes) mi vysvetlit|vysvetlite(?: mi)?) (.+)$/u,
  sv:/^(?:kan du forklara|forklara) (.+)$/u,
  "zh-Hans":/^(?:(?:您|你)(?:能|可以))?(?:解释|解釋|说明|說明)(?:一下)? *(.+?)(?: *[吗嗎])?$/u,
};
const beneficiaryDefinitionAliases = {
  en:"named beneficiary|beneficiary under a will", cs:"příjemce závěti|příjemce podle závěti",
  da:"testamentsbegunstiget|begunstiget i et testamente|modtager i et testamente",
  de:"Testamentsbegünstigter|Testamentsbegünstigte|Begünstigter im Testament|Begünstigte im Testament",
  es:"beneficiario testamentario|beneficiaria testamentaria|beneficiario de un testamento|beneficiaria de un testamento",
  et:"soodustatud isik|testamendi soodustatud isik|testamendi kasusaaja",
  fi:"testamentinsaaja|testamentin saaja", fr:"bénéficiaire testamentaire|bénéficiaire du testament|bénéficiaire d’un testament",
  hr:"korisnik oporuke|korisnica oporuke|oporučni korisnik|oporučna korisnica",
  is:"arfþegi|arfþegar|rétthafi samkvæmt erfðaskrá|viðtakandi samkvæmt erfðaskrá",
  it:"beneficiaria|beneficiario testamentario|beneficiaria testamentaria|beneficiario del testamento|beneficiaria del testamento",
  mt:"benefiċjarja|benefiċjarju fit-testment|benefiċjarja fit-testment",
  nb:"testamentsbegunstiget|begunstiget i et testament|mottaker i et testament",
  nl:"begunstigde in een testament|begunstigde in het testament|testamentair begunstigde",
  pl:"beneficjentka|beneficjent testamentu|beneficjentka testamentu|beneficjent testamentowy|zapisobierca",
  pt:"beneficiário testamentário|beneficiária testamentária|beneficiário do testamento|beneficiária do testamento",
  sk:"príjemca závetu|príjemca podľa závetu", sv:"testamentsförmånstagare|testamentstagare|förmånstagare i ett testamente",
  "zh-Hans":"遗嘱受益人|遺囑受益人|遗嘱受益者|遺囑受益者",
};
const codicilTerms = {
  en: "codicil", cs: "kodicil|dodatek k závěti|dovětek", da: "kodicil|testamentstillæg|tillæg til et testamente|tillæg til testamentet",
  de: "kodizill|testamentsnachtrag|nachtrag zum testament", es: "codicilo", et: "koditsill|testamendi lisa|testamendi täiendus",
  fi: "kodisilli|testamentin lisäys|testamentin lisäasiakirja", fr: "codicille", hr: "kodicil|dodatak oporuci|dopuna oporuke",
  is: "viðauki við erfðaskrá|viðauki við erfðaskrána|erfðaskrárviðauki", it: "codicillo|aggiunta al testamento",
  mt: "kodiċill|żieda mat-testment|żieda fit-testment", nb: "testamentstillegg|testamenttillegg|tillegg til testamentet|kodisill",
  nl: "codicil|aanvulling op een testament|aanvulling op het testament", pl: "kodycyl|aneks do testamentu|uzupełnienie testamentu",
  pt: "codicilo|aditamento ao testamento", sk: "kodicil|dodatok k závetu", sv: "kodicill|testamentstillägg|tillägg till testamentet",
  "zh-Hans": "遗嘱附录|遗嘱补充书|遗嘱更改书|遗嘱补充文件|遺囑附錄|遺囑補充書|遺囑更改書",
};
const additionalDefinitions = ["dependant", "witnessRole", "intestacyTerm", "residue", "permanentHome", "notesRole", "giftDefinition", "keepsakeDefinition", "handwriting"];
const definitionAliases = {
  en: ["dependant|dependent|person who relies on me|depend on someone for support", "witness|will witness|witness to the will", "intestacy|intestate|intestate succession", "residue|residuary estate|balance of my estate|balance of the estate", "permanent home|domicile", "notes|private notes|personal notes|notes for my family|notes for the family|family notes|message for my family|message for the family", "gift|will gift|gift in a will|testamentary gift|bequest|legacy", "keepsake|memento|personal keepsake|personal item|keepsake in a will", "handwritten will|holographic will|will by hand"],
  cs: ["vyživovaná osoba|osoba na mně závislá|být na někom závislý kvůli podpoře|být odkázán na něčí podporu", "svědek|svědek závěti", "dědění ze zákona|zákonná dědická posloupnost", "zbytek pozůstalosti|zbytek mé pozůstalosti", "stálý domov|trvalé bydliště", "soukromé poznámky|osobní poznámky|poznámky", "dar|odkaz|dar v závěti", "památka|pamětní předmět|památkový předmět|osobní předmět", "vlastnoruční závěť|ručně psaná závěť|holografická závěť"],
  da: ["forsørget person|person jeg forsørger", "vidne|testamentsvidne|vidne til testamentet", "arv efter loven|arv uden testamente", "resten af boet|resten af mit bo", "fast bopæl|permanent hjem|fast hjem|sædvanlig bopæl|domicil", "private noter|personlige noter|noter", "gave|testamentarisk gave|gave i et testamente|legat", "minde|mindegenstand|personlig genstand", "håndskrevet testamente|testamente skrevet i hånden"],
  de: ["unterhaltsberechtigte person|unterhaltsberechtigter|unterhaltsberechtigte", "zeuge|zeugin|testamentszeuge|testamentszeugin", "gesetzliche erbfolge|erbfolge ohne testament", "übriger nachlass|rest des nachlasses|rest meines nachlasses", "dauerhafter wohnsitz|ständiger wohnsitz|dauerhaftes zuhause", "private notizen|persönliche notizen|notizen", "zuwendung|vermächtnis|testamentarische zuwendung", "erinnerungsstück|andenken|persönliches erinnerungsstück", "handschriftliches testament|eigenhändiges testament"],
  es: ["dependiente|persona a mi cargo|persona que depende de mí", "testigo|testigo del testamento|testigo testamentario", "sucesión intestada|sucesión sin testamento|herencia intestada", "remanente de la herencia|resto de la herencia|remanente de mi herencia|residuo de la herencia", "domicilio permanente|residencia permanente|hogar permanente", "notas privadas|notas personales|notas", "legado|regalo|regalo testamentario|regalo en un testamento", "recuerdo|objeto personal|objeto de recuerdo", "testamento manuscrito|testamento ológrafo|testamento escrito a mano"],
  et: ["ülalpeetav|minu ülalpeetav", "tunnistaja|testamendi tunnistaja", "seadusjärgne pärimine|pärimine testamendita", "ülejäänud pärandvara|pärandvara jääk", "alaline elukoht|püsiv elukoht|püsielukoht", "privaatsed märkmed|isiklikud märkmed|märkmed|märkmed minu perele|märkmed oma perele|märkmed perele", "pärandkingitus|kingitus|annak|kingitus testamendis", "mälestusese|mälestuseseme|mälestusmärk|isiklik ese", "käsitsi kirjutatud testament|omakäeline testament"],
  fi: ["huollettava|elatuksestani riippuvainen henkilö", "todistaja|testamentin todistaja", "lakimääräinen perimys|perimys ilman testamenttia", "jäämistön loppuosa|jäljelle jäävä jäämistö", "pysyvä koti|vakituinen koti|vakituinen asuinpaikka|kotipaikka", "yksityiset muistiinpanot|henkilökohtaiset muistiinpanot|muistiinpanot", "lahja|testamenttilahja|testamenttilahjoitus", "muistoesine|muisto|henkilökohtainen esine", "käsin kirjoitettu testamentti|omakätinen testamentti"],
  fr: ["personne à charge|personne à ma charge", "témoin|témoin du testament|témoin testamentaire", "succession ab intestat|succession sans testament|dévolution légale", "reliquat de la succession|reste de la succession|reliquat de ma succession|reste de ma succession", "domicile permanent|résidence permanente|domicile", "notes privées|notes personnelles|notes", "don|legs|don dans un testament|don testamentaire", "souvenir|objet souvenir|objet personnel", "testament manuscrit|testament olographe|testament écrit à la main"],
  hr: ["uzdržavana osoba|osoba koju uzdržavam", "svjedok|svjedok oporuke", "zakonsko nasljeđivanje|nasljeđivanje bez oporuke", "ostatak ostavine|ostatak moje ostavine", "stalni dom|stalno prebivalište|prebivalište", "privatne bilješke|osobne bilješke|bilješke", "dar|oporucni dar|oporučni dar|zapis|legat", "uspomena|osobni predmet|predmet za uspomenu", "vlastoručna oporuka|rukom pisana oporuka"],
  is: ["framfærsluháð manneskja|sá sem ég framfæri|einstaklingur á mínu framfæri", "vitni|vitni að erfðaskrá|erfðaskrárvitni|erfðaskrárvottur|erfðaskrávottur", "lögbundin erfðaskipti|erfðir án erfðaskrár|lögbundinn erfðaréttur|lögerfðir", "eftirstöðvar dánarbúsins|afgangur dánarbúsins|afgangurinn af dánarbúinu", "varanlegt heimili|fast heimili|föst búseta", "einkaglósur|einkaglósur í erfðaskrá|einkaglósur með erfðaskrá|einkaskýringar|persónulegar athugasemdir|athugasemdir", "gjöf|erfðagjöf|gjöf samkvæmt erfðaskrá|arfsgjöf", "minjagripur|minningargripur|persónulegur munur", "handskrifuð erfðaskrá|eiginhandar erfðaskrá"],
  it: ["persona a carico|persona a mio carico", "testimone|testimone del testamento|testimone testamentario", "successione legittima|successione senza testamento|successione intestata", "residuo dell’eredità|residuo della mia eredità|residuo ereditario", "domicilio permanente|residenza permanente|domicilio", "note private|note personali|note", "lascito|legato|regalo testamentario|dono nel testamento", "ricordo|oggetto ricordo|oggetto personale", "testamento scritto a mano|testamento olografo|testamento autografo"],
  mt: ["persuna dipendenti minni|persuna li tiddependi minni|dipendenti", "xhud|xhud tat-testment", "suċċessjoni intestata|wirt mingħajr testment|suċċessjoni mingħajr testment", "bqija tal-wirt|bqija tal-patrimonju ereditarju", "residenza permanenti|dar permanenti|domiċilju", "noti privati|n-noti privati|in-noti privati|noti personali|n-noti personali|noti", "rigal|legat|legat fit-testment|rigal fit-testment", "tifkira|oġġett personali|oġġett ta’ tifkira", "testment miktub bl-idejn|testment olografu"],
  nb: ["forsørget person|person jeg forsørger", "vitne|testamentsvitne|testamentvitne|vitne til testamentet", "arv etter loven|arv uten testament|lovbestemt arv", "resten av boet|resten av dødsboet|resten av arven", "fast bosted|fast bopel|permanent hjem", "private notater|personlige notater|notater", "gave|testamentarisk gave|gave i et testament|legat", "minnegjenstand|minne|personlig gjenstand", "håndskrevet testament|testament skrevet for hånd"],
  nl: ["persoon ten laste|persoon die ik onderhoud|persoon die afhankelijk is van mijn steun", "getuige|getuige bij het testament|testamentgetuige", "versterferfrecht|wettelijke erfopvolging|erfopvolging zonder testament", "restant van de nalatenschap|restant van mijn nalatenschap|rest van de nalatenschap|rest van mijn nalatenschap|overschot van de nalatenschap", "vaste woonplaats|permanente woonplaats|permanente verblijfplaats|permanent thuis", "privénotities|persoonlijke notities|notities|bericht voor mijn familie|bericht voor de familie", "gift|schenking|legaat|gift in een testament", "aandenken|gedenkstuk|persoonlijk voorwerp", "handgeschreven testament|eigenhandig testament"],
  pl: ["osoba na utrzymaniu|osoba pozostająca na moim utrzymaniu|osoba pozostająca na utrzymaniu", "świadek|świadek testamentu", "dziedziczenie ustawowe|dziedziczenie bez testamentu", "reszta spadku|pozostała część spadku|pozostałość spadku", "stałe miejsce zamieszkania|miejsce stałego zamieszkania|stały dom", "prywatne notatki|notatki prywatne|osobiste notatki|notatki osobiste|notatki", "dar|zapis|zapis testamentowy|dar w testamencie", "pamiątka|osobista pamiątka|przedmiot osobisty", "testament własnoręczny|testament odręczny"],
  pt: ["dependente|pessoa a meu cargo|pessoa que depende de mim", "testemunha|testemunha do testamento|testemunha testamentária", "sucessão legítima|sucessão intestada|sucessão sem testamento", "remanescente da herança|restante da herança|remanescente da minha herança", "domicílio permanente|residência permanente|casa permanente", "notas privadas|notas pessoais|notas", "legado|legado testamentário|dádiva|dádiva testamentária|presente num testamento", "recordação|lembrança|objeto pessoal", "testamento manuscrito|testamento hológrafo|testamento escrito à mão"],
  sk: ["vyživovaná osoba|osoba odkázaná na moju podporu", "svedok|svedok závetu", "dedenie zo zákona|zákonné dedenie|dedenie bez závetu", "zvyšok dedičstva|zostatok dedičstva", "trvalý domov|trvalé bydlisko|trvalý pobyt", "súkromné poznámky|osobné poznámky|poznámky", "dar|odkaz|odkaz v závete|dar v závete", "pamiatka|spomienkový predmet|osobný predmet", "vlastnoručný závet|rukou písaný závet"],
  sv: ["person som jag försörjer|person jag försörjer", "vittne|testamentsvittne|vittne till testamentet", "arv enligt lag|arv utan testamente|legal arvsordning", "resten av kvarlåtenskapen|återstoden av kvarlåtenskapen|resten av min kvarlåtenskap", "stadigvarande hem|stadigvarande bostad|fast bostad|permanent hem|permanent hemvist|stadigvarande hemvist|fast hemvist", "privata anteckningar|personliga anteckningar|anteckningar", "gåva|testamentarisk gåva|gåva i ett testamente|legat", "minnessak|minnesföremål|personligt föremål", "handskrivet testamente|testamente skrivet för hand"],
  "zh-Hans": ["受扶养人|受供养人|受抚养人|受赡养人|受養人", "见证人|遗嘱见证人|見證人|遺囑見證人", "无遗嘱继承|法定继承|無遺囑繼承|法定繼承", "剩余遗产|遗产余款|剩餘遺產|遺產餘額", "永久居所|长期居所|永久住所|長期居所|永久居住地", "私人笔记|个人笔记|私人筆記|個人筆記", "遗赠|遺贈|遗嘱赠与|遺囑贈與|遗嘱分配|遺囑分配|遗嘱中的赠与", "纪念品|紀念品|纪念物|紀念物|纪念物品|紀念物品|个人物品", "手写遗嘱|手寫遺囑|自书遗嘱|自書遺囑"],
};
const trusteeDefinitionAliases = {
  da: ["forvalter af barnets arv","forvalter af barnets formue","forvalter af børnenes arv","administrator af barnets arv"],
  es: ["administrador de los bienes de un menor","administradora de los bienes de un menor","administrador de los bienes del menor","administradora de los bienes del menor"],
  fi: ["lapsen omaisuuden hoitaja","lapsen omaisuudenhoitaja","lasten omaisuuden hoitaja","lapsen varojen hoitaja","lapsen varainhoitaja"],
};
function definedHelpTerm(value,lang) {
  const catalogTerms = {
    beneficiary: ["beneficiary","will beneficiary","testamentary beneficiary","beneficiary in a will"],
    executorRole: ["executor","will executor","executor of a will","executor of my will","executor of the will","testamentary executor","estate trustee","liquidator","Liquidator","Backup liquidator"],
    guardianRole: ["guardian","guardian in a will","will guardian"],
    trustee: ["trustee"],
    custodian: ["Custodian"],
    residue: ["residue"],
    witnessRole: ["witness","Witness"],
    notesRole: ["notes","Private notes","Personal notes"],
    giftDefinition: ["gift"],
    keepsakeDefinition: ["keepsake"],
    handwriting: ["handwritten will"],
  };
  const prefix=[...definitionStarts.en.split("|"),...definitionStarts[lang].split("|")].map(fold)
    .find(word=>lang==="zh-Hans"?value.startsWith(word):value.startsWith(word+" "));
  const zhSuffix=lang==="zh-Hans" ? /(?:是什么意思|是什麼意思|是什么|是什麼|(?:必须|必須|需要)(?:做什么|做什麼))$/u.exec(value)?.[0] : null;
  const finnishTerm = lang === "fi" ? /^mita (.+) (?:ovat|tarkoittaa|tarkoittavat)$/u.exec(value)?.[1] : null;
  const explanation = (explanationRequests[lang].exec(value) || explanationRequests.en.exec(value))
    ?.slice(1).find(Boolean);
  const matchesDefinition = (term, names, index) =>
    (names + "|" + definitionAliases.en[index]).split("|").some(name => fold(name) === term);
  if (!prefix && !zhSuffix && !finnishTerm && !explanation) {
    const index = additionalDefinitions.indexOf("permanentHome");
    return matchesDefinition(value, definitionAliases[lang][index], index) ? "permanentHome" : null;
  }
  let definition=(explanation ?? finnishTerm ?? (zhSuffix ? value.slice(0,-zhSuffix.length) : value.slice(prefix.length))).trim();
  if (lang === "mt") definition = definition.replace(/^ir /u, "");
  if (lang === "nl") definition = definition.replace(/^mijn /u, "");
  let term=definition.replace(articles,"");
  if(lang==="zh-Hans") {
    term=term.replace(/^(?:遗嘱|遺囑)(?:里|裡|中)(?:(?:说|說|提到|提及)的|的)/u,"")
      .replace(/\s*(?:一[词詞]|这个[词詞]|這個詞|这个术语|這個術語)$/u,"").trim();
  } else {
    const label=(definitionLabels[lang]+"|"+definitionLabels.en).split("|").map(fold)
      .find(word=>term.startsWith(word+" "));
    if(label)term=term.slice(label.length+1).replace(articles,"");
    term=term.replace(/ (?:mean|do|means)$/u,"");
  }
  if(trusteeDefinitionAliases[lang]?.some(name => fold(name) === term))return "trustee";
  if(lang==="mt" && term==="gwardjan")return "guardianRole";
  if((lang==="da" || lang==="nb") && term==="likvidator")return "executorRole";
  if(beneficiaryDefinitionAliases[lang].split("|").some(name => fold(name) === term))return "beneficiary";
  if(term === "codicil" || codicilTerms[lang].split("|").some(name => fold(name) === term))return "codicil";
  const index = definitionAliases[lang].findIndex((names, i) => matchesDefinition(term, names, i));
  if(index !== -1)return additionalDefinitions[index];
  for(const [key,names] of Object.entries(catalogTerms)){
    if(names.some(name=>[fold(name),fold(display(name))].includes(term)))return key;
  }
  // Allow an inflected role noun, but never consume a longer question about someone's actions.
  if((!term.includes(" ") || /^(?:executeur|executrice) testamentaire$/u.test(term)) && questionSubjects(term,lang).has("executor"))return "executorRole";
  return null;
}
const propertyLocations = new Map();
const placePrefix = "in(?: the| der| dem| den)?|en|au|aux|dans(?: le| la| les| l)?|em|na|no|nas|nos|im|a(?: l)?|nel|nella|negli|nelle|nei|i|pa|v|ve|vo|w|we|u|at|fil|fl|fi|f|e|op|al|alla";
const placeAlternatives = names => [...names.keys()].sort((a,b)=>b.length-a.length).join("|");
// These endings add regular forms after a preposition. The explicit place
// forms cover irregular names and take precedence over these suggestions.
const propertyLocativeEndings = {
  cs: [[/ie$/u,"ii"],[/ka$/u,"ce"],[/a$/u,"e"],[/ko$/u,"ku"],[/e$/u,"ych"],[/y$/u,"ech"],
    [/[bcdfghjklmnpqrstvwxyz]$/u,"$&u"]],
  hr: [[/([csz]k)a$/u,"$1oj"],[/ka$/u,"ci"],[/a$/u,"i"],[/o$/u,"u"],[/i$/u,"im"],[/i$/u,"ima"],
    [/[bcdfghjklmnpqrstvwxyz]$/u,"$&u"]],
  is: [[/a$/u,"u"],[/land$/u,"landi"],[/eyjar$/u,"eyjum"],[/nn$/u,"ni"],[/min$/u,"munum"]],
  pl: [[/ia$/u,"ii"],[/ja$/u,"ji"],[/da$/u,"dzie"],[/ta$/u,"cie"],[/ka$/u,"ce"],[/ga$/u,"dze"],[/ra$/u,"rze"],
    [/a$/u,"ie"],[/a$/u,"ej"],[/ie$/u,"ich"],[/e$/u,"ych"],[/y$/u,"ach"],[/[bcdfghjklmnpqrstvwxyz]$/u,"$&u"]],
  sk: [[/ia$/u,"ii"],[/a$/u,"e"],[/a$/u,"ej"],[/o$/u,"u"],[/e$/u,"ych"],[/y$/u,"och"],
    [/[bcdfghjklmnpqrstvwxyz]$/u,"$&u"]],
};
function regularPlaceForms(name, endings) {
  if (!endings) return [];
  let phrases = [""];
  for (const word of name.split(" ")) {
    const forms = new Set([word]);
    if (word.length > 2) {
      for (const [ending, replacement] of endings) {
        if (ending.test(word)) forms.add(word.replace(ending,replacement));
      }
    }
    phrases = phrases.flatMap(prefix => [...forms].map(form => prefix ? prefix+" "+form : form));
  }
  return phrases.slice(1);
}
function propertyPlaceMatcher(language) {
  const names = new Map(), inflected = new Map(), derived = new Map();
  const extraForms = propertyPlaceForms[language] || {};
  const endings = {et:["s","l"], fi:["ssa","lla"]}[language];
  const englishCountries = new Intl.DisplayNames("en",{type:"region",fallback:"none"});
  const nativeCountry = new Intl.DisplayNames(language,{type:"region",fallback:"none"});
  const add = (country,region,base,native=display(base)) => {
    const place = {country,region};
    const forms = (extraForms[region ? country+"-"+region : country] || "").split("|").filter(Boolean);
    const namesForPlace = [base,display(base),native,...forms];
    if (language === "en" && country === "GB" && !region) namesForPlace.push("UK", "Great Britain");
    if (language === "en" && country === "US" && !region) namesForPlace.push("USA", "US");
    for (const name of namesForPlace) names.set(fold(name),place);
    const nativeName = fold(native);
    for (const form of regularPlaceForms(nativeName,propertyLocativeEndings[language])) derived.set(form,place);
    if (endings) {
      for (const ending of endings) inflected.set(nativeName+ending,place);
      for (const name of forms) inflected.set(fold(name),place);
    }
  };
  // Property can be anywhere, including places where the site offers no kit.
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (const first of letters) {
    for (const second of letters) {
      const country = first+second;
      if (Object.hasOwn(markets,country) || country === "UN" || country === "ZZ") continue;
      const name = englishCountries.of(country);
      if (name) add(country,"",name,nativeCountry.of(country) || name);
    }
  }
  // Give the site's jurisdictions priority over a country with the same name.
  for (const [country,name] of Object.entries(markets)) {
    add(country,"",name,nativeCountry.of(country) || name);
    for (const [region,label] of Object.entries(regions[country] || {})) add(country,region,label);
  }
  for (const [name,place] of derived) if (!names.has(name)) names.set(name,place);
  const named = placeAlternatives(names);
  // Longest phrases win, so New South Wales does not match Wales or Australia.
  const caseForms = inflected.size ? "|("+placeAlternatives(inflected)+")" : "";
  const prefixed = "(?:^| )(?:(?:"+placePrefix+") ("+named+")"+caseForms+")(?= |$)";
  const pattern = language === "zh-Hans" ? prefixed+"|(?:在|位于|位於) ?("+named+")" : prefixed;
  return {pattern:new RegExp(pattern,"gu"),names,inflected};
}
function mentionsPropertyElsewhere(text,home) {
  const language = currentLanguage();
  if (!propertyLocations.has(language)) propertyLocations.set(language,propertyPlaceMatcher(language));
  const {pattern,names,inflected} = propertyLocations.get(language);
  for (const [,named,inflection] of text.matchAll(pattern)) {
    const {country,region} = named ? names.get(named) : inflected.get(inflection) || names.get(inflection);
    if (country !== home.country || region && region !== home.region) return true;
  }
  return false;
}
const generalPriceQuestion = {
  cs: /^(?:kolik (?:to )?stoji|je (?:to|tato sluzba) zdarma|kolik stoji (?:sepsani|vytvoreni) zaveti|je (?:sepsani|vytvoreni) zaveti zdarma)$/u,
  da: /^(?:hvad koster det|hvor meget koster det|er det gratis|hvad koster det at (?:lave|oprette|skrive) et testamente|er det gratis at (?:lave|oprette|skrive) et testamente)$/u,
  de: /^(?:was kostet das|wie viel kostet das|ist das kostenlos|was kostet es ein testament zu (?:schreiben|erstellen)|ist es kostenlos ein testament zu (?:schreiben|erstellen))$/u,
  es: /^(?:cuanto cuesta(?: esto| este servicio)?|es gratis(?: este servicio)?|cuanto cuesta (?:hacer|redactar|preparar) un testamento|es gratis (?:hacer|redactar|preparar) un testamento)$/u,
  et: /^(?:kui palju (?:see )?maksab|kas (?:see|testamendi (?:koostamine|tegemine)) maksab midagi|kas (?:see|(?:see )?teenus) on tasuta|mis on testamendi (?:tegemise|koostamise) hind|kui palju testamendi (?:tegemine|koostamine) maksab|kui palju maksab testamendi (?:tegemine|koostamine)|kas testamendi (?:koostamine|tegemine) on tasuta)$/u,
  fi: /^(?:paljonko (?:tama )?maksaa|mita (?:tama )?maksaa|onko tama (?:ilmaista|ilmainen|maksutonta|maksuton)|paljonko testamentin (?:laatiminen|tekeminen) maksaa|onko testamentin (?:laatiminen|tekeminen) (?:ilmaista|maksutonta))$/u,
  fr: /^(?:combien (?:ca coute|cela coute|coute ce service)|est ce (?:que c est )?gratuit|c est gratuit|combien coute (?:faire|rediger) un testament|combien coute la (?:redaction|creation) d un testament|est ce gratuit de (?:faire|rediger) un testament)$/u,
  hr: /^(?:koliko to kosta|koliko kosta|je li (?:ovo )?besplatno|koliko kosta (?:izrada|sastavljanje) oporuke|je li (?:izrada|sastavljanje) oporuke besplatno)$/u,
  is: /^(?:hvad kostar (?:þetta|þad)|er (?:þetta|þad|þjonustan|þessi þjonusta) okeypis|hvad kostar ad (?:gera|skrifa|semja) erfdaskra|er okeypis ad (?:gera|skrifa|semja) erfdaskra)$/u,
  it: /^(?:quanto costa(?: questo servizio)?|e gratis(?: questo servizio)?|qual e il prezzo del testamento|devo pagare per (?:il|un|questo) testamento|quanto costa (?:fare|scrivere|redigere) (?:un )?testamento|e gratis (?:fare|scrivere|redigere) (?:un )?testamento|(?:fare|scrivere|redigere) (?:un )?testamento e (?:gratis|gratuito))$/u,
  mt: /^(?:kemm (?:jiswa|tiswa)(?: dan| din)?|(?:dan|din) (?:huwa|hija) b xejn|kemm jiswa biex (?:naghmel|nikteb|inhejji) testment|huwa b xejn biex (?:naghmel|nikteb|inhejji) testment)$/u,
  nb: /^(?:hva koster det|hvor mye koster det|er det gratis|hva koster det a (?:lage|skrive|opprette) et testamente|er det gratis a (?:lage|skrive|opprette) et testamente)$/u,
  nl: /^(?:wat kost (?:het|dit)|hoeveel kost (?:het|dit)|is (?:het|dit) gratis|is het (?:maken|opstellen) van een testament gratis|is het gratis om een testament (?:te maken|op te stellen)|wat kost het om een testament (?:te maken|op te stellen))$/u,
  pl: /^(?:ile (?:to )?kosztuje|czy to jest (?:darmowe|bezplatne)|ile kosztuje (?:sporzadzenie|napisanie) testamentu|czy (?:sporzadzenie|napisanie) testamentu jest (?:darmowe|bezplatne))$/u,
  pt: /^(?:quanto (?:e que )?(?:isto |isso )?custa(?: isto| isso)?|(?:isto |isso )?e gratuit[oa]|quanto custa (?:fazer|redigir|preparar) um testamento|e (?:gratis|gratuito) (?:fazer|redigir|preparar) um testamento)$/u,
  sk: /^(?:kolko (?:to )?(?:stoji|bude stat)(?: (?:vytvorenie|spisanie|vyhotovenie) zavetu)?|je to (?:zadarmo|bezplatne)|kolko stoji (?:spisanie|vytvorenie|vyhotovenie) zavetu|je (?:spisanie|vytvorenie|vyhotovenie) zavetu (?:zadarmo|bezplatne))$/u,
  sv: /^(?:vad kostar det|hur mycket kostar det|ar det gratis|vad kostar det att (?:skriva|gora|uppratta) ett testamente|ar det gratis att (?:skriva|gora|uppratta) ett testamente)$/u,
  "zh-Hans": /^(?:这个|这|它)?(?:多少钱|要多少钱|收费吗|免费吗|(?:立|写|寫|制作|製作)(?:一份)?(?:遗嘱|遺囑)(?:要多少钱|多少钱|收费吗|免费吗|收費嗎|免費嗎))$/u,
  en: /^(?:how much does (?:it cost to (?:make|write|create) a will|(?:this|a) will cost)|is (?:it free to (?:make|write|create) a will|(?:making|writing|creating) a will free)|what is the (?:price|cost) of (?:the will|(?:making|writing|creating) a will)|is (?:this|the|your) service free|do i (?:have to|need to) pay for (?:a|the|this|my) (?:will|will kit))$/u,
};

export function directSubject(value,place) {
  const menuTopic=helpTopicForLabel(value);
  if(menuTopic)return menuTopic;
  const s=fold(value), found=questionSubjects(value);
  const definition=definedHelpTerm(s,currentLanguage());
  if(definition)return definition;
  if(place?.key==="DK" && (found.has("earlierWillChallenge") ||
      (found.has("witnessedWill") && found.has("willValidityDispute"))))return "danishWillChallenge";
  if(currentLanguage()==="zh-Hans" && /^(?:遗嘱执行人|遺囑執行人)(?:是)?(?:做什么(?:的)?|做什麼(?:的)?|职责是什么|職責是什麼)$/u.test(s))return "executorRole";
  if(/\b(?:edit|correct|change|revise)\b.*\b(?:my answers?|a name|my last answer|my choice|before downloading|before i download)\b/u.test(s))return "edit";
  if(/\b(?:willforfree|this site|this service|this chat|do you|can the site)\b.*\b(?:use ai|use artificial intelligence|send.*to ai|use my answers)\b/u.test(s))return "ai";
  if(/\b(?:no will|without (?:a |any )?will|intesta(?:cy|te)|sans testament|sin testamento|ohne testament|senza testamento|zonder testament|uden testamente|utan testamente|uten testament|ilman testamenttia|an erfðaskrar|sem testamento|ilma testamendita|bez zaveti|bez testamentu|bez oporuke|bez zavetu|bla testment)\b|没有遗嘱|没立遗嘱/u.test(s))return "intestacy";
  if(/\b(?:how old (?:must|do|should) i|am i old enough|minimum age|age to make a will)\b/u.test(s))return "age";
  if(/^how is my privacy protected$/u.test(s) ||
      currentLanguage()==="it" && /^come (?:viene|e) protetta la mia privacy$/u.test(s) ||
      currentLanguage()==="is" && /^er (?:þetta|þad)(?: spjall)? einkamal$/u.test(s) ||
      currentLanguage()==="pt" && /^(?:como (?:e )?protegida a minha privacidade|(?:(?:isto|isso) )?e privad[oa])$/u.test(s))return "privacy";
  if(/\b(?:privacy|private|data|passwords?)\b/u.test(s) && /\b(?:who (?:can |will )?(?:see|read)|do you|does (?:the|this)|sell|send|share|store|save)\b/u.test(s))return "privacy";
  if(found.has("tax") && found.has("expenses"))return "expenseTax";
  if(found.has("tax"))return "tax";
  if(found.has("expenses") || currentLanguage() === "is" &&
      /^hvad (?:fær|fa|ma) (?:skiptastjori(?:nn)?|skiptastjorar) (?:greitt|i þoknun)$/u.test(s))return "expenses";
  if(found.has("edit"))return "edit";
  if(found.has("aiHelp") || /\b(?:AI|IA|KI)\b/u.test(value) || /\b(?:uses?|involve|involves|using|ask|ask the|does|is) ai\b/u.test(s))return "ai";
  if(found.has("official") && (found.has("cost") || /\b(?:how much|combien|cuanto|wie viel|quanto|hoeveel|hvor meget|hur mycket|hvor mye|paljonko|hvad kostar|kui palju|kolik|ile|koliko|kolko|kemm)\b|多少钱/u.test(s)))return "cost";
  if(found.has("executor")){
    // A nominee living abroad and an asset abroad call for different advice.
    const residence = /\b(?:non ?resident|out of state|residency|(?:executor|liquidator|estate trustee)s? (?:have to |need to |who )?(?:live|lives|reside|resides) (?:in|here|abroad|elsewhere|outside|overseas))\b/u.test(s);
    const livingAbroad = found.has("international") &&
      (/(?:^| )(?:live|lives|living|reside|resides|vivre|habiter|resider|vivir|residir|wohnen|leben|vivere|abitare|wonen|bo|asua|bua|viver|morar|elada|zit|bydlet|mieszkac|zivjeti|byvat|jghix)(?: |$)|居住|住在/u.test(s));
    if((residence || livingAbroad) && !found.has("home") && !found.has("outside") && !found.has("business"))return "executorFit";
  }
  if(/\b(?:forces? me|makes? me sign|coercion|coerced into signing)\b/u.test(s))return "capacity";
  for(const key of ["capacity","lifetime","familyRights","international","debt","probate","custody","survival","outside","notesAdd"])if(found.has(key))return key;
  if(found.has("pet") && found.has("funeral"))return "personal";
  if(found.has("pet"))return "pet";
  if(found.has("funeral"))return "funeral";
  if(found.has("personal"))return "personalNotes";
  if(found.has("download"))return "download";
  if(place && (found.has("home") || /\b(?:property|apartment|land|house|cottage)\b/u.test(s)) && mentionsPropertyElsewhere(s,place))return "international";
  if(found.has("existing"))return /divorc|marri|separat|after (?:i move|moving)|remarr|mariage|matrimoni|scheidung|heirat|echtscheiding|trouwen|skilsm|avi[oó]ero|naimisiin|skilnad|hjonaband|casamento|lahutu|abiell|rozvod|snatek|rozwod|slub|vjen|sobas|zwieg|离婚|再婚|结婚/u.test(s)?"change":"existing";
  if(found.has("firstSigner") ||
      (found.has("sequence") && (found.has("signatureAction") || found.has("witness"))))return "signingOrder";
  if(found.has("witness"))return "witness";
  if(found.has("handwriting"))return "handwriting";
  if(found.has("signing"))return "signing";
  if(found.has("locationRules"))return "locationRules";
  if(found.has("childrenPlan"))return place?.key === "US-ME" ? "childrenPlan" : "guardian";
  if(found.has("guardian"))return "guardian";
  if(found.has("home"))return "home";
  if(found.has("identity"))return "id";
  if(found.has("privacyRequest") || currentLanguage()==="pl" && /^(?:(?:co opuszcza|jakie dane opuszczaja) moja przegladarke|co wychodzi z mojej przegladarki|co dzieje sie z moimi odpowiedziami)$/u.test(s) || s===fold(display("Who can see my answers?")))return "privacy";
  if(found.has("executor") && /\b(?:declines?|refuses?|unwilling|can t act|cannot act|who (?:can|should) (?:be|serve)|live abroad|lives abroad)\b/u.test(s))return "executorFit";
  if(found.has("executor") && /(?:executor.*(?:get paid|be paid|gets paid|charge for|paid for)|pay (?:the|my|an) executor)/u.test(s))return "expenses";
  if(found.has("giftRequest") && !found.has("charity"))return "individualGifts";
  if(found.has("charity") || /\b(?:specific gift|separate gift|conditional gift|physical gift)\b/u.test(s) ||
      currentLanguage()==="nl" && s===fold("Kan ik meer schenkingen of persoonlijke wensen toevoegen?"))return "gifts";
  if(/\b(?:match my id|legal name|middle name|nickname|name on my id|passport|birth certificate)\b/u.test(s))return "id";
  if(found.has("business") || businessWords.test(value))return "business";
  if(/\b(?:language|translation|translated|welsh|bilingual)\b/u.test(s) || s.includes(fold(display("Language"))) && currentLanguage()!=="en")return "edition";
  if(generalPriceQuestion[currentLanguage()]?.test(s))return "cost";
  if(found.has("cost") && (/\b(?:site|download|kit|willforfree|your service|this service|ce service|este servicio|dieser dienst|questo servizio|deze dienst|denne tjeneste|den har tjansten|este servico)\b/u.test(s) || /^(?:is (?:it|this)(?: really| actually)? free|how much (?:is it|does (?:it|this) cost)|do i (?:have to |need to )?pay|what does (?:it|this) cost)$/u.test(s)))return "cost";
  return null;
}
export function isGeneralTopicRequest(value) {
  const s=fold(value);
  return /\b(?:explain|which (?:help )?topic|topics? (?:first|to start)|tell me about|where (?:do|should) (?:i|we|\w+) start|how does (?:it|this|the site) work)\b/u.test(s) ||
    /^(?:what (?:is|are)|what s|who is) (?:an? |the )?(?:executor|beneficiary|witness|guardian|trustee|residue|will kit|privacy|gifts?)$/u.test(s) ||
    /(?:expliqu|explic|erklar|spieg|uitleg|forklar|forkla|selit|utskyr|selgit|vysvet|wyjasn|objas|spjega|解释|说明)/u.test(s);
}
// Only a request to choose a help topic can benefit from a remote ranking.
// A mention of multiple legal subjects, even after "please explain", needs its own prepared answer.
export function isTopicChoice(value) {
  const s=fold(value);
  return /\b(?:which (?:help )?topic|where (?:do|should) .*start|(?:topic|topics) .*start with|which .*first)\b/u.test(s) ||
    /(?:quel sujet|que tema|welches thema|quale argomento|welk onderwerp|hvilket emne|vilket amne|mista aiheesta|hvada efni|qual (?:o )?tema|millisest teemast|kterym tematem|ktorego tematu|kojom temom|ktorou temou|liema suggett|哪个主题|哪一项.*先)/u.test(s);
}
