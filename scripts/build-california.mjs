// The printed text comes from California SB 1005 §88, enrolled pp. 102–108.
// See docs/forms.md. Build a new document, including every rule, label and
// widget. No downloaded form, external font or third-party field is an input.
import assert from "node:assert/strict";
import {readFile, writeFile} from "node:fs/promises";
import {PDFDocument, PDFName, PDFHexString, StandardFonts, rgb} from "pdf-lib";

const output = new URL("../public/forms/ca-statutory.pdf", import.meta.url);
const doc = await PDFDocument.create({updateMetadata:false});
doc.setTitle("California Statutory Will");
doc.setSubject("California Probate Code §6240");
doc.setCreator("WillForFree");
doc.setProducer("WillForFree");
const body = await doc.embedFont(StandardFonts.TimesRoman);
const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
const label = await doc.embedFont(StandardFonts.Helvetica);
const form = doc.getForm();
const black = rgb(0,0,0);
const left = 42, width = 528, H = 792;
let page, y;
const names = ["One","Two","Three","Four","Five"];
function start() {
  if (page) assert(y <= 761, "Overflow on page " + doc.getPageCount() + ": " + y);
  page = doc.addPage([612,H]);
  y = 40;
}
function line(x,top,w) {
  page.drawLine({start:{x,y:H-top},end:{x:x+w,y:H-top},thickness:0.65});
}
function box(x,top,w,h) {
  assert(x>=left && x+w<=left+width && top>=34 && top+h<=758);
  page.drawRectangle({x,y:H-top-h,width:w,height:h,borderWidth:0.8,borderColor:black});
}
function text(value,x,top,w,size=12,font=body,center=false) {
  const span = font.widthOfTextAtSize(value,size);
  assert(span<=w+0.01,"Text exceeds space: "+value);
  page.drawText(value,{x:x+(center?(w-span)/2:0),y:H-top-size,font,size});
}
function paragraph(value,size=12,leading=15,w=width,font=body,x=left) {
  let row="";
  for (const word of value.split(" ")) {
    const next = row ? row+" "+word : word;
    if (font.widthOfTextAtSize(next,size)>w) {
      text(row,x,y,w,size,font);
      y+=leading;
      row=word;
    } else row=next;
  }
  text(row,x,y,w,size,font);
  y+=leading;
}
function field(name,x,top,w,h,tooltip=name) {
  // Retain the internal field identifiers used by older kits and readers.
  // The accessible name, including for the legacy "Recipent" IDs, is separate.
  const f = form.createTextField(name);
  f.acroField.dict.set(PDFName.of("TU"),PDFHexString.fromText(tooltip));
  f.addToPage(page,{x,y:H-top-h,width:w,height:h,borderWidth:0,
    borderColor:undefined,backgroundColor:undefined,textColor:black,font:label});
  f.setFontSize(11);
  f.disableScrolling();
}
function giftChoices(section,first,group) {
  const special = section===3 ? "spouse, domestic partner" : "spouse or domestic partner";
  const choices = [
    "a. Choice One: All to my spouse or domestic partner, registered with the California Secretary of State, if my "+special+", registered with the California Secretary of State, survives me; otherwise to my descendants (my children and the descendants of my children) who survive me.",
    "b. Choice Two: Nothing to my spouse or domestic partner, registered with the California Secretary of State; all to my descendants (my children and the descendants of my children) who survive me.",
    "c. Choice Three: All to the following person if he or she survives me (Insert the name of the person.):",
    "d. Choice Four: Equally among the following persons who survive me (Insert the names of two or more persons.):"
  ];
  for (const [i,value] of choices.entries()) {
    const top=y;
    paragraph(value,11.5,13.4,319);
    const rows = [0,0,1,4][i];
    for (let j=0;j<rows;j++) {
      field(i===2?first:group+" "+names[j],left,y+1,313,17,
        "Paragraph "+section+", choice "+names[i]+", recipient "+(j+1));
      line(left,y+19,314);
      y+=20;
    }
    box(378,top+1,192,40);
    y=Math.max(y,top+42)+9;
  }
}
function appointments(role) {
  for (const rank of ["First","Second","Third"]) {
    const name="Name of "+rank+" Choice for "+role;
    box(left,y,width,44);
    text(name,left,y+3,width,10,label,true);
    field(name,left+6,y+17,width-12,24);
    y+=50;
  }
}
function cash(i) {
  box(left,y,285,82);
  text("Name of Person or Charity to receive gift",left+7,y+5,271,10,label);
  text("(name one only—please print)",left+7,y+18,271,10,label);
  field((i===1?"Cash Gift Recipient ":"Cash Gift Recipent ")+names[i],left+5,y+36,275,30,
    "Cash gift "+(i+1)+", person or charity");
  box(327,y,243,36);
  text("Amount of Cash Gift",333,y+2,231,9.5,label);
  field("Amount "+names[i],332,y+13,233,21,"Cash gift "+(i+1)+", amount");
  box(327,y+36,243,46);
  text("Sign your name in this box to make this gift",333,y+38,231,9.5,label);
  y+=88;
}

start();
text("INSTRUCTIONS",left,y,width,13,bold,true); y+=22;
paragraph("1. READ THE WILL. Read the whole Will first. If you do not understand something, ask a lawyer to explain it to you.",11.5,14);
y+=4;
paragraph("2. FILL IN THE BLANKS. Fill in the blanks. Follow the instructions in the form carefully. Do not add any words to the Will (except for filling in blanks) or cross out any words.",11.5,14);
y+=4;
paragraph("3. DATE AND SIGN THE WILL AND HAVE TWO WITNESSES SIGN IT. Date and sign the Will and have two witnesses sign it. You and the witnesses should read and follow the Notice to Witnesses found at the end of this Will.",11.5,14);
y+=4;
paragraph("*You do not need to have this document notarized. Notarization will not fulfill the witness requirement.",11.5,14);
y+=14;
text("CALIFORNIA STATUTORY WILL OF",left,y,width,16,bold,true); y+=24;
box(left,y,width,45);
field("Print Your Full Name",left+6,y+2,width-12,26);
text("Print Your Full Name",left,y+30,width,10,label,true); y+=55;
paragraph("1. Will. This is my Will. I revoke all prior Wills and codicils."); y+=7;
paragraph("2. Specific Gift of Personal Residence.",12,16,width,bold);
paragraph("(Optional—use only if you want to give your personal residence to a different person or persons than you give the balance of your assets to under paragraph 5 below.) I give my interest in my principal personal residence at the time of my death (subject to mortgages and liens) as follows:",11.5,14);
paragraph("(Select one choice only and sign in the box after your choice.)",11.5,15,width,bold); y+=9;
giftChoices(2,"Residence recipient","Residence Recipient");

start();
paragraph("3. Specific Gift of Automobiles, Household and Personal Effects.",13,20,width,bold);
paragraph("(Optional—use only if you want to give automobiles and household and personal effects to a different person or persons than you give the balance of your assets to under paragraph 5 below.) I give all of my automobiles (subject to loans), furniture, furnishings, household items, clothing, jewelry, and other tangible articles of a personal nature at the time of my death as follows:");
paragraph("(Select one choice only and sign in the box after your choice.)",12,16,width,bold); y+=12;
giftChoices(3,"Specific Gift Recipient","Specific Gift Recipent");
y+=13;
paragraph("4. Specific Gifts of Cash.",13,18,width,bold);
paragraph("(Optional) I make the following cash gifts to the persons named below who survive me, or to the named charity, and I sign my name in the box after each gift. If I do not sign in the box, I do not make a gift. (Sign in the box after each gift you make.)");
y+=12;
cash(0); cash(1);

start();
cash(2); cash(3); cash(4);
y+=12;
paragraph("5. Balance of My Assets.",13,19,width,bold);
paragraph("Except for the specific gifts made in paragraphs 2, 3 and 4 above, I give the balance of my assets as follows:");
paragraph("(Select one choice only and sign in the box after your choice. If I sign in more than one box or if I do not sign in any box, the court will distribute my assets as if I did not make a Will.)",12,15,width,bold);
y+=14;
giftChoices(5,"Balance Person","Balance Person");

start();
paragraph("6. Guardian of the Child’s Person.",13,20,width,bold);
paragraph("If, at my death, I have a child under age 18, whether the child is alive at the time this will is executed or born after the date this will is executed, and the child does not have a living parent, I nominate the individual named below as First Choice as guardian of the person of that child (to raise the child). If the First Choice does not serve, then I nominate the Second Choice, and then the Third Choice, to serve. Only an individual (not a bank or trust company) may serve.");
y+=12;
appointments("Guardian of the Person");
y+=18;
paragraph("7. Special Provision for Property of Persons Under Age 25.",13,20,width,bold);
paragraph("(Optional—unless you use this paragraph, assets that go to a child or other person who is under age 18 may be given to the parent of the person, or to the Guardian named in paragraph 6 above as guardian of the person until age 18, and the court will require a bond, and assets that go to a child or other person who is age 18 or older will be given outright to the person. By using this paragraph you may provide that a custodian will hold the assets for the person until the person reaches any age from 18 to 25 which you choose.) If a beneficiary of this Will is under the age chosen below, I nominate the individual or bank or trust company named below as First Choice as custodian of the property. If the First Choice does not serve, then I nominate the Second Choice, and then the Third Choice, to serve.");
y+=12;
appointments("Custodian of Assets");
y+=12;
box(460,y,110,43); field("Age",466,y+4,98,35,"Age to receive property, 18 through 25");
paragraph("Insert any age from 18 to 25 as the age for the person to receive the property:",12,15,406);
paragraph("(If you do not choose an age, age 18 will apply.)");

start();
paragraph("8. Executor.",14,23,width,bold);
paragraph("I nominate the individual or bank or trust company named below as First Choice as executor. If the First Choice does not serve, then I nominate the Second Choice, and then the Third Choice, to serve.",12.5,16);
y+=15;
appointments("Executor");
y+=24;
paragraph("9. Bond.",14,23,width,bold);
paragraph("My signature in this box means a bond is not required for any person named as executor. A bond may be required if I do not sign in this box:",12.5,16);
y+=14;
text("No bond shall be required.",left,y+12,209,13,bold);
box(252,y,318,46); y+=89;
paragraph("(Notice: You must sign this Will in the presence of two (2) adult witnesses. The witnesses must sign their names in your presence. You must first read to them the following sentence.)",13,18);
y+=20;
paragraph("This is my Will: I ask the persons who sign below to be my witnesses.",14,22,width,bold);
y+=42;
text("Signed on",left,y,54);
field("Signature Date",97,y-8,146,20); line(96,y+14,148);
text("at",250,y,14);
field("City where signed",268,y-8,236,20); line(267,y+14,238);
text(", California.",506,y,64);
text("(date)",96,y+18,148,10,label,true); text("(city)",267,y+18,238,10,label,true);
y+=71; box(128,y,442,59);
text("Signature of Maker of Will",128,y+64,442,11,label,true); y+=79;

start();
paragraph("(Notice to Witnesses: Two (2) adults must sign as witnesses. Each witness must read the following clause before signing. The witnesses should not receive assets under this Will.)",13,18,width,bold);
y+=18;
paragraph("Each of us declares under penalty of perjury under the laws of the State of California that the following is true and correct:",12.5,17);
y+=11;
for (const clause of [
  "a. On the date written below the maker of this Will declared to us that this instrument was the maker’s Will and requested us to act as witnesses to it;",
  "b. We understand this is the maker’s Will;",
  "c. The maker signed this Will in our presence, all of us being present at the same time;",
  "d. We now, at the maker’s request, and in the maker’s presence, sign below as witnesses;",
  "e. We believe the maker is of sound mind and memory;",
  "f. We believe that this Will was not procured by duress, menace, fraud or undue influence;",
  "g. The maker is age 18 or older; and",
  "h. Each of us is now age 18 or older, is a competent witness, and resides at the address set forth after his or her name."
]) { paragraph(clause,12.5,17,width-14,body,left+14); y+=7; }
y+=26;
text("Dated:",left,y,47);
field("Witness Date",91,y-10,210,22); line(90,y+14,212); text(",",303,y,6);
field("Witness Year",315,y-10,110,22); line(314,y+14,112); y+=55;
for (const [i,x] of [left,317].entries()) {
  box(x,y,253,65);
  text("Signature of witness",x+6,y+4,241,10,label);
  text("Print name here:",x,y+77,253,10,label);
  text("Residence address:",x,y+125,253,10,label);
  for (const [j,id] of ["Witness "+(i+1),"Street Addr","City, State, and Zip"].entries()) {
    const top=y+[91,140,169][j];
    field(id+(j && i?" 2":""),x+1,top,251,23,"Witness "+(i+1)+": "+["printed name","street address","city, state and ZIP"][j]);
    line(x,top+25,253);
  }
}
y+=230;
text("AT LEAST TWO WITNESSES MUST SIGN",left,y,width,14,bold,true);
assert(y+14<=755);
assert.equal(form.getFields().length,46);
const bytes = await doc.save();
if (process.argv.includes("--check")) {
  assert.deepEqual(Buffer.from(bytes),await readFile(output),"Rebuild and review the California form");
} else await writeFile(output,bytes);
