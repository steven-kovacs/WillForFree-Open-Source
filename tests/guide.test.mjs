import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {markets, regions, profile} from "../public/markets.js";
import {guideResources} from "../public/guide-sources.js";
import {afterCareExample, afterWillReading} from "../public/after-will-sources.js";

test("Chinese will and guide line breaks keep punctuation with its text without changing names or graphemes", async () => {
  const {chineseLineUnits} = await import("../public/companion-pdf.js");
  const words = ["《", "继承法", "》", "第", "57", "条", "，", "由", "Renée Morgan", "（", "本人", "）", "。"];
  assert.deepEqual(chineseLineUnits(words), ["《继承法》", "第", "57", "条，", "由", "Renée Morgan", "（本人）。"]);
  const letters = ["甲", "乙", "“", "e\u0301", "！", "”", "丙", "。"];
  assert.deepEqual(chineseLineUnits(letters), ["甲", "乙", "“e\u0301！”", "丙。"]);
  assert.equal(chineseLineUnits(["甲", "，乙", "（", "丙）"], " ").join(" "), "甲 ，乙 （ 丙）");
  const marks = ["字", ...Array(24).fill("！")];
  const runs = chineseLineUnits(marks, "", s => s.length <= 5);
  assert.ok(runs.every(s => s.length <= 5));
  assert.equal(runs.join(""), marks.join(""));
});

test("a closing line fits above the guide footer and moves with the next paragraph if it would be stranded", async t => {
  const pdf = await import("pdf-lib");
  const {renderCompanion} = await import("../public/companion-pdf.js");
  const original = Object.getOwnPropertyDescriptor(globalThis, "document");
  Object.defineProperty(globalThis, "document", {configurable:true, value:{
    createElement: () => ({getContext: () => ({})}),
  }});
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "document", original);
    else delete globalThis.document;
  });
  const paragraph = Array(18).fill("Signing guide text.").join("\n");
  const closing = "Find the official sources in 00-Start-here.pdf.";
  const next = "This paragraph belongs on the next page.";
  for (const extra of [false, true]) {
    const doc = await pdf.PDFDocument.create();
    const regular = await doc.embedFont(pdf.StandardFonts.Helvetica);
    const bold = await doc.embedFont(pdf.StandardFonts.HelveticaBold);
    const drawn = [];
    const addPage = doc.addPage.bind(doc);
    t.mock.method(doc, "addPage", (...args) => {
      const page = addPage(...args);
      const drawText = page.drawText.bind(page);
      t.mock.method(page, "drawText", (value, options) => {
        drawn.push({value, y:options.y, page:doc.getPageCount()});
        return drawText(value, options);
      });
      return page;
    });
    await renderCompanion({pdf, doc, regular, bold}, {country:"CA", label:"Alberta"}, "Signing and next steps", ({body}) => {
      body(paragraph);
      body(paragraph);
      body(closing);
      if (extra) body(next);
    });
    // Companion blocks are laid out after the callback, once the final lines are known.
    assert.equal(doc.getPageCount(), extra ? 2 : 1);
    const lines = drawn.filter(row => row.value === closing || row.value === next);
    assert.deepEqual(lines.map(row => [row.value, row.page]), extra ? [[closing, 2], [next, 2]] : [[closing, 1]]);
    if (!extra) assert.equal(lines[0].y, 73);
    assert.equal(drawn.filter(row => row.value === "Signing guide text.").length, 36);
    assert.ok(drawn.filter(row => row.y !== 27).every(row => row.y >= 61));
  }
});

test("a long personal response stays with its label, including a prohibition near a page break", async t => {
  const pdf = await import("pdf-lib");
  const {renderCompanion} = await import("../public/companion-pdf.js");
  const original = Object.getOwnPropertyDescriptor(globalThis, "document");
  Object.defineProperty(globalThis, "document", {configurable:true, value:{createElement: () => ({getContext: () => ({})})}});
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "document", original);
    else delete globalThis.document;
  });
  async function render(country, preceding, answer, closing) {
    const doc = await pdf.PDFDocument.create();
    const regular = await doc.embedFont(pdf.StandardFonts.Helvetica);
    const bold = await doc.embedFont(pdf.StandardFonts.HelveticaBold);
    const drawn = [];
    const addPage = doc.addPage.bind(doc);
    t.mock.method(doc, "addPage", (...args) => {
      const page=addPage(...args), drawText=page.drawText.bind(page);
      t.mock.method(page, "drawText", (value, options) => {
        if(options.y!==27)drawn.push({value,y:options.y,page:doc.getPageCount()});
        return drawText(value, options);
      });
      return page;
    });
    await renderCompanion({pdf,doc,regular,bold},{country,label:"Location"},"Answers",({body,entry})=>{
      body(Array(preceding).fill("Earlier answer.").join("\n"));
      entry("Memorial",answer.join("\n"),true);
      if(closing)entry("Next choice",Array(closing).fill("Keep my earlier choice.").join("\n"));
    });
    assert.ok(drawn.every(row=>row.y>=61));
    const start=drawn.findIndex(row=>row.value==="Memorial");
    assert.ok(start>0);
    const group=drawn.slice(start,start+answer.length+1);
    assert.deepEqual(group.map(row=>row.value),["Memorial",...answer]);
    return {pages:doc.getPageCount(),group,drawn};
  }
  const answer=["Open the doors.","Set out the album.","Read a poem.",
    "Pongan la versión instrumental de Lumière du matin. No",
    "pongan la versión cantada de Lumière du matin.","Pause in silence."];
  for(const [country,lines] of [["US",33],["DE",36]]){
    const close=await render(country,lines,answer,7);
    assert.equal(close.pages,2);
    assert.ok(close.group.every(row=>row.page===2),country+" split the answer");
    const fits=await render(country,lines-4,answer,false);
    assert.equal(fits.pages,1);
    const tail=await render(country,lines-6,[...answer,"A reading.","Tea.","Music.","End."],1);
    assert.equal(tail.pages,2);
    assert.ok(tail.group.every(row=>row.page===2));
    assert.equal(tail.drawn.at(-1).page,2);
    const huge=await render(country,lines,Array.from({length:55},(_,i)=>"Line "+i),false);
    assert.ok(new Set(huge.group.map(row=>row.page)).size>1);
  }
});

test("after-will sources cover all 97 homes and never assign a different place to match a language", () => {
  let count = 0;
  for (const country of Object.keys(markets)) for (const region of Object.keys(regions[country] || {"":true})) {
    const place = {country, region};
    const key = region ? country + "-" + region : country;
    const rows = afterWillReading(place);
    assert.ok(rows.some(source => source.area === key), key);
    for (const source of rows) {
      assert.ok(source.area === key || source.area === country, key);
      assert.equal(new URL(source.url).protocol, "https:");
      assert.ok(source.publisher && source.label);
    }
    const signatures = entries => entries.map(({area, topic, label}) => [area, topic, label]);
    for (const lang of ["fr", "zh-Hans"]) assert.deepEqual(signatures(afterWillReading(place, lang)), signatures(rows));
    count++;
  }
  assert.equal(count, 97);
  for (const place of [null, {country:"US",region:""}, {country:"GB",region:"XX"}]) {
    assert.deepEqual(afterWillReading(place), []);
    assert.equal(afterCareExample(place), "");
  }
});

test("funeral preparations include personal plans and local donation records need no assumed signup method", async () => {
  const step = "Tell them where to find any arrangements you’ve already made. If organ donation matters to you, check how your local system records your choice.";
  const guide = await readFile(new URL("../public/why-do-i-need-a-will/after-the-will/index.html", import.meta.url), "utf8");
  assert.ok(guide.includes(step));
  // Preserve the reviewed phrases for arrangements made independently or with another
  // person, and a choice recorded either by a service or by the reader.
  const phrases = {
    da: ["det, du allerede har arrangeret", "dit valg registreres"],
    et: ["teie otsus kirja pannakse"],
    fi: ["miten päätöksesi kirjataan"],
    fr: ["comment votre choix est consigné"],
    hr: ["svemu što ste već pripremili za pogreb"],
    is: ["það sem þú hefur þegar undirbúið", "hvernig ákvörðun þín er skráð"],
    nb: ["det du allerede har ordnet", "undersøk hvordan valget ditt registreres"],
    sv: ["det du redan har ordnat", "hur ditt val registreras"],
  };
  for (const [language, expected] of Object.entries(phrases)) {
    const file = new URL(`../public/locales/${language}.json`, import.meta.url);
    const text = JSON.parse(await readFile(file, "utf8"))[step];
    for (const phrase of expected) assert.ok(text?.includes(phrase), language + " missing " + phrase);
  }
});

test("after-will reading distinguishes an authority, a treatment directive and a local contact", () => {
  const source = (place, topic, lang) => afterWillReading(place, lang).find(row => row.topic === topic);
  const qc = {country:"CA",region:"QC"};
  assert.match(source(qc, "care", "fr").url, /directives-medicales-anticipees/);
  assert.match(source(qc, "money", "fr").url, /mandat-de-protection/);
  assert.match(afterCareExample(qc), /takes effect after a court approves it/);
  assert.match(source(qc, "beneficiaries", "en").url, /lautorite.qc.ca/);
  assert.match(source({country:"CA",region:"ON"}, "care").url, /ontario.ca/);
  assert.equal(source({country:"CA",region:"NU"}, "care").label, "Find a community health centre");
  assert.match(source({country:"AU",region:"NSW"}, "care").url, /service.nsw.gov.au/);
  assert.match(source({country:"GB",region:"SCT"}, "money").url, /scotland/);
  assert.ok(!afterCareExample({country:"GB",region:"SCT"}));
  assert.match(source({country:"US",region:"CA"}, "trusts").url, /oag.ca.gov/);
  assert.match(source({country:"PT",region:""}, "care", "en").url, /sns24.gov.pt/);
});

test("after-will link labels distinguish the local institutions and the decisions they cover", () => {
  const label = (country, region, topic) => afterWillReading({country, region}).find(row => row.topic === topic).label;
  assert.equal(label("AU", "NSW", "beneficiaries"), "Superannuation death benefits");
  assert.equal(label("US", "CA", "beneficiaries"), "Retirement plan and IRA beneficiaries");
  assert.equal(label("SK", "", "beneficiaries"), "Beneficiaries of second-pillar retirement savings");
  assert.equal(label("HR", "", "money"), "Guardianship for adults");
  assert.equal(label("PL", "", "care"), "Patients’ right to health information");
  assert.equal(label("SK", "", "care"), "Patient information and consent");
});

test("every supported home has a local estate source and a national business source", () => {
  const sources = new Set();
  for (const country of Object.keys(markets)) {
    for (const region of Object.keys(regions[country] || {"": true})) {
      const p = profile({country, region});
      const {family, business} = guideResources(p, "en");
      assert.equal(new URL(family).protocol, "https:", p.key);
      assert.equal(new URL(business).protocol, "https:", p.key);
      if (p.key !== "GB-WLS") assert.ok(!sources.has(family), p.key);
      sources.add(family);
      if (country !== "CA") assert.doesNotMatch(business, /canada\.ca/);
    }
  }
  assert.equal(sources.size, 96); // England and Wales share the same guide.
});

test("local examples follow the province and language choices preserve jurisdiction", () => {
  for (const [region, domain] of [["NS", "novascotia.ca"], ["NB", "laws.gnb.ca"], ["PE", "www.princeedwardisland.ca"]]) {
    const {example, family} = guideResources(profile({country:"CA", region}), "fr");
    assert.equal(new URL(example.href).hostname, domain);
    assert.doesNotMatch(family, /ontario|gov\.uk|europa/);
  }
  assert.match(guideResources(profile({country:"CA",region:"NB"}), "fr").family, /\/fr\/successions\//);
  const german = profile({country:"DE",region:""});
  assert.match(guideResources(german,"fr").family, /\/de_fr$/);
  assert.match(guideResources(german,"zh-Hans").family, /\/de_en$/);
  assert.equal(guideResources(german,"en").example, undefined);
});

function tabStorage(t) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  const values = new Map();
  Object.defineProperty(globalThis, "sessionStorage", {configurable:true, value:{
    setItem: (key, value) => values.set(key, value),
    getItem: key => values.get(key),
  }});
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "sessionStorage", original);
    else delete globalThis.sessionStorage;
  });
  return values;
}

test("the home override wins over a pending automatic lookup and the old guide preference", async t => {
  const values = tabStorage(t);
  values.set("wff-guide-location", "CA-PE");
  const home = await import("../public/home-location.js?manual");
  assert.equal(home.readHomeLocation(), null);
  let finish;
  const fetcher = t.mock.method(globalThis, "fetch", () => new Promise(resolve => { finish = resolve; }));
  const pending = home.resolveHomeLocation();
  assert.equal(home.resolveHomeLocation(), pending);
  const selected = {country:"CA", region:"NS"};
  home.setHomeLocation({...selected, name:"Discard this"});
  finish({ok:true, json:async () => ({country_code:"CA",region:"Prince Edward Island"})});
  assert.deepEqual(await pending, selected);
  assert.equal(values.get("wff-home-location"), "selected:CA-NS");
  const nextPage = await import("../public/home-location.js?another-page");
  assert.deepEqual(await nextPage.resolveHomeLocation(), selected);
  assert.deepEqual(nextPage.readHomeLocation({confirmedOnly: true}), selected);
  assert.equal(fetcher.mock.callCount(), 1);
  assert.throws(() => home.setHomeLocation({country:"CA",region:"XX"}), /Unknown jurisdiction/);
});

test("automatic guidance is shared only for a complete supported jurisdiction", async t => {
  const values = tabStorage(t);
  let region = "unknown region";
  t.mock.method(globalThis, "fetch", async () => ({
    ok: true, json: async () => ({country_code:"CA", region}),
  }));
  const unknown = await import("../public/home-location.js?incomplete");
  assert.deepEqual(await unknown.resolveHomeLocation(), {country:"CA",region:""});
  assert.equal(values.size, 0);
  values.set("wff-home-location", "CA-ON-extra");
  const home = await import("../public/home-location.js?auto");
  assert.equal(home.readHomeLocation(), null);
  region = "Prince Edward Island";
  assert.deepEqual(await home.resolveHomeLocation(), {country:"CA",region:"PE"});
  assert.equal(values.get("wff-home-location"), "CA-PE");
  assert.equal(home.readHomeLocation({confirmedOnly: true}), null);
  home.setHomeLocation(home.readHomeLocation());
  assert.deepEqual(home.readHomeLocation({confirmedOnly: true}), {country:"CA",region:"PE"});
});

test("manual changes remain usable in the current document when storage rejects writes", async t => {
  tabStorage(t);
  t.mock.method(sessionStorage, "setItem", () => { throw Error("Storage unavailable"); });
  const home = await import("../public/home-location.js?no-storage");
  home.setHomeLocation({country:"DE",region:""});
  assert.deepEqual(await home.resolveHomeLocation(), {country:"DE",region:""});
  assert.deepEqual(home.readHomeLocation({confirmedOnly: true}), {country:"DE",region:""});
});
