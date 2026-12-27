const DEFAULT_OFFSETS = [1, 3, 7, 14, 30];
const DAY = 86400000;
const STORAGE_KEY = 'zhishi-review';

// Calendar arithmetic uses ISO dates, independent of the device's daylight-saving rules.
function dateNumber(date) {
  return Date.parse(date + 'T00:00:00Z');
}

export function addDays(date, count) {
  const result = new Date(dateNumber(date) + count * DAY);
  if (!Number.isFinite(result.getTime())) return '';
  const iso = result.toISOString().slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : '';
}

export function parseOffsets(text) {
  const parts = text.trim().split(/[,，]/).map(value => value.trim());
  if (parts.some(value => !/^\d+$/.test(value))) return null;
  const offsets = parts.map(Number);
  return offsets.every((n, i) => Number.isSafeInteger(n) && n > (offsets[i - 1] || 0))
    ? offsets : null;
}

export function schedule(plan) {
  let base = plan.start;
  return plan.offsets.map((offset, index) => {
    const due = addDays(base, offset - (plan.offsets[index - 1] || 0));
    const done = plan.history[index];
    base = done || due;
    return {plan, index, due, done};
  }).filter(task => task.done || !plan.ended);
}

function deviceDay(){
  const now=new Date();
  return [now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
}

// Only animate the text, leaving the button and its hit area in place.
function watchTitles(root){
  if(typeof IntersectionObserver==='undefined'||typeof ResizeObserver==='undefined')return;
  const visible=new Set(), running=new Map();
  function update(){
    let delay=0;
    for(const button of visible){
      const text=button.firstElementChild;
      const width=button.getBoundingClientRect().width;
      const distance=text.getBoundingClientRect().width-width;
      const previous=running.get(button);
      if(previous?.distance===distance){
        if(document.hidden)previous.animation.pause();
        else if(previous.animation.playState==='paused')previous.animation.play();
        // A new row can enter the viewport just after the previous batch.
        delay=Math.max(delay,previous.delay+1000-previous.animation.currentTime);
        continue;
      }
      previous?.animation.cancel();
      running.delete(button);
      if(distance<=0 || !width)continue;
      const travel=distance*1000/20, duration=4000+travel;
      const start='translateX(0)',end=`translateX(-${distance}px)`;
      const animation=text.animate([
        {transform:start},{transform:start,offset:2000/duration},
        {transform:end,offset:1-2000/duration},{transform:end}
      ],{duration,delay,iterations:Infinity,easing:'linear'});
      if(document.hidden)animation.pause();
      running.set(button,{distance,animation,delay});
      delay+=1000;
    }
  }
  const resize=new ResizeObserver(update);
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting)visible.add(target);
      else{
        visible.delete(target);
        running.get(target)?.animation.pause();
      }
    }
    update();
  });
  root.querySelectorAll('[data-review-action="detail"]').forEach(button=>{
    observer.observe(button);
    resize.observe(button);
    resize.observe(button.firstElementChild);
  });
  document.addEventListener('visibilitychange',update);
  return ()=>{
    observer.disconnect();
    resize.disconnect();
    document.removeEventListener('visibilitychange',update);
    visible.clear();
    running.forEach(({animation})=>animation.cancel());
  };
}

export function createReview({tx, escapeHtml: esc, today=deviceDay, go, refresh, confirmAction, appAlert, showToast}) {
  const emptyStore = {plans: [], weeks: 1};
  let store;
  let selectedId, calendarDay, lastToday, detailBack = 'review', origin='profile';
  let stopTitles;
  function unbind(){stopTitles?.();stopTitles=undefined}
  let search = '', typeFilter = '', statusFilter = '';
  // A corrupt review store must not prevent the focus timer from rendering.
  function load() {
    if (store) return true;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const data = raw ? JSON.parse(raw) : emptyStore;
      if (!Array.isArray(data.plans) || ![1,2,3,4].includes(data.weeks)) throw Error();
      if (!data.plans.every(p=>p && ['id','name','type','start'].every(k=>typeof p[k]==='string') &&
        Array.isArray(p.offsets) && Array.isArray(p.history))) throw Error();
      store = data;
      return true;
    } catch {
      return false;
    }
  }
  function save(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      store = next;
      return true;
    } catch {
      appAlert(tx('复习计划保存失败，请检查存储空间。','Could not save your review plan. Check device storage.'));
      return false;
    }
  }
  const status = plan => plan.ended ? 'ended' : plan.history.length === plan.offsets.length ? 'complete' : 'active';
  const statusName = key => ({active:tx('进行中','Active'), complete:tx('已完成','Completed'), ended:tx('提前结束','Ended early')})[key];
  const selected = () => store.plans.find(plan => plan.id === selectedId);
  const button = (label, action, value='') => `<button type="button" data-review-action="${action}" data-value="${esc(value)}">${action==='detail'?`<span>${esc(label)}</span>`:esc(label)}</button>`;
  const round = task => tx(`第 ${task.index+1} / ${task.plan.offsets.length} 次`,`Review ${task.index+1} of ${task.plan.offsets.length}`);
  function updatePlan(plan, patch) {
    return save({...store, plans:store.plans.map(p => p.id === plan.id ? {...p,...patch} : p)});
  }
  function rows(tasks, day, interactive=false) {
    return tasks.map(task => {
      const {plan,due,done} = task;
      const late = Math.round((dateNumber(day)-dateNumber(due))/DAY);
      const tag = done ? tx('已完成','Done') : late > 0 ? tx(`逾期 ${late} 天`,`${late} ${late===1?'day':'days'} overdue`) : '';
      const toggle = interactive ? `<button type="button" class="review-check" data-review-action="${done?'undo':'finish'}" data-value="${esc(plan.id)}" aria-pressed="${Boolean(done)}" aria-label="${esc(tx('完成复习：','Complete review: ')+plan.name)}">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10" stroke-width="1.7"/>${done?'<path d="m7 12 3.4 3.5 6.7-7" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>':''}</svg>
      </button>` : '';
      return `<li class="review-row${done?' is-done':''}">${toggle}<div>${button(plan.name,'detail',plan.id)}<small><span>${esc(plan.type)}</span><span>· ${round(task)}${tag?' · '+tag:''}</span></small></div></li>`;
    }).join('');
  }
  function todayTasks(day) {
    const tasks = store.plans.flatMap(schedule);
    const pending = tasks.filter(t => t.index === t.plan.history.length && t.due <= day)
      .sort((a,b) => a.due.localeCompare(b.due));
    const completed = tasks.filter(t => t.done === day);
    return {tasks,pending,completed,progress:`${completed.length}/${pending.length+completed.length}`};
  }
  function currentDay(){
    const day=today();
    if(day!==lastToday)calendarDay=day;
    lastToday=day;
    return day;
  }
  function home(){
    const day=currentDay();
    if(!load())return '';
    const {pending,completed,progress}=todayTasks(day);
    if(!pending.length && !completed.length)return '';
    if(!pending.length)return `<button type="button" data-page="review" class="chart-card home-review review-complete">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m7 12 3.4 3.5 6.7-7"/></svg>
      <strong>${tx('今日复习全部完成','All reviews done today')}</strong><span>${progress}</span></button>`;
    return `<section class="chart-card review-page home-review">
      <div class="review-head"><h2>${tx('今日复习','Today’s reviews')} <small>${progress}</small></h2>
      <button type="button" data-page="review">${tx('查看全部','View all')}</button></div>
      <ul>${rows(pending,day,true)}</ul></section>`;
  }
  function calendarTitle(day){
    const label=new Intl.DateTimeFormat(tx('zh-CN','en-US'),{month:'long',day:'numeric',timeZone:'UTC'}).format(dateNumber(calendarDay));
    return calendarDay===day?tx('今天 · ','Today · ')+label:label;
  }
  function overview(day) {
    const {tasks,pending,completed,progress}=todayTasks(day);
    const tomorrow = addDays(day,1);
    const upcoming = tasks.filter(t => !t.done && t.due === tomorrow);
    const monday = addDays(day,-((new Date(dateNumber(day)).getUTCDay()+6)%7));
    const dates = Array.from({length:store.weeks*7},(_,i)=>addDays(monday,i));
    if (!dates.includes(calendarDay)) calendarDay = day;
    const dated = date => tasks.filter(t => (t.done || t.due) === date);
    const card = (label,count,body,empty) => `<section class="chart-card"><h2>${label} <small>${count}</small></h2>${body?`<ul>${body}</ul>`:`<p>${empty}</p>`}</section>`;
    const calendarTasks = dated(calendarDay);
    return `<button type="button" class="review-add" data-page="review-add">＋ ${tx('添加复习内容','Add review material')}</button>
      ${card(tx('今日复习','Today'),progress,rows([...pending,...completed],day,true),tx('今日暂无复习任务','No reviews today.'))}
      ${card(tx('明日复习','Tomorrow'),upcoming.length,rows(upcoming,tomorrow),tx('明日暂无复习任务','No reviews tomorrow.'))}
      <section class="chart-card"><div class="review-head"><h2>${tx('复习日历','Review calendar')}</h2><select id="review-weeks" aria-label="${tx('显示周数','Weeks to display')}">${[1,2,3,4].map(n=>`<option value="${n}" ${n===store.weeks?'selected':''}>${tx(n+' 周',n+(n===1?' week':' weeks'))}</option>`).join('')}</select></div>
      <div class="review-calendar">${tx('一 二 三 四 五 六 日','Mon Tue Wed Thu Fri Sat Sun').split(' ').map(s=>`<small>${s}</small>`).join('')}
      ${dates.map(date=>`<button type="button" data-review-action="date" data-value="${date}" ${date===day?'aria-current="date" ':''}aria-label="${date} · ${tx('任务','Tasks')} ${dated(date).length}" aria-pressed="${calendarDay===date}"><span>${Number(date.slice(5,7))}/${Number(date.slice(8))}</span><b>${dated(date).length}</b></button>`).join('')}</div>
      <h3>${calendarTitle(day)}</h3>${calendarTasks.length?`<ul>${rows(calendarTasks,calendarDay)}</ul>`:`<p>${tx('当天暂无复习任务','No reviews on this date.')}</p>`}</section>`;
  }
  function managementRows() {
    const plans=store.plans.filter(p=>(!typeFilter||p.type===typeFilter)&&(!statusFilter||status(p)===statusFilter)&&p.name.toLowerCase().includes(search.trim().toLowerCase()));
    return plans.length?plans.map(p=>`<li class="review-row"><div>${button(p.name,'detail',p.id)}<small>${esc(p.type)} · ${p.history.length}/${p.offsets.length} · ${statusName(status(p))}</small></div></li>`).join(''):`<li>${tx('没有匹配的内容','No matching materials.')}</li>`;
  }
  function management() {
    const types=[...new Set(store.plans.map(p=>p.type))];
    if (!types.includes(typeFilter)) typeFilter='';
    return `<section class="chart-card review-form">
      <label>${tx('搜索名称','Search by name')}<input id="review-search" type="search" value="${esc(search)}"></label>
      <label>${tx('内容类型','Material type')}<select id="review-type"><option value="">${tx('全部类型','All types')}</option>${types.map(t=>`<option ${t===typeFilter?'selected':''}>${esc(t)}</option>`).join('')}</select></label>
      <label>${tx('计划状态','Plan status')}<select id="review-status"><option value="">${tx('全部状态','All statuses')}</option>${['active','complete','ended'].map(s=>`<option value="${s}" ${s===statusFilter?'selected':''}>${statusName(s)}</option>`).join('')}</select></label>
      <ul id="review-results">${managementRows()}</ul></section>`;
  }
  function safeLink(value) {
    try { const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:null } catch { return null }
  }
  function details(plan) {
    const tasks=schedule(plan);
    return `<section class="chart-card"><h2>${esc(plan.name)}</h2><p>${esc(plan.type)} · ${statusName(status(plan))} · ${plan.history.length}/${plan.offsets.length}</p>
      <p>${tx('首次学习','First studied')} · ${plan.start}</p>
      ${plan.url?`<a href="${esc(safeLink(plan.url)||'#')}" target="_blank" rel="noopener noreferrer">${tx('打开原文','Open original')}</a>`:''}
      ${plan.note?`<p class="review-note">${esc(plan.note)}</p>`:''}
      <h2>${tx('复习历史与计划','Review history and schedule')}</h2><ul>${tasks.map(t=>`<li>${round(t)} · ${t.due}${t.done?` · ${tx('实际完成','Completed')} ${t.done}`:''}</li>`).join('')}</ul>
      <div class="review-actions">${status(plan)==='active'?button(tx('提前结束','End early'),'end'):''}${button(tx('删除','Delete'),'delete')}</div></section>`;
  }
  function form(plan) {
    const field=(label,name,value,attrs='')=>`<label>${label}<input name="${name}" value="${esc(value||'')}" ${attrs}></label>`;
    const types=[...new Set(store.plans.map(p=>p.type))];
    return `<form id="review-form" class="chart-card review-form">
      ${field(tx('内容类型','Material type'),'type',plan?.type,'required maxlength="80" list="review-types" placeholder="The Conversation"')}<datalist id="review-types">${types.map(t=>`<option value="${esc(t)}"></option>`).join('')}</datalist>
      ${field(tx('内容名称','Title'),'name',plan?.name,'required maxlength="200"')}
      ${plan?'':`${field(tx('首次学习日期','First study date'),'start',today(),'type="date" required max="9999-12-31"')}
        <label>${tx('复习方案','Review schedule')}<select name="scheme"><option value="default">${tx('默认方案','Default schedule')}</option><option value="custom">${tx('自定义间隔','Custom intervals')}</option></select></label>
        ${field(tx('首次学习后的天数（逗号分隔）','Days after first study (comma-separated)'),'offsets',DEFAULT_OFFSETS.join(', '),'required readonly')}
        <output id="review-preview" aria-live="polite"></output>`}
      ${field(tx('原文链接（可选）','Original link (optional)'),'url',plan?.url,'type="url" placeholder="https://"')}
      <label>${tx('备注（可选）','Notes (optional)')}<textarea name="note" rows="3">${esc(plan?.note||'')}</textarea></label>
      <button class="review-add" type="submit">${plan?tx('保存修改','Save changes'):tx('确认生成计划','Create plan')}</button></form>`;
  }
  function navigation(page) {
    const overview = {title:tx('复习规划','Review planner'),back:origin};
    if (!load()) return overview;
    const manage = {title:tx('内容管理','Manage materials'),back:'review'};
    switch(page){
      case 'review-add': return {title:tx('添加复习内容','Add review material'),back:'review'};
      case 'review-manage': return manage;
      case 'review-detail': return selected() ? {title:tx('复习详情','Review details'),back:detailBack,action:{label:tx('编辑','Edit'),page:'review-edit'}} : manage;
      case 'review-edit': return selected() ? {title:tx('编辑内容','Edit material'),back:'review-detail'} : manage;
      default: return {...overview,action:{label:tx('管理','Manage'),page:'review-manage'}};
    }
  }
  function view(page) {
    if (!load()) return tx('无法读取本机复习数据。','Could not read local review data.');
    currentDay();
    const plan=selected();
    let content;
    switch(page){
      case 'review-add': content=form(); break;
      case 'review-manage': content=management(); break;
      case 'review-edit': content=plan?form(plan):management(); break;
      case 'review-detail': content=plan?details(plan):management(); break;
      default: content=overview(lastToday);
    }
    return `<div class="review-page">${content}</div>`;
  }
  function bindForm(el,editing) {
    const fields=el.elements;
    function preview() {
      const offsets=parseOffsets(fields.offsets.value);
      const dates=offsets?.map(n=>addDays(fields.start.value,n));
      const valid=dates?.every(Boolean);
      const error=tx('请输入递增的正整数，并检查日期。','Enter increasing positive whole days and a valid date.');
      fields.offsets.setCustomValidity(valid?'':error);
      el.querySelector('output').textContent=valid?tx(`共 ${dates.length} 次：`,`${dates.length} reviews: `)+dates.join(' · '):error;
      return valid?offsets:null;
    }
    if(!editing){
      fields.scheme.onchange=()=>{
        fields.offsets.readOnly=fields.scheme.value==='default';
        if(fields.offsets.readOnly)fields.offsets.value=DEFAULT_OFFSETS.join(', ');
        preview();
      };
      el.oninput=preview;
      preview();
    }
    el.onsubmit=event=>{
      event.preventDefault();
      const data=new FormData(el);
      const values=Object.fromEntries(['name','type','url','note'].map(k=>[k,String(data.get(k)||'').trim()]));
      if(!values.name||!values.type){appAlert(tx('请填写内容名称和类型。','Enter a title and material type.'));return}
      if(values.url&&!safeLink(values.url)){appAlert(tx('请输入 HTTP 或 HTTPS 原文链接。','Enter an HTTP or HTTPS link.'));return}
      if(editing){if(updatePlan(selected(),values))go('review-detail',{back:true});return}
      const offsets=preview();
      if(!offsets)return;
      const plan={...values,id:crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),start:fields.start.value,offsets,history:[],ended:false};
      if(save({...store,plans:[plan,...store.plans]}))go('review');
    };
  }
  function undoCompletion(id,history){
    const plan=store.plans.find(p=>p.id===id);
    if(plan && plan.history===history && history.at(-1)===today() &&
      updatePlan(plan,{history:history.slice(0,-1)}))refresh();
  }
  function bind(page) {
    const root=document.querySelector('.review-page');
    if(!root)return;
    stopTitles=watchTitles(root);
    const formElement=root.querySelector('form');
    if(formElement)bindForm(formElement,page==='review-edit');
    const weeks=root.querySelector('#review-weeks');
    if(weeks)weeks.onchange=()=>{save({...store,weeks:Number(weeks.value)});refresh()};
    if(page==='review-manage'){
      const searchBox=root.querySelector('#review-search'),typeBox=root.querySelector('#review-type'),statusBox=root.querySelector('#review-status');
      const filter=()=>{
        search=searchBox.value;typeFilter=typeBox.value;statusFilter=statusBox.value;
        root.querySelector('#review-results').innerHTML=managementRows();
        unbind();
        stopTitles=watchTitles(root);
      };
      searchBox.oninput=filter;typeBox.onchange=filter;statusBox.onchange=filter;
    }
    root.onclick=async event=>{
      const control=event.target.closest('[data-review-action]');
      if(!control)return;
      const {reviewAction:action,value}=control.dataset;
      if(action==='date'){calendarDay=value;refresh();return}
      if(action==='detail'){selectedId=value;detailBack=page;go('review-detail');return}
      const plan=store.plans.find(p=>p.id===(value||selectedId));
      if(!plan)return;
      const day=today();
      if(action==='finish'){
        const next=schedule(plan)[plan.history.length];
        const history=[...plan.history,day];
        if(next && next.due<=day && updatePlan(plan,{history})){
          refresh();
          if(page==='today'){
            document.querySelector('.review-complete')?.scrollIntoView?.({block:'center'});
            showToast(tx('已完成本次复习','Review completed'),()=>undoCompletion(plan.id,history));
          }
        }
      }else if(action==='undo'){
        undoCompletion(plan.id,plan.history);
      }else if(action==='end' && await confirmAction(tx('提前结束这个计划？已完成的复习历史将保留。','End this plan early? Completed reviews will be kept.'))){
        if(updatePlan(plan,{ended:true}))refresh();
      }else if(action==='delete' && await confirmAction(tx('删除这篇内容和全部复习历史？','Delete this material and its review history?'))){
        if(save({...store,plans:store.plans.filter(p=>p.id!==plan.id)})){
          const destination=detailBack==='today'?'today':'review-manage';
          go(destination,{back:detailBack===destination});
        }
      }
    };
  }
  return {view,home,bind,unbind,navigation,setOrigin:page=>{origin=page},dateChanged:()=>lastToday!==today()};
}
