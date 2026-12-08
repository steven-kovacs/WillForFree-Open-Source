// Only these public routes and actions can cross from the site into the Google tag frame.
export const siteOrigin = "https://willforfree.com";
export const frameOrigin = "https://partners.willforfree.com";
export const measurementId = "G-SQH3WZCPF9";
export const pages = new Map([
  ["/", "WillForFree"], ["/free-and-private/", "Free and private"],
  ["/why-do-i-need-a-will/", "Why do I need a will?"],
  ["/why-do-i-need-a-will/after-the-will/", "After the will"],
  ["/our-mission/", "Our Mission"], ["/fine-print/", "The fine print"],
  ["/partners/", "Sponsor free wills"], ["/partners/brief/", "Sponsorship brief"],
  ["/partners/ideas/", "Partnership ideas by industry"], ["/open-source/", "Open source"],
]);
const actions = new Set(["page_view", "interview_start", "kit_download_start", "sponsor_inquiry_sent"]);
const socialSources = ["instagram", "tiktok", "youtube"];
const socialCampaigns = ["launch-video-01", "launch-video-02", "launch-video-03"];
const campaigns = {
  source: ["google", "bing", "newsletter", "partner", "linkedin", "facebook", "reddit", "minddrive", ...socialSources],
  medium: ["organic", "email", "referral", "social", "cpc", "print", "qr"],
  name: ["launch", "partner-outreach", "newsletter", "community", "broker-outreach", ...socialCampaigns],
};
function safeCampaign(valueFor) {
  const result = {};
  for (const [field, allowed] of Object.entries(campaigns)) {
    const value = valueFor(field);
    if (allowed.includes(value)) result["campaign_" + field] = value;
  }
  if (socialCampaigns.includes(result.campaign_name) &&
      !(socialSources.includes(result.campaign_source) && result.campaign_medium === "social")) delete result.campaign_name;
  return result;
}
export function campaignFields(query) {
  const parameters = new URLSearchParams(query);
  return safeCampaign(field => parameters.get("utm_" + (field === "name" ? "campaign" : field))?.toLowerCase());
}
export function publicPath(path) {
  const canonical = path.replace(/\/index\.html$/, "/").replace(/([^/])$/, "$1/");
  return pages.has(canonical) ? canonical : null;
}
export function safeReferrer(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol)) return "";
    if (url.origin === siteOrigin) return siteOrigin + (publicPath(url.pathname) || "/");
    // Keep common acquisition sources. Subdomains can contain a person's name.
    const known = ["google.com", "google.ca", "google.co.uk", "google.com.au", "google.co.nz", "google.ie", "google.fr", "google.de", "google.at",
      "google.be", "google.es", "google.it", "google.nl", "google.se", "google.no", "google.dk", "google.fi",
      "google.pl", "google.cz", "google.sk", "google.is", "google.com.mt", "google.hr", "google.ee", "google.com.sg", "bing.com", "duckduckgo.com", "search.yahoo.com",
      "linkedin.com", "facebook.com", "instagram.com", "reddit.com", "youtube.com", "tiktok.com", "t.co", "minddrive.io"];
    const redirectDomains = {"ig.me": "instagram.com", "instagr.am": "instagram.com", "youtu.be": "youtube.com", "youtube-nocookie.com": "youtube.com"};
    if (Object.hasOwn(redirectDomains, url.hostname)) return "https://" + redirectDomains[url.hostname] + "/";
    const host = known.find(name => url.hostname === name || url.hostname.endsWith("." + name));
    return host ? "https://" + host + "/" : "https://other-referral.invalid/";
  } catch { return ""; }
}
export function eventFields(name, path, referrer, campaign) {
  if (!actions.has(name) || !pages.has(path)) return null;
  return {page_location: siteOrigin + path, page_title: pages.get(path), page_referrer: safeReferrer(referrer),
    ...safeCampaign(key => campaign?.["campaign_" + key]),
  };
}
