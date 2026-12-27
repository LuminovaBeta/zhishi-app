// Run with: node tests/today-review.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

(async()=>{
  const source=fs.readFileSync(path.join(__dirname,'../review.js'),'utf8');
  const {createReview}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  let day='2026-12-26',data,toast,destination,fail=false;
  const plans=[25,24,25,23,25,25,25].map((start,i)=>({
    id:String(i),name:'Article '+i,type:'Reading',start:'2026-12-'+start,offsets:[1,4,7],
    history:i===6?[day]:[],ended:false
  }));
  const root={querySelector:selector=>selector==='#review-weeks'?weeks:null},weeks={};
  global.document={querySelector:()=>root};
  global.localStorage={getItem:()=>data,setItem:(key,value)=>{
    assert.equal(key,'zhishi-review');
    if(fail)throw Error('quota');
    data=value;
  }};
  const options={tx:zh=>zh,escapeHtml:String,today:()=>day,go:p=>destination=p,
    refresh(){},appAlert(){},showToast:(message,undo)=>{toast={message,undo}}};
  const review=createReview(options);
  const click=async(action,value,page='today')=>{
    review.bind(page);
    await root.onclick({target:{closest:()=>({dataset:{reviewAction:action,value}})}});
  };
  const list=()=>Array.from(review.home().matchAll(/data-review-action="detail" data-value="(\d+)"/g),m=>m[1]);
  const dateCell=date=>review.view('review').match(new RegExp('data-value="'+date+'"[^>]+><span>[^<]+</span><b>\\d+</b>'))[0];
  assert.equal(createReview(options).home(),'');
  assert.match(createReview(options).view('review'),/今日暂无复习任务/);
  data=JSON.stringify({plans,weeks:1});
  const order=['3','1','0','2','4','5'];
  assert.deepEqual(list(),order);
  assert.match(review.home(),/1\/7/);
  assert.match(review.home(),/逾期 2 天/);
  assert.equal((review.view('review').match(/class="review-check"/g)||[]).length,7);
  assert.match(dateCell(day),/aria-current="date".*aria-pressed="true".*<b>5<\/b>/);
  assert.match(dateCell('2026-12-24'),/<b>1<\/b>/);
  await click('detail','3');
  assert.equal(destination,'review-detail');
  assert.equal(review.navigation(destination).back,'today');
  assert.deepEqual(list(),order);
  fail=true;await click('finish','3');fail=false;
  assert.equal(toast,undefined);assert.deepEqual(list(),order);
  await click('finish','3');
  assert.equal(toast.message,'已完成本次复习');
  assert.match(review.home(),/2\/7/);
  assert.match(dateCell(day),/<b>6<\/b>/);
  assert.match(dateCell('2026-12-24'),/<b>0<\/b>/);
  const oldUndo=toast.undo;
  oldUndo();
  assert.deepEqual(list(),order);
  assert.match(review.home(),/1\/7/);
  await click('finish','3');await click('finish','1');
  oldUndo(); // a stale callback cannot undo a later completion of the same plan
  assert.match(review.home(),/3\/7/);
  toast.undo();
  assert.deepEqual(list(),order.slice(1));
  assert.match(createReview(options).home(),/2\/7/);
  await click('undo','3','review');
  assert.deepEqual(list(),order);
  for(const id of order)await click('finish',id);
  assert.match(review.home(),/今日复习全部完成.*7\/7/);
  assert.deepEqual(list(),[]);
  toast.undo();
  assert.deepEqual(list(),['5']);
  assert.match(review.home(),/6\/7/);
  await click('date','2026-12-27','review');
  assert.match(dateCell(day),/aria-current="date".*aria-pressed="false"/);
  assert.match(dateCell('2026-12-27'),/aria-pressed="true"/);
  assert.match(review.view('review'),/<h3>12月27日<\/h3>/);
  await click('date',day,'review');
  assert.match(review.view('review'),/今天 · 12月26日/);
  assert.match(createReview({...options,tx:(zh,en)=>en}).view('review'),/Today · December 26/);
  for(let n=1;n<=4;n++){
    weeks.value=String(n);weeks.onchange();
    assert.equal(review.view('review').match(/data-review-action="date"/g).length,7*n);
  }
  day='2026-12-27';
  assert.ok(review.dateChanged());
  assert.match(dateCell(day),/aria-current="date".*aria-pressed="true"/);
  assert.match(review.home(),/0\/1/);
  console.log('PASS: home, overdue order, completion, undo identity, reload, calendar dates, week counts and rollover');
})().catch(error=>{console.error(error.message);process.exitCode=1});
