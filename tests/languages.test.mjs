import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {runInNewContext} from "node:vm";
import {clearWording, currentLanguage, detectLanguage, display, displayWithKitFileNames, duringKit, kitArchiveName, kitFileName, kitFileNamesFor, languages, parseWholeAmount, sentence, setLanguage, sourceChoice, sourcePattern, startupLanguageRecovery, wording} from "../public/locale.js";
import {sections} from "../public/document.js";
import {cash,combinedGiftHint,giftEntryLimit,item} from "../public/extras.js";
import {interviewCards} from "../public/interview-copy.js";
import {markets, profile, regions} from "../public/markets.js";
import {downloadAgreement, downloadLiability, downloadNotice, readDownloadTermsLink} from "../public/download-notice.js";
import {britishPosthumousBirth} from "../public/suitability.js";
import {partnerResidue} from "../public/survival.js";
import {retainedCheckRows} from "../public/planning.js";
import {planningEntries, preserveAsNotes, questions, readAnswer, recordedCard, usesEarlierChoicesNotice, validateState} from "../public/will.js";
import {hasSensitive} from "../public/flow.js";
import {manageTurn} from "../public/conversation.js";
import {representsSomeoneElse} from "../public/local-wording.js";
import {fixture} from "./fixtures.mjs";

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
      if(source.includes("“No or unsure”"))assert.ok(target.includes(catalog["No or unsure"]),code+" "+source);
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
      assert.ok(readAnswer(recipient, joined).error, language);
      assert.ok(readAnswer(people, joined).error, language);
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
