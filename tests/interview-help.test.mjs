import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {currentHelp,manageTurn,responseHint} from "../public/conversation.js";
import {directSubject,guidance,helpFor,helpMenu,isGeneralTopicRequest,isTopicChoice} from "../public/interview-help.js";
import {interviewCards} from "../public/interview-copy.js";
import {disclosesPressure,representsSomeoneElse} from "../public/local-wording.js";
import {display,languages,setLanguage,sourcePattern} from "../public/locale.js";
import {markets,regions,profile,executionProfile,copyByHand} from "../public/markets.js";
import {californiaCustodianScope,texasCustody} from "../public/procedures.js";
import {adviceOption,cash,doneGifts,item,noExtra,wishesProfile} from "../public/extras.js";
import {hasSensitive,help,topicsFor} from "../public/flow.js";
import {funeralAdvice,petAdvice} from "../public/planning.js";
import {questions,readAnswer,validateState} from "../public/will.js";
import {ownChoicesHelp} from "../public/suitability.js";
import {fixture} from "./fixtures.mjs";

const challenges=JSON.parse(await readFile(new URL("../qa/ux/help-challenges.json",import.meta.url)));
const on=profile({country:"CA",region:"ON"});
const denials={en:"My family isn’t forcing me to sign.",fr:"Personne ne me force à signer.",es:"Nadie me obliga a firmar.",de:"Niemand zwingt mich zur Unterschrift.",it:"Nessuno mi costringe a firmare.",nl:"Niemand dwingt me om te tekenen.",da:"Ingen tvinger mig til at skrive under.",sv:"Ingen tvingar mig att skriva under.",nb:"Ingen tvinger meg til å signere.",fi:"Kukaan ei pakota minua allekirjoittamaan.",is:"Enginn neyðir mig til að skrifa undir.",pt:"Ninguém me obriga a assinar.",et:"Keegi ei sunni mind alla kirjutama.",cs:"Nikdo mě nenutí podepsat závěť.",pl:"Nikt nie zmusza mnie do podpisu.",hr:"Nitko me ne tjera da potpišem.",sk:"Nikto ma nenúti podpísať závet.",mt:"Ħadd ma jisforzani niffirma.","zh-Hans":"没有人逼我签字。"};

function turn(text,q,place=on) {return manageTurn(text,q,interviewCards(q,place,{})[0],place);}
const eligibility=questions(on,{}).find(q=>q.id==="eligible");
const name=questions(on,{}).find(q=>q.id==="maker");
const town=questions(on,{}).find(q=>q.id==="town");
const note={id:"extraRequest",kind:"notes",label:"For local advice",prompt:"",values:[]};
async function withCatalogs(run) {
  const prior=globalThis.fetch;
  globalThis.fetch=async path=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../public"+path,import.meta.url)))});
  try {await run();} finally {await setLanguage("en",{remember:false});globalThis.fetch=prior;}
}
test("person fields reject explicit organization designations while charity fields accept them",()=>withCatalogs(async()=>{
  const names={
    en:"Larkspur Heritage Foundation", cs:"Nadace Modrý Most", da:"Fonden Egebroen",
    de:"Stiftung Blauer Steg", es:"Fundación Puente Azul", et:"Sinisilla Sihtasutus",
    fi:"Saaripolun säätiö", fr:"Fondation du Pont Bleu", hr:"Zaklada Plavi Most",
    is:"Góðgerðarsamtök Blábrú", it:"Fondazione Ponte Blu", mt:"Fondazzjoni Pont Blu",
    nb:"Stiftelsen Blå Bro", nl:"Stichting Blauwe Brug", pl:"Fundacja Błękitny Most",
    pt:"Fundação Ponte Azul", sk:"Nadácia Modrý Most", sv:"Stiftelsen Blå Bro",
    "zh-Hans":"青禾公益基金会",
  };
  const associations={
    en:"Blue Willow Association", cs:"Spolek Modré Vrby", da:"Blå Pil Forening",
    de:"Verein Blaue Weiden", es:"Asociación Sauces Azules", et:"MTÜ Sinipaju",
    fi:"Sinipajun yhdistys", fr:"Association des Saules Bleus", hr:"Udruga Plava Vrba",
    is:"Félag Blávíðis", it:"Associazione Salici Azzurri", mt:"Għaqda Żafżafa Blu",
    nb:"Blåpil Forening", nl:"Vereniging Blauwe Wilgen", pl:"Stowarzyszenie Błękitne Wierzby",
    pt:"Associação Salgueiros Azuis", sk:"Občianske združenie Modré Vŕby", sv:"Blåpilens Förening",
    "zh-Hans":"蓝柳公益协会",
  };
  assert.deepEqual(new Set(Object.keys(names)),new Set(Object.keys(languages)));
  assert.deepEqual(new Set(Object.keys(associations)),new Set(Object.keys(languages)));
  const personState=fixture({country:"CA",region:"ON"},{extra:item,extraItem:"silver brooch engraved with a gull",extraRecipient:"Emil Alder"});
  const personFields=questions(on,personState.answers).filter(q=>["recipient","backup","extraRecipient"].includes(q.id));
  assert.deepEqual(personFields.map(q=>q.id),["recipient","backup","extraRecipient"]);
  const california={country:"US",region:"CA"};
  const charityState=fixture(california,{extra:cash,extraWho:"A charity",extraAmount:"530",extraRecipient:"Silverbridge Foundation"});
  const charityField=questions(profile(california),charityState.answers).find(q=>q.id==="extraRecipient");
  assert.equal(charityField.kind,"charity");
  for(const [language,organization] of Object.entries(names)){
    await setLanguage(language,{remember:false});
    for(const name of [organization,associations[language]]){
      for(const field of personFields){
        assert.equal(readAnswer(field,name).error,"Enter one person’s full name so the will clearly identifies them.",language+"/"+field.id);
      }
      assert.equal(readAnswer(charityField,name).value,name,language);
    }
    for(const field of personFields) {
      assert.equal(readAnswer(field,"Joan Company").value,"Joan Company",language+"/"+field.id);
    }
    if(language==="pl" || language==="zh-Hans"){
      const original="Enter a full legal name only. If you want to set a condition, use local advice.";
      const timing="Enter just the recipient’s name. If the timing, role or condition matters, keep the exact request for local advice.";
      assert.doesNotMatch(display(original),/organizacj|机构/u,language);
      assert.doesNotMatch(display(timing),/organizacj|机构/u,language);
    }
  }
  await setLanguage("en",{remember:false});
  for(const designation of ["L’Association des Saules Bleus","Blaue Weiden e. V."]){
    assert.equal(readAnswer(personFields[0],designation).value,undefined,designation);
  }
  const oldState={...personState,answers:{...personState.answers,recipient:associations.en}};
  assert.throws(()=>validateState(oldState,true),{answerId:"recipient"});
  assert.equal(validateState(personState,true).answers.recipient,personState.answers.recipient);
}));
test("an uncertain Chinese recipient statement gets help for the current name field", () => withCatalogs(async () => {
  await setLanguage("zh-Hans", {remember:false});
  const place = {country:"US", region:"CA"};
  const california = profile(place);
  const statement = "我还不知道选谁";
  for (const recipient of ["A charity", "An adult"]) {
    const {answers} = fixture(place, {
      extra:cash, extraAmount:"650", extraWho:recipient,
      extraRecipient:recipient === "A charity" ? "Redwood Civic Guild" : "Kai Mercer",
    });
    const question = questions(california, answers).find(q => q.id === "extraRecipient");
    const [card] = interviewCards(question, california, answers);
    const turn = manageTurn(statement, question, card, california);
    if (recipient === "A charity") {
      assert.deepEqual(turn, {type:"field", value:statement});
      assert.equal(readAnswer(question, turn.value).error, recipient === "A charity"
        ? "Enter the verified charity name as it must appear. If it cannot be entered exactly, use the court PDF or local advice."
        : "Enter a full legal name only. If you want to set a condition, use local advice.");
    } else {
      assert.equal(turn.type, "guide");
      assert.equal(turn.clarifiesName, true);
    }
    assert.equal(manageTurn("谁可以接受这笔赠与？", question, card, california).type, "help");
  }
}));
test("an earlier saved decision prompt uses today's localized guidance", () => withCatalogs(async () => {
  const saved = "If someone is helping you read the screen, that is different from someone choosing your answers. This form needs to be your own decision.";
  for (const locale of Object.keys(languages)) {
    await setLanguage(locale, {remember:false});
    assert.equal(display(saved), display(ownChoicesHelp), locale);
    assert.notEqual(display(saved), saved, locale);
  }
}));
test("localized download, permanent-home and signing terms select prepared guidance", async () => withCatalogs(async () => {
  const questions = {
    en: ["How do I download my will kit?", "permanent home?"],
    de: ["Wie lade ich mein Testamentspaket herunter?", "Dauerhafter Wohnsitz?"],
    et: ["laadi alla?", "püsielukoht?"],
    fi: ["lataa?", "vakituinen koti?"],
    hr: ["preuzimanje?", "stalni dom?"],
    is: ["Hvernig sæki ég erfðaskrárpakkann minn?", "varanlegt heimili?"],
    mt: ["Kif nista’ nniżżel il-pakkett tat-testment tiegħi?", "Xi tfisser ir-residenza permanenti?"],
    nb: ["Hvordan laster jeg ned testamentpakken min?", "fast bosted?"],
    nl: ["Hoe download ik mijn testamentpakket?", "Wat wordt bedoeld met mijn vaste woonplaats?"],
    pl: ["pobierz?", "stałe miejsce zamieszkania?"],
    sv: ["Hur laddar jag ner mitt testamentspaket?", "permanent hem?"],
  };
  for (const language of Object.keys(languages)) {
    await setLanguage(language, {remember:false});
    assert.equal(directSubject(display("Download your kit")+"?", on), "download", language);
    for (const term of ["signature","signing"])
      assert.equal(directSubject(display(term)+"?", on), "signing", language+"/"+term);
    assert.equal(directSubject(display("handwritten will")+"?", on), "handwriting", language);
    if (questions[language]) {
      const [download, permanentHome] = questions[language];
      assert.equal(directSubject(download, on), "download", language);
      assert.equal(directSubject(permanentHome, on), "permanentHome", language);
    }
  }
  await setLanguage("et", {remember:false});
  assert.equal(directSubject("Kuidas ma testamendile alla kirjutan?", on), "signing");
  assert.equal(directSubject("Mis järjekorras me allkirjad anname?", on), "signingOrder");
  assert.equal(directSubject("Kuidas ma kirja kirjutan?", on), null);
  await setLanguage("mt", {remember:false});
  assert.equal(directSubject("testament miktub bl-idejn?", on), "handwriting");
  assert.equal(helpFor("download", on), guidance.download);
  assert.equal(helpFor("download", on, {savesToAccount:true}), guidance.accountDownload);
}));
test("gift help quotes the currently available translated choices and follow-up question",async()=>withCatalogs(async()=>{
  const california=profile({country:"US",region:"CA"});
  const {answers}=fixture({country:"CA",region:"ON"},{extra:cash,extraAmount:"600",extraRecipient:"Blue Moss"});
  const root=questions(on,answers).find(q=>q.id==="extra");
  const followup=questions(on,answers).find(q=>q.giftField==="extraAfter");
  const fit=questions(on,answers).find(q=>q.giftField==="extraFit");
  const menu=interviewCards(root,on,answers)[0];
  const limited=questions(california,{}).find(q=>q.id==="extra");
  const limitedMenu=interviewCards(limited,california)[0];
  const label=(card,value)=>card.options.find(option=>option.value===value).label;
  for(const language of Object.keys(languages)){
    await setLanguage(language,{remember:false});
    const itemAdvice=manageTurn("my wheelbarrow",root,menu,on);
    const twoGifts=manageTurn("my car and money",root,menu,on);
    const borrowed=manageTurn("my car with a loan",root,menu,on);
    const unsupported=manageTurn("my car and money",limited,limitedMenu,california);
    const next=interviewCards(followup,on,answers)[0];
    for(const [result,expected] of [
      [itemAdvice,label(menu,item)], [twoGifts,next.title],
      [borrowed,label(menu,adviceOption)], [unsupported,label(limitedMenu,adviceOption)],
    ]){
      assert.equal(result.type,"guide",language);
      assert.ok(display(result.text).includes(display(expected)),language+" / "+expected);
      if(language!=="en")assert.notEqual(display(result.text),result.text,language);
    }
    assert.ok(display(followup.prompt).includes(display(label(next,doneGifts))),language);
    for(const card of interviewCards(fit,on,answers))
      assert.ok(display(currentHelp(fit,card)).includes(display(label(card,"Yes, that fits"))),language);
  }
}));
test("the Texas and Tasmania screening text names the available response labels",async()=>withCatalogs(async()=>{
  const texas=profile({country:"US",region:"TX"});
  const tasmania=profile({country:"AU",region:"TAS"});
  const cases=[
    [texas,{},"marriage",["None of these"]],
    [texas,{descendants:"I have children or grandchildren"},"txFamilyScope",["No or unsure"]],
    [texas,{descendants:"No children or grandchildren"},"txFamilyScope",["No or unsure"]],
    [tasmania,{},"tasmanianPowerOfAppointment",["No or unsure"]],
  ];
  for(const language of Object.keys(languages)){
    await setLanguage(language,{remember:false});
    for(const [place,answers,id,values] of cases){
      const question=questions(place,answers).find(q=>q.id===id);
      const card=interviewCards(question,place,answers)[0];
      const text=[card.title,...card.lines].map(line=>display(line)).join(" ");
      const labels=card.options.filter(option=>values.includes(option.value)).map(option=>option.label);
      assert.equal(labels.length,id==="marriage" ? 1 : 2,language+" / "+id);
      for(const label of labels)assert.ok(text.includes(display(label)),language+" / "+id+" / "+label);
    }
  }
}));
test("Québec identifies the backup liquidator in the answer record and local help",async()=>withCatalogs(async()=>{
  const quebec=profile({country:"CA",region:"QC"});
  const answers={executor:"Alex North"};
  const alternate=questions(quebec,answers).find(q=>q.id==="alternate");
  assert.equal(alternate.label,"Backup liquidator");
  assert.equal(readAnswer(alternate,"Alex North",answers).error,"Enter a different adult’s full name, or skip this.");
  assert.equal(readAnswer(alternate,"Dana Birch",answers).value,"Dana Birch");
  for(const language of Object.keys(languages)){
    await setLanguage(language,{remember:false});
    const label=display(alternate.label);
    if(language!=="en")assert.notEqual(label,alternate.label,language);
    assert.equal(directSubject("What is "+label+"?",quebec),"executorRole",language);
    const localRole=display("In Québec this person is called a liquidator.");
    assert.ok(display(helpFor("executorRole",quebec)).includes(localRole),language);
    for(const question of ["What does executor mean?","What does liquidator mean?","What is an estate trustee?"]){
      assert.ok(display(turn(question,eligibility,quebec).text).includes(localRole),language+"/"+question);
      assert.equal(display(turn(question,eligibility,on).text),display("This is the person you choose to handle the paperwork, pay bills and carry out your will."),language+"/"+question);
    }
  }
}));
test("independent native questions, tentative choices, pressure disclosures and names across all interview languages",async()=>withCatalogs(async()=>{
  assert.deepEqual(new Set(Object.keys(challenges)),new Set(Object.keys(languages)));
  for(const [lang,f] of Object.entries(challenges)){
    await setLanguage(lang,{remember:false});
    for(const [field,subject] of Object.entries({witness:"witness",expenses:"expenses",tax:"tax",notaryCost:"cost",foreign:"international",unsupported:null})){
      assert.equal(directSubject(f[field]),subject,lang+"/"+field);
      for(const q of [name,town,eligibility])assert.equal(turn(f[field],q).type,"help",lang+"/"+field+"/"+q.id);
    }
    assert.equal(turn(f.uncertainty,eligibility).type,"clarify",lang);
    assert.equal(turn(f.witness,note).type,"noteOrHelp",lang);
    assert.equal(readAnswer(note,f.witness).value,f.witness,lang);
    assert.equal(turn(f.name,name).value,f.name,lang);
    assert.equal(readAnswer(name,f.name).value,f.name,lang);
    for(const q of [name,town]){
      assert.ok(readAnswer(q,f.witness).error,lang);
      assert.ok(readAnswer(q,display("Yes")).error,lang);
      assert.notEqual(turn(display("Yes"),q).type,"field",lang);
    }
    assert.equal(disclosesPressure(f.pressure),true,lang);
    assert.equal(disclosesPressure(denials[lang]),false,lang);
    const privateContact = " reply@fixture.invalid";
    assert.equal(readAnswer(name,f.pressure + privateContact).stop,true,lang);
    assert.ok(readAnswer(name,denials[lang] + privateContact).error,lang);
  }
  for(const [lang,pressure,freeChoice] of [
    ["cs", "někdo mne nutí", "nikdo mě k tomu nenutí"],
    ["cs", "Jsem nucená podepsat tuhle závěť", "Nejsem nucená podepsat tuhle závěť"],
    ["cs", "Manžel mě do podpisu závěti nutí", "Manžel mě do podpisu závěti nenutí"],
    ["fi", "en päätä tästä vapaasti", "päätän tästä vapaasti"],
    ["fr", "Je signe car mon conjoint m’y oblige.", "Je signe car mon conjoint ne m’y oblige pas."],
    ["de", "Mein Mann nötigt mich zur Unterschrift.", "Keiner nötigt mich zur Unterschrift."],
    ["da", "Jeg bestemmer ikke selv, hvem jeg efterlader tingene til.", "Jeg bestemmer selv, hvem jeg efterlader tingene til."],
    ["nl", "Ik maak deze keuze niet uit vrije wil.", "Ik maak deze keuze uit vrije wil."],
    ["en", "I am being compelled to sign this will.", "I am signing this will freely."],
    ["en", "I am not choosing for myself who receives my property.", "I am choosing for myself who receives my property."],
    ["fr", "je suis forcée de signer", "je ne suis pas contrainte"],
    ["hr", "prisiljavaju me da potpišem", "nitko me ne prisiljava"],
    ["is", "Ég skrifa undir nauðug.", "Ég skrifa undir af fúsum og frjálsum vilja."],
    ["mt", "Qiegħed niġi mġiegħel niffirma dan it-testment", "Mhux qiegħed niġi mġiegħel niffirma dan it-testment"],
    ["nb", "Jeg signerer dette testamentet under press", "Jeg signerer ikke dette testamentet under press"],
    ["nb", "Jeg bestemmer ikke selv om jeg skal undertegne dette testamentet", "Jeg bestemmer selv om jeg skal undertegne dette testamentet"],
    ["pt", "estou sendo coagida", "não estou a ser coagida"],
    ["zh-Hans", "有人给我施压", "没有人给我施压"],
  ]){
    await setLanguage(lang,{remember:false});
    assert.equal(disclosesPressure(pressure),true,lang);
    assert.equal(disclosesPressure(freeChoice),false,lang);
    assert.equal(readAnswer(name,pressure).stop,true,lang);
  }
  await setLanguage("et",{remember:false});
  assert.equal(directSubject("Mis on eestkostja?",on),"guardianRole");
  for(const [lang,question,subject] of [
    ["sk","Čo je kodicil?","codicil"],
    ["zh-Hans","什么是遗嘱附录？","codicil"],
    ["zh-Hans","什么是无遗嘱继承？","intestacyTerm"],
    ["pl","Kim jest osoba pozostająca na moim utrzymaniu?","dependant"],
    ["it","Che cosa fa un testimone del testamento?","witnessRole"],
    ["nl","Wat betekent het restant van mijn nalatenschap?","residue"],
    ["da","Hvad betyder domicil?","permanentHome"],
    ["es","¿Qué son las notas privadas?","notesRole"],
    ["et","Mis on märkused?","notesRole"],
    ["et","Mida tähendavad märkused?","notesRole"],
    ["zh-Hans","备注是什么意思？","notesRole"],
    ["zh-Hans","什么是备注？","notesRole"],
    ["fi","Mitä muistiinpanot ovat?","notesRole"],
    ["fi","Mikä on lapsen omaisuuden hoitaja?","trustee"],
    ["is","Hvað fær skiptastjóri greitt?","expenses"],
    ["sv","Vad menas med stadigvarande hemvist?","permanentHome"],
    ["sv","What are private notes?","notesRole"],
    ["da","Hvad menes der med en forvalter af barnets arv?","trustee"],
    ["da","Hvad betyder fast hjem?","permanentHome"],
    ["es","¿Qué es un administrador de los bienes de un menor?","trustee"],
    ["es","¿A qué se refiere con testigo?","witnessRole"],
    ["fr","Que veut dire tuteur ?","guardianRole"],
    ["et","Kui palju maksab testamendi tegemine?","cost"],
    ["fi","Onko testamentin tekeminen maksutonta?","cost"],
    ["hr","Koliko to košta?","cost"],
    ["is","Hvað eru einkaglósur?","notesRole"],
    ["is","Hvað þýðir lögerfðir?","intestacyTerm"],
    ["it","Che cosa si intende per beneficiario?","beneficiary"],
    ["mt","X’inhuma n-noti privati?","notesRole"],
    ["nb","Hva mener dere med private notater?","notesRole"],
    ["pl","Co to są notatki prywatne?","notesRole"],
    ["pt","O que se entende por beneficiário?","beneficiary"],
    ["sv","Vad är en förvaltare?","trustee"],
  ]){
    await setLanguage(lang,{remember:false});
    assert.equal(directSubject(question,on),subject,lang+" / "+subject);
    assert.equal(helpFor(subject,on),guidance[subject],lang+" / "+subject);
    assert.notEqual(display(guidance[subject]),guidance[subject],lang+" / "+subject);
  }
}));

test("common glossary phrasing reaches the same beneficiary and witness definitions in every edition",()=>withCatalogs(async()=>{
  const definitions={
    en:["What does the term named beneficiary mean?", "What does the word witness mean?"],
    cs:["Co znamená slovo příjemce?", "Co znamená výraz svědek závěti?"],
    da:["Hvad betyder ordet testamentsbegunstiget?", "Hvad betyder ordet vidne?"],
    de:["Was bedeutet der Begriff Testamentsbegünstigte?", "Was bedeutet das Wort Testamentszeuge?"],
    es:["¿Qué significa la expresión beneficiaria testamentaria?", "¿Qué significa la palabra testigo?"],
    et:["Mida tähendab mõiste testamendi soodustatud isik?", "Mida tähendab sõna tunnistaja?"],
    fi:["Mitä termi testamentinsaaja tarkoittaa?", "Mitä sana testamentin todistaja tarkoittaa?"],
    fr:["Que signifie le terme bénéficiaire testamentaire ?", "Que signifie le mot témoin ?"],
    hr:["Što znači korisnik oporuke?", "Što znači izraz svjedok oporuke?"],
    is:["Hvað þýðir arfþegi?", "Hvað þýðir hugtakið erfðaskrárvottur?"],
    it:["Cosa significa il termine beneficiaria del testamento?", "Cosa significa la parola testimone?"],
    mt:["Xi tfisser il-kelma benefiċjarja", "Xi tfisser il-kelma xhud?"],
    nb:["Hva betyr ordet testamentsbegunstiget?", "Hva betyr ordet testamentsvitne?"],
    nl:["Wat wordt bedoeld met de term testamentair begunstigde?", "Wat betekent het woord getuige?"],
    pl:["Co oznacza słowo beneficjent?", "Co oznacza wyrażenie świadek testamentu?"],
    pt:["O que significa o termo beneficiária testamentária?", "O que significa a palavra testemunha?"],
    sk:["Čo znamená pojem príjemca závetu?", "Čo znamená slovo svedok?"],
    sv:["Vad menas med termen testamentstagare?", "Vad betyder ordet testamentsvittne?"],
    "zh-Hans":["『遺囑受益人』一詞是什麼意思", "“见证人”一词是什么意思？"],
  };
  assert.deepEqual(new Set(Object.keys(definitions)),new Set(Object.keys(languages)));
  for(const [language,queries] of Object.entries(definitions)){
    await setLanguage(language,{remember:false});
    for(const [query,subject] of queries.map((query,i)=>[query,["beneficiary","witnessRole"][i]])){
      assert.equal(directSubject(query,on),subject,language+" / "+query);
      assert.equal(turn(query,eligibility).type,"help",language+" / "+query);
      assert.equal(helpFor(subject,on),guidance[subject]);
    }
  }
  await setLanguage("hr",{remember:false});
  assert.notEqual(directSubject("Što ako korisnik oporuke umre prije mene?",on),"beneficiary");
  await setLanguage("en",{remember:false});
  assert.equal(directSubject("What if my beneficiary dies before me?",on),"survival");
}));

test("the localized Money term asks for gift help in every edition",()=>withCatalogs(async()=>{
  for(const language of Object.keys(languages)) {
    await setLanguage(language,{remember:false});
    assert.deepEqual(topicsFor(`Can you explain “${display("Money")}”?`),["asset"],language);
    assert.deepEqual(topicsFor(`Can you explain “${display("message")}”?`),["notes"],language);
    assert.deepEqual(topicsFor("Can you explain “pen”?"),["signing"],language);
  }
}));

test("requests to explain a glossary term use its definition and pet questions use pet care only",()=>withCatalogs(async()=>{
  const terms={"estate trustee":"executorRole","permanent home":"permanentHome",keepsake:"keepsakeDefinition",pet:"pet"};
  for(const language of Object.keys(languages)) {
    await setLanguage(language,{remember:false});
    for(const [term,subject] of Object.entries(terms)) {
      assert.equal(directSubject(`Can you explain “${display(term)}”?`,on),subject,`${language} ${term}`);
    }
  }
  await setLanguage("en",{remember:false});
  assert.notEqual(directSubject("Can you explain how to change my estate trustee?",on),"executorRole");
  assert.equal(helpFor(directSubject("How do I care for my dog?",on),on),petAdvice);
  assert.equal(helpFor(directSubject("What about my funeral?",on),on),funeralAdvice);
  assert.equal(helpFor(directSubject("What about pet care and my funeral?",on),on),petAdvice+" "+funeralAdvice);
  assert.equal(helpFor(directSubject("How should I describe my digital accounts?",on),on),guidance.personal);
}));

test("unseen phrasing and ambiguous wording preserve the interview and the help budget",()=>{
  for(const [text,subject] of [
    ["Can my executor be reimbursed for petrol?","expenses"],["Does my estate pay taxes?","tax"],["Do I have to pay a notary?","cost"],
    ["What if the estate can't pay its debts?","debt"],["What is probate?","probate"],["What is forced heirship?","familyRights"],
    ["Can I disinherit my spouse?","familyRights"],["What if I have assets overseas?","international"],["Can my daughter witness the signing?","witness"],
    ["Does a power of attorney do this too?","lifetime"],["Where can I store the original?","custody"],["Who inherits my bank accounts?","outside"],
    ["How do I care for my dog?","pet"],["What if my beneficiary dies before me?","survival"],["Can I finish later?","download"],
    ["Does this have to match my ID?","id"],["What if I die without a will?","intestacy"],["Could my mother with dementia sign?","capacity"],
    ["What if someone forces me to sign?","capacity"],["Can I leave my house to my sister?","home"],
    ["Can the estate reimburse my mileage, and is it tax deductible?","expenseTax"],["Does this involve AI?","ai"],
    ["Will I be able to edit a name before downloading?","edit"],["Can I leave money to a charity?","gifts"],["Does this site use AI?","ai"],
    ["Do beneficiaries pay?",null],["What does my executor have to pay my beneficiary?",null],["How do I grow basil indoors?",null],
  ])assert.equal(directSubject(text),subject,text);
  assert.equal(isGeneralTopicRequest("What does my executor know about my private answers?"),false);
  const mixed="Where should Alex start, executor duties or privacy?";
  assert.equal(directSubject(mixed),null);
  assert.ok(isGeneralTopicRequest(mixed));
  assert.ok(isTopicChoice(mixed));
  assert.equal(isTopicChoice("Can you explain if my executor can sell my car?"),false);
  assert.deepEqual(topicsFor(mixed),["executor","privacy"]);
  for(const text of ["I wonder who can witness","Can Alex be my witness","Does this have to match my ID","Let me ask about probate","Which name","How much"])
    assert.equal(turn(text,name).type,"help",text);
  for(const text of ["Will Young","May Ann Li","Can Yılmaz","Qui Nguyen","Whoopi Goldberg"])
    assert.equal(readAnswer(name,turn(text,name).value).value,text);
  const gift=questions(on,{}).find(q=>q.giftMenu);
  for(const text of ["Would my daughter get my car","Can I leave my car to my twelve-year-old daughter?","Can I leave cash to my cat?","Can I leave cash to a charity?"])
    assert.ok(["guide","help"].includes(turn(text,gift).type),text);
  assert.equal(turn("Can I go back?",name).type,"guide");
  assert.equal(hasSensitive("Do you store my password anywhere?"),false);
  assert.equal(hasSensitive("My password is fiction123"),true);
  assert.equal(disclosesPressure("My phone is forcing me to update before I can sign in"),false);
  assert.equal(disclosesPressure("What is forced heirship?"),false);
  assert.equal(disclosesPressure("I am not being forced, but my brother is pressuring me."),true);
});

test("four everyday questions in each language reach privacy, editing, a home and charity locally",async()=>withCatalogs(async()=>{
  const more={
    en:["Who can see my answers?", "Can I correct a typo?", "Can I leave my house to my sister?", "Can I give money to a charity?"],
    fr:["Qui peut lire mes réponses ?", "Comment modifier une réponse ?", "Puis-je léguer ma maison à mon frère ?", "Puis-je donner à un organisme de bienfaisance ?"],
    es:["¿Quién lee mis respuestas?", "¿Puedo cambiar una respuesta?", "¿Puedo dejar mi casa a mi hija?", "¿Puedo dejar dinero a una organización benéfica?"],
    de:["Wer liest meine Antworten?", "Kann ich eine Antwort ändern?", "Kann ich mein Haus vererben?", "Kann ich einer gemeinnützigen Organisation Geld hinterlassen?"],
    it:["Chi può leggere le mie risposte?", "Posso correggere il nome?", "Posso lasciare la mia casa a mia sorella?", "Posso lasciare soldi in beneficenza?"],
    nl:["Wie leest mijn antwoorden?", "Kan ik mijn antwoord wijzigen?", "Mag ik mijn huis aan een vriend nalaten?", "Kan ik geld aan een goed doel nalaten?"],
    da:["Hvem ser mine svar?", "Kan jeg rette mit navn?", "Kan jeg efterlade mit hus til min søster?", "Kan jeg give penge til velgørenhed?"],
    sv:["Vem kan läsa mina svar?", "Kan jag ändra ett svar?", "Kan jag lämna mitt hus till min syster?", "Kan jag ge pengar till välgörenhet?"],
    nb:["Hvem kan se svarene mine?", "Kan jeg endre et svar?", "Kan søsteren min arve huset mitt?", "Kan jeg gi penger til en veldedig organisasjon?"],
    fi:["Kuka näkee vastaukseni?", "Voinko korjata nimen?", "Voinko jättää taloni sisarelleni?", "Voinko jättää rahaa hyväntekeväisyyteen?"],
    is:["Hver sér svörin mín?", "Get ég breytt svari eftir á?", "Má systir mín erfa húsið mitt?", "Má ég gefa til góðgerðarmála?"],
    pt:["Quem pode ler as minhas respostas?", "Posso alterar uma resposta?", "Posso deixar a minha casa à minha irmã?", "Posso deixar dinheiro a uma instituição de caridade?"],
    et:["Kes näeb minu vastuseid?", "Kas saan nime parandada?", "Kas mu õde võib pärida minu maja?", "Kas võin jätta raha heategevuseks?"],
    cs:["Kdo uvidí moje odpovědi?", "Mohu opravit jméno?", "Mohu odkázat svůj dům sestře?", "Mohu odkázat peníze charitě?"],
    pl:["Kto zobaczy moje odpowiedzi?", "Czy mogę zmienić odpowiedź?", "Czy mogę zostawić moje mieszkanie siostrze?", "Czy mogę zostawić pieniądze fundacji?"],
    hr:["Tko može vidjeti moje odgovore?", "Mogu li ispraviti ime?", "Mogu li ostaviti svoju kuću sestri?", "Mogu li ostaviti novac humanitarnoj udruzi?"],
    sk:["Kto uvidí moje odpovede?", "Môžem opraviť meno?", "Môžem odkázať svoj dom sestre?", "Môžem nechať peniaze charite?"],
    mt:["Min jista’ jara t-tweġibiet tiegħi?", "Nista’ nbiddel tweġiba?", "Nista’ nħalli d-dar tiegħi lil oħti?", "Nista’ nħalli flus għall-karità?"],
    "zh-Hans":["谁能看到我的回答？","我能修改答案吗？","可以把我的房子留给姐姐吗？","能给慈善机构留一笔钱吗？"]
  };
  assert.deepEqual(new Set(Object.keys(more)),new Set(Object.keys(languages)));
  const subjects=["privacy","edit","home","gifts"];
  for(const [lang,row] of Object.entries(more)){
    await setLanguage(lang,{remember:false});
    row.forEach((question,i)=>assert.equal(directSubject(question),subjects[i],lang+": "+question));
  }
  await setLanguage("mt", {remember: false});
  assert.equal(directSubject("Nista’ nkompli aktar tard?", on), "download");
  for (const [locale, question, subject] of [
    ["nb", "Hva betyr signatur i denne sammenhengen?", "signing"],
    ["sk", "Koľko stojí vytvorenie závetu?", "cost"],
    ["sk", "Ako si stiahnem svoj závet?", "download"],
    ["sk", "Môžem zahrnúť svoje deti do závetu?", "guardian"],
    ["et", "Kas testamendi koostamine maksab midagi?", "cost"],
    ["nl", "Wat kost het?", "cost"],
    ["it", "Che cos’è un liquidatore?", "executorRole"],
    ["nl", "Wat kost mijn uitvaart?", "funeral"],
    ["is", "Er þetta spjall einkamál?", "privacy"],
    ["zh-Hans", "遗嘱执行人是做什么的？", "executorRole"],
    ["da", "Kan jeg tilføje en gave?", "individualGifts"],
    ["et", "Kas saan lisada isiklikke märkmeid?", "notesAdd"],
    ["nl", "Is het maken van een testament gratis?", "cost"],
    ["en", "How much does it cost to make a will?", "cost"],
  ]) {
    await setLanguage(locale, {remember: false});
    assert.equal(directSubject(question, on), subject, question);
  }
}));

test("personal note help points to the same choices as the will interview",async()=>withCatalogs(async()=>{
  for(const locale of Object.keys(languages)){
    await setLanguage(locale,{remember:false});
    const reply=display(helpFor("notesAdd",on));
    const extra=questions(on,{}).find(q=>q.id==="extra");
    const note=interviewCards(extra,on,{})[0].options.find(option=>option.value==="Add personal notes");
    assert.ok(reply.includes(display(note.label)),locale);
    assert.ok(reply.includes(display("A message or another wish")),locale);
    const quebec=profile({country:"CA",region:"QC"});
    const noGift=questions(quebec,{}).find(q=>q.id==="extra");
    const advice=interviewCards(noGift,quebec,{})[0].options.find(option=>option.value===adviceOption);
    assert.ok(display(helpFor("individualGifts",quebec)).includes(display(advice.label)),locale);
  }
  for(const [locale,question] of [
    ["en","What is a family message?"],
    ["fr","Qu’est-ce qu’un message familial ?"],
    ["et","Kuidas saan jätta oma perele sõnumi?"],
    ["it","Che cos’è un messaggio familiare?"],
    ["mt","X’inhu messaġġ tal-familja?"],
  ]){
    await setLanguage(locale,{remember:false});
    assert.equal(directSubject(question,on),"notesAdd",question);
  }
  await setLanguage("it",{remember:false});
  for(const question of ["Cosa significa animale domestico?","Come posso indicare chi si prenderà cura del mio animale domestico?"]){
    assert.equal(directSubject(question,on),"pet",question);
  }
}));

test("signed-in interview help describes saved drafts, and guest help describes the local chat", async () => withCatalogs(async () => {
  for (const language of Object.keys(languages)) {
    await setLanguage(language, {remember: false});
    const signedIn = {savesToAccount: true};
    for (const [subject, guest, account] of [
      ["privacy", help.privacy, guidance.accountPrivacy],
      ["download", guidance.download, guidance.accountDownload],
    ]) {
      assert.equal(helpFor(subject, on), guest);
      assert.equal(helpFor(subject, on, signedIn), account);
      if (language !== "en") assert.notEqual(display(account), account, language + "/" + subject);
    }
  }
}));

test("the actual kit controls witness, family and planning answers",()=>{
  const place=(country,region="")=>profile({country,region});
  const printed={execution:"Print and sign with two witnesses"};
  assert.match(helpFor("witness",on),/both witnesses are present at the same time.*entire will by hand.*independent adults/s);
  assert.match(helpFor("witness",on,printed),/two independent adults/);
  assert.match(helpFor("witness",executionProfile(on,{execution:copyByHand}),{execution:copyByHand}),/does not require any witnesses/);
  assert.match(helpFor("witness",place("US","PA")),/not required/);
  assert.match(helpFor("witness",place("GB","SCT")),/one suitable independent/);
  const englishWitnesses = helpFor("witness",place("GB","ENG"));
  assert.match(englishWitnesses,/two independent witnesses over 18/i);
  assert.match(englishWitnesses,/the beneficiary could lose their gift/i);
  assert.match(englishWitnesses,/executor can be a witness if they meet the other requirements/i);
  assert.match(helpFor("witness",place("US","TX")),/two witnesses and a notary/);
  assert.match(helpFor("witness",place("EE")),/six months/);
  assert.equal(helpFor("guardian",on),guidance.family);
  assert.match(helpFor("guardian",on,{household:"One adult beneficiary"}),/one adult.*review screen/s);
  assert.match(helpFor("guardian",place("US","TX"),{descendants:"No children or grandchildren"}),/No children or grandchildren.*review screen/s);
  assert.equal(directSubject("Can I leave my house in Florida to my sister?",on),"international");
  assert.equal(directSubject("Can I leave my house in Ontario to my sister?",on),"home");
  assert.equal(helpFor("guardian",place("CA","BC")),guidance.limitedFamily);
  assert.equal(helpFor("guardian",place("US","FL")),guidance.limitedFamily);
  assert.equal(helpFor("guardian",place("US","ME"),{maineChoice:true}),guidance.maine);
  for(const c of ["NL","MT","PT"])assert.match(helpFor("witness",place(c)),/notar|court/i,c);
  const notes=wishesProfile(on,{extra:adviceOption});
  assert.equal(notes.route,"planning");
  for(const subject of ["witness","signing","custody","guardian","survival"])assert.equal(helpFor(subject,notes),guidance.notesOnly);
});

test("Nunavut explains the personal writing methods and preserves the saved choice",()=>{
  const nunavut=profile({country:"CA",region:"NU"});
  const question=questions(nunavut,{}).find(q=>q.id==="execution");
  const [card]=interviewCards(question,nunavut);
  const [print,ownWriting]=card.options;
  assert.match(print.label,/two witnesses/);
  assert.match(ownWriting.label,/hand, foot, mouth or a similar method/);
  assert.equal(ownWriting.value,copyByHand);
  assert.equal(readAnswer(question,ownWriting.value,{}).value,copyByHand);
  assert.match(card.lines.join(" "),/Sign it yourself.*no witnesses/);
  assert.match(helpFor("signing",nunavut),/two witnesses.*foot, mouth or a similar method/s);
  assert.match(helpFor("handwriting",nunavut),/two witnesses.*foot, mouth or a similar method/s);
  assert.equal(helpFor("handwriting",executionProfile(nunavut,{execution:copyByHand}),{execution:copyByHand}),nunavut.handRule);
  const notes={...nunavut,route:"planning"};
  assert.ok(display(helpFor("handwriting",notes)).includes(nunavut.handRule));
  assert.ok(display(helpFor("handwriting",notes)).includes(guidance.notesOnly));
  assert.match(helpFor("witness",executionProfile(nunavut,{execution:copyByHand}),{execution:copyByHand}),/no witnesses/);
});

test("the custodian’s label leads to the property role on California and Texas forms",async()=>withCatalogs(async()=>{
  const ca=profile({country:"US",region:"CA"});
  const tx=profile({country:"US",region:"TX"});
  const question=questions(ca,{}).find(q=>q.id==="maker");
  const [card]=interviewCards(question,ca);
  for(const lang of Object.keys(languages)){
    await setLanguage(lang,{remember:false});
    const prompt="What is "+display("Custodian")+"?";
    assert.equal(directSubject(prompt,ca),"custodian",lang);
    const turn=manageTurn(prompt,question,card,ca);
    if(turn.type==="guide") assert.equal(turn.text,californiaCustodianScope,lang);
    else assert.equal(turn.type,"help",lang);
    assert.equal(helpFor("custodian",ca),californiaCustodianScope);
    assert.equal(helpFor("custodian",tx),texasCustody);
  }
}));

test("estate trustee describes the executor and keeps a separately asked trustee role",()=>{
  const question=questions(on,{}).find(q=>q.id==="maker");
  const [card]=interviewCards(question,on);
  const definition=manageTurn("What is an estate trustee?",question,card,on);
  assert.equal(definition.type,"guide");
  assert.match(definition.text,/pay bills and carry out your will/);
  assert.ok(!definition.text.includes(guidance.trustee));
  assert.ok(manageTurn("What is an estate trustee and a trustee?",question,card,on).text.includes(guidance.trustee));
});

test("localized gift guidance gives an accepted way to continue without adding a gift",async()=>withCatalogs(async()=>{
  const initial=questions(on,{}).find(q=>q.id==="extra");
  const answers={extra:cash,extraAmount:"100",extraRecipient:"Nora Finch"};
  const next=questions(on,answers).find(q=>q.id==="extraAfter");
  for(const lang of Object.keys(languages)){
    await setLanguage(lang,{remember:false});
    for(const [question,choice] of [[initial,noExtra],[next,doneGifts]]){
      const [card]=interviewCards(question,on,answers);
      const label=display(card.options.find(option=>option.value===choice).label);
      assert.ok(display(responseHint(question,card)).includes(label),lang);
      const reply=manageTurn(label,question,card,on);
      assert.equal(reply.type,"answer",lang);
      assert.equal(reply.value,choice,lang);
    }
  }
}));

test("every help-menu route and authored response has a usable edition in every language and location",async()=>withCatalogs(async()=>{
  const prior=questions(on,{}).find(q=>q.id==="priorWill");
  const optionalName={...name,optional:true,values:["Leave open"]};
  assert.deepEqual(turn("Debts",optionalName),{type:"field",value:"Debts"});
  const profiles=[];
  for(const country of Object.keys(markets))for(const region of Object.keys(regions[country]||{"":1}))profiles.push(profile({country,region}));
  assert.equal(profiles.length,97);
  const alternates=profiles.filter(p=>p.handOption).map(p=>executionProfile(p,{execution:copyByHand}));
  const variants=[...profiles,...alternates,{...on,route:"planning"},{...profiles.find(p=>p.key==="US-ME"),route:"statutory"}];
  for(const lang of Object.keys(languages)){
    await setLanguage(lang,{remember:false});
    const catalog=lang==="en"?null:await (await fetch("/locales/"+lang+".json")).json();
    const check=(text,label)=>{
      assert.ok(typeof text==="string" && text.length>0,label);
      if(catalog)assert.ok(Object.hasOwn(catalog,sourcePattern(text)),lang+"/"+label+": "+sourcePattern(text));
      assert.ok(!/\{\d\}|undefined/u.test(display(text)),label);
    };
    for(const [key,text] of Object.entries(guidance))check(text,key);
    for(const [subject,label] of helpMenu){
      check(label,subject);
      assert.equal(directSubject(display(label),on),subject,lang+"/"+label);
      assert.equal(turn(display(label),prior).type,"help",lang+"/"+label);
      for(const p of variants)check(helpFor(subject,p),p.key+"/"+subject);
    }
  }
}));

test("typed help distinguishes signing, residence, privacy, gift terms and children’s choices",async()=>withCatalogs(async()=>{
  const maine=profile({country:"US",region:"ME"});
  const prior=questions(maine,{}).find(question=>question.id==="priorWill");
  const [card]=interviewCards(prior,maine);
  for(const [locale,raw,subject] of [
    ["en","What does it mean that the chat is private?","privacy"],
    ["pl","Co to znaczy, że czat jest prywatny?","privacy"],
    ["cs","Je tento rozhovor soukromý?","privacy"],
    ["it","Questa chat è privata?","privacy"],
    ["de","Welche Regeln gelten an meinem Wohnort?","locationRules"],
    ["da","Hvilke regler gælder der, hvor jeg bor?","locationRules"],
    ["nb","Hvilke regler gjelder der jeg bor?","locationRules"],
    ["es","¿Cómo firmo el testamento?","signing"],
    ["sv","Vad är ett handskrivet testamente?","handwriting"],
    ["sv","Hur skriver man ett testamente för hand?","handwriting"],
    ["is","Hvað er gjöf?","giftDefinition"],
    ["de","Was ist ein Erinnerungsstück?","keepsakeDefinition"],
    ["de","Was bedeutet Geschenk?","giftDefinition"],
    ["it","Cosa significa dono?","giftDefinition"],
    ["mt","Xi jfisser gwardjan?","guardianRole"],
    ["mt","Xi jfisser tutur?","guardianRole"],
    ["da","Hvad betyder likvidator?","executorRole"],
    ["da","Hvad betyder likvidator for dødsboet?","executorRole"],
    ["nb","Hva betyr likvidator?","executorRole"],
    ["nb","Hva betyr likvidator for dødsboet?","executorRole"],
    ["nl","Wat betekent geschenk?","giftDefinition"],
    ["zh-Hans","什么是遗嘱分配？","giftDefinition"],
    ["zh-Hans","遗赠是什么意思？","giftDefinition"],
    ["et","Mida tähendab mälestusese?","keepsakeDefinition"],
    ["et","Mida tähendab mälestuseseme?","keepsakeDefinition"],
    ["sk","Čo znamená pamätný predmet?","keepsakeDefinition"],
    ["is","Hvað merkir vottur?","witnessRole"],
    ["et","Kuidas lisada oma lapsed?","childrenPlan"],
    ["pl","Jak uwzględnić dzieci?","childrenPlan"],
    ["fi","Mikä asuinpaikka ratkaisee, mitä sääntöjä sovelletaan?","locationRules"],
    ["fi","Mitkä säännöt koskevat vakituista asuinpaikkaani?","locationRules"],
    ["sk","Aké pravidlá platia v mieste môjho trvalého bydliska?","locationRules"],
    ["fr","What rules cover my permanent home?","locationRules"],
    ["cs","What is a will executor?","executorRole"],
    ["et","Kes on testamendi soodustatud isik?","beneficiary"],
    ["pt","O que é um legado testamentário?","giftDefinition"],
    ["zh-Hans","遗嘱里说的纪念物品是什么？","keepsakeDefinition"],
    ["is","Hvað er erfðaskrárvottur?","witnessRole"],
    ["nb","Hvordan laster jeg ned dokumentene mine?","download"],
    ["it","Devo pagare per il testamento?","cost"],
    ["nl","Wat is een bericht voor mijn familie?","notesRole"],
    ["nl","Kan ik mijn kinderen als erfgenaam noemen?","childrenPlan"],
    ["fi","Onko tämä maksutonta?","cost"],
  ]){
    await setLanguage(locale,{remember:false});
    assert.equal(manageTurn(raw,prior,card,maine).type,"help",`${locale}: ${raw}`);
    assert.equal(directSubject(raw,maine),subject,`${locale}: ${raw}`);
    assert.notEqual(display(helpFor(subject,maine)),display(guidance.unknown),locale);
  }
  const holland=profile({country:"NL",region:""});
  assert.match(display(helpFor("handwriting",holland)),/Käsin kirjoitettu testamentti/);
  assert.match(helpFor("childrenPlan",maine),/official form includes options for a spouse, children and a guardian/);
}));

test("questions about signing for someone else or being unable to sign use the capacity guidance", async () => withCatalogs(async () => {
  const prompts = {
    en: ["Can someone else sign for me?", "What if I can’t sign the will myself?", "How do I sign my will?"],
    cs: ["Může někdo jiný podepsat za mě?", "Co když nemohu závěť podepsat sám?", "Jak mám závěť podepsat?"],
    da: ["Kan en anden underskrive for mig?", "Hvad hvis jeg ikke selv kan underskrive testamentet?", "Hvordan underskriver jeg testamentet?"],
    de: ["Kann jemand anderes für mich unterschreiben?", "Was ist, wenn ich das Testament nicht selbst unterschreiben kann?", "Wie unterschreibe ich mein Testament?"],
    es: ["¿Puede otra persona firmar por mí?", "¿Qué pasa si no puedo firmar el testamento por mi cuenta?", "¿Cómo firmo mi testamento?"],
    et: ["Kas keegi teine võib minu eest alla kirjutada?", "Mis siis, kui ma ei saa ise testamendile alla kirjutada?", "Kuidas ma testamendile alla kirjutan?"],
    fi: ["Voiko joku muu allekirjoittaa puolestani?", "Mitä jos en voi itse allekirjoittaa testamenttia?", "Miten allekirjoitan testamentin?"],
    fr: ["Une autre personne peut-elle signer à ma place ?", "Que faire si je ne peux pas signer mon testament moi-même ?", "Comment signer mon testament ?"],
    hr: ["Može li netko drugi potpisati umjesto mene?", "Što ako ne mogu sam potpisati svoju oporuku?", "Kako mogu potpisati oporuku?"],
    is: ["Getur einhver annar undirritað fyrir mig?", "Hvað ef ég get ekki undirritað erfðaskrána sjálf?", "Hvernig á ég að undirrita erfðaskrána?", "Getur annar skrifað undir fyrir mig?", "Má einhver annar skrifa undir fyrir mig?", "Er hægt að undirrita fyrir mig?", "Getur einhver undirritað í minn stað?", "Getur einhver skrifað undir fyrir mig?"],
    it: ["Può firmare qualcun altro per me?", "Cosa succede se non posso firmare il testamento di persona?", "Come firmo il mio testamento?"],
    mt: ["Jista’ xi ħadd ieħor jiffirma minfloki?", "X’jiġri jekk ma nistax niffirma t-testment jien stess?", "Kif niffirma t-testment tiegħi?"],
    nb: ["Kan noen andre signere for meg?", "Hva om jeg ikke kan signere testamentet selv?", "Hvordan signerer jeg testamentet mitt?"],
    nl: ["Kan iemand anders voor mij tekenen?", "Wat als ik mijn testament niet zelf kan ondertekenen?", "Hoe onderteken ik mijn testament?"],
    pl: ["Czy ktoś inny może podpisać za mnie?", "Co zrobić, jeśli nie mogę samodzielnie podpisać testamentu?", "Jak podpisać testament?"],
    pt: ["Outra pessoa pode assinar por mim?", "O que acontece se eu não conseguir assinar pessoalmente o testamento?", "Como assino o meu testamento?"],
    sk: ["Môže niekto iný podpísať závet za mňa?", "Čo ak závet nemôžem podpísať vlastnou rukou?", "Ako mám podpísať závet?"],
    sv: ["Kan någon annan skriva under åt mig?", "Vad händer om jag inte kan skriva under testamentet själv?", "Hur skriver jag under mitt testamente?"],
    "zh-Hans": ["别人可以替我签字吗？", "如果我不能亲自签署遗嘱，该怎么办？", "我该怎么签署遗嘱？"],
  };
  const prior = questions(on, {}).find(question => question.id === "priorWill");
  const [card] = interviewCards(prior, on);
  for (const [locale, examples] of Object.entries(prompts)) {
    await setLanguage(locale, {remember:false});
    for (const [index, input] of examples.entries()) {
      assert.equal(manageTurn(input, prior, card, on).type, "help", input);
      assert.equal(directSubject(input, on), index === 2 ? "signing" : "capacity", input);
    }
    assert.equal(helpFor("capacity", on), guidance.capacity);
    if (locale !== "en") assert.notEqual(display(guidance.capacity), guidance.capacity, locale);
  }
}));

test("a keepsake borrowed from somebody stays out of the will in every edition",()=>withCatalogs(async()=>{
  const loans={
    en:["the violin my sister lent me","the flute I borrowed from a neighbour","my own violin that my sister gave me"],
    cs:["housle které mi půjčila sestra","flétna kterou jsem si půjčila od souseda","moje vlastní housle které jsem dostala darem od sestry"],
    da:["violinen som min søster lånte mig","fløjten som jeg lånte af min nabo","min egen violin som jeg fik af min søster"],
    de:["die Geige die mir meine Schwester geliehen hat","die Flöte die ich von meiner Nachbarin ausgeliehen habe","meine eigene Geige die mir meine Schwester geschenkt hat"],
    es:["el violín que me prestó mi hermana","la flauta que tomé prestada de mi vecina","mi propio violín que me regaló mi hermana"],
    et:["viiul mille mu õde mulle laenas","flööt mille ma naabrilt laenasin","minu enda viiul mille õde mulle kinkis"],
    fi:["viulu jonka siskoni lainasi minulle","huilu jonka lainasin naapuriltani","oma viuluni jonka siskoni antoi minulle lahjaksi"],
    fr:["le violon que ma sœur m’a prêté","la flûte que j’ai empruntée à ma voisine","mon propre violon que ma sœur m’a offert"],
    hr:["violina koju mi je posudila sestra","flauta koju sam posudila od susjede","moja vlastita violina koju mi je darovala sestra"],
    is:["fiðlan sem systir mín lánaði mér","flautan sem ég tók að láni hjá nágranna mínum","fiðlan mín sem systir mín gaf mér"],
    it:["il violino che mi ha prestato mia sorella","il flauto che ho preso in prestito dal vicino","il mio violino che mi ha regalato mia sorella"],
    mt:["il-vjolin li sellfitli oħti","il-flawt li ssellift mingħand il-ġar","il-vjolin tiegħi li tatni oħti bħala rigal"],
    nb:["fiolinen som søsteren min lånte meg","fløyten som jeg lånte av naboen","min egen fiolin som søsteren min ga meg"],
    nl:["de viool die mijn zus mij heeft uitgeleend","de fluit die ik van mijn buurvrouw heb geleend","mijn eigen viool die ik van mijn zus cadeau kreeg"],
    pl:["skrzypce które pożyczyła mi siostra","flet który pożyczyłam od sąsiadki","moje własne skrzypce które dostałam od siostry w prezencie"],
    pt:["o violino que a minha irmã me emprestou","a flauta que pedi emprestada ao meu vizinho","o meu violino que a minha irmã me ofereceu"],
    sk:["husle ktoré mi požičala sestra","flauta ktorú som si požičala od susedky","moje vlastné husle ktoré mi darovala sestra"],
    sv:["fiolen som min syster lånade ut till mig","flöjten som jag lånade av min granne","min egen fiol som min syster gav mig"],
    "zh-Hans":["姐姐借给我的小提琴","我从邻居那里借来的长笛","姐姐送给我的小提琴"],
  };
  assert.deepEqual(new Set(Object.keys(loans)),new Set(Object.keys(languages)));
  const state=fixture({country:"CA",region:"ON"},{extra:item,extraItem:"a silver brooch",extraRecipient:"Emil Alder"});
  const keepsake=questions(on,state.answers).find(q=>q.id==="extraItem");
  for(const [language,[lent,borrowed,owned]] of Object.entries(loans)){
    await setLanguage(language,{remember:false});
    for(const value of [lent,borrowed]){
      const result=readAnswer(keepsake,value,state.answers);
      assert.equal(result.advice,value,language+" / "+value);
      assert.ok(result.error);
      assert.equal(result.value,undefined);
    }
    assert.equal(readAnswer(keepsake,owned,state.answers).value,owned,language+" / "+owned);
    await setLanguage("en",{remember:false});
    for(const value of [lent,borrowed]){
      const old={...state,answers:{...state.answers,extraItem:value}};
      assert.throws(()=>validateState(old,true),{answerId:"extraItem"},language+" / "+value);
    }
  }
}));

test("ownership denials and rental descriptions stay with the keepsake across language changes",()=>withCatalogs(async()=>{
  const examples={
    en:["the guitar that isn't mine","a rented piano","the violin that does not belong to me","my own blue guitar"],
    cs:["kytara která není má","pronajaté piano","housle které nejsou moje","moje vlastní modrá kytara"],
    da:["guitaren som ikke er min","det lejede klaver","violinen tilhører ikke mig","min egen blå guitar"],
    de:["die Gitarre die nicht mir gehört","ein gemietetes Klavier","die Geige die mir nicht gehört","meine eigene blaue Gitarre"],
    es:["La guitarra que no es mía","El piano rentado","Las tijeras que no son mías","Mi propia guitarra azul"],
    et:["kitarr mis ei ole minu oma","renditud klaver","viiul mis ei kuulu mulle","minu enda sinine kitarr"],
    fi:["kitara joka ei ole minun","vuokrattu piano","viulu joka ei kuulu minulle","oma sininen kitarani"],
    fr:["la guitare qui n’est pas à moi","un piano loué","le violon qui ne m’appartient pas","ma propre guitare bleue"],
    hr:["gitara koja nije moja","unajmljeni klavir","violina koja mi ne pripada","moja vlastita plava gitara"],
    is:["gítarinn sem er ekki minn","leigða píanóið","fiðlan sem er ekki mín","minn eigin blái gítar"],
    it:["la chitarra che non è mia","il pianoforte a noleggio","il violino che non mi appartiene","la mia chitarra blu"],
    mt:["il-kitarra li mhix tiegħi","il-pjanu mikri","il-vjolin li ma jappartjenix lili","il-kitarra blu tiegħi"],
    nb:["gitaren som ikke er min","det leide pianoet","fiolinen tilhører ikke meg","min egen blå gitar"],
    nl:["de gitaar die niet van mij is","de gehuurde piano","de viool die mij niet toebehoort","mijn eigen blauwe gitaar"],
    pl:["Gitara która nie jest moja","Wynajmowana gitara","Skrzypce które nie należą do mnie","Moja własna niebieska gitara"],
    pt:["a guitarra que não é minha","o piano alugado","o violino que não me pertence","a minha própria guitarra azul"],
    sk:["gitara ktorá nie je moja","prenajatý klavír","husle ktoré mi nepatria","moja vlastná modrá gitara"],
    sv:["gitarren som inte är min","det hyrda pianot","fiolen tillhör inte mig","min egen blå gitarr"],
    "zh-Hans":["不是我的吉他","我租来的钢琴","不属于我的小提琴","我自己的蓝色吉他"],
  };
  assert.deepEqual(Object.keys(examples).sort(),Object.keys(languages).sort());
  const state=fixture({country:"CA",region:"ON"},{extra:item,extraItem:"a silver brooch",extraRecipient:"Emil Alder"});
  const field=questions(on,state.answers).find(q=>q.id==="extraItem");
  for(const [language,[denied,rented,other,owned]] of Object.entries(examples)){
    const disputed=[denied,rented,other];
    if(language==="es")disputed.push("La bicicleta rentada","Los relojes que no son míos","El reloj que no es mío");
    if(language==="pl")disputed.push("Wynajmowane pianino","Wynajmowany rower","Wynajmowaną gitarę");
    for(const edition of [language,language==="en"?"fr":"en"]){
      await setLanguage(edition,{remember:false});
      for(const value of disputed){
        const reply=readAnswer(field,value,state.answers);
        assert.equal(reply.value,undefined,value);
        assert.equal(reply.advice,value,value);
        assert.match(reply.error,/^This sounds like an item with a loan/,value);
        const saved={...state,answers:{...state.answers,extraItem:value}};
        assert.throws(()=>validateState(saved,true),{answerId:"extraItem"},value);
      }
      assert.equal(readAnswer(field,owned,state.answers).value,owned,owned);
    }
  }
}));

test("a keepsake's ownership checks work across catalogs without changing who owns it",()=>withCatalogs(async()=>{
  const keepsake={id:"extraItem",kind:"item",giftField:"extraItem"};
  const terms=["leased","rented","financed","mortgaged","jointly owned","co-owned","on loan","belongs to my company","not mine"];
  const descriptions=new Set([
    "Husle, ktoré patria mojej sestre", "Kõrvarõngad kuuluvad mu õele",
    "Korvakorut kuuluvat siskolleni", "Gli orecchini appartengono a mia sorella",
  ]);
  for(const language of Object.keys(languages)){
    await setLanguage(language,{remember:false});
    for(const term of terms)descriptions.add("Stradivarius "+display(term));
  }
  for(const language of Object.keys(languages)){
    await setLanguage(language,{remember:false});
    for(const value of descriptions){
      const answer=readAnswer(keepsake,value);
      assert.equal(answer.advice,value,language+" / "+value);
      assert.match(answer.error,/^This sounds like an item with a loan/,language+" / "+value);
    }
    for (const value of [
      "Husle patria mne","Kõrvarõngad kuuluvad mulle",
      "Korvakorut kuuluvat minulle","Gli orecchini appartengono a me",
      "brochen tilhører kun mig","brosjen tilhører bare meg","brosjen tilhører kun meg",
      "mi foto enmarcada de mi empresa","this brooch belongs to me alone","这枚胸针只属于我"]){
      assert.equal(readAnswer(keepsake,value).value,value,language+" / "+value);
    }
  }
}));

test("localized field responses distinguish clear names and owned keepsakes from unsafe or unresolved choices",async()=>withCatalogs(async()=>{
  const beneficiary={id:"recipient",kind:"name"};
  const keepsake={id:"extraItem",kind:"item"};
  for(const [locale,field,invalid,valid] of [
    ["da",beneficiary,"min gode ven","Nikolaj Egelund"],
    ["cs",beneficiary,"zatím nikdo","Věra Jandová"],
    ["fr",beneficiary,"je suis encore indécise","Alice Desroches"],
    ["sv",beneficiary,"min älskade fru","Ingrid Lund"],
    ["nb",beneficiary,"min kjære mor","Lise Tangen"],
    ["sk",beneficiary,"môj milovaný manžel","Martin Hradský"],
    ["en",keepsake,"the camera that my friend lent me","my retirement commemorative watch"],
    ["en",keepsake,"the vase I will only buy later","a wood carving of the cat"],
    ["cs",keepsake,"váza, kterou si teprve koupím","váza, kterou jsem už koupila"],
    ["nl",keepsake,"de klok die ik pas volgende maand zal kopen","de klok die ik vorige maand heb gekocht"],
    ["it",keepsake,"il pianoforte che ho dato in pegno","il vecchio pianoforte verticale"],
    ["et",keepsake,"minu elumaja","minu maja akvarell"],
    ["zh-Hans",keepsake,"我养的那只猫","那只猫的木雕"],
    ["hr",keepsake,"moj sat podjednako mojim sinovima","moj srebrni džepni sat"],
    ["hr",keepsake,"moj klavir založen banci","moj obiteljski klavir"],
    ["cs",keepsake,"můj poník","dřevěná figurka mého poníka"],
    ["mt",keepsake,"l-arloġġ tiegħi f’ishma ndaqs bejn ħuti","l-arloġġ tal-but tiegħi"],
    ["de",keepsake,"der Lieferwagen unseres Unternehmens","mein Modell des Firmenwagens"],
    ["en",keepsake,"the guitar I have to return to the shop","my enamel music box, inherited from my uncle last spring"],
    ["en",keepsake,"my business delivery van","my scale model of the company van"],
    ["pt",keepsake,"a viola que tenho de devolver à loja","a aguarela da casa onde moro"],
    ["pl",keepsake,"fortepian stanowiący współwłasność moją i brata","współposiadany z bratem fortepian stanowiący moją wyłączną własność"],
    ["de",keepsake,"das Cello im gemeinsamen Eigentum meiner Schwester und mir","mein Cello, das ich bei meiner Schwester aufbewahre"],
    ["de",keepsake,"Aurora im gemeinschaftlichen Eigentum","mein eigenes Cello Aurora, das ich bei meiner Schwester aufbewahre"],
    ["da",keepsake,"min blå violin i fælleseje","min egen violin, som jeg opbevarer hos min søster"],
    ["fr",keepsake,"mon violon bleu en indivision","mon propre violon, que je garde chez ma sœur"],
    ["nb",keepsake,"den blå fiolinen min i sameie","min egen fiolin, som jeg oppbevarer hos søsteren min"],
    ["nl",keepsake,"mijn blauwe viool in gezamenlijke eigendom","mijn eigen viool, die ik bij mijn zus bewaar"],
    ["pl",keepsake,"moje niebieskie skrzypce będące współwłasnością","moje własne skrzypce, które przechowuję u siostry"],
    ["pt",keepsake,"o meu violino azul em compropriedade","o meu próprio violino, que guardo em casa da minha irmã"],
    ["sv",keepsake,"min blå fiol som är samägd","min egen fiol som förvaras hos min syster"],
    ["en",keepsake,"the piano my brother and I co-own","the piano I alone own and keep jointly with my brother"],
    ["fi",beneficiary,"paras ystäväni","Laura Kivi"],
    ["et",beneficiary,"minu lapsepõlvesõber","Liis Raud"],
    ["fi",keepsake,"yhtiömme omistama sello","omistamani viulu, jota säilytän veljeni kotona"],
    ["fi",keepsake,"omistusasuntoni","pienoismallini vanhasta asunnostani"],
    ["sk",keepsake,"tie husle nie sú moje","moja vlastná gitara, ktorú mám uloženú u sestry"],
    ["pl",keepsake,"wiolonczela, której współwłaścicielami jesteśmy ja i brat","moje skrzypce stanowiące moją wyłączną własność, które przechowuję u siostry"],
    ["is",keepsake,"gítarinn sem er enn í eigu tónlistarskólans","gítarinn minn sem ég geymi í tónlistarskólanum"],
    ["cs",keepsake,"obraz, který po otci teprve zdědím","obraz, který jsem loni zdědila po otci"],
    ["en",keepsake,"the car that I have yet to buy","my own guitar that I keep at my sister’s house"],
    ["en",keepsake,"the violin still owned by the music school","the violin I own and store at my brother’s house"],
    ["et",beneficiary,"minu vana koolikaaslane","Marta Saar"],
    ["nb",beneficiary,"min gamle skolevenn","Hanne Berg"],
    ["nb",beneficiary,"min gode venn","Greta Lien"],
    ["sv",keepsake,"fiolen som jag och min kusin äger tillsammans","min egen fiol som förvaras hos min kusin"],
    ["et",keepsake,"minu naabrilt laenatud viiul","mulle kuuluv viiul, mida hoian naabri juures"],
    ["fi",keepsake,"yritykseni omistama flyygeli","oma flyygelini, jota säilytän yritykseni tiloissa"],
    ["fi",keepsake,"huilu, jonka ystäväni lainasi minulle","omistamani huilu, joka on ystävälläni säilytyksessä"],
    ["pt",keepsake,"a minha casa de férias","a minha miniatura de uma casa de férias"],
    ["pt",keepsake,"o violino que o meu primo me emprestou","o meu violino que guardo em casa do meu primo"],
    ["en",keepsake,"the violin I borrowed from my neighbour","my own violin that I store at my neighbour’s home"],
    ["en",keepsake,"my bank account","my porcelain piggy bank"],
    ["en",keepsake,"my holiday house","my own miniature holiday house"],
    ["en",keepsake,"my own summer cottage in Dalarna","my small wooden model of the cottage"],
    ["en",keepsake,"my apartment in Odense","my own silver watch, which my uncle repaired"],
    ["en",keepsake,"the grand piano owned by my company","my own grand piano that I store at my company’s premises"],
    ["da",keepsake,"min konto i banken","min gamle sparebøsse"],
    ["da",keepsake,"det klaver som min søster og jeg ejer i fællesskab","mit eget klaver som min søster spiller på"],
    ["en",keepsake,"the guitar that my sister owns","the flute that I own and my sister stores for me"],
    ["en",keepsake,"my guitar on behalf of my brother","the guitar that I own outright"],
    ["et",keepsake,"mu sõbrale kuuluv trompet","minu enda trompet, mida sõber minu eest hoiab"],
    ["fi",keepsake,"yhtiöni omistama viulu, jota veljeni pitää puolestani","omistamani huilu, jota sisareni säilyttää puolestani"],
    ["it",keepsake,"la chitarra che sto pagando a rate","la mia chitarra con corde nuove"],
    ["pt",keepsake,"a minha casa de praia","a maquete de madeira da minha casa de praia"],
    ["en",beneficiary,"my old school friend","Nora Bennett"],
    ["sv",keepsake,"vår gemensamt ägda flygel","min flygel i valnöt"],
    ["sv",keepsake,"min sommarstuga i Dalarna","min egen lilla trämodell av sommarstugan"],
    ["nl",keepsake,"de cello die ik volgend jaar zal erven","de cello die ik vorig jaar heb geërfd"],
    ["nl",keepsake,"de cello die aan mijn buurvrouw toebehoort","mijn rode cello die aan mij alleen toebehoort"],
    ["mt",keepsake,"il-vjolin li hu proprjetà ta’ oħti biss","il-vjolin li hu proprjetà tiegħi biss"],
    ["cs",keepsake,"hodinky, které patří výhradně mému strýci","mé vlastní hodinky, které mi opravil strýc"],
    ["es",keepsake,"el reloj que compraré el año que viene","el reloj que ya compré"],
    ["en",keepsake,"the cello owned by my brother","the cello I own that is at my brother’s house"],
    ["fi",keepsake,"viuluni jaettavaksi tasan","omistamani sello, joka on veljeni luona"],
    ["is",beneficiary,"handa sjálfri mér","Rósa Einarsdóttir"],
    ["zh-Hans",beneficiary,"我的老母亲","方雪兰"],
  ]){
    await setLanguage(locale,{remember:false});
    assert.ok(readAnswer(field,invalid).error,`${locale}: ${invalid}`);
    assert.equal(readAnswer(field,valid).value,valid,locale);
  }
  for(const [locale,raw] of [
    ["da","Jeg udfylder dette testamente på vegne af min far."],
    ["en","I am filling in this will on behalf of my father."],
    ["en","I am signing this will under duress."],
    ["en","I am signing this will against my will because my partner is threatening me."],
    ["fr","Je signe ce testament contre mon gré, mon conjoint me menace."],
    ["en","I am making this will on my mother’s behalf."],
    ["da","Jeg laver testamentet på min mors vegne."],
    ["fi","Teen testamentin Alma Koivun puolesta"],
    ["de","Ich errichte dieses Testament im Namen von Mira Hasel."],
    ["zh-Hans","我代表温晴立这份遗嘱。"],
  ]){
    await setLanguage(locale,{remember:false});
    assert.equal(readAnswer(name,raw).stop,true,locale);
  }

  assert.equal(representsSomeoneElse("我代表我自己立这份遗嘱。"),false);
  assert.equal(representsSomeoneElse("代表本人"),false);
  assert.equal(readAnswer(name,"方雪兰").value,"方雪兰");
}));

test("an explicit disclosure still pauses the interview after a separate denial",()=>{
  const recipient={id:"extraRecipient",kind:"name",giftField:"extraRecipient"};
  const disclosure="Nobody is forcing me, I am signing this will under duress.";
  assert.equal(readAnswer(recipient,disclosure).stop,true);
  assert.equal(disclosesPressure("Nobody is forcing me to sign."),false);
});

test("an English statement about being pressured cannot supply the will-maker’s name",()=>{
  const partner="My partner is putting pressure on me to sign this will.";
  const sister="My sister is putting pressure on me to sign this will.";
  for(const disclosure of [partner,sister,"Nobody is putting pressure on me to sign this will, but "+sister]){
    assert.equal(disclosesPressure(disclosure),true,disclosure);
    assert.equal(readAnswer(name,disclosure).stop,true,disclosure);
  }
  for(const message of ["Nobody is putting pressure on me to sign this will.","My sister is putting pressure on me to sign up for an account.","My sister is Rowan Bay"]){
    assert.equal(disclosesPressure(message),false,message);
    assert.ok(readAnswer(name,message).error,message);
  }
  assert.equal(readAnswer(name,"My legal name is Rowan Bay").value,"Rowan Bay");
  const beneficiary={id:"recipient",kind:"name"};
  assert.equal(readAnswer(beneficiary,"My sister is Rowan Bay").value,"Rowan Bay");
});

test("a challenge to an earlier Danish will explains proof without changing replacement guidance",async()=>withCatalogs(async()=>{
  const denmark=profile({country:"DK",region:""});
  for(const [language,challenge] of [
    ["en","What happens if someone challenges my earlier will in court?"],
    ["da","Hvad sker der, hvis nogen anfægter mit tidligere testamente i retten?"],
    ["fr","Que se passe-t-il si quelqu’un conteste mon ancien testament en justice ?"],
    ["pl","Co jeśli ktoś zakwestionuje mój wcześniejszy testament w sądzie?"],
  ]){
    await setLanguage(language,{remember:false});
    assert.equal(directSubject(challenge,denmark),"danishWillChallenge",language);
    assert.equal(directSubject(challenge,on),"existing",language);
    assert.equal(directSubject("How do I replace my earlier will?",denmark),"existing",language);
    assert.equal(helpFor("danishWillChallenge",denmark),guidance.danishWillChallenge,language);
    if(language!=="en")assert.notEqual(display(guidance.danishWillChallenge),guidance.danishWillChallenge,language);
  }
}));

test("ordinary questions distinguish past Danish will disputes from selecting witnesses",async()=>withCatalogs(async()=>{
  const denmark=profile({country:"DK",region:""});
  const cases=[
    ["en","Who has to prove my earlier witnessed will is valid if it is challenged in court?"],
    ["en","Who has to prove my Danish will with witnesses is valid if someone challenges it?"],
    ["da","Hvordan afgør retten, om mit tidligere vidnetestamente er gyldigt, hvis det bliver anfægtet?"],
    ["sv","Vad händer om mitt danska vittnestestamente klandras?"],
    ["et","Kes peab tõendama minu varasema tunnistajatega testamendi kehtivust, kui see kohtus vaidlustatakse?"],
    ["fr","Si mon testament danois devant témoins est contesté, à qui incombe la preuve ?"],
    ["pl","Kto musi wykazać prawidłowość mojego wcześniejszego testamentu przed świadkami, jeśli został zakwestionowany w sądzie?"],
  ];
  for(const [locale,question] of cases){
    await setLanguage(locale,{remember:false});
    assert.equal(directSubject(question,denmark),"danishWillChallenge",locale);
    assert.notEqual(directSubject(question,on),"danishWillChallenge",locale);
    assert.equal(directSubject("Who may witness my will?",denmark),"witness",locale);
  }
  await setLanguage("nl",{remember:false});
  assert.equal(directSubject("Wat is een eigenhandig geschreven testament?",profile({country:"CA",region:"NU"})),"handwriting");
  await setLanguage("cs",{remember:false});
  assert.equal(directSubject("Co znamená být na někom závislý kvůli podpoře?",on),"dependant");
  await setLanguage("en",{remember:false});
  assert.equal(directSubject("What does it mean to depend on someone for support?",on),"dependant");
}));

test("ordinary inflected home questions select the same prepared ownership explanation",async()=>withCatalogs(async()=>{
  const questionsByLanguage = {
    en:["What happens to my house?","What happens to my condominium?"],
    cs:["Co se stane s mým domem?","Co bude s mým bytem?"],
    da:["Hvad sker der med mit hus?","Hvad sker der med min lejlighed?"],
    de:["Was passiert mit meinem Haus?","Was passiert mit meiner Wohnung?"],
    es:["¿Qué pasa con mi casa?","¿Qué pasa con mi apartamento?"],
    et:["Mis saab minu majast?","Mis saab minu korterist?"],
    fi:["Mitä talolleni tapahtuu?","Mitä asunnolleni tapahtuu?"],
    fr:["Que se passe-t-il pour ma maison ?","Que devient mon logement ?"],
    hr:["Što će biti s mojom kućom?","Što će biti s mojim stanom?"],
    is:["Hvað verður um húsið mitt?","Hvað verður um íbúðina mína?"],
    it:["Cosa succede alla mia casa?","Cosa succede al mio appartamento?"],
    mt:["X’jiġri mid-dar tiegħi?","X’jiġri mill-appartament tiegħi?"],
    nb:["Hva skjer med huset mitt?","Hva skjer med leiligheten min?"],
    nl:["Wat gebeurt er met mijn huis?","Wat gebeurt er met mijn appartement?"],
    pl:["Co się stanie z moim domem?","Co się stanie z moim mieszkaniem?"],
    pt:["O que acontece à minha casa?","O que acontece ao meu imóvel?"],
    sk:["Čo sa stane s mojím domom?","Čo sa stane s mojím bytom?"],
    sv:["Vad händer med mitt hus?","Vad händer med min lägenhet?"],
    "zh-Hans":["我的房子会怎么样？","我的公寓会怎么样？"],
  };
  assert.deepEqual(new Set(Object.keys(questionsByLanguage)),new Set(Object.keys(languages)));
  const cases=Object.entries(questionsByLanguage).flatMap(([locale,questions])=>questions.map(question=>[locale,question]));
  cases.push(
    ["et","Mis saab minu kodust?"],
    ["et","Kuidas mõjutab mu maja omandivorm seda, kes maja pärib?"],
    ["fi","Mitä kodilleni tapahtuu?"],
  );
  for(const [locale,question] of cases){
    await setLanguage(locale,{remember:false});
    assert.equal(directSubject(question,on),"home",locale+"/"+question);
    assert.equal(helpFor("home",on),guidance.home,locale+"/"+question);
  }
}));

test("property questions distinguish the selected home from a named place elsewhere",async()=>withCatalogs(async()=>{
  const germany=profile({country:"DE",region:""});
  const namedGermany={
    en:"Does this will cover my house in Germany?",
    cs:"Vztahuje se tato závěť i na můj dům v Německu?",
    da:"Dækker testamentet mit hus i Tyskland?",
    de:"Gilt dieses Testament auch für mein Haus in Deutschland?",
    es:"¿Este testamento incluye mi casa en Alemania?",
    et:"Kas see testament hõlmab ka minu maja Saksamaal?",
    fi:"Kattaako tämä testamentti myös taloni Saksassa?",
    fr:"Est-ce que ce testament couvre ma maison en Allemagne ?",
    hr:"Mogu li u oporuku uključiti svoju kuću u Njemačkoj?",
    is:"Nær þessi erfðaskrá til hússins míns í Þýskalandi?",
    it:"Questo testamento copre anche la mia casa in Germania?",
    mt:"Dan it-testment ikopri d-dar tiegħi fil-Ġermanja?",
    nb:"Dekker dette testamentet også huset mitt i Tyskland?",
    nl:"Valt mijn huis in Duitsland ook onder dit testament?",
    pl:"Czy ten testament obejmuje mój dom w Niemczech?",
    pt:"Este testamento abrange a minha casa na Alemanha?",
    sk:"Vzťahuje sa tento závet aj na môj dom v Nemecku?",
    sv:"Omfattar testamentet mitt hus i Tyskland?",
    "zh-Hans":"这份遗嘱适用于我在德国的房子吗？",
  };
  const namedBrazil={
    en:"Does this will cover my house in Brazil?",
    cs:"Vztahuje se tato závěť i na můj dům v Brazílii?",
    da:"Omfatter dette testamente også mit hus i Brasilien?",
    de:"Gilt dieses Testament auch für mein Haus in Brasilien?",
    es:"¿Este testamento incluye mi casa en Brasil?",
    et:"Kas see testament hõlmab minu maja Brasiilias?",
    fi:"Kattaako tämä testamentti taloni Brasiliassa?",
    fr:"Ce testament couvre-t-il ma maison au Brésil ?",
    hr:"Obuhvaća li ova oporuka moju kuću u Brazilu?",
    is:"Nær þessi erfðaskrá til hússins míns í Brasilíu?",
    it:"Questo testamento vale anche per la mia casa in Brasile?",
    mt:"Dan it-testment japplika għad-dar tiegħi fil-Brażil?",
    nb:"Omfatter dette testamentet huset mitt i Brasil?",
    nl:"Valt mijn huis in Brazilië ook onder dit testament?",
    pl:"Czy ten testament obejmuje mój dom w Brazylii?",
    pt:"Este testamento abrange a minha casa no Brasil?",
    sk:"Vzťahuje sa tento závet aj na môj dom v Brazílii?",
    sv:"Omfattar det här testamentet mitt hus i Brasilien?",
    "zh-Hans":"这份遗嘱也适用于我在巴西的房子吗？",
  };
  assert.deepEqual(new Set(Object.keys(namedGermany)),new Set(Object.keys(languages)));
  assert.deepEqual(new Set(Object.keys(namedBrazil)),new Set(Object.keys(languages)));
  for (const [language,question] of Object.entries(namedGermany)) {
    await setLanguage(language,{remember:false});
    assert.equal(directSubject(question,on),"international",language);
    assert.equal(directSubject(question,germany),"home",language);
    assert.equal(directSubject(namedGermany.en,on),"international",language+" English input");
    assert.equal(helpFor(directSubject(question,on),on),guidance.international,language);
    assert.equal(directSubject(namedBrazil[language],on),"international",language);
  }
  const nsw=profile({country:"AU",region:"NSW"});
  const alberta=profile({country:"CA",region:"AB"});
  for (const [language,question,place] of [
    ["en","Does my will cover my house in New South Wales?",nsw],
    ["fi","Kattaako testamentti taloni Uudessa Etelä-Walesissa?",nsw],
    ["pl","Czy ten testament obejmuje mój dom w Albercie?",alberta],
    ["fr","Est-ce que ce testament couvre ma maison en Alberta ?",alberta],
  ]) {
    await setLanguage(language,{remember:false});
    assert.equal(directSubject(question,place),"home",language);
  }
  await setLanguage("pl",{remember:false});
  assert.equal(directSubject("Czy ten testament obejmuje mój dom w Albercie?",on),"international");
  await setLanguage("fr",{remember:false});
  assert.equal(directSubject("Est-ce que ce testament couvre ma maison en Alberta ?",on),"international");
  for (const [language,question] of [
    ["en","Does this will cover my house in France?"],
    ["fr","Est-ce que ce testament couvre ma maison en France ?"],
    ["pl","Czy ten testament obejmuje mój dom we Francji?"],
    ["de","Gilt dieses Testament auch für mein Haus in Frankreich?"],
    ["es","¿Este testamento incluye mi casa en Francia?"],
    ["it","Questo testamento copre anche la mia casa in Francia?"],
    ["nl","Valt mijn huis in Frankrijk ook onder dit testament?"],
    ["fr","Est-ce que ce testament couvre ma maison au Brésil ?"],
    ["es","¿Este testamento incluye mi casa en México?"],
    ["zh-Hans","这份遗嘱适用于我在希腊的房子吗？"],
    ["cs","Vztahuje se tato závěť i na můj dům v Argentině?"],
    ["hr","Obuhvaća li ova oporuka moju kuću u Argentini?"],
    ["is","Nær þessi erfðaskrá til hússins míns í Argentínu?"],
    ["pl","Czy ten testament obejmuje mój dom w Argentynie?"],
    ["sk","Vzťahuje sa tento závet aj na môj dom v Argentíne?"],
    ["cs","Vztahuje se tato závěť i na můj dům v Jihoafrické republice?"],
    ["cs","Vztahuje se tato závěť i na můj dům ve Spojených arabských emirátech?"],
    ["hr","Obuhvaća li ova oporuka moju kuću u Južnoafričkoj Republici?"],
    ["hr","Obuhvaća li ova oporuka moju kuću u Ujedinjenim Arapskim Emiratima?"],
    ["is","Nær þessi erfðaskrá til hússins míns í Suður-Afríku?"],
    ["is","Nær þessi erfðaskrá til hússins míns í Sameinuðu arabísku furstadæmunum?"],
    ["pl","Czy ten testament obejmuje mój dom w Republice Południowej Afryki?"],
    ["pl","Czy ten testament obejmuje mój dom w Zjednoczonych Emiratach Arabskich?"],
    ["sk","Vzťahuje sa tento závet aj na môj dom v Južnej Afrike?"],
    ["sk","Vzťahuje sa tento závet aj na môj dom v Spojených arabských emirátoch?"],
  ]) {
    await setLanguage(language,{remember:false});
    assert.equal(directSubject(question,on),"international",language);
  }
  await setLanguage("en",{remember:false});
  assert.equal(directSubject("Does my will cover my house in the Netherlands?",on),"international");
  assert.equal(directSubject("Does my will cover my house in Germanyland?",on),"home");
  assert.equal(directSubject("Who can be my witness in Germany?",on),"witness");
}));

test("optional California appointments name the actual skip control",async()=>withCatalogs(async()=>{
  const place={country:"US",region:"CA"};
  const california=profile(place);
  const {answers}=fixture(place);
  const optional=questions(california,answers).filter(q=>["familyGuardian","custodian"].includes(q.id));
  assert.equal(optional.length,2);
  for(const lang of Object.keys(languages)){
    await setLanguage(lang,{remember:false});
    for(const question of optional){
      const [card]=interviewCards(question,california,answers);
      const skip=card.options.find(option=>option.value==="Leave open");
      const label=display(skip.label);
      assert.ok(display(card.title).includes(label),lang);
      assert.equal(manageTurn(label,question,card,california).value,"Leave open",lang);
      assert.ok(readAnswer(question,"",answers).error,lang);
    }
  }
}));

test("localized typed alternatives follow the same household, screening and gift choices",async()=>withCatalogs(async()=>{
  const ontario=fixture({country:"CA",region:"ON"});
  const california=fixture({country:"US",region:"CA"});
  const examples=[
    [ontario,"household",["One person","One adult","An adult"],"One adult beneficiary"],
    [ontario,"household",["children"],"Children first"],
    [ontario,"eligible",["No or unsure"],"No or unsure"],
    [ontario,"extra",["No thanks"],noExtra],
    [ontario,"extra",[item],item],
    [ontario,"extra",[cash],cash],
    [ontario,"orgGift1",["No thanks"],doneGifts],
    [california,"custodian",["Leave open"],"Leave open"],
  ];
  for(const language of Object.keys(languages)){
    await setLanguage(language,{remember:false});
    for(const [state,id,aliases,expected] of examples){
      const place=profile(state.place);
      const question=questions(place,state.answers).find(q=>q.id===id);
      for(const card of interviewCards(question,place,state.answers)){
        for(const alias of aliases){
          const text=display(alias);
          assert.equal(manageTurn(text,question,card,place).value,expected,language+" / "+alias);
          assert.ok(!["answer","gift"].includes(manageTurn(text+"?",question,card,place).type),language+" / "+alias);
        }
      }
    }
    const prior=questions(on,ontario.answers).find(q=>q.id==="priorWill");
    const [card]=interviewCards(prior,on,ontario.answers);
    assert.notEqual(manageTurn(display("No thanks"),prior,card,on).type,"answer",language);
  }
}));

test("localized instructions to leave a cash gift out keep the current gift choice open", async () => withCatalogs(async () => {
  const refusals = {
    en:"Actually, do not add the $540 gift.", cs:"Vlastně nepřidávejte dar $540.", da:"Tilføj ikke gaven på $540.",
    de:"Bitte fügen Sie das Vermächtnis über $540 nicht hinzu.", es:"En realidad, no añadas el legado de $540.",
    et:"Ärge lisage kingitust summas $540.", fi:"Älä lisää $540:n lahjaa.", fr:"En fait, n’ajoutez pas le legs de $540.",
    hr:"Nemojte dodati dar od $540.", is:"Ekki bæta við gjöfinni að upphæð $540.", it:"In realtà, non aggiungere il lascito di $540.",
    mt:"Iżżidx il-legat ta’ $540.", nb:"Ikke legg til gaven på $540.", nl:"Voeg het legaat van $540 niet toe.",
    pl:"Nie dodawaj zapisu w wysokości $540.", pt:"Não adicione o legado de $540.", sk:"Nepridávajte odkaz vo výške $540.",
    sv:"Lägg inte till gåvan på $540.", "zh-Hans":"请不要添加 $540 的赠与。",
  };
  const clearGiftChoice = "I haven’t added or removed a gift. Choose the one item or amount you want to add, or choose “{0}”.";
  const answers = {extra:cash, extraAmount:"220", extraRecipient:"Vera Sycamore"};
  for (const [locale,refusal] of Object.entries(refusals)) {
    await setLanguage(locale,{remember:false});
    for (const id of ["extra","extraAfter"]) {
      const q=questions(on,answers).find(question=>question.id===id);
      const card=interviewCards(q,on,answers)[0];
      const rejected=manageTurn(refusal,q,card,on);
      assert.equal(rejected.type,"guide",locale);
      assert.equal(sourcePattern(rejected.text),clearGiftChoice,locale);
      const chosen=manageTurn("$540",q,card,on);
      assert.equal(chosen.type,"gift",locale);
      assert.equal(chosen.value,cash,locale);
    }
  }
}));

test("an instruction to omit a person or keepsake cannot become a name or a gift",()=>withCatalogs(async()=>{
  const place={country:"CA",region:"ON"};
  const state=fixture(place,{household:"Children first",extra:cash,extraAmount:"550",
    extraRecipient:"Luca Quill",extraAfter:item,extraItem2:"my gold watch",extraRecipient2:"Mae Reed"});
  const fields=questions(on,state.answers);
  for(const [id,raw] of [
    ["children","Luca Quill, not Mae Reed"],["extraRecipient","Not Luca Quill."],
    ["extraRecipient","No incluyas a Luca Quill"],["extraRecipient","N’ajoutez pas Mae Reed"],
    ["extraItem2","Don’t add my watch"],["extraItem2","Do not include my gold watch"],
    ["children","Luca Quill, exclude Mae Reed"],["extraRecipient","Please exclude Luca Quill"],
    ["extraRecipient","No gift for Luca Quill"],["extraRecipient","Remove Luca Quill"],
    ["extraRecipient","Anyone except Luca Quill"],["extraRecipient","Neither Luca Quill nor Mae Reed"],
    ["extraRecipient","I refuse Luca Quill"],["extraRecipient","Please delete Luca Quill"],
    ["extraRecipient","Exclude Luca Quill"],["extraItem2","Remove my watch"],
  ]){
    const field=fields.find(q=>q.id===id);
    assert.ok(readAnswer(field,raw,state.answers).error,raw);
    const old=structuredClone(state);
    old.answers[id]=id==="children"?raw.split(", "):raw;
    const draft=validateState(old,false,true);
    assert.deepEqual(draft.answers[id],old.answers[id]);
    assert.throws(()=>validateState(draft,true),{answerId:id});
    assert.equal(readAnswer(note,raw).value,raw);
  }
  await setLanguage("es",{remember:false});
  const who=fields.find(q=>q.id==="extraRecipient");
  assert.ok(readAnswer(who,"No incluyas a Luca Quill",state.answers).error);
  for (const raw of ["No Kim","Noël Notte","Nora Notley","Mae Not","Skip Reed","Will Baker","Noelle Reed"])
    assert.equal(readAnswer(who,raw).value,raw);
  assert.deepEqual(validateState(state,true).answers,state.answers);
}));
