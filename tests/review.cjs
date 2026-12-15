const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const source = fs.readFileSync(path.join(__dirname, '../review.js'), 'utf8');
  const {addDays, parseOffsets, schedule, createReview} =
    await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
  const plan = {id:'article', name:'Review article', type:'The Conversation', url:'', note:'Vocabulary', start:'2026-12-08', offsets:[1,3,7,14,30], history:[], ended:false};
  assert.deepEqual(schedule(plan).map(t=>t.due), ['2026-12-09','2026-12-11','2026-12-15','2026-12-22','2027-01-07']);
  assert.deepEqual(parseOffsets(' 2，4, 11 '), [2,4,11]);
  for(const invalid of ['','1,,3','0,2','3,2','1,1','1.5','-1','x']) assert.equal(parseOffsets(invalid),null);
  assert.equal(addDays('2028-02-28',1),'2028-02-29');
  let saved=JSON.stringify({plans:[plan],weeks:1}), fail=false, page='review', day='2026-12-11', accepted=true;
  const notices=[];
  global.localStorage={getItem:()=>saved,setItem:(_,value)=>{if(fail)throw Error('quota');saved=value}};
  const weeks={};
  const root={querySelector:s=>s==='#review-weeks'?weeks:null};
  global.document={querySelector:()=>root};
  const options={tx:(zh,en)=>en, escapeHtml:String, today:()=>day, go:p=>page=p, refresh(){}, confirmAction:async()=>accepted, appAlert:msg=>notices.push(msg)};
  const review=createReview(options);
  function view(){const html=review.view(page);review.bind(page);return html}
  async function click(action,value=''){await root.onclick({target:{closest:()=>({dataset:{reviewAction:action,value}})}})}
  function html(){return review.view(page)}
  let output=view();
  assert.equal((output.match(/data-review-action="finish"/g)||[]).length,1);
  assert.match(output,/data-review-action="finish"[^>]*aria-pressed="false"[^>]*aria-label="Complete review: Review article"[^>]*>[^]*?<\/button><div><button [^>]*data-review-action="detail"/);
  assert.match(output,/2 days overdue/);assert.match(output,/0\/1/);
  await click('finish',plan.id);
  const persisted=()=>JSON.parse(saved).plans[0];
  assert.deepEqual(persisted().history,[day]);
  assert.deepEqual(schedule(persisted()).slice(1).map(t=>t.due),['2026-12-13','2026-12-17','2026-12-24','2027-01-09']);
  assert.match(html(),/1\/1/);assert.doesNotMatch(html(),/data-review-action="finish"/);
  assert.match(html(),/class="review-row is-done"><button [^>]*data-review-action="undo"[^>]*aria-pressed="true"[^>]*>\s*<svg[^>]*><circle[^>]*><path /);
  assert.equal((html().match(/class="review-check"/g)||[]).length,1);
  await click('finish',plan.id);assert.equal(persisted().history.length,1);
  await click('undo',plan.id);assert.deepEqual(persisted().history,[]);
  assert.doesNotMatch(html(),/review-row is-done|data-review-action="undo"/);
  fail=true;await click('finish',plan.id);assert.deepEqual(persisted().history,[]);assert.equal(notices.length,1);
  fail=false;await click('finish',plan.id);
  weeks.value='4';weeks.onchange();output=html();
  const dates=[...output.matchAll(/data-review-action="date" data-value="([^"]+)"/g)].map(match=>match[1]);
  assert.equal(dates.length,28);assert.equal(dates[0],'2026-12-07');assert.equal(dates[27],'2027-01-03');
  assert.match(createReview(options).view('review'),/value="4" selected/);
  day='2026-12-12';assert.equal(review.dateChanged(),true);assert.match(html(),/Tomorrow <small>1/);
  day='2026-12-13';assert.match(html(),/data-review-action="finish"/);
  await click('detail',plan.id);assert.match(view(),/Completed 2026-12-11/);
  assert.equal(review.navigation(page).back,'review');
  assert.equal(review.navigation(page).action.page,'review-edit');
  assert.equal(review.navigation('review-edit').back,'review-detail');
  page='review-manage';
  review.view(page);
  root.querySelector=selector=>['#review-search','#review-type','#review-status'].includes(selector)?{}:null;
  review.bind(page);
  await click('detail',plan.id);
  assert.equal(review.navigation(page).back,'review-manage');
  accepted=false;await click('end');assert.equal(persisted().ended,false);
  accepted=true;await click('end');assert.equal(persisted().ended,true);assert.equal(schedule(persisted()).length,1);
  await click('delete');assert.equal(JSON.parse(saved).plans.length,0);
  console.log('PASS: review offsets, overdue rescheduling and undo, calendar range and persistence, midnight rollover, history, end/delete and failed writes');
})().catch(error=>{console.error(error);process.exitCode=1});
