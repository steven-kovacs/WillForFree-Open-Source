import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fixture} from './fixtures.mjs';
import {profile,markets,regions,executionProfile} from '../public/markets.js';
import {planningEntries,questions,readAnswer,recordedCard,validateState,preserveAsNotes,withdrawAnswer} from '../public/will.js';
import {sections} from '../public/document.js';
import {interviewCards,mattersForReview} from '../public/interview-copy.js';
import {careEntries,canGiveToOrganization,goOn,skipped,deferred,noteAction,notePrivacy,noteEffect,reviewDetail,saveNote,setReviewNote,skipEffect,transfer,practical,customPet,priorPrompt} from '../public/planning.js';
import {giftList,giftCurrency,wishesProfile,ordinaryGifts,cash,confirmCash,notesEntries} from '../public/extras.js';
import {currentLanguage,display,duringKit,pageLanguage,setLanguage,languages,sourcePattern,clearWording,sentence,usingPageLanguage,wording} from '../public/locale.js';
import {maineProbateCourts} from '../public/procedures.js';
import {manageTurn} from '../public/conversation.js';
const on={country:'CA',region:'ON'},qcp={country:'CA',region:'QC'},cal={country:'US',region:'CA'},tx={country:'US',region:'TX'};
const org={orgGift1:'Give money',orgAmount1:'735',orgName1:'Meadow Arts Guild',orgTerms1:'I’ve checked',orgGift2:'Give an item',orgName2:'Birch Music Society',orgItem2:'amber violin',orgTerms2:'I’ve checked'};
const pets={pets:'Yes',petNames:'Juniper and Saffron',petCarer:'Cora Linn',petBackup:'Eli Park',petCare:'Green carrier by the stairs.',petPlan:transfer,funeral:'Cremation',funeralDetails:'Gather at Birch Cove.'};
test('retained discussion headings and Maine court referrals can be localized in downloaded notes', () => {
 const court = 'Find your Maine probate court';
 const note = 'Ask about the Cedar Hollow workshop.';
 const unverified = 'https://example.invalid/court';
 assert.deepEqual(planningEntries({country:'US',region:'ME'}, [
  [court, maineProbateCourts], ['Question to discuss', note], [court, unverified], ['Earlier private label', note],
 ]), [
  [court, maineProbateCourts, false], ['Question to discuss', note, false],
  [court, unverified, false, true], ['Earlier private label', note, false, true],
 ]);
});
test('saved rows sharing a heading localize choices and leave typed words unchanged',()=>{
 for(const country of Object.keys(markets))for(const region of Object.keys(regions[country]||{'':true})){
  const place={country,region},p=profile(place);
  for(const priorWill of ['Yes','I’m not sure']){
   const state=fixture(place,{priorWill,...pets,petPlan:practical,petNames:'No',funeralDetails:'Burial'});
   const transcript=preserveAsNotes(p,state);
   const rows=planningEntries(place,transcript.record);
   const labels=name=>rows.filter(([label])=>label===name).map(([,value,preset])=>[value,preset]);
   assert.deepEqual(labels('An earlier will'),[[priorWill,true],[goOn,true]],p.key);
   assert.deepEqual(labels('Pet care'),[['Yes',true],['No',false],[practical,true]],p.key);
   assert.deepEqual(labels('Funeral or memorial'),[['Cremation',true],['Burial',false]],p.key);
   if(p.key==='US-TX'){
    assert.deepEqual(labels('Guardian nomination'),[['River Lin',false]]);
    const clause=questions(p,state.answers).find(q=>q.id==='txGuardianScope').prompt;
    assert.ok(rows.some(([label,value,preset,recorded])=>label==='Do you want this provision in your will?' &&
      !preset && recorded && value==='Yes · '+clause));
    // Older notes stored two rows under the same heading without the question.
    const legacy=structuredClone(state);
    delete legacy.confirmedChecks.txGuardianScope;
    const historical=planningEntries(place,preserveAsNotes(p,legacy).record);
    assert.deepEqual(historical.filter(([label])=>label==='Guardian nomination').map(([,value,preset])=>[value,preset]),
      [['River Lin',false],['This check was recorded as passed. Its original wording was not saved.',true]]);
   }
  }
 }
 const earlier='An earlier will';
 assert.deepEqual(planningEntries(on,[[earlier,goOn]])[0],[earlier,goOn,false]);
 assert.deepEqual(planningEntries(on,[[earlier,'No'],[earlier,goOn]])[1],[earlier,goOn,false,true]);
});
test('only an identified Maine form restores the court choices and charity terms',()=>{
 const place={country:'US',region:'ME'}, form={...profile(place),route:'statutory'};
 const label='Maine statutory family will';
 const first=questions(form,{}).find(q=>q.id==='mainePaperChoice');
 for(const value of [...first.values.filter(x=>x!=='No or unsure'),'Leave B unused as I previously chose']){
  const state=fixture(place,{...org,orgTerms1:'A charity',orgTerms2:'A charity'},'statutory');
  state.answers.mainePaperChoice=value;
  const saved=preserveAsNotes(form,validateState(state,true));
  const rows=planningEntries(place,saved.record);
  assert.deepEqual(rows.find(([key])=>key===label),[label,value,true]);
  assert.deepEqual(rows.find(([key])=>key==='Gift 1 · Terms'),['Gift 1 · Terms','A charity',true]);
 }
 assert.deepEqual(planningEntries(place,[[label,'A private family note']]),[[label,'A private family note',false,true]]);
});
test('earlier choices still match when a preceding name was skipped',()=>{
 const place={country:'CA',region:'AB'},p=profile(place);
 for(const id of ['maker','backup','petNames']){
  const state=fixture(place,{...pets,petPlan:practical});
  state.answers[id]=skipped;
  state.issues={[id]:[0,'For professional review']};
  const saved=preserveAsNotes(p,validateState(state,true));
  const rows=planningEntries(place,saved.record);
  assert.ok(rows.some(([label,value,preset])=>label==='Pet care' && value===practical && preset));
  // Current notes retain the exact check. A historical notes record without
  // the card must still identify the check, even after the skipped name.
  const clause=questions(p,state.answers).find(q=>q.id==='residueRefusal').prompt;
  assert.ok(rows.some(([label,value,preset,recorded])=>label==='Do you want this provision in your will?' &&
    !preset && recorded && value==='Yes · '+clause));
  const earlier=structuredClone(saved);
  const check=earlier.record.find(([label,value])=>label==='Backup beneficiary' && value==='Yes, all apply');
  assert.equal(check.length,3);
  check.pop();
  const oldRows=planningEntries(place,validateState(earlier,false,true).record);
  assert.ok(oldRows.some(([label,value,preset])=>label==='Backup beneficiary' && preset && value.startsWith('This check was recorded')));
  assert.equal(saved.answers.maker,id==='maker'?undefined:state.answers.maker);
  assert.ok(saved.record.some(([label])=>label==='Question to discuss'));
  if(id==='maker')assert.throws(()=>validateState(saved,true),/remaining questions/);
 }
});
test('planning notes retain follow-ups to a paused appointment',()=>{
 for(const [place,id,labels] of [[cal,'custodian',['Age to receive property','Custodian']],
   [{country:'GB',region:'ENG'},'care',['Your parental responsibility']]]){
  const state=fixture(place,{household:'Children first'});
  assert.ok(state.answers[id]);
  state.answers[id]=skipped;
  state.issues={[id]:[0,'For professional review']};
  const notes=preserveAsNotes(profile(place),validateState(state,true));
  const entries=planningEntries(place,notes.record);
  if (id==='care') {
    const [,title,answer,...lines]=state.confirmedChecks.guardianGB[0];
    assert.deepEqual(entries.find(([label])=>label===title),[title,[answer,...lines].join(' · '),false,true]);
    // Older drafts without the original question keep their planning label.
    const earlier=structuredClone(state);
    delete earlier.confirmedChecks.guardianGB;
    const saved=preserveAsNotes(profile(place),earlier);
    for(const target of labels)assert.ok(planningEntries(place,saved.record).some(([label,,preset])=>target===label && preset),target);
  } else for(const target of labels)assert.ok(entries.some(([label,,preset])=>target===label && preset),target);
  assert.equal(state.answers[id],skipped);
 }
});
test('California notes explain the previously selected court-form provisions', () => {
 const p=profile(cal), state=fixture(cal);
 const balance=questions(p,state.answers).find(q=>q.id==='caBalance');
 const remainingAssets=questions(p,state.answers).find(q=>q.id==='caExtras');
 const saved=preserveAsNotes(p,state);
 assert.deepEqual(saved.record.find(([label])=>label===balance.label),
  [balance.label,'1 · Registered spouse or partner, then descendants']);
 assert.deepEqual(saved.record.find(([label])=>label===remainingAssets.label),
  [remainingAssets.label,'Use my balance choice for everything']);
 const entries=planningEntries(cal,validateState(saved).record);
 assert.deepEqual(entries.find(([label])=>label===balance.label),
  [balance.label,'1 · My spouse or my registered domestic partner, otherwise my descendants',true]);
 assert.deepEqual(entries.find(([label])=>label===remainingAssets.label),
  [remainingAssets.label,'Apply my choice for the rest of my estate to my home, personal belongings and cash.',true]);

 const deferredGifts='I will add specific gifts in the court PDF';
 const deferredNotes=preserveAsNotes(p,fixture(cal,{caExtras:deferredGifts}));
 assert.deepEqual(deferredNotes.record.find(([label])=>label===remainingAssets.label),[remainingAssets.label,deferredGifts]);
 assert.deepEqual(planningEntries(cal,validateState(deferredNotes).record).find(([label])=>label===remainingAssets.label),
  [remainingAssets.label,'I’ll fill in other gifts on the form',true]);
});
test('Texas notes show the interview labels for the saved court-form gift choices', () => {
 const p=profile(tx);
 for(const [value, label] of [
  ['Use section 2 for everything', 'Use the people I chose'],
  ['I will enter separate gifts in the court PDF', 'I’ll fill in other gifts on the form'],
 ]){
  const state=fixture(tx,{txSpecific:value});
  const question=questions(p,state.answers).find(q=>q.id==='txSpecific');
  const saved=preserveAsNotes(p,state);
  assert.deepEqual(saved.record.find(([name])=>name===question.label),[question.label,value]);
  const entries=planningEntries(tx,validateState(saved).record);
  assert.deepEqual(entries.find(([name])=>name===question.label),[question.label,label,true]);
 }
});
test('retained planning checks preserve the actual choice and conditions', () => {
 const p=profile(on), state=fixture(on);
 const question=questions(p,state.answers).find(q=>q.id==='supportCheck');
 const [card]=interviewCards(question,p,state.answers);
 const choice=card.options.find(o=>o.value===state.answers.supportCheck);
 assert.equal(choice.label,'No');
 state.confirmedChecks={supportCheck:[recordedCard(card.title,choice.label,card.lines)]};
 const notes=preserveAsNotes(p,state);
 const earlier=planningEntries(notes.place,notes.record);
 assert.deepEqual(earlier.find(([label])=>label===card.title),
  [card.title,[choice.label,...card.lines].join(' · '),false,true]);

 const historical=validateState({...notes,record:notes.record.map(entry=>entry.slice(0,2))});
 const legacy=planningEntries(historical.place,historical.record);
 assert.deepEqual(legacy.find(([label])=>label===question.label),
  [question.label,'This check was recorded as passed. Its original wording was not saved.',true]);
});
test('withdrawn approvals are cleared and an unfinished check keeps its actual cards', () => {
 const p=profile(on), state=fixture(on);
 const all=questions(p,state.answers);
 const cards=interviewCards(all.find(q=>q.id==='eligible'),p,state.answers);
 state.confirmedChecks={eligible:cards.map(card=>recordedCard(card.title,card.options[0].label,card.lines)),independentChoice:'eligible'};
 for(const id of ['eligible','independentChoice']){
  const edited=structuredClone(state);
  const retained=withdrawAnswer(p,edited,id);
  assert.equal(retained.earlierRemoved,id==='independentChoice');
  assert.deepEqual(retained.earlierCards,id==='independentChoice' ? state.confirmedChecks.eligible.slice(0,2) : []);
  assert.equal(edited.answers.eligible,undefined);
  assert.equal(edited.answers.independentChoice,undefined);
  assert.deepEqual(edited.confirmedChecks,{});
  assert.equal(edited.answers.maker,state.answers.maker);
 }
 const [assets,exceptions]=interviewCards(all.find(q=>q.id==='estateScope'),p,state.answers);
 const rejected=exceptions.options.find(option=>option.value==='No or unsure');
 const shown=[recordedCard(assets.title,assets.options[0].label,assets.lines),
  recordedCard(exceptions.title,`Answer: ${rejected.label}.`,exceptions.lines)];
 withdrawAnswer(p,state,'estateScope');
 const notes=preserveAsNotes(p,state,exceptions.title,shown);
 assert.ok(planningEntries(notes.place,notes.record).some(([label,value])=>label===assets.title && value.startsWith('No · ')));
 assert.ok(!planningEntries(notes.place,notes.record).some(([label])=>label===exceptions.title));
 const [matter]=mattersForReview(p,notes.answers,notes.issues,[],notes.record);
 assert.equal(matter[0],exceptions.title);
 assert.equal(matter[1],[`Answer: ${rejected.label}.`,...exceptions.lines].join(' · '));
 state.answers.estateScope=skipped;
 state.issues={estateScope:[1,rejected.label]};
 state.confirmedChecks.estateScope=shown;
 const continued=validateState(state,false);
 const live=mattersForReview(p,continued.answers,continued.issues,all,[],[],continued.confirmedChecks);
 assert.deepEqual(live.map(([label])=>label),[assets.title,exceptions.title]);
 assert.equal(wishesProfile(p,continued.answers,continued.issues).route,'planning');
});
test('saved question formats localize after reopening and keep literal names', async t => {
 t.mock.method(globalThis,'fetch',async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL('../public'+url,import.meta.url),'utf8'))}));
 const p=profile(on), state=fixture(on);
 try {
  await setLanguage('fr',{remember:false});
  const title=sentence('Gift {0}: {1} to {2}.',3,'silver locket','Nora Pine');
  const rejected=sentence('Answer: {0}.',wording('No'));
  const recorded=recordedCard(title,rejected,['No']);
  setReviewNote(state,'orgTerms2',0,title,'A fictional note.');
  const saved=JSON.parse(JSON.stringify(preserveAsNotes(p,state,title,[recorded])));
  clearWording();
  await setLanguage('es',{remember:false});
  const [matter,annotation]=mattersForReview(p,saved.answers,saved.issues,[],saved.record,saved.reviewNotes);
  const [label,answer]=matter;
  assert.equal(label,'Legado 3: silver locket a Nora Pine.');
  assert.equal(answer,'Respuesta: No. · No');
  assert.deepEqual(annotation.slice(0,2),[label,'A fictional note.']);
 } finally {
  clearWording();await setLanguage('en',{remember:false});
 }
});
test('document editions are isolated from the screen and from other queued downloads', async t => {
 t.mock.method(globalThis,'fetch',async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL('../public'+url,import.meta.url),'utf8'))}));
 try {
  await setLanguage('fr',{remember:false});
  const refusal=sentence('Answer: {0}.',wording('No'));
  const first=duringKit(async()=>{
   assert.equal(currentLanguage(),'de');
   assert.equal(pageLanguage(),'fr');
   assert.equal(usingPageLanguage(()=>display(refusal)),'Réponse : Non.');
   usingPageLanguage(clearWording);
   await Promise.resolve();
   return display(refusal);
  },'de');
  const second=duringKit(()=>display(sentence('Answer: {0}.',wording('No'))),'es');
  assert.deepEqual(await Promise.all([first,second]),['Antwort: Nein.','Respuesta: No.']);
  assert.equal(currentLanguage(),'fr');
  await assert.rejects(duringKit(()=>{throw Error('test download error');},'de'),/test download error/);
  assert.equal(await duringKit(currentLanguage),'fr');
 } finally {
  clearWording();await setLanguage('en',{remember:false});
 }
});
test('all 97 locations collect distinct care, funeral, and repeatable organization wishes, in local currency',()=>{
 let count=0;for(const country of Object.keys(markets))for(const region of Object.keys(regions[country]||{'':true})){
  const place={country,region},p=profile(place),s=fixture(place,{...org,...pets,petPlan:practical,orgTerms1:p.key==='US-CA'?'A charity':'I’ve checked'});
  assert.deepEqual(validateState(s,true),s);assert.match(giftCurrency(p),/^[A-Z]{3}$/);
  const records=giftList(s.answers);assert.deepEqual(records.map(g=>g.recipient),[org.orgName1,org.orgName2]);
  assert.ok(careEntries(s.answers).some(([_,v])=>v===pets.funeralDetails));
  const supported=canGiveToOrganization(p,'item',2) && canGiveToOrganization(p,'cash',1);
  assert.equal(wishesProfile(p,s.answers).route==='planning',!supported,p.key);
  if(!supported)assert.ok(mattersForReview(p,s.answers).length,p.key);
  count++;
 }assert.equal(count,97);
});
test('prior will is an early, revisable answer; continuing never confirms a skipped legal check',()=>{
 const p=profile(on),s=fixture(on,{priorWill:'Yes'}),list=questions(p,s.answers);
 assert.equal(list[0].prompt,priorPrompt);assert.equal(list[1].id,'priorContinue');
 assert.equal(s.answers.priorContinue,goOn);assert.equal(wishesProfile(p,s.answers).route,'paper');
 assert.ok(!list.find(q=>q.id==='estateScope').prompt.includes('earlier will'));
 assert.equal(readAnswer(list[1],'Back to this question').value,undefined);
 const flags={estateScope:[0,'Yes'],assetCheck:[0,'I’m not sure']};s.answers.estateScope=skipped;s.answers.assetCheck=skipped;s.issues=flags;
 assert.deepEqual(validateState(s,true),s);assert.equal(wishesProfile(p,s.answers,s.issues).route,'planning');
 const rows=mattersForReview(p,s.answers,s.issues,list);assert.ok(rows.some(([label,answer])=>label.includes('outside Ontario') && answer==='Yes'));
 assert.ok(rows.some(([label])=>label===priorPrompt));assert.throws(()=>validateState({...s,issues:undefined},true));
 assert.throws(()=>validateState({...s,issues:{...flags,maker:[0,'ignored']}},true));
});
test('question notes survive validation and edits without answering a question or changing its will route',()=>{
 const p=profile(on),s=fixture(on),all=questions(p,s.answers),eligible=all.find(q=>q.id==='eligible');
 const [first,second]=interviewCards(eligible,p,s.answers);
 setReviewNote(s,eligible.id,0,first.title,'First card note.');
 setReviewNote(s,eligible.id,1,second.title,'Second card note.');
 setReviewNote(s,eligible.id,0,first.title,'Revised first card note.');
 assert.deepEqual(validateState(s,true),s);
 const matters=mattersForReview(p,s.answers,s.issues,all,s.record,s.reviewNotes);
 assert.deepEqual(matters.map(([label,value])=>[label,value]),[[second.title,'Second card note.'],[first.title,'Revised first card note.']]);
 assert.deepEqual(preserveAsNotes(p,s).reviewNotes,s.reviewNotes);
 assert.equal(wishesProfile(p,s.answers,s.issues).route,'paper');
 const missing={...s,answers:{...s.answers}};delete missing.answers.eligible;
 assert.throws(()=>validateState(missing,true));
 for(const invalid of [[...s.reviewNotes,s.reviewNotes[0]],[{...s.reviewNotes[0],text:'bad@example.org'}],[{...s.reviewNotes[0],part:-1}],[{...s.reviewNotes[0],text:'a'.repeat(601)}]]){
  assert.throws(()=>validateState({...s,reviewNotes:invalid},true));
 }
 setReviewNote(s,eligible.id,0,first.title,'');setReviewNote(s,eligible.id,1,second.title,'');
 assert.equal(s.reviewNotes,undefined);
 assert.equal(mattersForReview(p,s.answers,s.issues,all,s.record,s.reviewNotes).length,0);
 for(const country of Object.keys(markets))for(const region of Object.keys(regions[country]||{'':true})){
  const state=fixture({country,region}),original=executionProfile(profile(state.place),state.answers);
  const before=wishesProfile(original,state.answers).route;
  setReviewNote(state,'priorWill',0,priorPrompt,'Check the original documents.');
  assert.deepEqual(validateState(state,true),state);
  assert.equal(wishesProfile(original,state.answers,state.issues).route,before);
 }
});
test('only an earlier supported pet transfer needs the new ownership question', async () => {
 const {canTransferPets,petTerms}=await import('../public/planning.js');
 let available=0;
 for(const country of Object.keys(markets))for(const region of Object.keys(regions[country]||{'':true})){
  const place={country,region},p=profile(place),s=fixture(place,pets);
  const earlier=structuredClone(s);
  delete earlier.confirmedChecks.petPlan;
  if(!canTransferPets(p)){
   assert.equal(validateState(earlier,true).answers.petPlan,transfer);
   continue;
  }
  available++;
  assert.ok(JSON.stringify(s.confirmedChecks.petPlan).includes(petTerms));
  assert.deepEqual(validateState(s,true).answers,s.answers);
  const {petPlan,...others}=s.answers;
  assert.equal(petPlan,transfer);
  const draft=validateState(earlier,false,true);
  assert.deepEqual(draft.answers,others);
  assert.throws(()=>validateState(earlier,true),/remaining questions/);
  const question=questions(p,draft.answers).find(q=>q.id==='petPlan');
  const [card]=interviewCards(question,p,draft.answers);
  const choice=card.options.find(o=>o.value===transfer);
  const current={...draft,answers:{...draft.answers,petPlan:transfer},
    confirmedChecks:{...draft.confirmedChecks,petPlan:[recordedCard(card.title,choice.label,card.lines)]}};
  assert.deepEqual(validateState(current,true).answers,s.answers);
  assert.ok(JSON.stringify(current.confirmedChecks.petPlan).includes(petTerms));
  const output=sections(p,current.answers).flat().join(' ');
  assert.match(output,/belong solely to me at my death to Cora Linn if this person survives me and is willing and able/);
  assert.doesNotMatch(output,/seller still owns|security for a loan/);
  const notes=fixture(place,{...pets,petPlan:practical});
  assert.deepEqual(validateState(notes,true).answers,notes.answers);
  const open=fixture(place,{...pets,petCarer:'Leave open'});
  delete open.confirmedChecks.petPlan;
  assert.equal(validateState(open,true).answers.petPlan,transfer);
 }
 assert.equal(available,25);
});

test('only an express, supported transfer changes pet ownership; practical details do not enter the will',()=>{
 const open={...pets,petNames:skipped,petRequest:skipped,petPlan:customPet,noteTopic1:'Pet care',noteText1:skipped,extraRequest:skipped};
 const issue={petNames:[0,deferred,'Ask who will take Juniper.']},all=questions(profile(on),open);
 assert.ok(careEntries(open).every(([,value])=>value!==skipped));
 assert.deepEqual(notesEntries(open),[]);
 const review=mattersForReview(profile(on),open,issue,all);
 assert.ok(review.some(([,value])=>value==='Ask who will take Juniper.'));
 assert.ok(review.every(([,value])=>value!==skipped));
 for(const place of [on,qcp,{country:'NZ',region:''}]){
  const p=profile(place);for(const plan of [practical,transfer,customPet]){
   const s=fixture(place,{...pets,petPlan:plan,petRequest:'Different homes for each cat.'}),output=wishesProfile(p,s.answers);
   assert.deepEqual(validateState(s,true),s);
   if(plan===customPet){assert.equal(output.route,'planning');continue;}
   const clauses=sections(p,s.answers).flat().join(' ');assert.equal(clauses.includes('Cora Linn'),plan===transfer);assert.equal(clauses.includes('Eli Park'),plan===transfer);
   assert.doesNotMatch(clauses,/carrier|Cove|Cremation|Saffron/);
  }
 }
 for(const o of [{petCarer:'Leave open'},{}]){
  const place=o.petCarer?on:tx,s=fixture(place,{...pets,...o});assert.equal(wishesProfile(profile(place),s.answers).route,'planning');
 }
});
test('organization gifts follow the correct recipient and form; conditional gifts or a sixth California row need review',()=>{
 for(const place of [on,qcp,{country:'PL',region:''},{country:'DE',region:''}]){
  const s=fixture(place,org),p=profile(place),clauses=sections(p,s.answers).filter(([t])=>t.startsWith('Separate gift'));
  assert.equal(clauses.length,2);assert.match(clauses[0][1],/735.*Meadow Arts Guild/);assert.match(clauses[1][1],/Birch Music Society.*amber violin/);
  assert.doesNotMatch(clauses.flat().join(' '),/surviv|descendant/);assert.equal(clauses[0][1].includes('my heir to pay'),p.civil);
 }
 const personal={extra:cash,extraAmount:'45',extraWho:'A charity',extraRecipient:'Meadow Arts Guild'};
 const p=profile(cal),t=fixture(cal,{...personal,orgGift1:'Give money',orgName1:org.orgName1,orgAmount1:'735',orgTerms1:'A charity'});
 const sample=fixture(on,org),field=questions(profile(on),sample.answers).find(q=>q.id==='orgItem2');
 assert.deepEqual(manageTurn('my amber violin',field,interviewCards(field,profile(on),sample.answers)[0],profile(on)),{type:'field',value:'my amber violin'});
 assert.equal(t.answers.orgTotal1,confirmCash('USD',780));assert.equal(giftList(t.answers).length,2);assert.equal(wishesProfile(p,t.answers).route,'official');
 assert.throws(()=>validateState({...t,answers:{...t.answers,orgTerms1:'I’ve checked'}},true));
 const extra={};for(let i=1;i<=6;i++)Object.assign(extra,{['orgGift'+i]:'Give money',['orgName'+i]:'Guild '+i,['orgAmount'+i]:''+(100+i),['orgTerms'+i]:'A charity'});
 const over=fixture(cal,extra);assert.equal(giftList(over.answers).length,6);assert.equal(wishesProfile(p,over.answers).route,'planning');
 const me={country:'US',region:'ME'},blank={...profile(me),route:'statutory'};
 for (const n of [3,4]){
  const gifts=Object.fromEntries(Object.entries(extra).filter(([k])=>Number(k.match(/\d+$/)[0])<=n));
  const state=fixture(me,gifts,'statutory');assert.deepEqual(validateState(state,true),state);
  assert.equal(wishesProfile(blank,state.answers).route,n===3?'statutory':'planning');
 }
 const unsure=fixture(on,{...org,orgTerms1:deferred,orgRequest1:'Only for the auditorium.'});assert.equal(wishesProfile(profile(on),unsure.answers).route,'planning');
 const duplicate=fixture(on,{...org,extra:'Give a particular keepsake',extraItem:'blue cello',extraRecipient:'Lane Green'});assert.throws(()=>validateState({...duplicate,answers:{...duplicate.answers,orgItem2:'blue cello'}},true));
});
test('the new prompts, clauses, decisions and verbs are translated in every edition; names stay verbatim',async t=>{
 t.mock.method(globalThis,'fetch',async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL('../public'+url,import.meta.url),'utf8'))}));
 try{for(const lang of Object.keys(languages)){
  clearWording();await setLanguage(lang,{remember:false});const p=profile(on),s=fixture(on,{...pets,...org,priorWill:'Yes'}),all=questions(p,s.answers);
  const maker=all.find(q=>q.id==='maker'),makerCard=interviewCards(maker,p,s.answers)[0];
  for(const [action,type] of [[noteAction,'reviewNote'],['Skip this question','skip']]){
   assert.equal(manageTurn(display(action),maker,makerCard,p).type,type,lang);
   assert.notEqual(manageTurn(display(action)+'?',maker,makerCard,p).type,type,lang);
  }
  if(lang!=='en')for(const text of [noteAction,'Skip this question',notePrivacy,noteEffect,reviewDetail,saveNote,skipEffect,'Edit note','Remove note'])assert.notEqual(display(text),text,lang+' '+text);
  for(const q of all.filter(q=>q.planStep)){
   const card=interviewCards(q,p,s.answers)[0];assert.ok(card.options.every(o=>typeof display(o.label)==='string'));
   if(lang!=='en')assert.notEqual(display(card.title),card.title,lang+' '+q.id);
   if(q.id==='priorWill')assert.equal(manageTurn(display('Yes'),q,card,p).value,'Yes');
   if(q.id==='orgTerms1'){
    assert.equal(card.options.find(o=>o.value===deferred).label,'No or unsure');
    assert.equal(manageTurn(display(noteAction),q,card,p).type,'reviewNote');
    assert.equal(manageTurn(display('No or unsure'),q,card,p).value,deferred);
   }
  }
  for(const place of [on,{country:'PL',region:''}]){
   const p=profile(place),s=fixture(place,{...pets,petPlan:place===on?transfer:practical,...org});
   const text=sections(p,s.answers).map(([_,v])=>display(v)).join(' ');
   for(const token of ['Meadow Arts Guild','735','Birch Music Society','amber violin',giftCurrency(p)])assert.ok(text.includes(token),lang+' '+token);
   if(lang!=='en')assert.doesNotMatch(text,/for its general purposes|my heir to pay|is willing and able/);
  }
 }}finally{await setLanguage('en',{remember:false});}
});
