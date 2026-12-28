import {earlierQuestions, careQuestions, petTerms, canTransferPets, transfer, organizationQuestions, orgItem, orgCash, orgFit, orgTerms, skipped, deferred, orgAdvice, questionToDiscuss, retainedCheckRows, skipEffect} from "./planning.js";
import {answerClarification, ownershipContext, unnamedPerson, describedWill, describesDepiction, keepsakeIssue, describesWorkEquipment, disclosesPressure, introducedName, includesNameCondition, keepsakeDescription, localWordingIssue, makerConcern, noteConcern, recipientClarification, representsSomeoneElse} from "./local-wording.js";
import {looksLikeQuestion,localControl} from "./help-language.js";
import { currentCopy, captureWording, currentLanguage, languages, parseWholeAmount, display, restoreWording, sentence, translatedList, wording } from "./locale.js";
import { californiaSpouseChoice, offersSurvival, partnerResidue, refusalToBackup, residueRefusalKey, survivalHelp, texasChildlessSpouseGift, texasResidueChoices } from "./survival.js";
import { noBusiness, ownsBusiness, soleHeirBusiness } from "./business.js";
import { interviewCards, namedHeirs, coveredLater, friendlyValue, homeAgeHelp, YES } from "./interview-copy.js";
import { currentChecks, ownChoicesHelp, priorSpouseHeirsPrompt, undividedEstatePrompt } from "./suitability.js";
import { estonianRevival, jointWillRules, isMaineCourtReferral, limitsAppointiveProperty, maineChoicePrompt, maineEarlierChoice, mainePaperChoices } from "./procedures.js";
import { printableName } from "./characters.js";
import { eligibleAdultName } from "./executor-residence.js";
import { businessItemAdvice, giftNameAdvice, texasGiftNameLimit, itemConfirmationIds, ordinaryGifts, giftCurrency, confirmCash, cashApprovals, giftIdentity, earlierGiftIdentity, extraQuestions, needsAdvice, giftList, itemIdentity, itemOwnershipIssue, doneGifts, finishNotes, bespoke, differentTerms, noExtra, item, cash, adviceOption, correctCash, cancelAdvice, adviceForPatterns, giftRequestPatterns, recordedGiftReference } from "./extras.js";
import { hasSensitive } from "./flow.js";
import { profile, validPlace, copyByHand } from "./markets.js";
import { benefitsQuestion, supportQuestion, estateConcerns, ctChoices } from "./estate-planning.js";

const yes = ["Yes, all apply", "No or unsure"];
const options = (id, label, prompt, values) => ({ id, label, prompt, values });
const name = (id, label, prompt, optional = false) => ({
  id,
  label,
  prompt,
  kind: "name",
  optional,
  values: optional ? ["Leave open"] : [],
});
const familyYes = "I have children or grandchildren";
const texasIdentities = ["maker","alsoKnown"];
const texasAlternateCapacityError = "The bilingual Texas form has room for eight alternate beneficiaries. Your names have been kept. Choose English for ten spaces, or review your list.";

export function texasAlternates(language) {
  const max = language === "es" ? 8 : 10;
  return {
    id: "txAlternates",
    kind: "names",
    texasConflicts: texasIdentities,
    max,
    label: "Who inherits as a backup",
    prompt: sentence("If your spouse does not live 30 days after you, who should share the residue equally? Enter up to {0} full names.", max),
    values: [],
  };
}
const check = (id, label, prompt) => options(id, label, prompt, yes);
const relativeChecks =
  "I have no spouse or partner, descendants of any generation, living parents or other surviving ancestors, dependants or outstanding family support obligations. My property and permanent home are here.";
export function hasFamilyGift(answers) {
  return ["Partner, then children", "Children first"].includes(
    answers.household,
  );
}
export function questions(p, answers = {}) {
  const list = baseQuestions(p, answers);
  if (p.legacy && !["professional", "planning"].includes(p.route)) {
    // A previous affirmative belongs to the prompt the user actually saw. Read back all current eligibility and fit statements.
    const assertions = list
      .filter((q) => q.values === yes && q.id !== "legacyConsent")
      .map((q) => q.prompt);
    list.push(
      check(
        "legacyConsent",
        "Updated interview",
        sentence("This file comes from an earlier interview. Confirm each current statement again before using your saved choices. {0}", wording(assertions.join(" "))),
      ),
    );
  }
  const blank=["fixed","statutory"].includes(p.route);
  const wishes=[...careQuestions(p,answers),...(blank?[]:extraQuestions(p,answers)),...organizationQuestions(p,answers,ordinaryGifts(answers),giftCurrency(p),confirmCash,p.archivedGiftIdentity || giftIdentity)];
  // New screens never inherit the answer to a former bundled question. A
  // returning visitor keeps later answers and must complete each new check.
  const riskChecks = ["planning","professional"].includes(p.route) ? [] : [
    ...(blank ? [check("blankAssets","Estate",sentence("Do you own any assets outside {0}?",wording(p.name)))] : []),
    check("benefitCheck", "Income and asset limits", benefitsQuestion),
    check("giftSupport", "Managing an inheritance", supportQuestion),
  ].map(q=>({...q,supplementalCheck:true,independentCheck:true,planStep:blank}));
  if (blank) {
    const planningQuestions = [...earlierQuestions(answers), ...riskChecks, ...wishes];
    if (p.key === "US-ME" && p.route === "statutory") {
      const choices = [...mainePaperChoices];
      if (answers.mainePaperChoice === maineEarlierChoice) choices.push(maineEarlierChoice);
      choices.push("No or unsure");
      planningQuestions.unshift({
        ...options("mainePaperChoice", "Maine statutory family will", maineChoicePrompt, choices),
        planStep: true,
      });
    }
    return planningQuestions;
  }
  if (riskChecks.length) list.splice(list.findIndex(q=>q.id==="estateScope")+1,0,...riskChecks);
  // These end-of-interview checks do not select other questions. An earlier
  // saved interview can keep later answers, but no kit may skip a new check.
  const confirmations = currentChecks(p, answers, check).map(q=>({...q,supplementalCheck:true}));
  const all=[...earlierQuestions(answers), ...list, ...wishes, ...(needsAdvice(answers) ? confirmations.filter(q => Object.hasOwn(answers,q.id)) : confirmations)];
  if (p.key==="US-TX" && p.route==="official") {
    // The form asks for the maker's other name after several appointments,
    // but before additional beneficiaries. Check both directions on edits.
    const people=all.filter(q=>q.kind==="name" || q.kind==="names");
    const roles=people.map(q=>q.id).filter(id=>!texasIdentities.includes(id));
    for(const q of people)q.texasConflicts=texasIdentities.includes(q.id)
      ? [...roles,...texasIdentities.filter(id=>id!==q.id)] : texasIdentities;
    for(const q of wishes)if(q.kind==="item")q.texasItem=true;
  }
  return all;
}
function baseQuestions(p, answers) {
  if (["fixed","statutory"].includes(p.route)) return [];
  if (p.route === "professional" || p.route === "planning") {
    const appointment = p.route === "professional";
    return [
      check(
        "appointment",
        "Your download",
        appointment
          ? "This kit contains notes for your local will appointment. Your will is completed through the local procedure. Would you like to prepare those notes?"
          : "This location has a planning kit. It records your wishes for a future will. There is no will to sign in this kit. Would you like to prepare your notes?",
      ),
      {
        id: "maker",
        label: "Your name",
        kind: "noteName",
        values: [],
        prompt:
          "What name would you like on your private notes? You can use your own script.",
      },
      {
        id: "wishes",
        label: "What matters to you",
        kind: "notes",
        values: [],
        prompt:
          "What would you like to arrange or ask about? You can describe beneficiaries, family, property or anything you want to remember. Leave out passwords and account numbers.",
      },
    ];
  }
  const list = [
    check(
      "eligible",
      "Making this will",
      translatedList(["Are you making this will for yourself?",sentence("Is {0} your permanent home, and are you at least {1}?",wording(p.name),p.minimum),"You understand what you own and who depends on you. You can read and understand the whole will in the language in which you will sign it, and you can sign it yourself."]," "),
    ),
    options("businessOwnership", "Business ownership", "Do you own all or part of a business?", [noBusiness, ownsBusiness, "I’m unsure"]),
    ...(answers.businessOwnership === ownsBusiness ? [
      check("businessTransfer", "What can pass through your estate",
        "Have you checked who owns the business assets and what can pass through your estate, including any sale proceeds, under local rules and any business agreements?"),
      check("businessWishes", "Who inherits your business interest",
        p.key === "SK" && !p.legacySlovakBackup ? soleHeirBusiness : "Do you want whatever your estate receives from the business to follow the same beneficiaries, shares and backup choices as the rest of your estate, with no separate business will, gift or management instruction?"),
    ] : []),
    check(
      "estateScope",
      "Estate",
      translatedList([sentence("Do you own any assets outside {0}?",wording(p.name)),...estateConcerns]," "),
    ),
  ];
  if (p.country === "CA")
    list.push(
      check(
        "localLaw",
        "Applicable law",
        "Does ordinary provincial or territorial law apply to your estate? Choose “No or unsure” if your estate may include property on a First Nations reserve or fall under a different legal system.",
      ),
    );
  if (p.country === "SG")
    list.push(
      check(
        "localLaw",
        "Applicable law",
        "Is this a non-Muslim estate dealt with under Singapore civil law, with CPF nominations addressed separately?",
      ),
    );
  if (p.country === "US")
    list.push(
      check(
        "localLaw",
        "Applicable law",
        "Will ordinary state law govern all the property covered here, with no land held in trust by the United States for a Tribe or an individual Native American and no other special inheritance rules?",
      ),
    );
  if (p.route === "official") {
    if (p.region === "TX") {
      list.push(
        options("marriage", "Marital status", "Which describes you today?", [
          "Married, spouse living",
          "Single, widowed or divorced",
          "None of these",
        ]),
      );
      list.push(
        options(
          "descendants",
          "Children or grandchildren",
          "Do you have children or grandchildren? Include adopted children and grandchildren through a child who died. If your only living descendants are great-grandchildren or a later generation, choose “I’m not sure”.",
          [familyYes, "No children or grandchildren", "I’m unsure"],
        ),
      );
      const married = answers.marriage === "Married, spouse living",
        children = answers.descendants === familyYes;
      if (married || children) {
        const target =
          married && children
            ? "your spouse, children or grandchildren"
            : married
              ? "your spouse"
              : "your children or grandchildren";
        list.push(
          check(
            "giftFit",
            "Court form fit",
            sentence("The court designed this form for people who want their property and money to go to {0}. Is that what you want? The court form itself sets out the available choices.", wording(target)),
          ),
        );
      }
    }
    list.push(
      name(
        "maker",
        "Your legal name",
        p.key === "US-CA" ? "What’s your full legal name?" : "What is your full legal name, exactly as you want it on the court form?",
      ),
      name(
        "executor",
        "First choice of executor",
        "Who is your first choice of executor? Enter their full legal name.",
      ),
      name(
        "alternate",
        "Backup executor",
        "Who is your backup executor? You may leave this blank.",
        true,
      ),
    );
    if (p.region === "TX" && answers.marriage === "Married, spouse living")
      list.push(
        name(
          "spouse",
          "Spouse",
          "What is your living spouse’s full legal name?",
        ),
      );
    if (
      p.region === "TX" &&
      answers.marriage === "Single, widowed or divorced" &&
      answers.descendants === "No children or grandchildren"
    )
      list.push(
        name(
          "recipient",
          "First residue beneficiary",
          "Who is the first person you want to name in section 2, which divides the residue equally among the listed survivors? You can name further beneficiaries in the chat.",
        ),
      );
    if (p.key === "US-CA") {
      list.push(
        options(
          "caBalance",
          "Balance of your estate",
          "Which paragraph 5 choice should receive the balance of your estate? You must sign exactly one corresponding box on the printed will.",
          [
            "1 · Registered spouse or partner, then descendants",
            "2 · Descendants only",
            "3 · One named person",
            "4 · Two to four named people",
          ],
        ),
      );
      if (answers.caBalance?.startsWith("3"))
        list.push(
          name(
            "oneAdult",
            "Residue beneficiary",
            "What is the full name of the person for paragraph 5, choice three?",
          ),
        );
      if (answers.caBalance?.startsWith("4"))
        list.push({
          id: "multiple",
          label: "People sharing the residue",
          prompt:
            "Who should share equally? Enter two to four distinct full names, separated by commas.",
          kind: "names",
          min: 2,
          max: 4,
          values: [],
        });
      if (answers.caBalance?.startsWith("1"))
        list.push(
          check(
            "caRegistered",
            "Registered relationship",
            "Is this your spouse or a domestic partner registered with the California Secretary of State?",
          ),
        );
      if (answers.caBalance?.startsWith("2"))
        list.push(
          check(
            "caDescendants",
            "Descendants",
            "Do you have descendants whom you intend this choice to benefit?",
          ),
        );
      list.push(
        name(
          "familyGuardian",
          "Guardian for minor children",
          sentence("Whom would you nominate to care for a child of yours who is under 18 and has no living parent when you die? Enter that person’s full name or choose “{0}”.", wording("Skip this")),
          true,
        ),
        name(
          "custodian",
          "Custodian for younger beneficiaries",
          sentence("Do you want to name a custodian under paragraph 7? Enter their full name, or choose “{0}”.", wording("Skip this")),
          true,
        ),
      );
      if (answers.custodian && answers.custodian !== "Leave open")
        list.push(
          options(
            "custodyAge",
            "Age to receive property",
            "At what age, from 18 to 25, should the recipient receive the property?",
            Array.from({ length: 8 }, (_, i) => String(i + 18)),
          ),
        );
    }
    if (p.key === "US-TX" && answers.descendants === familyYes) {
      list.push(
        options(
          "txLiving",
          "Identifying descendants",
          "Are all of your children living, and do you have one to seven living children?",
          [
            "Yes, list them now",
            "I will complete the descendant details on the court form",
          ],
        ),
      );
      if (answers.txLiving === "Yes, list them now")
        list.push({
          id: "formChildren",
          label: "Living children",
          kind: "names",
          max: 7,
          values: [],
          prompt:
            "Enter each living child’s full name, separated by commas. Include children born to or adopted by you.",
        });
      list.push(
        name(
          "familyGuardian",
          "Guardian nomination",
          "Who would you choose to look after your children if a guardian is needed?",
          true,
        ),
      );
    }
    list.push(
      check(
        "formFinish",
        "Completing the form",
        p.key === "US-CA" ? "Will you read the entire form and follow its signing instructions?" : "Will you read the complete court form and follow its signing instructions? You can make your remaining simple choices in this chat or explicitly choose to finish optional provisions in the PDF.",
      ),
    );
    if (p.key === "US-CA") {
      list.push(
        options(
          "caExtras",
          "Specific gifts",
          "For now, should your residence, personal effects and cash follow the balance in paragraph 5, or will you fill other gift boxes yourself? Later, you can add up to five cash gifts in this chat.",
          [
            "Use my balance choice for everything",
            "I will add specific gifts in the court PDF",
          ],
        ),
        options(
          "caBond",
          "Executor bond",
          "Paragraph 9 lets you sign a box to waive an executor’s bond. Which instruction should your signing checklist include?",
          ["Leave the bond box unsigned", "Sign the box to waive bond"],
        ),
      );
    } else {
      list.push(
        name(
          "alsoKnown",
          "Other name you regularly use",
          "What other name, if any, do you regularly use? Choose Leave open if you do not use one.",
          true,
        ),
      );
      if (
        answers.marriage === "Married, spouse living" &&
        answers.descendants === "No children or grandchildren"
      ) {
        list.push(texasAlternates(p.documentLanguage || currentLanguage()));
      }
      if (answers.recipient) {
        list.push(
          options(
            "txAdditional",
            "Other residue beneficiaries",
            "Should anyone share the residue equally with the person you named?",
            ["Only the person I named", "Add more names"],
          ),
        );
        // In an edited draft, keep existing co-beneficiaries while the
        // visitor answers the sharing question again for the new first name.
        if (answers.txAdditional === "Add more names" ||
            (!Object.hasOwn(answers,"txAdditional") && Array.isArray(answers.txOthers)))
          list.push({
            id: "txOthers",
            kind: "names",
            max: 7,
            label: "Additional residue beneficiaries",
            prompt:
              "Give up to seven other full names, separated by commas. The surviving people listed share equally.",
            values: [],
          });
      }
      if (
        answers.marriage === "Married, spouse living" &&
        answers.descendants === familyYes
      )
        list.push(
          options(
            "txChoice",
            "Residue instruction to sign",
            texasResidueChoices,
            ["Choice 1 · Spouse first", "Choice 2 · Children first"],
          ),
        );
      list.push(
        options(
          "txSpecific",
          "Specific gifts",
          "For now, should section 2 cover everything, or do you want to fill additional section 3 gift boxes yourself? Later, you can add up to eight gifts in this chat.",
          [
            "Use section 2 for everything",
            "I will enter separate gifts in the court PDF",
          ],
        ),
      );
    }
    return list;
  }
  if (p.parentPlan) {
    const english = p.country === "GB";
    list.push(
      options(
        "household",
        "Family plan",
        "Who should inherit what remains? For children, this plan uses equal family shares and holds a minor’s share to 18.",
        [
          "One adult beneficiary",
          "Partner, then children",
          "Children first",
          "Another situation",
        ],
      ),
    );
    if (hasFamilyGift(answers)) {
      const partnerFirst = answers.household === "Partner, then children";
      list.push(
        check(
          "familyFit",
          "Family circumstances",
          partnerFirst
            ? (english ? "Are you together with your named spouse or registered civil partner, all your living children are shared and none have died, and there are no competing support or property claims? All must apply." : "Are you together with your spouse or partner, are all your children living and shared between you, and do you have no former partner, other dependant or competing support claim? A minor child’s share is held to age 18.")
            : "Do you have no spouse or partner, all your children are living, and there are no other dependants, outstanding support obligations or disputed family arrangements? This option gives the residue directly to your children’s family branches.",
        ),
        ...(partnerFirst
          ? [
              name(
                "partner",
                "Spouse or partner",
                "What is your spouse or partner’s full legal name?",
              ),
            ]
          : []),
        {
          id: "children",
          label: "Your children",
          prompt:
            "Enter the full names of all your living children, one per line or separated by commas.",
          kind: "names",
          values: [],
        },
        name(
          "care",
          "Person to care for the children",
          "Who would you appoint to look after any minor children if your appointment can take effect? Enter a full legal name or leave this open.",
          true,
        ),
        name(
          "trustee",
          english ? "First children’s trustee" : "Children’s trustee",
          "Who should manage any child’s share until age 18? Enter a trusted adult’s full name. This can be a different person from the caregiver.",
        ),
      );
      if (english) list.push(name("coTrustee","Second children’s trustee","Name a different adult to serve as co-trustee of a minor’s share. Your chosen trustees will manage the inheritance together. A guardian’s role is separate."));
    } else
      list.push(
        check(
          "familyFit",
          "Family circumstances",
          "Do you have no spouse or partner or descendants of any generation, and nobody entitled to depend on you for support? This route leaves the whole residue to one adult.",
        ),
      );
  } else
    list.push(
      check(
        "familyFit",
        "Family circumstances",
        sentence("This simple gift is available if all of these are true: {0} Is that accurate for you?", wording(p.civil ? relativeChecks : "I have no spouse or partner, descendants of any generation, dependants or outstanding family support obligations. My property and permanent home are here.")),
      ),
    );
  list.push(
    name(
      "maker",
      "Your legal name",
      "What is your full legal name? Use the name you want on your will.",
    ),
    {
      id: "town",
      label: "Home municipality",
      kind: "town",
      prompt:
        "In which town, city or municipality do you live? A street address is unnecessary.",
      values: [],
    },
  );
  if (!p.civil)
    list.push(
      name(
        "executor",
        p.key === "CA-QC" ? "Liquidator" : "Executor",
        eligibleAdultName,
      ),
      name(
        "alternate",
        p.key === "CA-QC" ? "Backup liquidator" : "Backup executor",
        "Who should take over if your first choice cannot serve? Enter a different adult’s name, or leave open.",
        true,
      ),
    );
  if (p.key==="US-CT" && p.route==="paper") {
    for (const {id,prompt,detail} of ctChoices)
      list.push({...options(id,prompt,prompt,["No","Yes","I’m unsure"]),lines:[detail],supplementalCheck:true,independentCheck:true});
  }
  if (!hasFamilyGift(answers))
    list.push(
      name(
        "recipient",
        "First beneficiary",
        "Which adult should receive the rest of your estate after debts, expenses and any separate gifts? Enter their full legal name.",
      ),
    );
  // Earlier Slovak interviews offered a named substitute. Keep that field readable only when migrating those answers to notes.
  if (p.key !== "SK" || p.legacySlovakBackup) list.push(
    name(
      "backup",
      "Backup beneficiary",
      answers.household === "Partner, then children"
        ? "Which adult should inherit if neither your partner nor any of your children or their descendants survives you?"
        : answers.household === "Children first"
          ? "Which adult should inherit if none of your children or their descendants survives you?"
          : refusalToBackup.has(p.key) ? "Who inherits as a backup"
          : "Which different adult should inherit if your first beneficiary dies before you? Enter their full legal name.",
    ),
  );
  list.push(
    check(
      "intent",
      "Final choices",
      sentence("Are you satisfied with those gifts, and do you understand that if no one entitled to the residue survives, local intestacy law applies to that residue? {0}", wording(survivalHelp(p))),
    ),
  );
  if (p.country === "NZ")
    list.push(
      check(
        "localLaw",
        "Applicable law",
        "Is all the property covered here outside Māori freehold land, with no special succession or land rules affecting your estate?",
      ),
    );
  if (p.handOption) {
    list.push(
      options(
        "execution",
        "How you will make the will",
        p.key === "CA-NU" ? "How will you make and sign your will?" :
          sentence("How would you like to complete your will in {0}? This printed route uses two witnesses together. For a handwritten will, you personally write every word and sign it at the end.", wording(p.name)),
        ["Print and sign with two witnesses", copyByHand],
      ),
    );
  }
  if (answers.household === "Partner, then children") {
    list.push(
      check(
        "partnerOutright",
        "What you leave to your partner",
        sentence("{0} Is that the result you want?", wording(partnerResidue)),
      ),
    );
  }
  return list;
}
const normalize = (s) =>
  s.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("en");
// Compare equivalent printed punctuation while retaining the visitor’s spelling in the will.
const nameIdentity = value => normalize(value)
  .replace(/[‘’ʼ]/gu, "'").replace(/ *\p{Pd} */gu, "-")
  // J.P.Reed, J.P. Reed and J. P. Reed use the same initials. A name
  // such as JP or a period inside a longer word remains distinct.
  .replace(/(^|[ -])(?:\p{L}\p{M}*\.)+(?=\p{L})/gu, run => run.replaceAll(".", ". "))
  // A terminal period on a name, suffix or initial does not identify
  // another person. Keep word boundaries and the actual suffix (Jr vs Sr).
  .replace(/ *\.+(?= |$)/gu, "").trim();
const undecided =
  /^(?:no(?: one)?|none|skip|help|yes|unknown|undecided|not sure|nobody|myself|my (?:sister|brother|spouse|wife|husband)|leave open|i don[’']t know)$/i;
const wholeAmountError = "Enter a positive whole amount up to 999,999, without a currency sign.";
export function amountRangeHint(raw) {
  return typeof raw === "string" && /^\d[\d., ]*$/u.test(raw.normalize("NFKC").trim()) ? wholeAmountError : "";
}
export function sensitive(s) {
  return typeof s === "string" && hasSensitive(s);
}
// Personal roles and the separate organization-gift fields use different
// validators. Reject explicit organization designations in personal names.
const organizationDesignations = [
  "association|foundation|charitable trust|registered charity|charitable organi[sz]ation|nonprofit organi[sz]ation",
  "asociaci[oó]n|associaç[aã]o|assoċjazzjoni|associazione|fondation|fondazione|fundaci[oó]n|fundaç[aã]o|fondazzjoni",
  "vereniging|stichting|coöperatie|stiftung|(?:eingetragener )?verein|nadace|nadácia|(?:zapsaný )?spolek|(?:občanské )?sdružení|(?:občianske )?združenie",
  "fundacja|stowarzyszenie|zaklada|udruga|fonden|stiftelse|stiftelsen|forening(?:en)?|förening(?:en)?",
  "sihtasutus|mittetulundusühing|mtü|säätiö|yhdistys|góðgerðarsamtök|góðgerðarfélag|félag|samtök|stofnun|għaqda",
].join("|");
const organizationPrefix = new RegExp(
  "^(?:(?:the|la|le)\\s+|l[’'])?(?:"+organizationDesignations+")(?:[\\s\\p{Pd}]|$)", "iu",
);
const organizationSuffix = new RegExp(
  "(?:^|[\\s\\p{Pd}])(?:"+organizationDesignations+
  "|trust company|charity|corporation|incorporated|inc|ltd|llc|limited|g?gmbh|ehf|e\\.\\s*v|s\\.r\\.l|sp\\. z o\\.\\s*o)\\.?$", "iu",
);
const chineseOrganizationSuffix = /(?:基金[会會]|信[托託]基金|(?:协|協)[会會]|(?:学|學)[会會]|公司|合作社|[银銀]行)$/u;
function cleanName(value) {
  const v = value
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ");
  const designation = v.normalize("NFKC");
  if (
    !v ||
    v.length > 64 ||
    undecided.test(v) ||
    organizationPrefix.test(designation) ||
    organizationSuffix.test(designation) ||
    chineseOrganizationSuffix.test(designation) ||
    !/^[\p{L}][\p{L}\p{M} .’'\p{Pd}]*$/u.test(v) ||
    /\b(?:and|or|not sure|someone|everyone|want|would|give|leave|i have|do not|i am)\b/i.test(
      v,
    )
  )
    return null;
  if (/^(?:my|our|their|the|his|her)\s/i.test(v) || /^(?:(?:eldest|oldest|youngest|older|younger|step|grand|only|adult|first|second)[ -]*)*(?:sister|brother|daughter|son|mother|father|mom|mum|dad|spouse|partner|wife|husband|aunt|uncle|niece|nephew|cousin|friend|children|child|beneficiary|executor|trustee|guardian)(?:\b|$)/i.test(v) ||
      /\b(?:if|unless|when|whenever|until|after|before|provided|otherwise|conditional|subject to|on condition|only for|as (?:a |the )?(?:trustee|guardian|executor|custodian|agent)|in trust|on behalf of|for the benefit of|turns|at age|graduat(?:es?|ing|ion)|equally|instead|must|shall|should)\b/i.test(v)) return null;
  return v;
}
export const pressurePause = "A will must express your own free choice. If someone is pressuring you, stop here and speak privately with someone you trust or a local legal service.";

const itemErrors = {
  item: "This gift is for one personal item you own outright. For conditions, shared property or other arrangements, use local advice.",
  ownership: "This sounds like an item with a loan, a lease or another owner. This gift is only for an item you own outright. You can save the exact wording as a note or choose a different gift.",
  reword: "Your description seems to include conditions or more than one item. Describe just one keepsake. Reword the description or keep a note of the request to discuss with a local adviser.",
  ineligible: "This gift is for a personal keepsake only. Seek local advice about land, animals, finances or conditions.",
  identifying: "Give just the identifying words for one physical keepsake. Use local advice for property, instructions or conditions.",
};
const timedRecipient = "Enter just the recipient’s name. If the timing, role or condition matters, keep the exact request for local advice.";
const charityNameError = id => /^orgName\d+$/.test(id) ? orgAdvice
  : "Enter the verified charity name as it must appear. If it cannot be entered exactly, use the PDF or local advice.";

export function pendingClarifications(state, fields) {
  const pending = [];
  for (const q of fields) {
    const value = state.answers[q.id];
    if (!value || value===skipped || !["name","names","item"].includes(q.kind)) continue;
    // A draft can predate a blocking rule. Return to a conflicting name or
    // purchase before presenting any question that could imply it is valid.
    if (q.kind==="item" && !answerClarification(q,value)) continue;
    const parsed = readAnswer(q,Array.isArray(value)?value.join(","):value,state.answers);
    if (!parsed.value) return [{id:q.id, correction:parsed.error || parsed.reason || "Please check the answers in the chat."}];
    const check = parsed.clarification;
    if (check && state.clarifications?.[q.id] !== check.proof) pending.push({id:q.id,...check});
  }
  return pending;
}

export function readAnswer(q, raw, answers = {}, seenItems = null, compareName = nameIdentity) {
  const result = parseAnswer(q,raw,answers,seenItems,compareName);
  if (q.texasConflicts && q.giftField === "extraRecipient" && result.value?.length > texasGiftNameLimit(answers))
    return {advice:result.value,error:giftNameAdvice};
  if (q.kind === "item" && result.value && answers.businessOwnership === ownsBusiness && describesWorkEquipment(result.value))
    return {advice:result.value,error:businessItemAdvice};
  const clarification = answerClarification(q,result.value);
  if (clarification) return {...result,clarification};
  return result;
}
// Apply the existing input checks to saved answers too. Previously accepted
// work equipment remains editable and forces a notes kit in wishesProfile.
function parseAnswer(q, raw, answers, seenItems = null, compareName = nameIdentity, enteringOrPreparing = true) {
  const validInput = typeof raw === "string" && raw.length <= 650 && Boolean(raw.trim());
  const privateInput = validInput && sensitive(raw);
  if (privateInput && disclosesPressure(raw)) return { stop:true, reason:pressurePause };
  if (!validInput || privateInput)
    return {
      error: (q.kind === "amount" && amountRangeHint(raw)) ||
        "Enter a brief answer without account numbers, passwords or contact details.",
    };
  const answer = raw.trim();
  const v = q.kind === "name" || q.kind === "noteName" ? introducedName(answer, {ownNameOnly: q.id === "maker"}) ?? answer : answer;
  // Earlier drafts can contain a relationship in a different language. Retain
  // the original entry only while editing, even after switching to that language.
  // In a list the other entries must still pass their own wording checks.
  let wordingIssue=localWordingIssue(v,q.kind,{specific:true,editingDraft:!enteringOrPreparing});
  if (!enteringOrPreparing && wordingIssue === "name" && (q.kind === "name" || q.kind === "names")) {
    const entries=q.kind==="names" ? v.split(/[,;，、；\n]+/u) : [v];
    if (entries.some(unnamedPerson) && entries.every(x=>unnamedPerson(x)||!localWordingIssue(x,"name",{specific:true,editingDraft:true})))
      wordingIssue="";
  }
  const issue = enteringOrPreparing && wordingIssue !== "pressure" &&
    ["name","names","charity"].includes(q.kind) && includesNameCondition(v)
    ? "name-condition" : wordingIssue;
  if (issue==="pressure" || (v !== answer && disclosesPressure(answer))) return { stop:true, reason:pressurePause };
  if(q.id==="maker" || q.id==="eligible" || ["name","names","town","charity","item","notes"].includes(q.kind)){
    const maker=q.id==="maker" || q.id==="eligible";
    const entries=q.kind==="names"?v.split(/[,;，、；\n]+/u).flatMap(s=>[s,introducedName(s)||s]):[answer,...(v!==answer?[v]:[])];
    const concern=q.kind==="notes"?noteConcern(answer):entries.map(s=>makerConcern(s,maker)).find(Boolean);
    if(concern){
      if(q.kind==="noteName")return {error:"Enter one person’s full name so the will clearly identifies them."};
      return {stop:true,reason:concern==="age"?homeAgeHelp:concern==="ability"?"Can you read, understand and sign the will yourself?":ownChoicesHelp,eligibility:concern};
    }
    if(q.kind!=="notes" && entries.some(describedWill))return {error:"Enter one person’s full name so the will clearly identifies them."};
  }
  if (!v) return {error:"Enter one person’s full name so the will clearly identifies them."};
  // Previously accepted drafts must remain editable. Never issue a new
  // document using a relationship as the beneficiary or appointee.
  if (enteringOrPreparing && (q.kind === "name" || q.kind === "names") &&
      v.split(/[,;，、；\n]+/u).some(entry=>unnamedPerson(introducedName(entry) ?? entry)))
    return {error:"Enter one person’s full name so the will clearly identifies them."};
  if(q.optional && normalize(v)==="leave open")return {value:"Leave open"};
  if(v===skipped || (v===deferred && !q.values?.includes(deferred)))return {error:"Please check the answers in the chat."};
  if (q.kind === "name" && representsSomeoneElse(v, {makerField: q.id === "maker"})) {
    if (q.id === "maker") return {stop:true, reason:ownChoicesHelp};
    return {error:"Enter a full legal name only. If you want to set a condition, use local advice."};
  }
  if(["name","names","town","noteName"].includes(q.kind) && v.split(/[,;，、；\n]+/u).some(part=>looksLikeQuestion(part,q.kind) || localControl(part)))
    return {error:"Choose the answer that fits. You can also ask a question."};
  if (issue==="name-condition" && (q.giftField === "extraRecipient" || /^orgName\d+$/.test(q.id) && q.kind==="charity"))
    return {advice:v,error:timedRecipient};
  if (issue==="name" || issue==="name-condition") {
    if (q.kind === "charity") return {error:charityNameError(q.id)};
    if (q.kind === "name" && issue === "name" && recipientClarification(v))
      return {error:"Enter one person’s full name so the will clearly identifies them."};
    return {error:"Enter a full legal name only. If you want to set a condition, use local advice."};
  }
  if (Object.hasOwn(itemErrors, issue)) return {advice:v,error:itemErrors[issue]};
  if (q.kind === "item" && enteringOrPreparing && !describesDepiction(v)) {
    const conflict = keepsakeIssue(v,itemIdentity);
    if (conflict) return {advice:v,error:itemErrors[conflict]};
  }
  if (q.giftField === "extraRecipient" || /^orgName\d+$/.test(q.id) && q.kind==="charity") {
    const phrase = v.normalize("NFKC").replace(/\s+/g," ");
    const terms = /\b(?:if|unless|when|whenever|until|after|before|provided|providing|otherwise|conditional|subject to|on condition|only (?:for|at|when|on)|as (?:a |the )?(?:trustee|guardian|executor|custodian|agent)|in trust|on behalf of|for the benefit of|turns|at age|graduates?|graduating|divid(?:e|ed)|equally|instead|must|shall|should)\b/i;
    if (terms.test(phrase))
      return { advice:v, error:timedRecipient };
    const relative = /^(?:my|our|the|his|her|their)\b|^(?:(?:eldest|oldest|youngest|older|younger|step|grand|only|adult|first|second)[ -]*)*(?:sister|brother|daughter|son|mother|father|mom|mum|dad|spouse|partner|wife|husband|aunt|uncle|niece|nephew|cousin|friend|children|child|beneficiary|executor|trustee|guardian)(?:\b|$)/i;
    if (q.kind==="name" && relative.test(phrase))
      return { error:"Use the person’s actual name. A relationship such as “my sister” alone does not identify the recipient." };
  }
  // The PDF text and editable forms retain the Unicode string but not
  // mark positioning. An accent remaining after composition can print on
  // the next letter. Keep older drafts readable without issuing that will.
  const unpositioned = enteringOrPreparing && /\p{M}/u.test(v.normalize("NFC"));
  if ((q.giftField === "extraRecipient" && (unpositioned || !printableName(v.normalize("NFC")))) ||
      (unpositioned && ["item","charity"].includes(q.kind)))
    return { advice: v, error: giftNameAdvice };
  if (
    ["name", "names", "town"].includes(q.kind) &&
    (unpositioned || !printableName(v.replace(/[,;，、；\n]/g, " ").normalize("NFC")))
  )
    return {
      stop: true,
      reason:
        "Our PDF cannot print that spelling faithfully. Keep the original spelling and use the local option for making a will shown below. Do not change the spelling to fit this tool.",
    };
  if (q.kind === "amount") {
    const amount=parseWholeAmount(v);
    if (!amount)
      return { error: wholeAmountError };
    return { value: amount };
  }
  if (q.kind === "item" || q.kind === "charity") {
    const label = v.normalize("NFC").replace(/\s+/gu, " ");
    if(q.texasItem && label.normalize("NFKC")==="XXXX")return {error:itemErrors.identifying};
    const depiction = q.kind === "item" && describesDepiction(label);
    const keepsake = q.kind === "item" ? keepsakeDescription(label) : null;
    const itemTerms = itemTermsForReview(keepsake?.description ?? label)
      .replace(/\btal-but\b/giu, "pocket")
      .replace(/\brock and roll\b/gi, "record").replace(
      /\b(?:black|blue|brown|green|grey|gray|orange|pink|purple|red|silver|white|yellow) and (?:black|blue|brown|green|grey|gray|orange|pink|purple|red|silver|white|yellow)\b/gi,
      "two-tone",
    );
    if (q.kind === "item" && !depiction && answers.businessOwnership === ownsBusiness && /(?<![\p{L}\p{M}\p{N}_])(?:business|company|firm|partnership|enterprise|work (?:van|tools?|equipment))(?![\p{L}\p{M}\p{N}_])/iu.test(itemTerms))
      return {advice:v,error:businessItemAdvice};
    if (q.kind === "item" && itemOwnershipIssue(label) && !ownershipContext(label))
      return {advice:v,error:itemErrors.ownership};
    if (q.kind === "item" && !depiction && /^(?:(?:my|our|the) )?shares$/iu.test(itemTerms))
      return {advice:v,error:itemErrors.ineligible};
    const allowed = q.kind === "charity" ? /^[\p{L}\p{N}][\p{L}\p{M}\p{N} &’'.,()\p{Pd}]*$/u : /^[\p{L}\p{N}][\p{L}\p{M}\p{N} ’'\p{Pd}]*$/u;
    if (q.kind === "item" && /(?<![\p{L}\p{M}\p{N}_])(?:if|unless|when|whenever|until|after|before|upon|once|provided|providing|condition(?:al)?|contingent|subject to|only (?:at|on|for)|at age|turns|graduate[sd]?|graduating|inherits?|receives?|gets?|give|instead|otherwise|divid(?:e|ed)|share(?:d|s)?|split|equally|respectively|must|shall|should|then|to my|to be|and|or|but|except|pay|leave|on (?:the )?(?:completion|graduation|successful completion))(?![\p{L}\p{M}\p{N}_])/iu.test(itemTerms))
      return { advice: v, error:itemErrors.reword };
    if (q.kind === "item" && !depiction &&
        /(?<![\p{L}\p{M}\p{N}_])(?:home|farm|farmland|acreage|building|condominiums?|company|corporation|partnerships?|sole proprietorships?|llcs?|stocks?|securities|cryptocurrenc(?:y|ies)|crypto|bitcoins?|ethereum|bank|term deposits?|annuities|annuity|wallet|estate|retirement(?! (?:commemorative|commemoration) )|pension|insurance|trust|animals?|pets?|dogs?|cats?|pupp(?:y|ies)|kittens?|horses?|mares?|stallions?|foals?|donkeys?|mules?|pon(?:y|ies)|parrots?|rabbits?|hamsters?|ferrets?|budg(?:ie|erigar)s?|parakeets?|guinea pigs?)(?![\p{L}\p{M}\p{N}_])/iu.test(itemTerms))
      return { advice: v, error:itemErrors.ineligible };
    const permitsComma = depiction || keepsake?.hasProvenance && !/[,、]/u.test(itemTerms);
    const syntaxLabel = permitsComma ? label.replace(/[,，]/gu, "") : label;
    const printableLabel = depiction ? syntaxLabel.replace(/^(我(?:本人|自己)?所有的)、/u, "$1") : syntaxLabel;
    const maxLength = q.kind === "charity" ? 80 : keepsake?.hasProvenance && itemTerms.length <= 75 ? 100 : 75;
    if (label.length < 3 || label.length > maxLength || !allowed.test(printableLabel) || !printableName(label) || undecided.test(label) ||
        (q.kind === "item" && (/(?<![\p{L}\p{M}\p{N}_])(?:if|unless|provided|except|shall|must|give|leave|pay|joint)(?![\p{L}\p{M}\p{N}_])/iu.test(label) ||
          (!depiction && /(?<![\p{L}\p{M}\p{N}_])(?:estate|account|cash|money|land|house|shares|property)(?![\p{L}\p{M}\p{N}_])/iu.test(itemTerms)))))
      return { advice: v, error: q.kind === "item" ? itemErrors.identifying : charityNameError(q.id) };
    const orgNumber=/^orgItem(\d+)$/.exec(q.id || "");
    if (q.kind==="item" && orgNumber && (seenItems?seenItems.has(itemIdentity(label,!enteringOrPreparing)):giftList(answers).some(g=>g.type===item && !(g.organization && g.n===ordinaryGifts(answers).length+Number(orgNumber[1])) && itemIdentity(g.description)===itemIdentity(label))))return {error:"That keepsake is already in your list. For two different items, describe what distinguishes this one. To change the earlier gift, edit that entry."};
    const duplicate = q.kind === "item" && q.giftNumber && (seenItems ? seenItems.has(itemIdentity(label,!enteringOrPreparing))
      : giftList(answers).some(g => g.type === item && g.n !== q.giftNumber && itemIdentity(g.description) === itemIdentity(label)));
    if (duplicate)
      return { error: "That keepsake is already in your list. For two different items, describe what distinguishes this one. To change the earlier gift, edit that entry." };
    return { value: label };
  }
  if (q.kind === "name" || q.kind === "names") {
    if (q.optional && ["leave open", "skip", "none"].includes(normalize(v)))
      return { value: "Leave open" };
    const list =
      q.kind === "names" ? v.split(/[,;，、；\n]+/).map((s) => s.trim()) : [v];
    const names = list.map(entry => {
      const name = q.kind === "names" ? introducedName(entry) ?? entry : entry;
      if (name !== entry && localWordingIssue(name, "name",{editingDraft:!enteringOrPreparing})) return null;
      return cleanName(name);
    });
    if (
      names.length < (q.min || 1) ||
      names.length > (q.max || 8) ||
      names.some((x) => !x) ||
      // A comma before Jr. or III must not create another beneficiary.
      // Keep an earlier split list editable until the names are corrected.
      (enteringOrPreparing && names.slice(1).some(x => /^(?:jn?r|sn?r|ii|iii|iv)\.*$/iu.test(x))) ||
      new Set(names.map(compareName)).size !== names.length
    )
      return {
        error:
          q.kind === "names"
            ? sentence("Enter {0} to {1} distinct full names, separated by commas.", q.min || 1, q.max || 8)
            : "Enter one person’s full name so the will clearly identifies them.",
      };
    const n = compareName(names[0]);
    // The Texas originals use XXXX for a deliberately unused field.
    if(q.texasConflicts && names.some(x=>x.normalize("NFKC")==="XXXX"))
      return {error:"Enter one person’s full name so the will clearly identifies them."};
    if(q.texasConflicts?.some(id=>[answers[id]].flat().some(other=>
      typeof other==="string" && other!=="Leave open" && other!==skipped && names.some(x=>compareName(x)===compareName(other)))))
      return {error:"The will-maker cannot be named for this role in their own will."};
    if (
      q.id === "txOthers" &&
      names.some((x) => compareName(x) === compareName(answers.recipient || ""))
    )
      return {
        error:
          "Only add people who are different from your first residue beneficiary.",
      };
    if (
      q.id === "txAlternates" &&
      names.some((x) => compareName(x) === compareName(answers.spouse || ""))
    )
      return {
        error: "Choose a different backup beneficiary.",
      };
    if (q.id === "coTrustee" && n === compareName(answers.trustee || "")) return {error:"Choose two different people as co-trustees."};
    if ((q.id==="petBackup" && n===compareName(answers.petCarer || "")) || (q.id==="petCarer" && n===compareName(answers.petBackup || "")))return {error:"Choose a different backup for pet care."};
    if (["petCarer","petBackup"].includes(q.id) && n===compareName(answers.maker || ""))return {error:"Enter one person’s full name so the will clearly identifies them."};
    if (q.id === "alternate" && n === compareName(answers.executor || ""))
      return { error: q.label === "Backup liquidator"
        ? "Enter a different adult’s full name, or skip this."
        : "Choose a different backup executor, or leave it open." };
    if (
      q.id === "backup" &&
      [answers.recipient, answers.partner, ...(answers.children || [])]
        .filter(Boolean)
        .some((x) => compareName(x) === n)
    )
      return { error: "Choose a different backup beneficiary." };
    if (
      q.id === "maker" &&
      [
        answers.partner,
        ...(answers.children || []),
        answers.care,
        answers.trustee,
        answers.coTrustee,
      ]
        .filter(Boolean)
        .some((x) => compareName(x) === n)
    )
      return {
        error:
          "The will-maker and that family member must be distinguishable. Use full identifying names or get local help if names match.",
      };
    if (
      q.id !== "maker" &&
      answers.maker &&
      names.some((x) => compareName(x) === compareName(answers.maker))
    )
      return {
        error:
          "The will-maker cannot be named for this role in their own will.",
      };
    const parentPartner = q.id === "formChildren" ? answers.spouse : q.id === "children" ? answers.partner : undefined;
    if (parentPartner && names.some((x) => compareName(x) === compareName(parentPartner)))
      return {
        error:
          "Make sure each child is identified separately from the partner.",
      };
    return { value: q.kind === "names" ? names : names[0] };
  }
  if (q.kind === "notes" || q.kind === "noteName") {
    const nameField = q.kind === "noteName";
    const limit = nameField ? 100 : 600;
    if (
      v.length > limit ||
      /[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(v)
    )
      return {
        error: sentence("Please use up to {0} characters of ordinary text.", limit),
      };
    return { value: v.normalize("NFC").replace(/\s+/g, " ") };
  }
  if (q.kind === "town") {
    if (
      v.length > 75 ||
      !/^\p{L}[\p{L}\p{M}\p{N} ’'.\p{Pd}]*$/u.test(v) ||
      undecided.test(v)
    )
      return { error: "Enter just the name of your municipality." };
    return { value: v.normalize("NFC") };
  }
  const lookup = normalize(v).replace(/[.!]$/, "");
  let choice = q.values.find((s) => normalize(s) === lookup);
  // Older saved kits used the one-gift labels. They still mean finish or seek advice, never add a gift.
  if (q.giftField === "extraFit" && v === bespoke) choice = differentTerms;
  if (q.giftMenu && q.id!=="extra") {
    if (v === finishNotes || /^(?:i(?:['’]m| am) done|done|finished|no(?: thanks)?|no more(?: gifts)?|nothing else|that['’]s (?:all|it))$/i.test(lookup)) choice = doneGifts;
    if (v === bespoke) choice = adviceOption;
  }
  if (q.id === "extra" && /^(?:i(?:['’]m| am) done|done|no more(?: gifts)?|no thanks)$/i.test(lookup)) choice = noExtra;
  if (q.giftMenu && !choice) {
    const alias = /^(?:a |another (?:a |an )?)?(?:keepsake|item|ring|item gift)$/.test(lookup) ? item
      : /^(?:a |another )?(?:cash|money|cash gift|gift of money)$/.test(lookup) ? cash : null;
    if (q.values.includes(alias)) choice = alias;
  }
  if(q.id==="priorContinue" && choice==="Back to this question")return {error:"Please check the answers in the chat."};
  if (q.id==="adviceOverride" && choice===cancelAdvice) return {cancelAdvice:true};
  if (q.giftField === "extraTotal" && /^(yes|correct|that is correct)$/.test(lookup)) choice=q.values[0];
  if (q.giftField === "extraTotal" && choice === correctCash) return { reviseGift: true };
  if (q.values === yes || q.values[0] === yes[0]) {
    if (/^(?:yes|yes,? all (?:apply|true)|all apply)$/.test(lookup))
      choice = yes[0];
    if (/^(?:no|not sure|unsure|no or unsure)$/.test(lookup)) choice = yes[1];
  }
  if (!choice)
    return {
      error: "Choose the answer that fits. You can also ask a question.",
    };
  // An unresolved election is not consent and cannot silently become a No.
  // The person may return to the question or keep a notes-only download.
  if (q.independentCheck && choice === "I’m unsure") return {stop:true, reason:skipEffect};
  if (
    [yes[1], "Another situation", "None of these", "I’m unsure"].includes(
      choice,
    )
  )
    return { stop: true };
  return { value: choice };
}
// An earlier-choice transcript is inert, human-readable data. Only a planning
// state may carry it. Do not ever dispatch these entries into a will renderer.
// Each saved card carries the source text and, if different, its wording in the
// edition the visitor saw. A later revision must not become a historical answer.
const earlierCheck = "This check was recorded as passed. Its original wording was not saved.";
const checkValue = value => value === YES || value === "Yes, that fits";
const safeCheckText = text => typeof text === "string" && text.length > 0 && text.length <= 8000 && !sensitive(text) &&
  !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(text);
const safeFormatValue = value => value === "" || safeCheckText(value);
function validStoredWording(format,depth=0) {
  if (depth>=16 || !Array.isArray(format) || format.length!==2) return false;
  const [pattern,values] = format;
  return safeCheckText(pattern) && Array.isArray(values) && values.length<=64 && values.every(value => safeFormatValue(value) ||
    Array.isArray(value) && value.length===2 && safeFormatValue(value[0]) &&
    (value[1]===null || Number.isFinite(value[1]) || validStoredWording(value[1],depth+1)));
}
const validAdviceForFormat = format =>
  validStoredWording(format) && Object.values(adviceForPatterns).includes(format[0]);
// Older automatic references marked the entire gift as translatable. Never infer
// a payment from a string. Match the original entry, recipient and amount first.
function giftReferenceFormat(format,place,answers) {
  const [pattern,parts]=format;
  if (pattern!==adviceForPatterns.recordedGift || parts.length!==3 || !Array.isArray(parts[1])) return format;
  const [number,[text,nested],recipient]=parts;
  const gift=ordinaryGifts(answers).find(g=>String(g.n)===number && g.recipient===recipient);
  if (gift?.type===cash && !nested && place && /^[1-9]\d{0,5}$/.test(gift.amount) &&
      Object.keys(languages).some(lang=>text===giftCurrency(place)+" "+Number(gift.amount).toLocaleString(lang)))
    return captureWording(recordedGiftReference(place,gift));
  if (!nested || (gift?.type===item && text===gift.description))
    return [pattern,[number,text,recipient]];
  return format;
}
function validExtraRequestFormat(format) {
  if (!validStoredWording(format)) return false;
  const [pattern, substitutions] = format;
  const {charity, adult, recipient, keepsake, cash} = giftRequestPatterns;
  if (![charity, adult, recipient].includes(pattern) || substitutions.length !== 2 ||
      !Array.isArray(substitutions[0]) || !Array.isArray(substitutions[0][1]) ||
      typeof substitutions[1] !== "string") return false;
  const [giftPattern, giftValues] = substitutions[0][1];
  return (giftPattern === keepsake && giftValues.length === 1 ||
    giftPattern === cash && giftValues.length === 2) && giftValues.every(v => typeof v === "string");
}
function validCheckCards(cards) {
  return Array.isArray(cards) && cards.length > 0 && cards.length <= 151 && cards.every(card =>
    Array.isArray(card) && card.length >= 3 && card.length <= 650 && Object.hasOwn(languages,card[0]) &&
    card.slice(1).every(part => safeCheckText(part) || Array.isArray(part) &&
      (part.length === 2 || part.length === 3 && validStoredWording(part[2])) &&
      safeCheckText(part[0]) && safeCheckText(part[1])));
}
// Some saved translations separated caregivers from the list of people
// whose close connections also need review. Older cards also missed a
// care-home owner or non-employee worker. Match the language and words
// actually recorded, even when the visitor has since changed languages.
// Some versions also missed people who arranged for the will to be
// prepared without drafting it themselves or paying the cost.
const oldRecipientWords = {
  cs: ["Není mezi nimi ani majitel či pracovník pobytového zařízení", "psát, pořizovat nebo platit tento testament"],
  de: ["der ein Pflegeheim betreibt oder dort arbeitet", "pflegt Sie gegen Bezahlung oder pflegt Sie"],
  et: "Teie nimetatud isikute hulgas ei ole kedagi, kes hooldab teid tasu eest",
  fr: ["ne vous prodigue des soins contre rémunération ni sans être de votre famille.", "à préparer ou à financer ce testament"],
  is: ["Enginn sem þú hefur nefnt annast þig gegn greiðslu", "skrifa eða útbúa þessa erfðaskrá", "samdi, útbjó eða greiddi"],
  it: ["titolari o dipendenti di strutture di cura", "persone che possiedono una struttura di cura o vi lavorano, tutori"],
  mt: "Fost il-persuni li semmejt ma hemm ħadd li jieħu ħsiebek bi ħlas",
  nb: "eier eller ansatt ved omsorgshjem",
  nl: "Geen van de genoemde personen verzorgt u tegen betaling",
  pl: "Uwzględnij swoich zastępców.",
  pt: "Nenhuma das pessoas nomeadas lhe presta cuidados mediante pagamento",
  sk: "Nie je medzi nimi ani majiteľ alebo pracovník pobytového zariadenia",
  sv: "Ingen av dem du har namngett vårdar dig mot betalning",
};
// When a saved translation made a family relationship too narrow, ask
// again only on the affected route, and only for a recorded affirmative.
// Planning transcripts stay as they were. An absent card has no language
// evidence and must not be attributed to the current screen language.
const oldAustralianClaims = {
  "zh-Hans": "遗产请求",
  // A claim can matter before a couple has decided on a permanent split.
  fi: ["kumppanisi lasta", "josta asut erossa", "josta olet erossa parisuhteenne päättymisen vuoksi"],
  et: ["teie partneri lapsega", "teie abikaasa või elukaaslase lapsega teisest suhtest", "kellest olete lahku läinud"],
  is: ["maka sem þú býrð ekki lengur með", "sem þú hefur slitið samvistum við"],
  da: "tidligere eller separeret partner",
  nb: "tidligere eller separert partner",
  // Separation can occur even when former partners share an address.
  cs: "s nímž už nežijete společně",
  it: "membri del nucleo familiare",
  pl: ["osoby, z którą żyjesz w rozłączeniu", "pasierba, członka gospodarstwa"],
  pt: "um enteado, um membro do seu agregado",
  mt: ["wild tas-sieħeb jew tas-sieħba tiegħek", "wild minn relazzjoni oħra tal-konjuġi, tas-sieħeb jew tas-sieħba tiegħek"],
};
// Both South Australian questions must include registered partners who
// lived apart. Three editions only used the narrower term in the care card.
const oldPartnerWords = {
  da: "tidligere samlever",
  es: "expareja de hecho",
  et: "abikaasa või elukaaslase",
  fi: "aviopuolisosi tai avopuolisosi",
  hr: "bivšeg izvanbračnog partnera",
  is: "fyrrverandi sambúðarmaka",
  it: "ex convivente",
  nb: "tidligere samboer",
  nl: "samenwonende partner",
  "zh-Hans": "前同居伴侣",
};
// Earlier translations could attach care only to the last relative or
// require a stepchild who contributed to the estate to have provided care.
const oldCareWords = {
  ...oldPartnerWords,
  "zh-Hans": [oldPartnerWords["zh-Hans"], "您是否已排除照顾过您"],
  nl: [oldPartnerWords.nl, "Hebt u uitgesloten dat een van uw ouders"],
  fi: [oldPartnerWords.fi, "Oletko sulkenut pois vanhempasi, sisaruksesi"],
  de: "Haben Sie Ansprüche von Elternteilen",
  // Older care questions could imply the person provided all financial
  // support. Keep both reasons for rechecking a recorded Yes.
  pl: "zapewniali Ci utrzymanie",
  da: [oldPartnerWords.da, "forsørgede dig", "Har du udelukket et krav fra en forælder"],
  es: [oldPartnerWords.es, "le haya cuidado o mantenido", "un hijastro que le haya prestado", "¿Ha descartado una reclamación de un padre"],
  et: [oldPartnerWords.et, "teid ülal pidanud", "Kas olete välistanud nõude, mille võiks"],
  hr: [oldPartnerWords.hr, "vas uzdržavali"],
  is: [oldPartnerWords.is, "sá þér farborða", "Hefurðu útilokað kröfu foreldris"],
  nb: [oldPartnerWords.nb, "forsørget deg", "Har du utelukket krav fra en forelder"],
  // Identify the relative who provided care or contributed to the cost.
  fr: ["ancien partenaire de fait", "partenaire qui vous a prodigué des soins", "cette personne vous a elle-même apportés", "Avez-vous écarté la possibilité que votre père"],
  it: [oldPartnerWords.it, "partner che si sia preso cura di te", "ti ha prestato personalmente", "o un figlio del tuo coniuge", "Hai escluso la possibilità che un genitore"],
  mt: ["tas-sieħba tiegħek li ħa ħsiebek", "dik il-persuna stess tatlek", "talba minn dak il-wild"],
  pt: ["antigo parceiro numa união de facto", "um enteado que tenha cuidado", "Excluiu a possibilidade de um pedido de um dos seus pais"],
  sk: "s ktorou ste predtým žili v partnerskom spolužití",
  sv: ["före detta make, maka eller sambo", "Har du uteslutit ett anspråk från en förälder"],
};
const oldDisabilityWords = {
  ...oldPartnerWords, sv: "tidigare sambo",
  // Include daughters and vulnerability before hardship has occurred.
  cs: "výrazně znevýhodněna",
  es: [oldPartnerWords.es, "un hijastro en situación"],
  is: [oldPartnerWords.is, "stendur sérstaklega höllum fæti"],
  it: [oldPartnerWords.it, "un figliastro in condizioni"],
  pl: "w szczególnie trudnej sytuacji",
  pt: "um enteado que se encontra",
  "zh-Hans": [oldPartnerWords["zh-Hans"], "因残疾而处于明显弱势"],
};

function hasEarlierYes(state, id, phrases, needsRecord) {
  const cards = state.confirmedChecks?.[id];
  if (state.answers?.[id] !== yes[0]) return false;
  // Some earlier accounts saved an answer without the question. Ask again
  // when those releases could have shown a narrower translation.
  if (!validCheckCards(cards)) return needsRecord;
  return matchesEarlierText(cards,phrases);
}
function matchesEarlierText(cards,phrases) {
  return cards.some(([language,...parts]) => {
    if (!Object.hasOwn(phrases,language)) return false;
    const words = phrases[language];
    return parts.some(part => {
      const text = typeof part === "string" ? part : part[1];
      return Array.isArray(words) ? words.some(word => text.includes(word)) : text.includes(words);
    });
  });
}
// These older family screens could omit support still owed after regular
// payments ended. Match the wording actually shown, even after a language
// change. A partner-first plan asks a different question.
const previousChildSupport = {
  cs: "povinnosti ani rodinné spory",
  da: "underholdspligter eller familiestridigheder",
  de: "Unterhaltspflichten oder Familienstreitigkeiten",
  et: "ülalpidamiskohustusi ega perekonnavaidlusi",
  fi: "elatusvelvoitteita tai perheriitoja",
  fr: "obligation alimentaire non réglée ni conflit",
  hr: "obveza uzdržavanja ni obiteljskih sporova",
  is: "óleystar framfærsluskyldur",
  it: "mantenimento irrisolti",
  mt: "obbligi ta’ appoġġ jew tilwimiet",
  nb: "underholdsplikter eller familietvister",
  nl: "onderhoudsverplichtingen of familiegeschillen",
  pl: "kwestii dotyczących obowiązku utrzymania",
  sk: "povinnosti ani rodinné spory",
  sv: "underhållsskyldighet eller familjetvister",
  "zh-Hans": "尚未解决的扶养义务或家庭纠纷",
};
const previousIndividualSupport = {
  cs: "nebo má nárok na podporu.",
  da: "eller har krav på underhold.",
  et: "või keda teil on kohustus ülal pidada.",
  fi: "tai jota sinulla on velvollisuus elättää.",
  fr: "envers qui vous avez une obligation de soutien.",
  hr: "ili ima pravo na uzdržavanje.",
  is: "eða á rétt á framfærslu.",
  mt: "jew għandu dritt għall-appoġġ.",
  nb: "eller har krav på underhold.",
  nl: "of recht heeft op onderhoud.",
  pl: "lub ma prawo do wsparcia.",
  pt: "ou a quem deva apoio.",
  sk: "alebo má nárok na podporu.",
  sv: "eller har rätt till underhåll.",
  "zh-Hans": "依赖您或应由您供养的人。",
};
function earlierFamilySupport(state) {
  const cards = state.confirmedChecks?.familyFit;
  if (!validCheckCards(cards) || state.purpose) return false;
  const household = state.answers?.household;
  if (household === "Partner, then children") return false;
  return matchesEarlierText(cards, household === "Children first" ?
    previousChildSupport : previousIndividualSupport);
}
function familyConfirmationApplies(state) {
  return state.purpose !== "planning" && hasFamilyGift(state.answers || {}) &&
    (state.place?.country === "CA" && state.place.region === "ON" ||
      state.place?.country === "GB" && ["ENG","WLS"].includes(state.place.region));
}
function californiaConfirmationApplies(state) {
  return state.purpose !== "planning" && state.place?.country === "US" && state.place.region === "CA" &&
    state.answers?.caBalance === "1 · Registered spouse or partner, then descendants";
}
// Keep the question for each accepted gift, including money on the
// California and Maine forms. Never infer its language from the current tab.
export function confirmedOrganizationGift(id,value,answers) {
  if (!/^orgTerms[1-9]\d*$/.test(id)) return false;
  const kind = answers[id.replace("Terms","Gift")];
  return (value === "I’ve checked" && [orgCash,orgItem].includes(kind)) ||
    (value === "A charity" && kind === orgCash);
}
const earlierOrganizationCheck = {
  "zh-Hans": "该组织依法不能取得或依法放弃",
  es: "quién es el destinatario", fr: "l’identité du bénéficiaire",
  is: ["hver viðtakandinn er", "heiti samtakanna", "Geti samtökin", "sem samtökin geta"],
  fi: "Jos järjestö ei voi", mt: "min hu r-riċevitur",
};
// The restriction that changed applies only to items. Cash gifts recorded
// under the previous terms do not need another confirmation.
const previousOrgTerms = "The gift is an unrestricted, fixed sum or one item that belongs to you alone and is free of any loan or security interest. If the item is no longer yours, there is no replacement except as required by law.";
function completeOrganizationCheck(cards, value, cashGift) {
  if (!validCheckCards(cards) || matchesEarlierText(cards,earlierOrganizationCheck)) return false;
  const source = part => typeof part === "string" ? part : part[0];
  return cards.some(([,title, ,...lines]) => source(title) === orgFit &&
    (value === "A charity" || lines.some(line =>
      source(line) === orgTerms || (cashGift && source(line) === previousOrgTerms))));
}
// Earlier short item questions could miss an unsecured purchase loan.
// Both the split cards and the saved editor retain the English source.
// The separate long-form question already excludes any loan.
const earlierItemLines = new Set([
  "It’s one physical item you own by yourself, with no loan against it.",
  "It’s yours alone, and there’s no loan against it.",
]);
const oldItemTerms = {
  cs: "neslouží jako zajištění žádné půjčky.",
  hr: "nije dan kao osiguranje zajma.",
  pl: ["nie stanowi zabezpieczenia żadnej pożyczki.", "jakie ustawa przyznaje mu do pieniędzy"],
  sk: "nie je zábezpekou za žiadnu pôžičku.",
  "zh-Hans": "且未用作任何贷款担保的实物。",
};
// In addition to the estate-wide question, each gift can have its own
// recorded answer. Match only the earlier wording on that gift's cards.
const earlierSurvivalOrder = {
  nl: "volwassene die u overleeft",
  es: "adulto independiente que le sobreviva.",
  pt: "pessoa adulta independente que lhe sobreviva.",
};
const earlierPayment = {
  da: "Kontantgaver udbetales før resten fordeles.",
  es: "Los legados en efectivo se pagan",
  sv: "Kontantgåvor betalas innan resten delas upp.",
  "zh-Hans": "现金类单列分配先支付",
};
// This wording is shared by cash and item gifts. Two older translations
// spoke only about an item. Keep item answers and recheck a cash gift if
// its recorded question is missing or used that narrower wording.
function cashLegacyNeedsReview(cards) {
  const warning = "The recipient doesn’t automatically own the gift. Your heir must carry it out.";
  return !validCheckCards(cards) || !cards.some(([, , ,...lines]) =>
    lines.some(line => (typeof line === "string" ? line : line[0]) === warning)) ||
    matchesEarlierText(cards,{et:"automaatselt asja omanikuks", mt:"sid tal-ħaġa"});
}
function earlierGiftTerms(state) {
  const country = state.place?.country;
  const timing = validPlace(state.place) && earlierTiming(profile(state.place));
  const answers = state.answers || {};
  const items = itemConfirmationIds(answers);
  return Object.keys(answers).filter(id => {
    const cards = state.confirmedChecks?.[id];
    if (confirmedOrganizationGift(id,answers[id],answers)) {
      const cashGift = answers[id.replace("Terms","Gift")] === orgCash;
      return !completeOrganizationCheck(cards,answers[id],cashGift) ||
        (cashGift && (country === "DE" || country === "PL") && cashLegacyNeedsReview(cards));
    }
    // The item-only wording identifies this check even when a draft
    // ends before the next question asks for the item description.
    if (!/^extraFit\d*$/.test(id) || answers[id] !== "Yes, that fits") return false;
    if (country === "PL" && !items.has(id) && cashLegacyNeedsReview(cards)) return true;
    if (!validCheckCards(cards)) return items.has(id);
    if (items.has(id) && cards.some(([, , ,...lines]) =>
      lines.some(line => earlierItemLines.has(typeof line === "string" ? line : line[0])))) return true;
    return matchesEarlierText(cards,oldItemTerms) || matchesEarlierText(cards,earlierPayment) ||
      matchesEarlierText(cards,earlierSurvivalOrder) ||
      Boolean(timing && matchesEarlierText(cards,timing));
  });
}
// Only these older readings could imply a waiting period that the maker
// did not choose. Use the language on the recorded card after a switch.
const earlierRefusalPeriod = {
  cs: "po požadovanou dobu",
  es: "por el tiempo exigido",
  et: "elab minust nõutud aja kauem",
  fi: "elää vaaditun ajan jälkeeni",
  fr: "pendant le délai requis",
  hr: "koliko je potrebno",
  is: "tilskilinn tíma eftir andlát mitt",
  it: "per il tempo richiesto",
  mt: "għaż-żmien meħtieġ",
  nl: "mij lang genoeg overleeft",
  pl: "przez wymagany okres",
  pt: "pelo tempo exigido",
  sk: "po požadovanú dobu",
  "zh-Hans": "如果我的第一顺位受益人在我身故后存活了规定的时间",
};
// Each of these confirmations can affect a share of the remainder or the
// whole inheritance. Only compare the wording shown in the original language.
const earlierGiftRefusal = {
  cs: "Odmítnutí jednoho odkazu", es: "Renunciar a un legado no implica",
  et: "Ühest annakust loobumine", hr: "Odbijanje jednog zapisa",
  mt: "Ir-rifjut ta’ legat", nl: "weigering van één legaat",
  pl: "Odmowa przyjęcia jednego zapisu", pt: "renúncia a um legado",
  sv: "avstå från ett legat", "zh-Hans": "放弃一项遗赠",
};
const earlierBritishRefusal = {
  sv: "gåvan ska övergå till någon annan",
  cs: ["platně odmítne odkaz", "platně odmítne to, co mu závěť zanechává"],
  es: ["rechaza válidamente un legado", "Rechazar un legado no implica"],
  et: [earlierGiftRefusal.et, "keegi talle jäetust kehtivalt loobub"], hr: earlierGiftRefusal.hr,
  mt: ["jirrifjuta legat b’mod validu", "jirrifjuta b’mod validu dak li jitħallielu fit-testment", earlierGiftRefusal.mt],
  nl: "een legaat rechtsgeldig weigert",
  pl: ["odmówi przyjęcia zapisu", earlierGiftRefusal.pl],
  pt: "recusa de um legado", "zh-Hans": ["拒绝一项遗赠","在您去世时仍在世的后代","在您去世时仍在世的人"],
};
const earlierTerritorialShare = {
  cs: "Ostatní odkazy se", es: "Los demás legados se reducen",
};
function checkDistributionTerms(p, check) {
  // Older questions could include civil judgments or imply that all
  // mutual wills are binding. Only revisit the affected confirmations.
  if (["US-FL","US-NY","US-TX"].includes(p.key)) check("fiduciaryFit",{
    es: ["posibles condenas.", "regla sobre condenas?"],
    fr: ["de condamnations éventuelles", "relatives aux condamnations ?"],
    hr: ["eventualnim osudama.", "pravila o osudama?"],
    it: ["eventuali condanne.", "sulle condanne?"],
    nl: ["eventuele veroordelingen.", "over veroordelingen?"],
    pl: "ewentualnych wyroków.",
    pt: ["eventuais condenações.", "sobre condenações?"],
    sv: ["eventuella brottmålsdomar.", "eventuella regler om brott?"],
    da: "eventuelle regler om domme?",
    mt: "kwalifikaw għall-iskoperta",
  });
  if (jointWillRules[p.key]) check("priorJointWill",{
    "zh-Hans": ["相互约束的遗嘱", "共同遗嘱或互赠遗嘱，请确认"],
  });
  if (p.key === "GB-ENG" || p.key === "GB-WLS") check("declinedGiftGB",earlierBritishRefusal);
  if (["US-AK","US-AR","US-TN"].includes(p.key)) check("separateGiftRefusal",earlierGiftRefusal);
  // Reconfirm if the earlier question could imply a relative may
  // replace the person refusing a gift on a different basis.
  if (["CA-AB","CA-BC","CA-NB","CA-YT"].includes(p.key))
    check("separateGiftRefusal",{
      de: "allein wegen seiner Verwandtschaft",
      es: "en su lugar por razón de parentesco",
      fr: "à sa place du seul fait de ce lien de parenté",
      it: "al suo posto per il solo vincolo di parentela",
      nl: "in diens plaats enkel vanwege de familieband",
      pt: "em seu lugar por força do parentesco",
    });
  if (p.key === "CA-QC") check("quebecTerms",{
    es: "ningún legado se ve afectado", pl: "na żaden zapis testamentowy", pt: "nenhum legado é afetado",
  });
  if (p.key === "CA-NT" || p.key === "CA-YT") check("territorialChildShare",earlierTerritorialShare);
  if (p.key === "CA-NU") check("territorialChildShare",{
    ...earlierTerritorialShare, hr: "Ostali se zapisi", pt: "Os restantes legados",
  });
  // Recheck ownership only on the relevant form or question. A company
  // serving a community is different from an Alaska Native corporation.
  if (p.key === "US-AK") check("alaskaNativeStock",{cs:"aljašské společnosti pro původní obyvatele"});
  if (p.key === "US-TX") check("giftFit",{de:"Anteil am gemeinschaftlichen Vermögen"});
  if (p.key === "US-TX") check("txGuardianScope",{
    nl: "al door de rechter bent benoemd tot voogd",
    sv: "redan har utsetts av domstol",
    "zh-Hans": "并且已经担任该子女的人身监护人时",
  });
  if (p.key === "US-TX") check("txCustodyTerms",{
    cs: "odkaz určený příjemci", es: "un legado para un beneficiario",
    mt: "legat maħsub għal benefiċjarju", pt: "um legado destinado a",
  });
  if (p.key === "US-CA") check("caDescendantShares",{
    de: "Nachkommen hinterlässt, die Sie überleben",
    es: ["Cuando un legado se destina", "que haya dejado descendientes vivos"],
    pt: "que deixe descendentes sobrevivos",
    "zh-Hans": "如果一项遗赠由您的后代继承",
  });
  // The earlier Estonian wording only asked about what each left the
  // other. Conditions and gifts to third parties can matter too.
  if (p.key === "FI" || p.key === "SE")
    check("priorJointWill",{et:"mida kumbki teist varasemas kokkuleppes teisele jättis"},false);
  if (p.key === "FI") check("priorJointWill",{pl:"zobowiązania obu stron", cs:"vzájemných odkazů", "zh-Hans":"互惠遗赠"});
  if (p.key === "SE") check("priorJointWill",{"zh-Hans":"双方相互遗赠"});
  // The children may be from a different relationship of either late spouse.
  if (p.key === "DK") check("priorJointWill",{
    "zh-Hans": "子女的遗赠",
    cs: "dětem zesnulého manžela z jiného vztahu",
    sk: "deťom zosnulého manžela z iného vzťahu",
    es: "hijos del cónyuge fallecido de otra relación",
    pt: "filhos do cônjuge falecido, de outra relação",
    nl: "van de overleden echtgenoot uit een andere relatie",
    mt: ["jipproteġi legat lill-ulied", "li l-konjuġi mejjet kellu minn relazzjoni oħra"],
    pl: "dzieci zmarłego małżonka z innego związku",
    de: "Kinder des verstorbenen Ehepartners aus einer anderen Beziehung",
  });
  // The earlier translations limited the power to a trust's founding document.
  const earlierTrust = {et:"usaldusvara asutamise", is:"fjárvörsluskjal"};
  if (p.key === "AU-TAS") check("tasmanianPowerOfAppointment",earlierTrust);
  // The earlier example could limit non-exercise to the assets in
  // the previous will. A separate power over other assets is unused too.
  if (limitsAppointiveProperty(p)) check("earlierPowerOfAppointment",{
    ...earlierTrust, es:"al destinatario de esos bienes", it:"chi riceverà quei beni",
    mt:"ebda setgħa bħal din fuq il-beni", pt:"quem receberá tais bens",
    cs: "příjemce takového majetku",
    da: "modtage sådan formue",
    de: "Zuweisung solchen Vermögens",
    et: [earlierTrust.et, "ühtegi sellist vara saaja määramise õigust"],
    fi: "tällaisen omaisuuden saajasta",
    hr: "primatelja takve imovine",
    is: [earlierTrust.is, "enga slíka heimild til að ráðstafa eign"],
    nb: "mottaker av slik formue",
    nl: "ontvanger van dergelijk vermogen",
    pl: "odbiorcy takiego majątku",
    sk: "žiadne také oprávnenie",
    sv: "mottagare av sådan egendom",
    "zh-Hans": "任何此类财产指定权",
  });
  if (p.route === "official") check("courtPowerOfAppointment",{
    ...earlierTrust, pt:"testamento ou escritura",
  });
  // Citizenship can engage laws beyond succession. An older example
  // about sharing ownership also used just one type of co-ownership.
  check("assetCheck",{
    cs:"dědické právo jiné země", da:"andet lands arveregler",
    et:["teise riigi pärimisõiguse","Teid üle elanud kaasomanik"],
    nl:"Een mede-eigenaar die u overleeft",
    hr:"imovinu u suvlasništvu", is:"erfðalög annars lands",
    mt:"il-liġi tas-suċċessjoni ta’ pajjiż ieħor", sk:"dedičského práva inej krajiny",
  });
  // Tasmania has a separate question on appointment powers. Its Australian
  // superannuation check still refers to everything passing under the will.
  if (limitsAppointiveProperty(p) || p.country === "AU") check("assetCheck",{
    ...(p.key !== "AU-TAS" && {
      es:"Los legados de este testamento", et:"Usaldusvara asutamise", sk:"Listina o zriadení trustu",
    }),
    "zh-Hans": p.key === "AU-TAS" ? "本遗嘱的遗赠条款" : ["本遗嘱的遗赠条款","本遗嘱中的遗赠条款"],
  });
  const timing = earlierTiming(p);
  if (timing) check("intent",timing);
}
function earlierTiming(p) {
  if (offersSurvival(p)) return {
    es: "Para recibir un legado", mt: "persuna li tirċievi legat", nl: "persoon die een legaat ontvangt",
    pl: "osoba otrzymująca zapis", pt: "pessoa que receba um legado", sk: "kto má dostať odkaz",
  };
  if (!p.civil && p.country !== "GB" && p.key !== "CA-ON")
    return {es:"para recibir un legado",mt:"tirċievi legat",pt:"para receber um legado"};
}

// A maker who meant to change the distribution must get the planning
// route. Only fixed choices are recorded, never a personal message or
// the written instructions accompanying a funeral preference.
const burialOption = "Burial";
const burialChoice = (id,value) => id === "funeral" && value === burialOption;
export function recordsPlanningChoice(id,value) {
  return id === "noteCheck" && value === "These are practical wishes only" ||
    burialChoice(id,value) || id === "petPlan" && value === transfer;
}
// Only a supported gift needs the new explanation. A care plan or a
// request for advice does not give away the pet. The recorded source
// stays the same when someone reopens a draft in another language.
function recordedPetTerms(cards) {
  return validCheckCards(cards) && cards.length === 1 &&
    // These choices could include livestock. Only revisit an actual transfer.
    !matchesEarlierText(cards, {
      cs: "všech mých domácích zvířat",
      mt: "s-sjieda tal-annimali domestiċi kollha tiegħi",
    }) &&
    cards[0].slice(3).some(line => (typeof line === "string" ? line : line[0]) === petTerms);
}
// Older editions could also describe interment of ashes. They saved no
// card or language, so a draft must ask again even after a language switch.
// Keep the broader wording in read-only historical planning transcripts.
const earlierBurial = {
  cs:"Pohřbení", da:"Begravelse", de:"Beisetzung", fi:"Hautaus",
  it:"Sepoltura", nb:"Begravelse", pl:"Pochówek", sk:"Pochovanie",
  sv:"Gravsättning", "zh-Hans":"下葬",
};
function recordedBurial(cards) {
  if (!validCheckCards(cards) || cards.length !== 1) return false;
  const [language,,answer] = cards[0];
  const [source,visible] = typeof answer === "string" ? [answer,answer] : answer;
  return source === burialOption && (!earlierBurial[language] ||
    (visible !== source && visible !== earlierBurial[language]));
}
// These questions were recorded when the narrower translations first
// appeared. A draft without a recorded question used the earlier general
// check. Only the actual share-only wording calls for a new answer.
function earlierBusinessTransfer(state) {
  const cards = state.confirmedChecks?.businessTransfer;
  return state.answers?.businessOwnership === ownsBusiness && validCheckCards(cards) &&
    matchesEarlierText(cards,{
      hr:"tko može naslijediti vaš udio", pl:"kto może odziedziczyć udział",
      pt:"quem pode herdar a participação",
    });
}
function earlierConfirmations(state) {
  // A planning draft can have both an inert transcript and an editable
  // preference. Only the latter needs to be answered again.
  const stale = state.answers?.funeral === burialOption && !recordedBurial(state.confirmedChecks?.funeral)
    ? ["funeral"] : [];
  // A previously separate payee can now belong to an existing group. A
  // third payment may still carry the old subtotal. Reopen that approval
  // without discarding individual payments or a request for advice.
  const a = state.answers;
  if (a && validPlace(state.place) && Object.keys(a).some(id => /^(?:extraTotal|orgTotal)\d+$/.test(id)) &&
      Object.entries(a).some(([id,v]) => /^(?:extraRecipient|orgName)\d*$/.test(id) && typeof v === "string" && v.includes("ʼ"))) {
    for (const q of questions(profile(state.place),a)) {
      if ((q.giftField==="extraTotal" || /^orgTotal\d+$/.test(q.id)) &&
          typeof a[q.id]==="string" && /^Yes, .+ in total$/u.test(a[q.id]) && a[q.id]!==q.values[0])
        stale.push(q.id);
    }
  }
  if (state.purpose === "planning") return stale;
  const {country, region} = state.place || {};
  stale.push(...earlierGiftTerms(state));
  // Earlier interviews asked about one or two adults without saying who
  // they meant. Compare the stored roles and literal names across editions.
  for(const id of ["adultResidueRecipients","protectedShares","slovakHeir"]) {
    if(state.answers?.[id]!==YES)continue;
    // A name set aside for advice leaves an inert record, never a will.
    if(state.issues?.recipient && state.answers.recipient===skipped ||
       id!=="slovakHeir" && state.issues?.backup && state.answers.backup===skipped)continue;
    const cards=state.confirmedChecks?.[id], expected=namedHeirs(id,state.answers);
    if(expected.length!==(id==="slovakHeir"?1:2) || !validCheckCards(cards) || cards.length!==1 ||
       cards[0].length<3+expected.length || !expected.every((line,i)=>{
         const part=cards[0].at(i-expected.length);
         return Array.isArray(part) && part[0]===line;
       }))stale.push(id);
  }
  const check = (id, words, needsRecord = true) => { if (hasEarlierYes(state,id,words,needsRecord)) stale.push(id); };
  if (validPlace(state.place)) {
    const p = profile(state.place);
    if (state.answers?.petPlan === transfer && canTransferPets(p) &&
        !recordedPetTerms(state.confirmedChecks?.petPlan) &&
        careQuestions(p,state.answers).some(q => q.id === "petPlan" && q.lines.includes(petTerms)))
      stale.push("petPlan");
    checkDistributionTerms(p,check);
    // A saved edit from the parent form could still carry its outright
    // approval after switching to the childless form. Section 2.3 needs
    // its own confirmation, including on older or relabelled drafts.
    if (p.key === "US-TX" && state.answers?.marriage === "Married, spouse living" &&
        state.answers.descendants === "No children or grandchildren" && state.answers.courtOutright === YES) {
      const cards = state.confirmedChecks?.courtOutright;
      if (!validCheckCards(cards) || !cards.some(([, , ,...lines]) => lines.some(line =>
          (typeof line === "string" ? line : line[0]) === texasChildlessSpouseGift)))
        stale.push("courtOutright");
    }
    // A saved Yes may refer to a wider group than the court form allows.
    // Revisit only the affected wording, even if the draft changed language.
    if (p.key === "US-TX" || p.key === "US-CA") check("courtOutright", {
      cs: "přeživšímu partnerovi připadl zbytek pozůstalosti",
      et: "teid üle elanud abikaasa või partner saaks pärandvara",
      "zh-Hans": "在您去世后仍在世的配偶或伴侣取得剩余遗产",
    }, false);
    // A prior question could appear to require an organization to survive
    // the maker. Only reopen it for an accepted gift to an organization.
    if (offersSurvival(p) && state.answers?.surviveThirty === yes[0] &&
        Object.entries(state.answers).some(([id,value]) => confirmedOrganizationGift(id,value,state.answers))) {
      const cards = state.confirmedChecks?.surviveThirty;
      if (validCheckCards(cards) && cards.some(([language,title]) =>
          language !== "en" && Array.isArray(title) &&
          title[0] === "Should each person have to live 30 days after you to inherit?"))
        stale.push("surviveThirty");
    }
    if (recordsPlanningChoice("noteCheck",state.answers?.noteCheck) &&
        !["planning","professional"].includes(p.route)) {
      const cards = state.confirmedChecks?.noteCheck;
      const [question] = interviewCards({id:"noteCheck",values:[]},p,state.answers);
      const [notesPurpose] = question.lines;
      if (!validCheckCards(cards) || !cards.some(([, , ,...lines]) => lines.some(line =>
          (typeof line === "string" ? line : line[0]) === notesPurpose))) stale.push("noteCheck");
    }
  }
  if (state.answers?.businessTransfer === yes[0] && earlierBusinessTransfer(state))
    stale.push("businessTransfer");
  // A business interest may pass through the estate even without a
  // transfer by the company. Confirm the broader choice before use.
  check("businessWishes",{"zh-Hans":["企业转入您遗产的财产","财产从企业划入您的遗产","遗产从企业获得的全部财产"]});
  // The old support question could reverse who owes support. The second
  // card can have a different language from the property question. Reopen
  // an automatic repeat with it, but keep an independently answered check.
  const previousSharedOwnership = {hr:"imovinu u suvlasništvu"};
  check("blankAssets",previousSharedOwnership,false);
  // Confirm whom the maker must support. A different dispute about a person may be unrelated.
  if (hasEarlierYes(state,"estateScope",{
    ...previousSharedOwnership,
    pt: ["Existe desacordo sobre quem deve apoiar.", "Há desacordo quanto às pessoas que tem a obrigação de sustentar."],
    fr: "Il y a un désaccord sur les personnes aux besoins desquelles vous devez subvenir.",
    "zh-Hans": "关于您必须扶养的人存在争议。",
  },true)) {
    stale.push("estateScope");
    if (state.answers.firstInstrument === yes[0] && !validCheckCards(state.confirmedChecks?.firstInstrument))
      stale.push("firstInstrument");
  }
  // This example first narrowed when recording the actual cards began.
  // Earlier answers with no recorded example used the broader wording.
  if (country === "US") check("localLaw",{et:"või sinna kuuluva üksikisiku"},false);
  // A qualifying No about special property is stored as a passed check.
  // Earlier translations could miss land held for the maker's benefit.
  if (country === "NZ") check("localLaw",{
    cs:"jiné majetkové právo k pozemku", da:"anden økonomisk ret i jord",
    de:"wirtschaftliche Berechtigung an Land", es:"derecho patrimonial sobre terrenos",
    et:"muu varaline õigus", fi:"muu taloudellinen oikeus", fr:"autre droit patrimonial",
    hr:"drugo imovinsko pravo", is:"önnur fjárhagsleg réttindi", it:"altro diritto patrimoniale",
    mt:"dritt patrimonjali ieħor", nb:"annen økonomisk rettighet", nl:"ander economisch belang",
    pl:"inne prawo majątkowe", pt:"outro direito patrimonial", sk:"iné majetkové právo",
    sv:"annan ekonomisk rättighet",
  });
  // Confirm with the office handling the appointment. A general public
  // office cannot confirm a notary's arrangements or who keeps the will.
  if (["MT","NL","PT"].includes(country)) check("officialMeeting",{
    is:"hjá viðkomandi embætti", pl:"z właściwego urzędu",
    ...(country === "NL" && {cs:"U příslušného úřadu", de:"beim Amt"}),
    ...(country === "MT" && {cs:"U příslušného úřadu", et:"ametiasutuselt",
      pl:["z właściwego urzędu","w odpowiednim urzędzie"], sk:"Na príslušnom úrade",
      pt:"pessoa que redigiu o testamento por si"}),
    ...(country === "PT" && {
      de:"Zeugen erklären und unterschreiben", sv:"förklara och underteckna detta testamente",
      sk:"si s úradom", "zh-Hans":"两名合格见证人共同声明并签署此遗嘱",
    }),
  });
  // The Spanish Slovak-heir card previously mentioned commissioning the
  // will without covering every way of arranging its preparation.
  check("recipientsCheck",country === "SK" ?
    {...oldRecipientWords,es:"encargó ni pagó este testamento"} : oldRecipientWords);
  // BC and NB ask for a separate 30-day choice. The US versions use
  // their own fixed period. Québec and Poland ask about a whole inheritance.
  if (country === "AT" || country === "NO" || country === "CA" && ["AB","YT"].includes(region))
    check("residueRefusal",earlierRefusalPeriod);
  // In these two earlier translations "their heirs" could be read as
  // the named adult's heirs. Match the recorded words, even after a switch.
  if (country === "SK") check("slovakHeir",{
    es: "si no hereda, sus herederos legales heredarán",
    pt: "se essa pessoa não herdar, herdarão os seus herdeiros legais",
  });
  // The earlier Icelandic warning could suggest counting individual assets.
  // A saved answer may predate storage of the wording the maker saw.
  if (country === "MT") check("priorJointWill",{is:"allar eignir ykkar eða flestar þeirra"});
  // Dutch used "exceptionally" instead of "unreasonably" difficult.
  // That question predates saving the wording displayed to the maker.
  if (country === "NO") check("priorJointWill",{
    nl:"buitengewoon moeilijk", es:"del segundo testador", it:"del secondo testatore",
  });
  // The Czech warning must identify beneficiaries. The Dutch family
  // question must refer to the children of each deceased child.
  // The earlier question could suggest joint ownership was required.
  // The Estonian explanation could be read as requiring only a booking.
  // Check the source stored with the original answer across languages.
  const currentTitle = id => {
    const cards = state.confirmedChecks?.[id];
    if (!validCheckCards(cards) || cards.length !== 1) return "";
    const title = cards[0][1];
    return Array.isArray(title) ? title[0] : title;
  };
  if (["DK","IS","NO"].includes(country) && state.answers?.undividedEstate === yes[0] &&
      (currentTitle("undividedEstate") !== undividedEstatePrompt || hasEarlierYes(state, "undividedEstate", {
        "pt": "uma herança indivisa nessas condições",
        "cs": "takovou nerozdělenou pozůstalost",
        "de": "einen solchen Nachlass ungeteilt",
        "fi": "tällainen jakamaton jäämistö",
        "fr": "une telle succession indivise",
        "hr": "takvu nepodijeljenu ostavinu",
        "it": "un’eredità indivisa di questo tipo",
        "mt": "wirt bħal dan",
        "nb": "et slikt uskiftet bo",
        "nl": "een dergelijke nalatenschap onverdeeld",
        "pl": "taki niepodzielony spadek",
        "sv": "ett sådant oskiftat bo",
        "zh-Hans": "持有这种未分割遗产"
      }, true)))
    stale.push("undividedEstate");
  if (country === "EE" && state.answers?.estonianPriorNotarial === yes[0]) {
    if (!currentTitle("estonianPriorNotarial").startsWith(estonianRevival + " "))
      stale.push("estonianPriorNotarial");
    else check("estonianPriorNotarial",{
      cs:"Osoby uvedené v původní notářské závěti",
      is:"hafa samband við lögbókanda um nýja erfðaskrá",
    });
  }
  check("benefitCheck",{sv:"eller räknar någon med att behöva sådana förmåner"},false);
  if (country === "US" && region === "TX" && state.answers?.descendants === familyYes)
    check("txFamilyScope",{
      de: "Kinder, die Sie um mindestens 30 Tage überleben",
      // One answer must cover both the family and the space on the form.
      es: "fallecido? ¿Puede incluir en las tablas",
      fr: "enfants décédés ? Pouvez-vous inscrire",
      it: "deceduti? Puoi riportare",
      nl: ["levend kleinkind van een overleden kind", "nog leeft? Kunt u al uw kinderen"],
      pt: "falecido? Consegue indicar",
      "zh-Hans": "（即您的孙辈）？您能否",
    });
  // Recheck when the old question could describe the importance of care
  // without asking how much help the person provided.
  if (country === "AT") check("austrianCare",{
    cs: "významnou péči",
    es: "cuidados importantes",
    fi: "merkittävää hoivaa",
    fr: "des soins importants",
    it: "assistenza rilevante",
    mt: "kura sostanzjali",
    pt: "cuidados significativos",
    sk: "významnú starostlivosť",
    "zh-Hans": "重要照护",
  });
  // Earlier translations did not distinguish a homestead lease from other land.
  if (country === "US" && region === "HI" && state.answers?.hawaiianHomeLands === yes[0]) {
    const cards = state.confirmedChecks?.hawaiianHomeLands;
    const title = validCheckCards(cards) && cards.length === 1 ? cards[0][1] : "";
    const prompt = Array.isArray(title) ? title[1] : title;
    if (!prompt.includes("homestead lease")) stale.push("hawaiianHomeLands");
  }
  // An earlier Oklahoma question could be read as asking about past
  // appointments. Reconfirm that no order applies at the time of signing.
  if (country === "US" && region === "OK") check("okCourtOrder",{
    is: "dómstóll hafi hvorki falið öðrum að fara með lögráð þín",
    // The governing law and the place of signing are separate questions.
    cs: "musíte v Oklahomě",
    de: "müssen Sie das Testament in Oklahoma",
    et: "peate Oklahomas testamendile ringkonnakohtuniku ees",
    fi: "Oklahomassa sinun on",
    hr: "u Oklahomi morate",
    mt: "f’Oklahoma trid",
    nl: "moet u in Oklahoma",
    pl: ["nie ustanowiono dla Ciebie sądowej opieki prawnej", "w Oklahomie musisz"],
    sk: "v Oklahome musíte",
    "zh-Hans": "法院没有对您实施人身监护",
  });
  // All editions once mentioned only a spouse. A saved yes is current only
  // if its recorded question also covered a deceased registered partner.
  if ((country === "FI" || country === "SE") && state.answers?.priorSpouseHeirs === yes[0]) {
    if (currentTitle("priorSpouseHeirs") !== priorSpouseHeirsPrompt)
      stale.push("priorSpouseHeirs");
  }
  if (country === "AU") {
    check("australianClaims",oldAustralianClaims);
    if (region === "SA") {
      check("saFamilyCare",oldCareWords);
      check("saVulnerableStepchild",oldDisabilityWords);
    }
  }
  // The article also covers benefits beyond individual legacies. The
  // separate exception check below already handles missing records.
  if (country === "CA" && region === "QC") check("quebecCareRecipients",{
    cs: "žádný z odkazů", es: "ninguno de los legados", et: "kavandatud annakut",
    hr: "nijedan zapis", mt: "l-ebda legat", pl: "planowanych zapisów",
    pt: "nenhum dos legados", sk: "žiadny z odkazov", "zh-Hans": "每一项遗赠",
  },false);
  // Earlier Québec translations could describe the article 761 exception
  // as marriage only. Recheck the actual language seen on either route.
  if (country === "CA" && region === "QC") check("quebecCareRecipients",{
    cs: "s výjimkou manžela či manželky", da: "modtageren er din ægtefælle",
    de: "für Ihren Ehepartner", es: "salvo al cónyuge", et: "välja arvatud abikaasa",
    fi: "lahjansaaja on puolisosi", fr: "sauf votre époux, votre épouse",
    hr: "osim bračnog druga", is: "viðtakandinn sé maki", it: "salvo il coniuge",
    mt: "ħlief għal konjuġi", nb: "unntak for din ektefelle", nl: "ontvanger uw echtgenoot",
    pl: "z wyjątkiem małżonka", pt: "salvo o cônjuge", sk: "s výnimkou manžela",
    sv: "mottagaren inte är din make", "zh-Hans": "但您的配偶或近亲除外",
  });
  // On the individual route “No” to a possible claim is the qualifying
  // answer. It used to ask only about maintenance in some languages.
  // The family route asks about actual reliance and has its own checks.
  if (!hasFamilyGift(state.answers || {})) check("supportCheck",{
    en:"including someone who lived with you.",
    da:["krav på forsørgelse","krav på underhold"], de:["Anspruch auf Unterhalt","Unterhaltsanspruch"],
    es:"prestación de manutención", et:"pärandvarast ülalpidamist", fi:["vaatia elatusta","vaatia elatusapua"],
    hr:"uzdržavanje", is:["kröfu um framfærslu","núverandi eða fyrrverandi maka"], it:"richiesta di mantenimento",
    mt:"jitlob manteniment", nb:"krav på underhold", nl:["op levensonderhoud","op onderhoud","en zulke hulp van u heeft gekregen"],
    pl:"środki na utrzymanie", pt:"prestação para o seu sustento", sv:"kräva underhåll",
    "zh-Hans":["经济供养","生活扶助"],
  });
  if (state.answers?.familyFit === yes[0] && earlierFamilySupport(state))
    stale.push("familyFit");
  if (familyConfirmationApplies(state)) {
    // An informal arrangement can conflict with the plan even when the
    // family never made an agreement. The individual route asks a different question.
    check("supportCheck",{
      cs: ["rodinnou dohodou","konkurenční rodinné dohody"], da: "familieaftale",
      de: "Familienvereinbarungen", es: ["acuerdos familiares en conflicto", "la forma en que se organiza su familia"],
      et: ["perekokkulepet", "konkurentsivõimelise perekorralduseta", "vastuollu pere elukorraldusega"],
      fi: "perhesopimuksia", fr: "accord familial incompatible",
      hr: ["sukobljenih obiteljskih dogovora", "načinom na koji je uređen obiteljski život"], is: "keppniskrafa fjölskyldu",
      it: ["accordi familiari concorrenti", "accordi familiari incompatibili", "con l’assetto familiare"],
      mt: "ftehim familjari kompetittiv", nb: "familieavtaler", nl: "familieafspraken",
      pl: "Twoi podopieczni", pt: ["acordo familiar incompatível","acordo familiar concorrente"],
      sk: ["rodinná dohoda","konkurenčnej rodinnej dohody"], sv: "familjeavtal",
      "zh-Hans": "无竞争家庭安排",
    });
    const fragment = state.answers.household === "Children first" ?
      "Þú átt hvorki hjónamaka né sambúðarmaka og öll börnin þín eru á lífi." :
      country === "GB" ? ["Þú ert enn í sambandi við maka þinn eða skráðan sambúðarmaka.", "Þú ert enn í sambandi við hjónamaka þinn"] :
      ["Þú átt engan fyrrverandi maka.", "Enginn fyrrverandi maki er til staðar,"];
    const partnerFirst = state.answers.household === "Partner, then children";
    const familyWords = {is:fragment};
    // A daughter may have a separate gift. The children-only check
    // includes adult children. Revisit only records with the old wording.
    if (partnerFirst) check("childSeparateGift",{it:"Hai indicato un figlio sia"},false);
    else familyWords.mt = "u t-tfal kollha tiegħek";
    // A single support claim can conflict with the plan. Separate claims
    // can also compete with one another. Match only the older endings.
    if (partnerFirst && country === "CA") Object.assign(familyWords,{
      cs:["vzájemně si konkurující nároky na výživu","žádný nárok na výživné není v rozporu s tímto plánem"],
      hr:"koji bi bili u sukobu s vašim planom.", is:[...fragment,"stangast á við þessa tilhögun."],
      mt:"li tmur kontra dan il-pjan.", pl:"które kolidują z tym planem.",
      sk:"ktorý by bol v rozpore s týmto plánom.", "zh-Hans":"与这项安排相冲突的扶养请求",
    });
    // On this route an ongoing marriage or civil partnership matters.
    // Ontario's broader partner question does not require either status.
    if (partnerFirst && country === "GB") Object.assign(familyWords,{
      fr: "votre conjoint ou partenaire civil enregistré",
      fi: "yhdessä puolisosi tai rekisteröidyn kumppanisi",
      pt: "Está junto do seu cônjuge ou parceiro civil registado.",
      "zh-Hans":"与这项安排冲突的扶养请求",
      et:"omavahel konkureerivad nõuded", is:[...fragment,"framfærslu eða eignir rekast á."],
      mt:"talbiet li jmorru kontra xulxin",
    });
    check("familyFit",familyWords,partnerFirst);
  }
  if (country === "GB" && ["ENG","WLS"].includes(region))
    check("englandWales",{
      et:"mis on seotud endise elukaaslase, teie leibkonna liikme", is:"krafa tengist fyrrverandi maka", "zh-Hans":"受您扶养者",
    });
  // Earlier cards could narrow stepfamily or parentage checks, or leave
  // unclear who must survive whom. Match the language actually shown.
  if (country === "GB" && ["ENG","WLS"].includes(region))
    check("familyTermsGB",{
      cs: ["bez nevlastních dětí", "i když už pár nežije spolu"],
      da: "I ikke er en sammenbragt familie",
      de: ["rechtliche Elternschaft unstrittig", "es sich nicht um eine Patchworkfamilie handelt",
        "hinterlässt Nachkommen, die Sie überleben"],
      es: ["su familia no es una familia reconstituida", "descendientes que le sobrevivan,"],
      et: "tegemist ei ole kärgperega",
      fi: "ettei kyse ole uusperheestä",
      fr: "aux familles qui ne sont pas recomposées",
      hr: ["pravni roditelji", "u obitelji nema pastoraka", "obiteljske odnose s pastorcima"],
      is: "ekki sé um stjúpfjölskyldu að ræða",
      it: "la tua famiglia non è una famiglia ricomposta",
      mt: ["min huma l-ġenituri legali", "ir-rabta legali bejn il-ġenituri u l-wild", "fil-familja hemm koppja li fiha"],
      nb: "dere ikke er en stefamilie",
      nl: ["het juridisch ouderschap", "u geen samengesteld gezin hebt", "Elk kind dat u overleeft"],
      pl: "rodzina nie jest rodziną zrekonstruowaną",
      pt: ["se não se tratar de uma família reconstituída", "descendentes que lhe sobrevivam,"],
      sk: "nejde o rodinu s nevlastnými deťmi",
      sv: "ni inte är en styvfamilj",
      "zh-Hans": ["法律上的亲子关系没有争议", "在您去世时仍在世的", "在您去世时仍健在的", "您的家庭不是重组家庭"],
    });
  // Parentage covers adult children too. For later births, vesting waits
  // for live birth and any applicable conditions. Recheck the affected card.
  if (country === "CA" && region === "ON" && hasFamilyGift(state.answers || {})) {
    check("familyMeaning",{
      da:"værge med forældreansvar", nb:"verge med foreldreansvar",
      fi:"hedelmöityshoitoja",
      pt:["medicamente assistida","pais legais de cada criança"],
    });
    check("ontarioLaterBirth",{fr:"dès sa naissance vivante et si"},false);
  }
  // Current citizenship or qualifying residence must be clear.
  if (country === "US" && region === "MD")
    check("usExecutorQualification",{
      "zh-Hans": "非马里兰州居民的人选",
      de: "US-Staatsangehörige und Personen",
      et: ["olema püsivalt elama asunud USAsse", "isiku kohtudokumente vastu võtma"],
      pt: "apresentar na conservatória uma designação irrevogável",
      fi: ["oikeus oleskella maassa pysyvästi", "oltava puolisosi,"],
      fr: "votre conjoint, un ascendant",
      is: "vera maki þinn,",
      hr: "s pravom stalnog boravka u SAD-u",
      nl: "aan de eis voor nationaliteit",
    });
  // The Illinois form does not include an acknowledgment. Check all felony
  // convictions even when the statutory exception would not apply.
  if (country === "US" && region === "IL")
    check("usExecutorQualification",{
      cs:"za takový čin odsouzen", de:"bei einer solchen Verurteilung",
      fi:"nimenomaista mainintaa tuomiosta", is:"hlotið slíkan dóm",
      mt:"għandha kundanna bħal din", sk:"za takýto trestný čin",
    });
  // Earlier guardian questions could imply that only national borders count.
  // Inspect the original language even after the maker switches languages.
  if (country === "GB" && ["ENG","WLS"].includes(region))
    check("guardianGB",{
      pl: ["Sprawujesz władzę rodzicielską", "sprawujący władzę rodzicielską"],
      es: "acuerdo transfronterizo", fr: "accord transfrontalier",
      it: "accordi transfrontalieri", pt: "acordo transfronteiriço",
      da: "på tværs af landegrænser",
      fi: "ylitä valtioiden rajoja",
      is: "yfir landamæri",
      mt: "li jinvolvi aktar minn pajjiż wieħed",
      nb: "på tvers av landegrenser",
      sv: "över landsgränser",
    });
  if (state.answers?.protectedShares === yes[0] && validPlace(state.place) && profile(state.place).civil)
    // The restriction covers what goes to the heir as well as separate legacies.
    check("protectedShares",{
      nl: "erven dit legaat niet automatisch",
      is: "Þú átt hvorki maka né skráðan sambúðarmaka",
      cs: ["neomezuje tyto odkazy","registrovaného partnera či partnerku"], es: "limita estos legados",
      hr: "ne ograničava ove zapise", mt: ["ma jillimita dawn il-legati","sieħeb jew sieħba rreġistrata","li tista’ tiret minflokha"],
      sk: ["neobmedzuje tieto závetné odkazy","registrovaného partnera ani partnerku"],
    });
  if (californiaConfirmationApplies(state))
    check("caRegistered",{
      "cs": "jste spolu u úřadu California Secretary of State zaregistrovali partnerský svazek označovaný jako „domestic partnership“",
      "fi": "oletteko te kaksi rekisteröineet parisuhteenne",
      "fr": "avez-vous enregistré ensemble un partenariat domestique auprès du secrétaire d’État de Californie",
      "hr": "ste s njom kod kalifornijskog državnog tajnika (California Secretary of State) registrirali životno partnerstvo pod nazivom „domestic partnership“",
      "is": [
        "skráð sem sambúðarmakar hjá embætti ríkisritara Kaliforníu",
        "hafið þið skráð parasamband ykkar (domestic partnership) hjá"
      ],
      "it": "avete registrato insieme una domestic partnership presso",
      "nl": "hebt u samen een partnerschap (domestic partnership) geregistreerd bij",
      "pl": "wspólnie zarejestrowaliście związek partnerski (domestic partnership) w",
      "sk": "ste spolu na úrade California Secretary of State zaregistrovali partnerský zväzok označovaný ako „domestic partnership“",
      "zh-Hans": "您是否与此人结婚或在加州国务卿处登记为家庭伴侣？"
    });
  return [...new Set(stale)];
}
export function recheckEarlierRecipients(state) {
  const stale = earlierConfirmations(state);
  // Old drafts can carry a contradictory statement in the name itself.
  // Reopen only the affected answers. The original record remains intact.
  const maker=state.answers.maker;
  const revisit=state.purpose!=="planning" && typeof maker==="string" &&
    (makerConcern(maker) || disclosesPressure(maker) || describedWill(maker));
  // An older personal message can contradict the same declaration. Keep
  // the text available for correction and reopen the approval it contradicts.
  const noted=state.purpose!=="planning" && (state.reviewNotes?.some(n=>noteConcern(n.text)) ||
    Object.entries(state.answers).some(([key,text])=>typeof text==="string" &&
      /^(?:noteText\d+|funeralDetails|petCare|petRequest|extraRequest|orgRequest\d+)$/u.test(key) && noteConcern(text)));
  if (!stale.length && !revisit && !noted) return state;
  const answers = {...state.answers}, confirmedChecks = {...state.confirmedChecks};
  for (const id of stale) {
    delete answers[id];
    // The superseded card marks a reopened question in an unfinished
    // draft. Keep it until the person confirms again.
    if (id !== "businessTransfer" && !(id === "familyFit" && earlierFamilySupport(state)))
      delete confirmedChecks[id];
  }
  const next={...state,answers,confirmedChecks,
    ...(state.clarifications ? {clarifications:{...state.clarifications}} : {})};
  if(revisit||noted){
    next.issues={...state.issues};
    reopenEligibility(profile(state.place),next,revisit?"maker":"eligible");
  }
  return next;
}
export function reopenEligibility(place,state,id){
  withdrawAnswer(place,state,"eligible");
  withdrawAnswer(place,state,"independentChoice");
  if(id==="maker")withdrawAnswer(place,state,id);
}
// An unchanged question can refer to different people after an edit. Only
// withdraw positive answers. Preserve unresolved issues and unrelated terms.
export function revisitChoices(p,state,id,previous,next,previousAnswers=state.answers){
  const a=state.answers;
  const clear=(...keys)=>{
    for(const key of keys)if(a[key]===YES)withdrawAnswer(p,state,key);
  };
  if (/^(?:extra(?:Recipient|Who|Amount|After)?|org(?:Name|Amount|Gift)|afterPersonal|afterCourt)\d*$/u.test(id)) {
    const before = cashApprovals({...previousAnswers,[id]:previous});
    const after = cashApprovals({...a,[id]:next});
    for (const [key, entries] of before) {
      if (a[key] !== skipped && a[key] !== deferred && entries !== after.get(key))
        withdrawAnswer(p,state,key);
    }
  }
  if (id === "household" && previous !== next && p.parentPlan) {
    // The fallback condition changes with the family plan, even when the
    // suggested name would be the same. Ask for it again under that condition.
    if (a.backup && a.backup!==skipped) withdrawAnswer(p,state,"backup");
    clear("familyFit","intent","supportCheck","familyMeaning","familyTermsGB","partnerOutright");
  }
  if (id === "children" || id === "partner") {
    const members = value => JSON.stringify([value].flat().filter(Boolean).map(nameIdentity).sort());
    if (members(previous) !== members(next)) {
      clear("familyFit","supportCheck","familyTermsGB","familyMeaning");
      if (id === "children") clear("guardianGB");
    }
  }
  // The same answer key covers two distinct Texas forms.
  if (id === "descendants" && p.key === "US-TX" && previous !== next) clear("courtOutright");
  if(["executor","alternate"].includes(id))
    clear("fiduciaryFit","executorAgeFit","usExecutorQualification");
  if(/^note(?:Topic|Text)\d+$/u.test(id) && recordsPlanningChoice("noteCheck",a.noteCheck))
    withdrawAnswer(p,state,"noteCheck");
  const pet=["petCarer","petBackup"].includes(id) && a.petPlan===transfer;
  if(pet)withdrawAnswer(p,state,"petPlan");
  const residue=["recipient","backup","oneAdult","multiple","txOthers","txAlternates","caBalance","txChoice","txAdditional"].includes(id);
  const family=["children","partner","spouse","formChildren","txLiving","household","marriage","descendants"].includes(id);
  const transferChanged=id==="petPlan" && [previous,next].includes(transfer);
  if(/^orgName\d+$/u.test(id)) clear("quebecCareRecipients");
  if(residue || family || pet || transferChanged || /^extra(?:Recipient|Who)\d*$/u.test(id)){
    clear("benefitCheck","giftSupport","recipientsCheck","childSeparateGift","quebecCareRecipients");
    if(residue)clear("adultResidueRecipients","protectedShares","slovakHeir");
  }
}
// Distinguish losing an entered detail from renewing a dependent confirmation.
// A removed gift, person or personal instruction always needs a warning.
export function losesDetails(fields, before, after, edited) {
  return fields.some(q => q.id !== edited && Object.hasOwn(before, q.id) && !Object.hasOwn(after, q.id) &&
    (q.kind || ["execution","caBalance","custodyAge","txChoice","household","marriage","descendants","funeral","petPlan","mainePaperChoice"].includes(q.id)) &&
    before[q.id] !== "Leave open" && before[q.id] !== skipped);
}
export function recordedCard(title,answer,lines) {
  return [currentLanguage(), ...[title,answer,...lines].filter(Boolean).map(source => {
    const visible = display(source);
    const format = captureWording(source);
    if (format) return [source,visible,format];
    return visible === source ? source : [source,visible];
  })];
}
export function withdrawAnswer(p,state,id) {
  const checks = state.confirmedChecks || {};
  const ids = new Set([id]);
  const earlierCards = [];
  let earlierRemoved = false;
  // An automatic repeat is one confirmation. Remove both copies when
  // it is withdrawn, including older drafts that predate recorded cards.
  if (checkValue(state.answers[id])) {
    for (const [source,value] of Object.entries(state.answers)) {
      if (value !== YES) continue;
      for (const repeat of coveredLater(source,p,state.answers)) {
        if (state.answers[repeat] !== YES || id === source && Array.isArray(checks[repeat])) continue;
        if (id !== source && id !== repeat) continue;
        ids.add(source);
        ids.add(repeat);
        if (id === repeat) {
          earlierRemoved = true;
          // Each repeat covers the last card. Keep the independently answered
          // parts as a private record after the combined approval is withdrawn.
          if (validCheckCards(checks[source])) earlierCards.push(...checks[source].slice(0,-1));
        }
      }
    }
  }
  for (const key of ids) {
    delete state.answers[key];
    if (key === "adviceFor") delete state.adviceForFormat;
    if (key === "extraRequest") delete state.extraRequestFormat;
    if (state.issues) delete state.issues[key];
    if (state.confirmedChecks) delete state.confirmedChecks[key];
    if (state.clarifications) delete state.clarifications[key];
  }
  return {earlierRemoved,earlierCards};
}
function checkedRecord(record) {
  if (!Array.isArray(record) || record.length>25000) throw Error("Invalid private notes record.");
  return record.map((entry,index)=>{
    if (!Array.isArray(entry) || (entry.length!==2 && entry.length!==3)) throw Error("Invalid private notes entry.");
    const [label,value]=entry;
    if (typeof label!=="string" || !label.length || label.length>140 || typeof value!=="string" || !value.length || value.length>1000 ||
        /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(label+value) || sensitive(value)) throw Error("Invalid private notes text.");
    if (entry.length === 2) return [label,value];
    const saved = entry[2];
    if (saved?.format) {
      const valid = label === "Earlier choice to revisit" ? validAdviceForFormat(saved.format) :
        label === "For local advice" && validExtraRequestFormat(saved.format);
      if (!valid) throw Error("Invalid private notes check.");
      return [label,value,{format:saved.format}];
    }
    if (label === questionToDiscuss) {
      if (!validCheckCards(saved)) throw Error("Invalid private notes check.");
      return [label,value,saved];
    }
    if (label === "Funeral or memorial" && value === burialOption && recordedBurial(saved))
      return [label,value,saved];
    const covered = Number.isInteger(saved) && saved >= 0 && saved < index && validCheckCards(record[saved]?.[2]);
    if (!checkValue(value) || (!covered && !validCheckCards(saved))) throw Error("Invalid private notes check.");
    return [label,value,saved];
  });
}
const earlierChoicesNotice = "My earlier choices are listed separately below.";
export function usesEarlierChoicesNotice(state) {
  return Boolean(state.record?.length) && state.answers.wishes===earlierChoicesNotice;
}
// Saved notes store a readable transcript. Only translate values identifiable as
// choices on their original question. Names, wishes and unknown older rows stay verbatim.
export function planningEntries(place,record=[]) {
  if(!record.length)return [];
  const selected=profile(place), answers={};
  // A saved transcript has no route field. Only a known court-form answer
  // identifies the separate Maine interview and its charity options.
  const maineForm=selected.key==="US-ME" && record.some(([label,value]) =>
    label==="Maine statutory family will" && (mainePaperChoices.includes(value) || value===maineEarlierChoice) ||
    /^Gift [1-3] · Terms$/.test(label) && value==="A charity");
  const p=maineForm ? {...selected,route:"statutory"} : selected;
  let byLabel=new Map(), changed=true, previous="", position=-1;
  return record.flatMap(([storedLabel,value,saved])=>{
    const label=currentCopy(storedLabel);
    if (saved?.format) return [[label,display(restoreWording(giftReferenceFormat(saved.format,p,answers))),false]];
    if (label === questionToDiscuss)
      return Array.isArray(saved) ? retainedCheckRows(saved.slice(0,-1)) : [[label,value,false]];
    if (isMaineCourtReferral(label,value)) return [[label,value,false]];
    if(changed && (!byLabel.has(label) || byLabel.get(label).index<=position)){
      // Different steps can share a heading. Use interview order, including
      // when a skipped field is absent from this discussion transcript.
      // Look up follow-ups to omitted names without inventing a person's name
      // or writing anything into the saved or active answers.
      const lookup=p.route==="official" ? {familyGuardian:skipped,recipient:skipped,custodian:skipped,...answers} :
        p.country==="GB" ? {care:skipped,...answers} : answers;
      const list=questions(p,lookup);
      position=list.findIndex(q=>q.id===previous);
      byLabel=new Map();
      for (let i=position+1; i<list.length; i++) {
        const field=list[i];
        if (!Object.hasOwn(answers,field.id) && !byLabel.has(field.label)) byLabel.set(field.label,{field,index:i});
        // Recognize the former label only when reading a planning transcript.
        // Keep its own text and never treat it as an answer to the new question.
        if (field.id === "priorSpouseHeirs" && !Object.hasOwn(answers,field.id) &&
            (p.key === "FI" || p.key === "SE"))
          byLabel.set("Property from a deceased spouse",{field,index:i});
      }
      changed=false;
    }
    const q=byLabel.get(label)?.field;
    // The earlier row already contains the actual question and answer for an
    // automatically satisfied repeat check. The raw transcript still keeps both.
    if (!q) return Number.isInteger(saved) ? [] : saved ? retainedCheckRows(saved) : [[label,value,false,true]];
    const preset=Boolean(q.values?.includes(value) || q.id==="mainePaperChoice" && value===maineEarlierChoice);
    if(preset || q.kind){
      answers[q.id]=q.kind==="names" && !preset ? value.split(", ") : value;
      position=byLabel.get(label).index;
      previous=q.id;
      changed=true;
    }
    if (saved !== undefined && !preset) return [[label,value,false]];
    if (Number.isInteger(saved)) return [];
    if (burialChoice(q.id,value)) {
      const previous = !recordedBurial(saved) && earlierBurial[currentLanguage()];
      return previous ? [[label,previous,false]] : [[label,value,true]];
    }
    if (saved) {
      // Re-register localized substitutions for this original route on a language change.
      interviewCards(q,p,answers);
      return retainedCheckRows(saved);
    }
    if (preset && checkValue(value)) return [[label,earlierCheck,true]];
    if (preset && q.id === "caBalance" && value === "1 · Registered spouse or partner, then descendants")
      return [[label,sentence("{0} · {1}","1",wording(californiaSpouseChoice)),true]];
    if (preset && q.id === "caExtras" && value === "Use my balance choice for everything")
      return [[label,"Apply my choice for the rest of my estate to my home, personal belongings and cash.",true]];
    return [[label,preset ? friendlyValue(value,p) : value,preset]];
  });
}
export function preserveAsNotes(p,state,unresolvedLabel="",unresolvedCards=[]) {
  const record = [...(state.record || [])], checkRows = new Map();
  for (const q of questions(p,state.answers)) {
    if (!Object.hasOwn(state.answers,q.id) || state.answers[q.id] === skipped) continue;
    const value = formatValue(state.answers[q.id]);
    const entry = [q.label,value];
    const format = savedAdviceFormat(state,q.id);
    if (format) entry.push({format});
    const saved = q.values?.includes(value) ? state.confirmedChecks?.[q.id] : undefined;
    if (burialChoice(q.id,value) && recordedBurial(saved)) {
      entry.push(saved);
    } else if (checkValue(value) && validCheckCards(saved)) {
      checkRows.set(q.id,record.length);
      entry.push(saved);
    } else if (checkValue(value) && typeof saved === "string" && checkRows.has(saved)) {
      entry.push(checkRows.get(saved));
    }
    record.push(entry);
  }
  for(const [id,[part,answer,note]] of Object.entries(state.issues || {})){
    const q=questions(p,state.answers).find(q=>q.id===id);
    const saved=state.confirmedChecks?.[id];
    const entry=[questionToDiscuss,q?display(q.label)+": "+display(answer):display(answer)];
    if(validCheckCards(saved)) entry.push(saved);
    record.push(entry);
    if(note)record.push([questionToDiscuss,note]);
  }
  if (unresolvedLabel) record.push(unresolvedCards.length ? [questionToDiscuss,unresolvedLabel,unresolvedCards] : [questionToDiscuss,unresolvedLabel]);
  const answers={appointment:"Yes, all apply"};
  // A paused name remains an issue for discussion, never the name on the notes.
  if (state.answers.maker && state.answers.maker!==skipped)
    Object.assign(answers,{maker:state.answers.maker,wishes:earlierChoicesNotice,extra:"Nothing else"});
  for(const q of questions({...p,route:"planning"},state.answers)){
    if (!q.planStep || /^org/.test(q.id) || !state.answers[q.id] || state.answers[q.id] === skipped) continue;
    const value = state.answers[q.id];
    // Keep both original spellings in the transcript. Do not repeat an ambiguous carer as an appointment.
    answers[q.id] = q.optional && q.kind === "name" && !readAnswer(q, value, answers).value ? "Leave open" : value;
  }
  if(state.answers.orgGift1==="I’m done")answers.orgGift1=state.answers.orgGift1;
  const funeral = state.confirmedChecks?.funeral;
  const proof = answers.funeral === burialOption && recordedBurial(funeral) ? {confirmedChecks:{funeral}} : {};
  return validateState({version:2,purpose:"planning",place:state.place,answers,record,...proof,reviewNotes:state.reviewNotes,...(state.issues?.opening?{issues:{opening:state.issues.opening}}:{})});
}
function checkedReviewNotes(notes, p) {
  if(notes===undefined)return [];
  if(!Array.isArray(notes))throw Error("Invalid review notes.");
  const seen=new Set();
  const validText=(value,limit)=>typeof value==="string" && value.trim().length>0 && value.length<=limit && !/[\p{Cc}\p{Cf}]/u.test(value);
  return notes.map(note=>{
    if(!note || typeof note.id!=="string" || !/^[a-zA-Z][a-zA-Z0-9]{0,55}$/.test(note.id) || Object.hasOwn(Object.prototype,note.id) ||
      !Number.isInteger(note.part) || note.part<0 || note.part>150 || !validText(note.question,3000) ||
      note.caption!==undefined && !validText(note.caption,3000) || note.format!==undefined && !validStoredWording(note.format) ||
      !validText(note.text,600) || sensitive(note.text))throw Error("Invalid review notes.");
    const id=note.id === "residueRefusal" && p.route !== "planning" ? residueRefusalKey(p) : note.id;
    const key=id+"/"+note.part;
    if(seen.has(key))throw Error("Duplicate review note.");
    seen.add(key);
    return {id,part:note.part,question:note.question,...(note.caption?{caption:note.caption}:{}),
      ...(note.format?{format:note.format}:{}),text:note.text};
  });
}
// Only an existing account revision may be edited out of interview order.
// All present answers must still belong to the selected route and pass validation.
export function validateAccountDraft(state, documentLanguage = currentLanguage()) {
  return checkState(state, false, false, documentLanguage, true);
}
export function validateState(state, complete = false, importing = false, documentLanguage = currentLanguage()) {
  return checkState(state, complete, importing, documentLanguage, false);
}
function checkState(state, complete, importing, documentLanguage, editingDraft) {
  if (
    !state ||
    ![1, 2].includes(state.version) ||
    !validPlace(state.place) ||
    !state.answers ||
    typeof state.answers !== "object" ||
    Array.isArray(state.answers)
  )
    throw Error("Invalid continuation file.");
  const selected = {...profile(state.place),documentLanguage};
  // Old appointment files contain wishes only. Keep their purpose on import.
  // Never turn an old collection of notes into a dispositive instrument.
  const legacyNotes = !state.purpose && selected.route === "deposit" && Object.hasOwn(state.answers,"appointment");
  const purpose = legacyNotes ? "planning" : state.purpose;
  if (state.purpose !== undefined && state.purpose !== "planning" && !(state.purpose==="statutory" && selected.key==="US-ME"))
    throw Error("Unrecognized type of kit.");
  if (state.record !== undefined && purpose!=="planning") throw Error("A private notes record cannot be used in a will.");
  const record = state.record === undefined ? [] : checkedRecord(state.record);
  const p =
    purpose === "planning"
      ? { ...selected, route: "planning" }
      : purpose==="statutory" ? {...selected,route:"statutory"} : selected;
  if (state.version === 1) p.legacy = true;
  const reviewNotes=checkedReviewNotes(state.reviewNotes,p);
  if(complete && !["planning","professional"].includes(p.route)){
    const conflict=reviewNotes.find(note=>noteConcern(note.text));
    if(conflict)throw Object.assign(new Error("Please check the answers in the chat."),{answerId:conflict.id});
  }
  const issues={};
  if(state.issues!==undefined){
    if(!state.issues || typeof state.issues!=="object" || Array.isArray(state.issues))throw Error("Invalid review details.");
    for(const [id,row] of Object.entries(state.issues)){
      if(!/^(?:[a-zA-Z][a-zA-Z0-9]{0,55})$/.test(id) || Object.hasOwn(Object.prototype,id) || !Array.isArray(row) || ![2,3].includes(row.length) || row.length===3 && (typeof row[2]!=="string" || !row[2].trim() || row[2].length>600 || /[\p{Cc}\p{Cf}]/u.test(row[2]) || sensitive(row[2])) || !Number.isInteger(row[0]) || row[0]<0 || row[0]>150 || typeof row[1]!=="string" || !row[1].trim() || row[1].length>650 || /[\p{Cc}\p{Cf}]/u.test(row[1]) || sensitive(row[1]) || id!=="opening" && state.answers[id]!==skipped)throw Error("Invalid review details.");
      issues[id]=[...row];
    }
  }
  const answers = {};
  const incoming = {...state.answers};
  const clarifications = {};
  if (p.route !== "planning" && residueRefusalKey(p) === "wholeInheritanceRefusal") {
    // An earlier answer about refusing a share cannot confirm renunciation of the entire inheritance.
    if (Object.hasOwn(incoming, "residueRefusal")) {
      if (Object.hasOwn(incoming, "wholeInheritanceRefusal")) throw Error("Please check the answers in the chat.");
      if (incoming.residueRefusal === skipped && issues.residueRefusal) {
        incoming.wholeInheritanceRefusal = skipped;
        issues.wholeInheritanceRefusal = issues.residueRefusal;
        delete issues.residueRefusal;
      } else if (incoming.residueRefusal !== yes[0]) {
        throw Error("Please check the answers in the chat.");
      }
      delete incoming.residueRefusal;
    }
  }
  if (p.route === "statutory" && Object.hasOwn(incoming, "maineResidueChoice")) {
    if (Object.hasOwn(incoming, "mainePaperChoice")) throw Error("Please check the answers in the chat.");
    const previous = incoming.maineResidueChoice;
    if (previous === yes[0]) {
      // That maker elected not to use B on the earlier Revisor publication. No A or C was selected.
      incoming.mainePaperChoice = maineEarlierChoice;
    } else {
      const refusal = ["No", "No or unsure", "I’m not sure"].includes(previous);
      if (!refusal && !(previous === skipped && issues.maineResidueChoice))
        throw Error("Please check the answers in the chat.");
      incoming.mainePaperChoice = skipped;
      issues.mainePaperChoice = issues.maineResidueChoice || [0, previous];
    }
    delete incoming.maineResidueChoice;
    delete issues.maineResidueChoice;
  }
  if (p.route === "statutory") {
    // A visitor could save a private note before answering the former question.
    for (const note of reviewNotes) {
      if (note.id === "maineResidueChoice" && !reviewNotes.some(other => other.id === "mainePaperChoice" && other.part === note.part))
        note.id = "mainePaperChoice";
    }
  }
  // The old scope question explicitly ruled out owning a business. Its key was
  // retired so an unfinished new interview can never be mistaken for that answer.
  if (Object.hasOwn(incoming, "scope")) {
    if (purpose || incoming.scope !== yes[0] || ["estateScope","businessOwnership","businessTransfer","businessWishes"].some(key => Object.hasOwn(incoming,key)))
      throw Error("Please check the estate and business answers in this file.");
    delete incoming.scope;
    incoming.businessOwnership = noBusiness;
    incoming.estateScope = yes[0];
  }
  // Some earlier kits contained a private interview for a state now delivered
  // only as an unchanged blank publication. Preserve the old answers as readable
  // wishes on import; do not use them to select or fill any will in that state.
  const oldSlovakWill = p.key === "SK" && Object.hasOwn(incoming,"backup");
  if (importing && !purpose && ((p.route === "fixed" && Object.keys(incoming).some(id=>!questions(p,incoming).some(q=>q.id===id))) || oldSlovakWill)) {
    // Preserve the groups whose totals the maker actually approved. These
    // older entries are for the private transcript only, never a new will.
    const previous = {...p, archivedGiftIdentity:earlierGiftIdentity,
      ...(oldSlovakWill ? {legacySlovakBackup:true} : {route:"paper"})};
    const checked = {}, priorItems = new Set();

    let qs;
    try { qs = questions(previous,incoming); } catch { throw Error("Invalid earlier interview."); }
    for (const q of qs) {
      if (!Object.hasOwn(incoming,q.id)) continue;
      const value=incoming[q.id];
      if (q.kind==="names" ? !Array.isArray(value) || value.some(v=>typeof v!=="string") : typeof value!=="string") throw Error("Invalid earlier answer.");
      const r=parseAnswer(q,Array.isArray(value)?value.join(","):value,checked,priorItems,normalize,false);
      if (!r.value) throw Error("Please keep the original file to read these earlier answers.");
      checked[q.id]=r.value;
      if (q.kind==="item") priorItems.add(itemIdentity(r.value,true));
    }
    if (Object.keys(checked).length!==Object.keys(incoming).length) throw Error("Invalid earlier interview.");
    return preserveAsNotes(previous,{...state,answers:checked});

  }
  // Previous England/Wales interviews only admitted childless single makers.
  // Their explicitly confirmed branch maps to the equivalent choice; the new
  // support, property and independence confirmations still need fresh replies.
  if (p.country === "GB" && p.parentPlan && p.route !== "planning" && !Object.hasOwn(incoming,"household") && incoming.familyFit === yes[0]) incoming.household="One adult beneficiary";
  const review = {...state,answers:incoming};
  if (p.route === "planning") review.purpose = "planning";
  for (const id of earlierConfirmations(review)) delete incoming[id];
  const pendingSupport = !Object.hasOwn(incoming,"familyFit") && earlierFamilySupport(review);
  const pendingBusiness = p.route !== "planning" && !Object.hasOwn(incoming,"businessTransfer") &&
    earlierBusinessTransfer(review);
  const seenItems = new Set();
  // Derive the expected sequence once, then validate in order against previously accepted answers.
  // Uploaded JSON can contain only the scalar and names payloads emitted by this app.
  for (const value of Object.values(incoming)) {
    if (typeof value !== "string" && !(Array.isArray(value) && value.every(x => typeof x === "string")))
      throw Error("Invalid saved answer.");
  }
  let list;
  let earlierNameConflict = "";
  try { list = questions(p, incoming); } catch { throw Error("Invalid saved answers."); }
  // A changed family plan can require new names before the existing maker
  // and executor fields. Keep only these gaps while final consent is open.
  const editingHousehold = p.parentPlan && p.route !== "planning" &&
    (hasFamilyGift(incoming) || incoming.household === "One adult beneficiary") &&
    !Object.hasOwn(incoming,"intent");
  let gap=false;
  for (const q of list) {
    if (!Object.hasOwn(incoming, q.id)) {
      if (complete) throw Error("Please complete the remaining questions.");
      // A contradiction can reopen screening and the name after later
      // questions have been answered. Only a draft may have those gaps.
      if (p.route!=="planning" && ["eligible","independentChoice","maker"].includes(q.id)) continue;
      // In-place gift edits can require fresh confirmation while other recorded gifts remain valid.
      // These relationship confirmations can reopen after other details
      // have been entered. Completion still requires a new answer above.
      if (editingHousehold && ["familyFit","partner","children","care","trustee","coTrustee","recipient","backup","intent","partnerOutright"].includes(q.id)) continue;
      if (q.id === "familyFit" && (pendingSupport || p.parentPlan && familyConfirmationApplies(state))) continue;
      if (q.id === "caRegistered" && californiaConfirmationApplies(state)) continue;
      // Rechecking the Texas form's property explanation does not select
      // the family branch or change any names. Require it before completion.
      if (q.id === "giftFit" && p.key === "US-TX") continue;
      // A previous name edit can reopen this choice. A completed will
      // still requires an explicit answer before the list can be used.
      if (q.id === "txAdditional" && p.key === "US-TX" && incoming.recipient) continue;
      // A reopened screening question is a gap in a draft only. It does
      // not select or remove later questions. Completion still requires it.
      if (q.id === "businessTransfer" && pendingBusiness) continue;
      if (q.id === "businessWishes" || q.id === "estateScope" || (q.id === "localLaw" && ["US","NZ"].includes(p.country))) continue;
      // A change in the timing explanation or in the scope of the
      // notes check can leave a gap before other valid saved choices.
      if (q.id === "intent" && !p.civil && p.country !== "GB" && p.key !== "CA-ON") continue;
      if (q.id === "noteCheck" && !["planning","professional"].includes(p.route)) continue;
      const recheckingGift = q.giftField === "extraFit" && [item,cash].includes(incoming[q.giftStart]);
      if (q.planStep || q.supplementalCheck || recheckingGift || ["extraTotal","extraRecipient","extraItem"].includes(q.giftField)) continue;
      gap=true;continue;
    }
    if(gap && !q.planStep && !editingDraft)throw Error("Unrecognized or out-of-order saved answers.");
    const raw = incoming[q.id];
    if(raw===skipped && Object.hasOwn(issues,q.id)){answers[q.id]=skipped;continue;}
    if (q.kind === "names") {
      if (!Array.isArray(raw) || raw.some((x) => typeof x !== "string"))
        throw Error("Invalid names.");
    } else if (typeof raw !== "string") {
      throw Error("Invalid saved answer.");
    }
    // Saved facts can span editions. Keep the full English list on import or in
    // notes, and explain how to use it before issuing a shorter bilingual form.
    const longerTexasList = q.id === "txAlternates" && q.max === 8 && raw.length > 8 && raw.length <= 10;
    if (longerTexasList && complete && !needsAdvice(incoming)) throw Error(texasAlternateCapacityError);
    const input = Array.isArray(raw) ? raw.join(",") : raw;
    let result = parseAnswer(
      longerTexasList ? {...q, max: 10} : q,
      input,
      // Retain an old entry while the draft is being edited. Require the
      // corrected name on new answers and before preparing any document.
      answers, seenItems, nameIdentity, complete,
    );
    if (importing && result.error && (["name","names"].includes(q.kind) || q.texasItem && input.normalize("NFKC").trim()==="XXXX")) {
      // Older forms could accept the maker's other name as a beneficiary
      // or a field marker as a real answer. Preserve these only for discussion.
      const oldAnswers = p.key === "US-TX" && q.id === "formChildren" ? {...answers, spouse: undefined} : answers;
      const former = {...q,texasConflicts:undefined,texasItem:false};
      const previous = readAnswer(longerTexasList ? {...former, max: 10} : former, input, oldAnswers, seenItems, normalize);
      if (previous.value) {
        if (purpose === "planning" && q.optional) {
          record.push([q.label, formatValue(previous.value)], ["Question to discuss", result.error]);
          result = {value: "Leave open"};
        } else {
          earlierNameConflict = result.error;
          result = previous;
        }
      }
    }
    if (!result.value || (q.giftField==="extraTotal" && result.value!==raw))
      throw Object.assign(new Error("Please check the answers in the chat."), {answerId:q.id});
    answers[q.id] = result.value;
    // Older drafts remain editable. Match the exact spelling, full ordered
    // list and question when preparing a new file, including on the server.
    const check = answerClarification(q,result.value);
    if (check) {
      if (state.clarifications?.[q.id] === check.proof) clarifications[q.id] = check.proof;
      else if (complete) throw Object.assign(new Error("Please check the answers in the chat."),{answerId:q.id});
    }
    if (q.giftField==="extraItem" || /^orgItem\d+$/.test(q.id)) seenItems.add(itemIdentity(result.value,!complete));
  }
  // Aliases may normalize a choice, but may never change which fields a complete file requires.
  if (Object.hasOwn(answers,"adviceOverride") && !Object.hasOwn(answers,"adviceFor") && Object.hasOwn(answers,"extraRequest"))
    throw Error("Please identify the earlier gift for local advice.");
  if (complete && questions(p, answers).some(q => !Object.hasOwn(answers,q.id)))
    throw Error("Please complete the remaining questions.");
  if (Object.keys(answers).length !== Object.keys(incoming).length)
    throw Error("Unrecognized or out-of-order saved answers.");
  if (earlierNameConflict) return preserveAsNotes(p,{...state,answers},earlierNameConflict);
  // Only evidence tied to a current answer or an explicitly paused check survives.
  // Recorded cards cannot confirm a will in place of an answer.
  const acceptedIds = new Set(state.confirmedChecks ? questions(p,answers).filter(q =>
    (checkValue(answers[q.id]) || recordsPlanningChoice(q.id,answers[q.id]) || confirmedOrganizationGift(q.id,answers[q.id],answers)) && q.values?.includes(answers[q.id])).map(q => q.id) : []);
  const confirmedChecks = Object.fromEntries(Object.entries(state.confirmedChecks || {}).filter(([id,saved]) =>
    (acceptedIds.has(id) || id === "businessTransfer" && pendingBusiness ||
      id === "familyFit" && pendingSupport ||
      answers[id] === skipped && Object.hasOwn(issues,id)) && validCheckCards(saved) ||
    acceptedIds.has(id) && typeof saved === "string" && acceptedIds.has(saved) && validCheckCards(state.confirmedChecks[saved])));
  const adviceForFormat = savedAdviceFormat({...state,answers},"adviceFor");
  const extraRequestFormat = savedAdviceFormat({...state,answers},"extraRequest");
  return {
    ...(Object.keys(clarifications).length ? {clarifications} : {}),
    ...(Object.keys(confirmedChecks).length ? {confirmedChecks} : {}),
    ...(adviceForFormat ? {adviceForFormat} : {}),
    ...(extraRequestFormat ? {extraRequestFormat} : {}),
    version: state.version,
    ...(purpose ? { purpose } : {}),
    ...(record.length || state.record !== undefined ? {record} : {}),
    ...(Object.keys(issues).length ? {issues} : {}),
    ...(reviewNotes.length ? {reviewNotes} : {}),
    place: { country: p.country, region: p.region },
    answers,
  };
}
export function savedAdviceFormat(state, id) {
  if (!state.answers[id] || state.answers[id] === skipped) return;
  if (id === "adviceFor" && validAdviceForFormat(state.adviceForFormat))
    return giftReferenceFormat(state.adviceForFormat,state.place,state.answers);
  if (id === "extraRequest" && validExtraRequestFormat(state.extraRequestFormat)) return state.extraRequestFormat;
}
export function savedAnswerText(state, id) {
  const format = savedAdviceFormat(state, id);
  return format ? display(restoreWording(format)) : formatValue(state.answers[id]);
}
export const formatValue = (value) =>
  Array.isArray(value) ? value.join(", ") : value;
export function authority(p) {
  if (p.key === "CA-ON")
    return ["Ontario’s will and signing rules", p.legalSource];
  if (p.key === "US-TX")
    return [
      "Texas Supreme Court will forms",
      "https://www.txcourts.gov/rules-forms/forms/",
    ];
  if (p.key === "US-CA")
    return [
      "California statutory will",
      "https://www.leginfo.ca.gov/pub/15-16/bill/sen/sb_1001-1050/sb_1005_bill_20160627_enrolled.pdf#page=102",
    ];
  return ["Local succession rules", p.legalSource];
}

// Only a single French jewellery description can treat “or” as gold.
// Restrict optional engraving details to a date, keeping alternatives,
// extra gifts, conditions and borrowing subject to the usual checks.
// This changes only the validation input. The will keeps the original text.
function itemTermsForReview(text) {
  const gold = /^(?:(?:(?:ma|mon|la|le|une?) |l[’']))?(?:bague|alliance|anneau|bracelet|collier|chaîne|pendentif|montre|broche|chevalière|médaille|médaillon) en or(?: blanc| jaune| rose)?(?: gravée?(?: en| le)? (?:\d{1,2} )?(?:(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre) )?\d{4})?$/iu;
  return gold.test(text) ? text.replace(/ en or\b/iu, " doré") : text;
}
