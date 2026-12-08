import test from "node:test";
import assert from "node:assert/strict";
import {readFile, readdir} from "node:fs/promises";
import {pages, publicPath, safeReferrer, campaignFields, eventFields, siteOrigin} from "../public/traffic-policy.js";

const root = new URL("../public/", import.meta.url);
const read = path => readFile(new URL(path,root), "utf8");
test("sitemap contains every indexable HTML page once, matching its single canonical", async () => {
  const sitemap = await read("sitemap.xml");
  const indexable = [];
  const titles = new Set(), descriptions = new Set();
  for (const file of await readdir(root,{recursive:true})) {
    if (!file.endsWith(".html")) continue;
    const html = await read(file);
    if (/<meta name="robots" content="noindex/.test(html)) continue;
    const path = "/" + file.replace(/index\.html$/, "");
    assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]), [siteOrigin + path]);
    const head = html.split("</head>", 1)[0];
    const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = head.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1];
    assert.ok(title && !titles.has(title), path + " needs a distinct search title");
    assert.ok(description && !descriptions.has(description), path + " needs a distinct description");
    titles.add(title);
    descriptions.add(description);
    indexable.push(path);
  }
  assert.deepEqual([...pages.keys()].sort(), indexable.sort());
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).sort(), indexable.map(p=>siteOrigin+p).sort());
  assert.match(await read("robots.txt"), /Sitemap: https:\/\/willforfree\.com\/sitemap\.xml/);
});
test("Google traffic events only describe public pages, published campaign labels and named actions", () => {
  assert.equal(publicPath("/our-mission/index.html"), "/our-mission/");
  assert.equal(publicPath("/partner-portal/"), null);
  assert.equal(safeReferrer("https://sub.linkedin.com/private?secret=123"), "https://linkedin.com/");
  assert.equal(safeReferrer("https://private.example.com/person"), "https://other-referral.invalid/");
  assert.equal(safeReferrer(siteOrigin+"/fine-print/?person=private#secret"), siteOrigin+"/fine-print/");
  const campaign = campaignFields("?utm_source=partner&utm_medium=email&utm_campaign=broker-outreach&utm_content=private");
  assert.deepEqual(campaign, {campaign_source:"partner", campaign_medium:"email", campaign_name:"broker-outreach"});
  assert.deepEqual(campaignFields("?utm_campaign=private&utm_source=private"), {});
  assert.equal(eventFields("form_submit","/","",{}), null);
  assert.equal(eventFields("page_view","/partner-portal/","",{}), null);
  const fields = eventFields("kit_download_start","/","",{campaign_name:"private",answer:"private"});
  assert.deepEqual(fields, {page_location:siteOrigin+"/", page_title:"WillForFree", page_referrer:""});
});

test("social traffic uses only approved source and campaign labels and a canonical referrer", () => {
  const sources = {
    instagram: ["l.instagram.com", "ig.me", "instagr.am"],
    tiktok: ["www.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"],
    youtube: ["m.youtube.com", "youtu.be", "youtube-nocookie.com"],
  };
  for (const [source, domains] of Object.entries(sources)) {
    for (const host of domains) {
      assert.equal(safeReferrer(`https://${host}/profile/private?token=secret#private`), `https://${source}.com/`);
      assert.equal(safeReferrer(`https://${host}.example.test/private`), "https://other-referral.invalid/");
    }
    const tags = campaignFields(`?utm_source=${source}&utm_medium=social&utm_campaign=launch-video-02&utm_content=private`);
    assert.deepEqual(tags, {campaign_source:source, campaign_medium:"social", campaign_name:"launch-video-02"});
    const referrer = `https://${domains[0]}/profile/private?token=secret`;
    assert.deepEqual(eventFields("kit_download_start", "/", referrer, {...tags, account:"private", jurisdiction:"private"}), {
      page_title: "WillForFree", page_location: siteOrigin + "/", page_referrer: `https://${source}.com/`, ...tags,
    });
  }
  assert.deepEqual(campaignFields("?utm_source=instagram&utm_medium=social&utm_campaign=launch-video-99"), {campaign_source:"instagram", campaign_medium:"social"});
  assert.deepEqual(campaignFields("?utm_source=partner&utm_medium=email&utm_campaign=launch-video-01"), {campaign_source:"partner", campaign_medium:"email"});
  assert.doesNotMatch(JSON.stringify(eventFields("page_view", "/", "", {campaign_name:"launch-video-03"})), /launch-video/);
});
