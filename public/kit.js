import { kitArchiveName, kitFileName, duringKit, currentLanguage, display, editionNotice, sentence, translatedList, wording } from "./locale.js";
import { usWillGuidance } from "./us-sources.js";
import { connecticutService, executorResidenceGuide } from "./executor-residence.js";
import { verifyFormTemplate, invalidateTexasForms, loadMaineForm, loadTexasForms, unavailableKitFile } from "./publisher-forms.js";
import {ownEstateClause, jointWillRules, priorDesignationGuide, priorDesignationSources, appointmentContacts, appointmentPapers, appointmentRequest, californiaBond, californiaCommunityShare, californiaCustodianScope, californiaDefaultHeirs, californiaDescendantShares, californiaGuardianScope, custodySources, executorAgeInstruction, procedureTitle, extraSources, hasMaineCourtReferral, maineProbateCourts, mainePublisher, maineSpouseAmount, maineStatuteNotice, texasCustody, texasFamilyHome, texasGuardianGuidance, texasUnsignedChoice, superannuationSource } from "./procedures.js";
import { executionProfile, nunavutWritingInstructions } from "./markets.js";
import { downloadNotice } from "./download-notice.js";
import {latinPdfText} from "./characters.js";
import { bilingualTexas, bilingualTexasFieldLabels } from "./texas-bilingual.js";
import { placeForSession } from "./release.js";
import { texasGiftRows } from "./court-gift-rows.js";
import {warning,hasPrior,previousAdvice,careEntries,skipped,petAdvice,funeralInstructions,maineCharity,questionToDiscuss} from "./planning.js";
import {witnessDetails, ctSources, proofSource, proofLabel, funeralSource, funeralLabel, resourceFor, benefitsQuestion} from "./estate-planning.js";
import { item, needsAdvice, notesEntries, wishesProfile, giftList, instrumentGifts, courtDeferred, giftText } from "./extras.js";
import { validateState, questions, savedAnswerText, planningEntries, usesEarlierChoicesNotice } from "./will.js";
import { sections, signing, after, fixedSigning } from "./document.js";
import { courtSpouseInherits, texasChildlessSpouseGift, texasResidueChoices } from "./survival.js";
import { ownsBusiness, blankBusinessGuide, businessChecklist, businessFile } from "./business.js";
import { chineseLineUnits, renderCompanion } from "./companion-pdf.js";
import { kitWordmark } from "./kit-brand.js";
import { YES, interviewCards, namedHeirs, friendlyValue, reviewLabel, mattersForReview } from "./interview-copy.js";
const scripts = new Map();
function library(path, name, signal) {
  if (globalThis[name]) return Promise.resolve(globalThis[name]);
  if (!scripts.has(path))
    scripts.set(
      path,
      new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = path;
        const cleanup = () => {
          s.onload = s.onerror = null;
          signal?.removeEventListener("abort", retry);
        };
        const retry = () => {
          cleanup();
          s.remove();
          scripts.delete(path);
          reject(Error("Could not load the document tools. Please retry."));
        };
        s.onload = () => {
          cleanup();
          if (globalThis[name]) resolve(globalThis[name]);
          else retry();
        };
        s.onerror = retry;
        signal?.addEventListener("abort", retry, {once:true});
        document.head.append(s);
      }),
    );
  return scripts.get(path);
}
const assets = new Map();
function invalidateAsset(path, request) {
  if (assets.get(path) === request) assets.set(path, null);
}
function bytes(path, signal) {
  const cached = assets.get(path);
  if (cached) return cached;
  const cache = cached === null ? "reload" : "default";
  const request = fetch(path, { credentials: "same-origin", cache, signal })
    .then(response => {
      if (!response.ok) throw Error(`Document request returned HTTP ${response.status}`);
      return response.arrayBuffer();
    })
    .catch(cause => {
      invalidateAsset(path, request);
      throw Error(unavailableKitFile, { cause });
    });
  assets.set(path, request);
  return request;
}
async function decodeAsset(path, decode) {
  const request = bytes(path);
  const data = await request;
  try {
    return await decode(data);
  } catch (cause) {
    // Another document in this kit may already have retried this asset.
    invalidateAsset(path, request);
    throw Error(unavailableKitFile, { cause });
  }
}
async function pdfTools(signal) {
  const [pdf, fontkit] = await Promise.all([
    library("/vendor/pdf-lib.min.js", "PDFLib", signal),
    library("/vendor/fontkit-1.1.1.min.js", "fontkit", signal),
  ]);
  return { pdf, fontkit };
}
// Everybody making a PDF requests the same three assets. Font selection for names stays in the tab.
const fontPaths = {
  regular: "/fonts/wff-pdf-regular.v2.ttf",
  bold: "/fonts/wff-pdf-bold.v2.ttf",
  extended: "/fonts/noto-sans-sc-450.ttf",
};
const documentFonts = new WeakMap();
function expandedWillFont(answers) {
  // Personal prose belongs in companion PDFs. It must not change the
  // typeface, line breaks or editable form font of the separate will.
  // Keep every name (including a pet carer) and every gift description.
  return currentLanguage()==="zh-Hans" || Object.entries(answers).some(([key,value]) =>
    !/^(?:noteText[1-4]|petNames|petCare|funeralDetails)$/.test(key) &&
    !latinPdfText([value].flat().join(" ")));
}
async function fontFor(doc, bold = false, subset = true, expanded = currentLanguage() === "zh-Hans") {
  await Promise.all(Object.values(fontPaths).map(path=>bytes(path)));
  const path = expanded ? fontPaths.extended : bold ? fontPaths.bold : fontPaths.regular;
  if (!documentFonts.has(doc)) documentFonts.set(doc, new Map());
  const fonts = documentFonts.get(doc);
  const key = path + (subset ? "#subset" : "#full");
  if (!fonts.has(key)) {
    // Editable form fonts map their original glyphs to Unicode. Keep
    // their field appearances on the same map when copied or printed.
    const features = subset ? undefined : { locl: false, liga: false };
    fonts.set(key, decodeAsset(path, data => doc.embedFont(data, { subset, features })));
  }
  return fonts.get(key);
}
const glyphSets = new WeakMap();
const hasCharacters = (font, text) => {
  if(!glyphSets.has(font)) glyphSets.set(font,new Set(font.getCharacterSet()));
  const supported = glyphSets.get(font);
  return [...text].every((c) => c === "\n" || supported.has(c.codePointAt(0)));
};
function mustRender(font, str) {
  if (!hasCharacters(font, str))
    throw Error(
      "The PDF font cannot safely represent one of these characters. Use the local authority link for a will in that script.",
    );
}
async function typeset(title, p, render, instrumentPages = false, expanded = currentLanguage()==="zh-Hans", names = []) {
  const { pdf, fontkit } = await pdfTools();
  const doc = await pdf.PDFDocument.create();
  doc.registerFontkit(fontkit);
  const [regular, bold] = await Promise.all([fontFor(doc,false,true,expanded), fontFor(doc,true,true,expanded)]);
  if (p.route === "fixed") {
    const publicationDate = new Date("2026-11-14T00:00:00Z");
    doc.setCreationDate(publicationDate);
    doc.setModificationDate(publicationDate);
  }
  title = display(title);
  doc.setTitle(title);
  doc.setCreator("WillForFree");
  doc.setLanguage(currentLanguage());
  const [w, h] =
    p.country === "US" || p.country === "CA" ? [612, 792] : [595.28, 841.89];
  let page, y;
  let measuring = false;
  const ink = pdf.rgb(0.05, 0.13, 0.25);
  const newPage = () => {
    page = doc.addPage([w, h]);
    y = h - 57;

  };
  const space = (height, gapBefore = 0) => {
    if (!measuring && (!page || y - gapBefore - height < 60)) newPage();
    else if (y < h - 57) y -= gapBefore;
  };
  // Measure the entire ceremony with the actual translation and names before
  // choosing a page. Scotland also needs the signatures at the bottom.
  const together = (draw, {bottom=false,limit=Infinity,clearance=0}={}) => {
    const previousY = y;
    y = h - 57;
    measuring = true;
    try {
      draw();
    } finally {
      measuring = false;
    }
    const blockHeight = h - 57 - y;
    y = previousY;
    if (blockHeight<=limit) space(blockHeight + clearance);
    if (bottom && blockHeight <= h - 57 - 60) y = 60 + blockHeight;
    draw();
  };
  // A short legal name should remain readable as one unit, including at a page break.
  const spacedNames = [...new Set(names)].filter(name => name.includes(" ")).sort((a,b) => b.length - a.length);
  const escapedNames = spacedNames.map(name => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const namePattern = escapedNames.length ? new RegExp("(" + escapedNames.join("|") + ")", "u") : null;
  const segmenter = currentLanguage() === "zh-Hans" ? new Intl.Segmenter("zh-Hans",{granularity:"word"}) : null;
  const words = str => segmenter ? Array.from(segmenter.segment(str), part => part.segment) : str.split(/(\s+)/u);
  const run = (str, font, size, lh) => {
    mustRender(font, str);
    let line = "";
    const lines = [];
    const bindMarks = segmenter || /\p{Script=Han}/u.test(str);
    const chunks = namePattern ? str.split(namePattern).flatMap((part,i) =>
      i % 2 && font.widthOfTextAtSize(part,size) <= w - 100 ? [part] : words(part)) : words(str);
    const fits = value => font.widthOfTextAtSize(value,size) <= w-100;
    const flush = () => {
      if (line.trimEnd()) lines.push(line.trimEnd());
      line="";
    };
    for (const word of bindMarks ? chineseLineUnits(chunks) : chunks) {
      if (fits(line+word)) { line+=word; continue; }
      flush();
      line=word.trimStart();
      if (fits(line)) continue;
      // A single name, place or description can be wider than an entire
      // line. Wrap between graphemes without inserting a hyphen or shrinking
      // the type. Never separate a combining mark from its base letter.
      const clusters=typeof Intl.Segmenter==="function"
        ? Array.from(new Intl.Segmenter(undefined,{granularity:"grapheme"}).segment(line),part=>part.segment)
        : line.match(/\P{M}\p{M}*/gu) || [line];
      line="";
      for (const cluster of bindMarks ? chineseLineUnits(clusters, "", fits) : clusters) {
        if (!fits(line+cluster)) flush();
        if (!fits(cluster)) throw Error(
          "A word is too long to fit in the legal document. Ask a local professional how to record it without changing the spelling.",
        );
        line+=cluster;
      }
    }
    flush();
    for (let i=0;i<lines.length;i++) {
      // A wrapped closing line should travel with the line before it.
      const keepPair = p.route!=="fixed" && lines.length>1 && (i===0 || i===lines.length-2);
      space(keepPair ? (i===0 && lines.length===3 ? 3 : 2)*lh : lh);
      if (!measuring) page.drawText(lines[i], { x: 50, y, font, size, color: ink });
      y -= lh;
    }
  };
  const text = (str) => {
    run(display(str), regular, 11.5, 16);
    y -= 8;
  };
  const sub = (str, gapBefore = 0) => {
    space(62, gapBefore);
    run(display(str), bold, 14, 19);
    y -= 3;
  };
  const head = (str) => {
    space(70);
    run(display(str), bold, 22, 28);
    y -= 7;
  };
  const field = (label, gapBefore = 0) => {
    space(32, gapBefore);
    if (!measuring) page.drawLine({
      start: { x: 50, y: y - 6 },
      end: { x: w - 50, y: y - 6 },
      thickness: 0.6,
      color: ink,
    });
    y -= 19;
    run(display(label), regular, 8.5, 10);
    y -= 14;
  };
  // Short, individually labelled writing spaces use the same vertical rhythm
  // as a full-width field. Fall back to full lines for unusually long labels.
  const fieldRow = (labels, fractions) => {
    const captions=labels.map(value=>display(value));
    const gap=16, available=w-100-gap*(labels.length-1);
    const widths=fractions.map(part=>available*part);
    if(captions.some((caption,i)=>regular.widthOfTextAtSize(caption,8.5)>widths[i])) {
      for(const label of labels) field(label);
      return;
    }
    space(43);
    let x=50;
    captions.forEach((caption,i)=>{
      mustRender(regular,caption);
      if(!measuring) {
        page.drawLine({start:{x,y:y-6},end:{x:x+widths[i],y:y-6},thickness:0.6,color:ink});
        page.drawText(caption,{x,y:y-19,font:regular,size:8.5,color:ink});
      }
      x+=widths[i]+gap;
    });
    y-=43;
  };
  newPage();
  await render({
    text,
    sub,
    head,
    field,
    space,
    together,
    fieldRow,
    newPage,
    get remaining() {
      return y - 60;
    },
  });
  const pages = doc.getPages();
  pages.forEach((pg, i) =>
    pg.drawText(title + "  |  " + (i + 1) + " / " + pages.length, {
      x: 50,
      y: 27,
      font: regular,
      size: 8,
      color: ink,
    }),
  );
  if (instrumentPages) {
    pages.forEach((sheet,i) => {
      let footer = "";
      if (p.key === "CA-QC" && p.route === "paper")
        footer = "Initials on this sheet:   Maker __________    Witness 1 __________    Witness 2 __________";
      if (p.key === "GB-SCT" && i < pages.length-1) footer = "Will-maker’s signature on this sheet: __________________________________________";
      if (p.key === "AU-VIC" && i < pages.length-1) footer = "Maker signature: ______________   Witness 1: ______________   Witness 2: ______________";
      if (p.key === "NL" && pages.length>1) footer = "Maker’s own page number: ____    Maker’s full signature: __________________________";
      if (p.key === "PT" && i < pages.length-1) footer = "Will-maker’s full signature on this numbered sheet: _____________________________";
      if (footer) {
        const line=display(footer);
        const size=Math.min(9,(w-100)/regular.widthOfTextAtSize(line,1));
        sheet.drawText(line,{x:50,y:45,font:regular,size,color:ink});
      }
    });
  }
  return doc.save();
}
function texForm(a) {
  return (
    "tx-" +
    (a.marriage === "Married, spouse living" ? "married" : "single") +
    "-" +
    (a.descendants === "No children or grandchildren"
      ? "no-children"
      : "children")
  );
}
export function formFilename(p, a) {
  return p.key === "US-CA" ? "ca-statutory" : texForm(a);
}
async function courtForm(p, a, gifts) {
  const { pdf, fontkit } = await pdfTools();
  const file = formFilename(p, a);
  const path = "/forms/" + file + ".pdf";
  const texas = p.key === "US-TX";
  const request = texas ? loadTexasForms() : bytes(path);
  const original = await request;
  const invalidateOriginal = texas ? () => invalidateTexasForms(request) : () => invalidateAsset(path, request);
  let doc;
  try {
    const data = texas ? original.get(file) : original;
    const edition = texas && currentLanguage() === "es" ? "-es" : "";
    await verifyFormTemplate(file + edition + ".pdf", data);
    doc = await pdf.PDFDocument.load(data);
  } catch (cause) {
    invalidateOriginal();
    throw Error(unavailableKitFile, { cause });
  }
  doc.registerFontkit(fontkit);
  // A full font in AcroForm's default resource dictionary allows subsequent edits in PDF readers.
  const expanded=expandedWillFont(a);
  const font = await fontFor(doc, false, false, expanded);
  // The publisher's original field rectangles can extend into the next printed
  // row. Measure the actual letters with the same full font used by the PDF.
  const formFont = await fontkit.create(
    await bytes(expanded ? fontPaths.extended : fontPaths.regular),
  );
  const form = doc.getForm();
  const dictionary = (parent, name) => {
    const key = pdf.PDFName.of(name);
    let child = parent.lookupMaybe(key, pdf.PDFDict);
    if (!child) {
      child = doc.context.obj({});
      parent.set(key, child);
    }
    return child;
  };
  const resourceFonts = dictionary(
    dictionary(form.acroForm.dict, "DR"),
    "Font",
  );
  resourceFonts.set(pdf.PDFName.of(font.name), font.ref);
  const fields = form.getFields().filter((f) => f instanceof pdf.PDFTextField);
  function courtLine(name, value, sizes) {
    let bottom, top;
    const height = Math.min(...sizes.map(s => s.height));
    if (texas) {
      // These printed rules can run inside the name boxes. Both forms retain the
      // original publisher widgets, including all three empty execution fields.
      const dual = currentLanguage() === "es";
      const layout = bilingualTexas[file];
      const alias = dual ? name === layout.alsoKnown : /I am sometimes also know(?:n)? as:$/u.test(name);
      const maker = dual ? name === layout.maker : name.endsWith("1 My full name is:");
      if (!maker && !alias && (dual || !name.endsWith("2 I am married to:"))) return null;
      // Above the bilingual single-parent alias the form prints an extra label.
      const singleParent = dual && file === "tx-single-children";
      bottom = !dual ? 7.3 : file === "tx-married-children" ? 5.2 : singleParent ? 2.2 : 1;
      top = singleParent && alias ? 17.6 : height - 1;
    } else {
      // California widgets sit entirely inside their printed writing space.
      // Measure every entered name, amount and age, including tall accents.
      bottom = 1;
      top = height - 1;
    }
    const { glyphs } = formFont.layout(value, { locl: false, liga: false });
    const up = Math.max(0, ...glyphs.map(g => g.bbox.maxY)) / formFont.unitsPerEm;
    const down = Math.max(0, ...glyphs.map(g => -g.bbox.minY)) / formFont.unitsPerEm;
    return { bottom, top, up, down };
  }
  function writeField(f, value) {
    mustRender(font, value);
    const widgets = f.acroField.getWidgets();
    const sizes = widgets.map((w) => w.getRectangle());
    const line = courtLine(f.getName(), value, sizes);
    const designed =
      Number(
        (f.acroField.getDefaultAppearance() || "").match(/([0-9.]+)\s+Tf/)?.[1],
      ) || 11;
    const em = font.widthOfTextAtSize(value, 1),
      height = font.heightAtSize(1, { descender: false });
    let fitted =
      Math.floor(
        10 *
          Math.min(
            designed,
            line ? (line.top - line.bottom) / (line.up + line.down) : Infinity,
            ...sizes.map((s) => (s.width - 6) / em),
            ...sizes.map((s) => (s.height - 1) / height),
          ),
      ) / 10;
    // Preserve existing one-line appearances. Texas supplies multiline item
    // boxes in both editions. Measure the same layout used by pdf-lib before
    // allowing a longer keepsake description to wrap at word boundaries.
    if (fitted < 7 && texas && f.isMultiline()) {
      const rows = currentLanguage() === "es" ? bilingualTexas[file].gifts : texasGiftRows[file];
      if (rows.some(([property]) => property === f.getName())) {
        for (let size = designed; size >= 7; size--) {
          const fits = widgets.every((widget, i) => {
            const inset = 1 + (widget.getBorderStyle()?.getWidth() ?? 0);
            const bounds = { x: 0, y: 0, width: sizes[i].width - 2*inset, height: sizes[i].height - 2*inset };
            const { lines } = pdf.layoutMultilineText(value, { font, fontSize:size, alignment:f.getAlignment(), bounds });
            const descent = font.heightAtSize(size) - font.heightAtSize(size, { descender:false });
            return lines.map(row => row.text).join(" ") === value &&
              lines.every(row => row.width <= bounds.width - 2 && row.y >= descent + 1);
          });
          if (fits) { fitted = size; break; }
        }
      }
    }
    if (fitted < 7 || value.length > (f.getMaxLength() ?? Infinity))
      throw Error(
        !texas ? "A word is too long to fit in the legal document. Ask a local professional how to record it without changing the spelling." : "An entry cannot fit legibly in the official form. Keep the correct spelling. Return to your answers or use the original court form linked on the kit page.",
      );
    f.setText(value);
    if (line) {
      // Change only the appearance of the entered text. Preserve the original
      // field, editable value, page artwork and signature areas.
      // Keep the entered name near the publisher's text baseline, with room for descenders.
      const center = texas ? line.bottom + 0.23 * fitted : (line.bottom + line.top) / 2 - 0.26 * fitted;
      const y = Math.max(line.bottom + line.down * fitted, Math.min(center, line.top - line.up * fitted));
      f.acroField.setDefaultAppearance("0 g\n/" + font.name + " " + fitted + " Tf");
      f.updateAppearances(font, (_field, widget) => {
        const { width, height } = widget.getRectangle();
        return pdf.drawTextField({
          x: 0, y: 0, width, height, borderWidth: 0, padding: 0,
          font: font.name, fontSize: fitted, textColor: pdf.rgb(0, 0, 0),
          textLines: [{ encoded: font.encodeText(value), x: 2, y }],
        });
      });
    } else {
      f.setFontSize(fitted);
      f.updateAppearances(font);
    }
    // The English Texas unmarried childless original omits Print on its eighth residue row.
    for (const widget of widgets) {
      if (!widget.hasFlag(pdf.AnnotationFlags.Print)) widget.setFlag(pdf.AnnotationFlags.Print);
    }
  }
  function officialField(match) {
    const list = fields.filter((f) => match(f.getName()));
    if (list.length !== 1) {
      invalidateOriginal();
      throw Error(texas ? "The court form changed. Check the original form." : unavailableKitFile);
    }
    return list[0];
  }
  function set(match, value) {
    if (!value || value === "Leave open") return;
    writeField(officialField(match), value);
  }
  if (p.key === "US-CA") {
    set((n) => n === "Print Your Full Name", a.maker);
    set((n) => n === "Name of First Choice for Executor", a.executor);
    set((n) => n === "Name of Second Choice for Executor", a.alternate);
    set((n) => n === "Balance Person", a.oneAdult);
    (a.multiple || []).forEach((v, i) =>
      set(
        (n) => n === "Balance Person " + ["One", "Two", "Three", "Four"][i],
        v,
      ),
    );
    set(
      (n) => n === "Name of First Choice for Guardian of the Person",
      a.familyGuardian,
    );
    set(
      (n) => n === "Name of First Choice for Custodian of Assets",
      a.custodian,
    );
    set((n) => n === "Age", a.custodyAge);
    const lines = ["One","Two","Three","Four","Five"];
    for (const [i,g] of gifts.entries()) {
      const row=lines[i];
      if (!row || !g.amount) throw Error("The cash gifts do not fit the California form.");
      set(n => n === (row==="Two" ? "Cash Gift Recipient " : "Cash Gift Recipent ")+row, g.recipient);
      set(n => n === "Amount "+row, "$"+g.amount);
    }
  } else if (currentLanguage()==="es") {
    const layout=bilingualTexas[file];
    // Improve the labels exposed by PDF viewers when they read these fields.
    const alternateName = pdf.PDFName.of("TU");
    for (const [fieldName, label] of bilingualTexasFieldLabels(file)) {
      const field = officialField(name => name === fieldName);
      field.acroField.dict.set(alternateName, pdf.PDFHexString.fromText(label));
    }
    const fill=(name,value)=>{if(name && value && value!=="Leave open")set(n=>n===name,value);};
    const group=(names,values=[],leaveBlank=false)=>{
      if (values.slice(names.length).some(value => value && value !== "Leave open"))
        throw Error("The court form changed. Check the original form.");
      names.forEach((name,i)=>fill(name,values[i] || (leaveBlank ? "" : "XXXX")));
    };
    fill(layout.maker,a.maker);fill(layout.alsoKnown,a.alsoKnown && a.alsoKnown!=="Leave open" ? a.alsoKnown : "XXXX");
    fill(layout.spouse,a.spouse);
    group(layout.executors,[a.executor,a.alternate==="Leave open"?"":a.alternate]);
    group(layout.guardians,[a.familyGuardian==="Leave open"?"":a.familyGuardian]);
    const deferredChildren=(a.txLiving || "").startsWith("I will");
    group(layout.living,a.formChildren,deferredChildren);group(layout.otherDescendants,[],deferredChildren);
    group(layout.residue,[a.recipient,...(a.txOthers || [])]);group(layout.alternates,a.txAlternates);
    const deferred=a.txSpecific!=="Use section 2 for everything" || courtDeferred(a);
    for(const [i,[property,person]] of layout.gifts.entries()) {
      const gift=gifts[i];
      if(gift){fill(property,gift.type===item ? gift.description : "USD "+gift.amount);fill(person,gift.recipient);}
      else if(!deferred){fill(property,"XXXX");fill(person,"XXXX");}
    }
    group(layout.otherGifts,[],deferred);
  } else {
    set((n) => n.endsWith("1 My full name is:"), a.maker);
    set(
      (n) => /Name of First Choice for Independent Executor/.test(n),
      a.executor,
    );
    set(
      (n) => /Name of Second Choice for Independent Executor/.test(n),
      a.alternate,
    );
    set((n) => n.endsWith("2 I am married to:"), a.spouse);
    set((n) => n === "2. First Middle Last Suffix Jr Sr etc", a.recipient);
    set(
      (n) => /Name of First Choice for Guardian of the Person/.test(n),
      a.familyGuardian,
    );
    set((n) => /I am sometimes also know(?:n)? as:/.test(n), a.alsoKnown);
    (a.txAlternates || []).forEach((v, i) => {
      const suffix = i === 0 ? " Jr Sr etc" : i === 1 ? "" : " " + i;
      set((n) => n === "2.3 First Middle Last Suffix" + suffix, v);
    });
    (a.txOthers || []).forEach((v, i) => {
      set(
        (n) => n === "2. First Middle Last Suffix" + (i ? " " + (i + 1) : ""),
        v,
      );
    });
    (a.formChildren || []).forEach((value, i) => {
      const field =
        a.marriage === "Married, spouse living"
          ? "1.4A The full names of my living children are:" +
            (i ? " " + (i + 1) : "")
          : "1.4A First Middle Last Suffix" +
            (i === 0 ? " Jr Sr etc" : i === 1 ? "" : " " + i);
      set((n) => n === field, value);
    });
    for (const [i,g] of gifts.entries()) {
      const row=texasGiftRows[file]?.[i];
      if (!row) throw Error("The gifts do not fit this Texas form.");
      set(n => n === row[0], g.type === item ? g.description : "US dollars: "+g.amount);
      set(n => n === row[1], g.recipient);
    }
    const keepOtherGifts = a.txSpecific !== "Use section 2 for everything" || courtDeferred(a);
    // The originals expressly permit XXXX in unused fact fields. Each form has three execution fields.
    // Preserve blank descendant or specific-gift boxes when a person chooses to complete them after download.
    for (const f of fields) {
      const n = f.getName();
      if (
        f.getText() ||
        /^(Testator|First Witness|Second Witness) First Middle Initial/.test(n)
      )
        continue;
      const childField =
        /^1\.4/.test(n) ||
        (file === "tx-married-children" && n === "First Middle Last Suffix_6");
      const deferredDescendants =
        (a.txLiving || "").startsWith("I will") && childField;
      const deferredGifts =
        keepOtherGifts &&
        !childField &&
        (/^3\.[123]/.test(n) || /^First\s+Middle\s+Last/.test(n));
      if (!deferredDescendants && !deferredGifts) writeField(f, "XXXX");
    }
  }
  return doc.save({ updateFieldAppearances: false });
}
// Used to publish the fixed, unpersonalized form asset for this state. No chat data is accepted.
export function fixedInstrument(p) { return duringKit(()=>buildFixedInstrument(p)); }
async function buildFixedInstrument(p) {
  if (p.route !== "fixed") throw Error("No fixed form for this location.");
  if (currentLanguage() !== "en") throw Error("The published blank form is in English.");
  return typeset("Last will and testament",p,({head,sub,text,field,space}) => {
    head("Last will and testament");
    text(sentence("State of {0}", wording(p.name)));
    sub("Declaration");
    text("I declare this to be my last will. I revoke all earlier wills and codicils.");
    text(ownEstateClause);
    field("My full legal name"); field("My town or city and state of permanent residence");
    sub("Executor");
    text("I appoint the following person as executor to administer my estate under the law:");
    field("Executor’s full legal name");
    sub("My remaining estate");
    text("After payment of enforceable debts, taxes and reasonable funeral and administration expenses, I leave all the residue of my estate to the following person if they survive me:");
    field("Primary beneficiary’s full legal name");
    text("If that person does not survive me, I leave the residue to the following person if they survive me. If neither survives, the residue passes by intestacy.");
    field("Backup beneficiary’s full legal name");
    if (p.key === "US-CO") text("If a named beneficiary does not survive me, that gift to that person lapses. Their descendants do not take that gift in their place. This does not prevent anyone from taking a gift in their own name or inheriting under the law of intestacy.");
    space(440); sub("Execution");
    text("I declare the foregoing document to be my will. I request the two witnesses below to witness my signature.");
    field("Will-maker’s printed full name");field("Date and place of signing");field("Will-maker’s signature");
    text("At the will-maker’s request we both saw the will-maker declare and sign this will, and we both signed in the presence of the will-maker and of each other.");
    for (let n=1;n<=2;n++) { field(sentence("Witness {0}: signature and full name", n));field(sentence("Witness {0}: residential address", n)); }
  },true);
}
async function instrument(p, a, gifts) {
  if (p.route === "statutory" && p.key === "US-ME") {
    return new Uint8Array(await loadMaineForm());
  }
  if (p.route === "fixed") {
    const { pdf } = await pdfTools();
    return decodeAsset("/forms/basic/" + p.region + ".pdf", async data => {
      await verifyFormTemplate("basic/" + p.region + ".pdf", data);
      const original = await pdf.PDFDocument.load(data);
      if (!original.getPageCount()) throw Error("The blank form contains no pages.");
      return new Uint8Array(data);
    });
  }
  if (p.route === "official") return courtForm(p, a, gifts);
  const hand = p.route === "handwriting";
  const nunavutWriting = hand && p.key === "CA-NU";
  const witnessGap = 16; // One body-text line between different signers' sections.
  const names = questions(p,a).filter(q => ["name","names"].includes(q.kind) && a[q.id] && a[q.id] !== "Leave open")
    .flatMap(q => a[q.id]);
  return typeset(
    nunavutWriting ? "Will text to copy" : hand ? "Handwriting text" : (procedureTitle[p.key] || "Last will and testament"),
    p,
    ({ text, head, sub, field, fieldRow, together }) => {
      head(nunavutWriting ? "Will text to copy" : hand ? "Text to copy entirely by hand" : (procedureTitle[p.key] || "Last will and testament"));
      if (nunavutWriting) {
        text(nunavutWritingInstructions);
        text(p.handRule);
        text("Do not sign this printout.");
      } else if (hand)
        text(
          "Reference copy. Personally handwrite all the numbered provisions below on blank paper. Add the date and place in your own handwriting and sign the handwritten original at the end. Do not sign this printout.",
        );
      // Keep short numbered provisions whole. Let long ones flow without
      // creating large gaps or shrinking the print.
      sections(p, a, gifts).forEach(([label, body], i) => {
        together(()=>{
          sub(sentence("{0}. {1}", i + 1, wording(label)));
          text(body);
        },{limit:176});
      });
      if (hand) return;
      if (p.route === "deposit") {
        if (p.key === "PT") {
          // Reserve at least two inches after the last date for the Portuguese
          // notary to start the approval on this same sheet.
          together(()=>{
            sub(sentence("Signing the will of {0}", a.maker));
            text("In the presence of both witnesses and the authorized person, I declare that this document is my will and that I know its contents.");
            field("Will-maker’s full signature");
            for(let i=1;i<=2;i++) { field(sentence("Witness {0}: signature", i), i===1 ? witnessGap : 0); field(sentence("Witness {0}: full name and address", i)); }
            field("Place of signing", witnessGap);
            field("Authorized person: signature and official capacity"); field("Date entered by the authorized person at the end of the will");
          },{clearance:144});
        } else {
          together(()=>{
            sub(sentence("Signature of {0}", a.maker)); text("I sign these provisions as my will.");
            field("Will-maker’s signature at the end");
          });
        }
        return;
      }
      const signingDate = () => p.country==="US"
        ? fieldRow(["Month","Day","Year (four digits)"],[0.44,0.22,0.34])
        : field("Day, month (in words) and year");
      if (p.key === "US-PA") {
        together(()=>{
          sub(sentence("Signing the will of {0}", a.maker));
          text("I sign the preceding provisions as my will.");
          field("Place of signing");
          signingDate();
          field(sentence("Signature of {0}", a.maker));
        });
        return;
      }
      const scotland = p.key === "GB-SCT";
      // Keep the signing and witness declarations together on the same page.
      const drawAttestation = () => {
        sub(sentence("Signing the will of {0}", a.maker));
        text(
          scotland ? "I declare the preceding provisions to be my will and I request the witness below to witness my signature." : "I declare the preceding provisions to be my will and I request the witnesses below to witness my signature.",
        );
        field("Place of signing");
        signingDate();
        field(sentence("Signature of {0}", a.maker));
        sub(scotland ? "Witness" : "Witnesses", witnessGap);
        text(
          scotland
            ? "I witnessed the will-maker sign this will and signed in their presence."
            : ["IS","DK"].includes(p.country)
              ? "The maker specifically called us both to witness this will. We knew it was the maker’s will, saw the maker sign it while we were both present, and considered the maker capable of making a will. We then signed in the presence of the maker and of each other."
              : "At the will-maker’s request we were both present together, saw the will-maker declare and sign this will freely and with apparent capacity, and we sign as witnesses in the presence of the will-maker and of each other.",
        );
        for (let i = 1; i <= (scotland ? 1 : 2); i++) {
          if(p.key==="US-CT") fieldRow([sentence("Witness {0}: signature",i),"Printed full name"],[0.5,0.5]);
          else field(sentence("Witness {0}: signature and printed full name", i));
          field(witnessDetails(p));
          if (p.country === "IS") field("Witness identification number (Icelandic personal number, kennitala)");
        }
        if (p.country === "DK") field("Time of ceremony and any other relevant circumstances");
        if (p.country === "IS") {
          field("Exact time the will-maker signed");
          field(
            "Witness observations on other circumstances relevant to validity, if any",
          );
        }
      };
      together(drawAttestation,{bottom:scotland});
    }, !hand, expandedWillFont(a), names,
  );
}
async function companion(place,title,build) {
  const {pdf,fontkit}=await pdfTools();
  const doc=await pdf.PDFDocument.create();
  doc.registerFontkit(fontkit);
  const [regular,bold,wordmark]=await Promise.all([fontFor(doc),fontFor(doc,true),
    kitWordmark && decodeAsset(kitWordmark,data=>doc.embedPdf(data,[0])).then(([page])=>page)]);
  return renderCompanion({pdf,doc,regular,bold,wordmark},place,title,build);
}

export function makeAnswerPDF(place,rows,options,signal) {
  return duringKit(async()=>{
    await kitFiles({signal});
    signal?.throwIfAborted();
    return buildAnswerPDF(place,rows,options);
  });
}
function buildAnswerPDF(place,rows,{partial=false,notesOnly=false,maker="",earlier=[],gifts=[],checks=[],matters=[]}={}) {
  return companion(place,partial?"Your answers so far":"Your interview answers",({body,heading,entry})=>{
    if(maker)body(sentence("Prepared for {0}", maker));
    body(partial ? "Keep these answers and questions for your records or to discuss with an adviser. This interview is unfinished and this document is not a will."
      : notesOnly ? "Your choices for planning and discussion. This copy is not a will." : "A personal record of the choices you confirmed in the chat. Only the separate will document is used to make your will. Keep this copy private.");
    if(matters.length){
      if(partial || notesOnly)heading("What to discuss locally");
      else body(warning);
      for(const [label,value,raw,,originalLabel] of matters)entry(label,value,raw,originalLabel);
    }
    if(gifts.length){
      heading("Your gifts");
      for(const gift of gifts)entry(sentence("Gift number {0} · Recipient: {1}", gift.n, gift.recipient),giftText(place,gift),true);
    }
    if(gifts.length || checks.length)heading("Your answers");
    for(const [label,value] of rows)entry(label,value,true);
    if(checks.length){heading("Checks you confirmed");for(const [label,value,formatted] of checks)entry(label,value,false,formatted,true);}
    if(earlier.length){heading("Earlier choices for discussion");for(const [label,value,preset,originalLabel] of earlier)entry(label,value,!preset,originalLabel);}
  });
}

export function confirmedAnswers(place,state) {
  const answers=state.answers;
  const rows=[],checks=[];
  let hasWishRow=false;
  for(const q of questions(place,answers)){
    if(!Object.hasOwn(answers,q.id))continue;
    const value=answers[q.id];
    if(value===skipped)continue;
    if(["adultResidueRecipients","protectedShares","slovakHeir"].includes(q.id) &&
        !namedHeirs(q.id,answers).length)continue;
    // An ordinary personal message can have the same text as a choice.
    if((value===YES && q.values?.includes(value)) || (q.giftField==="extraFit" && value===q.values[0])){
      for(const card of interviewCards(q,place,answers)){
        const choice=card.options?.find(o=>o.value===value);
        // In the interview the clause appears under this shared question.
        // The personal PDF lists just the checks, so keep the subject beside it.
        const title=card.title==="Do you want this provision in your will?"
          ? translatedList([reviewLabel(q),card.title]," · ")
          : card.title;
        // Retain the people and conditions that give the answer its meaning.
        const names=namedHeirs(q.id,answers);
        const details=q.giftField==="extraFit"
          ? sentence("Gift {0} · {1}",q.giftNumber,wording(translatedList([title,...card.lines]," ")))
          : names.length ? [title,...names].map(text=>display(text)).join("\n") : title;
        checks.push([details,choice?.label || "Confirmed",names.length>0]);
      }
    }else{
      const recorded=q.id==="wishes" && usesEarlierChoicesNotice(state) ? display(value) : savedAnswerText(state,q.id);
      if(q.id==="wishes")hasWishRow=true;
      rows.push([reviewLabel(q), q.values?.includes(value) ? display(friendlyValue(value,place)) : recorded]);
    }
  }
  return {rows,checks,hasWishRow};
}

export function createKit(incoming, offer, language = "", signal) {
  return duringKit(()=>{
    // An earlier build may have kept this request queued after consent was withdrawn.
    signal?.throwIfAborted();
    return buildKit(incoming,offer,signal);
  },language);
}
// Finish the interruptible network work before starting parallel PDF rendering.
// The shared language context must never be released under an active renderer.
async function kitFiles({p, a, notesOnly, signal:permission}) {
  permission?.throwIfAborted();
  const loading = new AbortController();
  const cancel = () => loading.abort();
  permission?.addEventListener("abort",cancel,{once:true});
  const timeout = setTimeout(cancel, 60000);
  const {signal} = loading;
  try {
    const files = [
      p && library("/vendor/fflate-0.8.3.min.js","fflate",signal),
      pdfTools(signal),
      ...Object.values(fontPaths).map(path=>bytes(path,signal)),
    ];
    if (kitWordmark) files.push(bytes(kitWordmark,signal));
    if (p && !notesOnly) {
      if (p.route === "fixed") files.push(bytes("/forms/basic/" + p.region + ".pdf",signal));
      if (p.route === "statutory" && p.key === "US-ME") files.push(loadMaineForm(signal));
      if (p.route === "official") files.push(p.key === "US-TX"
        ? loadTexasForms(signal) : bytes("/forms/" + formFilename(p,a) + ".pdf",signal));
    }
    const [zip] = await Promise.all(files);
    return zip;
  } catch (error) {
    cancel();
    throw error;
  } finally {
    clearTimeout(timeout);
    permission?.removeEventListener("abort",cancel);
  }
}
async function buildKit(incoming, offer, signal) {
  const state = validateState(incoming, true);
  const a = state.answers;
  const original = await placeForSession(state.place, state.purpose);
  const p = wishesProfile(executionProfile(original, a), a, state.issues);
  const nunavutWriting = p.route === "handwriting" && p.key === "CA-NU";
  const unresolved = needsAdvice(a);
  const matters=mattersForReview(original,a,state.issues,questions(original,a),state.record,state.reviewNotes,state.confirmedChecks,savedAnswerText(state,"extraRequest"));
  const notesOnly = p.use === "appointment" || p.use === "planning";
  // A user can continue the interview or switch immediately to a notes kit.
  // The latter stores the original question cards in a private transcript.
  // Only map known question keys to built-in sources, never to user URLs.
  const referrals = new Map();
  function includeAdvice(topic) {
    const source = resourceFor(p,topic);
    if (source) referrals.set(...source);
  }
  if (notesOnly) {
    if (state.issues?.benefitCheck) includeAdvice("benefits");
    if (state.issues?.estateScope?.[0]===0 || state.issues?.blankAssets) includeAdvice("property");
    for (const [label,,cards] of state.record || []) {
      if (label!==questionToDiscuss || !Array.isArray(cards)) continue;
      const title=cards.at(-1)?.[1], source=Array.isArray(title)?title[0]:title;
      if (source===benefitsQuestion) includeAdvice("benefits");
      if (source===sentence("Do you own any assets outside {0}?",wording(p.name))) includeAdvice("property");
    }
  }
  const reviewNotice=({body,heading,entry})=>{
    if(!matters.length)return;
    heading("What to discuss locally");
    if(!notesOnly)body(warning);
    if(hasPrior(a))body(previousAdvice);
    for(const [label,value,raw,,originalLabel] of matters)entry(label,value,raw,originalLabel);
  };
  const personalNotes = [...careEntries(a),...notesEntries(a)];
  const gifts = giftList(a);
  const printedGifts = notesOnly ? [] : instrumentGifts(p,a);
  const includeBusinessGuide = !notesOnly && (a.businessOwnership === ownsBusiness || blankBusinessGuide(p));
  const bilingualTexas = !notesOnly && p.key === "US-TX" && currentLanguage() === "es";
  if (notesOnly && !matters.length && ((!a.wishes && !a.extraRequest) || !a.maker))
    throw Error(
      "Please complete the private notes interview for this location.",
    );
  const zip = await kitFiles({p,a,notesOnly,signal});
  signal?.throwIfAborted();
  const steps = signing(p),
    next = notesOnly
      ? [
          "Keep your private notes with your planning papers. Tell a trusted person where your signed will is once you have made one.",
          "Store these PDFs somewhere private. You can bring them to a local appointment.",
        ]
      : after(p, a);
  if (editionNotice(p)) steps.unshift(editionNotice(p));
  if (!notesOnly && p.route==="statutory" && gifts.length) steps.unshift(maineCharity);
  if (!notesOnly && p.key === "US-ME" && p.route === "statutory") steps.push(usWillGuidance[p.key].familySupport);
  if (!notesOnly && p.route !== "official") steps.unshift(sentence("Use this procedure in {0}. If you plan to sign elsewhere, check the rules there before signing.", wording(p.name)));
  if (!notesOnly && hasPrior(a)) steps.unshift(...[priorDesignationGuide(p), jointWillRules[p.key]].filter(Boolean));
  if (!notesOnly && usWillGuidance[p.key]?.executor) steps.push(usWillGuidance[p.key].executor);
  if (!notesOnly && executorAgeInstruction(p)) steps.push(executorAgeInstruction(p));
  const residence = !notesOnly && executorResidenceGuide(p);
  if (residence) steps.push(residence);
  if (!notesOnly && p.country === "SG" && currentLanguage() !== "en") next.push("If your executor applies for probate in Singapore with a will written in another language, the court generally requires an English translation certified by a court interpreter or verified by a qualified translator’s affidavit. The simplified online Probate eService accepts only wills written in English.");
  if (!notesOnly && p.key === "US-NY" && currentLanguage() !== "en") next.push("For probate in New York, submit the original will. If it is written in another language, provide an English translation and the translator’s affidavit stating their qualifications and confirming the translation is accurate.");
  if (!notesOnly && p.key === "CA-QC" && !["en","fr"].includes(currentLanguage())) next.push("To have this will verified in Québec, first have it translated into French or English by a translator recognized by Québec’s professional order of translators (OTTIAQ).");
  if (unresolved) steps.unshift("There is an unresolved request. This is a planning kit, not a will. Resolve the request with a local estates professional before signing anything.");
  if (includeBusinessGuide) steps.unshift(sentence("{0} and check that the gifts in this will match what you want for the part you own.", wording(sentence("{0}{1}", wording(blankBusinessGuide(p) ? "If you own a business, read " : "Read "), wording(businessFile)))));
  if (personalNotes.length) next.push("04-Personal-wishes.pdf is separate from any will. Share relevant notes with the people who need them; the notes do not make gifts or authorize account access.");
  if (!notesOnly && p.key === "US-TX") {
    steps.unshift(
      "This software is not a substitute for the advice of an attorney.",
    );
    if (a.marriage === "Married, spouse living" || a.descendants === "I have children or grandchildren") steps.push(texasFamilyHome, usWillGuidance[p.key].familySupport);
    if (courtSpouseInherits(p,a) && !a.txChoice) steps.push(texasChildlessSpouseGift);
    steps.push(texasCustody);
    if (bilingualTexas) {
      steps.push("The optional gift in section 3.1 is for your interest in the home under this will. Use the spaces provided to name one or more people. The printed clause divides that interest equally among the named people who survive you, subject to mortgages and liens. If you leave section 3.1 unused or none of the named people survives you, your interest passes under section 2.");
      if (texForm(a) === "tx-married-children") {
        steps.push("In the form for a married person with children, when section 2 applies to your interest in the home, its choices and fallback rules determine whether your spouse, children or grandchildren receive that interest.");
      }
      steps.push("Choose two eligible witnesses who receive nothing under this will. The English glossary gives this as guidance. Under Texas Estates Code section 254.002, a gift to a witness can be lost in certain cases.");
      next.push(
        "In section 4.4, the Spanish phrase “pagos pendientes” refers to the list mentioned in the English text. The list covers amounts owed to the estate and debts owed by the estate. When preparing a required list, the executor should also check amounts owed to the estate, including loans made under a written or oral agreement.",
        "In section 5.3, the English form lets the executor consider the beneficiary’s surviving parent as custodian. The executor can choose someone else. The English choice-of-law clause refers to Texas law for all matters related to the will. Keep the original wording of both provisions.",
        "The bilingual court form’s English instructions say a family change may require a new will. Review your plan after marriage, divorce or the death of a family member, including any child. Make a new will if the change calls for one.",
      );
    }
    if (a.descendants === "I have children or grandchildren") steps.push(translatedList(texasGuardianGuidance(currentLanguage())," "));
    if (a.txChoice)
      steps.push(
        texasResidueChoices,
        sentence("For section 2.2 you chose {0}. In the signing ceremony sign exactly that option and cross out the other choice as the court form directs.", wording(a.txChoice)),
        texasUnsignedChoice,
      );
    const deferred=a.txSpecific !== "Use section 2 for everything" || courtDeferred(a);
    if (printedGifts.length === 1) {
      steps.push("The first line of section 3.3 contains the gift you entered in the chat. Check that the item or amount and its recipient are on the same line.");
    } else if (printedGifts.length > 1) {
      steps.push(sentence("Section 3.3 lists the gifts you entered in the chat in the order printed. Number of gifts: {0}. Check that each item or amount and its recipient are on the same line.", printedGifts.length));
    }
    steps.push(deferred
      ? "Complete any remaining permitted gifts in the available section 3 boxes before signing. Cross out unused boxes as the court directs. Do not add a continuation page."
      : sentence("{0} Check all printed pages for unused boxes and mark them as the court directs.", wording(gifts.length ? "Other unused section 3 gift boxes are marked XXXX." : "You chose no separate specific gifts. The editable boxes for section 3 have been marked XXXX.")));
    if ((a.txLiving || "").startsWith("I will"))
      steps.push(
        "You chose to complete the child and grandchild details yourself. Complete section 1.4 and cross out all unused boxes before signing.",
      );
  }
  if (!notesOnly && p.key === "US-CA") {
    steps.push(californiaCommunityShare, usWillGuidance[p.key].familySupport);
    steps.push(californiaDefaultHeirs);
    if (/^[12]/.test(a.caBalance) || a.caExtras !== "Use my balance choice for everything" || courtDeferred(a)) steps.push(californiaDescendantShares);
    if (a.familyGuardian && a.familyGuardian !== "Leave open") steps.push(californiaGuardianScope);
    if (a.custodian && a.custodian !== "Leave open") steps.push(californiaCustodianScope);
    if (courtSpouseInherits(p, a)) steps.push("If your spouse or registered domestic partner survives you, that person owns what is left outright.");
    steps.push(
      a.caBond === "Sign the box to waive bond"
        ? "You chose to waive the executor’s bond. Sign the box in paragraph 9 when you sign your will."
        : "You chose to leave the paragraph 9 bond waiver unsigned. A bond may be required.",
    );
    if (a.caBond === "Sign the box to waive bond") steps.push(californiaBond);
    const deferred=a.caExtras !== "Use my balance choice for everything" || courtDeferred(a);
    if (gifts.length) steps.push("Check each cash amount against its named recipient in paragraph 4. For every cash gift, sign the box next to it. Leave unused cash-gift boxes unsigned.");
    steps.push(deferred
      ? "Complete any other permitted gifts in the available boxes in paragraphs 2, 3 and 4. Follow the form’s instructions and sign each applicable box; do not add extra words or gift pages."
      : gifts.length ? "Leave the optional residence and personal effects sections 2 and 3 unsigned."
      : "You chose no separate residence, personal effects or cash gifts. Leave the optional gift sections 2, 3 and 4 unsigned.");
    steps.unshift(
      sentence("Your paragraph 5 balance choice is {0}. Sign only that box and sign at the end. If you sign no box or more than one in paragraph 5, California intestacy law governs the balance. Valid separate gifts in paragraphs 2 through 4 can still take effect.", wording(a.caBalance.startsWith("1") ? sentence("{0} · {1}", "1", wording(friendlyValue(a.caBalance))) : a.caBalance)),
    );
  }
  const label = notesOnly
    ? p.use === "appointment"
      ? "01-Notes-for-my-appointment.pdf"
      : "01-My-planning-notes.pdf"
    : p.route === "deposit" ? "01-Will-for-formal-completion.pdf"
    : p.route === "statutory" ? "01-Maine-statutory-will.pdf"
    : p.route === "fixed" ? "01-Simple-will-form.pdf"
    : p.route === "official"
      ? (p.key === "US-CA" ? "01-California-statutory-will.pdf" : "01-Official-will-form.pdf")
      : p.route === "handwriting"
        ? (nunavutWriting ? "01-Will-text-to-copy.pdf" : "01-Will-text-to-handwrite.pdf")
        : "01-Last-will-and-testament.pdf";
  const guideFile = notesOnly ? "02-Local-next-steps.pdf" : "02-Signing-and-next-steps.pdf";
  const formIsBlank = ["fixed","statutory"].includes(p.route);
  const {rows,checks,hasWishRow}=confirmedAnswers({...original,legacy:state.version===1},state);
  const earlier=planningEntries(state.place,state.record);
  const hasAnswers=Boolean(rows.length || checks.length || earlier.length || matters.length);
  const showCurrentRows=matters.length>0 && !unresolved;
  const primaryTitle=notesOnly ? (p.use==="appointment" ? "Notes for my appointment" : "My planning notes") : "";
  function appointment({heading,body,link}) {
    heading("Your official appointment");
    body(appointmentRequest[p.country]);
    body(appointmentPapers);
    for (const [label,url] of appointmentContacts[p.country]) link(label,url);
  }
  const mainDoc=notesOnly ? companion(p,primaryTitle,({body,heading,entry})=>{
    if(a.maker && a.maker!==skipped)body(sentence("Prepared for {0}", a.maker));
    body("These notes are for discussion. There is no will to sign in this kit.");
    reviewNotice({body,heading,entry});
    if(unresolved){
      if(!matters.length){heading("What to discuss locally");body(savedAnswerText(state,"extraRequest"),true);}
      if(a.adviceFor)entry("Earlier choice affected",savedAnswerText(state,"adviceFor"),true);
      if(gifts.length){
        heading("Earlier gift entries for discussion");
        for(const gift of gifts)entry(giftText(p,gift),gift.recipient,true,true);
      }
      body("Any earlier choices are for reference only. Your request is unresolved, so this kit contains no will to sign.");
    }
    // The general wish and a separate request for advice are independent.
    // Print the wish here unless this document also lists it with the answers.
    if(a.wishes && a.wishes!==skipped && !(showCurrentRows && hasWishRow)){
      heading("Your wishes");body(a.wishes,!usesEarlierChoicesNotice(state));
    }
    if(showCurrentRows)for(const [key,value] of rows)entry(key,value,true);
    if(earlier.length){
      heading("Earlier choices for discussion");
      for(const [key,value,preset,originalLabel] of earlier)entry(key,value,!preset,originalLabel);
    }
  }) : instrument(p,a,printedGifts);
  const guides=companion(p,notesOnly?"Your next steps":"Signing and next steps",({body,heading,entry,link})=>{
    if(a.maker && a.maker!==skipped)body(sentence("Prepared for {0}", a.maker));
    reviewNotice({body,heading,entry});
    if(!notesOnly && p.route==="deposit")appointment({heading,body,link});
    heading(notesOnly?"Making your will locally":"Before you sign");
    steps.forEach((step,i)=>entry(sentence("Step {0}", i+1),step));
    if (!notesOnly && proofSource(p)) link(proofLabel,proofSource(p));
    for (const [caption,url] of referrals) link(caption,url);
    if (!notesOnly && p.route === "statutory") entry("Maine statutory family will", a.mainePaperChoice);
    if (!notesOnly && p.route === "statutory" && printedGifts.length < gifts.length) {
      heading("Your gifts");
      for (const gift of printedGifts) entry(gift.recipient,giftText(p,gift),true,true);
    }
    if (notesOnly && p.key === "US-ME" && (a.mainePaperChoice === skipped || hasMaineCourtReferral(state.record))) {
      body(maineSpouseAmount);
      link("Find your Maine probate court", maineProbateCourts);
    }
    heading(notesOnly?"Keep with your notes":"After signing");
    next.forEach(line=>body(line));
    if(!notesOnly && p.key==="US-CT"){
      body(connecticutService.instruction);
      link(sentence("{0} · {1}",wording("Your executor choices"),"PC-482"),connecticutService.form);
    }
    if(!notesOnly && custodySources[p.key])link("After a death, check who must receive the original will and when",custodySources[p.key]);
    if(p.legalSource)body("Find the official sources in 00-Start-here.pdf.");
  });
  const files = [
    ["00-Start-here.pdf",companion(p,"Start here",({body,heading,entry,link})=>{
      if(a.maker && a.maker!==skipped)body(sentence("Prepared for {0}", a.maker));
      reviewNotice({body,heading,entry});
      if(notesOnly)body("You chose a planning kit. These PDFs are for discussion and there is no will to sign.");
      else if(formIsBlank)body("Fill out the blank form yourself. Read the signing guide before you sign.");
      else if(nunavutWriting)body(nunavutWritingInstructions);
      else if(p.route==="handwriting")body("Copy the will text by hand. Follow the dating and signing instructions in your guide.");
      else if(p.route==="deposit")appointment({heading,body,link});
      else body("Read your will and the signing guide together before you sign.");
      if (editionNotice(p)) body(editionNotice(p));
      heading("Inside your kit");
      entry(label,notesOnly?"Your notes to keep or take to an appointment.":nunavutWriting?"Do not sign this printout.":p.route==="handwriting"?"The wording for you to copy by hand.":"Your will document. Follow the steps in the guide to complete it.");
      entry(guideFile,notesOnly?"Local steps to take next.":"The instructions for completing and keeping your will.");
      if(hasAnswers)entry("03-My-answers.pdf","A private reading copy of what you confirmed.");
      if(personalNotes.length)entry("04-Personal-wishes.pdf","Personal messages to keep separate from the will.");
      if(includeBusinessGuide)entry(businessFile,"A separate checklist for business owners.");
      if(offer)entry("Sponsor-offer.pdf","An optional advertisement.");
      heading("About this kit");
      body("WillForFree is a self-service tool. No lawyer reviews your individual will through this service.");
      body(downloadNotice(p));
      if(!notesOnly && p.rule)body(p.route==="fixed" ? fixedSigning : p.rule);
      if(p.legalSource){
        heading("Official sources");
        if(notesOnly)link("Background for making your will locally",p.legalSource);
        if(!notesOnly){
          const links=new Map([[p.legalSource,p.key==="CA-ON"?"Signing requirements and handwritten wills · Succession Law Reform Act, sections 4, 6, 7 and 12":"Local will-making rules"]]);
          for(const url of [...(extraSources[p.key] || []), ...(usWillGuidance[p.key]?.sources || [])])if(!links.has(url))links.set(url,"Further local guidance");
          if(p.country === "CA" && hasPrior(a)) links.set(priorDesignationSources[p.region], "Beneficiary designations made in an earlier will");
          if(p.country==="AU")links.set(superannuationSource,"Who receives your super death benefit");
          if(p.key==="US-CT"){
            links.set(connecticutService.law,"Further local guidance");
            for(const url of ctSources)links.set(url,"Further local guidance");
          }
          if (formIsBlank && p.country === "US") links.set("https://www.bia.gov/guide/your-land-your-decision","Which rules cover your property");
          if(p.key==="CA-ON"){
            links.set("https://www.ontario.ca/laws/statute/90c12","Children’s Law Reform Act, sections 12 and 61");
            links.set("https://www.ontario.ca/page/apply-probate-estate","Probate, witness affidavits and proof of handwriting");
          }
          if(p.route==="statutory"){
            links.set(mainePublisher,"Maine statutory family will");
            links.set("https://legislature.maine.gov/statutes/18-C/title18-Csec2-517.pdf","Maine statutory will and republication notice");
          }
          if(p.key==="US-TX")links.set("https://www.txcourts.gov/rules-forms/forms/","Original Texas court forms");
          if(bilingualTexas)links.set("https://tcss.legis.texas.gov/resources/ES/htm/ES.254.htm#254.002","Further local guidance");
          if(p.key==="US-CA")links.set("https://www.leginfo.ca.gov/pub/15-16/bill/sen/sb_1001-1050/sb_1005_bill_20160627_enrolled.pdf#page=102","California statutory will");
          for(const [url,source] of links)link(source,url);
          if(p.route==="statutory")body(maineStatuteNotice,true);
        }
      }
    })],
    [label,mainDoc],[guideFile,guides],
  ];
  if(hasAnswers)files.push(["03-My-answers.pdf",buildAnswerPDF(p,rows,{maker:a.maker===skipped?"":a.maker,notesOnly,gifts,checks,earlier,matters})]);
  if(personalNotes.length)files.push(["04-Personal-wishes.pdf",companion(p,"Personal wishes",({body,entry,link})=>{
    if(a.maker && a.maker!==skipped)body(sentence("Prepared for {0}", a.maker));
    body("Messages to share with people you trust. These are separate from the will. They do not give away property, grant account access or appoint a caregiver.");
    if(a.pets==="Yes")body(petAdvice);
    if(personalNotes.some(([topic])=>topic==="Funeral or memorial")) {
      body(funeralInstructions(p));
      if(funeralSource(p)) link(funeralLabel,funeralSource(p));
    }
    personalNotes.forEach(([topic,note,preset])=>entry(topic,note,!preset));
  })]);
  if(includeBusinessGuide)files.push([businessFile,companion(p,"Your business and your personal will",({heading,paragraph})=>{
    for(const section of businessChecklist(p)){heading(section.title);section.items.forEach(paragraph);}
  })]);
  if(offer)files.push(["Sponsor-offer.pdf",companion(p,"An offer from our sponsor",({body,heading,link})=>{
    body("Advertisement");body(offer.kind==="paid"?sentence("Sponsored by {0}", offer.name):sentence("From the WillForFree team · {0}", offer.name));
    heading(offer.title,true);body(offer.message,true);link(sentence("Visit {0}", offer.name),offer.url);
    body("Your free kit is complete. This offer is optional and separate from your will.");
  })]);
  const entries=Object.fromEntries(await Promise.all(files.map(async ([name,content])=>[kitFileName(name),await content])));
  return {
    blob: new Blob([zip.zipSync(entries, { level: 0 })], {
      type: "application/zip",
    }),
    filename: kitArchiveName(p, notesOnly),
    documents: files.map(([name]) => ({ name: kitFileName(name) })),
    instructions: [...steps, ...next].map(line => display(line)),
    kind: notesOnly ? "notes" : formIsBlank ? "blank" : p.route === "handwriting" ? "handwriting" : "unsigned",
  };
}
export function save(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  try {
    a.click();
  } finally {
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
}
