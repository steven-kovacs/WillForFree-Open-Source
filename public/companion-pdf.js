import {currentLanguage, display} from "./locale.js";
// Keep a closing mark with the text before it and an opening mark with the
// text after it. Only a very long run of marks may need a forced break.
export function chineseLineUnits(parts, separator = "", fits = () => true) {
  const units = [];
  for (const part of parts) {
    if (!part) continue;
    const last = units.length - 1;
    if (last >= 0 && (/^[，。！？；：、）》〉】〕」』”’…％),.!?;:%\]]/u.test(part) ||
        /[（《〈【〔「『“‘(\[]$/u.test(units[last]))) {
      const together = units[last] + separator + part;
      if (fits(together)) {
        units[last] = together;
        continue;
      }
    }
    units.push(part);
  }
  return units;
}

// The will and publisher forms have their own layout. This layout is for the kit's reading copies.
export async function renderCompanion({pdf, doc, regular, bold, wordmark}, place, title, build) {
  title=display(title);
  const [width,height] = ["CA","US"].includes(place.country) ? [612,792] : [595.28,841.89];
  const margin=49, usable=width-2*margin, bottom=61;
  const navy=pdf.rgb(.08,.16,.35), teal=pdf.rgb(.10,.34,.39), pale=pdf.rgb(.84,.90,.87);
  // Embed the vector page once per document; reuse its outlines on every sheet.
  const logoSize=wordmark?.scale(Math.min(112/wordmark.width,20/wordmark.height));
  const supported=new Set(regular.getCharacterSet());
  const nativeContext=document.createElement("canvas").getContext("2d");
  const nativeFont=size=>size+"px system-ui, sans-serif";
  const fallback=createSearchLayer(pdf,doc);
  const images=[];
  let page,y;
  function newPage(){
    page=doc.addPage([width,height]);
    if(wordmark)page.drawPage(wordmark,{x:margin,y:height-43,...logoSize});
    page.drawLine({start:{x:margin,y:height-54},end:{x:width-margin,y:height-54},thickness:1,color:pale});
    y=height-88;
  }
  function room(n){if(y-n<bottom && y<height-88)newPage();}
  function linkArea(url,x,base,w,size){
    if(!url || !url.startsWith("https://"))return;
    const annot=doc.context.obj({Type:"Annot",Subtype:"Link",Rect:[x,base-2,x+w,base+size],Border:[0,0,0],
      A:{S:"URI",URI:pdf.PDFString.of(url)}});
    page.node.addAnnot(doc.context.register(annot));
  }
  function lines(value,font,size,leading,color,url){
    const rows=[];
    // A personal answer can contain Chinese text in any edition.
    const chinese=!url && (currentLanguage()==="zh-Hans" || /\p{Script=Han}/u.test(value));
    const fontDescent=font.heightAtSize(size)-font.heightAtSize(size,{descender:false});
    for(const paragraph of String(value).split(/\r\n|[\r\n]/u)){
      // Free text also needs the browser's shaping when the PDF font
      // contains each glyph but the encoder loses a mark's position.
      const native=/\p{M}/u.test(paragraph)||[...paragraph].some(ch=>!supported.has(ch.codePointAt(0)));
      nativeContext.font=nativeFont(size);
      const measure=native ? s=>nativeContext.measureText(s).width : s=>font.widthOfTextAtSize(s,size);
      const collect=line=>{
        // y is the baseline. Only descenders and the link rectangle extend below it.
        const descent=Math.max(2,native ? nativeContext.measureText(line).actualBoundingBoxDescent ?? fontDescent : fontDescent);
        rows.push({line,native,descent,drawnWidth:measure(line),font,size,color,url,leading});
      };
      let line="";
      const words=paragraph.trim().split(/\s+/u);
      for(const word of chinese ? chineseLineUnits(words," ") : words){
        if(!word)continue;
        const joined=line ? line+" "+word : word;
        if(measure(joined)<=usable){line=joined;continue;}
        if(line)collect(line);
        line="";
        if(measure(word)<=usable){line=word;continue;}
        // A long URL or an unspaced script can wrap without dropping or changing characters.
        const clusters=typeof Intl.Segmenter==="function"
          ? [...new Intl.Segmenter(undefined,{granularity:"grapheme"}).segment(word)].map(s=>s.segment) : [...word];
        const breaks=chinese ? chineseLineUnits(clusters,"",s=>measure(s)<=usable) : clusters;
        for(const ch of breaks){
          if(line && measure(line+ch)>usable){collect(line);line="";}
          line+=ch;
        }
      }
      if(line)collect(line);
    }
    return rows;
  }
  function draw({line,native,descent,drawnWidth,font,size,color,url,leading}){
    room(descent);
    if(native){
      // Let the device shape scripts missing from Reddit Sans. No glyph or answer leaves the browser.
      const target=page, baseline=y, scale=3, canvas=document.createElement("canvas");
      canvas.width=Math.ceil((drawnWidth+4)*scale);canvas.height=Math.ceil((size*2+4)*scale);
      const c=canvas.getContext("2d");c.scale(scale,scale);c.font=nativeFont(size);
      c.fillStyle="#142959";c.textAlign="left";c.fillText(line,2,size*1.4);
      images.push(doc.embedPng(canvas.toDataURL("image/png")).then(image=>{
        target.drawImage(image,{x:margin-2,y:baseline+size*1.4-canvas.height/scale,width:canvas.width/scale,height:canvas.height/scale});
      }));
      fallback.draw(page,line,margin,y,drawnWidth,size);
    }else page.drawText(line,{x:margin,y,font,size,color});
    linkArea(url,margin,y,drawnWidth,size);
    y-=leading;
  }
  // Delay a heading until we know how many lines its translated label and
  // first answer need. Keep short entries and the complete URL together.
  const advance=rows=>rows.reduce((n,row)=>n+row.leading,0);
  const depth=rows=>rows.length?advance(rows.slice(0,-1))+rows.at(-1).descent:0;
  const blocks=[];
  let headings=[];
  function block(labels,rows,check=false,verbatim=false){
    // Stacked accents and accents above tall ascenders can reach past
    // the nominal type size, including in personal names within labels.
    for(let i=0;i<labels.length;i++){
      const next=labels[i+1] || rows[0];
      if(next && /(?:\p{M}\p{M}|l\u0301)/u.test(next.line.normalize("NFD")))
        labels[i].leading=Math.max(labels[i].leading,15.5);
    }
    const headSpace=headings.reduce((n,group)=>n+7+advance(group),0);
    const before=headSpace+advance(labels);
    // A page turn after a word like “No” can reverse the apparent instruction.
    // Keep a personal answer with its label when it fits on a fresh sheet.
    const whole=verbatim && before+depth(rows)<=height-88-bottom;
    blocks.push({headings,labels,rows,before,check,whole,step:before+advance(rows)+6});
    headings=[];
  }
  function placeBlocks(){
    // Keep the last few entries together. If a final reference or answer
    // needs a new page, bring some context with it. Count the actual lines
    // after translation, including headings and wrapped website addresses.
    let start=blocks.length-1;
    if (start<0) return;
    const last=blocks[start];
    let endSpace=last.before+depth(last.rows);
    while(start>0 && blocks[start-1].step+endSpace<=148) endSpace+=blocks[--start].step;
    // Only the final list of interview checks can tighten. If all remaining
    // checks fit by taking up to two points out of each six-point space,
    // keep the type, line spacing and margins and save the extra sheet.
    let space=6;
    blocks.forEach(({headings,labels,rows,before,check,whole,step},index)=>{
      const first=whole || rows.length<=5 || rows[0]?.url ? rows : rows.slice(0,2);
      const withClosing=whole && rows.length>=6 && index===start-1 && endSpace<72 && step+endSpace<=height-88-bottom;
      if(withClosing)room(step+endSpace);
      else room(index===start && endSpace<=148 ? endSpace : before+depth(first));
      if(check && index<start && space===6 && blocks.slice(index).every(b=>b.check)){
        const gaps=blocks.length-index-1;
        const required=blocks.slice(index,start).reduce((sum,b)=>sum+b.step,endSpace);
        const excess=required-(y-bottom);
        if(excess>0 && excess<=2*gaps){
          space=6-Math.ceil(4*excess/gaps)/4;
          endSpace-=(blocks.length-1-start)*(6-space);
        }
      }
      for(const group of headings){y-=4;group.forEach(draw);y-=3;}
      labels.forEach(draw);
      rows.forEach((row,i)=>{
        // A long message may precede a short closing line. If it needs to
        // split, move several lines with the following entry.
        if(!whole && rows.length>=6 && i===rows.length-4){
          if(index===blocks.length-1)room(depth(rows.slice(i)));
          if(index===start-1 && endSpace<72)room(advance(rows.slice(i))+6+endSpace);
        }
        if(i===rows.length-2)room(row.leading+rows[i+1].descent);
        draw(row);
      });
      y-=space;
    });
  }
  const body=(value,verbatim=false)=>block([],lines(verbatim?value:display(value),regular,11,15.5,navy),false,verbatim);
  const heading=(value,verbatim=false)=>headings.push(lines(verbatim?value:display(value),bold,15,19,teal));
  const entry=(label,value,rawValue=false,rawLabel=false,check=false)=>{
    block(lines(rawLabel?label:display(label),bold,10,13,teal),lines(rawValue?value:display(value),regular,11,15.5,navy),check,rawValue);
  };
  const link=(label,url)=>{
    block(label?lines(display(label),bold,10,13,teal):[],lines(url,regular,10,14,teal,url));
  };
  function paragraph(value){
    const match=String(value).match(/^(.*?)\s*(https:\/\/\S+)$/u);
    if(match){const translated=display(value);link(translated.replace(/\s*https:\/\/\S+$/u,""),match[2]);}else body(value);
  }
  doc.setTitle(title);doc.setCreator("WillForFree");doc.setAuthor("WillForFree");doc.setLanguage(currentLanguage());
  newPage();
  lines(title,bold,27,32,navy).forEach(draw);y-=2;
  lines(display(place.label),regular,10.5,15,teal).forEach(draw);y-=12;
  build({body,heading,entry,link,paragraph});
  if(headings.length)block([],[]);
  placeBlocks();
  await Promise.all(images);
  const pages=doc.getPages();
  pages.forEach((sheet,i)=>{
    sheet.drawLine({start:{x:margin,y:43},end:{x:width-margin,y:43},color:pale,thickness:.7});
    sheet.drawText(title,{x:margin,y:27,font:regular,size:8.5,color:teal});
    const folio=(i+1)+" / "+pages.length;
    sheet.drawText(folio,{x:width-margin-regular.widthOfTextAtSize(folio,8.5),y:27,font:regular,size:8.5,color:teal});
  });
  await fallback.finish(regular);
  return doc.save();
}

// A locally drawn fallback line also carries searchable, selectable Unicode in the PDF.
// Its invisible text has its own character IDs and ToUnicode map, independent of the device's font.
function createSearchLayer(pdf,doc){
  const codes=new Map(), resources=new Map();
  const ref=doc.context.nextRef();
  const hex=n=>n.toString(16).padStart(4,"0");
  function draw(page,line,x,y,width,size){
    let name=resources.get(page);
    if(!name){name=page.node.newFontDictionary("ReadingCopy",ref);resources.set(page,name);}
    const ids=[...line].map(ch=>{
      if(!codes.has(ch))codes.set(ch,codes.size+1);
      return hex(codes.get(ch));
    });
    page.pushOperators(pdf.pushGraphicsState(),pdf.beginText(),pdf.setFontAndSize(name,size),
      pdf.setTextRenderingMode(3),pdf.setCharacterSqueeze(100*width/(ids.length*size)),pdf.moveText(x,y),
      pdf.showText(pdf.PDFHexString.of(ids.join(""))),pdf.endText(),pdf.popGraphicsState());
  }
  async function finish(regular){
    if(!codes.size)return;
    await regular.embed();
    const original=doc.context.lookup(regular.ref), descendant=original.lookup(pdf.PDFName.of("DescendantFonts")).lookup(0);
    const descriptor=descendant.get(pdf.PDFName.of("FontDescriptor"));
    const baseName=descendant.get(pdf.PDFName.of("BaseFont"));
    const cid=doc.context.register(doc.context.obj({Type:"Font",Subtype:"CIDFontType2",BaseFont:baseName,
      CIDSystemInfo:{Registry:pdf.PDFString.of("Adobe"),Ordering:pdf.PDFString.of("Identity"),Supplement:0},
      CIDToGIDMap:"Identity",FontDescriptor:descriptor,DW:1000}));
    const map=["/CIDInit /ProcSet findresource begin","12 dict begin","begincmap",
      "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def","/CMapName /WFFUnicode def",
      "/CMapType 2 def","1 begincodespacerange","<0000> <FFFF>","endcodespacerange"];
    const rows=[...codes].map(([ch,n])=>"<"+hex(n)+"> <"+pdf.PDFHexString.fromText(ch).asString().slice(4)+">");
    for(let i=0;i<rows.length;i+=100){
      const part=rows.slice(i,i+100);map.push(part.length+" beginbfchar",...part,"endbfchar");
    }
    map.push("endcmap","CMapName currentdict /CMap defineresource pop","end","end");
    const toUnicode=doc.context.register(doc.context.flateStream(map.join("\n")));
    doc.context.assign(ref,doc.context.obj({Type:"Font",Subtype:"Type0",BaseFont:baseName,Encoding:"Identity-H",DescendantFonts:[cid],ToUnicode:toUnicode}));
  }
  return {draw,finish};
}
