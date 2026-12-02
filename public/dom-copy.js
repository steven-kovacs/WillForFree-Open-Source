import {currentLanguage, display, hasCopy} from "./locale.js";

// Copy transcript display nodes with their authored text so earlier turns follow a later language switch.
export function cloneOriginal(node) {
  if(node.nodeType===Node.TEXT_NODE)return document.createTextNode(remember(node,node.data).source);
  const clone=node.cloneNode(false);
  for(const c of node.childNodes)clone.append(cloneOriginal(c));
  return clone;
}
export const ignore = "script, style, svg, noscript, [data-verbatim], [data-language-control]";
const inline = new Set("SPAN A STRONG EM B I ABBR CODE TIME SMALL BR SVG IMG WBR".split(" "));
const leaf = new Set(["BR","SVG","IMG","WBR"]);
export const group = "p,h1,h2,h3,h4,li,dt,dd,figcaption,summary,label,legend,button,a,small,strong,em,span,th,td,option,title";
export const attributes = ["aria-label","aria-description","aria-valuetext","placeholder","alt","title","content","label"];
const translatedMeta = 'meta:is([name="description"], [property="og:title"], [property="og:description"], [property="og:image:alt"])';
const originals = new WeakMap(), attrOriginals = new WeakMap(), structures = new WeakMap();
function remember(node, text) {
  const prior = originals.get(node);
  return prior?.last === text ? prior : {source:text,last:text};
}
function text(node, copy) {
  const state=remember(node,node.data);
  const next=copy(state.source);
  if(node.data!==next) node.data=next;
  state.last=next; originals.set(node,state);
}
export function attrs(node, copy = display) {
  const records=attrOriginals.get(node) || {};
  for (const name of attributes) {
    if(!node.hasAttribute(name) || (name==="content" && !node.matches(translatedMeta))) continue;
    const current=node.getAttribute(name), prev=records[name];
    const source=prev?.last===current ? prev.source : current;
    const next=copy(source);
    if(current!==next)node.setAttribute(name,next);
    records[name]={source,last:next};
  }
  attrOriginals.set(node,records);
}
function readStructure(node) {
  const elements=[];
  function content(el) {
    let out="";
    for(const child of el.childNodes) {
      if(child.nodeType===Node.TEXT_NODE){out+=remember(child,child.data).source;continue;}
      if(child.nodeType!==Node.ELEMENT_NODE)continue;
      const tag=child.tagName.toUpperCase();
      if(!inline.has(tag) || child.matches("[data-verbatim]"))throw 0;
      const i=elements.push(child)-1;
      out+=leaf.has(tag) || child.hasAttribute("data-localized-label") || child.getAttribute("aria-hidden")==="true" ? "{"+i+"/}" : "{"+i+"+}"+content(child)+"{"+i+"-}";
    }
    return out;
  }
  try{const source=content(node);return {source,elements,rendered:null};}catch{return null;}
}
// Reorder the original inline elements so translated sentences keep working links and emphasis.
// Translations are plain text. Only the element references already in the source may be reused.
function rich(node, copy) {
  if(!node.children.length || !node.matches(group))return false;
  let state=structures.get(node);
  if(state && state.rendered!==node.innerHTML) state=null;
  if(!state)state=readStructure(node);
  if(!state)return false;
  const key=state.source.replace(/\s+/gu," ").trim();
  if(!hasCopy(key) && !structures.has(node))return false;
  const out=hasCopy(key)?copy(key):state.source;
  const language=currentLanguage();
  if(state.value===out && state.language===language && state.rendered===node.innerHTML)return true;
  const root=document.createDocumentFragment(), stack=[root], frames=[], used=new Set();
  let cursor=0;
  for(const match of out.matchAll(/\{(\d+)([+\-/])\}/g)) {
    stack.at(-1).append(out.slice(cursor,match.index));cursor=match.index+match[0].length;
    const n=Number(match[1]), code=match[2], el=state.elements[n];
    if(!el)return false;
    if(code==="-"){if(frames.pop()!==n)return false;stack.pop();continue;}
    if(used.has(n))return false;used.add(n);
    // Build in detached fragments and commit only after checking all nesting.
    const slot=document.createComment("wff:"+n);stack.at(-1).append(slot);
    if(code==="+"){frames.push(n);slot._wffContent=document.createDocumentFragment();stack.push(slot._wffContent);}
  }
  if(stack.length!==1 || used.size!==state.elements.length)return false;
  root.append(out.slice(cursor));
  function restore(parent) {
    for(const child of [...parent.childNodes]) {
      if(child.nodeType!==Node.COMMENT_NODE)continue;
      const el=state.elements[Number(child.data.slice(4))];
      if(child._wffContent){restore(child._wffContent);el.replaceChildren(child._wffContent);}
      if(el.hasAttribute("data-localized-label"))localizeCopy(el, copy);
      else attrs(el, copy);
      child.replaceWith(el);
    }
  }
  restore(root);node.replaceChildren(root);state.value=out;state.language=language;state.rendered=node.innerHTML;structures.set(node,state);
  return true;
}
export function localizeCopy(node, copy = display) {
  if(node.nodeType===Node.TEXT_NODE){if(!node.parentElement?.closest(ignore))text(node, copy);return;}
  if(node.nodeType!==Node.ELEMENT_NODE || node.closest(ignore))return;
  attrs(node, copy);if(rich(node, copy))return;
  for(const child of [...node.childNodes])localizeCopy(child, copy);
}
