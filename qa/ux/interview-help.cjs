// Run against a loopback preview. All helper requests are intercepted before they can leave WebKit.
const assert=require("node:assert/strict");
const {readFile}=require("node:fs/promises");
const path=require("node:path");
const {webkit}=require(process.env.WFF_PLAYWRIGHT || "playwright");
const samples=require("./help-challenges.json");
const base=process.env.WFF_QA_URL || "http://127.0.0.1:4197";
assert.ok(["localhost","127.0.0.1","[::1]"].includes(new URL(base).hostname));

async function checkLocale(browser,lang,{guidance,helpMenu,helpFor}) {
  const {profile}=await import("../../public/markets.js");
  const {display,setLanguage,hasCopy}=await import("../../public/locale.js");
  const place=profile({country:"CA",region:"ON"});
  const ctx=await browser.newContext({locale:lang,viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce",serviceWorkers:"block"});
  const posts=[],errors=[],input=samples[lang];
  try {
    await ctx.route("**/*",r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
    await ctx.route("https://get.geojs.io/**",r=>r.fulfill({json:{country_code:"CA",region:"Ontario"}}));
    await ctx.route("**/runtime.json",r=>r.fulfill({json:{release:"workbench",topicHelp:true}}));
    await ctx.route("**/api/topic",r=>{posts.push(r.request().postDataJSON());return r.fulfill({json:{mode:"local",topic:"privacy"}});});
    await ctx.addInitScript(code=>localStorage.setItem("wff-language",code),lang);
    const p=await ctx.newPage();
    p.setDefaultTimeout(8000);
    p.on("pageerror",e=>errors.push(e.message));
    await setLanguage(lang,{remember:false});
    await p.goto(base+"/");
    await p.waitForFunction(code=>document.documentElement.lang===code,lang);
    await p.locator("[data-start=start]").click();
    await p.locator("#country").selectOption("CA");await p.locator("#region").selectOption("ON");await p.locator("#use-place").click();
    await p.locator('#quick button[data-value="No"]').click();
    const sameStep=p.locator('#conversation[data-stage="chat"][data-question="eligible"][data-part="0"]');
    await sameStep.waitFor();
    const replies=p.locator("#messages .assistant"),field=p.locator("#reply");
    for(const [key,subject] of Object.entries({witness:"beforeMethod",expenses:"expenses",tax:"tax",notaryCost:"cost",foreign:"international",unsupported:"unknown",uncertainty:null})){
      const before=await replies.count();
      await field.fill(input[key]);await field.press("Enter");
      await replies.nth(before).waitFor();
      assert.ok(await sameStep.isVisible(),lang+"/"+key);
      const bubble=replies.last().locator(".bubble");
      if(subject){
        const expected=display(guidance[subject]);
        assert.ok(lang==="en" || hasCopy(guidance[subject]),lang+"/"+subject);
        await bubble.getByText(expected,{exact:false}).or(bubble.filter({hasText:expected})).first().waitFor();
      }
      if(key==="unsupported"){
        const menu=bubble.locator(".help-topics");await menu.locator("summary").click();
        const buttons=menu.locator('button[aria-haspopup="dialog"]');
        assert.equal(await buttons.count(),helpMenu.length);
        for(let i=0;i<helpMenu.length;i++){
          const [topic,title]=helpMenu[i],label=display(title),trigger=buttons.nth(i);
          assert.ok(lang==="en" || hasCopy(title),lang+"/"+title);
          assert.equal(await trigger.innerText(),label);
          await trigger.scrollIntoViewIfNeeded();
          const position=()=>trigger.evaluate(el=>el.getBoundingClientRect().top);
          const top=await position();
          await trigger.tap();
          const dialog=p.getByRole("dialog",{name:label,exact:true});
          const shown=await dialog.evaluate(el=>{
            const rect=el.getBoundingClientRect();
            return {
              visible:el.matches(":modal") && rect.top>=0 && rect.bottom<=innerHeight && el.scrollWidth<=el.clientWidth,
              focused:document.activeElement===el.querySelector("h2"),
              answer:el.querySelector("p").innerText,
              source:el.querySelector("a").innerText,
            };
          });
          assert.deepEqual(shown,{visible:true,focused:true,answer:display(helpFor(topic,place)),source:display("Where to check the rules")},lang+"/"+label);
          await dialog.getByRole("button",{name:display("Close"),exact:true}).tap();
          assert.ok(await trigger.evaluate(el=>el===document.activeElement),lang+"/"+label);
          assert.equal(await position(),top,lang+"/"+label);
        }
        await menu.locator("summary").click();
      }
    }
    await field.fill(input.name);await p.locator("#browse-help").click();
    const privacy=p.locator("#messages .help-topics[open]").last().getByRole("button",{name:display("Is this private?"),exact:true});
    await privacy.tap();
    await p.locator("#help-topic-dialog[open]").waitFor();
    // A tap on the backdrop above Start over must only dismiss Help.
    const restart=await p.locator("#restart").boundingBox();
    await p.touchscreen.tap(restart.x+restart.width/2,restart.y+restart.height/2);
    await p.locator("#help-topic-dialog").waitFor({state:"hidden"});
    assert.equal(await p.locator("dialog[open]").count(),0,lang);
    assert.ok(await privacy.evaluate(el=>el===document.activeElement),lang);
    await privacy.press("Enter");
    await p.locator("#help-topic-dialog[open]").waitFor();
    await p.keyboard.press("Escape");
    await p.locator("#help-topic-dialog").waitFor({state:"hidden"});
    assert.ok(await sameStep.isVisible(),lang);
    assert.equal(await field.inputValue(),input.name,lang);
    await field.fill(input.pressure);await field.press("Enter");
    await p.locator('#conversation[data-stage="helper"]').waitFor();
    assert.equal(await p.locator("#review .chat-recap .help-topics").count(),0);
    assert.deepEqual(posts,[],lang);assert.deepEqual(errors,[],lang);
  } finally {await ctx.close();}
}
(async()=>{
  globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(await readFile(path.join(__dirname,"../../public",url),"utf8"))});
  const resources=await import("../../public/interview-help.js");
  const codes=process.argv.length>2?process.argv.slice(2):Object.keys(samples);
  const browser=await webkit.launch();
  try {
    for(const lang of codes)await checkLocale(browser,lang,resources);
    console.log(JSON.stringify({languages:codes.length,typed:8*codes.length,menuSelections:resources.helpMenu.length*codes.length,draftChecks:codes.length,helperPosts:0}));
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
