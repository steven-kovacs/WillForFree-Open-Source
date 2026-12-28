import test from "node:test";
import assert from "node:assert/strict";
import {fixture} from "./fixtures.mjs";
import {copyByHand,executionProfile,planDescription,profile,markets,regions} from "../public/markets.js";
import {questions,readAnswer,validateState,preserveAsNotes,texasAlternates,recordedCard} from "../public/will.js";
import {after,sections,signing} from "../public/document.js";
import {interviewCards,courtFormLines} from "../public/interview-copy.js";
import {renderLocalRules} from "../public/legal-locations.js";
import {helpFor} from "../public/interview-help.js";
import {canadianGiftClause, courtOutrightChoice, survivalHelp, texasChildlessSpouseGift} from "../public/survival.js";
import {languages,setLanguage} from "../public/locale.js";
import {supportsGifts,giftCurrency,wishesProfile} from "../public/extras.js";
import {skipped} from "../public/planning.js";
import {documentUse} from "../public/release.js";
import {readFile} from "node:fs/promises";
import {appointmentContacts, appointmentInterpreter, appointmentPapers, appointmentRequest, depositCustody, dutchWitnesses, europeanNetherlands, procedures} from "../public/procedures.js";
const home=(country,region="")=>({country,region});
test("directed signing and witnessing keep the sensory range requirement with the right person", async () => {
  const rules = Object.fromEntries(["WI","NM","ND","SD","AK","HI","ME","MA","MI","MT","NJ","UT"].map(region => [region,profile(home("US",region)).rule]));
  assert.match(rules.WI,/each witness’s conscious presence.*different times/);
  assert.match(rules.NM,/each see the signing.*will-maker and each other/);
  assert.match(rules.ND,/Alternatively,.*notary/);
  assert.match(rules.SD,/name as the signature in the will-maker’s conscious presence/);
  assert.match(rules.SD,/Each witness also signs in the will-maker’s conscious presence/);

  // One condition covers the directed signature. Wisconsin adds one for the
  // witnesses, and South Dakota also covers the maker during the witness steps.
  for (const [state,rule] of Object.entries(rules)) {
    assert.match(rule,/will-maker’s (?:name and )?conscious presence/,state);
    if (["AK","HI","ME","MI","MT","NJ","UT"].includes(state)) assert.match(rule,/within a reasonable time/,state);
  }
  assert.doesNotMatch(rules.MA,/within a reasonable time/);
  const sensoryRange = {
    cs:"alespoň jedním smyslem", da:"mindst én af sine sanser", de:"Sinne wahrnehmen",
    es:"al menos uno de sus sentidos", et:"vähemalt ühe meelega", fi:"ainakin yhdellä aistillaan",
    fr:"au moins un de ses sens", hr:"barem jednim osjetilom", is:"að minnsta kosti einu skilningarviti",
    it:"almeno uno dei suoi sensi", mt:"mill-inqas wieħed mis-sensi tiegħu", nb:"minst én av sansene sine",
    nl:"ten minste één zintuig", pl:"co najmniej jednego ze zmysłów", pt:"pelo menos um dos seus sentidos",
    sk:"aspoň jedným zo svojich zmyslov", sv:"minst ett av sina sinnen", "zh-Hans":"至少一种感官"
  };
  for (const language of Object.keys(languages).filter(code => code !== "en")) {
    const catalog = JSON.parse(await readFile(new URL("../public/locales/"+language+".json",import.meta.url),"utf8"));
    assert.ok(sensoryRange[language],language);
    for (const [state,rule] of Object.entries(rules)) {
      const text = catalog[rule];
      assert.ok(text,language+" "+state);
      assert.equal(text.split(sensoryRange[language]).length-1,["WI","SD"].includes(state) ? 2 : 1,language+" "+state);
    }
  }
  const german = JSON.parse(await readFile(new URL("../public/locales/de.json",import.meta.url),"utf8"));
  assert.match(german[rules.WI],/testierende Person anwesend sein und den Vorgang mit mindestens einem ihrer Sinne wahrnehmen können/);
  assert.match(german[rules.WI],/jeder Zeuge anwesend sein und den Vorgang mit mindestens einem seiner Sinne wahrnehmen können/);
});

test("general witness rules stay distinct from the recommended in-person ceremony", async () => {
  const ga = profile(home("US","GA")), md = profile(home("US","MD"));
  const nb = profile(home("CA","NB"));
  const load = async language => JSON.parse(await readFile(new URL("../public/locales/"+language+".json", import.meta.url), "utf8"));
  const [de, pl, mt, sv] = await Promise.all(["de","pl","mt","sv"].map(load));
  assert.match(de[ga.rule], /Testament persönlich bezeugen/);
  assert.match(pl[ga.rule], /osobiście poświadczyć testament/);
  // Georgia witnesses attest the will itself, even if the maker acknowledges a prior signature.
  const witnessText = {
    da: /bevidner og underskriver testamentet/,
    hr: /posvjedočuju oporuku i potpisuju je/,
    mt: /jattestaw it-testment u jiffirmawh/,
    nb: /bevitner og undertegner testamentet/,
    nl: /getuigen van het testament en ondertekenen/,
    sk: /dosvedčia závet a podpíšu ho/,
    sv: /bevittnar och undertecknar testamentet/,
    "zh-Hans": /为遗嘱作证并在遗嘱上签名/
  };
  for (const [language, expected] of Object.entries(witnessText)) {
    assert.match((await load(language))[ga.rule], expected, language);
  }
  assert.match(pl[nb.rule], /jako podpis to, jak nazywa się spadkodawca/);
  assert.match(mt[md.rule], /jattestaw it-testment.*preżenza fiżika/);
  assert.match(sv[md.rule], /bevittnar och undertecknar.*fysiskt närvarande/);
  for (const [rule, label] of [[ga.rule,"GA"], [md.rule,"MD"]]) {
    assert.doesNotMatch(de[rule], /die Unterzeichnung/, label);
    assert.doesNotMatch(pl[rule], /poświadcza podpisanie/, label);
  }
  const byStart = (copy,start) => {
    const keys = Object.keys(copy).filter(key => key.startsWith(start));
    assert.equal(keys.length,1,start);
    return copy[keys[0]];
  };
  assert.match(byStart(de,"If the estate shrinks,"), /frei von Vermächtnissen/);
  assert.match(byStart(sv,"A will records the maker"), /testatorns egen vilja/);
  assert.match(byStart(mt,"Check any company rules,"), /tkun sid ta’ vann/);
  assert.match(byStart(mt,"List what you own personally and"), /li hija sid il-vann/);
});

test("Canadian signing rules stay with the printed option before any handwriting alternative",()=>{
  const original=globalThis.document;
  const element=tag=>({
    tag, children:[],
    append(...items){this.children.push(...items);},
    replaceChildren(...items){this.children=items;},
  });
  globalThis.document={createElement:element};
  try {
    const printed=[];
    for(const region of Object.keys(regions.CA)){
      const p=profile(home("CA",region)),root=element("section");
      renderLocalRules(root,p);
      const details=root.children.find(node=>node.tag==="details");
      if(region==="ON"){
        assert.equal(details,undefined);
        assert.match(root.children[1].textContent,/printed will/);
        continue;
      }
      assert.equal(details.children[1].textContent,p.rule);
      const location="Signing rule for "+p.name;
      if(!p.handOption){
        assert.equal(details.children[0].textContent,location);
        continue;
      }
      printed.push(region);
      assert.equal(root.children[2],details);
      assert.equal(details.children[0].textContent,location+" · Print and sign with two witnesses");
      const hand=root.children[3].children[0];
      if(region==="NU")assert.equal(hand,p.handRule);
      else assert.match(hand,/^Handwriting is also available/);
    }
    assert.equal(printed.length,10);
  } finally {
    if(original===undefined)delete globalThis.document;
    else globalThis.document=original;
  }
});

test("the family fallback depends on all descendants and any prior gift to a surviving partner",()=>{
  for (const place of [home("CA","ON"),home("GB","ENG"),home("GB","WLS")]) {
    for (const household of ["Children first","Partner, then children"]) {
      const {answers}=fixture(place,{household});
      const [,gift]=sections(profile(place),answers).find(([name])=>name==="Gifts of my remaining estate");
      const priority=household==="Partner, then children" ? "my spouse or partner does not survive me and " : "";
      assert.ok(gift.includes("If "+priority+"none of my descendants survives me under these rules, I give the residue to "+answers.backup+" if they survive me."));
      assert.equal(gift.includes("my spouse or partner does not survive me"),Boolean(priority));
    }
  }
});
test("Ontario family branches and minor trusts use the same survival rule for a later-born descendant",()=>{
  for(const execution of ["Print and sign with two witnesses",copyByHand]){
    const place=home("CA","ON"),state=fixture(place,{execution,household:"Children first"});
    const p=executionProfile(profile(place),state.answers),will=sections(p,state.answers).flat().join(" ");
    assert.match(will,/conceived before my death and born alive after my death as surviving me/);
    assert.match(will,/conceived and born alive after my death.*section 1.1/);
    assert.match(will,/share vests upon live birth and satisfaction of any applicable statutory conditions/);
    const guide=after(p,state.answers).find(line=>line.includes("Estate Registrar for Ontario"));
    assert.match(guide,/married to you or living with you as a couple outside marriage at your death/);
    assert.match(guide,/written notice to the Estate Registrar for Ontario on the required form within six months of your death/);
    assert.match(guide,/born alive by the third anniversary of your death unless the Superior Court extends that deadline/);
    assert.match(guide,/court must declare you the child’s parent under section 12 of the Children’s Law Reform Act/);
    const q=questions(p,state.answers).find(q=>q.id==="ontarioLaterBirth");
    assert.equal(readAnswer(q,"No or unsure").stop,true);
    delete state.answers.ontarioLaterBirth;
    assert.deepEqual(validateState(state,false,true).answers,state.answers);
    assert.throws(()=>validateState(state,true),/remaining questions/);
  }
  const single=fixture(home("CA","ON"));
  assert.ok(!("ontarioLaterBirth" in single.answers));
  assert.doesNotMatch(after(profile(single.place),single.answers).join(" "),/Estate Registrar/);
});
test("the Czech heir's quarter is disclosed in the issued terms only when there is a legacy",()=>{
  const place=home("CZ"),p=profile(place);
  for(const [overrides,expectGift] of [[{},false],[{extra:"Give a fixed sum of money",extraAmount:"90000",extraRecipient:"Circe Dell"},true]]){
    const {answers}=fixture(place,overrides);
    assert.equal(sections(p,answers).flat().join(" ").includes("one quarter"),expectGift);
    assert.equal(after(p,answers).join(" ").includes("section 1633"),expectGift);
  }
});
test("a widow, an undivided estate and a vulnerable stepchild cannot be cleared by old general answers",()=>{
  for(const [place,id,term] of [
    [home("DE"),"germanBindingWill",/joint will with a spouse who has since died/],
    ...["FI","SE"].map(c=>[home(c),"priorSpouseHeirs",/unable to leave their heirs’ share/]),
    ...["DK","IS","NO"].map(c=>[home(c),"undividedEstate",/division with their heirs is postponed/]),
    [home("AU","SA"),"saVulnerableStepchild",/former spouse or domestic partner/],
  ]) {
    const p=profile(place),state=fixture(place),q=questions(p,state.answers).find(x=>x.id===id);
    assert.match(interviewCards(q,p,state.answers)[0].title,term);
    assert.ok(readAnswer(q,"No or unsure").stop,place.country);
    const old=structuredClone(state);delete old.answers[id];
    assert.deepEqual(validateState(old,false,true).answers,old.answers);
    assert.throws(()=>validateState(old,true),/remaining questions/);
    const unresolved={...state,answers:{...state.answers,[id]:skipped},issues:{[id]:[0,"No or unsure"]}};
    assert.equal(wishesProfile(p,validateState(unresolved,true).answers,unresolved.issues).route,"planning");
  }
});
test("a partner taking the residue does not erase a separate gift to the same maker’s adult child",()=>{
  for(const place of [home("CA","ON"),home("GB","ENG"),home("GB","WLS")]) {
    const p=profile(place),state=fixture(place,{household:"Partner, then children",children:"Harper Thorne, Jade Thorne",partner:"Rory Thorne",extra:"Give a fixed sum of money",extraRecipient:"Harper Thorne",extraAmount:"760"});
    const a=state.answers,will=sections(p,a),qs=questions(p,a);
    assert.match(will.find(([label])=>label==="Separate gift 1")[1],/760 to Harper Thorne if they survive me/);
    assert.match(will.find(([label])=>label==="Gifts of my remaining estate")[1],/residue of my estate to my spouse or partner, Rory Thorne/);
    assert.ok(readAnswer(qs.find(q=>q.id==="childSeparateGift"),"No or unsure").stop);
    assert.equal(qs.some(q=>q.id==="declinedGiftGB"),place.country==="GB");
    if(place.country==="GB"){
      assert.match(interviewCards(qs.find(q=>q.id==="declinedGiftGB"),p,a)[0].lines.join(" "),/partner refuses the residue.*child refuses their share/);
      assert.ok(will.some(([label,body])=>label==="If a separate gift fails" && /Section 33.*does not apply to the separate gifts/.test(body)));
      assert.match(after(p).join(" "),/affected gift.*court.*younger person is generally presumed/);
    }
  }
});
test("Yukon and Québec distinguish a living heir’s refusal from death in both signed and handwritten text",()=>{
  for(const region of ["YT","QC"])for(const execution of ["Print and sign with two witnesses",copyByHand]){
    const place=home("CA",region),state=fixture(place,{execution,...(region==="YT"?{extra:"Give a particular keepsake",extraItem:"Ember brooch",extraRecipient:"Cleo Ash"}:{})});
    const p=executionProfile(profile(place),state.answers),will=sections(p,state.answers);
    const disposition = region === "QC" ? /renounces the whole inheritance.*backup takes it.*indivisible/ : /validly refuses a share of the residue.*backup takes that share/;
    assert.ok(will.some(([label,text])=>label==="Backup beneficiary" && disposition.test(text)));
    const old=structuredClone(state);delete old.answers[region === "QC" ? "wholeInheritanceRefusal" : "residueRefusal"];
    assert.deepEqual(validateState(old,false,true).answers,old.answers);assert.throws(()=>validateState(old,true),/remaining questions/);
    if(region==="YT")assert.ok(will.some(([,text])=>/refuses a separate gift.*falls into the residue/.test(text)));
  }
});
test("refusing a share of the residue is a fresh decision distinct from refusing a specific gift or caring for a pet",()=>{
  for(const place of [home("CA","AB"),home("CA","BC"),home("CA","NB"),home("AT"),home("NO"),home("PL")]) {
    const ca=place.country==="CA", bc=place.region==="BC", state=fixture(place,{extra:"Give a fixed sum of money",extraAmount:"610",extraRecipient:"Lena Brook",
      ...(bc?{pets:"Yes",petNames:"Moss",petCarer:"Cora Elm",petBackup:"Lyle Dale",petPlan:"Transfer ownership of all my pets"}:{})});
    const p=profile(place), a=state.answers;
    const body=sections(p,a).map(([,line])=>line).join(" ");
    assert.match(body, place.country === "PL" ? /renounces the whole inheritance.*backup takes it.*indivisible/ : /validly refuses a share of the residue.*backup takes that share/);
    assert.equal(/individual refuses a separate gift/.test(body),ca);
    if (p.civil) {
      const familyRights = questions(p,a).find(q=>q.id==="protectedShares");
      const [card] = interviewCards(familyRights,p,a);
      assert.equal(familyRights.prompt,card.lines.slice(0,2).join(" "));
      assert.deepEqual(card.lines.slice(2),["Who gets what’s left · "+a.recipient,"Who inherits as a backup · "+a.backup]);
    }
    if(bc){
      assert.match(body,/Lyle Dale if this person survives me and is willing and able/);
      assert.match(body,/If no named carer takes my animals.*residue/);
      assert.match(body,/at least 30 days/);
    }
    const refusalKey = p.key === "PL" ? "wholeInheritanceRefusal" : "residueRefusal";
    for(const id of ca?[refusalKey,"separateGiftRefusal"]:[refusalKey]) {
      const q=questions(p,a).find(v=>v.id===id);
      assert.equal(readAnswer(q,"No or unsure").stop,true);
      assert.ok(interviewCards(q,p,a)[0].lines.includes(q.prompt));
    }
    const old=structuredClone(state);
    delete old.answers[refusalKey]; delete old.answers.separateGiftRefusal;
    assert.deepEqual(validateState(old,false,true).answers,old.answers);
    assert.throws(()=>validateState(old,true),/remaining questions/);
  }
});
test("earlier Québec and Polish confirmations cannot settle the new whole-inheritance choice",()=>{
  for (const place of [home("CA","QC"), home("PL")]) {
    const current = fixture(place);
    const old = structuredClone(current);
    delete old.answers.wholeInheritanceRefusal;
    old.answers.residueRefusal = "Yes, all apply";
    old.reviewNotes = [{id:"residueRefusal", part:0, question:"May part of the residue be refused?", text:"Discuss this gift with my adviser."}];
    const resumed = validateState(old, false, true);
    assert.deepEqual(resumed.answers, Object.fromEntries(Object.entries(current.answers).filter(([id])=>id!=="wholeInheritanceRefusal")));
    assert.deepEqual(resumed.reviewNotes,[{...old.reviewNotes[0],id:"wholeInheritanceRefusal"}]);
    assert.throws(()=>validateState(old,true),/remaining questions/);
    const q = questions(profile(place),resumed.answers).find(q=>q.id==="wholeInheritanceRefusal");
    assert.match(q.prompt,/whole inheritance.*indivisible/);
    resumed.answers[q.id]=readAnswer(q,"Yes, all apply").value;
    assert.deepEqual(validateState(resumed,true).answers,current.answers);
    old.answers.residueRefusal=skipped;
    old.issues={residueRefusal:[0,"No or unsure","I want advice about this gift."]};
    const pending=validateState(old,false,true);
    assert.deepEqual(pending.issues,{wholeInheritanceRefusal:old.issues.residueRefusal});
    assert.equal(wishesProfile(profile(place),pending.answers,pending.issues).use,"planning");
    assert.doesNotMatch(sections(profile(place),pending.answers).flat().join(" "),/renounces the whole inheritance/);
  }
});
test("New Brunswick gives an express disposition before or after commencement on both signing routes",()=>{
  const place = home("CA","NB");
  for (const execution of [undefined,copyByHand]) {
    const state = fixture(place,{...(execution?{execution}:{}),extra:"Give a fixed sum of money",extraAmount:"750",extraRecipient:"Addison Grove"});
    const p = executionProfile(profile(place),state.answers);
    const will = sections(p,state.answers).flat().join(" ");
    assert.match(will,/at least 30 days/);
    assert.match(will,/validly refuses a share of the residue.*backup takes that share/);
    assert.match(will,/individual refuses a separate gift.*falls into the residue/);
    assert.match(after(p).join(" "),/Former sections 15.1 and 16.*Marriage on or after that date.*section 15.02/);
    assert.equal(signing(p).join(" ").includes("legal minimum age for witnesses is 19"),!execution);
    delete state.answers.residueRefusal;
    assert.throws(()=>validateState(state,true),/remaining questions/);
  }
});
for (const [region,scope] of [
  ["NT",/section 22.*after their father’s death/i],
  ["NU",/in Nunavut.*if your child is born after your death/i],
  ["YT",/may have a protected share under section 21 of Yukon/i],
]) test(region+" discloses the local share for a child born after death on both will routes",()=>{
  const place = home("CA",region);
  for (const execution of [undefined,copyByHand]) {
    const state = fixture(place,execution ? {execution} : {});
    const p = executionProfile(profile(place),state.answers);
    const question = questions(p,state.answers).find(q=>q.id==="territorialChildShare");
    assert.match(question.prompt,scope);
    assert.match(question.prompt,/makes no provision.*court fixes.*reduced proportionately/i);
    assert.ok(interviewCards(question,p,state.answers)[0].lines.includes(question.prompt));
    assert.ok(after(p).includes(question.prompt));
    assert.equal(readAnswer(question,"No or unsure").stop,true);
    assert.ok(!sections(p,state.answers).flat().join(" ").includes(question.prompt));
    delete state.answers.territorialChildShare;
    assert.deepEqual(validateState(state,false,true).answers,state.answers);
    assert.throws(()=>validateState(state,true),/remaining questions/);
  }
  assert.ok(!questions(profile(home("CA","ON")),{}).some(q=>q.id==="territorialChildShare"));
});
test("Texas custody through age 20 and a court nomination for an adult child have separate fresh confirmations",()=>{
  for(const descendants of ["I have children or grandchildren","No children or grandchildren"]) {
    const state=fixture(home("US","TX"),{descendants}), p=profile(state.place), qs=questions(p,state.answers);
    const custody=qs.find(q=>q.id==="txCustodyTerms"), nomination=qs.find(q=>q.id==="txGuardianScope");
    assert.match(custody.prompt,/under 21.*custodian/);
    assert.equal(readAnswer(custody,"No or unsure").stop,true);
    if(descendants.startsWith("I have")){
      assert.match(nomination.prompt,/adult child who meets Texas’s legal definition of incapacity/);
      assert.match(nomination.prompt,/only if you are the surviving parent and are already that child’s guardian of the person/);
      const guardianHelp=helpFor("guardian",p,{descendants});
      assert.ok(guardianHelp.includes(nomination.prompt));
      assert.match(guardianHelp,/under 21.*custodian/);
      assert.ok(interviewCards(qs.find(q=>q.id==="familyGuardian"),p,state.answers)[0].lines.includes(nomination.prompt));
      assert.equal(readAnswer(nomination,"No or unsure").stop,true);
    }else assert.equal(nomination,undefined);
    delete state.answers.txGuardianScope; delete state.answers.txCustodyTerms;
    assert.deepEqual(validateState(state,false,true).answers,state.answers);
    assert.throws(()=>validateState(state,true),/remaining questions/);
  }
});
test("a living heir's renunciation needs a fresh choice and an express disposition in the affected editions", () => {
  for (const country of ["CH","CZ","DE","EE","MT","PT"]) {
    const state = fixture(home(country));
    const p = profile(state.place);
    const q = questions(p, state.answers).find(q => q.id === "heirRenunciation");
    assert.match(interviewCards(q, p)[0].title, /outlives you but refuses/);
    assert.equal(readAnswer(q, "No or unsure").stop, true);
    assert.deepEqual(validateState(state, true), state);
    assert.match(sections(p, state.answers).flat().join(" "), /renounces the inheritance, that share passes under intestacy law/);
    delete state.answers.heirRenunciation;
    assert.deepEqual(validateState(state, false, true).answers, state.answers);
    assert.throws(() => validateState(state, true), /complete the remaining questions/);
    assert.doesNotMatch(sections(p, state.answers).flat().join(" "), /renounces the inheritance/);
  }
  const sole = fixture(home("SK"));
  assert.equal(sole.answers.heirRenunciation, undefined);
});
test("unpaid Austrian care is screened even when the carer is not a named beneficiary", () => {
  const state = fixture(home("AT"));
  const p = profile(state.place);
  const q = questions(p, state.answers).find(q => q.id === "austrianCare");
  assert.match(interviewCards(q, p)[0].title, /care someone close to you provided/);
  assert.equal(readAnswer(q, "No or unsure").stop, true);
  delete state.answers.austrianCare;
  delete state.answers.residueRefusal; // The historical file predates both checks.
  assert.deepEqual(validateState(state, false, true).answers, state.answers);
  assert.throws(() => validateState(state, true), /complete the remaining questions/);
});
test("Quebec screens recipients on both signing routes; an appointment-age check belongs only to the affected guided states",()=>{
  for(const overrides of [{},{execution:copyByHand}]){
    const state=fixture(home("CA","QC"),overrides),p=profile(state.place);
    const q=questions(p,state.answers).find(q=>q.id==="quebecCareRecipients");
    assert.match(q.prompt,/article 761.*volunteers.*spouse or close relative.*foster family/);
    assert.equal(readAnswer(q,"No or unsure").stop,true);
    delete state.answers.quebecCareRecipients;
    assert.deepEqual(validateState(state,false,true).answers,state.answers);
    assert.throws(()=>validateState(state,true),/remaining questions/);
  }
  for(const [region,min] of [["AK",19],["AL",19],["NE",19],["UT",21],["CO",null],["PA",null]]){
    const state=fixture(home("US",region)),p=profile(state.place),q=questions(p,state.answers).find(q=>q.id==="executorAgeFit");
    if(!min){assert.equal(q,undefined);continue;}
    assert.match(q.prompt,new RegExp("at least "+min+" when appointed"));assert.equal(readAnswer(q,"No or unsure").stop,true);
    assert.ok(helpFor("executorFit",p).includes("at least "+min+" when appointed"));
    delete state.answers.executorAgeFit;assert.throws(()=>validateState(state,true),/remaining questions/);
  }
});
test("fixed will forms cannot be tailored by answers; official appointments require fresh consent",async()=>{
 for(const state of ["AZ","CO","FL","KY","MN","NC","OH"]){
 const p=profile(home("US",state));
 assert.equal(p.route,"fixed");assert.ok(questions(p,{}).every(q=>q.planStep));
 assert.throws(()=>validateState({version:2,place:home("US",state),answers:{recipient:"Alex Chen"}},true));assert.equal(validateState(fixture(home("US",state)),true).answers.orgGift1,"I’m done");
 const pdf=await readFile(new URL("../public/forms/basic/"+state+".pdf",import.meta.url));assert.equal(pdf.subarray(0,5).toString(),"%PDF-");
 }
 for(const country of ["NL","MT","PT"]){const state=fixture(home(country));assert.equal(profile(state.place).route,"deposit");
 assert.deepEqual(validateState(state,true),state);
 assert.ok(questions(profile(state.place),state.answers).some(q=>q.id==="officialMeeting"));
 delete state.answers.officialMeeting;assert.throws(()=>validateState(state,true));}
});
test("notarial kits identify the receiving office, signatures, witnesses and holder of the original", async()=>{
  const places = ["MT","NL","PT"];
  for(const country of places) {
    const state = fixture(home(country)), p = profile(state.place);
    const meeting = questions(p,state.answers).find(q=>q.id==="officialMeeting");
    assert.ok(interviewCards(meeting,p,state.answers)[0].lines.includes(appointmentRequest[country]));
    assert.ok(helpFor("signing",p).includes(appointmentRequest[country]));
    assert.equal(helpFor("custody",p),depositCustody[country]);
    assert.ok(after(p).includes(depositCustody[country]));
    assert.deepEqual(signing(p),procedures[country]);
    if(country!=="MT") {
      const independent = questions(p,state.answers).find(q=>q.id==="independentChoice");
      assert.ok(independent.prompt.includes(appointmentInterpreter));
      assert.ok(interviewCards(independent,p,state.answers)[0].lines.includes(appointmentInterpreter));
    }
  }
  assert.match(helpFor("witness",profile(home("MT"))),/Sign the act of delivery.*four working days.*Countersign the registrar’s note/s);
  assert.match(helpFor("witness",profile(home("NL"))),/may require two witnesses/);
  assert.ok(signing(profile(home("NL"))).includes(dutchWitnesses));
  assert.match(helpFor("witness",profile(home("PT"))),/staff of that office.*interpreter cannot serve as a witness/i);
  assert.match(depositCustody.PT,/where the document is located within three days of learning/);
  const state=fixture(home("NL")), p=profile(state.place);
  const territorial=questions(p,state.answers).find(q=>q.id==="dutchEuropeanHome");
  assert.equal(territorial.prompt,europeanNetherlands);
  assert.equal(interviewCards(territorial,p,state.answers)[0].title,territorial.prompt);
  assert.equal(readAnswer(territorial,"No or unsure").stop,true);
  delete state.answers.dutchEuropeanHome;
  assert.deepEqual(validateState(state,false,true).answers,state.answers);
  assert.throws(()=>validateState(state,true),/remaining questions/);
  const translated = new Set([appointmentPapers,appointmentInterpreter,europeanNetherlands]);
  for(const country of places) {
    for(const text of [appointmentRequest[country],depositCustody[country],...procedures[country]])translated.add(text);
    for(const [label] of appointmentContacts[country])translated.add(label);
  }
  for(const language of Object.keys(languages).filter(code=>code!=="en")) {
    const catalog=JSON.parse(await readFile(new URL("../public/locales/"+language+".json",import.meta.url),"utf8"));
    for(const key of translated)assert.ok(catalog[key],language+" "+key);
  }
});
test("saved yes never supplies revised eligibility or disguises conditions as beneficiaries",()=>{
 for(const input of ["Alex Green if sober","Alex Green as trustee","My cousin","Alex Green after graduation","the executor"]) for(const kind of ["name","names"]) assert.ok(readAnswer({id:"recipient",kind},input).error,input);
 assert.equal(readAnswer({id:"recipient",kind:"name"},"Renée").value,"Renée");
 const original=fixture(home("GB","ENG")); const old=structuredClone(original);delete old.answers.household;
 let reached=false;for(const k of Object.keys(old.answers)){reached ||= k==="firstInstrument"; if(reached)delete old.answers[k];}
 const reopened=validateState(old);assert.equal(reopened.answers.recipient,original.answers.recipient);assert.equal(reopened.answers.household,"One adult beneficiary");assert.throws(()=>validateState(reopened,true));
});
test("England/Wales family instruments use the intended contingent gifts, trusts and local guardian law",()=>{
 for(const region of ["ENG","WLS"]) for(const household of ["Partner, then children","Children first"]){
 const state=fixture(home("GB",region),{household,extra:"Give a fixed sum of money",extraAmount:"500",extraRecipient:"Martin Kim"});const p=profile(state.place),a=state.answers,txt=sections(p,a).flat().join(" ");
 assert.deepEqual(validateState(state,true),state);for(const token of [a.children[0],a.trustee,a.coTrustee,"section 5 of the Children Act","born alive after my death","Section 33"]) assert.ok(txt.includes(token),token);
 assert.doesNotMatch(txt,/Ontario|90 days/);assert.match(signing(p).join(" "),/Dating is essential/);
 assert.equal(readAnswer(questions(p,a).find(q=>q.id==="coTrustee"),a.trustee,a).value,undefined);
 }});
test("97 locations fail closed off loopback and the currency stays local",()=>{
 let n=0;for(const country of Object.keys(markets))for(const region of Object.keys(regions[country]||{"":1})){const p=profile(home(country,region));for(const mode of ["workbench","local","public","closed",undefined])assert.equal(documentUse(p,mode,"willforfree.com"),"closed");if(supportsGifts(p))assert.match(giftCurrency(p),/^[A-Z]{3}$/);n++;}assert.equal(n,97);
});
test("old personalized files in newly fixed states import as wishes only, never into the static will",()=>{
 const old=fixture(home("US","UT"));old.place=home("US","NC");
 // Reproduce the previous schema (before the extra eligibility checks).
 let drop=false;for(const k of Object.keys(old.answers)){drop ||= k==="firstInstrument";if(drop)delete old.answers[k];}
 const s=validateState(old,false,true);assert.equal(s.purpose,"planning");assert.equal(s.answers.maker,old.answers.maker);
 assert.ok(s.record.some(([,v])=>v===old.answers.recipient));assert.throws(()=>validateState(old,true));
 assert.deepEqual(validateState(s),s);
});
test("a positive survival choice changes gifts and alternates, not offices, protected rights, intestacy or official forms",()=>{
 for(const where of [home("CA","BC"),home("CA","PE"),home("CA","SK"),home("CA","NB"),home("AU","NSW"),home("US","MI"),home("US","LA")]) {
  const s=fixture(where),p=profile(where),q=questions(p,s.answers).find(q=>q.id==="surviveThirty");assert.match(q.prompt,/two days/);assert.equal(readAnswer(q,"No or unsure").stop,true);
  assert.match(sections(p,s.answers).flat().join(" "),/must survive me by at least 30 days/);
  assert.match(survivalHelp(p),/will confirm that timing before downloading/);
  assert.doesNotMatch(planDescription(p),/confirm that timing before downloading/);
  delete s.answers.surviveThirty;assert.throws(()=>validateState(s,true));assert.doesNotMatch(sections(p,s.answers).flat().join(" "),/must survive me by at least 30 days/);
 }
 for(const where of [home("US","CA"),home("US","TX"),home("CA","ON"),home("GB","ENG"),home("SK")]){
  const s=fixture(where);assert.equal(s.answers.surviveThirty,undefined);
 }
});
test("Maine's alternative is a blank statutory publication inaccessible through another jurisdiction",()=>{
 const s=fixture(home("US","ME"),{},"statutory");
 assert.deepEqual(validateState(s,true),s);assert.throws(()=>validateState({...s,place:home("US","MA")},true));assert.throws(()=>validateState({...s,answers:{maker:"Alex Chen"}},true));
});
test("U.S. respondents must confirm who takes a failed gift before a personal will is produced",()=>{
  for (const region of ["MI", "WI", "LA"]) {
    const state = fixture(home("US", region));
    const place = profile(state.place);
    const question = questions(place, state.answers).find(q => q.id === "usSubstituteGifts");
    assert.match(interviewCards(question, place)[0].title, /even if they leave children/);
    assert.equal(readAnswer(question, "No or unsure").stop, true);
    assert.match(sections(place, state.answers).flat().join(" "), /no child or other descendant/);
    delete state.answers.usSubstituteGifts;
    assert.doesNotThrow(() => validateState(state, false, true));
    assert.throws(() => validateState(state, true));
    assert.doesNotMatch(sections(place, state.answers).flat().join(" "), /no child or other descendant/);
  }
  for (const region of ["CA", "TX", "CO"]) {
    const state = fixture(home("US", region));
    assert.equal(questions(profile(state.place), state.answers).some(q => q.id === "usSubstituteGifts"), false);
  }
});
test("Oklahoma's court restriction and the relevant U.S. signing instructions survive a saved-session import",()=>{
  const state = fixture(home("US", "OK"));
  const place = profile(state.place);
  const question = questions(place, state.answers).find(q => q.id === "okCourtOrder");
  assert.match(interviewCards(question, place)[0].title, /including a limited one/);
  assert.equal(readAnswer(question, "No or unsure").stop, true);
  delete state.answers.okCourtOrder;
  assert.equal(state.answers.independentChoice, "Yes, all apply");
  assert.throws(() => validateState(state, true));
  assert.match(signing(place).join(" "), /district judge/);
  assert.match(signing(profile(home("US", "CA"))).join(" "), /first read aloud/);
  const louisiana = profile(home("US", "LA"));
  assert.match(louisiana.rule, /write the whole will by hand/i);
  assert.match(signing(louisiana).join(" "), /two credible witnesses to prove/);
});
test("California's statutory will instructions require the witnesses to see the maker sign the form", () => {
  const california = profile(home("US", "CA"));
  assert.equal(california.route, "official");
  assert.match(california.rule, /both adult witnesses present.*read aloud/i);
  assert.match(california.rule, /Sign in front of both/);
  assert.match(california.rule, /Each witness reads the declaration and signs while you and the other witness are present/);
  assert.doesNotMatch(california.rule, /acknowledg|confirming the signature/i);
  assert.match(signing(california).join(" "), /Sign in front of both.*you and the other witness are present/);
});
test("Rhode Island, Virginia and West Virginia specify what is acknowledged and who sees the witnesses sign", () => {
  const rhodeIsland = profile(home("US", "RI")).rule;
  const virginia = profile(home("US", "VA")).rule;
  const westVirginia = profile(home("US", "WV")).rule;
  assert.match(rhodeIsland, /acknowledges the signature already on it/);
  for (const rule of [virginia, westVirginia]) {
    assert.match(rule, /acknowledges the document as their will/);
  }
  assert.match(rhodeIsland, /express direction/);
  assert.match(virginia, /The witnesses sign the will in the will-maker’s presence\./);
  assert.match(westVirginia, /Each witness signs.*the will-maker and the other witnesses/);
});
test("Texas's publisher-specific family lists require a fresh choice for both child and childless editions",()=>{
  for (const descendants of ["I have children or grandchildren", "No children or grandchildren"]) {
    const state = fixture(home("US", "TX"), {descendants});
    const place = profile(state.place);
    const question = questions(place, state.answers).find(q => q.id === "txFamilyScope");
    assert.match(interviewCards(question, place, state.answers)[0].title, descendants.startsWith("I have") ? /later generation/ : /never had a child/);
    assert.equal(readAnswer(question, "No or unsure").stop, true);
    delete state.answers.txFamilyScope;
    delete state.answers.courtOutright; // The historical interview predates both confirmations.
    delete state.answers.txCustodyTerms;
    delete state.answers.txGuardianScope;
    assert.doesNotThrow(() => validateState(state, false, true));
    assert.throws(() => validateState(state, true));
  }
});
test("NZ does not rely on the absence of dependence to rule out a parent's claim",()=>{
 const where=home("NZ"),s=fixture(where),q=questions(profile(where),s.answers).find(q=>q.id==="nzParentsPromises");
 assert.match(q.prompt,/no surviving parent/);assert.match(q.prompt,/work, services or care/);assert.equal(readAnswer(q,"No or unsure").stop,true);
});

test("Canadian named gifts require a fresh instruction and preserve Ontario family-branch gifts",()=>{
  for (const region of Object.keys(regions.CA)) {
    const state=fixture(home("CA",region));
    const p=profile(state.place);
    const check=questions(p,state.answers).find(q=>q.id==="canadianFailedGifts");
    const clauses=sections(p,state.answers).map(([,body])=>body);
    assert.equal(Boolean(check),region!=="QC");
    assert.equal(clauses.includes(canadianGiftClause),region!=="QC");
    if (!check) continue;
    assert.equal(readAnswer(check,"No or unsure").stop,true);
    assert.equal(interviewCards(check,p)[0].yesPass,true);
    delete state.answers.canadianFailedGifts;
    // A file predating the failed-gifts question also predates the later regional confirmations.
    delete state.answers.residueRefusal;
    delete state.answers.territorialChildShare;
    assert.deepEqual(validateState(state,false,true).answers,state.answers);
    assert.throws(()=>validateState(state,true),/remaining questions/);
  }
  const family=fixture(home("CA","ON"),{household:"Children first",extra:"Give a fixed sum of money",extraAmount:"500",extraRecipient:"Avery Morgan"});
  const body=sections(profile(family.place),family.answers).flat().join(" ");
  assert.ok(body.includes(canadianGiftClause));
  assert.match(body,/Avery Morgan if they survive me.*falls into the residue/);
  assert.match(body,/descendants take their parent’s share by representation/);
});

test("Texas distinguishes a spouse from a child, and conflicting older entries can only issue private notes",()=>{
  const state=fixture(home("US","TX"),{marriage:"Married, spouse living",descendants:"I have children or grandchildren"});
  const p=profile(state.place);
  const q=questions(p,state.answers).find(q=>q.id==="formChildren");
  assert.ok(readAnswer(q,"Avery Morgan, ALEX MORGAN",state.answers).error);
  assert.deepEqual(readAnswer(q,"Avery Morgan, Alex Jordan Morgan",state.answers).value,["Avery Morgan","Alex Jordan Morgan"]);
  state.answers.formChildren=[state.answers.spouse];
  delete state.answers.courtOutright;
  delete state.answers.txCustodyTerms;
  delete state.answers.txGuardianScope;
  assert.throws(()=>validateState(state,true));
  const notes=validateState(state,false,true);
  assert.equal(validateState(notes,true).purpose,"planning");
  assert.equal(notes.record.filter(([,value])=>value===state.answers.spouse).length,2);
});

test("spouse-first court forms require the outright gift choice and explain which survival rule applies",()=>{
  for (const [region,options,selected] of [
    ["CA",{},true],["CA",{caBalance:"2 · Descendants only"},false],
    ["TX",{txChoice:"Choice 1 · Spouse first"},true],["TX",{txChoice:"Choice 2 · Children first"},false],
    ["TX",{marriage:"Married, spouse living",descendants:"No children or grandchildren"},true],
    ["TX",{marriage:"Single, widowed or divorced",descendants:"No children or grandchildren"},false],
  ]) {
    const state=fixture(home("US",region),options);
    const p=profile(state.place),check=questions(p,state.answers).find(q=>q.id==="courtOutright");
    assert.equal(Boolean(check),selected);
    if (selected) {
      const childlessTexas=region==="TX" && state.answers.descendants==="No children or grandchildren";
      const card=interviewCards(check,p,state.answers)[0];
      assert.equal(card.title,childlessTexas ? "Do you want this provision in your will?" : courtOutrightChoice);
      assert.deepEqual(card.lines,[childlessTexas ? texasChildlessSpouseGift : helpFor("survival",p)]);
      assert.equal(readAnswer(check,"No or unsure").stop,true);
      delete state.answers.courtOutright;
      delete state.answers.txCustodyTerms;
      delete state.answers.txGuardianScope;
      assert.deepEqual(validateState(state,false,true).answers,state.answers);
      assert.throws(()=>validateState(state,true),/remaining questions/);
    }
    assert.match(helpFor("survival",p),region==="CA"?/120 hours/:/30 days/);
    assert.match(helpFor("signing",p),region==="CA"?/sign in California/:/sign in Texas/);
  }
});

test("fixed and statutory forms explain their own survival timing and keep witness help about the people signing",()=>{
  for (const region of ["AZ","CO","FL","KY","MN","NC","OH","ME"]) {
    const p=profile(home("US",region));
    if (region==="ME") p.route="statutory";
    const expected=region==="FL"?/no general five-day/:/120 hours/;
    assert.match(helpFor("survival",p),expected);
    assert.match(signing(p).join(" "),expected);
    assert.match(helpFor("witness",p),/independent/);
  }
  assert.match(helpFor("survival",profile(home("US","ME"))),/30 days/);
  assert.match(signing(profile(home("US","PA"))).join(" "),/two competent witnesses must give an oath or affirmation/);
  assert.match(after(profile(home("US","WA"))).join(" "),/30 days.*40 days/);
  assert.match(after(profile(home("NZ"))).join(" "),/before the ceremony/);
  assert.doesNotMatch(after(profile(home("CA","ON"))).join(" "),/Marriage can revoke/);
});

test("Maine and Texas explain the effect of the publisher's blanks before the visitor signs",()=>{
  const maine = {...profile(home("US","ME")),route:"statutory"};
  assert.match(signing(maine).join(" "),/choice B on page 3.*fixed amount on the line.*sign below B/i);
  const choiceInstructions = signing(maine).find(line=>line.startsWith("Initial only one box."));
  assert.match(choiceInstructions,/initial A and sign.*initial C and sign/);
  assert.match(helpFor("gifts",maine),/fixed amount on the line/);
  assert.match(helpFor("witness",maine),/two independent witnesses/);
  const texas = profile(home("US","TX"));
  const state = fixture(home("US","TX"),{txChoice:"Choice 2 · Children first"});
  const list = questions(texas,state.answers);
  const lines = id => interviewCards(list.find(q=>q.id===id),texas,state.answers)[0].lines.join(" ");
  assert.match(lines("txChoice"),/sign both choices.*leave both unsigned.*choice 1.*30 days/);
  assert.match(lines("giftFit"),/surviving spouse can keep using the family home/);
  assert.match(helpFor("home",texas),/your share of community property/);
  assert.doesNotMatch(helpFor("home",{...texas,route:"planning"}),/community property/);
  assert.match(after(profile(home("US","IL"))).join(" "),/clerk of the circuit court in the proper county immediately/);
  const california = profile(home("US","CA"));
  const choices = questions(california,{});
  assert.match(interviewCards(choices.find(q=>q.id==="caBond"),california,{})[0].lines.join(" "),/court can require a bond.*good cause/);
  assert.match(interviewCards(choices.find(q=>q.id==="caBalance"),california,{})[0].lines.join(" "),/domestic partner keeps their own share/);
});

test("the court-form reading confirmation identifies the current signed language at the point of choice",async t=>{
  t.mock.method(globalThis,"fetch",async path=>Response.json(JSON.parse(await readFile(new URL("../public"+path,import.meta.url),"utf8"))));
  const courtCard = region => {
    const p = profile(home("US",region));
    const q = questions(p,{}).find(query=>query.id==="formFinish");
    return interviewCards(q,p,{})[0].lines;
  };
  try {
    await setLanguage("fr",{remember:false});
    assert.match(courtCard("CA")[0],/will is in English/);
    assert.match(courtCard("TX")[0],/official form is in English/);
    await setLanguage("es",{remember:false});
    assert.match(courtCard("TX")[0],/bilingual in English and Spanish/);
    assert.match(courtCard("CA")[0],/will is in English/);
  } finally {
    await setLanguage("en",{remember:false});
  }
});

test("court form guidance follows the Guest edition and the saved Client edition independently of the chat",async t=>{
  t.mock.method(globalThis,"fetch",async path=>Response.json(JSON.parse(await readFile(new URL("../public"+path,import.meta.url),"utf8"))));
  const tx=profile(home("US","TX")),ca=profile(home("US","CA"));
  const children={descendants:"I have children or grandchildren"};
  const noChildren={descendants:"No children or grandchildren",marriage:"Married, spouse living"};
  try {
    await setLanguage("es",{remember:false});
    const receipt=recordedCard("Completing the form","Yes",courtFormLines(tx));
    const original=structuredClone(receipt);
    for(const page of ["hr","es","en",...Object.keys(languages)]) {
      await setLanguage(page,{remember:false});
      for(const documentLanguage of [undefined,"es","en","hr"]) {
        const edition=documentLanguage||page;
        for(const region of [tx,ca]) {
          const p={...region,documentLanguage};
          const bilingual=region===tx && edition==="es";
          const finish=questions(p,children).find(q=>q.id==="formFinish");
          const lines=interviewCards(finish,p,children)[0].lines;
          assert.deepEqual(lines,courtFormLines(p));
          assert.equal(lines.length,edition==="en"?1:2);
          if(edition!=="en") {
            assert.match(lines[0],bilingual?/bilingual in English and Spanish/:region===ca?/will is in English/:/official form is in English/);
            assert.equal(helpFor("edition",p),lines[0]);
          }
          if(region!==tx)continue;
          const guardian=questions(p,children).find(q=>q.id==="familyGuardian");
          assert.equal(interviewCards(guardian,p,children)[0].lines.length,bilingual?2:1);
          assert.equal(helpFor("guardian",p,children).includes("The bilingual form"),bilingual);
          const alternates=questions(p,noChildren).find(q=>q.id==="txAlternates");
          assert.deepEqual(alternates,texasAlternates(edition));
          assert.equal(alternates.max,bilingual?8:10);
          assert.ok(alternates.prompt.includes("up to "+alternates.max+" full names"));
        }
      }
      assert.deepEqual(receipt,original);
    }
  } finally {
    await setLanguage("en",{remember:false});
  }
});

test("a failed late scope check can keep all gifts and long family notes without becoming a will",()=>{
 const place=home("CA","ON"),p=profile(place),note="My family remembers our long walks. ".repeat(16).trim();
 const s=fixture(place,{household:"Children first",extra:"Give a particular keepsake",extraItem:"blue silver ring",extraRecipient:"Mira Sloan",extraAfter:"Add personal notes",noteTopic1:"A message or another wish",noteText1:note,noteTopic2:"Continue to review"});
 const notes=preserveAsNotes(p,s,"People who may have a claim");assert.deepEqual(validateState(notes,true),notes);
 for(const t of [s.answers.care,s.answers.trustee,s.answers.extraItem,s.answers.extraRecipient,note])assert.ok(notes.record.some(([,v])=>v===t));
 assert.throws(()=>validateState({...s,record:notes.record},true),/cannot be used/);
});

test("Texas preserves every English alternate on a language switch and enforces the bilingual court's eight-row limit", async t=>{
  t.mock.method(globalThis, "fetch", async path => new Response(await readFile(new URL("../public"+path, import.meta.url))));
  const place = home("US", "TX");
  const list = ["Reese Harper", "Drew Hart", "Lila Hart", "Rosa Sage", "Luca Ray", "Otis Bell", "Rory Lake", "Mina Brook", "Amy Reed", "Gray King"];
  const state = fixture(place, {marriage:"Married, spouse living", descendants:"No children or grandchildren", txAlternates:list.join(", ")});
  assert.deepEqual(validateState(state, true).answers.txAlternates, list);
  assert.equal(questions({...profile(place),documentLanguage:"es"},state.answers).find(q=>q.id==="txAlternates").max,8);
  assert.throws(()=>validateState(state,true,false,"es"),/Choose English/);
  try {
    await setLanguage("es", {remember:false});
    const p = profile(place);
    const question = questions(p, state.answers).find(q => q.id === "txAlternates");
    assert.equal(question.max, 8);
    assert.equal(questions({...p,documentLanguage:"en"},state.answers).find(q=>q.id==="txAlternates").max,10);
    assert.deepEqual(validateState(state,true,false,"en").answers.txAlternates,list);
    assert.match(interviewCards(question, p)[0].title, /30 days.*8 full names/);
    assert.ok(readAnswer(question, list.slice(0,9).join(", "), state.answers).error);
    assert.deepEqual(readAnswer(question, list.slice(0,8).join(", "), state.answers).value, list.slice(0,8));
    assert.deepEqual(validateState(state, false, true).answers.txAlternates, list);
    assert.throws(() => validateState(state, true), /Choose English/);
    const edited = structuredClone(state);
    edited.answers.txAlternates = list.slice(0,8);
    assert.deepEqual(validateState(edited, true).answers.txAlternates, list.slice(0,8));
  } finally { await setLanguage("en", {remember:false}); }
  assert.deepEqual(validateState(state, true).answers.txAlternates, list);
});

test("Maine rejects an older PDF at the same path and retries the pinned county edition",async t=>{
  const {hasPublisherForm, loadMaineForm, maineFormPath, mainePreviewUrl}=await import("../public/publisher-forms.js");
  const entries=JSON.parse(await readFile(new URL("../config/official-forms.json",import.meta.url),"utf8"));
  const expected=entries.find(form=>form.name==="me-statutory").sha256;
  assert.equal(maineFormPath,"/forms/me-statutory.pdf?edition="+expected);
  const originalFetch=globalThis.fetch;
  t.after(()=>{globalThis.fetch=originalFetch;});
  const place={key:"US-ME",route:"statutory"};
  let content="%PDF-1.7 Previous edition";
  let requests=0;
  globalThis.fetch=async url=>{
    assert.equal(url,maineFormPath);
    requests++;
    return new Response(content,{headers:{"Content-Type":"application/pdf"}});
  };
  assert.equal(await hasPublisherForm(place),false);
  await assert.rejects(loadMaineForm(),/publisher’s form is unavailable/);
  assert.equal(requests,2);
  // A freshly extracted source edition can be used before installing publisher originals.
  try { content=await readFile(new URL("../public/forms/me-statutory.pdf",import.meta.url)); }
  catch(error){ if(error.code==="ENOENT")return; throw error; }
  const [available,verified]=await Promise.all([hasPublisherForm(place),loadMaineForm()]);
  assert.equal(available,true);
  assert.deepEqual(Buffer.from(verified),content);
  const [preview,secondPreview]=await Promise.all([mainePreviewUrl(),mainePreviewUrl()]);
  assert.equal(preview,secondPreview);
  const original=await originalFetch(preview);
  assert.equal(original.headers.get("content-type"),"application/pdf");
  assert.deepEqual(Buffer.from(await original.arrayBuffer()),content);
  assert.equal(requests,3);
});
test("Texas reloads the full court-form set after a failed request or unreadable form", async t => {
  const {hasPublisherForm, invalidateTexasForms, loadTexasForms} = await import("../public/publisher-forms.js");
  const paths = ["married-children","married-no-children","single-children","single-no-children"]
    .map(family=>"/forms/tx-"+family+".pdf");
  const seen = [];
  let fail = true;
  t.mock.method(globalThis, "fetch", async (path, options) => {
    seen.push([path,options.method || "GET",options.cache]);
    const status = fail && path===paths[2] ? 503 : 200;
    return new Response(path,{status,headers:{"content-type":"application/pdf"}});
  });
  const tx=profile({country:"US",region:"TX"});
  assert.equal(await hasPublisherForm(tx),false);
  fail=false;
  const [available, bundle]=await Promise.all([hasPublisherForm(tx),loadTexasForms()]);
  assert.equal(available,true);
  assert.deepEqual(seen,[
    ...paths.map(path=>[path,"GET","default"]),
    ...paths.map(path=>[path,"GET","reload"]),
  ]);
  for (const path of paths) {
    assert.equal(new TextDecoder().decode(bundle.get(path.slice(7,-4))),path);
    assert.equal(await loadTexasForms(),bundle);
  }
  assert.equal(seen.length,8);
  const original = loadTexasForms();
  invalidateTexasForms(original);
  const reloadedRequest = loadTexasForms();
  const reloaded = await reloadedRequest;
  assert.notEqual(reloaded,bundle);
  assert.deepEqual(seen.slice(8),paths.map(path=>[path,"GET","reload"]));
  invalidateTexasForms(original);
  assert.equal(loadTexasForms(),reloadedRequest);
  assert.equal(seen.length,12);
});

test("a spelling the PDF cannot reproduce preserves the entered name or place", async () => {
  const text = "Our PDF cannot print that spelling faithfully. Keep the original spelling and use the local option for making a will shown below. Do not change the spelling to fit this tool.";
  for (const [id, kind, input] of [["town","town","Αθήνα"],["maker","name","Αλέξης"],["recipient","name","Γιάννης"],["children","names","Έλλη, Στέφανος"]]) {
    assert.deepEqual(readAnswer({id,kind},input), {stop:true,reason:text},id);
  }
  assert.equal(readAnswer({id:"town",kind:"town"},"Montréal").value,"Montréal");
  assert.equal(readAnswer({id:"maker",kind:"name"},"Sol").value,"Sol");
  for (const lang of Object.keys(languages).filter(l=>l!=="en")) {
    const catalog = JSON.parse(await readFile(new URL("../public/locales/"+lang+".json",import.meta.url),"utf8"));
    assert.ok(catalog[text],lang);
    assert.ok(!Object.keys(catalog).some(k=>k.startsWith("Our PDF cannot print") && k!==text),lang);
  }
});

test("local instructions preserve who witnesses, who signs and what the kit provides", async () => {
  const load = async l => JSON.parse(await readFile(new URL("../public/locales/"+l+".json",import.meta.url),"utf8"));
  const [cs, sk, pl, hr, zh, mt, nl, nb, is] = await Promise.all(["cs","sk","pl","hr","zh-Hans","mt","nl","nb","is"].map(load));
  const rule = region => profile(home("US",region)).rule;
  const value = (c, prefix) => {
    const keys = Object.keys(c).filter(k=>k.startsWith(prefix));
    assert.equal(keys.length,1,prefix);
    return c[keys[0]];
  };
  for (const region of ["AK","HI","ME","MI","MT","NJ","UT","MA"]) {
    assert.match(cs[rule(region)], /svědkem podepsání závěti nebo toho/);
    assert.match(sk[rule(region)], /svedkom podpísania závetu alebo toho/);
  }
  for (const region of ["AL","AK","AR","HI","ID","IN","IA","ME","MA","MI","MT","NE","NJ","NM","NY","ND","OK","OR","SC","SD","TN","UT","VT","WI"]) {
    assert.match(pl[rule(region)], /jak nazywa się (spadkodawca|testator)/,region);
    assert.doesNotMatch(pl[rule(region)], /nazwisk[oa] (spadkodawcy|testatora)/,region);
  }
  assert.match(pl[rule("KS")],/widzieć składanie podpisu lub być świadkami/);
  assert.match(value(zh,"Florida: check"), /住所.*不在佛罗里达州/);
  assert.doesNotMatch(value(zh,"Which adult should inherit if neither"), /活得更久/);
  assert.match(value(mt,"Your ZIP includes your private notes"), /u l-gwida lokali/);
  assert.match(value(nl,"Your ZIP includes your private notes"), /plaatselijke richtlijnen/);
  assert.match(value(nb,"Within 30 days after actual notice"), /i testamentet er utpekt/);
  assert.match(value(is,"If a person validly disclaims"),/arfþegi/);
  assert.match(value(nl,"The witness must know who you are"), /dat u tekent/);
  const [key] = Object.keys(hr).filter(k=>k.startsWith("I give the residue of my estate to my spouse or partner") && k.includes("section 1.1") && k.includes("any person who subsequently becomes my legal child"));
  assert.ok(key);
  assert.match(hr[key], /bračnom drugu ili partneru/);
});

test("family questions preserve adult children, legal conditions and noncash shares", async () => {
  const catalog = async lang => JSON.parse(await readFile(new URL(`../public/locales/${lang}.json`,import.meta.url),"utf8"));
  const [pt, fr, mt, de, da, pl, nb] = await Promise.all(["pt","fr","mt","de","da","pl","nb"].map(catalog));
  const copy = (c, prefix) => {
    const matches = Object.keys(c).filter(k => k.startsWith(prefix));
    assert.equal(matches.length, 1, prefix);
    return c[matches[0]];
  };
  assert.match(copy(pt, "Who each child’s legal parents"), /cada filho, seja menor ou adulto/);
  for (const key of ["Should a descendant conceived", "A share given to a minor alive at my death vests"]) {
    assert.match(copy(fr,key), /né vivant et que toutes les conditions/);
  }
  assert.match(copy(mt, "You have no spouse, registered partner"), /sieħeb irreġistrat jew sieħba rreġistrata/);
  assert.match(copy(de, "A surviving spouse or registered domestic partner, a minor child"), /weniger vom Nachlass/);
  const {usWillGuidance} = await import("../public/us-sources.js");
  assert.match(de[usWillGuidance["US-FL"].familyChange], /sieht diesen Anteil für den Ehepartner vor/);
  assert.match(copy(de, "Check your business agreements"), /Ihre Vereinbarungen zum Unternehmen/);
  assert.match(copy(da, "Check your business agreements"), /dine aftaler om virksomheden/);
  assert.match(copy(pl, "After learning of your death, whoever holds"), /złożyła go u notariusza/);
  assert.match(copy(nb, "A holder who is not the named"), /30 dager.*30 dager.*dødsfallet.*utpekt i testamentet/);
});

test("signing translations distinguish maker, directed signer and person who wrote out the will", async () => {
  const catalog = async lang => JSON.parse(await readFile(new URL(`../public/locales/${lang}.json`,import.meta.url),"utf8"));
  const [cs, hr, pl, pt, mt] = await Promise.all(["cs","hr","pl","pt","mt"].map(catalog));
  const ny = cs[profile(home("US","NY")).rule];
  assert.match(ny, /U každého svědka.*jméno zůstavitele/);
  assert.doesNotMatch(ny, /příjmení/);
  assert.match(pl[profile(home("US","DE")).rule], /jak nazywa się spadkodawca/);
  const lookup = (c, prefix) => c[Object.keys(c).find(key => key.startsWith(prefix))];
  assert.match(lookup(hr, "Write the entire private handwritten will yourself"), /nije napisao oporuku/);
  assert.match(lookup(pt, "You’ve checked the procedure and language"), /escreveu o testamento por si/);
  assert.match(lookup(mt, "Sign each sheet, signing at the bottom"), /ismu sħiħ/);
  for (const prefix of ["On blank paper personally write", "Personally write the whole will on blank paper"]) {
    assert.match(lookup(hr, prefix), /puno ime,/);
    assert.match(lookup(pl, prefix), /bez skrótów, jak się nazywasz/);
  }
  assert.match(lookup(pl,"Read the wording first. Personally write"), /jak się nazywasz/);
});

test("reopening an older translation asks only for the affected confirmation", async t => {
  const {recheckEarlierRecipients} = await import("../public/will.js");
  const {withEarlierWording} = await import("./fixtures.mjs");
  const files = new Map();
  t.mock.method(globalThis, "fetch", async url => ({
    ok: true, json: async () => files.get(url.split("/").pop().split(".")[0])
  }));
  const on = home("CA","ON");
  try {
    for (const [place,household,id,language,now,then] of [
      [on,"Children first","familyMeaning","pt","pais legais de cada filho, seja menor ou adulto","pais legais de cada criança"],
      [on,"Partner, then children","familyMeaning","pt","pais legais de cada filho, seja menor ou adulto","pais legais de cada criança"],
      [on,"Children first","ontarioLaterBirth","fr","dès qu’il est né vivant et que toutes les conditions applicables sont remplies","dès sa naissance vivante et si les conditions applicables sont respectées"],
      [home("MT"),null,"officialMeeting","pt","pessoa que escreveu o testamento por si","pessoa que redigiu o testamento por si"],
      [home("PL"),null,"protectedShares","cs","registrovaného partnera či registrovanou partnerku","registrovaného partnera či partnerku"],
      [home("PL"),null,"protectedShares","sk","registrovaného partnera ani registrovanú partnerku","registrovaného partnera ani partnerku"],
      [home("PL"),null,"protectedShares","mt","sieħeb irreġistrat jew sieħba rreġistrata","sieħeb jew sieħba rreġistrata"]
    ]) {
      files.set(language,JSON.parse(await readFile(new URL(`../public/locales/${language}.json`,import.meta.url),"utf8")));
      await setLanguage(language,{remember:false});
      const state = fixture(place,household ? {household} : {});
      assert.equal(state.answers[id],"Yes, all apply",id);
      if (!state.confirmedChecks[id]) {
        const p=profile(place), q=questions(p,state.answers).find(q=>q.id===id);
        state.confirmedChecks[id]=interviewCards(q,p,state.answers).map(card=>recordedCard(card.title,card.options[0].label,card.lines));
      }
      const old = withEarlierWording(state,id,now,then);
      await setLanguage("en",{remember:false});
      const expected = structuredClone(state);
      delete expected.answers[id];
      delete expected.confirmedChecks[id];
      assert.deepEqual(recheckEarlierRecipients(old),expected,id);
      assert.deepEqual(validateState(old,false,true).answers,expected.answers,id);
      assert.throws(()=>validateState(old,true),/remaining questions/);
      assert.equal(recheckEarlierRecipients(state),state);
      assert.deepEqual(validateState(state,true),state);
      const notes = preserveAsNotes(profile(place),old);
      assert.equal(recheckEarlierRecipients(notes),notes);
    }
  } finally { await setLanguage("en",{remember:false}); }
});

test("family translations keep the timing, protected relationships and failed share distinct", async () => {
  const catalog = async lang => JSON.parse(await readFile(new URL(`../public/locales/${lang}.json`,import.meta.url),"utf8"));
  const [it, nl, fi, fr, sv] = await Promise.all(["it","nl","fi","fr","sv"].map(catalog));
  const lookup = (c, prefix) => c[Object.keys(c).find(key => key.startsWith(prefix))];
  const vesting = "A share given to a minor alive at my death";
  assert.match(lookup(it, vesting), /non appena è nato vivo e sono soddisfatte tutte le condizioni di legge applicabili/);
  assert.match(lookup(nl, vesting), /zodra die afstammeling levend is geboren en aan alle toepasselijke wettelijke voorwaarden is voldaan/);
  const family = "You have no spouse, registered partner";
  assert.match(lookup(fi, family), /aviopuolisoa, rekisteröityä kumppania/);
  assert.match(lookup(fr, family), /ni époux ni épouse, ni partenaire enregistré/);
  assert.match(lookup(sv, "If my first beneficiary survives me by at least 30 days and validly refuses"),
    /den del som ersättaren inte får fördelas enligt den legala arvsordningen/);
});

test("translation checks distinguish a witnessed act, written designation and full period", async () => {
  const catalog = async lang => JSON.parse(await readFile(new URL(`../public/locales/${lang}.json`,import.meta.url),"utf8"));
  const [it,nl,pt,fr,sv,et,mt,pl,zh] = await Promise.all(["it","nl","pt","fr","sv","et","mt","pl","zh-Hans"].map(catalog));
  const lookup = (c, prefix) => c[Object.keys(c).find(key => key.startsWith(prefix))];
  assert.match(sv[profile(home("AU","TAS")).rule],/behöver inte innehålla någon särskild vittnesmening/);
  assert.match(lookup(pt,"Have the notary check two adults"), /saibam assinar e possam fazê-lo/);
  assert.match(lookup(et,"A will does not designate a successor"),/kirjalik avaldus.*heakskiit oma eluajal/);
  assert.match(it[profile(home("US","HI")).rule],/assistere di persona all’apposizione della firma/);
  assert.match(lookup(nl,"If you entrust this privately"), /zodra de houder/);
  assert.match(lookup(zh,"If your spouse does not live 30 days"), /未能存活满30天/);
  assert.match(lookup(zh,"The Texas court form requires a beneficiary"), /至少存活满30天/);
  assert.match(lookup(pt,"Which adult should inherit if neither your partner"), /cônjuge ou parceiro/);
  assert.match(lookup(fr,"I, {0}, of {1}, {2}"), /qui réside à/);
  assert.match(it["Town or city where you live"], /località/);
  assert.match(lookup(mt,"What are the full names of your living children"), /wliedek li għadhom ħajjin/);
  assert.match(pl["Witness {0}: signature and printed full name"],/drukiem bez skrótów/);
  assert.match(lookup(pl,"Enter {0} to {1} distinct full names"), /Nie powtarzaj wpisów/);
  for (const [id,kind] of [["maker","name"],["recipient","name"],["children","names"]]) {
    assert.deepEqual(readAnswer({id,kind},"Kaimana",{}).value,kind==="names" ? ["Kaimana"] : "Kaimana");
  }
});

test("reopen the affected confirmation for private deeds and child gifts without losing anyone’s name", async t => {
  const {recheckEarlierRecipients} = await import("../public/will.js");
  const {withEarlierWording} = await import("./fixtures.mjs");
  const files = new Map();
  t.mock.method(globalThis, "fetch", async url => ({
    ok: true, json: async () => files.get(url.split("/").pop().split(".")[0])
  }));
  const on = home("CA","ON");
  try {
    const family = {household:"Partner, then children",children:"Harper, Jade",partner:"Rory",
      extra:"Give a fixed sum of money",extraRecipient:"Jade",extraAmount:"760"};
    for (const [place,answers,id,language,now,then] of [
      ...["CA","TX"].map(code => [home("US",code),{},"courtPowerOfAppointment","pt",
        "testamento ou um instrumento jurídico formal (deed)", "testamento ou escritura"]),
      ...[on,home("GB","ENG"),home("GB","WLS")].flatMap(region => [
        [region, family, "childSeparateGift","it","hai scelto un figlio o una figlia","Hai indicato un figlio sia"],
        [region, {household:"Children first"},"familyFit","mt","u wliedek kollha","u t-tfal kollha tiegħek"]
      ])
    ]) {
      files.set(language,JSON.parse(await readFile(new URL(`../public/locales/${language}.json`,import.meta.url),"utf8")));
      await setLanguage(language,{remember:false});
      const state = fixture(place,answers);
      assert.equal(state.answers[id],"Yes, all apply",id);
      if (!state.confirmedChecks[id]) {
        const p=profile(place), q=questions(p,state.answers).find(q=>q.id===id);
        state.confirmedChecks[id]=interviewCards(q,p,state.answers).map(card=>recordedCard(card.title,card.options[0].label,card.lines));
      }
      const old = withEarlierWording(state,id,now,then);
      await setLanguage("en",{remember:false});
      const expected = structuredClone(state);
      delete expected.answers[id];
      delete expected.confirmedChecks[id];
      assert.deepEqual(recheckEarlierRecipients(old),expected,id);
      assert.deepEqual(validateState(old,false,true).answers,expected.answers,id);
      assert.throws(()=>validateState(old,true),/remaining questions/);
      assert.equal(recheckEarlierRecipients(state),state);
      assert.deepEqual(validateState(state,true),state);
      const notes = preserveAsNotes(profile(place),old);
      assert.equal(recheckEarlierRecipients(notes),notes);
    }
  } finally { await setLanguage("en",{remember:false}); }
});

test("conditions must not become part of a name, including after changing language", async t => {
  const {includesNameCondition} = await import("../public/local-wording.js");
  const cases = {
    "cs": [
      "pokud mě přežije",
      "jestliže mě přežije"
    ],
    "da": [
      "hvis hun overlever mig",
      "såfremt hun overlever mig"
    ],
    "de": [
      "wenn sie mich überlebt",
      "falls sie mich überlebt",
      "sofern sie mich überlebt"
    ],
    "es": [
      "si me sobrevive",
      "siempre que me sobreviva"
    ],
    "et": [
      "kui ta elab minust kauem",
      "juhul kui ta elab minust kauem"
    ],
    "fi": [
      "jos hän elää minua pidempään",
      "mikäli hän elää minua pidempään"
    ],
    "fr": [
      "si elle me survit",
      "à condition qu’elle me survive"
    ],
    "hr": [
      "ako me nadživi",
      "ukoliko me nadživi"
    ],
    "is": [
      "ef hún lifir mig"
    ],
    "it": [
      "se mi sopravvive",
      "qualora mi sopravviva"
    ],
    "mt": [
      "jekk tibqa’ ħajja warajja"
    ],
    "nb": [
      "hvis hun overlever meg",
      "om hun overlever meg"
    ],
    "nl": [
      "als zij mij overleeft",
      "indien zij mij overleeft"
    ],
    "pl": [
      "jeżeli przeżyje",
      "jeśli przeżyje",
      "jezeli przezyje",
      "jesli przezyje",
      "jeżeli mnie przeżyje",
      "o ile mnie przeżyje",
      "o ile przezyje mnie",
      "o ile on również przeżyje",
      "gdy skończy szkołę",
      "kiedy skonczy studia",
      "jeżeli ukończy studia",
      "jeżeli będzie pełnoletnia"
    ],
    "pt": [
      "se me sobreviver",
      "caso me sobreviva"
    ],
    "sk": [
      "ak ma prežije",
      "pokiaľ ma prežije"
    ],
    "sv": [
      "om hon överlever mig",
      "ifall hon överlever mig"
    ],
    "zh-Hans": [
      "如果她在我去世后仍在世",
      "假如她在我去世后仍在世",
      "若她比我活得久"
    ]
  };
  const catalogs = new Map();
  t.mock.method(globalThis, "fetch", async url => ({
    ok: true, json: async () => catalogs.get(url.split("/").pop().split(".")[0])
  }));
  const place=home("CA","ON");
  const state=fixture(place,{extra:"Give a fixed sum of money",extraRecipient:"Mira",extraAmount:"760"});
  const qs=questions(profile(place),state.answers);
  const gift=qs.find(q=>q.id==="extraRecipient"), executor=qs.find(q=>q.id==="executor");
  try {
    for (const [lang,terms] of Object.entries(cases)) {
      catalogs.set(lang,JSON.parse(await readFile(new URL(`../public/locales/${lang}.json`,import.meta.url),"utf8")));
      await setLanguage(lang,{remember:false});
      for (const term of terms) {
        const line = "Anna " + term;
        assert.ok(includesNameCondition(line),line);
        for (const q of [gift,executor]) {
          const result = readAnswer(q,line,state.answers);
          assert.ok(result.error && !result.value, lang+" "+line+" "+JSON.stringify(result));
          if (q===gift) assert.equal(result.advice,line);
        }
      }
      for (const name of ["Kaimana","Anna Kowalska","Mira Caso","若琳"]) {
        assert.equal(includesNameCondition(name),false);
        assert.equal(readAnswer(gift,name,state.answers).value,name,lang+" "+name);
      }
    }
    await setLanguage("en",{remember:false});
    for (const line of ["Anna jeżeli mnie przeżyje","Anna, JEZELI PRZEZYJE","Anna jeżeli będzie pełnoletnia","Anna si elle me survit","Anna 若她比我活得久",
      "Anna O ILE MNIE PRZEŻYJE","Anna gdy skończy szkołę","Anna kiedy skonczy studia"]) {
      assert.equal(readAnswer(gift,line,state.answers).advice,line);
      const saved = structuredClone(state);
      saved.answers.extraRecipient=line;
      if (!line.includes(",")) assert.equal(validateState(saved,false).answers.extraRecipient,line);
      assert.throws(()=>validateState(saved,true),err=>err.answerId==="extraRecipient");
    }
    assert.deepEqual(validateState(state,true),state);
  } finally { await setLanguage("en",{remember:false}); }
});

test("former paper gifts remain readable only in planning transcripts after a move to fixed forms",()=>{
  const cash="Give a fixed sum of money", item="Give a particular keepsake";
  const inputs={extra:cash,extraRecipient:"Sam O'Neill",extraAmount:"500",extraAfter:cash,
    extraRecipient2:"Sam OʼNeill",extraAmount2:"300",extraAfter2:cash,
    extraRecipient3:"Sam O'Neill",extraAmount3:"250",extraAfter3:item,
    extraRecipient4:"Ari Bell",extraItem4:"Blue watch",extraAfter4:"I’m done"};
  const old=fixture(home("US","UT"),inputs);
  let drop=false;
  for(const key of Object.keys(old.answers)){
    drop ||= key==="firstInstrument";
    if(drop)delete old.answers[key];
  }
  // The earlier recipient keys grouped only payments one and three.
  delete old.answers.extraTotal2;
  old.answers.extraTotal3="Yes, USD 750 in total";
  old.answers.extraItem4="USD 500";
  for(const region of ["AZ","CO","FL","KY","MN","NC","OH"]){
    const prior={...old,place:home("US",region)};
    const notes=validateState(prior,false,true);
    assert.equal(notes.purpose,"planning");
    assert.deepEqual(validateState(notes),notes);
    const entries=notes.record.map(([,value])=>value);
    for(const expected of ["Sam O'Neill","Sam OʼNeill","500","300","250","Yes, USD 750 in total","USD 500","Ari Bell"])
      assert.ok(entries.includes(expected),region+" "+expected);
    assert.throws(()=>validateState(prior,true));
    const altered={...prior,answers:{...prior.answers,extraTotal3:"Yes, USD 1,050 in total"}};
    assert.throws(()=>validateState(altered,false,true));
  }
});
