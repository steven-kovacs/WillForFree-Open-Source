import assert from "node:assert/strict";
import test from "node:test";
import {confirmedAnswers} from "../public/kit.js";
import {readFile} from "node:fs/promises";
import {runInNewContext} from "node:vm";
import {captureWording, clearWording, currentLanguage, detectLanguage, display, displayWithKitFileNames, duringKit, kitArchiveName, kitFileName, kitFileNamesFor, languages, parseWholeAmount, restoreWording, sentence, setLanguage, sourceChoice, sourcePattern, startupLanguageRecovery, wording} from "../public/locale.js";
import {after, sections, signing} from "../public/document.js";
import {businessItemAdvice,wishesProfile,adviceForPatterns,cash,combinedGiftHint,doneGifts,finishForm,finishNotes,giftEntryLimit,item,moreGiftsTitle,personal} from "../public/extras.js";
import {interviewCards,mattersForReview,reviewLabel} from "../public/interview-copy.js";
import {markets, profile, regions} from "../public/markets.js";
import {downloadAgreement, downloadLiability, downloadNotice, readDownloadTermsLink} from "../public/download-notice.js";
import {britishPosthumousBirth} from "../public/suitability.js";
import {canadianGiftClause, partnerResidue} from "../public/survival.js";
import {jointWillRules, texasInformalMarriage} from "../public/procedures.js";
import {retainedCheckRows} from "../public/planning.js";
import {planningEntries, preserveAsNotes, questions, readAnswer, recordedCard, recheckEarlierRecipients, usesEarlierChoicesNotice, validateState} from "../public/will.js";
import {hasSensitive} from "../public/flow.js";
import {currentHelp, manageTurn} from "../public/conversation.js";
import {representsSomeoneElse} from "../public/local-wording.js";
import {fixture, withEarlierWording} from "./fixtures.mjs";

const catalogs=new Map();
for(const code of Object.keys(languages).filter(code=>code!=="en")){
  const data=await readFile(new URL("../public/locales/"+code+".json",import.meta.url),"utf8");
  catalogs.set(code,JSON.parse(data));
}
const tokens=text=>(text.match(/\{\d+[+\-/]?\}/g) || []).sort();
const filenames=text=>(text.match(/(?:\d{2}-[A-Za-z-]+|Sponsor-offer)\.pdf/g) || []).sort();
test("the early homepage uses the selected language while the main scripts load", async () => {
  const script = await readFile(new URL("../public/home-entry.js", import.meta.url), "utf8");
  const messages = ["Loading the will chat…", "Read the guide while you wait"];
  const unavailable = "This language could not be loaded. Please try again.";
  const check = (preferences, saved, expected) => {
    const classes = new Set(), listeners = new Map(), message = {}, guide = {}, retry = {};
    const elements = {p:message, a:guide, button:retry};
    const panel = {querySelector: selector => elements[selector]};
    let timeout;
    let reloads = 0;
    runInNewContext(script, {
      location: {hostname: "localhost", reload: () => { reloads++; }},
      localStorage: {getItem: key => key === "wff-language" ? saved : null},
      navigator: {languages: preferences},
      setTimeout: callback => { timeout = callback; },
      clearTimeout: () => {},
      document: {
        documentElement: {classList: {
          add: name => classes.add(name),
          remove: name => classes.delete(name),
          contains: name => classes.has(name),
          replace: (previous, next) => { if (classes.delete(previous)) classes.add(next); },
          toggle: (name, enabled) => enabled ? classes.add(name) : classes.delete(name),
        }},
        querySelector: () => panel,
        addEventListener: (name, callback) => listeners.set(name, callback),
      },
    });
    const expectCopy = language => {
      assert.equal(panel.lang, language);
      assert.deepEqual([message.textContent, guide.textContent], messages.map(key => catalogs.get(language)?.[key] || key));
    };
    timeout();
    assert.ok(classes.has("home-loading"));
    assert.equal(classes.has("home-language-pending"), expected !== "en");
    expectCopy(expected);
    assert.ok(retry.hidden);
    if (expected !== "en") {
      const [failure, label] = startupLanguageRecovery[expected];
      listeners.get("wff:language-unavailable")({detail:{language:expected, message:failure, retry:label}});
      assert.equal(message.textContent, catalogs.get(expected)[unavailable]);
      assert.equal(retry.textContent, catalogs.get(expected)["Try again"]);
      assert.ok(guide.hidden && !retry.hidden);
      retry.onclick();
      assert.equal(reloads, 1);
    }
    listeners.get("wff:language")({detail: "fr"});
    assert.ok(!classes.has("home-language-pending"));
    expectCopy("fr");
    assert.ok(!guide.hidden && retry.hidden);
  };
  for (const code of Object.keys(languages)) {
    assert.deepEqual(startupLanguageRecovery[code], [unavailable, "Try again"].map(key => catalogs.get(code)?.[key] || key));
    check([code], null, detectLanguage([code]));
    check([code === "en" ? "fr" : "en"], code, code);
  }
  for (const preferences of [["no-NO"], ["zh-TW", "pt-BR"], ["zh-CN"], ["sr-Cyrl", "en-US"]]) {
    check(preferences, null, detectLanguage(preferences));
  }
});
test("guide pages wait in the selected language and retain their authored title for translation", async () => {
  const script = await readFile(new URL("../public/language-entry.js", import.meta.url), "utf8");
  const check = (language, {preferences=["en"],saved=null,kind,hash="",search="",failure=false}={}) => {
    const classes=new Set(), timers=new Map(), listeners=new Map();
    const nodes=[];
    let panel, reloads=0, removed=false;
    const doc={
      title:"Will guide",
      currentScript:{dataset:{languageLink:kind}},
      documentElement:{classList:{add:name=>classes.add(name),remove:name=>classes.delete(name)}},
      body:{prepend:node=>{panel=node;}},
      addEventListener:(name,callback)=>listeners.set(name,callback),
      createElement:tag=>{
        const node={tag,dataset:{},setAttribute:(key,value)=>{node[key]=value;},
          addEventListener:(name,callback)=>{node[name]=callback;},append:(...children)=>{node.children=children;},
          remove:()=>{removed=true;}};
        nodes.push(node);
        return node;
      },
    };
    runInNewContext(script, {document:doc,localStorage:{getItem:()=>saved},navigator:{languages:preferences},
      location:{hash,search,reload:()=>{reloads++;}},URLSearchParams,
      setTimeout:(callback,delay)=>{timers.set(delay,callback);return delay;},clearTimeout:id=>timers.delete(id)});
    assert.ok(classes.has("preparing-artwork"));
    timers.get(650)();
    assert.ok(!classes.has("preparing-artwork"));
    if (language==="en") {
      assert.equal(classes.size,0);
      assert.equal(timers.size,0);
      assert.equal(doc.title,"Will guide");
      return;
    }
    assert.ok(classes.has("preparing-language"));
    const loading=catalogs.get(language)["Loading…"];
    assert.ok(loading);
    assert.equal(doc.title,loading+" | WillForFree");
    timers.get(400)();
    assert.equal(panel.lang,language);
    assert.deepEqual(nodes.map(node=>node.tag),["main","p","button"]);
    const [notice,retry]=panel.children;
    assert.equal(notice.role,"status");
    assert.equal(notice.textContent,loading);
    assert.equal(retry.textContent,catalogs.get(language)["Try again"]);
    assert.ok(retry.hidden);
    timers.get(8000)();
    assert.ok(!retry.hidden);
    retry.click();
    assert.equal(reloads,1);
    if(failure)doc.title="Localized failure";
    listeners.get(failure?"wff:language-unavailable":"wff:language")();
    assert.ok(removed && !classes.has("preparing-language"));
    assert.equal(timers.size,0);
    assert.equal(doc.title,failure?"Localized failure":"Will guide");
  };
  for (const language of Object.keys(languages)) {
    check(language,{preferences:[language]});
    check(language,{saved:language,preferences:[language==="en"?"fr":"en"]});
  }
  check("es",{kind:"terms",hash:"#responsibility/US-TX/es",saved:"en"});
  check("fr",{kind:"legacy",search:"?lang=fr"});
  check("it",{kind:"legacy",search:"?lang=fr",saved:"it",failure:true});
  check("nb",{preferences:["zh-TW","no-NO"]});
});
test("download terms use the kit's jurisdiction and language and preserve regional exceptions", () => {
  const general = downloadAgreement(profile({country: "CA", region: "ON"}));
  const protectedText = downloadAgreement(profile({country: "CA", region: "QC"}));
  assert.notEqual(general, protectedText);
  const standardLiability = downloadLiability(profile({country: "CA", region: "ON"}));
  assert.match(standardLiability, /Where the law permits/);
  assert.equal(downloadLiability(null), "");
  for (const country of Object.keys(markets)) {
    for (const region of Object.keys(regions[country] || {"": ""})) {
      const place = {country, region}, kit = profile(place);
      for (const language of Object.keys(languages)) {
        assert.deepEqual(readDownloadTermsLink("#responsibility/" + kit.key + "/" + language), {place, language});
      }
      assert.equal(downloadAgreement(kit), ["CA-QC", "US-NC"].includes(kit.key) ? protectedText : general);
      const liability = downloadLiability(kit);
      if (kit.key === "CA-QC") assert.match(liability, /^For Québec kits, .*acts.*representatives as required by law\.$/);
      else if (kit.key === "US-NC") assert.match(liability, /^For North Carolina kits, .*warranty or liability.*remedy/);
      else assert.equal(liability, standardLiability);
      for (const [code, catalog] of catalogs) {
        assert.ok(catalog[downloadAgreement(kit)] && catalog[downloadNotice(kit)] && catalog[liability], code + " " + kit.key);
        assert.notEqual(catalog[general], catalog[protectedText], code);
      }
    }
  }
  for (const hash of ["#responsibility", "#responsibility/CA-QQ/fr", "#responsibility/US/en", "#responsibility/NL/fr/extra", "#responsibility/SK/xx"]) {
    assert.equal(readDownloadTermsLink(hash), null);
  }
});
test("only approved languages are selected, in browser preference order",()=>{
  assert.equal(Object.keys(languages).length,19);
  for(const [tags,expected] of [[["fr-CA"],"fr"],[["es-US"],"es"],[["no-NO"],"nb"],[["zh-SG"],"zh-Hans"],[["zh-Hant","de-CH"],"de"],[["invalid_","ja"],"en"]])
    assert.equal(detectLanguage(tags),expected);
});
test("will and planning ZIP filenames stay distinct in the document edition",async t=>{
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  const place={country:"GB",region:"ENG"};
  assert.equal(kitArchiveName(place,false),"WillForFree-GB-ENG-kit.zip");
  assert.equal(kitArchiveName(place,true),"WillForFree-GB-ENG-notes.zip");
  for (const [code,catalog] of catalogs) {
    await duringKit(() => {
      const will=kitArchiveName(place,false);
      const notes=kitArchiveName(place,true);
      assert.notEqual(will,notes,code);
      const expected=(text)=>`WillForFree-GB-ENG-${text.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu,"-")}-${code}.zip`;
      assert.equal(will,expected(catalog["Will kit"]));
      assert.equal(notes,expected(catalog["Planning notes"]));
    },code);
    assert.equal(currentLanguage(),"en",code);
  }
});
test("partial answer downloads use the localized title and keep the brand and PDF extension",async t=>{
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  const filename="WillForFree-my-answers.pdf";
  try {
    for(const [code,catalog] of catalogs){
      await setLanguage(code,{remember:false});
      const title=catalog["Your answers so far"].normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu,"-").replace(/^-+|-+$/g,"");
      assert.equal(display(filename),"WillForFree-"+title+".pdf",code);
    }
  }finally{
    await setLanguage("en",{remember:false});
  }
  assert.equal(display(filename),filename);
});
test("saved kits use their document filenames inside messages in every interface edition",async t=>{
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  const editions=Object.keys(languages);
  const notes="04-Personal-wishes.pdf", business="05-Business-next-steps.pdf";
  const noteMessage="Find your family notes in 04-Personal-wishes.pdf.";
  const businessMessage="Read {0} before signing. It also covers the practical steps for keeping the business running.";
  const names=new Map();
  try {
    for (const documentLanguage of editions) {
      const resolve=await kitFileNamesFor(documentLanguage);
      const issued=await duringKit(()=>[kitFileName(notes),kitFileName(business)],documentLanguage);
      assert.deepEqual([resolve(notes),resolve(business)],issued,documentLanguage);
      names.set(documentLanguage,{resolve,issued});
    }
    for (const interfaceLanguage of editions) {
      await setLanguage(interfaceLanguage,{remember:false});
      const words=catalogs.get(interfaceLanguage) || {};
      for (const [documentLanguage,{resolve,issued}] of names) {
        const where=interfaceLanguage+" / "+documentLanguage;
        assert.equal(displayWithKitFileNames(noteMessage,resolve),(words[noteMessage]||noteMessage).replace(notes,issued[0]),where);
        const source=sentence(businessMessage,wording(business));
        assert.equal(displayWithKitFileNames(source,resolve),(words[businessMessage]||businessMessage).replace("{0}",issued[1]),where);
        assert.equal(currentLanguage(),interfaceLanguage,where);
      }
    }
  } finally {
    clearWording();
    await setLanguage("en",{remember:false});
  }
});
test("all static catalogs preserve named slots, links and source coverage",()=>{
  const english=Object.keys(catalogs.get("fr")).sort();
  for(const [code,catalog] of catalogs){
    assert.deepEqual(Object.keys(catalog).sort(),english,code);
    for(const [source,target] of Object.entries(catalog)){
      assert.ok(target.trim(),code+" "+source);
      assert.doesNotMatch(target,/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFFFD]/u,code+" "+source);
      assert.deepEqual(tokens(target),tokens(source),code+" "+source);
      assert.deepEqual(filenames(target),filenames(source),code+" "+source);
      for(const label of ["No or unsure","I’m not sure","I’m unsure"]){
        if(source.includes(label))assert.ok(target.includes(catalog[label]),code+" "+source);
      }
      if(source.includes("“Skip this”"))assert.ok(target.includes(catalog["Skip this"]),code+" "+source);
      const stack=[];
      for(const [,index,type] of target.matchAll(/\{(\d+)([+\-/])\}/g)){
        if(type==="+")stack.push(index);
        if(type==="-")assert.equal(stack.pop(),index,code+" "+source);
      }
      assert.equal(stack.length,0);
    }
  }
});
test("an invalid locale response keeps the current language and allows a fresh retry", async () => {
  const locale = await import("../public/locale.js?catalog-response");
  const originalFetch = globalThis.fetch;
  const french = catalogs.get("fr");
  const german = catalogs.get("de");
  const incompleteGerman = { ...german };
  delete incompleteGerman["Turn On"];
  const requests = [];
  let payload = french;
  globalThis.fetch = async (url, options) => {
    requests.push([url, options.cache]);
    return { ok: true, json: async () => payload };
  };
  try {
    await locale.setLanguage("fr", { remember: false });
    for (const invalid of [
      { error: "Unavailable" },
      [],
      null,
      incompleteGerman,
      french,
      { ...german, Language: undefined },
      { ...german, "Try again": "" },
      { ...german, "Loading…": 1 },
    ]) {
      payload = invalid;
      await assert.rejects(locale.setLanguage("de", { remember: false }), {
        message: "This language could not be loaded. Please try again.",
      });
      assert.equal(locale.currentLanguage(), "fr");
      assert.equal(locale.display("Language"), french.Language);
    }
    payload = german;
    await locale.setLanguage("de", { remember: false });
    assert.equal(locale.currentLanguage(), "de");
    assert.equal(locale.display("Language"), german.Language);
    assert.deepEqual(requests, [
      ["/locales/fr.json", "no-cache"],
      ...Array.from({ length: 9 }, () => ["/locales/de.json", "no-cache"]),
    ]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
test("England and Wales explain the family shares in the context of the chosen partner priority", async () => {
  const childrenOnly = "Is this how you want your children to inherit?";
  const afterPartner = "If your partner does not take the residue, is this how you want your children and their descendants to inherit it?";
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async url => ({ok: true, json: async () => catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code, {remember: false});
      if (code !== "en") assert.notEqual(display(afterPartner), afterPartner, code);
      for (const region of ["ENG", "WLS"]) {
        const place = {country: "GB", region};
        const p = profile(place);
        for (const household of ["Children first", "Partner, then children"]) {
          const {answers} = fixture(place, {household});
          const question = questions(p, answers).find(q => q.id === "familyTermsGB");
          const [card] = interviewCards(question, p, answers);
          const partnerFirst = household === "Partner, then children";
          assert.equal(card.title, partnerFirst ? afterPartner : childrenOnly, code + " " + region);
          assert.equal(display(question.prompt).startsWith(display(partnerResidue)), partnerFirst, code + " " + region);
          const birthCondition = display(britishPosthumousBirth);
          if (code !== "en") assert.notEqual(birthCondition, britishPosthumousBirth, code);
          assert.ok(card.lines.some(line => display(line).includes(birthCondition)), code + " " + region);
          assert.ok(display(question.prompt).includes(birthCondition), code + " " + region);
        }
      }
    }
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = savedFetch;
    clearWording();
  }
});
test("a listed share or security cannot be recorded as a physical keepsake", async () => {
  const singularShares = {
    en: "one stock in Alder Quartz", cs: "jedna akcie společnosti Javor", da: "én aktie i Fjordlys",
    de: "eine Aktie von Fichtenlicht", es: "una acción de Pino Claro", et: "üks Orujärve aktsia",
    fi: "yksi Sammalkallion osake", fr: "une action de Verger Bleu", hr: "jedna dionica društva Bijeli Javor",
    is: "eitt hlutabréf í Bláum Mosa", it: "un’azione di Bosco Chiaro", mt: "sehem wieħed f’Siġra Blu",
    nb: "én aksje i Fjordglass", nl: "één aandeel in Blauwe Els", pl: "jedna akcja spółki Biały Klon",
    pt: "uma ação da Luz do Pinhal", sk: "jedna akcia spoločnosti Modrá Lipa", sv: "en aktie i Ljusa Björken",
    "zh-Hans": "青桐公司的一股股票",
  };
  const question = {id: "extraItem", kind: "item", giftField: "extraItem"};
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async url => ({ok: true, json: async () => catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code, {remember: false});
      for (const input of [singularShares[code], display("stocks"), display("securities")]) {
        const answer = readAnswer(question, input, {});
        assert.equal(answer.advice, input, code + " " + input);
        assert.equal(Object.hasOwn(answer, "value"), false, code + " " + input);
      }
      assert.equal(readAnswer(question, "carved wooden chessboard", {}).value, "carved wooden chessboard", code);
    }
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = savedFetch;
    clearWording();
  }
});
test("company vehicles stay out of keepsakes while personally owned depictions are accepted", async () => {
  const examples = {
    en: ["my company's vehicle", "my framed drawing of the company vehicle"],
    cs: ["dodávka mojí firmy"],
    da: ["mit erhvervskøretøj", "min indrammede tegning af erhvervskøretøjet", "min firmabil", "erhvervskøretøjet"],
    de: ["mein Firmenlieferwagen"],
    fi: ["yritykseni ajoneuvo", "kehystetty piirrokseni yrityksen ajoneuvosta"],
    is: ["fyrirtækjaökutækið mitt", "innrömmuð teikning af fyrirtækjaökutækinu", "fyrirtækjabíllinn minn"],
    it: ["il furgone aziendale"],
    nb: ["bedriftens kjøretøy", "min innrammede tegning av bedriftens kjøretøy", "firmabilen min", "næringskjøretøyet mitt"],
    pl: ["samochód dostawczy mojej firmy"],
    pt: ["o veículo da empresa", "o meu desenho emoldurado do veículo da empresa"],
    sk: ["dodávka mojej firmy"],
    sv: ["företagets skåpbil"],
  };
  const question = {id: "extraItem", kind: "item", giftField: "extraItem"};
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async url => ({ok: true, json: async () => catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const [code, [example, drawing, ...aliases]] of Object.entries(examples)) {
      await setLanguage(code, {remember: false});
      for (const input of [example, display("business vehicle"), ...aliases]) {
        const answer = readAnswer(question, input, {});
        assert.equal(answer.advice, input, code + " " + input);
        assert.equal(Object.hasOwn(answer, "value"), false, code + " " + input);
      }
      if (drawing) assert.equal(readAnswer(question, drawing, {}).value, drawing, code);
    }
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = savedFetch;
  }
});
test("School completion stays in planning unless it describes how a keepsake was acquired", async () => {
  const question = {id: "extraItem", kind: "item", giftField: "extraItem"};
  const savedFetch = globalThis.fetch;
  globalThis.fetch = async url => ({ok: true, json: async () => catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    await setLanguage("pl", {remember: false});
    for (const phrase of ["po maturze", "po zdaniu matury", "po ukończeniu szkoły", "po skończeniu szkoły",
        "po ukończeniu studiów", "kiedy ukończą studia", display("after graduation"), display("when they graduate")]) {
      const input = "moja cynowa broszka " + phrase;
      const result = readAnswer(question, input, {});
      assert.equal(result.advice, input);
      assert.equal(Object.hasOwn(result, "value"), false);
    }
    for (const input of ["moja cynowa broszka", "moja cynowa broszka, którą otrzymałam po maturze",
        "mój zegarek, który kupiłem po ukończeniu studiów"]) {
      assert.equal(readAnswer(question, input, {}).value, input);
    }
    for (const [locale, item, phrases, acquired] of [
      ["cs", "má cínová brož", ["po ukončení střední školy", "po dokončení střední školy"], "má cínová brož, kterou jsem dostala po ukončení střední školy"],
      ["mt", "il-brazzuletta tal-landa tiegħi", ["wara t-tmiem tal-iskola sekondarja", "wara t-tlestija tal-iskola sekondarja"], "il-brazzuletta tal-landa tiegħi, li rċevejt wara t-tmiem tal-iskola sekondarja"],
      ["sk", "moja cínová brošňa", ["po skončení strednej školy", "po ukončení strednej školy"], "moja cínová brošňa, ktorú som dostala po skončení strednej školy"],
      ["sv", "min tennbrosch", ["efter gymnasiet"], "min tennbrosch, som jag fick efter gymnasiet"],
      ["da", "min tinbroche", ["efter studentereksamen", "efter gymnasiet"], "min tinbroche, som jeg fik efter studentereksamen"],
      ["de", "meine Zinnbrosche", ["nach dem Abitur", "nach dem Schulabschluss"], "meine Zinnbrosche, die ich nach dem Abitur bekommen habe"],
      ["es", "mi broche de peltre", ["al terminar el bachillerato", "después de terminar el bachillerato", "tras el bachillerato"], "mi broche de peltre, que recibí al terminar el bachillerato"],
      ["et", "minu tinapross", ["pärast gümnaasiumi lõpetamist"], "minu tinapross, mille sain pärast gümnaasiumi lõpetamist"],
      ["fi", "tinainen rintakoruni", ["lukion päätyttyä", "lukion päättymisen jälkeen"], "tinainen rintakoruni, jonka sain lukion päätyttyä"],
      ["fr", "ma broche en étain", ["après le bac", "après le baccalauréat", "après la fin du secondaire"], "ma broche en étain, que j’ai reçue après le bac"],
      ["hr", "moj kositreni broš", ["nakon državne mature", "nakon završetka srednje škole"], "moj kositreni broš, koji sam dobio nakon državne mature"],
      ["is", "tinbrjóstnælan mín", ["eftir stúdentspróf"], "tinbrjóstnælan mín, sem ég fékk eftir stúdentspróf"],
      ["it", "la mia spilla di peltro", ["dopo la maturità"], "la mia spilla di peltro, che ho ricevuto dopo la maturità"],
      ["nb", "tinnbrosjen min", ["etter videregående"], "tinnbrosjen min, som jeg fikk etter videregående"],
      ["nl", "mijn tinnen broche", ["na het eindexamen"], "mijn tinnen broche, die ik na het eindexamen kreeg"],
      ["pt", "o meu broche de estanho", ["depois de concluir o ensino secundário", "depois de concluir o ensino médio"], "o meu broche de estanho, que recebi depois de concluir o ensino secundário"],
    ]) {
      await setLanguage(locale, {remember: false});
      for (const phrase of phrases) {
        const input = item + " " + phrase;
        const result = readAnswer(question, input, {});
        assert.equal(result.advice, input, locale);
        assert.equal(Object.hasOwn(result, "value"), false, locale);
      }
      assert.equal(readAnswer(question, item, {}).value, item, locale);
      assert.equal(readAnswer(question, acquired, {}).value, acquired, locale);
    }
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = savedFetch;
  }
});
test("a reconsidered gift menu keeps its question mark in live and restored notes", async () => {
  const previous = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true, json:async () => catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code, {remember:false});
      for (const numbered of [false, true]) {
        const label = numbered ? sentence("Gift {0} · {1}", 1, wording(moreGiftsTitle)) : moreGiftsTitle;
        const original = sentence(adviceForPatterns.earlierChoices, wording(label));
        const stored = captureWording(original);
        assert.equal(stored[0], "Reconsider the previously recorded choices at {0}.");
        const text = display(original);
        assert.ok(text.includes(display(label)), code);
        assert.doesNotMatch(text, /[?？][.。]/u, code);
        if (code === "en") assert.equal(text, "Reconsider the previously recorded choices at " + label);
        if (code === "et") assert.ok(text.includes("„" + display(label) + "“"));
        if (code === "zh-Hans") assert.ok(text.endsWith("记录的选择。"));
        clearWording();
        assert.equal(display(restoreWording(stored)), text, code);
      }
    }
    // Changing a displayed menu label must not rewrite other saved sentences.
    assert.equal(sentence("Personal wording: {0}.", "Anything else?"), "Personal wording: Anything else?.");
  } finally {
    clearWording();
    await setLanguage("en", {remember:false});
    globalThis.fetch = previous;
  }
});
test("finishing the gift menu and asking for different terms are distinguishable choices in every language",async()=>{
  const savedFetch=globalThis.fetch;
  globalThis.fetch=async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try{
    for(const code of Object.keys(languages)){
      await setLanguage(code,{remember:false});
      for(const place of [{country:"CA",region:"ON"},{country:"CA",region:"QC"},{country:"US",region:"CA"}]){
        const p=profile(place), {answers}=fixture(place);
        const q=questions(p,answers).find(question=>question.id==="extra");
        const card=interviewCards(q,p,answers)[0];
        const finish=card.options.find(o=>o.value==="Nothing else");
        const advice=card.options.find(o=>o.value==="Something for local advice");
        const label=o=>display(o.label);
        assert.notEqual(label(finish),label(advice),code+" "+p.key);
        assert.equal(manageTurn(label(finish),q,card,p).value,"Nothing else",code+" finish");
        assert.equal(manageTurn(label(advice),q,card,p).value,"Something for local advice",code+" advice");
      }
    }
    const place = {country: "CA", region: "ON"};
    const p = profile(place);
    const {answers} = fixture(place);
    const gift = questions(p, answers).find(q => q.id === "extra");
    for (const [language, phrases] of [
      ["pl", ["zapis pieniężny", "darowizna pieniężna"]],
      ["zh-Hans", ["在遗嘱中留一笔钱", "现金赠与"]],
    ]) {
      await setLanguage(language, {remember: false});
      const [card] = interviewCards(gift, p, answers);
      for (const phrase of phrases) assert.equal(manageTurn(phrase, gift, card, p).value, cash, phrase);
    }
  }finally{await setLanguage("en",{remember:false});globalThis.fetch=savedFetch;clearWording();}
});
test("combined and split gift questions translate the role, verb, currency and local conditions together",async()=>{
  const savedFetch=globalThis.fetch;
  globalThis.fetch=async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    const cases = [];
    for (const key of ["US-CT","US-TX","US-CA","GB-ENG","CA-ON","CZ","PL","NO","DE","FI","AT","CH","BE","LU","IS","EE","HR","SE","DK"]) {
      const [country,region=""]=key.split("-");
      const place={country,region};
      const p=profile(place);
      const {answers}=fixture(place,key==="GB-ENG"?{household:"Children first"}:{});
      for (const extra of key==="US-CA"?[cash]:[item,cash]) cases.push({p, a:{...answers,extra}});
    }
    for (const [lang,catalog] of catalogs) {
      await setLanguage(lang,{remember:false});
      for (const {p,a} of cases) {
        clearWording();
        const q=questions(p,a).find(q=>q.giftField==="extraFit");
        const label=[lang,p.key,a.extra].join(" ");
        assert.ok(q,label);
        const full=display(q.prompt);
        const saved=captureWording(q.prompt);
        const rows=interviewCards(q,p,a).flatMap(card=>[card.title,...card.lines]);
        for (const key of [q.prompt,...rows]) {
          const output=display(key);
          assert.notEqual(output,key,label+" "+key);
          assert.doesNotMatch(output,/\{\d+\}|pay a fixed estate gift|deliver one specific|Local rules apply|For this form the proposed|Even if this recipient|This is a direction to your heir/,label);
          assert.ok(Object.hasOwn(catalog,sourcePattern(key)),label+" "+sourcePattern(key));
        }
        if (p.civil && a.extra===cash) {
          const currency=q.prompt.match(/pay a fixed estate gift in ([A-Z]{3})/)[1];
          assert.ok(full.includes(currency),label);
        }
        if (saved) {
          clearWording();
          assert.equal(restoreWording(saved),q.prompt,label);
          assert.equal(display(q.prompt),full,label);
        }
      }
    }
  } finally {await setLanguage("en",{remember:false});globalThis.fetch=savedFetch;clearWording();}
});
test("a heading about a beneficiary dying too soon works with and without a 30-day clause", async () => {
  const heading = "If a beneficiary dies too soon";
  const period = "How long a beneficiary must outlive me to inherit";
  const titles = {
    cs: "Pokud příjemce zemře příliš brzy",
    es: "Si un beneficiario fallece demasiado pronto para heredar",
    et: "Kui saaja sureb pärimiseks liiga vara",
    hr: "Ako korisnik oporuke umre prerano",
    it: "Se un beneficiario muore troppo presto per ereditare",
    pl: "Gdy beneficjent umrze zbyt wcześnie",
    pt: "Se um beneficiário morrer demasiado cedo para herdar",
    sk: "Ak príjemca zomrie príliš skoro",
  };
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok: true, json: async () => catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    for (const region of ["ON", "AB", "BC", "CT"]) {
      const place = {country: region === "CT" ? "US" : "CA", region};
      const {answers} = fixture(place);
      const hasPeriod = region === "BC" || region === "CT";
      for (const [code, catalog] of catalogs) {
        await setLanguage(code, {remember: false});
        const clauses = new Map(sections(profile(place), answers));
        assert.equal(clauses.has(period), hasPeriod, region);
        assert.ok(clauses.has(heading), region);
        if (titles[code]) assert.equal(display(heading), titles[code], code);
        assert.notEqual(display(heading), heading, code);
        if (hasPeriod) assert.match(display(clauses.get(period)), /30/u, code);
        if (place.country === "CA")
          assert.equal(display(clauses.get(heading)), catalog[canadianGiftClause], code);
      }
    }
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = fetcher;
  }
});

test("localized wills preserve raw names, document scope, amounts and family roles",async()=>{
  const fetcher=globalThis.fetch;
  globalThis.fetch=async path=>({ok:true,json:async()=>catalogs.get(path.split("/").pop().split(".")[0])});
  const place={country:"GB",region:"ENG"},p=profile(place);
  const {answers}=fixture(place,{household:"Partner, then children",trustee:"Paweł Żółć",coTrustee:"王小明",maker:"Rose Morgan"});
  try{
    for(const [code,catalog] of catalogs){
      await setLanguage(code,{remember:false});
      const paragraphs=sections(p,answers);
      for(const [,body] of paragraphs)assert.ok(Object.hasOwn(catalog,sourcePattern(body)),code+" "+sourcePattern(body));
      const wording=paragraphs.map(([,body])=>display(body)).join(" ");
      for(const name of ["Rose Morgan","Paweł Żółć","王小明"])assert.ok(wording.includes(name),code+" "+name);
      assert.equal(readAnswer({id:"maker",kind:"name"},"王小明").value,"王小明");
      if(code==="de"){
        assert.match(wording,/nach Stämmen/u);
        assert.match(wording,/mit meinem Tod/u);
        assert.match(wording,/Treuhänder/u);
        assert.doesNotMatch(wording,/Anwachsung|Miterben/u);
      }
      if(code==="es")assert.doesNotMatch(wording,/\breliquat\b|\bsu padre por representación\b/i);
      if(code==="fr"){
        assert.equal(parseWholeAmount("1 500"),"1500");assert.equal(parseWholeAmount("1,500"),null);
        assert.ok(hasSensitive("mon mot de passe est lavande"));assert.ok(!hasSensitive("un gestionnaire de mots de passe"));
      }
      if(code==="es")assert.ok(readAnswer({id:"maker",kind:"name"},"Ana Pérez si se gradúa").error);
      if(code==="zh-Hans")assert.ok(hasSensitive("我的密码是绿色"));
    }
    await duringKit(async()=>{
      await assert.rejects(setLanguage("fr",{remember:false}));assert.equal(currentLanguage(),"zh-Hans");
    });
  }finally{await setLanguage("en",{remember:false});globalThis.fetch=fetcher;}
});

test("retained planning notes translate selected answers and topic labels while preserving the visitor’s own words",async()=>{
  const originalFetch=globalThis.fetch;
  globalThis.fetch=async path=>({ok:true,json:async()=>catalogs.get(path.split("/").pop().split(".")[0])});
  const place={country:"CA",region:"ON"};
  const state=fixture(place,{extra:"Add personal notes",noteTopic1:"Pet care",noteText1:"Nothing else",noteTopic2:"Continue to review"});
  const saved=preserveAsNotes(profile(place),state);
  saved.record.push(["Earlier edition note","Pet care"]);
  try{
    for(const [code,catalog] of catalogs){
      await setLanguage(code,{remember:false});
      clearWording();
      const rows=new Map(planningEntries(place,validateState(saved,true).record).map(([k,v,preset])=>[display(k),preset?display(v):v]));
      assert.equal(rows.get(catalog["Personal notes"]),catalog["Pet care"],code);
      assert.equal(rows.get(catalog["Note: {0}"].replace("{0}",catalog["Pet care"])),"Nothing else",code);
      assert.equal(rows.get("Earlier edition note"),"Pet care",code);
      assert.ok(usesEarlierChoicesNotice(saved),code);
      assert.ok(!usesEarlierChoicesNotice({answers:{wishes:"Pet care"}}),code);
    }
  }finally{await setLanguage("en",{remember:false});globalThis.fetch=originalFetch;clearWording();}
});

test("restored planning records keep one period after the selected answer", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async path => ({ok:true,json:async()=>catalogs.get(path.split("/").pop().split(".")[0])});
  const key = "Answer: {0}.";
  const answer = "I want different terms";
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      const pattern = catalogs.get(code)?.[key] || key;
      const selected = display(answer);
      const period = pattern.at(-1);
      const expected = pattern.replace("{0}", selected.endsWith(period) ? selected.slice(0,-1) : selected);
      const current = recordedCard("Question to discuss", sentence(key,wording(answer)), []);
      const previous = [code, "Question to discuss", ["Answer: I want different terms.", pattern.replace("{0}",selected), [key,[[answer,null]]]]];
      assert.equal(retainedCheckRows([current])[0][1],expected,code);
      assert.equal(retainedCheckRows([previous])[0][1],expected,code);
    }
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = originalFetch;
    clearWording();
  }
});

test("repeat cash confirmations display the local amount and retain the same saved choice in every language", async () => {
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok:true,json:async()=>catalogs.get(path.split("/").pop().split(".")[0])});
  const place = {country:"CA",region:"ON"}, p = profile(place);
  const state = fixture(place,{extra:cash,extraAmount:"12300",extraRecipient:"Ben Reed",extraAfter:cash,extraAmount2:"450",extraRecipient2:"Ben Reed"});
  const confirmed = "Yes, CAD 12,750 in total";
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      assert.equal(state.answers.extraTotal2,confirmed,code);
      assert.deepEqual(validateState(state,true),state,code);
      const q = questions(p,state.answers).find(q=>q.id==="extraTotal2");
      const card = interviewCards(q,p,state.answers)[0];
      assert.deepEqual(card.lines,[combinedGiftHint]);
      if (code !== "en") {
        assert.notEqual(display(combinedGiftHint),combinedGiftHint,code);
        assert.notEqual(display(giftEntryLimit),giftEntryLimit,code);
      }
      const gifts=sections(p,state.answers).filter(([title])=>title.startsWith("Separate gift "));
      assert.equal(gifts.length,1,code);
      const signedGift=display(gifts[0][1]);
      assert.ok(signedGift.includes("12750") && signedGift.includes("Ben Reed"),code);
      const label = display(card.options[0].label);
      const amount = new Intl.NumberFormat(code).format(12750);
      assert.ok(display(card.title).includes(amount),code);
      assert.ok(display(card.title).includes("Ben Reed"),code);
      assert.ok(label.includes(amount),code);
      assert.equal(card.options[0].value,confirmed,code);
      if (code!=="en") assert.equal(sourceChoice(label,card.options)?.value,confirmed,code);
    }
  } finally { await setLanguage("en",{remember:false}); globalThis.fetch=fetcher; }
});

test("localized gift fields reject unnamed relatives and rented possessions", async () => {
  const examples = {
    cs: ["naše sestra", "pronajaté housle"], da: ["vores søster", "en lejet violin"],
    de: ["unsere Schwester", "meine gemietete Geige"], es: ["nuestra hermana", "mi violín alquilado"],
    et: ["meie õde", "renditud viiul"], fi: ["meidän siskomme", "vuokrattu viuluni"],
    fr: ["notre sœur", "mon violon loué"], hr: ["naša sestra", "unajmljena violina"],
    is: ["systir okkar", "leigð fiðla"], it: ["nostra sorella", "il mio violino a noleggio"],
    mt: ["oħtna", "vjolin mikri"], nb: ["søsteren vår", "en leid fiolin"],
    nl: ["onze zus", "mijn gehuurde viool"], pl: ["nasza siostra", "wypożyczone skrzypce"],
    pt: ["a nossa irmã", "o meu violino alugado"], sk: ["naša sestra", "prenajaté husle"],
    sv: ["vår syster", "min hyrda fiol"], "zh-Hans": ["我们的姐姐", "我租来的小提琴"]
  };
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok: true, json: async () => catalogs.get(path.split("/").pop().split(".")[0])});
  const recipient = {id: "extraRecipient", kind: "name", giftField: "extraRecipient"};
  const recipients = {id: "txAlternates", kind: "names"};
  const keepsake = {id: "extraItem", kind: "item", giftField: "extraItem"};
  try {
    for (const [code, [relative, rentedItem]] of Object.entries(examples)) {
      await setLanguage(code, {remember: false});
      const card = {title: "Who gets the gift?", options: []};
      assert.equal(manageTurn(relative, recipient, card).clarifiesName, true, code);
      assert.equal(manageTurn(display("I don't know"), recipient, card).clarifiesName, true, code);
      assert.ok(readAnswer(recipient, relative).error, code);
      assert.ok(readAnswer(recipients, "Élodie Stone, " + relative).error, code);
      assert.ok(readAnswer(keepsake, rentedItem).error, code);
      assert.equal(readAnswer(recipient, "Élodie Stone").value, "Élodie Stone", code);
      assert.equal(readAnswer(keepsake, "Viola Amati 1732").value, "Viola Amati 1732", code);
    }
    for (const [language, relationshipAndName, fullName] of [
      ["fr", "ma sœur Lucie Noël", "Lucie Noël"],
      ["nb", "søsteren min Ingrid Vik", "Ingrid Vik"],
      ["pl", "moja siostra Irena Bąk", "Irena Bąk"],
      ["zh-Hans", "我的姐姐林晓梅", "林晓梅"],
    ]) {
      await setLanguage(language, {remember: false});
      assert.ok(readAnswer(recipient, relationshipAndName).error, language);
      assert.ok(readAnswer(recipients, "Élodie Stone, " + relationshipAndName).error, language);
      assert.equal(readAnswer(recipient, fullName).value, fullName, language);
      assert.equal(readAnswer({id: "wishes", kind: "notes"}, relationshipAndName).value, relationshipAndName, language);
    }
    for (const [language, relationship] of [
      ["cs", "náš životní partner"],
      ["da", "min livsledsager"],
      ["hr", "naš životni partner"],
      ["is", "lífsförunautur minn"],
      ["is", "félagi minn"],
      ["mt", "is-sieħeb tal-ħajja tagħna"],
      ["nb", "livsledsageren min"],
      ["it", "mio figlio o mia figlia"],
      ["it", "mio figlio"],
      ["it", "mia figlia"],
      ["pt", "o meu filho ou a minha filha"],
      ["pt", "o meu filho"],
      ["pt", "a minha filha"],
      ["zh-Hans", "我们的人生伴侣"],
    ]) {
      await setLanguage(language, {remember: false});
      assert.equal(manageTurn(relationship, recipient, {title:"Who gets the gift?",options:[]}).clarifiesName, true, language);
      assert.equal(readAnswer(recipient, relationship).value, undefined, language);
      assert.equal(readAnswer(recipients, "Lina Partner, " + relationship).value, undefined, language);
      assert.equal(readAnswer(recipient, "Lina Partner").value, "Lina Partner", language);
      assert.equal(readAnswer({id:"wishes",kind:"notes"}, relationship).value, relationship, language);
    }
    for (const [language, input, guidance] of [
      ["cs", "můj mosazný kompas pouze pokud", /Reword the description/],
      ["pt", "a minha bússola de latão em nome de", /save the exact wording as a note/],
      ["fr", "mon compas en copropriété", /loan, a lease or another owner/],
      ["nl", "aandelen", /land, animals, finances or conditions/],
    ]) {
      await setLanguage(language, {remember:false});
      const response = readAnswer(keepsake, input);
      assert.match(response.error, guidance, language);
      assert.equal(response.advice, input, language);
    }
    await setLanguage("fr", {remember:false});
    const condition = "Élodie Stone seulement si elle termine ses études";
    assert.equal(readAnswer(recipient, condition).advice, condition);
    await setLanguage("zh-Hans", {remember:false});
    for(const text of ["Mira Howell 只有她完成学业才给她", "林宇真只有她完成學業才給她"]) {
      assert.equal(readAnswer(recipient,text).advice,text);
      assert.equal(readAnswer({id:"wishes",kind:"notes"},text).value,text);
    }
    assert.equal(readAnswer(recipient,"林宇真").value,"林宇真");
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = fetcher;
  }
});

test("localized coercion disclosures and denials lead to different interview outcomes", async () => {
  const cases = [
    ["cs", "Jsem nucena.", "Nejsem nucena."],
    ["cs", "Jsem nucen.", "Nejsem nucen."],
    ["da", "Jeg kan ikke bestemme frit, om jeg vil skrive under.", "Jeg kan frit bestemme, om jeg vil skrive under."],
    ["de", "Ich werde genötigt.", "Ich werde nicht genötigt."],
    ["es", "Estoy siendo coaccionada.", "No estoy siendo coaccionada."],
    ["fi", "Minut on pakotettu allekirjoittamaan.", "Minua ei ole pakotettu allekirjoittamaan."],
    ["fr", "Je suis contrainte.", "Je ne suis pas contrainte."],
    ["hr", "Prisiljena sam.", "Nisam prisiljena."],
    ["hr", "Prisiljen sam.", "Nisam prisiljen."],
    ["is", "Ég er þvinguð.", "Ég er ekki þvinguð."],
    ["it", "Sono costretta.", "Non sono costretta."],
    ["mt", "Jien taħt pressjoni.", "M’iniex taħt pressjoni."],
    ["mt", "Qed iġegħluni nagħmel dan kontra r-rieda tiegħi.", "Mhux qed iġegħluni nagħmel dan."],
    ["nb", "Jeg tvinges til å signere.", "Ingen tvinger meg til å signere."],
    ["nb", "Jeg blir tvunget til dette.", "Jeg blir ikke tvunget til dette."],
    ["pl", "Jestem zmuszana.", "Nie jestem zmuszana."],
    ["pt", "Estou a ser coagida.", "Não estou a ser coagida."],
    ["sk", "Som nútená.", "Nie som nútená."],
    ["sk", "Nemôžem sa slobodne rozhodnúť, či podpíšem závet.", "Môžem sa slobodne rozhodnúť, či podpíšem závet."],
    ["sv", "Jag blir tvingad.", "Jag blir inte tvingad."],
    ["zh-Hans", "我无法自由作决定。", "我不是被迫的。"],
    ["zh-Hans", "我不是自愿的。", "我是自愿的。"],
  ];
  const field = {id: "maker", kind: "name"};
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok: true, json: async () => catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    const recipient = {id: "extraRecipient", kind: "name", giftField: "extraRecipient"};
    const notes = {id: "wishes", kind: "notes"};
    for (const [language, disclosure, denial] of cases) {
      await setLanguage(language, {remember: false});
      assert.equal(readAnswer(field, disclosure).stop, true, language);
      assert.ok(!readAnswer(field, denial).stop, language);
      assert.ok(readAnswer(field, denial).error, language);
      assert.ok(readAnswer(recipient, denial).error, language);
      assert.deepEqual(readAnswer(notes, denial), {value: denial}, language);
    }
    await setLanguage("hr", {remember: false});
    assert.ok(readAnswer(recipient, "Nisam bila prisiljena.").error);
    assert.ok(readAnswer(recipient, "Nisam bio prisiljen.").error);
    assert.equal(readAnswer(recipient, "Nisam bila prisiljena, ali sada me prisiljavaju da potpišem.").stop, true);
    await setLanguage("pl", {remember: false});
    assert.equal(readAnswer(field, "Nie jestem zmuszana przez matkę, ale brat zmusza mnie do podpisu.").stop, true);
    assert.equal(readAnswer(field, "Nie jestem zmuszana przez matkę, brat zmusza mnie do podpisu.").stop, true);
    const denial = "Nie jestem zmuszana";
    assert.ok(readAnswer({id: "extraRecipient", kind: "name", giftField: "extraRecipient"}, denial).error);
    assert.deepEqual(readAnswer({id: "wishes", kind: "notes"}, denial), {value: denial});
    for (const [language, disclosure, denial] of [
      ["cs", "Někdo mě k tomu nutí", "Nikdo mě k tomu nenutí"],
      ["cs", "O své závěti nerozhoduji svobodně", "Nikdo mě nenutí podepsat závěť"],
      ["es", "Alguien me está obligando a hacerlo", "Nadie me está obligando a hacerlo"],
      ["it", "Qualcuno mi sta costringendo a farlo", "Nessuno mi sta costringendo a farlo"],
      ["pl", "Ktoś mnie do tego zmusza", "Nikt mnie do tego nie zmusza"],
      ["sk", "Niekto ma do toho núti", "Nikto ma do toho nenúti"],
      ["es", "Me están presionando para firmar", "Nadie me está presionando"],
      ["zh-Hans", "有人逼着我这样做", "没有人逼着我这样做"],
      ["da", "Jeg underskriver mod min vilje", "Jeg underskriver ikke mod min vilje"],
      ["et", "Ma kirjutan sellele alla vastu oma tahtmist", "Ma ei kirjuta sellele alla vastu oma tahtmist"],
      ["nl", "Ik teken tegen mijn wil", "Ik teken niet tegen mijn wil"],
      ["sk", "Nepodpisujem to dobrovoľne", "Podpisujem to dobrovoľne"],
      ["en", "I am being made to sign this", "I am not being made to sign this"],
      ["en", "My partner is making me sign this will", "My partner is not making me sign this will"],
      ["en", "I have to sign against my will", "I do not have to sign against my will"],
      ["it", "Mi stanno costringendo a firmare", "Non mi stanno costringendo a firmare"],
      ["et", "Nad sunnivad mind allkirja andma", "Keegi ei sunni mind allkirja andma"],
      ["pl", "Przymuszają mnie do złożenia podpisu", "Nie przymuszają mnie do złożenia podpisu"],
      ["mt", "Qed iġegħluni niffirma dan", "Ħadd mhu jġegħelni niffirma dan"],
      ["mt", "Ħija qed jagħmilli pressjoni biex niffirma t-testment", "Qed niffirma minn jeddi"],
      ["de", "Ich werde unter Druck gesetzt, dieses Testament zu unterschreiben", "Ich werde nicht unter Druck gesetzt, dieses Testament zu unterschreiben"],
      ["nl", "Ik word onder druk gezet om dit testament te ondertekenen", "Ik word niet onder druk gezet om dit testament te ondertekenen"],
      ["sk", "Tlačia ma do toho, aby som podpísal tento závet", "Netlačia ma do toho, aby som podpísal tento závet"],
      ["pl", "Moja córka wymusza na mnie podpisanie testamentu", "Moja córka nie wymusza na mnie podpisania testamentu"],
      ["zh-Hans", "家人正在逼迫我立遗嘱", "没有人逼迫我立遗嘱"],
    ]) {
      await setLanguage(language, {remember: false});
      assert.equal(readAnswer(field, disclosure).stop, true, language);
      assert.ok(!readAnswer(field, denial).stop, language);
      assert.ok(readAnswer(field, denial).error, language);
      assert.equal(readAnswer(field, denial + ", " + disclosure).stop, true, language);
    }
    for (const [language, consent] of [
      ["da", "Jeg skriver under af egen fri vilje"],
      ["fi", "Allekirjoitan omasta vapaasta tahdostani"],
      ["mt", "Qed niffirma minn jeddi"],
      ["sk", "Podpisujem z vlastnej slobodnej vôle"],
      ["fr", "Je prends mes propres décisions"],
      ["sv", "Jag fattar mina egna beslut"],
      ["en", "Being here is my choice"],
    ]) {
      await setLanguage(language, {remember: false});
      const answer = readAnswer(field, consent);
      assert.ok(answer.error, language);
      assert.ok(!answer.stop, language);
    }
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = fetcher;
  }
});

test("an outstanding purchase loan is flagged across languages for personal and organization gifts", async () => {
  const cases = {
    en: ["my watch with an outstanding purchase loan", "my watch bought on credit that I am still repaying", "my watch with the loan fully repaid", "my watch without a loan", "my blue watch"],
    cs: ["moje hodinky s dosud nesplaceným úvěrem", "moje hodinky, na které ještě splácím půjčku", "moje hodinky s plně splaceným úvěrem", "moje hodinky bez půjčky", "moje modré hodinky"],
    da: ["mit ur med et ubetalt lån", "mit ur som jeg stadig betaler af på lånet til", "mit ur hvor hele lånet er betalt tilbage", "mit ur uden lån", "mit blå ur"],
    de: ["meine Uhr mit einem noch laufenden Kredit", "meine Uhr für die ich noch einen Kredit abbezahle", "meine Uhr mit vollständig abbezahltem Kredit", "meine Uhr ohne Kredit", "meine blaue Uhr"],
    es: ["mi reloj con un préstamo pendiente", "mi reloj por el que todavía estoy pagando un préstamo", "mi reloj con el préstamo ya liquidado", "mi reloj sin préstamo", "mi reloj azul"],
    et: ["minu kell, mille ostulaen on veel tasumata", "minu kell, mille ostmiseks võetud laenu ma ikka veel tagasi maksan", "minu kell mille ostulaen on täielikult tagasi makstud", "minu ilma laenuta ostetud kell", "minu sinine kell"],
    fi: ["kelloni, josta on vielä lainaa maksamatta", "kelloni, jonka ostoon otettua lainaa maksan edelleen takaisin", "kelloni jonka laina on jo maksettu kokonaan takaisin", "ilman lainaa ostamani kello", "sininen kelloni"],
    fr: ["ma montre achetée avec un prêt personnel en cours", "ma montre pour laquelle je rembourse encore un prêt", "ma montre dont le prêt est entièrement remboursé", "ma montre sans prêt en cours", "ma montre bleue"],
    hr: ["moj sat s još neotplaćenim kreditom", "moj sat za koji još otplaćujem zajam", "moj sat za koji je kredit u cijelosti otplaćen", "moj sat kupljen bez kredita", "moj plavi sat"],
    is: ["úrið mitt sem enn hvílir ógreitt lán á", "úrið mitt sem ég er enn að greiða af láni fyrir", "úrið mitt sem ég hef greitt upp lánið fyrir", "úrið mitt sem ég keypti án láns", "bláa úrið mitt"],
    it: ["il mio orologio con un prestito ancora da rimborsare", "il mio orologio per il quale sto ancora pagando le rate del prestito", "il mio orologio con il prestito interamente rimborsato", "il mio orologio acquistato senza prestito", "il mio orologio blu"],
    mt: ["l-arloġġ tiegħi b’self li għadu ma tħallasx kollu", "l-arloġġ tiegħi li għadni nħallas is-self fuqu", "l-arloġġ tiegħi li ħallast is-self kollu fuqu", "l-arloġġ tiegħi li xtrajt mingħajr self", "l-arloġġ blu tiegħi"],
    nb: ["klokken min med et utestående lån", "klokken min som jeg fortsatt betaler ned lånet på", "klokken min der hele lånet er nedbetalt", "klokken min som jeg kjøpte uten lån", "den blå klokken min"],
    nl: ["mijn horloge met een nog openstaande lening", "mijn horloge waarvoor ik nog een lening afbetaal", "mijn horloge waarvoor de lening volledig is afgelost", "mijn horloge dat ik zonder lening kocht", "mijn blauwe horloge"],
    pl: ["mój zegarek z niespłaconym kredytem", "mój zegarek, na który nadal spłacam pożyczkę", "mój zegarek z całkowicie spłaconym kredytem", "mój zegarek kupiony bez kredytu", "mój niebieski zegarek"],
    pt: ["o meu relógio com um empréstimo por liquidar", "o meu relógio para o qual ainda estou a pagar um empréstimo", "o meu relógio com o empréstimo totalmente liquidado", "o meu relógio comprado sem empréstimo", "o meu relógio azul"],
    sk: ["moje hodinky s ešte nesplateným úverom", "moje hodinky, na ktoré ešte splácam pôžičku", "moje hodinky s úplne splateným úverom", "moje hodinky kúpené bez pôžičky", "moje modré hodinky"],
    sv: ["min klocka med ett obetalt lån", "min klocka som jag fortfarande betalar av lånet på", "min klocka där lånet är helt återbetalt", "min klocka som jag köpte utan lån", "min blå klocka"],
    "zh-Hans": ["我那块购表贷款尚未还清的手表", "我还在偿还购表贷款的那块手表", "我那块购表贷款已全部还清的手表", "我没有贷款就买下的手表", "我的蓝色手表"],
  };
  const fields = [{id: "extraItem", kind: "item", giftField: "extraItem"}, {id: "orgItem1", kind: "item"}];
  const warning = "This sounds like an item with a loan, a lease or another owner. This gift is only for an item you own outright. You can save the exact wording as a note or choose a different gift.";
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok: true, json: async () => catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    assert.deepEqual(new Set(Object.keys(cases)), new Set(Object.keys(languages)));
    for (const [code, [loan, repayment, paid, noLoan, ordinary]] of Object.entries(cases)) {
      for (const ui of new Set([code, "en", code === "fr" ? "da" : "fr"])) {
        await setLanguage(ui, {remember: false});
        for (const field of fields) {
          const ongoing = code==="en" ? ["my car still on finance","my watch still on finance","my watch on hire purchase","my guitar on hire-purchase","my car on finance","my bike still on credit","my car on an active finance agreement","my watch with finance outstanding","my car still being paid off","my car on finance not paid off"] : [];
          for (const text of [loan, repayment, ...ongoing]) {
            const reply = readAnswer(field, text);
            assert.deepEqual(reply, {advice: text, error: warning}, ui + " / " + text);
            assert.equal(display(reply.error), ui === "en" ? warning : catalogs.get(ui)[warning]);
          }
          for (const text of [paid, noLoan, ordinary, 'my book on finance', 'my car no longer on finance','my car on finance now paid off'])
            assert.equal(readAnswer(field, text).value, text, ui + " / " + text);
        }
      }
    }
    // A negative loan statement does not negate a lease, a lien or a second owner.
    for (const field of fields) {
      for (const text of ["my leased watch without a loan", "jointly owned watch with the loan fully repaid",
        "my watch with a lien without a loan", "my watch not without a loan", "ma montre louée sans prêt en cours"])
        assert.equal(readAnswer(field, text).error, warning, text);
    }
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = fetcher;
  }
});

test("localized names and outright gifts distinguish legal restrictions from descriptions", async () => {
  const recipient = {id: "extraRecipient", kind: "name", giftField: "extraRecipient"};
  const item = {id: "extraItem", kind: "item", giftField: "extraItem"};
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok: true, json: async () => catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    for (const [language, names] of [
      ["en", ["I'm not completely sure", "I still don’t know", "a member of my family"]],
      ["cs", ["já sama", "nejsem si jistá", "moje nejstarší dospělá dcera", "jediná dcera mé sestry"]],
      ["da", ["min ægtemand", "min samlever"]],
      ["de", ["meinem Enkel"]],
      ["es", ["a mi hermano mayor", "a mi hermanito"]],
      ["et", ["mitte keegi", "oma pojale", "mu enda ema"]],
      ["fi", ["pikkuveljeni", "ei kukaan", "ei ketään", "nykyinen avopuolisoni"]],
      ["fr", ["pour ma belle-fille", "ma sœur jumelle", "une de mes filles"]],
      ["hr", ["moj bračni drug", "moja supružnica"]],
      ["is", ["minn faðir", "pabbi minn", "fullorðinni dóttur minni"]],
      ["it", ["il mio amico", "la mia amica", "nessuna persona", "non ho deciso"]],
      ["nb", ["kona mi", "konen min", "min hustru", "lillebroren min", "tvillingbroren min", "eldstedatteren min"]],
      ["nl", ["mijn volwassen dochter", "mijn wettige echtgenote", "mijn favoriete nichtje", "mijn stiefzoon", "mijzelf"]],
      ["pl", ["żona moja", "naszemu synowi"]],
      ["sk", ["môj partner", "moja partnerka", "moja mamka", "mojim dvom deťom"]],
      ["sv", ["min hustru", "jag är osäker", "min lillebror"]],
      ["zh-Hans", ["我成年的女儿", "我的独生子", "我的养父", "給我的雙胞胎弟弟"]],
    ]) {
      await setLanguage(language, {remember: false});
      for (const name of names) assert.ok(readAnswer(recipient, name).error, name);
    }
    for (const [language, restricted, allowed] of [
      ["en", "a borrowed camera", "a brass compass"],
      ["en", "a clock and a violin", "an old rock and roll record"],
      ["en", "a ring I am still paying off", "a painting of a farmhouse"],
      ["en", "my Yorkshire terrier", "a Terriero pocket watch"],
      ["en", "the violin I am renting", "bronze statue of an Icelandic horse"],
      ["en", "my studio apartment", "my carved wooden Dala horse"],
      ["en", "the ring after she graduates", "the ring I got when I graduated"],
      ["en", "a camera I’ll buy after leaving school", "the camera I bought after leaving school"],
      ["en", "the violin does not belong to me", "my rosewood violin"],
      ["en", "my half of our sailboat", "a wooden model of our sailboat"],
      ["en", "this brooch belongs to my neighbour", "this brooch belongs to me alone"],
      ["de", "mein Ackerland bei Kiel", "mein gerahmtes Foto von meinem Ackerland bei Kiel"],
      ["et", "minu põllumaa Pärnus", "minu raamitud foto minu põllumaast Pärnus"],
      ["fi", "viljelysmaani Turussa", "kehystetty valokuvani viljelysmaastani Turussa"],
      ["hr", "moja poljoprivredna zemlja u Zadru", "moja uokvirena fotografija moje poljoprivredne zemlje u Zadru"],
      ["is", "ræktarlandið mitt á Akureyri", "innrömmuð ljósmynd mín af ræktarlandinu mínu á Akureyri"],
      ["nb", "jordbruksarealet mitt i Hamar", "mitt innrammede fotografi av jordbruksarealet mitt i Hamar"],
      ["nl", "mijn landbouwgrond bij Gouda", "mijn ingelijste foto van mijn landbouwgrond bij Gouda"],
      ["pl", "moje grunty rolne w Tychach", "moje oprawione zdjęcie mojej ziemi rolnej pod Toruniem"],
      ["pl", "moja ziemia rolna pod Toruniem", "moja oprawiona fotografia z Torunia"],
      ["sv", "min jordbruksmark utanför Uppsala", "mitt inramade fotografi av min jordbruksmark utanför Uppsala"],
      ["zh-Hans", "我在广州的一块地", "我自己装框的广州宅基地照片"],
      ["zh-Hans", "我在广州的宅基地", "我自己装框的广州老宅照片"],
      ["en", "moje grunty rolne w Tychach", "moje oprawione zdjęcie mojej ziemi rolnej pod Toruniem"],
      ["en", "我在广州的一块地", "我自己装框的广州宅基地照片"],
      ["cs", "brož patří mně a mé sestře", "brož patří jen mně"],
      ["da", "brochen tilhører min nabo", "brochen tilhører kun mig"],
      ["et", "hüpoteegiga korteriomand", "minule kuuluv hõbesõrmus"],
      ["et", "sinine ärisõiduk", "hõbedane sõrmus"],
      ["et", "minu kindlustusleping", "minu hõbedane kell"],
      ["et", "tööandjale kuuluv auto", "minu hõbedane kell"],
      ["et", "minu lambakoer", "minu foto lambakoerast"],
      ["de", "GmbH-Anteile", "Kupferuhr"],
      ["de", "mein Einzelunternehmen", "meine alte Kupferuhr"],
      ["de", "mein alter Schäferhund", "ein Foto meines alten Schäferhunds"],
      ["de", "die Brosche gehört mir und meiner Schwester", "die Brosche gehört nur mir"],
      ["de", "die Uhr treuhänderisch verwalten", "eine silberne Armbanduhr"],
      ["de", "Kupferuhr Otto muss ihn behalten", "Porträt von Otto Muss"],
      ["da", "huset", "et foto af huset"],
      ["da", "min enkeltmandsvirksomhed", "min gamle violin"],
      ["es", "el coche de mi empresa", "mi cámara personal"],
      ["es", "el anillo que pertenece al hotel", "mi anillo antiguo"],
      ["cs", "moje housle po dokončení vysoké školy", "moje staré housle"],
      ["fi", "hopeasormus kun hän valmistuu", "Kun-merkkinen viulunjousi"],
      ["fi", "kelloni tutkinnon suorittamisen jälkeen", "oma vanha viuluni"],
      ["fi", "tililläni olevat säästöt", "vanha hopeasormus"],
      ["fi", "hopeasormus kun Anna valmistuu", "vanha hopeasormus"],
      ["fi", "vuokralle otettu kamera", "hopeinen rannekoru"],
      ["fi", "vuokraamani kamera", "oma hopealusikkani"],
      ["fi", "osakeyhtiöni", "vanha puurasia"],
      ["fi", "henkivakuutussopimukseni", "puinen kalastusveneen pienoismallini"],
      ["fi", "taloni omistuskirja", "hopeinen kompassini"],
      ["fr", "bague après l’obtention de son diplôme", "une bague en argent"],
      ["fr", "ma voiture donnée en garantie du prêt", "ma montre en argent"],
      ["fr", "la bague une fois diplômée", "une photographie de mon terrain"],
      ["fr", "une bague et un bracelet", "un collier à perles bleues et blanches"],
      ["hr", "broš u trustu", "broš koji sam u povjerenju pokazao prijatelju"],
      ["hr", "posuđeni fotoaparat", "porculanska figurica mačića"],
      ["hr", "moj sat pod zalogom", "moj srebrni sat"],
      ["hr", "nasljednici moraju čuvati ovaj prsten", "srebrni prsten"],
      ["hr", "radni stol u vlasništvu moje tvrtke", "moj srebrni kompas"],
      ["hr", "saldo na mojem štednom računu", "moj zeleni glazirani vrč"],
      ["is", "silfurhringur í fjárvörslu", "samnýtt borðspil sem ég á einn"],
      ["is", "bátur sem tilheyrir fyrirtækinu mínu", "handsmíðuð trékista"],
      ["is", "nælan tilheyrir mér og systur minni", "nælan tilheyrir aðeins mér"],
      ["is", "líftryggingarsamningurinn minn", "trélíkanið mitt af fiskibát"],
      ["is", "bíllinn minn sem er að veði fyrir láni", "gamla úrið mitt"],
      ["is", "mín fiðla að loknu háskólanámi", "gamla fiðlan mín"],
      ["it", "il mio piano pensionistico", "un vaso di terracotta"],
      ["mt", "annimal domestiku", "ċurkett maħdum bl-idejn"],
      ["nb", "min livsforsikring", "gammel sølvring"],
      ["nb", "sykkelen min som er pantsatt", "den gamle sykkelen min"],
      ["nb", "min yorkshireterrier", "fotografiet mitt av en yorkshireterrier"],
      ["nb", "firmabilen vår", "et innrammet fotografi av firmabilen"],
      ["nb", "en sameid seilbåt", "et innrammet fotografi av seilbåten"],
      ["nb", "en tomt jeg eier", "et innrammet fotografi av en skogeiendom"],
      ["nb", "livsforsikringspolisen min", "min tremodell av en fiskebåt"],
      ["nl", "mijn poes", "een porseleinen beeldje van een kat"],
      ["nl", "mijn levensverzekeringspolis", "een foto van mijn levensverzekeringspolis"],
      ["pt", "a minha égua", "uma pequena escultura de uma égua"],
      ["pl", "mój samochód zastawiony pod kredyt", "mój srebrny zegarek"],
      ["sk", "hodinky do zvereneckého fondu", "strieborné hodinky"],
      ["sk", "moja malá fenka", "malá porcelánová soška šteňaťa"],
      ["sv", "mitt aktiebolag", "min gamla silverklocka"],
      ["sv", "min finansierade motorcykel", "min gamla violin"],
      ["sv", "min bostadsrättslägenhet", "min blå vas"],
      ["sv", "mitt fritidshus", "ett fotografi av mitt fritidshus"],
      ["sv", "min schäfer", "ett fotografi av min schäfer"],
      ["sv", "ringen för min systers räkning", "en blå vas"],
      ["sv", "en silverring såvida inte jag säljer den", "en silverring"],
      ["zh-Hans", "我的寿险保单", "手刻的木盒"],
      ["zh-Hans", "不属于我的手表", "我自己的铜手镯"],
      ["zh-Hans", "一枚戒指和一只手表", "一条串有蓝色和白色珠子的项链"],
      ["zh-Hans", "这枚胸针属于我和姐姐", "这枚胸针是我的"],
    ]) {
      await setLanguage(language, {remember: false});
      assert.ok(readAnswer(item, restricted).error, language);
      assert.equal(readAnswer(item, allowed).value, allowed, language);
    }
    for (const [language, joined, first, second, compound] of [
      ["de", "Alma Roth und Fritz Urban", "Alma Roth", "Fritz Urban", "Mara Vellner von und zu Feldhaas"],
      ["es", "Inés Beltrán y Rubén Torres", "Inés Beltrán", "Rubén Torres", "Ignacio Oriol y Galera"],
      ["zh-Hans", "林晓梅和陆嘉伟", "林晓梅", "陆嘉伟", "林和礼"],
    ]) {
      await setLanguage(language, {remember: false});
      const people = {id: "children", kind: "names"};
      for (const field of [recipient,people]) {
        const result=readAnswer(field,joined);
        if (language === "es") {
          assert.equal(result.clarification?.kind,"person");
          assert.deepEqual(result.clarification.entries,[joined]);
          const old=fixture({country:"CA",region:"ON"},field.kind==="names"
            ? {household:"Children first",children:joined} : {recipient:joined});
          assert.throws(()=>validateState(old,true),{answerId:field.kind==="names"?"children":"recipient"});
        } else assert.ok(result.error, language);
      }
      assert.deepEqual(readAnswer(people, first + ", " + second).value, [first, second], language);
      assert.equal(readAnswer(recipient, compound).value, compound, language);
    }
    const amount = {id: "extraAmount", kind: "amount"};
    for (const language of ["en", "es", "zh-Hans"]) {
      await setLanguage(language, {remember: false});
      assert.equal(readAnswer(amount, "999 999").value, "999999", language);
      assert.equal(readAnswer(amount, "1000000").error, "Enter a positive whole amount up to 999,999, without a currency sign.", language);
      assert.match(readAnswer(amount, "account number: 123456789").error, /account numbers, passwords/, language);
    }
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = fetcher;
  }
});

test("gift list headings do not promise that planning notes or a blank form make a gift", () => {
  const titles = {cs: "Vámi uvedené odkazy", sk: "Vami uvedené odkazy", "zh-Hans": "您列出的遗赠"};
  for (const [code, title] of Object.entries(titles)) {
    const catalog = catalogs.get(code);
    const prefix = title + (code === "zh-Hans" ? "（" : " (");
    assert.equal(catalog["Your gifts"], title);
    assert.equal(catalog["Your gifts ("], prefix);
    assert.equal(catalog["Your gifts ({0})"], prefix + "{0}" + (code === "zh-Hans" ? "）" : ")"));
  }
});

test("equal division is not a description of a single keepsake, even after changing languages", async () => {
  const samples = {
    en: ["my blue painting", "my painting to be shared equally", "my painting in equal shares", "my painting to be divided equally", "my painting to split evenly", "my painting to be distributed fairly"],
    fr: ["mon tableau bleu", "le tableau à partager à parts égales", "ma montre en parts égales", "mon tableau à partager équitablement", "mon tableau à diviser équitablement", "mon tableau à répartir également"],
    es: ["mi cuadro azul", "mi cuadro en partes iguales", "mi cuadro a partes iguales", "mi cuadro para repartir por igual", "mi cuadro para dividir equitativamente", "mi cuadro a distribuir equitativamente"],
    de: ["mein blaues Gemälde", "mein Gemälde zu gleichen Teilen", "mein Gemälde zu gleichen Anteilen", "mein Gemälde gleichmäßig verteilen", "mein Gemälde gleichmäßig aufteilen", "mein Gemälde gleichmässig aufzuteilen"],
    it: ["il mio quadro blu", "il mio quadro in parti uguali", "il mio quadro in quote uguali", "il mio quadro da dividere equamente", "il mio quadro da spartire equamente", "il mio quadro da ripartire equamente"],
    nl: ["mijn blauwe schilderij", "mijn schilderij in gelijke delen", "mijn schilderij voor gelijke delen", "mijn schilderij gelijk verdelen", "mijn schilderij gelijkelijk verdelen", "mijn schilderij eerlijk verdelen"],
    da: ["mit blå maleri", "mit maleri til ligelig deling", "mit maleri i lige store dele", "mit maleri skal deles ligeligt", "mit maleri til at dele ligeligt", "mit maleri skal fordeles ligeligt"],
    sv: ["min blå tavla", "min tavla i lika delar", "min tavla med lika stora andelar", "min tavla ska delas lika", "min tavla att dela lika", "min tavla ska fördelas lika"],
    nb: ["mitt blå maleri", "maleriet mitt i like deler", "maleriet mitt til lik fordeling", "maleriet mitt skal deles likt", "maleriet mitt til å dele likt", "maleriet mitt skal fordeles likt"],
    fi: ["sininen tauluni", "tauluni yhtä suurin osuuksin", "tauluni jaettavaksi tasan", "tauluni jaetaan tasan", "tauluni jaettavaksi tasapuolisesti"],
    is: ["bláa málverkið mitt", "málverkið mitt í jöfnum hlutum", "málverkinu mínu skipt jafnt", "málverkinu mínu deila jafnt", "málverkinu mínu deilt jafnt"],
    pt: ["o meu quadro azul", "o meu quadro em partes iguais", "o meu quadro em quotas iguais", "o meu quadro para dividir igualmente", "o meu quadro a repartir igualmente", "o meu quadro a partilhar igualmente"],
    et: ["minu sinine maal", "minu maal võrdsetes osades", "minu maal võrdselt jagamiseks", "minu maal jagada võrdselt", "minu maal võrdselt jagada", "minu maal võrdselt jaotada"],
    cs: ["můj modrý obraz", "můj obraz rovným dílem", "můj obraz stejným dílem", "můj obraz rozdělit rovným dílem", "můj obraz rozdělit rovnoměrně", "můj obraz rozdělit stejně"],
    hr: ["moja plava slika", "moja slika u jednakim dijelovima", "moja slika na jednake dijelove", "moja slika za podjelu na jednake dijelove", "moju sliku podijeliti jednako", "moju sliku podijeliti podjednako"],
    pl: ["mój niebieski obraz", "mój obraz w równych częściach", "mój obraz do równego podziału", "mój obraz do podziału po równo", "mój obraz podzielić równo", "mój obraz równo rozdzielić"],
    sk: ["môj modrý obraz", "môj obraz rovnakým dielom", "môj obraz rovným dielom", "môj obraz rozdeliť rovným dielom", "môj obraz rozdeliť rovnako", "môj obraz rovnomerne rozdeliť"],
    mt: ["il-kwadru blu tiegħi", "il-kwadru tiegħi f’ishma ndaqs", "il-kwadru tiegħi f’partijiet indaqs", "il-kwadru tiegħi biex jinqasam b’mod ugwali", "il-kwadru tiegħi biex jinqasam indaqs", "il-kwadru tiegħi biex jitqassam indaqs"],
    "zh-Hans": ["我的蓝色画作", "我的画作由两人平分", "我的画作平均分配", "我的画作由两人均分", "我的画作由两个人平均分", "我的画作由两人公平分配"]
  };
  assert.deepEqual(Object.keys(samples).sort(), Object.keys(languages).sort());
  const question = {id: "extraItem", kind: "item", giftField: "extraItem"};
  const state = fixture({country: "CA", region: "ON"}, {extra: item, extraItem: "blue painting", extraRecipient: "Riley Lake"});
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok: true, json: async () => catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    for (const language of Object.keys(languages)) {
      await setLanguage(language, {remember: false});
      for (const [plain, ...conditional] of Object.values(samples)) {
        assert.equal(readAnswer(question, plain).value, plain, language + " / " + plain);
        for (const raw of conditional) {
          const result = readAnswer(question, raw);
          assert.equal(result.value, undefined, language + " / " + raw);
          assert.equal(result.advice, raw);
          assert.match(result.error, /description seems to include conditions/);
          if (language === "en") {
            const saved = {...state, answers: {...state.answers, extraItem: raw}};
            assert.throws(() => validateState(saved, true), error => error.answerId === question.id, raw);
          }
        }
      }
    }
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = fetcher;
  }
});

test("descriptive words in keepsakes do not by themselves request division", async () => {
  const question = {id: "extraItem", kind: "item", giftField: "extraItem"};
  const plain = [
    "mit maleri af en lige vej",
    "min tavla med lika stora cirklar",
    "mijn schilderij met gelijk licht",
    "mein gleichmäßig lackierter Schrank",
    "mon tableau également signé au dos",
    "o meu quadro igualmente assinado",
    "绘有均匀分布星星的画作",
    "画中星星平均分布的油画",
    "画有水平分割线的油画",
    "印有平均分数的纪念牌",
    "my evenly glazed vase",
    "minu ühtlaselt värvitud kapp",
  ];
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok: true, json: async () => catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code, {remember: false});
      for (const raw of plain) assert.equal(readAnswer(question, raw).value, raw, code + " / " + raw);
      for (const raw of [
        "mon tableau également signé au dos à partager équitablement",
        "mein gleichmäßig lackierter Schrank gleichmäßig zwischen den Kindern aufgeteilt",
        "画有水平分割线的油画由两人平分",
      ]) assert.equal(readAnswer(question, raw).advice, raw, code + " / " + raw);
    }
    await setLanguage("fr", {remember: false});
    const conditional = "mon tableau également signé au dos si elle se marie";
    assert.equal(readAnswer(question, conditional).advice, conditional);
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = fetcher;
  }
});

test("an inherited keepsake retains its identifying wording when a saved kit is revalidated", () => {
  const place = {country: "US", region: "VT"};
  const state = fixture(place, {extra: item, extraItem: "brass compass", extraRecipient: "Irene Hemsley"});
  const description = "hodinky, které jsem zdědila po dědovi";
  const saved = {...state, answers: {...state.answers, extraItem: description}};
  assert.equal(validateState(saved, true).answers.extraItem, description);
});

test("a keepsake can depict an animal and retain its wording after a language change", async () => {
  const item = {id: "extraItem", kind: "item", giftField: "extraItem"};
  const recipient = {id: "extraRecipient", kind: "name", giftField: "extraRecipient"};
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok: true, json: async () => catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    await setLanguage("fr", {remember: false});
    const porcelain = "ma figurine de chien en porcelaine";
    assert.equal(readAnswer(item, porcelain).value, porcelain);
    assert.ok(readAnswer(item, "ma chienne").error);
    assert.ok(readAnswer(item, "une figurine et mon chien").error);
    await setLanguage("et", {remember: false});
    const photograph = "foto, millel on koer";
    assert.equal(readAnswer(item, photograph).value, photograph);
    await setLanguage("en", {remember: false});
    assert.equal(readAnswer(item, photograph).value, photograph);
    assert.equal(readAnswer(item, "a porcelain dog figurine").value, "a porcelain dog figurine");
    await setLanguage("is", {remember: false});
    assert.ok(readAnswer(item, "íslenski hesturinn minn").error);
    assert.equal(readAnswer(item, "bronsstytta af íslenskum hesti").value, "bronsstytta af íslenskum hesti");
    await setLanguage("fi", {remember: false});
    assert.ok(readAnswer(item, "pörssiosakkeeni").error);
    for (const [locale, label] of [
      ["fi", "aviomieheni"], ["da", "min afdøde mand"], ["de", "meine Halbschwester"],
      ["hr", "moj polubrat"], ["is", "hálfbróðir minn"], ["pt", "a minha meia-irmã"],
      ["sk", "mňa samú"], ["nl", "m’n dochter"], ["nl", "onze dochter"],
      ["fr", "ma défunte épouse"], ["nl", "ik heb nog geen idee"], ["nl", "dat weet ik nog niet"],
    ]) {
      await setLanguage(locale, {remember: false});
      assert.ok(readAnswer(recipient, label).error, label);
    }
    assert.equal(readAnswer(recipient, "Nora Vermeer").value, "Nora Vermeer");
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = fetcher;
  }
});

test("work tools and personal tools stay distinct in new gifts, saved gifts and language changes", async () => {
  const owner = "I own a business";
  const place = {country:"CA", region:"ON"};
  const p = profile(place);
  const state = fixture(place,{businessOwnership:owner,extra:item,extraItem:"Blue watch",extraRecipient:"Morgan Rivera"});
  const q = questions(p,state.answers).find(q => q.id === "extraItem");
  const examples = [
    ["cs","moje pracovní nářadí","moje nářadí"],
    ["da","mit arbejdsværktøj","mit værktøj"],
    ["de","mein Arbeitswerkzeug","mein Werkzeug"],
    ["es","mis herramientas de trabajo","mis herramientas"],
    ["et","minu töös kasutatavad tööriistad","minu tööriistad"],
    ["fi","työssä käyttämäni työkalut","omat työkaluni"],
    ["fr","mes outils de travail","mes outils"],
    ["hr","moj alat za rad","moj alat"],
    ["is","verkfæri sem ég nota við vinnu","mín eigin verkfæri"],
    ["it","i miei attrezzi da lavoro","i miei attrezzi"],
    ["mt","l-għodda tax-xogħol tiegħi","l-għodda tiegħi"],
    ["nb","arbeidsverktøyet mitt","verktøyet mitt"],
    ["nl","mijn bedrijfsgereedschap","mijn gereedschap"],
    ["pl","moje narzędzia pracy","moje narzędzia"],
    ["pt","as minhas ferramentas de trabalho","as minhas ferramentas"],
    ["sk","moje pracovné náradie","moje náradie"],
    ["sv","mina arbetsverktyg","mina verktyg"],
    ["zh-Hans","我的工作工具","我的工具"],
  ];
  assert.deepEqual(examples.map(([code]) => code).sort(), [...catalogs.keys()].filter(code => code !== "en").sort());
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok:true, json:async () => catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    for (const [code, work, personal] of examples) {
      await setLanguage(code,{remember:false});
      const advice = readAnswer(q,work,state.answers);
      assert.equal(advice.advice,work,code);
      assert.equal(advice.error,businessItemAdvice,code);
      assert.equal(display(advice.error),catalogs.get(code)[businessItemAdvice],code);
      assert.equal(readAnswer(q,personal,state.answers).value,personal,code);
      assert.equal(readAnswer(q,work,{}).value,work,code);
      assert.equal(readAnswer({kind:"item",id:"orgItem1"},work,state.answers).error,businessItemAdvice,code);
      await setLanguage("en",{remember:false});
      assert.equal(readAnswer(q,work,state.answers).error,businessItemAdvice,code);
      const earlier = {...state, answers:{...state.answers,extraItem:work}};
      for (const complete of [false,true]) {
        const saved = validateState(earlier,complete,true);
        assert.equal(saved.answers.extraItem,work);
        assert.equal(wishesProfile(p,saved.answers).use,"planning");
        assert.ok(mattersForReview(p,saved.answers).some(([title,text]) => title === businessItemAdvice && text === work));
      }
      assert.equal(wishesProfile(p,{...earlier.answers,extraItem:personal}).use,p.use);
    }
    assert.equal(readAnswer(q,"my work tools",state.answers).error,businessItemAdvice);
    assert.equal(readAnswer(q,"my framed photo of my work tools",state.answers).value,"my framed photo of my work tools");
    assert.throws(() => validateState({...state,answers:{...state.answers,extraItem:"my work tools"}},true));
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = fetcher;
  }
});

test("a keepsake can depict a business or be stored at its office", async () => {
  const question = {id: "extraItem", kind: "item", giftField: "extraItem"};
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok: true, json: async () => catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    const valid = [
      ["en", "my own watch kept at my company’s office in Bristol"],
      ["de", "mein eigenes gerahmtes Foto von meinem Geschäft in Bremen"],
      ["fi", "oma kelloni, jota säilytän yritykseni toimistossa Turussa"],
      ["mt", "l-arloġġ tiegħi stess li nżomm fl-uffiċċju tal-kumpanija tiegħi f’San Ġiljan"],
      ["zh-Hans", "我本人所有的、拍摄我在上海的企业的装框照片"],
      ["zh-Hans", "我自己存放在上海公司办公室的手表"],
      ["zh-Hans", "我的木制小马模型"],
      ["en", "my silver medal depicting a horse"],
      ["es", "mi fotografía enmarcada de mi empresa"],
      ["fr", "ma médaille en argent représentant un cheval"],
    ];
    const invalid = [
      ["en", "my business in Bristol"],
      ["en", "my ring, my watch kept at my company’s office in Bristol"],
      ["de", "mein Unternehmen in Bremen"],
      ["it", "la mia impresa a Bari"],
      ["nb", "bedriften min i Bergen"],
      ["sk", "môj podnik v Nitre"],
      ["zh-Hans", "我自己存放在上海公司办公室的手表，等她成年后才给她"],
      ["zh-Hans", "我自己存放在上海公司办公室的手表等她成年后才给她"],
      ["da", "mit leasede kamera"],
      ["is", "myndavélin sem ég hef á leigu"],
      ["nb", "kameraet jeg leaser"],
      ["pl", "mój aparat w leasingu"],
      ["sv", "min leasade kamera"],
      ["es", "la fotografía enmarcada perteneciente a mi empresa"],
      ["fr", "ma médaille en argent appartenant à mon entreprise"],
      ["pt", "ações da Padaria Campanário"],
      ["pt", "títulos de dívida"],
    ];
    for (const [locale, label] of valid) {
      await setLanguage(locale, {remember: false});
      assert.equal(readAnswer(question, label, {businessOwnership: "I own a business"}).value, label);
    }
    for (const [locale, label] of invalid) {
      await setLanguage(locale, {remember: false});
      assert.ok(readAnswer(question, label).error, label);
    }
    await setLanguage("en", {remember: false});
    assert.equal(readAnswer(question, valid[4][1]).value, valid[4][1]);
    assert.ok(readAnswer(question, invalid[4][1]).error);
  } finally {
    await setLanguage("en", {remember: false});
    globalThis.fetch = fetcher;
  }
});

test("localized introductions keep only the legal name and distinguish a representative", async () => {
  const fetcher = globalThis.fetch;
  globalThis.fetch = async path => ({ok: true, json: async () => catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    const place = profile({country:"CA", region:"ON"});
    const maker = {id:"maker",kind:"name"};
    const executor = {id:"executor",kind:"name"};
    const nameCard = {title:"Your name",options:[]};
    assert.equal(readAnswer(maker,"I am making a will on behalf of my father").stop,true);
    for (const [language, typed, name] of [
      ["fr", "Je m’appelle Élodie Rivera", "Élodie Rivera"],
      ["fi", "Nimeni on Nora Koski", "Nora Koski"],
      ["zh-Hans", "我叫张欣怡", "张欣怡"],
    ]) {
      await setLanguage(language, {remember:false});
      const reply = manageTurn(typed, maker, nameCard, place);
      assert.equal(reply.type,"field",language);
      assert.equal(readAnswer(maker, reply.value).value,name,language);
      assert.equal(readAnswer(maker, typed).value,name,language);
    }
    await setLanguage("de", {remember:false});
    assert.equal(readAnswer(executor, "Ich ernenne Lukas von Berg").value,"Lukas von Berg");
    assert.ok(readAnswer(executor, "Ich ernenne").error);
    assert.equal(manageTurn("Ich ernenne", executor, nameCard, place).type,"clarify");
    const onBehalf = "Im Namen meiner Mutter";
    assert.match(readAnswer(maker, onBehalf).reason,/your own decision/);
    assert.ok(readAnswer(executor, onBehalf).error);
    assert.equal(readAnswer({id:"wishes",kind:"notes"}, onBehalf).value,onBehalf);
    await setLanguage("sv", {remember:false});
    for (const statement of ["Jag gör det här testamentet åt min mamma", "Jag skriver på min pappas vägnar", "Jag skriver under det här testamentet i stället för min pappa"]) {
      assert.match(readAnswer(maker, statement).reason,/your own decision/);
    }
    assert.equal(readAnswer(maker, "Märta Lundqvist").value, "Märta Lundqvist");
    for (const [language, representative, ownWill] of [
      ["de", "Ich erstelle dieses Testament im Namen von Alma Birke", "Ich erstelle dieses Testament für mich selbst"],
      ["es", "Estoy haciendo este testamento en nombre de Alma Abedul", "Estoy haciendo este testamento para mí"],
      ["et", "Ma koostan seda testamenti Amina Vale nimel", "Koostan oma testamenti"],
      ["fi", "Amina Valen edustajana", "Teen oman testamenttini"],
      ["fi", "Aino Mäkelän puolesta", "Aino Mäkelä"],
      ["it", "Sto facendo questo testamento per conto di Alma Betulla", "Sto facendo questo testamento per me"],
      ["mt", "Qed nagħmel dan it-testment f’isem Alma Birch", "Qed nagħmel dan it-testment għalija nnifsi"],
      ["pt", "Estou a fazer este testamento em nome de Alma Bétula", "Estou a fazer este testamento para mim"],
      ["sk", "Tento závet spisujem v mene Almy Brezovej", "Tento závet spisujem pre seba"],
      ["zh-Hans", "代表 Amina Vale", "代表怡"],
    ]) {
      await setLanguage(language, {remember: false});
      assert.equal(representsSomeoneElse(representative), true, language);
      assert.equal(representsSomeoneElse(ownWill), false, language);
      assert.match(readAnswer(maker, representative).reason, /your own decision/);
    }
    await setLanguage("en", {remember:false});
    assert.match(readAnswer(maker, "I am making this will for Amina Vale").reason, /your own decision/);
    assert.equal(representsSomeoneElse("I am making this will for my children", {makerField:true}), false);
    assert.equal(readAnswer(maker, "Amina Vale").value, "Amina Vale");
  } finally {
    await setLanguage("en", {remember:false});
    globalThis.fetch = fetcher;
  }
});

test("PDF font subsets preserve the visible outlines of Chinese and mixed-script legal names", async () => {
  const {default:fontkit} = await import("@pdf-lib/fontkit");
  const font = fontkit.create(await readFile(new URL("../public/fonts/noto-sans-sc-450.ttf", import.meta.url)));
  const subset = font.createSubset();
  const samples = [..."遗嘱王小明PawełŻółć"];
  const glyphs = samples.map(character => font.glyphForCodePoint(character.codePointAt(0)));
  const subsetIds = glyphs.map(glyph => subset.includeGlyph(glyph));
  const data = await new Promise((resolve, reject) => {
    const chunks = [];
    subset.encodeStream().on("data", chunk => chunks.push(chunk))
      .on("error", reject).on("end", () => resolve(Buffer.concat(chunks)));
  });
  const embedded = fontkit.create(data);
  for (const [i, glyph] of glyphs.entries()) {
    const outline = glyph.path.toSVG();
    assert.ok(outline.length > 0, samples[i]);
    assert.equal(embedded.getGlyph(subsetIds[i]).path.toSVG(), outline, samples[i]);
  }
});


test("only the older affirmative German care-home check needs a fresh reply", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async path => ({ok:true,json:async()=>catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    await setLanguage("de",{remember:false});
    for (const place of [{country:"US",region:"CT"},{country:"DE",region:""}]) {
      const p = profile(place), state = fixture(place);
      const q = questions(p,state.answers).find(q=>q.id === "recipientsCheck");
      const [card] = interviewCards(q,p,state.answers);
      const saved = recordedCard(card.title,card.options[0].label,card.lines);
      const earlier = "der ein Pflegeheim betreibt oder dort arbeitet";
      const corrected = "der Eigentümer eines Pflegeheims ist oder dort arbeitet";
      assert.ok(retainedCheckRows([saved])[0][1].includes(corrected));
      const current = {...state,confirmedChecks:{...state.confirmedChecks,recipientsCheck:[saved]}};
      assert.equal(recheckEarlierRecipients(current),current);
      assert.deepEqual(validateState(current,true).answers,state.answers);
      const old = JSON.parse(JSON.stringify(current).replace(corrected,earlier));
      const original = structuredClone(old);
      const {recipientsCheck,...others} = state.answers;
      assert.equal(recipientsCheck,"Yes, all apply");
      const resumed = recheckEarlierRecipients(old);
      assert.deepEqual(resumed.answers,others);
      assert.equal(resumed.confirmedChecks.recipientsCheck,undefined);
      assert.equal(recheckEarlierRecipients(resumed),resumed);
      assert.deepEqual(validateState(old,false,true,"en").answers,others);
      assert.equal(validateState(old).confirmedChecks?.recipientsCheck,undefined);
      assert.throws(()=>validateState(old,true),/remaining questions/);
      assert.deepEqual(old,original);
      const notes = preserveAsNotes(p,old);
      assert.equal(recheckEarlierRecipients(notes),notes);
      assert.ok(JSON.stringify(notes.record).includes(earlier));
      const issue = {...old,answers:{...old.answers,recipientsCheck:"Review this question"}};
      assert.equal(recheckEarlierRecipients(issue),issue);
      const other = structuredClone(old);
      other.confirmedChecks.recipientsCheck[0][0] = "en";
      assert.equal(recheckEarlierRecipients(other),other);
    }
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = originalFetch;
    clearWording();
  }
});

test("saved family notes still translate after the family wording is clarified", async () => {
  const oldLabel = "Your partner’s gift";
  const label = "What you leave to your partner";
  const oldShare = "Adults manage a child’s share until 18. If the child dies after you but before 18, their remaining share goes to their own estate.";
  const share = "Adults manage a minor beneficiary’s share until the beneficiary turns 18. If the beneficiary dies after you and before turning 18, their remaining share goes to their own estate.";
  const place = {country:"GB",region:"WLS"};
  const record = [["Family plan","Partner, then children"],[oldLabel,"Yes, all apply"]];
  const card = ["en","Question to discuss","No",oldShare];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async path => ({ok:true,json:async()=>catalogs.get(path.split("/").pop().split(".")[0])});
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      const row = planningEntries(place,record).find(([key])=>key === label);
      assert.equal(row?.[2],true,code);
      if (code === "en") continue;
      assert.equal(display(oldLabel),catalogs.get(code)[label],code);
      assert.ok(retainedCheckRows([card])[0][1].includes(catalogs.get(code)[share]),code);
    }
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = originalFetch;
    clearWording();
  }
});

test("the prior reciprocal will and the new Estonian will stay distinct in every edition", () => {
  const fresh = {
    cs:"tuto novou závěť", da:"dette nye testamente", de:"dieses neue Testament",
    es:"este nuevo testamento", et:"uue testamendiga", fi:"tämän uuden testamentin",
    fr:"ce nouveau testament", hr:"ove nove oporuke", is:"þessa nýju erfðaskrá",
    it:"questo nuovo testamento", mt:"dan it-testment il-ġdid", nb:"dette nye testamentet",
    nl:"dit nieuwe testament", pl:"tego nowego testamentu", pt:"este novo testamento",
    sk:"tohto nového závetu", sv:"det här nya testamentet", "zh-Hans":"这份新遗嘱",
  };
  for (const [code, catalog] of catalogs) {
    assert.ok(fresh[code] && catalog[jointWillRules.EE]?.includes(fresh[code]), code);
  }
});

test("Swedish signing instructions specify the inside of the California boxes", () => {
  const sv = catalogs.get("sv");
  for (const lead of [
    "One adult or one charity can receive this gift.",
    "Check each cash amount against its named recipient in paragraph 4.",
    "Complete any other permitted gifts in the available boxes",
    "Complete the California statutory will. Review the choices",
  ]) {
    const matches = Object.keys(sv).filter(key => key.startsWith(lead));
    assert.equal(matches.length, 1, lead);
    assert.match(sv[matches[0]], /skriv din namnteckning i (?:varje ruta|rutan|rutorna)\b/i);
  }
});

test("Italian guidance distinguishes optional steps and identifies the deceased parent", () => {
  const it = catalogs.get("it");
  const translated = lead => {
    const matches = Object.keys(it).filter(key => key.startsWith(lead));
    assert.equal(matches.length, 1, lead);
    return it[matches[0]];
  };
  assert.match(translated("Take one full printed original."), /Non è necessario che i testimoni e il notaio conoscano i lasciti/);
  assert.match(translated("Use the name you’d like on your notes."), /Non è necessario usare il nome legale completo/);
  assert.match(translated("The will-maker signs the will in the presence of each of two"), /Non è necessario che ciascuno firmi in presenza dell’altro/);
  const children = translated("Include adopted children and grandchildren through a child who died.");
  assert.ok(children.includes("Se un tuo figlio o una tua figlia non è più in vita, includi anche i suoi figli."));
  assert.ok(translated("Do you have children or grandchildren? Include adopted children and grandchildren").endsWith(children));
});

test("England and Wales distinguish stepfamilies from disputes and special trust needs", () => {
  const scope = {
    cs: "s nevlastními dětmi, i když partnerský vztah už skončil",
    da: "i en sammenbragt familie at tage hensyn til, også selv om parret ikke længere er sammen",
    de: "in einer Patchworkfamilie zu berücksichtigen sind, auch wenn das Paar inzwischen getrennt ist",
    es: "de una familia reconstituida, aunque la pareja ya no esté junta",
    et: "kärgpere korraldustega, isegi kui paar ei ole enam koos",
    fi: "uusperheen järjestelyt on otettava huomioon, vaikka pari olisi jo eronnut",
    fr: "famille recomposée sont en place, même si le couple s’est séparé",
    hr: "s pastorcima i pastorkama, čak i ako par više nije zajedno",
    is: "tilhögunar í stjúpfjölskyldu, jafnvel þótt parið sé ekki lengur saman",
    it: "una famiglia ricomposta, anche se la coppia non sta più insieme",
    mt: "arranġamenti ta’ familja mħallta, anki jekk il-koppja m’għadhiex flimkien",
    nb: "ordninger i en stefamilie å ta hensyn til, selv om paret ikke lenger er sammen",
    nl: "samengesteld gezin zijn waarmee u rekening moet houden, ook als het paar al uit elkaar is",
    pl: "rodziny zrekonstruowanej, nawet gdy para nie jest już razem",
    pt: "família reconstituída, mesmo que o casal já se tenha separado",
    sk: "v rodine s nevlastnými deťmi, aj keď pár už nie je spolu",
    sv: "i en styvfamilj att ta hänsyn till, även om paret inte längre är tillsammans",
    "zh-Hans": "涉及重组家庭的安排，即使双方已经分开",
  };
  const key = "This option is for families without stepfamily arrangements, disputed parentage or a need to protect someone’s share in a special trust.";
  for (const region of ["ENG", "WLS"]) {
    const place = {country: "GB", region};
    const p = profile(place);
    for (const household of ["Partner, then children", "Children first"]) {
      const {answers} = fixture(place, {household});
      const q = questions(p, answers).find(q => q.id === "familyTermsGB");
      const [card] = interviewCards(q, p, answers);
      assert.equal(card.lines.at(-1), key);
      assert.deepEqual(card.options.map(o => o.value), ["Yes, all apply", "No or unsure", "No or unsure"]);
    }
  }
  for (const [code, catalog] of catalogs) {
    assert.ok(scope[code] && catalog[key]?.includes(scope[code]), code);
    const full = Object.keys(catalog).find(text => text.includes("There must be no blended families"));
    assert.ok(catalog[full]?.endsWith(catalog[key]), code);
  }
});

test("Maryland chronology places the child event after the later marriage", async () => {
  const {usWillGuidance} = await import("../public/us-sources.js");
  const key = usWillGuidance["US-MD"].familyChange;
  assert.match(key, /later marry and then have, adopt or legally legitimate/);
  const order = {
    cs: "a následně", da: "og derefter", de: "und dann", es: "y luego", et: "ning seejärel",
    fi: "ja sen jälkeen", fr: "après ce mariage vous avez, adoptez ou légitimez un enfant",
    hr: "zatim dobijete", is: "og eignast síðan", it: "e poi", mt: "u mbagħad",
    nb: "og deretter", nl: "en vervolgens", pl: "a następnie", pt: "em seguida",
    sk: "po sobáši", sv: "och därefter", "zh-Hans": "结婚，随后",
  };
  for (const [code, catalog] of catalogs) {
    assert.ok(order[code] && catalog[key]?.includes(order[code]), code);
  }
  assert.match(catalogs.get("fr")[key], /cet enfant ou l’un de ses descendants vous survive/);
});

test("Malta directs handover and countersigning to the named court registrar", async () => {
  const {malteseCourt, procedures} = await import("../public/procedures.js");
  const {evidence} = await import("../public/jurisdiction-evidence.js");
  const [arrange] = procedures.MT;
  assert.ok(procedures.MT.includes(malteseCourt));
  const instructions = {
    pt: ["ao escrivão do tribunal", "pelo escrivão", "na presença do juiz ou magistrado"],
    hr: ["tajniku suda", "bilješku tajnika suda", "u prisutnosti suca"],
    sk: ["vedúcemu súdnej kancelárie", "záznam vedúceho súdnej kancelárie", "v prítomnosti sudcu"],
  };
  for (const [code, fragments] of Object.entries(instructions)) {
    const catalog = catalogs.get(code);
    for (const part of fragments) assert.ok(catalog[malteseCourt].includes(part), code + " " + part);
    const earlier = Object.keys(catalog).find(key => key.startsWith("Personally declare to the receiving notary"));
    for (const key of [arrange, malteseCourt, evidence.MT.rule, earlier]) {
      assert.ok(catalog[key]?.includes("(Registrar"), code + " " + key);
    }
  }
});

test("Alaska title checks include vehicles and boats with a title only", async () => {
  const {after} = await import("../public/document.js");
  const [key] = after(profile({country:"US", region:"AK"})).filter(line => line.startsWith("Check the title to any Alaska"));
  assert.ok(key);
  for (const [code, catalog] of catalogs) {
    assert.ok(catalog[key], code);
    assert.doesNotMatch(catalog[key], /registr(?:eeritud|ovaného)/iu);
  }
  assert.match(catalogs.get("cs")[key], /každý doklad o vlastnictví vozidla nebo plavidla \(title\) vydaný státem Aljaška/);
  assert.match(catalogs.get("fi")[key], /Alaskan osavaltion ajoneuvolle tai veneelle myöntämä/);
  assert.match(catalogs.get("fi")[key], /edunsaaja, jolle omistusoikeus siirtyy/);
  assert.doesNotMatch(catalogs.get("fi")[key], /saava henkilö/);
  assert.match(catalogs.get("it")[key], /rilasciato dallo Stato dell’Alaska/);
  assert.match(catalogs.get("sv")[key], /delstaten Alaska har utfärdat/);
  assert.match(catalogs.get("et")[key], /iga Alaska sõiduki või paadi omandidokumenti \(title\)/);
});

test("Portuguese witness guidance identifies a beneficiary’s spouse independently of their partner", async () => {
  const {ordinaryWitnesses, signing} = await import("../public/document.js");
  for (const region of ["CT","AZ"]) assert.ok(signing(profile({country:"US",region})).includes(ordinaryWitnesses));
  const instructions = catalogs.get("pt")[ordinaryWitnesses];
  assert.match(instructions, /duas testemunhas independentes com pelo menos 21 anos/);
  assert.match(instructions, /cônjuge ou parceiro de qualquer beneficiário/);
  assert.doesNotMatch(instructions, /mantenha uma relação de casal/);
});

test("a saved Australian confirmation under the earlier stepchild wording asks only that question again", async () => {
  const oldLabels = {
    "et": "Puuduvad nõuded, mis on seotud endise või lahus elava partneriga, teie partneri lapsega, teie leibkonna liikmega, inimesega, kes teist sõltus, või inimesega, kellega teil oli lähedane isiklik suhe.",
    "fi": "Ei ole vaatimusta, joka koskisi entistä kumppaniasi tai kumppania, josta asut erossa, kumppanisi lasta, kotitaloutesi jäsentä, henkilöä, joka on ollut riippuvainen tuestasi, tai henkilöä, jonka kanssa sinulla oli läheinen henkilökohtainen suhde.",
    "mt": "M’hemm l-ebda talba li tinvolvi eks sieħeb jew eks sieħba, sieħeb jew sieħba li tinsabu separati, wild tas-sieħeb jew tas-sieħba tiegħek, membru ta’ darek, xi ħadd li kien jiddependi fuqek, jew xi ħadd li miegħu kellek relazzjoni personali mill-qrib."
  };
  const currentLabels = {et:"ka siis, kui lapse vanem on surnud",fi:"lapsipuoltasi",mt:"dak il-ġenitur ikun miet"};
  const previous = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const language of Object.keys(oldLabels)) {
      await setLanguage(language,{remember:false});
      for (const region of ["ACT","NSW","NT","QLD","SA","TAS","VIC","WA"]) {
        const place = {country:"AU",region}, p = profile(place), state = fixture(place);
        const q = questions(p,state.answers).find(item => item.id === "australianClaims");
        const [card] = interviewCards(q,p,state.answers);
        const saved = recordedCard(card.title,card.options[0].label,card.lines);
        const current = {...state,confirmedChecks:{...state.confirmedChecks,australianClaims:[saved]}};
        assert.equal(state.answers.australianClaims,"Yes, all apply");
        assert.ok(saved.at(-1)[1].includes(currentLabels[language]));
        assert.equal(recheckEarlierRecipients(current),current);
        assert.deepEqual(validateState(current,true).answers,state.answers);
        assert.equal(recheckEarlierRecipients(state), state);
        const old = structuredClone(current);
        old.confirmedChecks.australianClaims[0].at(-1)[1] = oldLabels[language];
        const pristine = structuredClone(old);
        const {australianClaims,...kept} = state.answers;
        const resumed = recheckEarlierRecipients(old);
        assert.deepEqual(resumed.answers,kept);
        assert.equal(resumed.confirmedChecks.australianClaims,undefined);
        assert.equal(recheckEarlierRecipients(resumed),resumed);
        assert.deepEqual(validateState(old,false,true,"en").answers,kept);
        assert.equal(validateState(old).confirmedChecks?.australianClaims,undefined);
        assert.throws(()=>validateState(old,true),/remaining questions/);
        assert.deepEqual(old,pristine);
        const notes = preserveAsNotes(p,old);
        assert.equal(recheckEarlierRecipients(notes),notes);
        assert.ok(JSON.stringify(notes.record).includes(oldLabels[language]));
        const paused = {...old,answers:{...old.answers,australianClaims:"Review this question"}};
        assert.equal(recheckEarlierRecipients(paused),paused);
        const other = structuredClone(old);
        other.confirmedChecks.australianClaims[0][0] = "en";
        assert.equal(recheckEarlierRecipients(other),other);
      }
    }
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = previous;
    clearWording();
  }
});

test("a future child in D.C. has a separate warning from the example about birth", async () => {
  const {usWillGuidance} = await import("../public/us-sources.js");
  const text = catalogs.get("fi")[usWillGuidance["US-DC"].familyChange];
  assert.match(text, /avioliitossa syntyi lapsi/);
  assert.match(text, /ei jätetä mitään mahdolliselle tulevalle lapsellesi/);
  assert.doesNotMatch(text, /mahdollisesti syntyvän lapsen/);
});

test("partner guidance covers couples living apart without changing the named gift", async () => {
  const {ordinaryWitnesses} = await import("../public/document.js");
  const {maineAuthoredFit} = await import("../public/procedures.js");
  for (const [language,witness,maine,name,recipient] of [
    ["et","abikaasa või partner","abikaasat, partnerit","abikaasa või partneri","abikaasale või partnerile {0}"],
    ["is","manneskja í parasambandi","hjónamaka, lífsförunaut","hjónamaka þíns eða lífsförunautar","lífsförunaut"],
  ]) {
    const copy = catalogs.get(language);
    assert.ok(copy[ordinaryWitnesses].includes(witness));
    assert.ok(copy[maineAuthoredFit].includes(maine));
    assert.ok(copy["What is your spouse or partner’s full legal name?"].includes(name));
    for (const region of ["ON","ENG","WLS"]) {
      const place = {country:region==="ON" ? "CA" : "GB",region};
      const state = fixture(place,{household:"Partner, then children"});
      const [,clause] = sections(profile(place),state.answers).find(([title])=>title==="Gifts of my remaining estate");
      const key = sourcePattern(clause);
      assert.ok(copy[key],region);
      assert.ok(copy[key].includes(recipient));
      assert.deepEqual(tokens(copy[key]),["{0}","{1}","{2}"]);
    }
  }
});

test("rechecking a family or claim question preserves the rest of a saved plan", async () => {
  const previous = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const [region,language,household,id,part,oldText] of [
      ...["ON","ENG","WLS"].map(r => [r,"is","Children first","familyFit",0,"Þú átt hvorki hjónamaka né sambúðarmaka og öll börnin þín eru á lífi."]),
      ["ON","is","Partner, then children","familyFit",1,"Enginn fyrrverandi maki er til staðar, enginn annar er þér háður um framfærslu og engin önnur krafa um framfærslu stangast á við fyrirætlanir þínar."],
      ["ON","is","Partner, then children","familyFit",1,"Þú átt engan fyrrverandi maka. Enginn annar reiðir sig á stuðning þinn, til dæmis fjárhagsaðstoð, umönnun eða húsnæði, og engin krafa um framfærslu stangast á við þessa tilhögun."],
      ...["ENG","WLS"].map(r => [r,"et","Partner, then children","englandWales",0,"Teil pole vara mujal, isegi mitte Šotimaal või Põhja-Iirimaal. Teil ei ole peatselt ees abiellumist ega tsiviilpartnerluse sõlmimist. Teil ei ole lahendamata nõudeid, mis on seotud endise elukaaslase, teie leibkonna liikme või inimesega, kes sõltub teie toetusest, näiteks rahalisest abist, hooldusest või eluasemest."]),
    ]) {
      await setLanguage(language,{remember:false});
      const place = {country:region==="ON" ? "CA" : "GB",region};
      const p = profile(place), state = fixture(place,{household});
      const q = questions(p,state.answers).find(x=>x.id===id), [card] = interviewCards(q,p,state.answers);
      const saved = recordedCard(card.title,card.options[0].label,card.lines);
      const current = {...state,confirmedChecks:{...state.confirmedChecks,[id]:[saved]}};
      assert.equal(recheckEarlierRecipients(current),current);
      assert.equal(recheckEarlierRecipients(state),state);
      const old = structuredClone(current);
      old.confirmedChecks[id][0][3+part][1] = oldText;
      const original = structuredClone(old);
      const resumed = recheckEarlierRecipients(old);
      const {[id]:answer,...remaining} = state.answers;
      assert.equal(answer,"Yes, all apply");
      assert.deepEqual(resumed.answers,remaining);
      assert.equal(resumed.confirmedChecks[id],undefined);
      assert.equal(recheckEarlierRecipients(resumed),resumed);
      assert.deepEqual(validateState(old,false,true,"en").answers,remaining);
      assert.deepEqual(validateState(resumed).answers,remaining);
      for (const v of [old,resumed]) assert.throws(()=>validateState(v,true),/remaining questions/);
      const response = readAnswer(q,answer,remaining);
      assert.equal(response.value,answer);
      const checked = {...resumed,answers:{...remaining,[id]:response.value},confirmedChecks:{...resumed.confirmedChecks,[id]:[saved]}};
      assert.deepEqual(validateState(checked,true).answers,state.answers);
      assert.equal(recheckEarlierRecipients(checked),checked);
      assert.deepEqual(old,original);
      const notes = preserveAsNotes(p,old);
      assert.equal(recheckEarlierRecipients(notes),notes);
      assert.ok(JSON.stringify(notes.record).includes(oldText));
      const paused = {...old,answers:{...old.answers,[id]:"Review this question"}};
      assert.equal(recheckEarlierRecipients(paused),paused);
      const other = structuredClone(old);
      other.confirmedChecks[id][0][0] = "en";
      assert.equal(recheckEarlierRecipients(other),other);
    }
    const one = fixture({country:"CA",region:"ON"});
    delete one.answers.familyFit;
    assert.throws(()=>validateState(one),/out-of-order/);
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = previous;
    clearWording();
  }
});

test("South Australian stepchild checks include both recognized relationship routes", () => {
  const place = {country:"AU",region:"SA"};
  const list = questions(profile(place),fixture(place).answers);
  const care = list.find(q => q.id === "saFamilyCare").prompt;
  const disability = list.find(q => q.id === "saVulnerableStepchild").prompt;
  const terms = {
    "cs": ["registrované partnerské vztahy", "vztahy neregistrované"],
    "da": ["registrerede parforhold", "uregistrerede parforhold"],
    "de": ["eingetragene Partnerschaften", "nicht eingetragene Partnerschaften"],
    "es": ["relaciones de pareja registradas", "las no registradas"],
    "et": ["registreeritud paarisuhteid", "registreerimata paarisuhteid"],
    "fi": ["rekisteröidyt parisuhteet", "rekisteröimättömät parisuhteet"],
    "fr": ["les unions enregistrées", "les unions non enregistrées"],
    "hr": ["registrirane partnerske veze", "neregistrirane veze"],
    "is": ["skráð parasambönd", "óskráð parasambönd"],
    "it": ["relazioni di coppia registrate", "quelle non registrate"],
    "mt": ["relazzjonijiet ta’ koppja rreġistrati", "dawk mhux irreġistrati"],
    "nb": ["registrerte parforhold", "uregistrerte parforhold"],
    "nl": ["geregistreerde partnerrelaties", "niet-geregistreerde partnerrelaties"],
    "pl": ["zarejestrowane związki partnerskie", "związki niezarejestrowane"],
    "pt": ["relações de casal registadas", "as não registadas"],
    "sk": ["registrované partnerské vzťahy", "neregistrované vzťahy"],
    "sv": ["registrerade parförhållanden", "oregistrerade parförhållanden"],
    "zh-Hans": ["已登记的伴侣关系", "符合法定条件的未登记伴侣关系"],
  };
  for (const [code,copy] of catalogs) {
    for (const key of [care,disability]) {
      for (const term of terms[code]) assert.ok(term && copy[key].includes(term),code + ": " + term);
    }
  }
});

test("only affected relationship confirmations reopen in a saved will", async () => {
  const prior = [
    ["da", "tidligere samlever", "tidligere samlever"],
    ["es", "expareja de hecho", "expareja de hecho"],
    ["et", "abikaasa või elukaaslase", "abikaasa või elukaaslase"],
    ["fi", "aviopuolisosi tai avopuolisosi", "aviopuolisosi tai avopuolisosi"],
    ["fr", "ancien partenaire de fait", null],
    ["hr", "bivšeg izvanbračnog partnera", "bivšeg izvanbračnog partnera"],
    ["is", "fyrrverandi sambúðarmaka", "fyrrverandi sambúðarmaka"],
    ["it", "ex convivente", "ex convivente"],
    ["nb", "tidligere samboer", "tidligere samboer"],
    ["nl", "samenwonende partner", "samenwonende partner"],
    ["pt", "antigo parceiro numa união de facto", null],
    ["sk", "s ktorou ste predtým žili v partnerskom spolužití", null],
    ["sv", "före detta make, maka eller sambo", "tidigare sambo"],
    ["zh-Hans", "前同居伴侣", "前同居伴侣"],
  ];
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  async function verify(language,country,region,oldParts,overrides={}) {
    await setLanguage(language,{remember:false});
    const place = {country,region}, p = profile(place);
    const state = fixture(place,overrides);
    const list = questions(p,state.answers);
    state.confirmedChecks ||= {};
    for (const [id] of oldParts) {
      const q = list.find(q=>q.id===id);
      const [card] = interviewCards(q,p,state.answers);
      state.confirmedChecks[id] = [recordedCard(card.title,card.options[0].label,card.lines)];
    }
    const current = structuredClone(state);
    assert.equal(recheckEarlierRecipients(current),current);
    assert.deepEqual(validateState(current,true).answers,state.answers);
    const expected = structuredClone(current);
    for (const [id,i,phrase] of oldParts) {
      if (phrase === null) continue;
      const part = state.confirmedChecks[id][0][i];
      assert.ok(Array.isArray(part) && !part[1].includes(phrase),id+" "+language);
      part[1] = phrase;
      assert.equal(state.answers[id],"Yes, all apply");
      delete expected.answers[id];
      delete expected.confirmedChecks[id];
    }
    const before = structuredClone(state);
    const resumed = recheckEarlierRecipients(state);
    assert.deepEqual(resumed,expected);
    assert.equal(recheckEarlierRecipients(resumed),resumed);
    for (const draft of [state,resumed]) {
      assert.deepEqual(validateState(draft,false,true,"en").answers,expected.answers);
      assert.throws(()=>validateState(draft,true),/remaining questions/);
    }
    const restored = structuredClone(resumed);
    for (const [id,,phrase] of oldParts) {
      if (phrase===null) continue;
      const q = list.find(q=>q.id===id);
      const response = readAnswer(q,current.answers[id],restored.answers);
      restored.answers[id] = response.value;
      restored.confirmedChecks[id] = current.confirmedChecks[id];
    }
    assert.deepEqual(validateState(restored,true).answers,current.answers);
    assert.equal(recheckEarlierRecipients(restored),restored);
    const notes = preserveAsNotes(p,state);
    assert.equal(recheckEarlierRecipients(notes),notes);
    // Omit only the language-specific confirmations under test.
    const missing = structuredClone(state);
    for (const [id] of oldParts) delete missing.confirmedChecks[id];
    const unconfirmed = {...missing.answers};
    for (const [id] of oldParts) delete unconfirmed[id];
    assert.deepEqual(recheckEarlierRecipients(missing).answers,unconfirmed);
    assert.deepEqual(validateState(missing,false,true).answers,unconfirmed);
    assert.throws(()=>validateState(missing,true),/remaining questions/);
    const other = structuredClone(state), refused = structuredClone(state);
    for (const [id] of oldParts) {
      other.confirmedChecks[id][0][0] = "en";
      refused.answers[id] = "Review this question";
    }
    assert.equal(recheckEarlierRecipients(other),other);
    assert.equal(recheckEarlierRecipients(refused),refused);
    assert.deepEqual(state,before);
  }
  try {
    // Partial contributions count even if the relative did not provide all support.
    for (const [code,phrase] of [
      ["pl", "zapewniali Ci utrzymanie"],
      ["da", "forsørgede dig"],
      ["es", "le haya cuidado o mantenido"],
      ["et", "teid ülal pidanud"],
      ["hr", "vas uzdržavali"],
      ["is", "sá þér farborða"],
      ["nb", "forsørget deg"],
    ]) await verify(code,"AU","SA",[["saFamilyCare",1,phrase],["saVulnerableStepchild",1,null]]);
    for (const [code,care,disability] of prior) {
      await verify(code,"AU","SA",[["saFamilyCare",1,care],["saVulnerableStepchild",1,disability]]);
      if (disability) await verify(code,"AU","SA",[["saFamilyCare",1,null],["saVulnerableStepchild",1,disability]]);
    }
    for (const region of Object.keys(regions.AU))
      await verify("et","AU",region,[["australianClaims",4,"teie abikaasa või elukaaslase lapsega teisest suhtest"]]);
    for (const region of Object.keys(regions.AU))
      await verify("mt","AU",region,[["australianClaims",4,"wild minn relazzjoni oħra tal-konjuġi, tas-sieħeb jew tas-sieħba tiegħek"]]);
    for (const region of ["ENG","WLS"])
      await verify("is","GB",region,[["familyFit",3,"Þú ert enn í sambandi við maka þinn eða skráðan sambúðarmaka."]],{household:"Partner, then children"});
    for (const country of Object.keys(markets)) {
      if (regions[country] || country === "SK" || !profile({country,region:""}).civil) continue;
      await verify("is",country,"",[["protectedShares",3,"Þú átt hvorki maka né skráðan sambúðarmaka"]]);
    }
    await verify("is","US","CA",[["caRegistered",1,"skráð sem sambúðarmakar hjá embætti ríkisritara Kaliforníu"]]);
    const ca = fixture({country:"US",region:"CA"});
    delete ca.answers.caBalance;
    assert.throws(()=>validateState(ca),/out-of-order/);
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = original;
    clearWording();
  }
});

test("residence belongs to the proposed executor and a substitute can take over for practical reasons", async () => {
  const {executorResidence, connecticutService} = await import("../public/executor-residence.js");
  const zh = catalogs.get("zh-Hans");
  const ia = zh[executorResidence(profile({country:"US",region:"IA"}))];
  assert.match(ia, /如果遗嘱执行人不是爱荷华州居民，.*共同履行职责.*正当理由.*单独履行职责.*只在需要时才接任/);
  assert.match(zh[connecticutService.instruction], /如果遗嘱执行人不是康涅狄格州居民，该执行人必须在任命生效前.*后任法官.*签署.*确认.*这两项手续/);
  const md = Object.keys(zh).find(k=>k.startsWith("Check your first choice and any backup for the person"));
  assert.match(zh[md], /如果人选不是马里兰州居民，该人选必须.*不可撤销/);
  for (const [code, trigger] of [
    ["pt", "não puder ou não quiser assumir ou continuar a exercer o cargo"],
    ["fr", "ne peut pas ou ne veut pas exercer ou continuer à exercer ces fonctions"],
  ]) {
    const rows = Object.entries(catalogs.get(code)).filter(([k]) =>
      k.startsWith("I appoint {0} as my executor. If {1}") && k.includes("My representative may"));
    assert.equal(rows.length, 1);
    const [key, text] = rows[0];
    assert.ok(text.includes(trigger));
    assert.deepEqual(tokens(text), tokens(key));
    assert.ok(text.indexOf("{1}") < text.indexOf(trigger) && text.indexOf(trigger) < text.indexOf("{2}"));
  }
});

test("local guides distinguish beneficiaries, appointments and relationship changes", async () => {
  const {usWillGuidance} = await import("../public/us-sources.js");
  const {executorResidence} = await import("../public/executor-residence.js");
  const ky = executorResidence(profile({country:"US",region:"KY"}));
  for (const [code,term] of [["et","määrata"],["nl","voor benoeming in aanmerking"],["mt","eliġibbli"],["is","skipa megi"]])
    assert.ok(catalogs.get(code)[ky].includes(term));
  for (const key of ["US-HI","US-NJ"]) {
    const line = usWillGuidance[key].familyChange;
    assert.match(catalogs.get("et")[line],/mõnda neist õigussuhetest/);
    assert.match(catalogs.get("is")[line],/einhvers þessara sambanda/);
  }
  const et = catalogs.get("et"), fr = catalogs.get("fr");
  const ohio = Object.keys(et).find(k => k.startsWith("Tell a beneficiary who holds this will"));
  const maine = Object.keys(fr).find(k => k.includes("Under Maine section 2-608"));
  assert.match(et[ohio],/testamendis nimetatud soodustatud isik/);
  assert.match(fr[maine],/legs du reliquat/);
  assert.match(fr[maine],/l’acte qui le confère ne prévoit aucune attribution valable/);
});

test("The Ohio guide keeps a full year of knowledge distinct from a deadline within the year", () => {
  const lines=after(profile({country:"US",region:"OH"})).filter(s=>s.startsWith("Tell a beneficiary who holds"));
  assert.equal(lines.length,1);
  const [source]=lines;
  assert.ok(source.includes("knows of the will for one year after your death"));
  assert.ok(source.includes("within that year"));
  const knowledge={
    cs:"o ní ví po dobu jednoho roku po vaší smrti",
    da:"i et år efter din død kender til testamentet",
    de:"das ganze Jahr nach Ihrem Tod hindurch von dem Testament weiß",
    es:"sepa de la existencia del testamento durante un año después de su muerte",
    et:"on olnud terve aasta pärast teie surma testamendist teadlik",
    fi:"tietää testamentista kuolemaasi seuraavan vuoden ajan",
    fr:"connaît l'existence du testament pendant une année après le décès du testateur",
    hr:"za postojanje oporuke zna tijekom cijele godine nakon vaše smrti",
    is:"veit af erfðaskránni í eitt ár frá andláti þínu",
    it:"conosce l’esistenza del testamento per un anno dopo la tua morte",
    mt:"jkun ilu jaf bit-testment għal sena minn mewtek",
    nb:"i ett år etter din død kjenner til testamentet",
    nl:"gedurende een jaar na uw overlijden van het testament weet",
    pl:"przez rok po Twojej śmierci wie o testamencie",
    pt:"conheça a existência do testamento durante um ano após a sua morte",
    sk:"o závete vie po celý rok po vašej smrti",
    sv:"har känt till testamentet i ett år efter din död",
    "zh-Hans":"在您去世后持续一年知悉遗嘱"
  };
  assert.deepEqual([...catalogs.keys()].sort(),Object.keys(knowledge).sort());
  for (const [lang,catalog] of catalogs) {
    const text=catalog[source];
    assert.equal(text.split(knowledge[lang]).length,2,lang);
    assert.ok(text.includes("2107.10"),lang);
  }
  assert.ok(catalogs.get("de")[source].includes("innerhalb dieses Jahres"));
  assert.ok(catalogs.get("sk")[source].includes("v priebehu tohto roka"));
});

test("Ontario distinguishes spouses for family property from the wider support definition in every translation", () => {
  const terms = {
    cs:"po rozvodu", da:"fraskilt", de:"geschiedene Ehegatten", es:"excónyuges", et:"lahutatud",
    fi:"avioeron", fr:"ex-époux", hr:"nakon razvoda", is:"hjónaskilnað", it:"dopo il divorzio",
    mt:"wara d-divorzju", nb:"fraskilt", nl:"na echtscheiding", pl:"po rozwodzie",
    pt:"após o divórcio", sk:"po rozvode", sv:"efter skilsmässa", "zh-Hans":"离婚后的前配偶",
  };
  const key=Object.keys(catalogs.get("de")).find(k=>k.startsWith("A surviving married spouse may"));
  assert.equal(Object.keys(terms).length,catalogs.size);
  for(const [language,catalog] of catalogs) {
    const text = catalog[key];
    assert.ok(text.includes(terms[language]),language);
    assert.match(text,/57.*58/u,language);
  }
});

test("earlier organization terms reopen an item without reopening a cash gift", () => {
  const saved = fixture({country:"CA",region:"ON"},{
    orgGift1:"Give money",orgName1:"Meadow Arts Guild",orgAmount1:"735",
    orgGift2:"Give an item",orgName2:"Birch Music Society",orgItem2:"amber violin",
  });
  const previous = "The gift is an unrestricted, fixed sum or one item that belongs to you alone and is free of any loan or security interest. If the item is no longer yours, there is no replacement except as required by law.";
  const current = structuredClone(saved);
  for (const id of ["orgTerms1","orgTerms2"]) {
    const card = saved.confirmedChecks[id][0];
    assert.match(card[3],/loan used to buy the item must be fully repaid.*free of security interests/);
    card[3] = previous;
  }
  const {orgTerms2,...expected} = saved.answers;
  assert.equal(orgTerms2,"I’ve checked");
  assert.deepEqual(recheckEarlierRecipients(saved).answers,expected);
  assert.throws(()=>validateState(saved,true),/complete the remaining questions/);
  saved.confirmedChecks.orgTerms2 = current.confirmedChecks.orgTerms2;
  assert.equal(recheckEarlierRecipients(saved),saved);
  assert.deepEqual(validateState(saved,true).answers,current.answers);
});

test("older organization item checks reopen once without attributing a language or erasing a cash gift", () => {
  const place={country:"CA",region:"ON"}, p=profile(place);
  const earlier=fixture(place,{
    orgGift1:"Give money", orgAmount1:"735", orgName1:"Meadow Arts Guild",orgTerms1:"I’ve checked",
    orgGift2:"Give an item", orgName2:"Birch Music Society", orgItem2:"amber violin",orgTerms2:"I’ve checked",
  });
  assert.ok(earlier.confirmedChecks.orgTerms2);
  delete earlier.confirmedChecks.orgTerms2;
  const reopened=recheckEarlierRecipients(earlier);
  const {orgTerms2,...other}=earlier.answers;
  assert.equal(orgTerms2,"I’ve checked");
  assert.deepEqual(reopened.answers,other);
  assert.equal(recheckEarlierRecipients(reopened),reopened);
  assert.deepEqual(validateState(earlier,false,true).answers,other);
  assert.deepEqual(validateState(earlier,false).answers,other);
  assert.throws(()=>validateState(earlier,true),/complete the remaining questions/);
  assert.throws(()=>validateState(earlier,true,true),/complete the remaining questions/);
  assert.throws(()=>validateState(reopened,true),/complete the remaining questions/);
  const terms=questions(p,other).find(q=>q.id==="orgTerms2");
  const [card]=interviewCards(terms,p,other);
  const fresh={...earlier,confirmedChecks:{...earlier.confirmedChecks,orgTerms2:[recordedCard(card.title,card.options[0].label,card.lines)]}};
  assert.equal(recheckEarlierRecipients(fresh),fresh);
  assert.deepEqual(validateState(fresh,true,true),fresh);
  const unrelated={...earlier,confirmedChecks:{...earlier.confirmedChecks,orgTerms2:[["en","Some other question","Yes"]]}};
  assert.deepEqual(recheckEarlierRecipients(unrelated).answers,other);
  const notes=preserveAsNotes(p,earlier);
  assert.equal(recheckEarlierRecipients(notes),notes);
  const deferred={...earlier,answers:{...earlier.answers,orgTerms2:"For professional review"}};
  assert.equal(recheckEarlierRecipients(deferred),deferred);
});

test("returning clients recheck the specific earlier estate, trust land and notary wording across language changes", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  t.after(async()=>{await setLanguage("en",{remember:false});clearWording();});
  for (const [country,region,lang,id,part,line,old,missing] of [
    ["CA","BC","pt","estateScope",1,1,"Existe desacordo sobre quem deve apoiar.",true],
    ["CA","BC","pt","estateScope",1,1,"Há desacordo quanto às pessoas que tem a obrigação de sustentar.",true],
    ["CA","BC","fr","estateScope",1,1,"Il y a un désaccord sur les personnes aux besoins desquelles vous devez subvenir.",true],
    ["CA","BC","zh-Hans","estateScope",1,1,"关于您必须扶养的人存在争议。",true],
    ["US","TX","et","localLaw",0,0,"Valitud osariik: Texas. Näiteks maa, mille omandiõigust USA föderaalvalitsus hoiab usaldusomandina USA põlisrahva hõimu või sinna kuuluva üksikisiku kasuks, või muu vara, mille pärimine ei käi valitud osariigi õiguse järgi.",false],
    ["PT","","zh-Hans","officialMeeting",0,1,"您可以亲自向葡萄牙国际遗嘱授权公证人及两名合格见证人共同声明并签署此遗嘱。",true],
  ]) {
    const place={country,region}, p=profile(place);
    await setLanguage("en",{remember:false});
    const state=fixture(place);
    const q=questions(p,state.answers).find(q=>q.id===id);
    const cards=interviewCards(q,p,state.answers);
    const record=card=>recordedCard(card.title,card.options.find(o=>o.value===state.answers[id]).label,card.lines);
    const shown=cards.map(record);
    await setLanguage(lang,{remember:false});
    shown[part]=record(cards[part]);
    const current=structuredClone(state);
    current.confirmedChecks[id]=shown;
    if(id==="estateScope") current.confirmedChecks.firstInstrument=id;
    const stale=structuredClone(current);
    const text=stale.confirmedChecks[id][part][3+line];
    assert.ok(Array.isArray(text) && text[1]!==old);
    text[1]=old;
    const absent=structuredClone(current);
    delete absent.confirmedChecks[id];
    const expected={...state.answers};
    delete expected[id];
    if(id==="estateScope") {
      delete expected.firstInstrument;
      const independent=structuredClone(stale);
      independent.confirmedChecks.firstInstrument=[record(interviewCards(questions(p,state.answers).find(q=>q.id==="firstInstrument"),p,state.answers)[0])];
      assert.equal(recheckEarlierRecipients(independent).answers.firstInstrument,state.answers.firstInstrument);
    }
    await setLanguage("fr",{remember:false});
    assert.deepEqual(validateState(current,true).answers,state.answers);
    assert.equal(recheckEarlierRecipients(current),current);
    if(!missing)assert.deepEqual(validateState(absent,true).answers,state.answers);
    for(const draft of missing ? [stale,absent] : [stale]) {
      const original=structuredClone(draft);
      const resumed=recheckEarlierRecipients(draft);
      assert.deepEqual(resumed.answers,expected);
      assert.equal(resumed.confirmedChecks?.[id],undefined);
      if(id==="estateScope")assert.equal(resumed.confirmedChecks.firstInstrument,undefined);
      assert.deepEqual(validateState(draft,false,true).answers,expected);
      assert.deepEqual(validateState(resumed).answers,expected);
      assert.throws(()=>validateState(draft,true),/remaining questions/);
      assert.throws(()=>validateState(resumed,true),/remaining questions/);
      const notes=preserveAsNotes(p,draft);
      assert.equal(recheckEarlierRecipients(notes),notes);
      if(draft===stale)assert.ok(JSON.stringify(notes.record).includes(old));
      assert.deepEqual(draft,original);
    }
    if(id==="estateScope") {
      const legacy=structuredClone(absent);
      legacy.answers.scope=legacy.answers.estateScope;
      delete legacy.answers.businessOwnership;
      delete legacy.answers.estateScope;
      assert.deepEqual(validateState(legacy,false,true).answers,expected);
      assert.throws(()=>validateState(legacy,true,true),/remaining questions/);
    }
  }
});

test("unrecorded confirmations reopen only for affected earlier interviews", () => {
  for (const [country,region,overrides,stale] of [
    ["CA","ON",{household:"Partner, then children"},["familyFit","familyMeaning","supportCheck","assetCheck"]],
    ["CA","QC",{},["adultResidueRecipients","quebecCareRecipients","quebecTerms","intent","assetCheck","supportCheck"]],
    ["CA","ON",{household:"Children first"},["familyMeaning","supportCheck","assetCheck"]],
    ["US","IL",{},["adultResidueRecipients","usExecutorQualification","intent","supportCheck","assetCheck"]],
    ["GB","ENG",{household:"Partner, then children"},["familyFit","familyTermsGB","guardianGB","supportCheck","assetCheck","declinedGiftGB","englandWales"]],
    ["GB","WLS",{household:"Children first"},["familyTermsGB","guardianGB","supportCheck","assetCheck","declinedGiftGB","englandWales"]],
    ["US","CA",{},["caRegistered","caDescendantShares","courtPowerOfAppointment","assetCheck"]],
    ["AU","SA",{},["adultResidueRecipients","australianClaims","saFamilyCare","saVulnerableStepchild","intent","assetCheck","supportCheck"]],
    ["AU","NSW",{},["adultResidueRecipients","australianClaims","intent","assetCheck","supportCheck"]],
    ["SK","",{},["slovakHeir","assetCheck","supportCheck"]],
    ["MT","",{priorWill:"Yes"},["protectedShares","priorJointWill","assetCheck","supportCheck","officialMeeting"]],
    ["MT","",{priorWill:"No"},["protectedShares","assetCheck","supportCheck","officialMeeting"]],
    ["FI","",{},["protectedShares","priorSpouseHeirs","assetCheck","supportCheck"]],
    ["SE","",{},["protectedShares","priorSpouseHeirs","assetCheck","supportCheck"]],
  ]) {
    const state = fixture({country,region},overrides);
    const {confirmedChecks,...old} = state;
    const before = structuredClone(old);
    const expected = {...old.answers};
    for (const id of ["estateScope","firstInstrument","recipientsCheck",...stale]) {
      assert.equal(expected[id],"Yes, all apply");
      if (id!=="firstInstrument") assert.ok(confirmedChecks[id]?.length);
      delete expected[id];
    }
    assert.equal(recheckEarlierRecipients(state),state);
    assert.deepEqual(validateState(state,true),state);
    const reopened = recheckEarlierRecipients(old);
    assert.deepEqual(reopened.answers,expected);
    assert.equal(recheckEarlierRecipients(reopened),reopened);
    for (const variant of [old,{...old,confirmedChecks:{recipientsCheck:[]}},reopened]) {
      assert.deepEqual(validateState(variant,false,true,"fr").answers,expected);
      assert.throws(()=>validateState(variant,true),/remaining questions/);
    }
    const notes = preserveAsNotes(profile(state.place),old);
    assert.equal(recheckEarlierRecipients(notes),notes);
    assert.deepEqual(old,before);
  }
});

test("unrecorded keepsake terms after notes or a court form reopen without affecting cash gifts", () => {
  for (const [country,region,menu] of [["CA","ON",personal],["US","TX",finishForm]]) {
    const state = fixture({country,region},{
      extra:cash,extraRecipient:"Maya White",extraAmount:"300",extraAfter:menu,
      noteTopic1:finishNotes,formNotes:personal,afterPersonal:item,afterCourt:item,
      extraItem2:"silver ring",extraRecipient2:"Maya Blue",extraAfter2:doneGifts,
    });
    assert.deepEqual(validateState(state,true),state);
    const missing = structuredClone(state);
    delete missing.confirmedChecks.extraFit2;
    const {extraFit2,...other} = state.answers;
    assert.equal(extraFit2,"Yes, that fits");
    assert.equal(other.extraFit,"Yes, that fits");
    assert.equal(other.extraAfter,menu);
    assert.deepEqual(recheckEarlierRecipients(missing).answers,other);
    assert.deepEqual(validateState(missing,false,true).answers,other);
    assert.throws(()=>validateState(missing,true),/remaining questions/);
    const keys = Object.keys(missing.answers);
    const throughTerms = keys.slice(0,keys.indexOf("extraFit2")+1);
    const partial = {...missing,answers:Object.fromEntries(throughTerms.map(id=>[id,missing.answers[id]]))};
    assert.equal(partial.answers.extraItem2,undefined);
    assert.deepEqual(validateState(partial,false,true).answers,
      Object.fromEntries(throughTerms.slice(0,-1).map(id=>[id,missing.answers[id]])));
  }
});

test("Polish keepsake proceeds are reconfirmed independently of cash and the current language", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  try {
    const place={country:"CA",region:"ON"};
    await setLanguage("pl",{remember:false});
    const state=fixture(place,{
      extra:cash,extraAmount:"120",extraRecipient:"Jesse Hall",extraAfter:item,
      extraItem2:"blue cello",extraRecipient2:"Lane Green",extraAfter2:doneGifts,
    });
    const {extraFit2,...rest}=state.answers;
    assert.equal(extraFit2,"Yes, that fits");
    const old=structuredClone(state);
    const terms=old.confirmedChecks.extraFit2[1];
    const line=terms.find(v=>Array.isArray(v)&&v[0].startsWith("If you no longer own the item at your death"));
    assert.match(line[1],/jakie przysługują mu zgodnie z prawem/);
    line[1]=line[1].replace("jakie przysługują mu zgodnie z prawem","jakie ustawa przyznaje mu");
    await setLanguage("en",{remember:false});
    assert.equal(recheckEarlierRecipients(state),state);
    assert.deepEqual(validateState(state,true).answers,state.answers);
    assert.deepEqual(recheckEarlierRecipients(old).answers,rest);
    assert.deepEqual(validateState(old,false,true).answers,rest);
    assert.throws(()=>validateState(old,true),/remaining questions/);
    const notes=preserveAsNotes(profile(place),old);
    assert.equal(recheckEarlierRecipients(notes),notes);
    assert.ok(JSON.stringify(notes.record).includes("jakie ustawa przyznaje mu"));
  } finally {
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

test("one answer covers every listed claim or both family requirements after a language switch", async t => {
  t.mock.method(globalThis,"fetch",async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  t.after(async () => {await setLanguage("en",{remember:false});clearWording();});
  for (const [lang,id,earlier] of [
    ["da", "saFamilyCare", "Har du udelukket et krav fra en forælder"],
    ["de", "saFamilyCare", "Haben Sie Ansprüche von Elternteilen"],
    ["es", "saFamilyCare", "¿Ha descartado una reclamación de un padre"],
    ["et", "saFamilyCare", "Kas olete välistanud nõude, mille võiks"],
    ["fi", "saFamilyCare", "Oletko sulkenut pois vanhempasi, sisaruksesi"],
    ["fr", "saFamilyCare", "Avez-vous écarté la possibilité que votre père"],
    ["is", "saFamilyCare", "Hefurðu útilokað kröfu foreldris"],
    ["it", "saFamilyCare", "Hai escluso la possibilità che un genitore"],
    ["mt", "saFamilyCare", "talba minn dak il-wild"],
    ["nb", "saFamilyCare", "Har du utelukket krav fra en forelder"],
    ["nl", "saFamilyCare", "Hebt u uitgesloten dat een van uw ouders"],
    ["pt", "saFamilyCare", "Excluiu a possibilidade de um pedido de um dos seus pais"],
    ["sv", "saFamilyCare", "Har du uteslutit ett anspråk från en förälder"],
    ["zh-Hans", "saFamilyCare", "您是否已排除照顾过您"],
    ["es", "txFamilyScope", "fallecido? ¿Puede incluir en las tablas"],
    ["fr", "txFamilyScope", "enfants décédés ? Pouvez-vous inscrire"],
    ["it", "txFamilyScope", "deceduti? Puoi riportare"],
    ["nl", "txFamilyScope", "nog leeft? Kunt u al uw kinderen"],
    ["pt", "txFamilyScope", "falecido? Consegue indicar"],
    ["zh-Hans", "txFamilyScope", "（即您的孙辈）？您能否"],
  ]) {
    const texas = id === "txFamilyScope";
    const place = texas ? {country:"US",region:"TX"} : {country:"AU",region:"SA"};
    await setLanguage(lang,{remember:false});
    const state = fixture(place,texas ? {descendants:"I have children or grandchildren"} : {});
    const [[recorded,[,title]]] = state.confirmedChecks[id];
    assert.equal(recorded,lang);
    assert.equal(title.match(/[?？]/g)?.length,1,lang);
    const old = withEarlierWording(state,id,title,earlier);
    const {[id]:answer,...remaining} = state.answers;
    assert.equal(answer,"Yes, all apply");
    await setLanguage("en",{remember:false});
    assert.equal(recheckEarlierRecipients(state),state);
    const reopened = recheckEarlierRecipients(old);
    assert.deepEqual(reopened.answers,remaining);
    assert.equal(recheckEarlierRecipients(reopened),reopened);
    assert.deepEqual(validateState(old,false,true).answers,remaining);
    assert.throws(()=>validateState(old,true,true),/remaining questions/);
    const notes = preserveAsNotes(profile(place),old);
    assert.equal(recheckEarlierRecipients(notes),notes);
    assert.ok(JSON.stringify(notes.record).includes(earlier));
  }
});

test("probate, notary custody and additional gifts retain the intended actor and timing", () => {
  const phrase = (code,start) => Object.entries(catalogs.get(code)).find(([k])=>k.startsWith(start))[1];
  assert.match(phrase("sv","Keep the signed original. To prove this will at probate"),/prövningen efter din död.*två behöriga vittnen/);
  assert.match(phrase("it","The notary keeps the original and reports"),/Conserva tu una copia.*una persona di tua fiducia/);
  assert.match(phrase("fr","Where the form supports separate gifts"),/répéter ces étapes.*jusqu’à.*espace limité/);
  assert.match(phrase("zh-Hans","Where the form supports separate gifts"),/重复这些步骤.*篇幅有限/);
  assert.match(phrase("zh-Hans","Are all your children living, and do you"),/都健在，且.*一至七人/);
  for (const lang of ["fr","es","is","mt"])
    assert.equal(phrase(lang,"Have you checked the recipient and do").match(/\?/g)?.length,1);
});

test("survival follows the maker’s death in the family, owner and gift checks recorded before a language switch", async t => {
  t.mock.method(globalThis,"fetch",async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  t.after(async () => {await setLanguage("en",{remember:false});clearWording();});
  const gift={extra:item,extraItem:"silver ring",extraRecipient:"Robin Smith",extraAfter:doneGifts};
  for (const [lang,country,region,answers,id,now,then] of [
    ["nl","GB","WLS",{household:"Children first"},"familyTermsGB","Elk kind dat na uw overlijden nog leeft","Elk kind dat u overleeft"],
    ["de","GB","ENG",{household:"Partner, then children"},"familyTermsGB","hinterlässt Nachkommen, die nach Ihrem Tod noch leben","hinterlässt Nachkommen, die Sie überleben"],
    ["es","GB","ENG",{household:"Children first"},"familyTermsGB","descendientes que le sobrevivan a usted,","descendientes que le sobrevivan,"],
    ["pt","GB","WLS",{household:"Partner, then children"},"familyTermsGB","descendentes que lhe sobrevivam a si,","descendentes que lhe sobrevivam,"],
    ["nl","CA","ON",{},"assetCheck","Een mede-eigenaar die na uw overlijden nog leeft","Een mede-eigenaar die u overleeft"],
    ["de","US","CA",{},"caDescendantShares","Nachkommen hinterlässt, die nach Ihrem Tod noch leben","Nachkommen hinterlässt, die Sie überleben"],
    ["es","US","CA",{},"caDescendantShares","que haya dejado descendientes que le sobrevivan a usted","que haya dejado descendientes vivos"],
    ["pt","US","CA",{},"caDescendantShares","que deixe descendentes que lhe sobrevivam a si","que deixe descendentes sobrevivos"],
    ["de","US","TX",{descendants:"I have children or grandchildren"},"txFamilyScope","Kinder, die nach Ihrem Tod noch mindestens 30 Tage leben","Kinder, die Sie um mindestens 30 Tage überleben"],
    ["nl","CA","ON",gift,"extraFit","volwassene die na uw overlijden nog leeft","volwassene die u overleeft"],
    ["es","PL","",gift,"extraFit","adulto independiente que le sobreviva a usted.","adulto independiente que le sobreviva."],
    ["pt","PL","",gift,"extraFit","pessoa adulta independente que lhe sobreviva a si.","pessoa adulta independente que lhe sobreviva."],
  ]) {
    const place={country,region};
    await setLanguage(lang,{remember:false});
    const state=fixture(place,answers);
    const earlier=withEarlierWording(state,id,now,then);
    const {[id]:confirmed,...rest}=state.answers;
    assert.ok(confirmed,id);
    await setLanguage("en",{remember:false});
    assert.equal(recheckEarlierRecipients(state),state);
    const changed=recheckEarlierRecipients(earlier);
    assert.deepEqual(changed.answers,rest,id);
    assert.deepEqual(validateState(earlier,false,true).answers,rest,id);
    assert.throws(()=>validateState(earlier,true),/remaining questions/);
    assert.equal(recheckEarlierRecipients(changed),changed);
    const notes=preserveAsNotes(profile(place),earlier);
    assert.equal(recheckEarlierRecipients(notes),notes);
    assert.ok(JSON.stringify(notes.record).includes(then),id);
  }
});

test("refusing a share preserves the backup’s survival test and Singapore guidance identifies the executor", () => {
  const key=start=>Object.keys(catalogs.get("fi")).find(k=>k.startsWith(start));
  const refused=key("If your first beneficiary validly refuses part or all");
  const filing=key("If your executor applies for probate in Singapore");
  assert.match(catalogs.get("fi")[refused],/varasaaja elää vähintään 30 päivää kuolemasi jälkeen/);
  assert.match(catalogs.get("pt")[refused],/lhe sobreviva a si por pelo menos 30 dias/);
  assert.match(catalogs.get("is")[filing],/þú tilnefnir í erfðaskránni/);
  assert.match(catalogs.get("da")[filing],/du har udpeget i testamentet/);
  const home=catalogs.get("es")[key("The optional gift in section 3.1")];
  assert.match(home,/sigan vivas 30 días.*ninguna de esas personas sigue viva al cumplirse esos 30 días.*sección 2/);
  for (const [locale,catalog] of catalogs) {
    assert.match(catalog[refused],/30/,locale);
    assert.match(catalog[filing],/Probate eService/,locale);
  }
});

test("formal service and the survival period distinguish the nominee, the agent and the individual donee", async () => {
  const {usWillGuidance} = await import("../public/us-sources.js");
  const {periodClause} = await import("../public/survival.js");
  const md = usWillGuidance["US-MD"].executor;
  const survival = "This will requires each individual receiving a gift to outlive you by at least 30 days. This condition does not apply to organizations.";
  assert.match(md, /Register of Wills.*Maryland resident.*formal service.*nominee’s behalf/);
  assert.match(periodClause, /An individual must survive me by at least 30 days/);
  for (const [lang, map] of catalogs) {
    assert.match(map[md], /Register of Wills/, lang);
    assert.match(map[survival], /30/, lang);
  }
  assert.match(catalogs.get("fr")[survival], /personne physique.*ne s’applique pas aux organismes/);
  assert.match(catalogs.get("it")[survival], /persona fisica.*non si applica alle organizzazioni/);
});

test("earlier translated choices reappear only when they affect an actual organization or pet transfer", async t => {
  const {transfer,practical} = await import("../public/planning.js");
  const fetchBefore = globalThis.fetch;
  globalThis.fetch = async path => ({ok:true,json:async()=>catalogs.get(path.split("/").pop().split(".")[0])});
  t.after(async () => {await setLanguage("en",{remember:false}); globalThis.fetch=fetchBefore;});
  const org = {orgGift1:"Give money",orgAmount1:"390",orgName1:"River Arts Guild",orgTerms1:"I’ve checked"};
  const place = {country:"US",region:"IA"};
  await setLanguage("fr",{remember:false});
  const active = fixture(place,org);
  const q = questions(profile(place),active.answers).find(q=>q.id==="surviveThirty");
  const [card] = interviewCards(q,profile(place),active.answers);
  const selected = card.options.find(x=>x.value===active.answers.surviveThirty);
  active.confirmedChecks.surviveThirty=[recordedCard(card.title,selected.label,card.lines)];
  const old = structuredClone(active);
  old.confirmedChecks.surviveThirty[0][1]=["Should each person have to live 30 days after you to inherit?","Souhaitez-vous que chaque bénéficiaire doive vous survivre au moins 30 jours pour hériter ?"];
  assert.equal(recheckEarlierRecipients(active),active);
  const personal = fixture(place);
  personal.confirmedChecks.surviveThirty=old.confirmedChecks.surviveThirty;
  assert.equal(recheckEarlierRecipients(personal),personal);
  await setLanguage("en",{remember:false});
  const {surviveThirty,...others} = active.answers;
  assert.equal(surviveThirty,"Yes, all apply");
  assert.deepEqual(recheckEarlierRecipients(old).answers,others);
  for (const [lang,current,earlier] of [
    ["cs","všech mých domácích mazlíčků","všech mých domácích zvířat"],
    ["mt","s-sjieda tal-annimali kollha li nżomm biex jagħmluli kumpanija","s-sjieda tal-annimali domestiċi kollha tiegħi"],
  ]) {
    await setLanguage(lang,{remember:false});
    const ca = {country:"CA",region:"ON"};
    const details = {pets:"Yes",petNames:"Ash",petCarer:"Cora Linn",petBackup:"Eli Park",petCare:"Carrier in hall",petPlan:transfer};
    const state = fixture(ca,details);
    const notes = fixture(ca,{...details,petPlan:practical});
    const previous = withEarlierWording(state,"petPlan",current,earlier);
    await setLanguage("en",{remember:false});
    const {petPlan,...rest}=state.answers;
    assert.equal(petPlan,transfer);
    assert.deepEqual(recheckEarlierRecipients(previous).answers,rest);
    assert.equal(recheckEarlierRecipients(state),state);
    assert.equal(recheckEarlierRecipients(notes),notes);
  }
});

test("family guidance covers future benefits and distinguishes naming from making a provision", async () => {
  const {helpFor} = await import("../public/interview-help.js");
  const {usWillGuidance} = await import("../public/us-sources.js");
  const help = helpFor("familyRights", profile({country:"US",region:"WA"}));
  const guidance = usWillGuidance["US-WA"].familyChange;
  assert.match(help, /benefits someone receives now or may need later/);
  assert.match(guidance, /any role.*future spouse or domestic partner counts as naming/);
  assert.match(guidance, /heirs or family does not name them/);
  assert.match(guidance, /nominal gift alone does not provide for them/);
  for (const [code, messages] of catalogs) {
    assert.ok(messages[help]?.length, code);
    assert.ok(messages[guidance]?.length, code);
  }
  assert.match(catalogs.get("it")[help], /riceve oggi.*bisogno in futuro/);
  assert.match(catalogs.get("nb")[guidance], /navngitt.*fremtidig ektefelle.*symbolsk gave/);
});

test("keepsake help distinguishes purchase borrowing from collateral and probate advice names the court", async () => {
  const {helpFor} = await import("../public/interview-help.js");
  const {ctChoices} = await import("../public/estate-planning.js");
  const place = profile({country:"US",region:"CT"});
  const definition = helpFor("keepsakeDefinition", place);
  const sale = ctChoices.find(choice => choice.id === "ctSale");
  assert.match(definition, /own alone.*loan used to buy it must be fully repaid.*must not secure any debt/);
  assert.match(sale.detail, /may require prior probate court approval/);
  for (const [code, messages] of catalogs) {
    assert.ok(messages[definition]?.length, code);
    assert.ok(messages[sale.detail]?.length, code);
  }
  const dutch = catalogs.get("nl");
  assert.match(dutch[definition], /leningen voor de aankoop.*afgelost.*onderpand/);
  assert.match(dutch[sale.detail], /voorafgaande toestemming.*nalatenschap.*Probate Court.*nodig zijn/);
});

test("the item question and car example distinguish purchase loans from collateral", async t => {
  const place = {country:"CA",region:"ON"}, p = profile(place);
  const doc = fixture(place,{extra:item,extraItem:"blue cello",extraRecipient:"Lane Green",
    extraAfter:cash,extraAmount2:"500",extraRecipient2:"Sam Lowry",extraAfter2:doneGifts});
  const q = questions(p,doc.answers).find(q=>q.id==="extraFit");
  const [card] = interviewCards(q,p,doc.answers);
  const help = currentHelp(q,card);
  assert.match(help,/paid for and any loan to buy it has been repaid.*secures a debt/);
  assert.match(card.lines[0],/Any loan used to buy it has been repaid.*doesn’t secure any debt/);
  const previous = "It’s one physical item you own by yourself, with no loan against it.";
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../public"+url,import.meta.url),"utf8"))}));
  try {
    for (const lang of Object.keys(languages)) {
      await setLanguage(lang,{remember:false});
      const fresh = fixture(place,doc.answers);
      const prior = structuredClone(fresh);
      const saved = prior.confirmedChecks.extraFit[0];
      assert.equal(display(help),lang==="en"?help:catalogs.get(lang)[help]);
      assert.equal(display(card.lines[0]),lang==="en"?card.lines[0]:catalogs.get(lang)[card.lines[0]]);
      if (lang==="fr") {
        assert.match(display(help),/tout emprunt pour l’acheter a été intégralement remboursé.*garantit une dette/);
        assert.match(display(card.lines[0]),/Tout emprunt pour l’acheter a été intégralement remboursé.*ne garantit aucune dette/);
      }
      saved[3] = lang==="en" ? previous : [previous, "Ancienne formulation"];
      await setLanguage(lang==="en"?"fr":"en",{remember:false});
      const {extraFit,...other} = doc.answers;
      assert.equal(recheckEarlierRecipients(fresh),fresh,lang);
      assert.deepEqual(validateState(fresh,true).answers,doc.answers,lang);
      const reopened = recheckEarlierRecipients(prior);
      assert.deepEqual(reopened.answers,other,lang);
      assert.equal(reopened.confirmedChecks.extraFit,undefined);
      assert.deepEqual(reopened.confirmedChecks.extraFit2,fresh.confirmedChecks.extraFit2);
      assert.throws(()=>validateState(prior,true),/complete the remaining questions/);
      assert.deepEqual(validateState(prior,false).answers,other,lang);
    }
  } finally { await setLanguage("en",{remember:false}); }
});

test("the earlier loan wording in a recorded item confirmation reopens that question", async t => {
  const place={country:"CA",region:"ON"},p=profile(place);
  const original=fixture(place,{extra:item,extraItem:"blue cello",extraRecipient:"Lane Green"});
  const q=questions(p,original.answers).find(q=>q.id==="extraFit");
  const earlier={
    cs:"Jde o jediný hmotný předmět, který vlastníte pouze vy a který neslouží jako zajištění žádné půjčky.",
    hr:"To je jedan fizički predmet u vašem isključivom vlasništvu koji nije dan kao osiguranje zajma.",
    pl:"To jeden przedmiot materialny, którego jesteś wyłącznym właścicielem i który nie stanowi zabezpieczenia żadnej pożyczki.",
    sk:"Ide o jediný hmotný predmet, ktorý vlastníte výlučne vy a ktorý nie je zábezpekou za žiadnu pôžičku.",
    "zh-Hans":"这是一件您单独拥有、且未用作任何贷款担保的实物。",
  };
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../public"+url,import.meta.url),"utf8"))}));
  try {
    for(const [language,old] of Object.entries(earlier)) {
      await setLanguage(language,{remember:false});
      const cards=interviewCards(q,p,original.answers);
      const saved=cards.map(card=>recordedCard(card.title,card.options[0].label,card.lines));
      const fresh={...original,confirmedChecks:{...original.confirmedChecks,extraFit:saved}};
      assert.equal(recheckEarlierRecipients(fresh),fresh);
      const prior=structuredClone(fresh);
      const line=prior.confirmedChecks.extraFit[0][3];
      assert.notEqual(line[1],old);
      line[1]=old;
      await setLanguage("en",{remember:false});
      const {extraFit,...rest}=original.answers;
      assert.equal(extraFit,"Yes, that fits");
      assert.deepEqual(recheckEarlierRecipients(prior).answers,rest);
      assert.deepEqual(validateState(prior,false).answers,rest);
      assert.throws(()=>validateState(prior,true),/complete the remaining questions/);
      // The maker can save just after accepting the terms, before describing the item.
      const entries=Object.entries(prior.answers);
      const throughFit=entries.slice(0,entries.findIndex(([id])=>id===q.id)+1);
      const partial={...prior,answers:Object.fromEntries(throughFit)};
      const beforeFit=Object.fromEntries(throughFit.slice(0,-1));
      assert.equal(Object.hasOwn(partial.answers,"extraItem"),false);
      assert.deepEqual(recheckEarlierRecipients(partial).answers,beforeFit);
      assert.deepEqual(validateState(partial,false,true).answers,beforeFit);
      const partialNew={...fresh,answers:partial.answers};
      assert.equal(recheckEarlierRecipients(partialNew),partialNew);
      assert.deepEqual(validateState(partialNew,false,true).answers,partial.answers);
      assert.deepEqual(validateState(fresh,true).answers,original.answers);
      assert.equal(recheckEarlierRecipients(original),original);
      const notes=preserveAsNotes(p,prior);
      assert.equal(recheckEarlierRecipients(notes),notes);
    }
  } finally { await setLanguage("en",{remember:false}); }
});

test("Ontario later-birth guidance covers partners living together outside marriage at death in each language", () => {
  const markers = {
    cs:["žila jako pár", "předepsaném formuláři"], da:["som par", "krævede blanket"],
    de:["als Paar zusammenlebten", "vorgeschriebenen Formular"], es:["conviviera con usted en pareja", "formulario obligatorio"],
    et:["elas teiega paarina", "ettenähtud vormil"], fi:["asuit avoparina", "vaaditulla lomakkeella"],
    fr:["relation conjugale hors mariage", "formulaire requis"], hr:["živjela kao par izvan braka", "propisanom obrascu"],
    is:["óvígðri sambúð", "tilskildu eyðublaði"], it:["conviveva con te come partner", "modulo prescritto"],
    mt:["tgħix miegħek bħala koppja", "formola meħtieġa"], nb:["levde sammen med deg som par", "påkrevde skjemaet"],
    nl:["als partners samenwoonde", "voorgeschreven formulier"], pl:["we wspólnym pożyciu bez ślubu", "wymaganym formularzu"],
    pt:["vivia consigo como casal", "formulário exigido"], sk:["žila ako pár", "predpísanom tlačive"],
    sv:["levde tillsammans med dig som ett par", "föreskrivna blanketten"], "zh-Hans":["以伴侣身份共同生活", "规定的表格"],
  };
  const place={country:"CA",region:"ON"}, p=profile(place);
  const notice = (answers) => after(p,answers).filter(text=>text.includes("Estate Registrar for Ontario"));
  assert.deepEqual(notice(fixture(place).answers),[]);
  const [key] = notice(fixture(place,{household:"Children first"}).answers);
  assert.deepEqual(notice(fixture(place,{household:"Partner, then children"}).answers),[key]);
  assert.match(key,/married to you or living with you as a couple outside marriage at your death/);
  assert.match(key,/required form within six months of your death.*born alive by the third anniversary.*Superior Court.*court must declare you the child’s parent/);
  assert.equal(Object.keys(markers).length,catalogs.size);
  for (const [language,catalog] of catalogs) {
    const text = catalog[key];
    assert.ok(text && markers[language].every(marker=>text.includes(marker)),language);
    assert.match(text,/1\.1.*12/u,language);
    assert.ok(text.includes(language==="fr" ? "greffier des successions de l’Ontario" : "Estate Registrar for Ontario"),language);
  }
});

test("Finland and Sweden ask about both spouses and registered partners before relying on an earlier yes", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  const id = "priorSpouseHeirs";
  const terms = {cs:"registrovan",da:"registreret partner",de:"eingetragenen Lebenspartner",en:"registered partner",es:"pareja registrada",et:"registreeritud partner",fi:"rekisteröid",fr:"partenaire enregistré",hr:"registriranog partnera",is:"skráðu parasambandi",it:"partner registrato",mt:"sieħeb irreġistrat jew sieħba rreġistrata",nb:"registrert partner",nl:"geregistreerd partner",pl:"zarejestrowany związek partnerski",pt:"parceiro registado",sk:"registrovan",sv:"registrerad partner","zh-Hans":"登记伴侣"};
  try {
    for (const country of ["FI","SE"]) for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      const place = {country,region:""}, p = profile(place), state = fixture(place);
      const q = questions(p,state.answers).find(q=>q.id===id);
      const [card] = interviewCards(q,p,state.answers);
      assert.equal(card.title,q.prompt);
      for (const text of [q.label,q.prompt]) assert.ok(display(text).includes(terms[code]),code);
      assert.deepEqual(card.options.map(o=>o.value),["Yes, all apply","No or unsure"]);
      assert.equal(state.answers[id],card.options[0].value);
      const current = structuredClone(state);
      const old = structuredClone(state);
      old.confirmedChecks[id][0][1] = "If you never inherited from a spouse, choose Yes.";
      await setLanguage(code === "en" ? "fi" : "en",{remember:false});
      assert.equal(recheckEarlierRecipients(current),current);
      assert.deepEqual(validateState(current,true).answers,state.answers);
      const missing = structuredClone(state);
      delete missing.confirmedChecks[id];
      for (const draft of [old,missing,{...state,confirmedChecks:{}},{...state,confirmedChecks:undefined}]) {
        const expected = {...state.answers};
        delete expected[id];
        if (draft !== old && draft !== missing) {
          delete expected.recipientsCheck;
          delete expected.protectedShares;
          delete expected.assetCheck;
          delete expected.supportCheck;
          delete expected.estateScope;
          delete expected.firstInstrument;
        }
        const originalAnswer = structuredClone(draft);
        const resumed = recheckEarlierRecipients(draft);
        assert.deepEqual(resumed.answers,expected);
        assert.equal(resumed.confirmedChecks?.[id],undefined);
        assert.deepEqual(validateState(draft,false,true).answers,expected);
        assert.throws(()=>validateState(draft,true),/remaining questions/);
        assert.deepEqual(validateState({...resumed,answers:state.answers,confirmedChecks:state.confirmedChecks},true).answers,state.answers);
        assert.deepEqual(draft,originalAnswer);
      }
      const notes = preserveAsNotes(p,old);
      const refused = {...old,answers:{...old.answers,[id]:"No or unsure"}};
      for (const saved of [notes,refused,{...old,place:{country:"NO",region:""}}])
        assert.equal(recheckEarlierRecipients(saved),saved);
    }
  } finally {
    globalThis.fetch = original;
    await setLanguage("en",{remember:false});
  }
});

test("older Finland and Sweden planning records keep the original question and explain missing wording", async () => {
  const label = "Property from a deceased spouse";
  const prompt = "Can you confirm that no share is due to a deceased spouse’s heirs when you die? If you inherited from a spouse, you may be free to use the property during your life but unable to leave their heirs’ share by will. If you never inherited from a spouse, choose Yes.";
  const earlier = "This check was recorded as passed. Its original wording was not saved.";
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const country of ["FI","SE"]) for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      const place = {country,region:""}, p = profile(place);
      const current = fixture(place);
      const card = recordedCard(prompt,"Yes, all apply",[]);
      for (const recorded of [false,true]) {
        const notes = preserveAsNotes(p,current);
        const q = questions(p,current.answers).find(q=>q.id==="priorSpouseHeirs");
        const row = notes.record.find(entry=>entry[0]===q.label);
        row.splice(0,row.length,label,"Yes, all apply",...(recorded ? [[card]] : []));
        const stored = structuredClone(notes);
        for (const language of [code,code==="sv"?"fi":"sv","en"]) {
          await setLanguage(language,{remember:false});
          const validated = validateState(notes,true);
          const rows = planningEntries(place,validated.record);
          if (language!=="en") {
            for (const key of [label,prompt,earlier]) assert.notEqual(display(key),key,language);
          }
          const wanted = recorded ? [display(prompt),display("Yes, all apply"),false,true] : [label,earlier,true];
          assert.deepEqual(rows.filter(([title])=>title===wanted[0]),[wanted],country+" "+code+" "+language);
          assert.ok(!rows.some(([title])=>title===q.label || title===display(q.prompt)));
          assert.deepEqual(validated.record,stored.record);
          assert.deepEqual(notes,stored);
        }
      }
    }
    assert.deepEqual(planningEntries({country:"NO",region:""},[[label,"Yes, all apply"]]),[[label,"Yes, all apply",false,true]]);
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = original;
    clearWording();
  }
});

test("England and Wales recheck cross-border care on affected earlier guardian answers only", async () => {
  const old = new Map([["fi","ylitä valtioiden rajoja"],["mt","li jinvolvi aktar minn pajjiż wieħed"],
    ["is","yfir landamæri"],["da","på tværs af landegrænser"],["nb","på tvers av landegrenser"],["sv","över landsgränser"]]);
  const id = "guardianGB", original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const region of ["ENG","WLS"]) for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      const current = fixture({country:"GB",region},{household:"Partner, then children"});
      assert.equal(current.confirmedChecks[id][0][0],code);
      assert.equal(current.answers[id],"Yes, all apply");
      await setLanguage(code === "en" ? "fi" : "en",{remember:false});
      assert.equal(recheckEarlierRecipients(current),current);
      assert.deepEqual(validateState(current,true).answers,current.answers);
      const expected = structuredClone(current);
      delete expected.answers[id];
      delete expected.confirmedChecks[id];
      for (const phrase of [null,...(old.has(code) ? [old.get(code)] : [])]) {
        const draft = structuredClone(current);
        if (phrase) draft.confirmedChecks[id][0][3] = ["Care arrangements",phrase];
        else delete draft.confirmedChecks[id];
        const snapshot = structuredClone(draft);
        assert.deepEqual(recheckEarlierRecipients(draft),expected);
        assert.deepEqual(validateState(draft,false,true).answers,expected.answers);
        assert.throws(()=>validateState(draft,true),/remaining questions/);
        assert.deepEqual(draft,snapshot);
        const notes = {...draft,purpose:"planning"};
        assert.equal(recheckEarlierRecipients(notes),notes);
        draft.answers[id] = "No or unsure";
        assert.equal(recheckEarlierRecipients(draft),draft);
      }
    }
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = original;
    clearWording();
  }
});

test("Oklahoma rechecks earlier or unrecorded court-order confirmations across language changes", async () => {
  const place = {country:"US",region:"OK"}, id = "okCourtOrder";
  const changes = new Map([
    ["is",["dómstóll hafi hvorki falið öðrum að fara með lögráð þín (guardianship) né að annast eignir þínar (conservatorship), jafnvel ekki að takmörkuðu leyti?",
      "nú fari enginn annar með lögráð þín (guardianship) eða umsjón með eignum þínum (conservatorship) samkvæmt dómsúrskurði, ekki einu sinni að takmörkuðu leyti?"]],
    ["pl",["nie ustanowiono dla Ciebie sądowej opieki prawnej (guardianship) ani sądowego zarządu Twoim majątkiem (conservatorship)",
      "obecnie nie podlegasz sądowej opiece prawnej (guardianship), a Twój majątek nie jest objęty sądowym zarządem (conservatorship)"]],
    ["zh-Hans",["法院没有对您实施人身监护","法院目前没有对您实施人身监护"]],
  ]);
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      const current = fixture(place);
      const [saved] = current.confirmedChecks[id];
      assert.equal(saved[0],code);
      assert.equal(current.answers[id],"Yes, all apply");
      await setLanguage(code === "en" ? "is" : "en",{remember:false});
      assert.equal(recheckEarlierRecipients(current),current);
      assert.deepEqual(validateState(current,true).answers,current.answers);
      const cases = [null];
      if (changes.has(code)) {
        const [prior,revised] = changes.get(code);
        const [source,shown] = saved[1];
        assert.ok(shown.includes(revised));
        const old = shown.replace(revised,prior);
        cases.push(old,[source,old],[source,old,[source,[]]]);
      }
      for (const title of cases) {
        const draft = structuredClone(current);
        if (title) draft.confirmedChecks[id][0][1] = title;
        else delete draft.confirmedChecks[id];
        const before = structuredClone(draft);
        const expected = structuredClone(current);
        delete expected.answers[id];
        delete expected.confirmedChecks[id];
        const resumed = recheckEarlierRecipients(draft);
        assert.deepEqual(resumed,expected);
        assert.equal(recheckEarlierRecipients(resumed),resumed);
        assert.deepEqual(validateState(draft,false,true).answers,expected.answers);
        assert.throws(()=>validateState(draft,true),/remaining questions/);
        const notes = preserveAsNotes(profile(place),draft);
        if (title) assert.ok(JSON.stringify(notes.record).includes(typeof title === "string" ? title : title[1]));
        const refused = {...draft,answers:{...draft.answers,[id]:"No or unsure"}};
        for (const other of [notes,refused,{...draft,place:{country:"US",region:"TX"}}])
          assert.equal(recheckEarlierRecipients(other),other);
        assert.deepEqual(draft,before);
      }
    }
  } finally {
    globalThis.fetch = original;
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

test("Malta rechecks a joint-will confirmation tied to the earlier Icelandic warning", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  const place = {country:"MT",region:""}, p = profile(place), id = "priorJointWill";
  const prior = "allar eignir ykkar eða flestar þeirra";
  const revised = "allar eignir ykkar eða meiri hluta eigna ykkar";
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      const state = fixture(place,{priorWill:"Yes"});
      assert.equal(state.answers[id],"Yes, all apply");
      assert.equal(recheckEarlierRecipients(state),state);
      assert.deepEqual(validateState(state,true).answers,state.answers);
      if (code !== "is") continue;
      const [saved] = state.confirmedChecks[id];
      assert.equal(saved[0],"is");
      const [source,shown] = saved[1];
      assert.ok(shown.includes(revised));
      const earlier = shown.replace(revised,prior);
      const expected = {...state.answers};
      delete expected[id];
      await setLanguage("nl",{remember:false});
      for (const part of [earlier,[source,earlier],[source,earlier,saved[1][2]],null]) {
        const old = structuredClone(state);
        if (part) old.confirmedChecks[id][0][1] = part;
        else delete old.confirmedChecks[id];
        const originalState = structuredClone(old);
        const resumed = recheckEarlierRecipients(old);
        assert.deepEqual(resumed.answers,expected);
        assert.equal(resumed.confirmedChecks[id],undefined);
        assert.equal(recheckEarlierRecipients(resumed),resumed);
        assert.deepEqual(validateState(old,false,true).answers,expected);
        assert.throws(()=>validateState(old,true),/remaining questions/);
        const notes = preserveAsNotes(p,old);
        if (part) assert.ok(JSON.stringify(notes.record).includes(earlier));
        const refused = {...old,answers:{...old.answers,[id]:"No or unsure"}};
        for (const other of [notes,refused])
          assert.equal(recheckEarlierRecipients(other),other);
        // Iceland also asks about mutual wills. Its own saved wording
        // survives this Maltese change, but a missing record needs review.
        const iceland = {...old,place:{country:"IS",region:""}};
        if (part) assert.equal(recheckEarlierRecipients(iceland),iceland);
        else assert.deepEqual(recheckEarlierRecipients(iceland).answers,expected);
        assert.deepEqual(old,originalState);
      }
      assert.equal(recheckEarlierRecipients(state),state);
    }
  } finally {
    globalThis.fetch = original;
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

for (const {name, place, variants, code, id, prior, revised} of [
  {
    name:"Norway", place:{country:"NO",region:""}, variants:[{priorWill:"Yes"},{priorWill:"I’m not sure"}],
    code:"nl", id:"priorJointWill",
    prior:"buitengewoon moeilijk", revised:"onredelijk moeilijk",
  },
  {
    name:"Estonia", place:{country:"EE",region:""}, variants:[{priorWill:"Yes"}],
    code:"cs", id:"estonianPriorNotarial",
    prior:"Osoby uvedené v původní notářské závěti",
    revised:"Osoby, kterým původní notářská závěť něco zanechává,",
  },
  {
    name:"Texas", place:{country:"US",region:"TX"},
    variants:["Married, spouse living","Single, widowed or divorced"].map(marriage=>({
      marriage,descendants:"I have children or grandchildren",
    })),
    code:"nl", id:"txFamilyScope",
    prior:"Hebt u een levend kind of een levend kleinkind van een overleden kind, en kunt u",
    revised:"Voldoet u aan beide voorwaarden? U hebt een kind dat nog leeft",
  },
]) test(name+" rechecks the earlier "+code+" confirmation even after a language switch", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const args of variants) {
      for (const locale of Object.keys(languages)) {
        await setLanguage(locale,{remember:false});
        const state = fixture(place,args);
        assert.equal(state.answers[id],"Yes, all apply");
        assert.equal(recheckEarlierRecipients(state),state);
        assert.deepEqual(validateState(state,true).answers,state.answers);
        if (locale !== code) continue;
        const [saved] = state.confirmedChecks[id];
        assert.equal(saved[0],code);
        const [source,shown,format] = saved[1];
        assert.ok(shown.includes(revised));
        const earlier = shown.replace(revised,prior);
        const expected = {...state.answers};
        delete expected[id];
        await setLanguage("en",{remember:false});
        for (const title of [earlier,[source,earlier],[source,earlier,format],null]) {
          const old = structuredClone(state);
          if (title) old.confirmedChecks[id][0][1] = title;
          else delete old.confirmedChecks[id];
          const before = structuredClone(old);
          const resumed = recheckEarlierRecipients(old);
          assert.deepEqual(resumed.answers,expected);
          assert.equal(resumed.confirmedChecks[id],undefined);
          assert.equal(recheckEarlierRecipients(resumed),resumed);
          assert.deepEqual(validateState(old,false,true).answers,expected);
          assert.throws(()=>validateState(old,true),/remaining questions/);
          const notes = preserveAsNotes(profile(place),old);
          if (title) assert.ok(notes.record.some(row=>JSON.stringify(row).includes(JSON.stringify(earlier))));
          const refused = {...old,answers:{...old.answers,[id]:"No or unsure"}};
          // A different location has its own wording and mandatory checks.
          const elsewhere=fixture({country:"US",region:"CT"});
          elsewhere.answers[id]=old.answers[id];
          if (title) elsewhere.confirmedChecks[id]=old.confirmedChecks[id];
          for (const other of [notes,refused,elsewhere])
            assert.equal(recheckEarlierRecipients(other),other);
          assert.deepEqual(old,before);
        }
        assert.equal(recheckEarlierRecipients(state),state);
      }
      const other = fixture(place,id === "txFamilyScope" ? {...args,descendants:"No children or grandchildren"} : {priorWill:"No"});
      assert.equal(other.answers[id],id === "txFamilyScope" ? "Yes, all apply" : undefined);
      assert.equal(recheckEarlierRecipients(other),other);
      assert.deepEqual(validateState(other,true).answers,other.answers);
    }
  } finally {
    globalThis.fetch = original;
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

test("Slovakia reopens only an affirmative given to an ambiguous heir question", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  const place = {country:"SK",region:""}, p = profile(place), id = "slovakHeir";
  const phrases = {
    es:["herederos de usted","si no hereda, sus herederos legales heredarán"],
    pt:["herdeiros legais de quem fez o testamento","se essa pessoa não herdar, herdarão os seus herdeiros legais"],
  };
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      const state = fixture(place);
      const q = questions(p,state.answers).find(q=>q.id===id);
      const [card] = interviewCards(q,p,state.answers);
      const current = recordedCard(card.title,card.options[0].label,card.lines);
      assert.equal(card.title,q.prompt);
      assert.deepEqual(card.options.map(o=>o.value),["Yes, all apply","No or unsure","No or unsure"]);
      assert.equal(recheckEarlierRecipients(state),state);
      const checked = {...state,confirmedChecks:{...state.confirmedChecks,[id]:[current]}};
      assert.equal(recheckEarlierRecipients(checked),checked);
      assert.deepEqual(validateState(checked,true).answers,state.answers);
      if (!phrases[code]) continue;
      const [marker,previous] = phrases[code];
      assert.ok(display(q.prompt).includes(marker));
      const expected = {...state.answers};
      delete expected[id];
      for (const part of [previous,[q.prompt,previous]]) {
        const old = structuredClone(checked);
        old.confirmedChecks[id][0][1] = part;
        const before = structuredClone(old);
        const notes = preserveAsNotes(p,old);
        assert.ok(planningEntries(place,notes.record).some(([label])=>label===previous));
        await setLanguage("en",{remember:false});
        const resumed = recheckEarlierRecipients(old);
        assert.deepEqual(resumed.answers,expected);
        assert.equal(resumed.confirmedChecks[id],undefined);
        assert.deepEqual(validateState(old,false,true).answers,expected);
        assert.throws(()=>validateState(old,true),/remaining questions/);
        assert.equal(recheckEarlierRecipients(resumed),resumed);
        assert.equal(recheckEarlierRecipients(checked),checked);
        const refused = {...old,answers:{...state.answers,[id]:"No or unsure"}};
        for (const other of [refused,notes,{...old,place:{country:"CZ",region:""}}])
          assert.equal(recheckEarlierRecipients(other),other);
        assert.deepEqual(old,before);
        await setLanguage(code,{remember:false});
      }
    }
  } finally {
    globalThis.fetch = original;
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

test("complete statements of uncertainty cannot become names when changing languages or restoring answers", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  const place = {country:"CA",region:"ON"}, p = profile(place);
  const state = fixture(place,{extra:item,extraItem:"blue painting",extraRecipient:"Riley Lake"});
  const fields = questions(p,state.answers).filter(q=>["recipient","executor","extraRecipient"].includes(q.id));
  assert.equal(fields.length,3);
  const keys = ["not sure","I don't know","undecided","I’m unsure","I’m not sure"];
  const replies = new Set([...keys,...Array.from(catalogs.values()).flatMap(c=>keys.map(k=>c[k])),
    "Nejsem si jistá", "Nisam sigurna.", "JE NE SUIS PAS SÛRE", "M’iniex ċerta", "No estoy segura",
    "Jestem niezdecydowana", "Som nerozhodnutá", "Não estou certa", "Non sono sicura", "我还不知道"]);
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      for (const q of fields) {
        for (const text of replies) assert.ok(readAnswer(q,text,state.answers).error,code+" "+q.id+" "+text);
        for (const name of ["Jana Nevím","Ana Sigurna","Elena Sicuro","Paul Certain","Morgan Lake"])
          assert.equal(readAnswer(q,name,state.answers).value,name);
        const old = {...state,answers:{...state.answers,[q.id]:"Nisam sigurna"}};
        assert.throws(()=>validateState(old,true),error=>error.answerId===q.id);
      }
      assert.ok(readAnswer({kind:"names",id:"children"},"Riley Lake, Nisam sigurna",state.answers).error);
      assert.equal(readAnswer({kind:"notes",id:"noteText1"},"Nisam sigurna",state.answers).value,"Nisam sigurna");
    }
  } finally {
    globalThis.fetch = original;
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

test("saved recipient checks cover connections to caregivers as well as other listed people", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  const id = "recipientsCheck";
  // A second sentence now applies to the entire list. The last two
  // cases are older forms that described staff only as employees.
  const cases = {
    cs:["Není mezi nimi ani majitel či pracovník pobytového zařízení","s některou z těchto osob úzce spojen"],
    de:["pflegt Sie gegen Bezahlung oder pflegt Sie","einer dieser Personen nahesteht"],
    et:["Teie nimetatud isikute hulgas ei ole kedagi, kes hooldab teid tasu eest","mõne sellise inimesega lähedalt seotud"],
    fr:["ne vous prodigue des soins contre rémunération ni sans être de votre famille.","étroitement liée à l’une de ces personnes"],
    is:["Enginn sem þú hefur nefnt annast þig gegn greiðslu","nákominn einhverjum þessara aðila"],
    mt:["Fost il-persuni li semmejt ma hemm ħadd li jieħu ħsiebek bi ħlas","marbut mill-qrib ma’ xi waħda minn dawn il-persuni"],
    nl:["Geen van de genoemde personen verzorgt u tegen betaling","nauw verbonden is met een van deze personen"],
    pt:["Nenhuma das pessoas nomeadas lhe presta cuidados mediante pagamento","ligação próxima a qualquer destas pessoas"],
    sk:["Nie je medzi nimi ani majiteľ alebo pracovník pobytového zariadenia","s ktoroukoľvek z týchto osôb"],
    sv:["Ingen av dem du har namngett vårdar dig mot betalning","står någon av dessa personer nära"],
    it:["titolari o dipendenti di strutture di cura","una struttura residenziale di assistenza o vi lavorano"],
    nb:["eier eller ansatt ved omsorgshjem","eier eller arbeider på et omsorgshjem"],
  };
  try {
    for (const place of [{country:"US", region:"CT"}, {country:"SK", region:""}]) {
      const p = profile(place), state = fixture(place);
      const expected = {...state.answers};
      assert.equal(expected[id],"Yes, all apply");
      delete expected[id];
      for (const code of Object.keys(languages)) {
        await setLanguage(code,{remember:false});
        const q = questions(p,state.answers).find(q => q.id === id);
        const [card] = interviewCards(q,p,state.answers);
        const saved = recordedCard(card.title,card.options[0].label,card.lines);
        const current = {...state,confirmedChecks:{...state.confirmedChecks,[id]:[saved]}};
        assert.equal(recheckEarlierRecipients(current),current);
        assert.deepEqual(validateState(current,true).answers,state.answers);
        if (!Object.hasOwn(cases,code)) continue;
        const [earlier, corrected] = cases[code];
        const source = card.lines.at(-1);
        assert.ok(source.startsWith("Nobody named is your paid or unrelated caregiver"));
        assert.ok(display(source).includes(corrected),code);
        await setLanguage("en",{remember:false});
        const previous=code==="it" ? [earlier,"persone che possiedono una struttura di cura o vi lavorano, tutori, consiglieri spirituali o medici"] : [earlier];
        for (const prior of previous) for (const recorded of [prior,[source,prior]]) {
          const old = structuredClone(current);
          old.confirmedChecks[id][0][saved.length-1] = recorded;
          const before = structuredClone(old);
          const resumed = recheckEarlierRecipients(old);
          assert.deepEqual(resumed.answers,expected);
          assert.equal(resumed.confirmedChecks[id],undefined);
          assert.equal(recheckEarlierRecipients(resumed),resumed);
          assert.deepEqual(validateState(old,false,true).answers,expected);
          assert.throws(()=>validateState(old,true),/remaining questions/);
          const notes = preserveAsNotes(p,old);
          assert.ok(JSON.stringify(notes.record).includes(prior));
          const other = structuredClone(old);
          other.confirmedChecks[id][0][0] = "en";
          for (const unchanged of [notes,other,current,state,{...old,answers:{...old.answers,[id]:"No or unsure"}}])
            assert.equal(recheckEarlierRecipients(unchanged),unchanged);
          assert.deepEqual(old,before);
        }
      }
    }
  } finally {
    globalThis.fetch = original;
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

test("localized guidance preserves the actions, timing and people covered by each instruction", () => {
  const check = (start, phrases) => {
    for (const [language, phrase] of Object.entries(phrases)) {
      const catalog = catalogs.get(language);
      const keys = Object.keys(catalog).filter(key => key.startsWith(start));
      assert.equal(keys.length, 1, language + " " + start);
      assert.ok(catalog[keys[0]].includes(phrase), language + " " + start);
    }
  };
  check("With both witnesses present together and watching, declare", {
    cs:"vy i druhý svědek oba úkony sledujete", mt:"inti u x-xhud l-ieħor tarawh jagħmel iż-żewġ affarijiet",
    pl:"Ty i drugi świadek obserwujecie obie czynności", sk:"vy aj druhý svedok sledujete oba úkony",
    sv:"skriver varje vittne under och fyller i sina uppgifter medan du och det andra vittnet ser på",
  });
  check("An estate-wide will can use a civil-law notarial deed", {
    it:"non basta stampare e firmare", pt:"não basta imprimir e assinar",
    sv:"räcker i regel inte att skriva ut", fi:"kotona ei yleensä riitä",
  });
  check("Local law can protect a spouse, children or other dependants", {
    hr:"barem jedan od partnera ima dijete iz prethodne veze", mt:"mill-inqas wieħed mill-imsieħba għandu wild minn relazzjoni preċedenti",
    pl:"rodzinę patchworkową", sk:"aspoň jeden z partnerov dieťa z predchádzajúceho vzťahu", "zh-Hans":"您的家庭是重组家庭",
  });
  check("Law firms can help blended families", {mt:"mill-inqas wieħed mill-imsieħba għandu wild minn relazzjoni preċedenti"});
  check("If you are subject to a guardianship or conservatorship, including a limited one, Oklahoma", {sk:"v súčasnosti vzťahuje"});
  check("A witnessed or holograph will in Québec normally requires verification", {pl:"testament z udziałem świadków lub testament własnoręczny"});
  check("The person you appoint to make decisions for your child must consent.", {nb:"Hvis flere av dere i dette tilfellet har utpekt noen"});
});

test("saved backup terms only ask again for a possible extra survival period", async () => {
  const old = {
    "cs": "po požadovanou dobu",
    "es": "por el tiempo exigido",
    "et": "elab minust nõutud aja kauem",
    "fi": "elää vaaditun ajan jälkeeni",
    "fr": "pendant le délai requis",
    "hr": "koliko je potrebno",
    "is": "tilskilinn tíma eftir andlát mitt",
    "it": "per il tempo richiesto",
    "mt": "għaż-żmien meħtieġ",
    "nl": "mij lang genoeg overleeft",
    "pl": "przez wymagany okres",
    "pt": "pelo tempo exigido",
    "sk": "po požadovanú dobu",
    "zh-Hans": "如果我的第一顺位受益人在我身故后存活了规定的时间"
  };
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const language of Object.keys(languages)) {
      await setLanguage(language,{remember:false});
      for (const [country,region,affected] of [
        ["CA","AB",true],["CA","YT",true],["AT","",true],["NO","",true],
        ["CA","BC",false],["CA","NB",false],["US","TN",false],["US","AK",false],["US","AR",false],
        ["CA","QC",false],["PL","",false],
      ]) {
        const id = region === "QC" || country === "PL" ? "wholeInheritanceRefusal" : "residueRefusal";
        const place={country,region},p=profile(place),state=fixture(place);
        const q=questions(p,state.answers).find(q=>q.id===id);
        const [card] = interviewCards(q,p,state.answers);
        assert.equal(state.answers[id],"Yes, all apply");
        (state.confirmedChecks ||= {})[id]=[recordedCard(card.title,card.options[0].label,card.lines)];
        assert.equal(recheckEarlierRecipients(state),state);
        assert.deepEqual(validateState(state,true).answers,state.answers);
        const missing = structuredClone(state);
        delete missing.confirmedChecks[id];
        const expected = {...state.answers};
        if (affected) delete expected[id];
        assert.deepEqual(validateState(missing,false,true).answers,expected);
        const phrase = old[language];
        if (!phrase) continue;
        const earlier = structuredClone(state);
        const line = earlier.confirmedChecks[id][0][3];
        assert.ok(Array.isArray(line) && !line[1].includes(phrase));
        line[1]=phrase;
        const snapshot = structuredClone(earlier);
        const reopened = recheckEarlierRecipients(earlier);
        assert.deepEqual(reopened.answers,expected);
        assert.equal(recheckEarlierRecipients(reopened),reopened);
        assert.deepEqual(validateState(earlier,false,true,"en").answers,expected);
        if (affected) {
          assert.equal(Object.hasOwn(reopened.confirmedChecks,id),false);
          assert.throws(()=>validateState(earlier,true),/remaining questions/);
          for (const safe of [{...earlier,answers:{...earlier.answers,[id]:"Review this question"}},
            {...earlier,purpose:"planning"}]) assert.equal(recheckEarlierRecipients(safe),safe);
          const english=structuredClone(earlier);
          english.confirmedChecks[id][0][0]="en";
          assert.equal(recheckEarlierRecipients(english),english);
        } else assert.equal(reopened,earlier);
        assert.deepEqual(earlier,snapshot);
      }
    }
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = original;
  }
});

test("earlier parentage, stepfamily and Slovak heir answers are checked against the original wording after a switch", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  const family = {
    cs: ["bez nevlastních dětí"],
    da: ["I ikke er en sammenbragt familie"],
    de: ["die rechtliche Elternschaft unstrittig ist", "es sich nicht um eine Patchworkfamilie handelt"],
    es: ["su familia no es una familia reconstituida"],
    et: ["tegemist ei ole kärgperega"],
    fi: ["ettei kyse ole uusperheestä"],
    fr: ["aux familles qui ne sont pas recomposées"],
    hr: ["nije sporno tko su pravni roditelji djece", "nije sporno tko su djetetovi pravni roditelji", "u obitelji nema pastoraka"],
    is: ["ekki sé um stjúpfjölskyldu að ræða"],
    it: ["la tua famiglia non è una famiglia ricomposta"],
    mt: ["tilwima dwar min huma l-ġenituri legali", "tilwima dwar ir-rabta legali bejn il-ġenituri u l-wild", "fil-familja hemm koppja li fiha wieħed jew it-tnejn għandhom tfal minn relazzjoni preċedenti"],
    nb: ["dere ikke er en stefamilie"],
    nl: ["het juridisch ouderschap niet wordt betwist", "het juridisch ouderschap vaststaat", "u geen samengesteld gezin hebt"],
    pl: ["rodzina nie jest rodziną zrekonstruowaną"],
    pt: ["se não se tratar de uma família reconstituída"],
    sk: ["nejde o rodinu s nevlastnými deťmi"],
    sv: ["ni inte är en styvfamilj"],
    "zh-Hans": ["法律上的亲子关系没有争议", "您的家庭不是重组家庭"],
  };
  const heir = {es:["La persona que designó como heredera no redactó, encargó ni pagó este testamento"]};
  try {
    for (const [country,region,household] of [
      ["GB","ENG","Partner, then children"],["GB","ENG","Children first"],
      ["GB","WLS","Partner, then children"],["GB","WLS","Children first"],["SK",""],
    ]) {
      const id = household ? "familyTermsGB" : "recipientsCheck";
      const old = household ? family : heir;
      for (const language of Object.keys(languages)) {
        await setLanguage(language,{remember:false});
        const current = fixture({country,region}, household ? {household} : {});
        const [card] = current.confirmedChecks[id];
        assert.equal(card[0],language);
        assert.equal(current.answers[id],"Yes, all apply");
        await setLanguage(language === "en" ? "nl" : "en",{remember:false});
        assert.equal(recheckEarlierRecipients(current),current);
        assert.deepEqual(validateState(current,true),current);
        const expected = structuredClone(current);
        delete expected.answers[id];
        delete expected.confirmedChecks[id];
        for (const phrase of [null,...(old[language] || [])]) {
          const draft = structuredClone(current);
          if (!phrase) delete draft.confirmedChecks[id];
          else {
            const saved = draft.confirmedChecks[id][0];
            const slot = phrase.endsWith("vaststaat") ? 1 : household ? saved.length - 1 : 3;
            saved[slot] = ["Earlier confirmation",phrase];
            const other = structuredClone(draft);
            other.confirmedChecks[id][0][0] = "en";
            assert.equal(recheckEarlierRecipients(other),other);
          }
          const snapshot = structuredClone(draft);
          assert.deepEqual(recheckEarlierRecipients(draft),expected);
          assert.deepEqual(validateState(draft,false,true),expected);
          assert.throws(()=>validateState(draft,true),/remaining questions/);
          assert.deepEqual(draft,snapshot);
          const notes = {...draft,purpose:"planning"};
          assert.equal(recheckEarlierRecipients(notes),notes);
          draft.answers[id] = "No or unsure";
          assert.equal(recheckEarlierRecipients(draft),draft);
        }
      }
    }
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = original;
    clearWording();
  }
});

test("family support and Québec care checks use the recorded language and preserve unrelated choices", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const [country,region,options] of [
      ["CA","QC",{}],["CA","QC",{execution:"Write it entirely by hand"}],
      ...[["CA","ON"],["GB","ENG"],["GB","WLS"]].flatMap(([country,region]) =>
        ["Partner, then children","Children first"].map(household => [country,region,{household}])),
    ]) {
      const id = region === "QC" ? "quebecCareRecipients" : "supportCheck";
      const prior = region === "QC"
        ? {fr:"sauf votre époux, votre épouse ou un proche parent",es:"salvo al cónyuge", "zh-Hans":"但您的配偶或近亲除外"}
        : {sv:"utan konkurrerande familjeavtal",fi:"ilman kilpailevia perhesopimuksia",de:"ohne konkurrierende Familienvereinbarungen",
          es:"la forma en que se organiza su familia", et:"vastuollu pere elukorraldusega",
          it:"con l’assetto familiare", hr:"načinom na koji je uređen obiteljski život"};
      for (const language of Object.keys(languages)) {
        await setLanguage(language,{remember:false});
        const current = fixture({country,region},options);
        const [card] = current.confirmedChecks[id];
        assert.equal(card[0],language);
        assert.equal(current.answers[id],"Yes, all apply");
        if (region === "QC" && language !== "en") assert.match(JSON.stringify(card),/conjoint/);
        await setLanguage(language === "en" ? "sv" : "en",{remember:false});
        assert.equal(recheckEarlierRecipients(current),current);
        assert.deepEqual(validateState(current,true),current);
        const expected = structuredClone(current);
        delete expected.answers[id];
        delete expected.confirmedChecks[id];
        for (const phrase of [null,prior[language]].filter(word=>word!==undefined)) {
          const draft = structuredClone(current);
          if (!phrase) delete draft.confirmedChecks[id];
          else {
            const saved = draft.confirmedChecks[id][0];
            saved[saved.length - 1] = ["Earlier question", phrase];
            const other = structuredClone(draft);
            other.confirmedChecks[id][0][0]="en";
            assert.equal(recheckEarlierRecipients(other),other);
          }
          const before = structuredClone(draft);
          assert.deepEqual(recheckEarlierRecipients(draft),expected);
          assert.equal(recheckEarlierRecipients(expected),expected);
          assert.deepEqual(validateState(draft,false,true),expected);
          assert.throws(()=>validateState(draft,true),/remaining questions/);
          assert.deepEqual(draft,before);
          const notes = {...draft,purpose:"planning"};
          assert.equal(recheckEarlierRecipients(notes),notes);
          draft.answers[id] = "No or unsure";
          assert.equal(recheckEarlierRecipients(draft),draft);
        }
      }
    }
    for (const place of [{country:"CA",region:"ON"},{country:"GB",region:"WLS"}]) {
      const individual = fixture(place);
      assert.equal(individual.answers.supportCheck,"Yes, all apply");
      assert.equal(recheckEarlierRecipients(individual),individual);
    }
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch = original;
    clearWording();
  }
});

test("recipient headings include sole heirs and residue recipients when there are no separate gifts", async t=>{
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  t.after(async()=>{await setLanguage("en",{remember:false});clearWording();});
  const headings={
    mt:"Min jista’ jirċievi dak li tħalli fit-testment",
    es:"Quién puede recibir lo que usted deja en su testamento",
    pt:"Quem pode receber o que deixa em testamento",
  };
  for (const [place,id] of [[{country:"SK",region:""},"recipientsCheck"],[{country:"CA",region:"ON"},"adultResidueRecipients"]]) {
    const p=profile(place), {answers}=fixture(place);
    const q=questions(p,answers).find(q=>q.id===id);
    assert.equal(answers.extraItem,undefined);
    assert.equal(reviewLabel(q),"Who can receive these gifts");
    for (const [code,label] of Object.entries(headings)) {
      await setLanguage(code,{remember:false});
      assert.equal(display(reviewLabel(q)),label,code+" "+id);
    }
  }
});

test("translated gift menu examples open the intended question and item hints pass unchanged",async()=>{
  const original=globalThis.fetch;
  globalThis.fetch=async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  const place={country:"CA",region:"ON"},p=profile(place);
  const description={id:"extraItem",giftField:"extraItem",kind:"item"};
  const prefix=/^(?:e\.g\.|např\.|f\.eks\.|z\. B\.|ej\.|p\. ej\.,|nt|esim\.|ex\.|npr\.|t\.d\.|es\.|eż\.|bijv\.|np\.|Por exemplo,|napr\.|t\.ex\.|例如：)\s*/u;
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      const {answers}=fixture(place);
      const menu=questions(p,answers).find(q=>q.id==="extra");
      const [card]=interviewCards(menu,p,answers);
      const examples=display(card.lines[0]).split(/["„“”«»]/u);
      assert.equal(examples.length,5,code);
      for(const [phrase,value,cue] of [[examples[1],item,"vehicle"],[examples[3],cash,"money"]]){
        const input=phrase.trim();
        assert.deepEqual(manageTurn(input,menu,card,p),{type:"gift",value,cue},code+" "+input);
        assert.notEqual(manageTurn(input+"?",menu,card,p).type,"gift",code);
        const restricted={...menu,values:menu.values.filter(option=>option!==value)};
        const [limited]=interviewCards(restricted,p,answers);
        assert.notEqual(manageTurn(input,restricted,limited,p).value,value,code);
      }
      // The vehicle cue changes the next question to “Which car?”. A truck,
      // a van and an unspecified vehicle still need the general item question.
      for (const noun of ["truck","van","vehicle"]) {
        const input="my "+noun;
        assert.deepEqual(manageTurn(input,menu,card,p),{type:"gift",value:item,cue:"item"},code+" "+noun);
        const next=questions(p,{...answers,extra:item,extraFit:"Yes, that fits"}).find(q=>q.id==="extraItem");
        const [detail]=interviewCards(next,p,{...answers,extra:item});
        assert.equal(detail.title,"Which item would you like to give?");
        const help=manageTurn(input,next,detail,p);
        assert.equal(help.type,"guide",code+" "+noun);
        assert.doesNotMatch(display(help.text),/Ktoré auto|Koji automobil|Mikä auto|Hvaða bíll/u);
        assert.match(display(help.text),/Honda Civic|本田思域/u);
      }
      for (const key of ["e.g. My gold ring engraved June 1984","e.g. My blue 2018 Honda Civic"]) {
        const hint=display(key),input=hint.replace(prefix,"");
        assert.notEqual(input,hint,code);
        assert.deepEqual(readAnswer(description,input),{value:input},code+" "+input);
      }
      const gold="Ma bague en or gravée juin 1984";
      const phrase="o meu anel de ouro com a inscrição junho de 1984";
      if(code==="pt") assert.ok(display("Add a detail someone could recognize, like “my gold ring engraved June 1984”.").includes("«"+phrase+"»"));
      assert.deepEqual(readAnswer(description,phrase),{value:phrase},code);
      for(const ending of ["ou mon bracelet","et mon bracelet","et ma montre","et 500 euros","avec un prêt","si elle se marie"]){
        const text="ma bague en or "+ending;
        assert.ok(readAnswer(description,text).error,code+" "+text);
      }
      assert.deepEqual(readAnswer(description,gold),{value:gold},code);
      for(const text of [gold+" or my watch",gold+" if married",gold+" and my bracelet","ring or watch","my car or cash"])
        assert.ok(readAnswer(description,text).error,code+" "+text);
    }
  } finally {
    await setLanguage("en",{remember:false});
    globalThis.fetch=original;
    clearWording();
  }
});

test("Earlier family answers reopen only where a claim, relationship or heir check changed", async () => {
  const previous = globalThis.fetch;
  globalThis.fetch = async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    const partner = {household:"Partner, then children"};
    for (const [place,code,revised,earlier] of [
      [{country:"CA",region:"ON"},"cs","neexistuje žádný nárok na výživné, který by byl v rozporu s tímto plánem nebo s jiným nárokem","neexistují žádné vzájemně si konkurující nároky na výživu"],
      ...["ENG","WLS"].map(region=>[{country:"GB",region},"is","Þú og maki þinn eruð enn saman og eruð í hjónabandi eða staðfestri samvist (civil partnership).","Þú ert enn í sambandi við hjónamaka þinn eða þann sem þú ert í staðfestri samvist með (civil partnership)."]),
      ...["CZ","DK","SE","NO"].flatMap(country=>[
        ["cs","to, co můžete touto závětí zanechat","tyto odkazy"],
        ["es","lo que puede dejar en este testamento","estos legados"],
        ["hr","ova oporučna raspolaganja","ove zapise"],
        ["mt","dak li tista’ tħalli b’dan it-testment","dawn il-legati"],
        ["sk","to, čo môžete zanechať týmto závetom","tieto závetné odkazy"],
      ].map(args=>[{country,region:""},...args])),
    ]) {
      await setLanguage(code,{remember:false});
      const p = profile(place), id = p.civil ? "protectedShares" : "familyFit";
      const state = fixture(place,p.civil ? {} : partner);
      const saved = withEarlierWording(state,id,revised,earlier);
      const snapshot = structuredClone(saved);
      await setLanguage("en",{remember:false});
      const {[id]:accepted,...rest} = state.answers;
      assert.equal(accepted,"Yes, all apply");
      const resumed = recheckEarlierRecipients(saved);
      assert.deepEqual(resumed.answers,rest);
      assert.equal(resumed.confirmedChecks[id],undefined);
      assert.deepEqual(validateState(saved,false,true).answers,rest);
      assert.throws(()=>validateState(saved,true),/remaining questions/);
      assert.equal(recheckEarlierRecipients(state),state);
      assert.deepEqual(validateState(state,true).answers,state.answers);
      const notes = preserveAsNotes(p,saved);
      assert.ok(JSON.stringify(notes.record).includes(earlier));
      assert.equal(recheckEarlierRecipients(notes),notes);
      assert.deepEqual(saved,snapshot);
    }
  } finally {
    globalThis.fetch = previous;
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

test("unpaid support reopens only the earlier family question and preserves other answers", async () => {
  const previous=globalThis.fetch;
  globalThis.fetch=async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])});
  try {
    for (const [place,options,language,prior] of [
      [{country:"US",region:"ME"},{},"zh-Hans","依赖您或应由您供养的人。"],
      [{country:"GB",region:"WLS"},{household:"Children first"},"de","Unterhaltspflichten oder Familienstreitigkeiten"],
      [{country:"CA",region:"ON"},{household:"Children first"},"fi","elatusvelvoitteita tai perheriitoja"],
    ]) {
      await setLanguage(language,{remember:false});
      const state=fixture(place,options), p=profile(place);
      const q=questions(p,state.answers).find(q=>q.id==="familyFit");
      const [card]=interviewCards(q,p,state.answers);
      const label=card.options.find(x=>x.value===state.answers.familyFit).label;
      state.confirmedChecks.familyFit=[recordedCard(card.title,label,card.lines)];
      const copy=structuredClone(state);
      assert.equal(recheckEarlierRecipients(state),state);
      const saved=structuredClone(state);
      saved.confirmedChecks.familyFit[0].at(-1)[1]=prior;
      await setLanguage("en",{remember:false});
      const draft=recheckEarlierRecipients(saved);
      const {familyFit,...others}=state.answers;
      assert.equal(familyFit,"Yes, all apply");
      assert.deepEqual(draft.answers,others);
      assert.deepEqual(validateState(saved,false,true).answers,others);
      assert.deepEqual(validateState(draft,false,true).answers,others);
      assert.throws(()=>validateState(draft,true),/remaining questions/);
      assert.equal(recheckEarlierRecipients(draft),draft);
      assert.deepEqual(validateState(state,true),copy);
      assert.deepEqual(state,copy);
      assert.equal(recheckEarlierRecipients(preserveAsNotes(p,saved)).purpose,"planning");
    }
  } finally {
    globalThis.fetch=previous;
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

test("Texas explains presenting as married by words or conduct in the question and signing guide", () => {
  const p = profile({country:"US",region:"TX"});
  const question = questions(p,{}).find(q=>q.id==="marriage");
  assert.ok(interviewCards(question,p,{})[0].lines.includes(texasInformalMarriage));
  assert.ok(signing(p).includes(texasInformalMarriage));
  for (const [code,phrase] of Object.entries({
    es:"de palabra o mediante su conducta", de:"durch Worte oder Verhalten",
    da:"med ord eller handlinger", fi:"sanoin tai teoin",
    nb:"gjennom ord eller handlinger", sv:"genom ord eller handling",
  })) assert.ok(catalogs.get(code)[texasInformalMarriage].includes(phrase),code);
});

test("earlier deferred division and expiry answers need the current explanation in the recorded language", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  try {
    for (const code of Object.keys(languages)) {
      await setLanguage(code,{remember:false});
      for (const country of ["NO","DK","IS","EE"]) {
        const id=country==="EE" ? "estonianPriorNotarial" : "undividedEstate";
        const state=fixture({country,region:""},country==="EE"?{priorWill:"Yes"}:{});
        assert.equal(state.answers[id],"Yes, all apply");
        assert.equal(recheckEarlierRecipients(state),state);
        assert.deepEqual(validateState(state,true),state);
        const old=structuredClone(state), missing=structuredClone(state);
        const card=old.confirmedChecks[id][0];
        const source=country==="EE" ? "Earlier notarial guidance" : "Earlier undivided estate question";
        if (Array.isArray(card[1])) card[1][0]=source;
        else card[1]=source;
        delete missing.confirmedChecks[id];
        for (const prior of [old,missing]) {
          const expected=structuredClone(state);
          delete expected.answers[id];
          delete expected.confirmedChecks[id];
          assert.deepEqual(recheckEarlierRecipients(prior),expected);
          assert.deepEqual(validateState(prior,false,true).answers,expected.answers);
          assert.throws(()=>validateState(prior,true),/remaining questions/);
        }
      }
    }
  } finally {
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

test("earlier distribution, care and survival answers must match the words originally shown", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  const ring={extra:item,extraItem:"silver ring",extraRecipient:"River Lake"};
  try {
    for (const [country,region,overrides,id,lang,prior] of [
      ["GB","ENG",{},"englandWales","is","krafa tengist fyrrverandi maka"],
      ["GB","ENG",{household:"Partner, then children"},"guardianGB","pl","Sprawujesz władzę rodzicielską"],
      ["GB","WLS",{household:"Children first"},"guardianGB","pl","sprawujący władzę rodzicielską"],
      ["CA","ON",{},"supportCheck","is","núverandi eða fyrrverandi maka"],
      ["CA","ON",{household:"Children first"},"familyMeaning","pt","medicamente assistida"],
      ["CA","ON",{household:"Partner, then children"},"familyMeaning","fi","hedelmöityshoitoja"],
      ["US","IL",{},"usExecutorQualification","cs","za takový čin odsouzen"],
      ["US","IL",{},"usExecutorQualification","de","bei einer solchen Verurteilung"],
      ["US","IL",{},"usExecutorQualification","fi","nimenomaista mainintaa tuomiosta"],
      ["US","IL",{},"usExecutorQualification","is","hlotið slíkan dóm"],
      ["US","IL",{},"usExecutorQualification","mt","għandha kundanna bħal din"],
      ["US","IL",{},"usExecutorQualification","sk","za takýto trestný čin"],
      ["AU","NSW",{},"australianClaims","cs","s nímž už nežijete společně"],
      ["AU","VIC",{},"australianClaims","fi","josta asut erossa"],
      ["AU","TAS",{},"australianClaims","is","maka sem þú býrð ekki lengur með"],
      ["AU","SA",{},"australianClaims","it","membri del nucleo familiare"],
      ["AU","ACT",{},"australianClaims","pl","osoby, z którą żyjesz w rozłączeniu"],
      ["GB","WLS",{household:"Children first"},"guardianGB","pt","um acordo transfronteiriço"],
      ["GB","ENG",{},"declinedGiftGB","nl","een legaat rechtsgeldig weigert"],
      ["GB","ENG",{},"declinedGiftGB","sv","gåvan ska övergå till någon annan"],
      ["GB","ENG",{},"declinedGiftGB","cs","platně odmítne to, co mu závěť zanechává"],
      ["GB","WLS",{household:"Children first"},"declinedGiftGB","et","keegi talle jäetust kehtivalt loobub"],
      ["GB","ENG",{household:"Partner, then children"},"declinedGiftGB","mt","jirrifjuta b’mod validu dak li jitħallielu fit-testment"],
      ["GB","WLS",{household:"Children first"},"declinedGiftGB","sv","gåvan ska övergå till någon annan"],
      ["US","AK",ring,"separateGiftRefusal","es","Renunciar a un legado no implica"],
      ["CA","QC",{},"quebecTerms","pl","na żaden zapis testamentowy"],
      ["CA","QC",{},"quebecCareRecipients","mt","l-ebda legat"],
      ["CA","NU",{},"territorialChildShare","cs","Ostatní odkazy se"],
      ["US","TX",{},"txCustodyTerms","pt","um legado destinado a"],
      ["US","TX",{},"giftFit","de","Anteil am gemeinschaftlichen Vermögen"],
      ["US","AK",{},"alaskaNativeStock","cs","aljašské společnosti pro původní obyvatele"],
      ["CA","ON",{},"recipientsCheck","cs","psát, pořizovat nebo platit tento testament"],
      ["CA","ON",{},"recipientsCheck","fr","à préparer ou à financer ce testament"],
      ["CA","ON",{},"recipientsCheck","is","skrifa eða útbúa þessa erfðaskrá"],
      ["CA","ON",{},"recipientsCheck","is","samdi, útbjó eða greiddi"],
      ["US","CA",{},"caDescendantShares","es","Cuando un legado se destina"],
      ["US","NY",{},"fiduciaryFit","pl","ewentualnych wyroków."],
      ["US","NY",{},"fiduciaryFit","sv","eventuella brottmålsdomar."],
      ["US","TX",{},"fiduciaryFit","mt","kwalifikaw għall-iskoperta"],
      ["NO","",{priorWill:"Yes"},"priorJointWill","zh-Hans","相互约束的遗嘱"],
      ["IS","",{priorWill:"Yes"},"priorJointWill","zh-Hans","共同遗嘱或互赠遗嘱，请确认"],
      ["NO","",{priorWill:"Yes"},"priorJointWill","es","del segundo testador"],
      ["NO","",{priorWill:"Yes"},"priorJointWill","it","del secondo testatore"],
      ["AU","TAS",{},"tasmanianPowerOfAppointment","et","usaldusvara asutamise"],
      ["CA","ON",{priorWill:"Yes"},"earlierPowerOfAppointment","et","usaldusvara asutamise"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","cs","příjemce takového majetku"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","da","modtage sådan formue"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","de","Zuweisung solchen Vermögens"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","et","ühtegi sellist vara saaja määramise õigust"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","fi","tällaisen omaisuuden saajasta"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","hr","primatelja takve imovine"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","is","enga slíka heimild til að ráðstafa eign"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","nb","mottaker av slik formue"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","nl","ontvanger van dergelijk vermogen"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","pl","odbiorcy takiego majątku"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","sk","žiadne také oprávnenie"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","sv","mottagare av sådan egendom"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","zh-Hans","任何此类财产指定权"],
      ["DK","",{priorWill:"Yes"},"priorJointWill","cs","dětem zesnulého manžela z jiného vztahu"],
      ["DK","",{priorWill:"Yes"},"priorJointWill","sk","deťom zosnulého manžela z iného vzťahu"],
      ["DK","",{priorWill:"Yes"},"priorJointWill","es","hijos del cónyuge fallecido de otra relación"],
      ["DK","",{priorWill:"Yes"},"priorJointWill","pt","filhos do cônjuge falecido, de outra relação"],
      ["DK","",{priorWill:"Yes"},"priorJointWill","nl","van de overleden echtgenoot uit een andere relatie"],
      ["DK","",{priorWill:"Yes"},"priorJointWill","mt","li l-konjuġi mejjet kellu minn relazzjoni oħra"],
      ["DK","",{priorWill:"Yes"},"priorJointWill","pl","dzieci zmarłego małżonka z innego związku"],
      ["DK","",{priorWill:"Yes"},"priorJointWill","de","Kinder des verstorbenen Ehepartners aus einer anderen Beziehung"],
      ["AU","SA",{},"saFamilyCare","fr","partenaire qui vous a prodigué des soins"],
      ["AU","SA",{},"saFamilyCare","it","partner che si sia preso cura di te"],
      ["AU","SA",{},"saFamilyCare","mt","tas-sieħba tiegħek li ħa ħsiebek"],
      ["AT","",{},"austrianCare","cs","významnou péči"],
      ["AT","",{},"austrianCare","es","cuidados importantes"],
      ["AT","",{},"austrianCare","fi","merkittävää hoivaa"],
      ["AT","",{},"austrianCare","fr","des soins importants"],
      ["AT","",{},"austrianCare","it","assistenza rilevante"],
      ["AT","",{},"austrianCare","mt","kura sostanzjali"],
      ["AT","",{},"austrianCare","pt","cuidados significativos"],
      ["AT","",{},"austrianCare","sk","významnú starostlivosť"],
      ["AT","",{},"austrianCare","zh-Hans","重要照护"],
      ["AU","SA",{},"saFamilyCare","fr","cette personne vous a elle-même apportés"],
      ["AU","SA",{},"saFamilyCare","it","ti ha prestato personalmente"],
      ["AU","SA",{},"saFamilyCare","mt","dik il-persuna stess tatlek"],
      ["US","OK",{},"okCourtOrder","cs","musíte v Oklahomě"],
      ["US","OK",{},"okCourtOrder","de","müssen Sie das Testament in Oklahoma"],
      ["US","OK",{},"okCourtOrder","et","peate Oklahomas testamendile ringkonnakohtuniku ees"],
      ["US","OK",{},"okCourtOrder","fi","Oklahomassa sinun on"],
      ["US","OK",{},"okCourtOrder","hr","u Oklahomi morate"],
      ["US","OK",{},"okCourtOrder","mt","f’Oklahoma trid"],
      ["US","OK",{},"okCourtOrder","nl","moet u in Oklahoma"],
      ["US","OK",{},"okCourtOrder","pl","w Oklahomie musisz"],
      ["US","OK",{},"okCourtOrder","sk","v Oklahome musíte"],
      ["AU","VIC",{},"australianClaims","fi","josta olet erossa parisuhteenne päättymisen vuoksi"],
      ["AU","VIC",{},"australianClaims","et","kellest olete lahku läinud"],
      ["AU","VIC",{},"australianClaims","is","sem þú hefur slitið samvistum við"],
      ["AU","VIC",{},"australianClaims","da","tidligere eller separeret partner"],
      ["AU","VIC",{},"australianClaims","nb","tidligere eller separert partner"],
      ["CA","ON",{priorWill:"Yes"},"earlierPowerOfAppointment","es","al destinatario de esos bienes"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","it","chi riceverà quei beni"],
      ["US","CT",{priorWill:"Yes"},"earlierPowerOfAppointment","pt","quem receberá tais bens"],
      ["CA","ON",{priorWill:"Yes"},"earlierPowerOfAppointment","mt","ebda setgħa bħal din fuq il-beni"],
      ["GB","ENG",{household:"Partner, then children"},"familyFit","et","omavahel konkureerivad nõuded"],
      ["GB","WLS",{household:"Partner, then children"},"familyFit","is","framfærslu eða eignir rekast á."],
      ["GB","ENG",{household:"Partner, then children"},"familyFit","mt","talbiet li jmorru kontra xulxin"],
      ["US","CA",{},"courtPowerOfAppointment","et","usaldusvara asutamise"],
      ["CA","ON",{},"assetCheck","et","Usaldusvara asutamise"],
      ["NZ","",{},"assetCheck","sk","Listina o zriadení trustu"],
      ["GB","ENG",{household:"Partner, then children"},"declinedGiftGB","zh-Hans","在您去世时仍在世的后代"],
      ["GB","WLS",{household:"Children first"},"familyTermsGB","zh-Hans","在您去世时仍在世的"],
      ["GB","ENG",{},"englandWales","zh-Hans","受您扶养者"],
      ["DE","",{},"assetCheck","da","andet lands arveregler"],
      ["US","CT",{},"assetCheck","hr","imovinu u suvlasništvu"],
      ["NZ","",{},"supportCheck","mt","jitlob manteniment"],
      ["CA","ON",{},"supportCheck","nb","krav på underhold"],
      ["MT","",{},"officialMeeting","pl","w odpowiednim urzędzie"],
      ["NL","",{},"officialMeeting","de","beim Amt"],
      ["PT","",{},"officialMeeting","sk","si s úradom"],
      ["PT","",{},"officialMeeting","de","Zeugen erklären und unterschreiben"],
      ["PT","",{},"officialMeeting","sv","förklara och underteckna detta testamente"],
      ["FI","",{priorWill:"Yes"},"priorJointWill","et","mida kumbki teist varasemas kokkuleppes teisele jättis"],
      ["SE","",{priorWill:"Yes"},"priorJointWill","et","mida kumbki teist varasemas kokkuleppes teisele jättis"],
      ["NZ","",{},"localLaw","da","anden økonomisk ret i jord"],
      ["CA","ON",{household:"Partner, then children"},"familyFit","sk","ktorý by bol v rozpore s týmto plánom."],
      ["GB","WLS",{household:"Partner, then children"},"familyFit","zh-Hans","与这项安排冲突的扶养请求"],
      ["FI","",{priorWill:"Yes"},"priorJointWill","pl","zobowiązania obu stron"],
      ["FI","",{priorWill:"Yes"},"priorJointWill","cs","vzájemných odkazů"],
      ["SE","",{priorWill:"Yes"},"priorJointWill","zh-Hans","双方相互遗赠"],
      ["DK","",{priorWill:"Yes"},"priorJointWill","mt","jipproteġi legat lill-ulied"],
      ["DK","",{priorWill:"Yes"},"priorJointWill","zh-Hans","子女的遗赠"],
      ["PT","",{},"protectedShares","nl","erven dit legaat niet automatisch"],
      ["AU","TAS",{},"assetCheck","zh-Hans","本遗嘱的遗赠条款"],
      ["CA","ON",{businessOwnership:"I own a business"},"businessWishes","zh-Hans","企业转入您遗产的财产"],
      ["CA","ON",{businessOwnership:"I own a business"},"businessWishes","zh-Hans","财产从企业划入您的遗产"],
      ["SK","",{businessOwnership:"I own a business"},"businessWishes","zh-Hans","遗产从企业获得的全部财产"],
      ["CA","ON",{},"assetCheck","zh-Hans","本遗嘱中的遗赠条款"],
      ["CA","NB",{},"intent","nl","persoon die een legaat ontvangt"],
      ["CA","AB",{},"intent","pt","para receber um legado"],
    ]) {
      await setLanguage(lang,{remember:false});
      const state=fixture({country,region},overrides);
      assert.equal(state.answers[id],"Yes, all apply",country+region+" "+id);
      assert.deepEqual(validateState(state,true),state);
      await setLanguage("en",{remember:false});
      const old=structuredClone(state);
      if (id === "businessWishes") {
        const unconfirmed=structuredClone(state);
        delete unconfirmed.answers.businessTransfer;
        assert.throws(()=>validateState(unconfirmed,false,true),/out-of-order/);
      }
      const [card]=old.confirmedChecks[id];
      const phrase=card.slice(1).find(part=>Array.isArray(part));
      assert.ok(phrase,id);
      phrase[1]=prior;
      const other=structuredClone(old);
      other.confirmedChecks[id][0][0]="en";
      assert.equal(recheckEarlierRecipients(other),other);
      const missing=structuredClone(state);
      delete missing.confirmedChecks[id];
      for (const draft of [old,missing]) {
        const expected=structuredClone(state);
        delete expected.answers[id];
        delete expected.confirmedChecks[id];
        assert.deepEqual(recheckEarlierRecipients(draft),expected);
        assert.deepEqual(validateState(draft,false,true).answers,expected.answers);
        assert.deepEqual(validateState(expected,false,true).answers,expected.answers);
        assert.throws(()=>validateState(draft,true),/remaining questions/);
        const notes=preserveAsNotes(profile(state.place),draft);
        assert.equal(recheckEarlierRecipients(notes),notes);
      }
      assert.equal(recheckEarlierRecipients(state),state);
    }
  } finally {await setLanguage("en",{remember:false});}
});

test("share-only business checks reopen once and preserve later choices in drafts", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  const place = {country:"CA",region:"ON"};
  try {
    for (const [lang,fragment] of [
      ["hr","tko može naslijediti vaš udio"],["pl","kto może odziedziczyć udział"],
      ["pt","quem pode herdar a participação"],
    ]) {
      await setLanguage(lang,{remember:false});
      const state = fixture(place,{businessOwnership:"I own a business",household:"Partner, then children"});
      assert.deepEqual(validateState(state,true),state);
      const old = structuredClone(state);
      old.confirmedChecks.businessTransfer[0].at(-1)[1] = fragment;
      await setLanguage("en",{remember:false});
      const beforeRecording = structuredClone(old);
      delete beforeRecording.confirmedChecks.businessTransfer;
      assert.deepEqual(validateState(beforeRecording,true),beforeRecording);
      const reopened = recheckEarlierRecipients(old);
      const {businessTransfer,...rest} = state.answers;
      assert.deepEqual(reopened.answers,rest);
      assert.deepEqual(validateState(old,false,true),reopened);
      assert.deepEqual(validateState(reopened,false,true),reopened);
      assert.equal(recheckEarlierRecipients(reopened),reopened);
      for (const s of [old,reopened]) assert.throws(()=>validateState(s,true),/remaining questions/);
      const noProof = structuredClone(reopened);
      delete noProof.confirmedChecks.businessTransfer;
      assert.throws(()=>validateState(noProof,false,true),/out-of-order/);
      const changed = structuredClone(reopened);
      changed.answers.businessTransfer = businessTransfer;
      const p = profile(place);
      const q = questions(p,changed.answers).find(q=>q.id==="businessTransfer");
      const [fresh] = interviewCards(q,p,changed.answers);
      const label = fresh.options.find(option=>option.value===businessTransfer).label;
      changed.confirmedChecks.businessTransfer = [recordedCard(fresh.title,label,fresh.lines)];
      assert.deepEqual(validateState(changed,true).answers,state.answers);
      assert.equal(changed.confirmedChecks.businessTransfer[0][0],"en");
      assert.equal(recheckEarlierRecipients(changed),changed);
      const notes = preserveAsNotes(profile(place),old);
      assert.equal(recheckEarlierRecipients(notes),notes);
    }
  } finally {await setLanguage("en",{remember:false});}
});

test("confirming that notes are only messages keeps the question separate from their private text", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  try {
    await setLanguage("hr",{remember:false});
    const place={country:"CA",region:"ON"};
    const s=fixture(place,{extra:personal,noteTopic1:"Pet care",noteText1:"Ruby likes long walks.",noteTopic2:finishNotes});
    const answer=s.answers.noteCheck;
    assert.equal(answer,"These are practical wishes only");
    assert.deepEqual(validateState(s,true),s);
    const missing=structuredClone(s);
    delete missing.confirmedChecks.noteCheck;
    const wrong=structuredClone(s);
    wrong.confirmedChecks.noteCheck=[["hr","Other question","Yes"]];
    await setLanguage("en",{remember:false});
    for (const old of [missing,wrong]) {
      const reopened=recheckEarlierRecipients(old);
      const expected={...s.answers};
      delete expected.noteCheck;
      assert.deepEqual(reopened.answers,expected);
      assert.deepEqual(validateState(old,false,true).answers,expected);
      assert.throws(()=>validateState(old,true),/remaining questions/);
      const edited={...reopened,answers:{...expected,noteCheck:answer},confirmedChecks:{
        ...reopened.confirmedChecks,noteCheck:s.confirmedChecks.noteCheck,
      }};
      assert.deepEqual(validateState(edited,true).answers,s.answers);
      assert.doesNotMatch(JSON.stringify(edited.confirmedChecks.noteCheck),/Ruby/);
      const notes=preserveAsNotes(profile(place),old);
      assert.equal(recheckEarlierRecipients(notes),notes);
    }
  } finally {await setLanguage("en",{remember:false});}
});

test("rechecking earlier payment or survival wording preserves the other gift, recipient and amount", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  try {
    for (const [region,lang,prefix,earlier] of [
      ["ON","da","Cash gifts are paid","Kontantgaver udbetales før resten fordeles."],
      ["ON","es","Cash gifts are paid","Los legados en efectivo se pagan"],
      ["ON","sv","Cash gifts are paid","Kontantgåvor betalas innan resten delas upp."],
      ["ON","zh-Hans","Cash gifts are paid","现金类单列分配先支付"],
      ["AB","mt","Local rules can require","tirċievi legat"],
      ["NB","nl","This will requires each individual","persoon die een legaat ontvangt"],
    ]) {
      await setLanguage(lang,{remember:false});
      const place={country:"CA",region}, p=profile(place);
      const s=fixture(place,{extra:item,extraItem:"silver ring",extraRecipient:"Robin Smith",
        extraAfter:cash,extraAmount2:"125",extraRecipient2:"Lane Taylor",extraAfter2:doneGifts});
      const q=questions(p,s.answers).find(v=>v.id==="extraFit2");
      const cards=interviewCards(q,p,s.answers);
      s.confirmedChecks.extraFit2=cards.map(card=>recordedCard(card.title,card.options[0].label,card.lines));
      const old=structuredClone(s);
      const line=old.confirmedChecks.extraFit2.flat().find(v=>Array.isArray(v)&&v[0].startsWith(prefix));
      assert.ok(line,lang);
      line[1]=earlier;
      await setLanguage("en",{remember:false});
      assert.equal(recheckEarlierRecipients(s),s);
      const {extraFit2,...rest}=s.answers;
      assert.equal(extraFit2,"Yes, that fits");
      const reopened=recheckEarlierRecipients(old);
      assert.deepEqual(reopened.answers,rest);
      assert.deepEqual(validateState(old,false,true).answers,rest);
      assert.deepEqual(validateState(reopened,false,true).answers,rest);
      assert.throws(()=>validateState(old,true),/remaining questions/);
      assert.deepEqual(validateState(s,true).answers,s.answers);
      const other=structuredClone(old);
      for (const card of other.confirmedChecks.extraFit2) card[0]="en";
      assert.equal(recheckEarlierRecipients(other),other);
      const notes=preserveAsNotes(p,old);
      assert.equal(recheckEarlierRecipients(notes),notes);
      assert.ok(JSON.stringify(notes.record).includes(earlier));
    }
  } finally {
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

test("the earlier item-only legacy warning reopens just the affected cash gift after a language change", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  const warning = "The recipient doesn’t automatically own the gift. Your heir must carry it out.";
  try {
    for (const [language,earlier] of [["et","automaatselt asja omanikuks"],["mt","sid tal-ħaġa"]]) {
      for (const country of ["DE","PL"]) {
        await setLanguage(language,{remember:false});
        const current=fixture({country,region:""},{
          extra:item,extraItem:"silver ring",extraRecipient:"Robin Smith",
          extraAfter:cash,extraAmount2:"125",extraRecipient2:"Lane Taylor",extraAfter2:doneGifts,
          orgGift1:"Give money",orgName1:"Meadow Arts Guild",orgAmount1:"735",
          orgGift2:"Give an item",orgName2:"Birch Music Society",orgItem2:"amber violin",
        });
        await setLanguage("en",{remember:false});
        assert.equal(recheckEarlierRecipients(current),current);
        assert.deepEqual(validateState(current,true),current);
        const ids=country==="PL"?["extraFit","extraFit2","orgTerms1","orgTerms2"]:["orgTerms1","orgTerms2"];
        for (const id of ids) {
          const cashGift=id==="extraFit2" || id==="orgTerms1";
          const old=structuredClone(current);
          const lines=old.confirmedChecks[id].find(card=>card.some(v=>v[0]===warning));
          const line=lines.find(v=>v[0]===warning);
          assert.ok(line && !line[1].includes(earlier));
          line[1]=earlier;
          if (!cashGift) {
            assert.equal(recheckEarlierRecipients(old),old);
            continue;
          }
          const expected=structuredClone(current);
          delete expected.answers[id];
          delete expected.confirmedChecks[id];
          const other=structuredClone(old);
          for (const card of other.confirmedChecks[id]) card[0]="en";
          assert.equal(recheckEarlierRecipients(other),other);
          const missing=structuredClone(current);
          delete missing.confirmedChecks[id];
          const partial=structuredClone(current);
          partial.confirmedChecks[id]=partial.confirmedChecks[id].map(card=>card.filter(v=>v[0]!==warning));
          for (const draft of [old,missing,partial]) {
            const snapshot=structuredClone(draft);
            assert.deepEqual(recheckEarlierRecipients(draft),expected);
            assert.deepEqual(validateState(draft,false,true).answers,expected.answers);
            assert.deepEqual(validateState(expected,false,true).answers,expected.answers);
            assert.throws(()=>validateState(draft,true),/remaining questions/);
            assert.deepEqual(draft,snapshot);
          }
        }
      }
    }
  } finally {
    await setLanguage("en",{remember:false});
    clearWording();
  }
});

test("organization checks cover acceptance as well as identity on cash, item and charity forms", async () => {
  try {
    for (const [language,identityOnly] of [
      ["es","quién es el destinatario"],["fr","l’identité du bénéficiaire"],
      ["is","hver viðtakandinn er"],["mt","min hu r-riċevitur"],
    ]) {
      for (const [country,region,itemGift,purpose] of [
        ["CA","ON",false],["CA","ON",true],["US","CA",false],["US","ME",false,"statutory"],
      ]) {
        await setLanguage(language,{remember:false});
        const state=fixture({country,region},{
          orgGift1:itemGift?"Give an item":"Give money", orgName1:"Meadow Arts Guild",
          orgItem1:"amber violin", orgAmount1:"735", orgTerms1:country==="US"?"A charity":"I’ve checked",
        },purpose);
        const [[lang,[question,translated]]]=state.confirmedChecks.orgTerms1;
        assert.equal(lang,language);
        assert.equal(question,"Have you checked the recipient and do these terms match your wishes?");
        assert.ok(translated && !translated.includes(identityOnly));
        await setLanguage("en",{remember:false});
        assert.equal(recheckEarlierRecipients(state),state);
        assert.deepEqual(validateState(state,true,true),state);
        const old=structuredClone(state), missing=structuredClone(state);
        old.confirmedChecks.orgTerms1[0][1][1]=identityOnly;
        delete missing.confirmedChecks.orgTerms1;
        const expected=structuredClone(missing);
        delete expected.answers.orgTerms1;
        for (const draft of [old,missing]) {
          const reopened=recheckEarlierRecipients(draft);
          assert.deepEqual(reopened,expected);
          assert.equal(recheckEarlierRecipients(reopened),reopened);
          assert.throws(()=>validateState(draft,true,true),/remaining questions/);
          assert.deepEqual(validateState(draft,false,true).answers,expected.answers);
        }
      }
    }
  } finally { await setLanguage("en",{remember:false}); }
});

test("a saved confirmation follows the terms shown before a language switch", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  t.after(async()=>{await setLanguage("en",{remember:false});clearWording();});
  const gift = {extra:item,extraItem:"silver ring",extraRecipient:"River Lake"};
  const family = {marriage:"Married, spouse living",descendants:"I have children or grandchildren"};
  for (const [country,region,answers,code,id,current,earlier] of [
    ...["AB","BC","NB","YT"].map(region=>["CA",region,gift,"it","separateGiftRefusal","al suo posto.","al suo posto per il solo vincolo di parentela."]),
    ["US","TX",family,"sv","txGuardianScope","redan är barnets","redan har utsetts av domstol"],
    ["US","MD",{},"de","usExecutorQualification","US-Staatsbürgerinnen und US-Staatsbürger sowie Personen","US-Staatsangehörige und Personen"],
    ["AU","NSW",{},"pl","australianClaims","pasierba lub pasierbicy, członka gospodarstwa","pasierba, członka gospodarstwa"],
    ["AU","SA",{},"es","saFamilyCare","de alguno de sus padres, hermanos, hermanas, hijastros o hijastras","un hijastro que le haya prestado"],
    ["AU","SA",{},"zh-Hans","saVulnerableStepchild","因残疾而处境特别脆弱","因残疾而处于明显弱势"],
    ["CA","ON",{},"nl","supportCheck","bij u heeft gewoond.","bij u heeft gewoond en zulke hulp van u heeft gekregen."],
    ["GB","WLS",{household:"Children first"},"cs","familyTermsGB","i když partnerský vztah už skončil","i když už pár nežije spolu"],
  ]) {
    await setLanguage(code,{remember:false});
    const state = fixture({country,region},answers);
    const old = withEarlierWording(state,id,current,earlier);
    const missing = structuredClone(state);
    delete missing.confirmedChecks[id];
    await setLanguage("en",{remember:false});
    assert.equal(recheckEarlierRecipients(state),state);
    assert.deepEqual(validateState(state,true,true).answers,state.answers);
    const {[id]:accepted,...others} = state.answers;
    assert.equal(accepted,"Yes, all apply");
    for (const saved of [old,missing]) {
      const reopened = recheckEarlierRecipients(saved);
      assert.deepEqual(reopened.answers,others);
      assert.equal(reopened.confirmedChecks?.[id],undefined);
      assert.deepEqual(validateState(saved,false,true).answers,others);
      assert.throws(()=>validateState(saved,true,true),/remaining questions/);
      assert.equal(recheckEarlierRecipients(reopened),reopened);
    }
  }
});

test("a recorded No about support is checked in its original language without changing the family route", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  t.after(async()=>{await setLanguage("en",{remember:false});clearWording();});
  const place={country:"CA",region:"ON"};
  for (const [language,oldQuestion] of [
    ["mt","Jista’ xi ħadd ikollu dritt jitlob manteniment mill-patrimonju ereditarju tiegħek wara mewtek?"],
    ["nb","Kan noen ha krav på underhold fra dødsboet ditt etter at du dør?"],
    ["zh-Hans","您去世后，是否有人可能有权要求从您的遗产中获得经济供养？"],
  ]) {
    await setLanguage(language,{remember:false});
    const now=fixture(place), family=fixture(place,{household:"Children first"});
    const old=structuredClone(now), card=old.confirmedChecks.supportCheck[0];
    assert.equal(card[0],language);
    assert.equal(card[2][0],"No");
    card[1][1]=oldQuestion;
    await setLanguage("en",{remember:false});
    for(const clean of [now,family]) assert.equal(recheckEarlierRecipients(clean),clean);
    assert.throws(()=>validateState(old,true,true),/remaining questions/);
    const reopened=validateState(old,false,true);
    const {supportCheck,...others}=now.answers;
    assert.deepEqual(reopened.answers,others);
    const p=profile(place);
    const question=questions(p,reopened.answers).find(q=>q.id==="supportCheck");
    const {value}=readAnswer(question,supportCheck,reopened.answers);
    assert.equal(value,supportCheck);
    const [current]=interviewCards(question,p,reopened.answers);
    const label=current.options.find(option=>option.value===value).label;
    const answered={...reopened,answers:{...reopened.answers,supportCheck:value},
      confirmedChecks:{...reopened.confirmedChecks,supportCheck:[recordedCard(current.title,label,current.lines)]}};
    assert.equal(answered.confirmedChecks.supportCheck[0][0],"en");
    assert.deepEqual(validateState(answered,true).answers,now.answers);
  }
});

test("Maltese gift checks distinguish a trust from a request to rephrase", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  t.after(async()=>{await setLanguage("en",{remember:false});clearWording();});
  const {localWordingIssue}=await import("../public/local-wording.js");
  await setLanguage("mt",{remember:false});
  const issue=raw=>localWordingIssue(raw,"item",{specific:true});
  assert.equal(display("in trust"),"fi trust");
  for(const phrase of ["fi trust","f’trust","f'trust"]) {
    assert.equal(issue("arloġġ "+phrase),"ineligible");
    assert.equal(localWordingIssue("Toni Borg "+phrase,"name",{specific:true}),"name-condition");
  }
  assert.equal(issue("arloġġ f’fiduċja"),"reword");
  assert.equal(issue("l-arloġġ tal-fidda tiegħi"),"");
});

test("an older burial choice must be reviewed without changing the maker’s words", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  t.after(async()=>{await setLanguage("en",{remember:false});clearWording();});
  const place={country:"CA",region:"ON"}, p=profile(place), note="Uložení urny do hrobu";
  const original={cs:"Pohřbení",da:"Begravelse",de:"Beisetzung",fi:"Hautaus",it:"Sepoltura",
    nb:"Begravelse",pl:"Pochówek",sk:"Pochovanie",sv:"Gravsättning","zh-Hans":"下葬"};
  const select=code=>setLanguage(code,{remember:false});
  for(const code of Object.keys(languages)) {
    await select(code);
    const state=fixture(place,{funeral:"Burial",funeralDetails:note});
    const old=structuredClone(state);
    delete old.confirmedChecks.funeral;
    const previous=structuredClone(old);
    const saved=preserveAsNotes(p,state);
    const historical=preserveAsNotes(p,old);
    assert.deepEqual(validateState(saved,true),saved);
    assert.deepEqual(saved.confirmedChecks.funeral,state.confirmedChecks.funeral);
    assert.equal(historical.answers.funeral,undefined);
    assert.equal(historical.answers.funeralDetails,note);
    const oldPlanning=structuredClone(historical);
    oldPlanning.answers.funeral="Burial";
    assert.throws(()=>validateState(oldPlanning,true),/remaining questions/);
    assert.deepEqual(validateState(oldPlanning),historical);
    assert.deepEqual(recheckEarlierRecipients(oldPlanning).answers,historical.answers);
    const entries=x=>planningEntries(place,validateState(x,false).record)
      .filter(([label])=>label==="Funeral or memorial").map(([,text,translate])=>translate?display(text):text);
    assert.deepEqual(entries(saved),[display("Burial"),note],code);
    assert.deepEqual(entries(historical),[original[code]||display("Burial"),note],code);
    if(original[code]) {
      assert.notEqual(original[code],display("Burial"));
      const stale=structuredClone(state);
      stale.confirmedChecks.funeral[0][2][1]=original[code];
      assert.throws(()=>validateState(stale,true),/remaining questions/);
    }
    await select(code==="en"?"cs":"en");
    assert.deepEqual(validateState(state,true),state,code);
    assert.throws(()=>validateState(old,true),/remaining questions/);
    const resumed=validateState(old,false,true), {funeral,...rest}=old.answers;
    assert.deepEqual(resumed.answers,rest,code);
    assert.deepEqual(validateState(resumed),resumed);
    assert.deepEqual(recheckEarlierRecipients(old).answers,rest);
    assert.deepEqual(old,previous);
    const restored=fixture(place,{funeral:"Burial",funeralDetails:note});
    const ready={...resumed,answers:{...rest,funeral},confirmedChecks:{
      ...resumed.confirmedChecks,funeral:restored.confirmedChecks.funeral}};
    // Only the newly answered card can change language.
    const expected=structuredClone(state);
    expected.confirmedChecks.funeral=restored.confirmedChecks.funeral;
    assert.deepEqual(validateState(ready,true),expected);
    const literal=fixture(place,{funeral:"Cremation",funeralDetails:"Burial"});
    assert.deepEqual(entries(preserveAsNotes(p,literal)),[display("Cremation"),"Burial"]);
  }
});

test("the answers PDF identifies each provision beside its confirmation in every language",async t=>{
  t.mock.method(globalThis,"fetch",async url => ({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  t.after(async () => {await setLanguage("en",{remember:false});clearWording();});
  const shared="Do you want this provision in your will?";
  for(const code of Object.keys(languages)){
    await setLanguage(code,{remember:false});
    for(const [country,region,answers,subjects] of [
      ["US","TX",{},["Custodian","Guardian nomination"]],
      ["US","TX",{descendants:"No children or grandchildren"},["Who gets what’s left","Custodian"]],
      ["US","CA",{},["Who gets what’s left","Guardian nomination","Custodian"]],
      ["US","AK",{extra:cash,extraAmount:"50",extraRecipient:"Rory Lane"},["Backup beneficiary","If a separate gift fails"]],
      ["PL","",{},["Backup beneficiary"]]
    ]){
      const place={country,region};
      const {checks}=confirmedAnswers(profile(place),fixture(place,answers));
      const entries=checks.map(([title,value])=>[display(title),display(value)]);
      const clauseChecks=entries.filter(([title])=>title.includes(display(shared)));
      assert.equal(clauseChecks.length,subjects.length,code+" "+region);
      assert.equal(new Set(clauseChecks.map(([title])=>title)).size,subjects.length);
      for(const subject of subjects)assert.ok(clauseChecks.some(([label,value])=>
        label.startsWith(display(subject)) && label.endsWith(display(shared)) && value===display("Yes")),code+" "+subject);
      assert.ok(entries.some(([title])=>!title.includes(display(shared))));
      clearWording();
    }
  }
});

test("answer headings distinguish a guardian, a custodian, a substitute recipient and a failed gift",()=>{
  for(const [lang,label,expected] of [
    ["cs", "Guardian nomination", "Návrh opatrovníka pro osobní záležitosti"],
    ["pl", "Backup beneficiary", "Beneficjent zastępczy"],
    ["et", "If a separate gift fails", "Kui eraldi annak ei jõustu"],
    ["da", "Custodian", "Forvalter af modtagerens arv"],
  ])assert.equal(catalogs.get(lang)[label],expected);
});

test("Portuguese trust instructions cannot become an outright item or part of a recipient’s name", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  t.after(async()=>{await setLanguage("en",{remember:false});clearWording();});
  await setLanguage("pt",{remember:false});
  const item = {kind:"item",id:"extraItem",giftField:"extraItem"};
  const person = {kind:"name",id:"extraRecipient",giftField:"extraRecipient"};
  for (const [question, plain] of [[item,"o meu relógio"],[person,"João Lima"]]) {
    assert.equal(readAnswer(question,plain).value,plain);
    for (const phrase of [
      display("in trust"), "em regime fiduciário", "EM REGIME  FIDUCIARIO",
      "sob regime fiduciário", "em administração fiduciária", "em fideicomisso",
      "num fideicomisso", "em trust", "em fundo fiduciário", "em um fundo fiduciário", "num trust"
    ]) {
      const request = plain + " " + phrase;
      const reply = readAnswer(question,request);
      assert.ok(reply.error,request);
      assert.equal(reply.advice,request);
      assert.equal(reply.value,undefined);
    }
  }
  assert.equal(readAnswer(person,"Emília Costa").value,"Emília Costa");
  assert.equal(readAnswer(item,"o meu relógio de prata").value,"o meu relógio de prata");
});

test("saved gifts retain the trust check across language changes", async t => {
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>catalogs.get(url.split("/").pop().split(".")[0])}));
  t.after(async()=>{await setLanguage("en",{remember:false});clearWording();});
  const saved = fixture({country:"US",region:"VT"}, {extra:item, extraItem:"o meu relógio", extraRecipient:"João Lima"});
  const phrases = new Set(["in trust","em regime fiduciário","f’trust"]);
  for (const dictionary of catalogs.values()) phrases.add(dictionary["in trust"]);
  for (const language of Object.keys(languages)) {
    await setLanguage(language,{remember:false});
    assert.deepEqual(validateState(saved,true).answers,saved.answers);
    assert.equal(readAnswer({id:"extraRecipient",kind:"name",giftField:"extraRecipient"},"Martin Trust").value,"Martin Trust");
    for (const phrase of phrases) {
      for (const field of ["extraItem","extraRecipient"]) {
        const raw = saved.answers[field]+" "+phrase;
        const changed = {...saved,answers:{...saved.answers,[field]:raw}};
        assert.throws(()=>validateState(changed,true), error=>error.answerId===field, language+" / "+raw);
        assert.equal(changed.answers[field],raw);
      }
    }
  }
});

test("beneficiary records, signing in person, the source edition and residue recipients retain their reviewed meanings", () => {
  for (const [language, key, translation] of [
    ["et", "Ask one provider who is on record, how to update the name and whether the nomination expires.", "Küsige ühelt teenuseosutajalt, kes on soodustatud isikuna kirjas, kuidas kirjas olevat nime ajakohastada ja kas määramisel on kehtivusaeg."],
    ["cs", "With both witnesses physically present together, personally declare this is your will, ask them to witness it, and date and sign the original in ink at the end. Each witness then signs with you and the other witness watching. Keep the original in a place your executor can find.", "Až budou oba svědci současně s vámi na témže místě, osobně prohlaste, že toto je vaše závěť, požádejte je, aby byli svědky vašeho podpisu, a na konci originálu napište inkoustem datum i svůj podpis. Každý svědek se pak podepíše, zatímco vy i druhý svědek sledujete, jak se podepisuje. Originál uchovávejte na místě, kde jej vykonavatel najde."],
    ["zh-Hans", "Skip to the source edition", "跳至源代码版本"],
    ["hr", "Check your beneficiaries", "Provjerite tko je naveden kao korisnik"],
    ["pl", "Other people sharing what’s left", "Inne osoby, którym przypada część pozostałego majątku"],
  ]) assert.equal(catalogs.get(language)[key],translation);
});

test("trustee choices, estate claims, marital status and Ontario family guidance preserve the reviewed distinctions", () => {
  for (const [language, start, wording] of [
    ["es", "A surviving married spouse may have the right to choose equalization of the spouses’ net", "El cónyuge sobreviviente puede tener derecho a optar por la igualación del valor neto del patrimonio familiar de cada cónyuge."],
    ["fr", "Can you confirm that the statement “I am not currently married” in section 1.3 is correc", "Pouvez-vous confirmer que la déclaration « Je ne suis pas marié(e) actuellement » à la section 1.3 est exacte, compte tenu aussi de tout mariage informel au Texas ? S’il est possible que votre conjoint soit encore en vie et qu’il n’y ait eu ni divorce définitif ni annulation définitive du mariage, choisissez « Non ou j’ai un doute »."],
    ["hr", "Enter an adult’s full name. You can choose someone other than the person who will care f", "Unesite puno ime odrasle osobe. To može biti osoba koja će se brinuti o vašoj djeci ili neka druga odrasla osoba."],
    ["pt", "A surviving married spouse may have the right to choose equalization of the spouses’ net", "O cônjuge sobrevivo pode ter o direito de optar pela igualização dos valores líquidos dos patrimónios familiares de ambos os cônjuges."],
    ["nl", "A surviving married spouse may have the right to choose equalization of the spouses’ net", "De langstlevende echtgenoot heeft mogelijk het recht om te kiezen voor het gelijkmaken van de nettowaarden van de gezinsvermogens van beide echtgenoten."],
    ["fi", "If you later divorce or your marriage is annulled, Ontario normally treats the former sp", "Jos ette parisuhteen päättyessä olleet naimisissa keskenänne, pelkkä ero ei automaattisesti peruuta nimetylle kumppanille määrättyä testamenttilahjaa."],
    ["sv", "Family provision", "Familjens och andra berättigades krav på försörjning ur kvarlåtenskapen"],
  ]) {
    const catalog = catalogs.get(language);
    const keys = Object.keys(catalog).filter(key => key.startsWith(start));
    assert.equal(keys.length, 1, start);
    assert.ok(catalog[keys[0]].includes(wording), language + " " + start);
  }
});

test("provider verification and advice on personally owned work tools stay explicit", () => {
  for (const [language, start, wording] of [
    ["et", "Check beneficiary nominations and jointly owned assets with the relevant institution. Ke", "Küsige asjaomaselt asutuselt üle, kes on määratud soodustatud isikuteks ja milline vara kuulub teile koos teistega. Ärge lisage testamenti kontode sisselogimisandmeid."],
    ["nb", "You chose to leave your interest in the business with the rest of your estate. Choose a ", "Du valgte at det som går inn i dødsboet fra virksomheten, skal fordeles som resten av boet. Velg en personlig minnegjenstand her. Hvis du vil at noen andre skal få noe du bruker i virksomheten, for eksempel arbeidsverktøy du selv eier, bør du lagre ønsket i notatene og be om særskilt råd om det."],
  ]) {
    const catalog = catalogs.get(language);
    const keys = Object.keys(catalog).filter(key => key.startsWith(start));
    assert.equal(keys.length, 1, start);
    assert.ok(catalog[keys[0]].includes(wording), language + " " + start);
  }
});
