import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { eligibleAdultName, executorResidence, executorResidenceGuide, connecticutService } from "../public/executor-residence.js";
import { display, languages, setLanguage } from "../public/locale.js";
import { markets, profile, regions } from "../public/markets.js";
import { questions, validateState } from "../public/will.js";
import { interviewCards } from "../public/interview-copy.js";
import { directSubject, helpFor } from "../public/interview-help.js";
import { executorAgeInstruction } from "../public/procedures.js";
import { fixture } from "./fixtures.mjs";

const places = Object.keys(markets).flatMap(country =>
  Object.keys(regions[country] || {"":1}).map(region => ({country,region})));
const us = region => profile({country:"US",region});

test("primary and optional backup share location and age guidance without storing nominee details", () => {
  let authored = 0, official = 0;
  for(const place of places) {
    const p = profile(place);
    const state = fixture(place);
    const qs = questions(p, state.answers);
    const nominees = qs.filter(q => ["executor","alternate"].includes(q.id));
    if(p.civil || p.route === "fixed") {
      assert.equal(nominees.length,0,p.key);
      if(p.civil)assert.equal(executorResidence(p),"",p.key);
      continue;
    }
    assert.deepEqual(nominees.map(q=>q.id),["executor","alternate"],p.key);
    assert.ok(nominees[1].optional,p.key);
    if(p.route === "official") official++;
    else {
      authored++;
      assert.equal(nominees[0].prompt,eligibleAdultName,p.key);
    }
    const rule = executorResidence(p);
    assert.ok(rule,p.key);
    for(const q of nominees) {
      const card = interviewCards(q,p,state.answers)[0];
      assert.ok(card.lines.includes(rule),p.key);
      assert.doesNotMatch(card.lines.join(" "),/eligible adult who lives in/,p.key);
      if(executorAgeInstruction(p))assert.ok(card.lines.includes(executorAgeInstruction(p)),p.key);
    }
    assert.ok(helpFor("executorFit",p).includes(rule),p.key);
    assert.doesNotThrow(()=>validateState(fixture(place,{alternate:"Leave open"}),true),p.key);
  }
  assert.deepEqual({authored,official},{authored:70,official:2});
});

test("a nomination can require a later filing, a joint appointment or financial security", () => {
  assert.match(executorResidence(us("CT")),/outside Connecticut/);
  assert.match(connecticutService.instruction,/before their appointment takes effect/);
  assert.match(connecticutService.instruction,/probate judge and successors/);
  assert.match(connecticutService.form,/ctprobate\.gov\/Forms\/PC-482\.pdf$/);
  assert.match(connecticutService.law,/#sec_52-60$/);
  assert.match(executorResidence(us("IL")),/must live in the United States/);
  assert.match(executorResidenceGuide(us("IA")),/Iowa resident.*alone for good cause/);
  assert.match(executorResidenceGuide(us("NY")),/neither a U.S. citizen nor domiciled.*cannot serve alone/);
  assert.match(executorResidenceGuide(us("KY")),/family relationships/);
  assert.match(executorResidenceGuide(us("TX")),/legal papers/);
  for(const region of ["AB","MB","NS","NT","NU","ON"])
    assert.match(executorResidenceGuide(profile({country:"CA",region})),/financial security/);
  for(const region of ["IL","MD","OH"])assert.equal(executorResidenceGuide(us(region)),"");
  for(const region of ["IA","CT","NY"])assert.equal(executorResidenceGuide({...us(region),route:"planning"}),"");
});

test("requests about where the executor lives stay distinct from property, taxes and fees", () => {
  const p=us("CT");
  for(const s of ["Does my executor have to live in Connecticut?", "Can my executor live out of state?",
    "Can my executor live in New York?", "Can I choose a nonresident as my executor?"])
    assert.equal(directSubject(s,p),"executorFit",s);
  assert.equal(directSubject("Can my executor handle property I own abroad?",p),"international");
  assert.equal(directSubject("Can my executor claim mileage?",p),"expenses");
  assert.equal(directSubject("Does a nonresident executor pay taxes?",p),"tax");
});

const abroad = {
  "en": "Can my executor live abroad?",
  "fr": "Mon exécuteur testamentaire peut-il vivre à l’étranger ?",
  "es": "¿Puede mi albacea vivir en el extranjero?",
  "de": "Kann mein Testamentsvollstrecker im Ausland wohnen?",
  "it": "Il mio esecutore testamentario può vivere all’estero?",
  "nl": "Mag mijn executeur in het buitenland wonen?",
  "da": "Må min bobestyrer bo i udlandet?",
  "sv": "Kan min testamentsexekutor bo utomlands?",
  "nb": "Kan testamentsfullbyrderen bo i utlandet?",
  "fi": "Voiko testamentin toimeenpanija asua ulkomailla?",
  "is": "Má skiptastjórinn búa erlendis?",
  "pt": "O meu testamenteiro pode viver no estrangeiro?",
  "et": "Kas testamenditäitja võib elada välismaal?",
  "cs": "Může vykonavatel závěti žít v zahraničí?",
  "pl": "Czy wykonawca testamentu może mieszkać za granicą?",
  "hr": "Može li izvršitelj oporuke živjeti u inozemstvu?",
  "sk": "Môže vykonávateľ závetu žiť v zahraničí?",
  "mt": "Jista’ l-eżekutur tat-testment jgħix barra l-pajjiż?",
  "zh-Hans": "我的遗嘱执行人可以住在国外吗？"
};

test("each edition handles executor residence questions and translates the actual place-specific advice", async t => {
  const previous = globalThis.fetch;
  t.after(async()=>{ globalThis.fetch=previous; await setLanguage("en",{remember:false}); });
  globalThis.fetch = async url => ({ok:true,json:async()=>JSON.parse(await readFile(new URL("../public"+url,import.meta.url),"utf8"))});
  const sources=new Set([eligibleAdultName,connecticutService.instruction,...places.map(place=>executorResidence(profile(place))).filter(Boolean)]);
  for(const language of Object.keys(languages)) {
    await setLanguage(language,{remember:false});
    assert.equal(directSubject(abroad[language],us("CT")),"executorFit",language);
    for(const source of sources)if(language !== "en")assert.notEqual(display(source),source,language+" "+source);
    for(const place of places) {
      const p=profile(place),rule=executorResidence(p);
      if(rule)assert.ok(display(helpFor("executorFit",p)).includes(display(rule)),language+" "+p.key);
    }
  }
});
