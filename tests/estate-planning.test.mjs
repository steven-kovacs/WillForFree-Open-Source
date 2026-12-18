import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fixture } from "./fixtures.mjs";
import { markets, regions, profile, copyByHand } from "../public/markets.js";
import { questions, readAnswer, recordedCard, validateState, withdrawAnswer } from "../public/will.js";
import { interviewCards, mattersForReview, YES, STOP } from "../public/interview-copy.js";
import { resolveTyped } from "../public/conversation.js";
import { skipEffect } from "../public/planning.js";
import { sections, signing } from "../public/document.js";
import { languages, setLanguage, display, hasCopy } from "../public/locale.js";
import {
  ctChoices, ctAssetRule, ctProof, ctFuneral, proofSource, funeralSource, benefitSource, witnessDetails,
  noDetails, benefitsQuestion, supportQuestion, propertyExamples, propertyAdvice, benefitsAdvice, managementAdvice,
  usProbate, trustAdvice, usTrustAdvice, resourceFor, adviceFor, norwayWitness,
} from "../public/estate-planning.js";

const places = Object.keys(markets).flatMap(country =>
  Object.keys(regions[country] || {"":1}).map(region=>({country,region})));
const us = region=>({country:"US",region});
const ct = profile(us("CT"));
const ids = ctChoices.map(q=>q.id);
const administration = (p,a)=>sections(p,a).find(([title])=>title==="Administration")[1];

test("each way of starting a will checks other locations, benefits and managing a gift independently", () => {
  const states = places.flatMap(place=>[fixture(place), ...profile(place).handOption ? [fixture(place,{execution:copyByHand})] : []]);
  states.push(fixture(us("ME"),{},"statutory"));
  assert.equal(places.length,97);
  assert.equal(states.length,109);
  for (const state of states) {
    const p = profile(state.place);
    if (state.purpose) p.route=state.purpose;
    const list = questions(p,state.answers);
    const cards = list.flatMap(q=>interviewCards(q,p,state.answers).map(card=>({q,card}))).filter(row=>row.card.topic);
    assert.deepEqual(cards.map(({card})=>card.topic),["property","benefits","management"],p.key);
    assert.deepEqual(cards[0].card.lines,[propertyExamples]);
    assert.deepEqual(cards[1].card.lines,[noDetails]);
    assert.deepEqual(cards.slice(1).map(({card})=>card.title),[benefitsQuestion,supportQuestion]);
    assert.equal(cards[0].q.id,["fixed","statutory"].includes(p.route) ? "blankAssets" : "estateScope");
    for(const {q,card} of cards) {
      assert.equal(resolveTyped(card,q,"No").value,YES,p.key);
      assert.equal(state.answers[q.id],YES,p.key);
      assert.equal(readAnswer(q,YES,state.answers).value,YES,p.key);
      for(const text of ["Yes","I'm not sure"]) {
        assert.equal(resolveTyped(card,q,text).value,STOP,p.key);
        assert.ok(readAnswer(q,STOP,state.answers).stop,p.key);
      }
      const row = mattersForReview(p,state.answers,{[q.id]:[0,"Yes"]},list).find(([title])=>title.includes(card.title));
      for(const text of adviceFor(p,card.topic))assert.ok(row[0].includes(text),p.key+" "+card.topic);
      if(p.country!=="US")assert.doesNotMatch(row[0],/revocable living trust|supplemental needs trust|second probate proceeding/i,p.key);
    }
    assert.equal(benefitSource(p),resourceFor(p,"benefits")[1]);
    assert.equal(new URL(benefitSource(p)).protocol,"https:");
    assert.equal(new URL(funeralSource(p)).protocol,"https:");
    assert.equal(Boolean(resourceFor(p,"property")),p.country==="US");
    assert.deepEqual(list.filter(q=>ids.includes(q.id)).map(q=>q.id),p.key==="US-CT" ? ids : []);
  }
});

test("returning drafts retain answers without inheriting new permissions or suitability checks", () => {
  for (const place of places) {
    const state = fixture(place);
    for(const id of ["benefitCheck","giftSupport","blankAssets",...ids])delete state.answers[id];
    const resumed = validateState(state,false,true);
    assert.deepEqual(resumed.answers,state.answers,profile(place).key);
    assert.throws(()=>validateState(resumed,true),/complete the remaining questions/);
  }
  const state = fixture(us("CT"),Object.fromEntries(ids.map(id=>[id,"Yes"])));
  withdrawAnswer(ct,state,"ctDigital");
  assert.equal(state.answers.ctSale,"Yes");
  assert.ok(!administration(ct,state.answers).includes(ctChoices[3].clause));
  assert.throws(()=>validateState(state,true),/complete the remaining questions/);
  const other = fixture(us("NY"));
  other.answers.ctBond="Yes";
  assert.throws(()=>validateState(other,true));
});

test("each Connecticut opt-in varies separately, with and without a second nominee", () => {
  assert.deepEqual(ids,["ctBond","ctSale","ctKind","ctDigital"]);
  for(let mask=0;mask<16;mask++)for(const alternate of ["Taylor Fern","Leave open"]) {
    const choices = Object.fromEntries(ids.map((id,i)=>[id,(mask & (1<<i)) ? "Yes" : "No"]));
    const {answers} = validateState(fixture(us("CT"),{...choices,alternate}),true);
    const text=administration(ct,answers);
    assert.equal(text.includes("Taylor Fern"),alternate!=="Leave open");
    assert.match(text,/sell personal property/);
    assert.ok(text.includes(ctAssetRule));
    assert.doesNotMatch(text,/sell estate assets|mortgage|pledge|borrow|incorporate by reference/i);
    for(const {id,clause} of ctChoices)assert.equal(text.split(clause).length,choices[id]==="Yes"?2:1,id);
  }
  const current=fixture(us("CT"));
  for(const q of questions(ct,current.answers).filter(q=>ids.includes(q.id))) {
    assert.equal(current.answers[q.id],"No");
    assert.deepEqual(readAnswer(q,"I’m unsure",current.answers),{stop:true,reason:skipEffect});
  }
});

test("signing, proof and funeral instructions use the applicable local procedure", () => {
  assert.ok(signing(ct).includes(ctProof));
  assert.match(proofSource(ct),/45a-285$/);
  assert.doesNotMatch(proofSource(ct),/PC-210/);
  assert.match(funeralSource(ct),/45a-318$/);
  assert.equal(witnessDetails(ct),"Contact address (optional)");
  assert.equal(proofSource({...profile({country:"CA",region:"AB"}),route:"handwriting"}),undefined);
  for(const place of places) {
    const p=profile(place);
    if(p.route!=="paper")continue;
    assert.equal(signing(p).includes(ctProof),p.key==="US-CT");
    assert.equal(signing(p).includes(norwayWitness),p.country==="NO");
    assert.equal(witnessDetails(p).includes("date of birth"),p.country==="NO");
    assert.equal(witnessDetails(p).includes("occupation"),["CA","AU","SE","FI","DK","IE","NZ"].includes(p.country));
  }
});

test("all editions keep displayed consent, typed answers, clauses and saved planning prompts consistent", async t => {
  const previous=globalThis.fetch;
  t.after(async()=>{ globalThis.fetch=previous; await setLanguage("en",{remember:false}); });
  globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../public"+url,import.meta.url),"utf8"))});
  const sources=[ctProof,ctFuneral,ctAssetRule,benefitsQuestion,supportQuestion,propertyExamples,noDetails,propertyAdvice,
    usProbate,trustAdvice,usTrustAdvice,benefitsAdvice,managementAdvice,norwayWitness,
    ...ctChoices.flatMap(({prompt,detail,clause})=>[prompt,detail,clause])];
  const answers=fixture(us("CT"),Object.fromEntries(ids.map(id=>[id,"Yes"]))).answers;
  for(const lang of Object.keys(languages)) {
    await setLanguage(lang,{remember:false});
    if(lang!=="en")for(const source of sources) {
      assert.ok(hasCopy(source),lang+" "+source);
      assert.notEqual(display(source),source,lang+" "+source);
    }
    const clause=display(administration(ct,answers));
    assert.ok(clause.includes(answers.alternate));
    assert.ok(clause.includes(answers.executor));
    assert.ok(!/\{\d+\}|\uE100|\uE101/u.test(clause));
    for(const {clause:grant} of ctChoices)assert.ok(clause.includes(display(grant)),lang+" "+grant);
    const all=questions(ct,answers);
    for(const q of all.filter(q=>q.independentCheck || q.id==="estateScope")) {
      const card=interviewCards(q,ct,answers)[0];
      for(const option of card.options)assert.deepEqual(resolveTyped(card,q,display(option.label)),option,lang+" "+q.id);
      if(!card.topic)continue;
      const saved=recordedCard(card.title,"Yes",[...card.lines,...adviceFor(ct,card.topic)]);
      const row=mattersForReview(ct,answers,{[q.id]:[0,"Yes"]},all,[],[],{[q.id]:[saved]})[0];
      for(const source of adviceFor(ct,card.topic))assert.ok(row.join(" ").includes(display(source)),lang+" "+q.id);
    }
  }
});
