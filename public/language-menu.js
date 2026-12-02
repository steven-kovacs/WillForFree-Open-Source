import {detectLanguage, savedLanguage, setLanguage, currentLanguage, display, displayWithKitFileNames, kitFileNamesFor, languages, startupLanguageRecovery, usingPageLanguage} from "./locale.js";
import {readDownloadTermsLink} from "./download-notice.js";
import {createLanguageControl, paintLanguageControl} from "./language-control.js";
import {attributes, attrs, group, ignore, localizeCopy} from "./dom-copy.js";
import "./navigation-feedback.js";
import "./traffic.js";

// Page links start at the top, including when Safari restores a document from its cache.
// Links to a specific section keep the browser's fragment positioning.
history.scrollRestoration = "manual";
window.addEventListener("pageshow", () => {
  if (!location.hash) window.scrollTo({top:0, behavior:"instant"});
});

// Copy transcript display nodes using their authored text.
export {cloneOriginal} from "./dom-copy.js";
let documentFileNames;
const numberedPDF = name => /^\d{2}-/.test(name) ? "PDF " + name.slice(0,2) : name;
function pageCopy(source) {
  if (!documentFileNames || documentFileNames.language === currentLanguage()) return display(source);
  return displayWithKitFileNames(source, documentFileNames.filename || numberedPDF);
}
export function useKitFileNames(language) {
  if (!Object.hasOwn(languages,language)) return;
  if (documentFileNames?.language !== language) {
    documentFileNames = {language};
    usingPageLanguage(updateAll);
  }
  const selection = documentFileNames;
  if (selection.filename || selection.loading) return;
  selection.loading = kitFileNamesFor(language).then(filename => {
    selection.filename = filename;
    if (documentFileNames === selection) usingPageLanguage(updateAll);
  }, () => {
    // Keep the stable PDF numbers until the document catalog can be loaded.
    selection.loading = null;
  });
}
const walk = node => localizeCopy(node, pageCopy);
let observer;
const watch=()=>observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
function updateAll(){
  observer?.disconnect();
  walk(document.head);walk(document.body);
  for(const menu of document.querySelectorAll("[data-language-control]"))paintLanguageControl(menu);
  if(observer)watch();
}
function mount() {
  const nav=document.querySelector(".mast nav");
  if(!nav)return;
  const existing=nav.querySelector("[data-language-control]");
  if(existing){paintLanguageControl(existing);return;}
  nav.append(createLanguageControl());
  const links = nav.querySelectorAll(":scope > a[data-menu-label]");
  if (!links.length) return;
  const details=document.createElement("details");details.className="mobile-navigation";
  const summary=document.createElement("summary");summary.setAttribute("aria-label","Menu");summary.title="Menu";
  summary.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  const list=document.createElement("div");list.className="mobile-navigation-links";
  for (const link of links) {
    const copy = link.cloneNode(false);
    copy.removeAttribute("class");
    copy.removeAttribute("id");
    copy.removeAttribute("aria-label");
    copy.removeAttribute("data-menu-label");
    copy.textContent = link.dataset.menuLabel;
    list.append(copy);
  }
  const signIn = list.querySelector('a[href="/signin"]');
  if (signIn) list.append(signIn);
  details.append(summary,list);nav.append(details);walk(details);
}
document.addEventListener("wff:language",updateAll);
mount();updateAll();
observer=new MutationObserver(records=>usingPageLanguage(()=>{
  observer.disconnect();
  const dirty=new Set();
  for(const r of records) {
    if(r.type==="attributes"){if(!r.target.closest(ignore))attrs(r.target, pageCopy);continue;}
    if(r.type==="characterData"){dirty.add(r.target.parentElement);continue;}
    if(r.target.nodeType===Node.ELEMENT_NODE && r.target.matches(group))dirty.add(r.target);
    else for(const node of r.addedNodes)dirty.add(node);
  }
  for(const node of dirty)if(node?.isConnected)walk(node);
  mount();watch();
}));
watch();
const linkedTerms = document.getElementById("responsibility") && readDownloadTermsLink(location.hash);
const portalLanguage = document.querySelector(".portal-main") && new URL(location.href).searchParams.get("lang");
const linkedPortal = Object.hasOwn(languages,portalLanguage) ? portalLanguage : "";
const startupPreference = linkedTerms?.language || savedLanguage() || linkedPortal;
await setLanguage(startupPreference,{remember:false}).catch(() => {
  const language = startupPreference || detectLanguage(navigator.languages || [navigator.language]);
  const [message,retry] = startupLanguageRecovery[language];
  const site = document.querySelector("body > .site-frame:not(.account-interview-frame)");
  if (!site) return;
  document.documentElement.lang = language;
  document.title = message + " | WillForFree";
  document.dispatchEvent(new CustomEvent("wff:language-unavailable", {detail:{language,message,retry}}));
  if (site.querySelector(".slow-home")) return;
  const recovery = document.createElement("main");
  recovery.className = "language-recovery";
  recovery.lang = language;
  recovery.dataset.verbatim = "";
  const notice = document.createElement("p");
  notice.setAttribute("role","status");
  notice.textContent = message;
  const action = document.createElement("button");
  action.type = "button";
  action.className = "outline-btn";
  action.textContent = retry;
  action.addEventListener("click", () => location.reload());
  recovery.append(notice, action);
  site.hidden = true;
  const skip = document.querySelector("body > .skip");
  if (skip) skip.hidden = true;
  document.body.prepend(recovery);
});
