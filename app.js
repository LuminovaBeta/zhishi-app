import { createReview } from './review.js';
import { releaseNotes } from './changelog-data.js';

const defaultCategories = [
  {id:'math',name:'数学',en:'Mathematics',color:'#d8ed62'},
  {id:'english',name:'英语',en:'English',color:'#9ccde8'},
  {id:'major',name:'专业课',en:'Major',color:'#efad7f'},
  {id:'training',name:'政治',en:'Politics',color:'#c7afd9'}
];
const legacyCategoryIcons={math:'∑',english:'Aa',major:'◇',training:'政'};
const categoryPresetColors=[
  ['蓝色','Blue','#4F7CFF'],['青色','Teal','#2BB8A9'],['绿色','Green','#43A047'],['黄色','Yellow','#F2B84B'],['橙色','Orange','#F28C45'],
  ['红色','Red','#E85D5D'],['粉色','Pink','#E46FA3'],['紫色','Purple','#8B6FD6'],['靛蓝','Indigo','#5C6BC0'],['灰色','Gray','#8A8F98']
];
const appInfo={version:'1.2.1'};
const openSourceNotices=[
  {
    "name": "Capacitor Core / Android",
    "version": "8.5.0",
    "text": "MIT License\n\nCopyright (c) 2017-present Drifty Co.\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE."
  },
  {
    "name": "Capacitor Filesystem",
    "version": "8.1.2",
    "text": "MIT License\n\nCopyright (c) 2025 Ionic\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE."
  },
  {
    "name": "Capacitor Share",
    "version": "8.0.1",
    "text": "Copyright 2020-present Ionic\nhttps://ionic.io\n\nMIT License\n\nPermission is hereby granted, free of charge, to any person obtaining\na copy of this software and associated documentation files (the\n\"Software\"), to deal in the Software without restriction, including\nwithout limitation the rights to use, copy, modify, merge, publish,\ndistribute, sublicense, and/or sell copies of the Software, and to\npermit persons to whom the Software is furnished to do so, subject to\nthe following conditions:\n\nThe above copyright notice and this permission notice shall be\nincluded in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND\nNONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE\nLIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION\nOF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION\nWITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE."
  }
];
const $app = document.querySelector('#app');
const state = JSON.parse(localStorage.getItem('zhishi-state') || 'null') || seed();
let localProfile = JSON.parse(localStorage.getItem('zhishi-profile') || 'null') || {name:'',avatar:''};
if(!state.seedDataRemoved){
  const seedIds=new Set([1,2,3,4,5]);
  state.sessions=(state.sessions||[]).filter(session=>!seedIds.has(session.id));
  state.seedDataRemoved=true;
  localStorage.setItem('zhishi-state',JSON.stringify(state));
}
if(!Array.isArray(state.categories))state.categories=defaultCategories.map(category=>({...category}));
state.categories.forEach(category=>{category.archived=category.archived===true});
state.sessions=(state.sessions||[]).map(session=>({...session,subject:state.categories.some(category=>category.id===session.subject)?session.subject:null}));
if(state.active&&!state.categories.some(category=>category.id===state.active.subject))state.active.subject=null;
state.deletedSessions=liveDeletedSessions(state.deletedSessions);
localStorage.setItem('zhishi-state',JSON.stringify(state));
let page = 'today';
let weeklyChartMode = 'categories';
let startMode = 'focus';
let selectedReleaseVersion = null;
let timerTick;
const review = createReview({
  tx, escapeHtml, refresh:render, confirmAction, appAlert, showToast,
  go:navigate
});
function updateReviewDay(){
  if((page==='review'||page==='today') && review.dateChanged())render();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateReviewDay()});
let installPrompt = null;
let appDialogQueue = Promise.resolve();
let toastTimer;
let clearSessionActions = ()=>{};
let unbindSessionInteractions = ()=>{};
window.addEventListener('beforeinstallprompt', event=>{event.preventDefault();installPrompt=event});

if(state.active){
  state.active.status=state.active.status==='paused'?'paused':'running';
  state.active.accumulatedMs=Math.max(0,Number(state.active.accumulatedMs)||0);
  state.active.segmentStartedAt=state.active.status==='running'?(Number(state.active.segmentStartedAt)||Number(state.active.startedAt)||Date.now()):null;
  state.active.pausedAt=state.active.status==='paused'?(Number(state.active.pausedAt)||Date.now()):null;
}

function seed() {
  return {
    goal: 300, language: 'zh', theme: 'green', seedDataRemoved: true,
    active: null, categories: defaultCategories.map(category=>({...category})),
    sessions: []
  };
}
function save() { localStorage.setItem('zhishi-state', JSON.stringify(state)); }
// Persist first: failed writes must not remove a record from the in-memory state.
function commitRecordState(patch){
  try{localStorage.setItem('zhishi-state',JSON.stringify({...state,...patch}));Object.assign(state,patch);return true}
  catch(error){console.error('Record save failed',error);appAlert(tx('保存失败，数据未更改。请检查设备存储空间后重试。','Could not save. No data was changed. Check device storage and try again.'));return false}
}
function liveDeletedSessions(entries,now=Date.now()){
  return (Array.isArray(entries)?entries:[]).filter(entry=>entry&&typeof entry.id==='string'&&entry.record&&typeof entry.record.title==='string'&&Number.isFinite(entry.deletedAt)&&Number.isFinite(entry.expiresAt)&&entry.expiresAt>now);
}
function normalizedTrashRecord(record,categories=state.categories){
  return {...record,subject:categories.some(category=>category.id===record.subject)?record.subject:null};
}
function trashAfterImport(sessions,categories,replace){
  if(replace)return [];
  const keys=new Set(sessions.map(sessionKey));
  return liveDeletedSessions(state.deletedSessions).filter(entry=>!keys.has(sessionKey(normalizedTrashRecord(entry.record,categories))));
}
function moveSessionToTrash(session){
  const now=Date.now(),entry={id:`${now}-${Math.random().toString(36).slice(2)}`,record:{...session},deletedAt:now,expiresAt:now+7*86400000};
  return commitRecordState({sessions:state.sessions.filter(item=>item.id!==session.id),deletedSessions:[entry,...liveDeletedSessions(state.deletedSessions)]});
}
function restoreDeletedSession(id){
  const entries=liveDeletedSessions(state.deletedSessions),entry=entries.find(item=>item.id===id);
  if(!entry){render();appAlert(tx('该记录已过期或不再位于最近删除中。','This record has expired or is no longer in Recently deleted.'));return}
  const record=normalizedTrashRecord(entry.record),duplicate=state.sessions.some(item=>sessionKey(item)===sessionKey(record));
  if(state.sessions.some(item=>item.id===record.id))record.id=Math.max(Date.now(),...state.sessions.map(item=>Number(item.id)||0))+1;
  const sessions=duplicate?state.sessions:[record,...state.sessions].sort((a,b)=>`${b.date} ${b.start}`.localeCompare(`${a.date} ${a.start}`));
  if(commitRecordState({sessions,deletedSessions:entries.filter(item=>item.id!==id)})){
    render();if(duplicate)showToast(tx('记录已存在，未重复恢复。','This record already exists; no duplicate was added.'));
  }
}
async function permanentlyDeleteSession(id){
  const entry=liveDeletedSessions(state.deletedSessions).find(item=>item.id===id);
  if(!entry){render();return}
  if(!await confirmAction(tx(`永久删除“${entry.record.title}”？此操作无法撤销。`,`Permanently delete “${entry.record.title}”? This cannot be undone.`)))return;
  if(commitRecordState({deletedSessions:liveDeletedSessions(state.deletedSessions).filter(item=>item.id!==id)}))render();
}
function exportableState(){
  const {goal,language,theme,seedDataRemoved,active,categories,sessions}=state;
  return {goal,language,theme,seedDataRemoved,active,categories,sessions};
}
function isEn(){return state.language==='en'}
function tx(zh,en){return isEn()?en:zh}
function categoryById(id){return state.categories.find(category=>category.id===id)}
function availableCategories(){return state.categories.filter(category=>!category.archived)}
function setCategoryArchived(id,archived){
  const category=categoryById(id);if(!category)return;
  category.archived=archived;save();
}
function categoryName(category){return category?(isEn()&&category.en?.trim()?category.en:category.name):tx('未分类','Uncategorized')}
function subjectName(id){return categoryName(categoryById(id))}
function categoryColor(id){return categoryById(id)?.color||'#d9ddd8'}
function categoryIcon(id){const category=categoryById(id);return legacyCategoryIcons[id]||category?.name.trim().slice(0,1).toUpperCase()||'—'}
function applyTheme(){
  document.documentElement.dataset.theme=state.theme||'green';
  const themeColor=document.querySelector('meta[name="theme-color"]');
  if(themeColor)themeColor.content=state.theme==='classic-dark'?'#101412':'#f7f8f3';
}
function profileName(){return localProfile.name||tx('学习者','Learner')}
function avatarMarkup(className=''){return localProfile.avatar?`<img class="${className}" src="${localProfile.avatar}" alt="${tx('本地头像','Local avatar')}">`:`<span class="${className}">${escapeHtml((localProfile.name||'竹').trim().slice(0,1).toUpperCase())}</span>`}
function localDay(date = new Date()) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(date); }
function minsText(m) { return isEn()?(m>=60?`${Math.floor(m/60)}h ${m%60}m`:`${m} min`):(m >= 60 ? `${Math.floor(m / 60)} 小时 ${m % 60} 分` : `${m} 分钟`); }
function todaySessions() { return state.sessions.filter(s => s.date === localDay()); }
function todayMinutes() { return todaySessions().reduce((sum, s) => sum + s.minutes, 0); }
function escapeHtml(s='') { return s.replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
function showAppDialog(message,{title=tx('提示','Notice'),actions=[{label:tx('知道了','OK'),value:true}],focusIndex=0,cancelValue=null}={}){
  const show=()=>new Promise(resolve=>{
    const trigger=document.activeElement,overlay=document.createElement('div');
    overlay.className='confirm-overlay app-dialog-overlay';
    overlay.innerHTML=`<section class="confirm-box app-dialog" role="alertdialog" aria-modal="true" aria-labelledby="app-dialog-title" aria-describedby="app-dialog-message"><h2 id="app-dialog-title">${escapeHtml(title)}</h2><p id="app-dialog-message">${escapeHtml(String(message))}</p><div class="app-dialog-actions ${actions.length>2?'app-dialog-choices':''}">${actions.map((action,index)=>`<button type="button" data-dialog-choice="${index}" class="${action.danger?'app-dialog-danger':action.value===cancelValue?'app-dialog-cancel':'app-dialog-accept'}">${escapeHtml(action.label)}</button>`).join('')}</div></section>`;
    const backgrounds=[$app,...document.querySelectorAll('.confirm-overlay')].map(element=>({element,inert:element.inert}));
    const buttons=[...overlay.querySelectorAll('[data-dialog-choice]')];
    let closed=false;
    const close=value=>{
      if(closed)return;closed=true;
      document.removeEventListener('keydown',onKey,true);overlay.remove();
      backgrounds.forEach(({element,inert})=>{element.inert=inert});
      if(trigger?.isConnected)trigger.focus({preventScroll:true});
      resolve(value);
    };
    const onKey=event=>{
      if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();close(cancelValue)}
      else if(event.key==='Tab'){
        event.preventDefault();event.stopImmediatePropagation();
        const index=buttons.indexOf(document.activeElement);
        buttons[(index+(event.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
      }
    };
    buttons.forEach((button,index)=>button.onclick=()=>close(actions[index].value));
    overlay.addEventListener('click',event=>{if(event.target===overlay)close(cancelValue)});
    backgrounds.forEach(({element})=>{element.inert=true});
    document.addEventListener('keydown',onKey,true);document.body.appendChild(overlay);buttons[focusIndex].focus();
  });
  const result=appDialogQueue.then(show);
  appDialogQueue=result.then(()=>{},()=>{});
  return result;
}
function appAlert(message){return showAppDialog(message)}
function confirmAction(message,label=tx('确认','Confirm')){
  return showAppDialog(message,{title:tx('请确认','Please confirm'),cancelValue:false,actions:[{label:tx('取消','Cancel'),value:false},{label,value:true,danger:true}]});
}
function chooseImportMode(count){
  return showAppDialog(tx(`格式检查通过，共 ${count} 条记录。请选择导入方式。合并将自动去重。`,`Validation passed: ${count} sessions. Choose an import mode. Merging removes duplicates.`),{title:tx('导入备份','Import backup'),focusIndex:2,actions:[{label:tx('合并导入','Merge'),value:'1'},{label:tx('覆盖导入','Replace'),value:'2',danger:true},{label:tx('取消','Cancel'),value:null}]});
}
function showToast(message,undo){
  clearTimeout(toastTimer);document.querySelector('.app-toast')?.remove();
  const toast=document.createElement('div');toast.className='app-toast';toast.setAttribute('role','status');toast.textContent=message;
  if(undo){
    const button=document.createElement('button');
    button.type='button';button.textContent=tx('撤销','Undo');
    button.onclick=()=>{clearTimeout(toastTimer);toast.remove();undo()};
    toast.appendChild(button);
  }
  document.body.appendChild(toast);toastTimer=setTimeout(()=>toast.remove(),undo?3000:4500);
}
function activeElapsedMs(now=Date.now()){
  if(!state.active)return 0;
  const current=state.active.status==='running'?Math.max(0,now-state.active.segmentStartedAt):0;
  return Math.max(0,state.active.accumulatedMs+current);
}
function activeElapsedMinutes(){return Math.max(1,Math.round(activeElapsedMs()/60000))}
async function exportData(button){
  const data=JSON.stringify(exportableState(),null,2),native=window.Capacitor?.isNativePlatform?.();
  button.disabled=true;button.setAttribute('aria-busy','true');
  try{
    if(native){
      const {Filesystem,Share}=window.Capacitor.Plugins||{};
      if(!Filesystem||!Share)throw new Error('Native export plugins are unavailable');
      const file=await Filesystem.writeFile({path:'zhishi-study-records.json',directory:'CACHE',encoding:'utf8',data});
      try{
        await Share.share({title:tx('导出学习记录','Export study records'),text:tx('知时学习记录备份','ZHI SHI study records backup'),files:[file.uri],dialogTitle:tx('保存或分享备份','Save or share backup')});
      }catch(error){
        // Android file managers may save the file but return a canceled share result.
        // This also covers a real dismissal: neither confirms nor disproves saving.
        if(error?.message!=='Share canceled')throw error;
      }
      return;
    }
    const url=URL.createObjectURL(new Blob([data],{type:'application/json;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;link.download=isEn()?'zhishi-study-records.json':'知时学习记录.json';
    document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(error){
    console.error('Export failed',error);
    appAlert(tx('导出失败，请稍后重试。','Export failed. Please try again.'));
  }finally{
    button.disabled=false;button.removeAttribute('aria-busy');
  }
}

const scrollPositions = new Map();
function navigate(destination,{back=false}={}) {
  if(page==='today' && destination!==page)document.querySelector('.app-toast button')?.parentElement.remove();
  if(destination==='review' && (page==='today'||page==='profile'))review.setOrigin(page);
  if(destination==='add' && page!=='add') startMode='focus';
  if(!back) scrollPositions.set(page,document.querySelector('main')?.scrollTop || 0);
  page=destination;
  render(back ? scrollPositions.get(page) || 0 : 0);
}

function pageNavigation() {
  if(page.startsWith('review')) return review.navigation(page);
  return {
    categories:{title:tx('分类管理','Category management'),back:'profile',action:{label:tx('新增分类','Add category'),icon:'plus'}},
    'archived-categories':{title:tx('已归档分类','Archived categories'),back:'categories'},
    'recently-deleted':{title:tx('最近删除','Recently deleted'),back:'profile'},
    about:{title:tx('关于知时','About ZHI SHI'),back:'profile'},
    changelog:{title:tx('更新记录','Release notes'),back:'about'},
    'changelog-detail':{title:tx('版本详情','Release details'),back:'changelog'},
    licenses:{title:tx('开源许可','Open-source licenses'),back:'about'}
  }[page];
}

function topBar(nav) {
  if(!nav) return `<header class="topbar"><div class="wordmark"><span>${tx('知时','ZHI SHI')}</span><small>LEARNING LOG</small></div><button class="avatar" data-edit-profile aria-label="${tx('编辑本地资料','Edit local profile')}">${avatarMarkup()}</button></header>`;
  const {title,back,action}=nav;
  const icon=path=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const right=action?.page
    ? `<button type="button" class="nav-action" data-page="${action.page}">${action.label}</button>`
    : action?.icon==='plus' ? `<button type="button" class="nav-action category-add" aria-label="${action.label}">${icon('M5 12h14M12 5v14')}</button>` : '';
  return `<header class="topbar subpage-bar${action?.page?' has-text-action':''}">
    <button type="button" class="nav-back" data-back="${back}" aria-label="${tx('返回','Back')}">${icon('M15 5l-7 7 7 7')}</button>
    <h1>${title}</h1>${right}
  </header>`;
}

function shell(content) {
  const nav=pageNavigation();
  return `<div class="phone-shell">
    ${topBar(nav)}
    <main>${content}</main>
    <nav class="bottom-nav">
      ${[['today','⌂',tx('今日','Today')],['history','◫',tx('记录','Records')],['add','＋',tx('开始','Start')],['insights','⌁',tx('趋势','Trends')],['profile','○',tx('更多','More')]].map(([id,icon,label]) =>
        `<button class="${page===id||(id==='profile'&&nav)?'active':''} ${id==='add'?'add-button':''}" data-page="${id}"><i>${icon}</i><span>${label}</span></button>`).join('')}
    </nav>
  </div>`;
}

function todayView() {
  const now = new Date();
  const date = new Intl.DateTimeFormat(isEn()?'en-US':'zh-CN', { month:'long', day:'numeric', weekday:'long' }).format(now);
  const total = todayMinutes(), percent = Math.min(100, Math.round(total/state.goal*100));
  const recent = todaySessions();
  return `<p class="eyebrow today-date">${date}</p>
  ${state.active ? activeCard() : `<button class="start-card" data-page="add"><span><b>${tx('开始一次专注学习','Start a focus session')}</b><small>${tx('选择科目，记录这段时间','Choose a subject and track your time')}</small></span><i>→</i></button>`}
  <section class="progress-card">
    <div class="ring" style="--p:${percent*3.6}deg"><div><b>${percent}</b><small>%</small></div></div>
    <div class="progress-copy"><p class="eyebrow">${tx('今日进度','TODAY')}</p><h2>${minsText(total)}</h2><p>${tx('目标','Goal')} ${minsText(state.goal)} · ${percent>=100?tx('今日目标已达成','Goal achieved'):tx('还差 ','Remaining ')+minsText(Math.max(0,state.goal-total))}</p></div>
  </section>
  ${review.home()}
  <section class="section-head"><div><p class="eyebrow">TODAY</p><h2>${tx('今日记录','Today’s records')}</h2></div><button data-page="history">${tx('查看全部','View all')}</button></section>
  <div class="session-list">${recent.length ? recent.map(sessionCard).join('') : empty(tx('今天还没有完成记录','No records yet today'),tx('开始一次专注，让今天留下痕迹。','Start a session and make today count.'))}</div>`;
}
function activeCard() {
  const paused=state.active.status==='paused';
  return `<section class="active-card ${paused?'is-paused':''}"><div><p class="eyebrow">${paused?tx('已暂停','PAUSED'):tx('正在学习','STUDYING')} · ${escapeHtml(subjectName(state.active.subject))}</p><h2 id="timer">${paused?tx('休息一下，再继续','Take a breath'):tx('专注进行中','Focus in progress')}</h2><small>${paused?tx('暂停时间不会计入学习时长','Paused time is not counted'):tx('计时已隐藏，结束后才会显示时长','Duration stays hidden until you finish')}</small></div><div class="active-actions"><button id="toggle-pause" class="pause-button">${paused?tx('继续','Resume'):tx('暂停','Pause')}</button><button id="finish">${tx('完成','Finish')}</button></div></section>`;
}
function addView() {
  if (state.active) return `<section class="page-title"><p class="eyebrow">FOCUS MODE</p><h1>${tx('保持专注','Stay focused')}</h1><p>${tx('时间正在安静地积累。','Your focused time is quietly adding up.')}</p></section>${activeCard()}<button class="danger-link" id="discard">${tx('放弃本次记录','Discard session')}</button>`;
  const modes=`<div class="start-mode-selector" role="group" aria-label="${tx('选择模式','Choose a mode')}">${[['focus',tx('普通专注','Focus')],['timed-practice',tx('限时练习','Timed Practice')]].map(([mode,label])=>`<button type="button" data-start-mode="${mode}" aria-pressed="${startMode===mode}">${label}</button>`).join('')}</div>`;
  if(startMode==='timed-practice')return `${modes}<section class="page-title"><p class="eyebrow">TIMED PRACTICE</p><h1>${tx('限时练习','Timed Practice')}</h1><p>${tx('为练习设定时限，集中完成一项任务。','Set a time limit and focus on one practice task.')}</p></section><aside class="soft-note"><i aria-hidden="true">◷</i><p><b>${tx('即将开放','Coming soon')}</b><br>${tx('练习配置即将加入，目前暂不可开始。','Practice settings are coming soon. This mode is not available to start yet.')}</p></aside>`;
  return `${modes}<section class="page-title"><p class="eyebrow">NEW SESSION</p><h1>${tx('现在学什么？','What will you study?')}</h1><p>${tx('选择一个方向，计时会立即开始。','Choose a subject to start timing.')}</p></section>
  <div class="subject-grid">${availableCategories().map(category=>`<button class="subject-card" data-subject="${category.id}" style="--tone:${category.color}"><i>${escapeHtml(categoryIcon(category.id))}</i><b>${escapeHtml(subjectName(category.id))}</b><small>${tx('开始专注','Start focus')} →</small></button>`).join('')}<button class="subject-card" data-subject="" style="--tone:#d9ddd8"><i>—</i><b>${tx('未分类','Uncategorized')}</b><small>${tx('开始专注','Start focus')} →</small></button></div>
  <aside class="soft-note"><i>◎</i><p><b>${tx('专注计时','Focus timer')}</b><br>${tx('进行中不会展示时长，帮你把注意力留在学习本身。','The timer stays hidden so your attention remains on learning.')}</p></aside>`;
}
function historyView() {
  const groups = Object.groupBy ? Object.groupBy(state.sessions, s=>s.date) : state.sessions.reduce((a,s)=>((a[s.date]??=[]).push(s),a),{});
  return `<section class="page-title compact"><p class="eyebrow">ARCHIVE</p><h1>${tx('学习记录','Study records')}</h1><p>${tx('共','Total')} ${state.sessions.length} ${tx('次专注','sessions')} · ${minsText(state.sessions.reduce((a,s)=>a+s.minutes,0))}</p></section>
  <label class="search"><span>⌕</span><input id="search" placeholder="${tx('搜索标题或笔记','Search titles or notes')}" /></label>
  <p class="session-actions-hint" role="status" hidden>${tx('双击其他区域退出','Double-tap outside this record to exit')}</p>
  <div id="history-results">${Object.entries(groups).sort(([a],[b])=>b.localeCompare(a)).map(([date,items])=>`<section class="date-group"><header><b>${date===localDay()?tx('今天','Today'):date}</b><span>${minsText(items.reduce((a,s)=>a+s.minutes,0))}</span></header>${items.map(sessionCard).join('')}</section>`).join('')}</div>`;
}
function sessionCard(s) { return `<article class="session" data-id="${s.id}" tabindex="0" aria-label="${tx('查看记录','View record')}：${escapeHtml(s.title)}"><i style="--tone:${categoryColor(s.subject)}">${escapeHtml(categoryIcon(s.subject))}</i><div><b>${escapeHtml(s.title)}</b><small>${s.start} · ${escapeHtml(subjectName(s.subject))}</small></div><span class="session-actions"><strong>${minsText(s.minutes)}</strong><button class="view-session" data-view-id="${s.id}">${tx('查看','View')}</button><button class="edit-session" data-edit-id="${s.id}">${tx('编辑','Edit')}</button><button class="delete-session" data-delete-id="${s.id}" aria-label="${tx('删除记录','Delete record')}">×</button></span></article>`; }
function weeklyChartData(now=new Date()){
  const days=Array.from({length:7},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()-(6-i));return {key:localDay(d),label:(isEn()?['S','M','T','W','T','F','S']:'日一二三四五六')[d.getDay()],m:0,byCategory:new Map()}});
  const dates=new Map(days.map(day=>[day.key,day]));
  const categories=[...state.categories.map(category=>({id:category.id,name:subjectName(category.id),color:category.color})),{id:null,name:tx('未分类','Uncategorized'),color:'#d9ddd8'}];
  const categoryIds=new Set(state.categories.map(category=>category.id));
  state.sessions.forEach(session=>{
    const day=dates.get(session.date);if(!day)return;
    const id=categoryIds.has(session.subject)?session.subject:null;
    day.m+=session.minutes;day.byCategory.set(id,(day.byCategory.get(id)||0)+session.minutes);
  });
  return {days,categories:categories.filter(category=>days.some(day=>day.byCategory.has(category.id))),max:Math.max(60,...days.map(day=>day.m))};
}
function weeklyChartView({days,categories,max}){
  const stacked=weeklyChartMode==='categories';
  const legend=stacked?categories.map(category=>`<span class="weekly-legend-item" title="${escapeHtml(category.name)}"><i style="--category-color:${category.color}" aria-hidden="true"></i><span>${escapeHtml(category.name)}</span></span>`).join(''):`<span class="weekly-legend-item"><i class="weekly-total-key" aria-hidden="true"></i><span>${tx('总时长','Total time')}</span></span>`;
  return `<section class="chart-card weekly-chart"><div class="section-head"><div><p class="eyebrow">LAST 7 DAYS</p><h2>${tx('一周节奏','Weekly rhythm')}</h2></div></div><div class="weekly-toolbar"><div class="weekly-mode" role="group" aria-label="${tx('图表显示方式','Chart display mode')}">${[['total',tx('总计','Total')],['categories',tx('分类','Categories')]].map(([mode,label])=>`<button type="button" data-weekly-mode="${mode}" aria-pressed="${weeklyChartMode===mode}">${label}</button>`).join('')}</div><div class="weekly-legend" tabindex="0" role="group" aria-label="${tx('分类图例，可横向滚动','Chart legend, scroll horizontally')}">${legend||`<span class="weekly-legend-empty">${tx('暂无记录','No records')}</span>`}</div></div><div class="bars weekly-bars">${days.map(day=>{
    const parts=categories.filter(category=>day.byCategory.has(category.id));
    const description=`${day.key} · ${minsText(day.m)}${stacked?parts.map(category=>` · ${category.name}: ${minsText(day.byCategory.get(category.id))}`).join(''):''}`;
    const height=day.m/max*140;
    let bar='<i class="weekly-empty" aria-hidden="true"></i>';
    if(stacked && day.m){
      const segments=parts.map(category=>{
        const minutes=day.byCategory.get(category.id);
        const duration=tx(`${minutes} 分钟`,`${minutes} min`);
        return `<button type="button" class="weekly-segment" style="height:${minutes/day.m*100}%;--category-color:${category.color}" data-duration="${duration}" aria-pressed="false" aria-label="${escapeHtml(category.name)} · ${duration}"></button>`;
      }).join('');
      bar=`<i class="weekly-stack" style="height:${height}px">${segments}</i>`;
    }else if(day.m){
      bar=`<i style="height:${height}px" aria-hidden="true"></i>`;
    }
    return `<div role="${stacked?'group':'img'}" aria-label="${escapeHtml(description)}"><span class="weekly-value" aria-hidden="true">${day.m?Math.round(day.m/60*10)/10:''}</span>${bar}<small aria-hidden="true">${day.label}</small></div>`;
  }).join('')}</div></section>`;
}
function insightsView() {
  const weekly=weeklyChartData(),last7=weekly.days;
  const totals=[...state.categories.map(category=>({id:category.id,name:subjectName(category.id),color:category.color})),{id:null,name:tx('未分类','Uncategorized'),color:'#d9ddd8'}].map(category=>({...category,m:state.sessions.filter(s=>s.subject===category.id).reduce((a,s)=>a+s.minutes,0)}));
  return `<section class="page-title compact"><p class="eyebrow">INSIGHTS</p><h1>${tx('学习趋势','Study trends')}</h1><p>${tx('理解时间如何被使用。','See how your time is being used.')}</p></section>
  <section class="stat-row"><div><small>${tx('本周学习','This week')}</small><b>${minsText(last7.reduce((a,x)=>a+x.m,0))}</b></div><div><small>${tx('连续学习','Study streak')}</small><b>${streak()} ${tx('天','days')}</b></div></section>
  ${weeklyChartView(weekly)}
  <section class="chart-card"><p class="eyebrow">SUBJECTS</p><h2>${tx('分类分布','Category breakdown')}</h2><div class="subject-totals">${totals.map(x=>`<div><span><i style="background:${x.color}"></i>${escapeHtml(x.name)}</span><b>${minsText(x.m)}</b></div>`).join('')}</div></section>
  ${heatmapView()}`;
}
function heatmapView(){
  const end=new Date(); end.setDate(end.getDate()+(6-end.getDay()));
  const start=new Date(end); start.setDate(start.getDate()-90);
  const days=[];
  for(let i=0;i<91;i++){
    const d=new Date(start); d.setDate(start.getDate()+i);
    const key=localDay(d), list=state.sessions.filter(s=>s.date===key);
    days.push({key,m:list.reduce((a,s)=>a+s.minutes,0),list,day:d.getDate(),month:d.getMonth()+1});
  }
  const months=[];
  days.forEach((d,i)=>{if(d.day<=7&&!months.some(x=>x.month===d.month))months.push({month:d.month,col:Math.floor(i/7)+1})});
  const peakMinutes = Math.max(...days.map(day => day.m));
  const cells = days.map(day => {
    const isPeak = peakMinutes > 0 && day.m === peakMinutes;
    const peakLabel = isPeak ? tx(' · 最长学习日', ' · Longest study day') : '';
    const label = day.key + ' · ' + minsText(day.m) + peakLabel;
    return `<button class="heat-cell level-${heatLevel(day.m)}${isPeak ? ' peak-day' : ''}" data-day="${day.key}" aria-label="${label}"${isPeak ? ` title="${label}"` : ''}></button>`;
  }).join('');
  return `<section class="heatmap-card"><div class="heatmap-head"><div><p class="eyebrow">ACTIVITY / 13 WEEKS</p><h2>${tx('学习活跃度','Study activity')}</h2><p>${tx(`近 13 周共学习 ${days.filter(d=>d.m>0).length} 天，点击日期查看记录。`,`${days.filter(d=>d.m>0).length} active days in the last 13 weeks. Select a day for details.`)}</p></div><div class="heatmap-legend"><span>${tx('少','Less')}</span>${[0,1,2,3,4].map(n=>`<i class="level-${n}"></i>`).join('')}<span>≥ 5h</span></div></div><div class="month-row">${months.map(x=>`<span style="grid-column:${x.col}">${isEn()?['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][x.month]:x.month+'月'}</span>`).join('')}</div><div class="heatmap-wrap"><div class="weekday-labels"><span>${tx('日','S')}</span><span></span><span>${tx('二','T')}</span><span></span><span>${tx('四','T')}</span><span></span><span>${tx('六','S')}</span></div><div class="heatmap" role="grid" aria-label="${tx('近十三周每日学习时长','Daily study time in the last 13 weeks')}">${cells}</div></div><div id="day-detail" class="day-detail"><span>${tx('选择一个日期','Select a day')}</span><small>${tx('查看当天的学习时长与记录','View study time and sessions')}</small></div></section>`;
}
function heatLevel(m){return m===0?0:m<60?1:m<180?2:m<300?3:4}
function profileView(){return `<section class="profile-hero"><div class="big-avatar">${avatarMarkup()}</div><h1>${escapeHtml(profileName())}</h1><p>${tx('在自己的节奏里，持续生长。','Keep growing at your own pace.')}</p></section>
  <section class="settings review-entry"><button type="button" data-page="review"><span><b>${tx('复习','Review')}</b><small>${tx('学习内容与间隔复习计划','Materials and spaced review plans')}</small></span><i>›</i></button></section>
  <section class="settings"><button id="language"><span><b>${tx('切换为英文版','Switch to Chinese')}</b><small>${tx('一键将全部界面修改为英文','Change the entire interface to Chinese')}</small></span><i>文</i></button><button data-page="categories"><span><b>${tx('分类管理','Category management')}</b><small>${tx(`新增、编辑或删除分类 · 当前 ${state.categories.length} 个`,`Add, edit, or delete · ${state.categories.length} total`)}</small></span><i>›</i></button><label><span><b>${tx('主题配色','Theme color')}</b><small>${tx('选择你喜欢的界面颜色','Choose your interface color')}</small></span><select id="theme"><option value="green" ${state.theme==='green'||!state.theme?'selected':''}>${tx('默认绿','Default Green')}</option><option value="bili-pink" ${state.theme==='bili-pink'?'selected':''}>${tx('哔站粉','Bilibili Pink')}</option><option value="youtube-red" ${state.theme==='youtube-red'?'selected':''}>${tx('油管红','YouTube Red')}</option><option value="bili-blue" ${state.theme==='bili-blue'?'selected':''}>${tx('哔站蓝','Bilibili Blue')}</option><option value="warm-orange" ${state.theme==='warm-orange'?'selected':''}>${tx('暖橙','Warm Orange')}</option><option value="classic-dark" ${state.theme==='classic-dark'?'selected':''}>${tx('经典深色','Classic Dark')}</option><option value="apple-white" ${state.theme==='apple-white'?'selected':''}>${tx('苹果白','Apple White')}</option></select></label><label><span><b>${tx('每日目标','Daily goal')}</b><small>${tx('当前','Current')} ${minsText(state.goal)}</small></span><select id="goal">${[120,180,240,300,360].map(n=>`<option value="${n}" ${state.goal===n?'selected':''}>${isEn()?n/60+' hours':n/60+' 小时'}</option>`).join('')}</select></label><button id="export"><span><b>${tx('导出数据','Export data')}</b><small>${tx('保存为 JSON 文件','Save as a JSON file')}</small></span><i>↓</i></button><button id="import"><span><b>${tx('导入备份','Import backup')}</b><small>${tx('检查格式后恢复 JSON 数据','Validate and restore JSON data')}</small></span><i>↑</i></button><input id="import-file" type="file" accept="application/json,.json" hidden><button id="install"><span><b>${tx('安装到手机','Install on phone')}</b><small>${tx('添加到主屏幕，像 App 一样使用','Add to your home screen')}</small></span><i>＋</i></button>${recentlyDeletedEntry()}<button type="button" data-page="about"><span><b>${tx('关于知时','About ZHI SHI')}</b><small>${tx('版本信息、更新记录与开源许可','Version, release notes, and licenses')}</small></span><i>›</i></button></section><p class="version">${tx('知时','ZHI SHI')} ${appInfo.version} · ${tx('数据仅保存在本机','Data is stored only on this device')}</p>`}
function recentlyDeletedView(){
  const entries=liveDeletedSessions(state.deletedSessions).sort((a,b)=>b.deletedAt-a.deletedAt);
  return `<p class="trash-notice">${tx('删除后保留 7 天，到期后自动清理。仅保存在本机，不包含在导出备份中。','Records are kept for 7 days, then cleared on your next visit. Stored only on this device and excluded from exported backups.')}</p><div class="trash-list">${entries.length?entries.map(entry=>{const record=entry.record,days=Math.max(1,Math.ceil((entry.expiresAt-Date.now())/86400000));return `<article class="chart-card trash-card"><h2>${escapeHtml(record.title)}</h2><p>${escapeHtml(record.date)} · ${escapeHtml(record.start)} · ${minsText(record.minutes)}</p><p>${escapeHtml(subjectName(record.subject))} · ${tx(`剩余 ${days} 天`,`${days} day(s) remaining`)}</p><div class="trash-actions"><button type="button" data-restore-deleted="${escapeHtml(entry.id)}">${tx('恢复','Restore')}</button><button type="button" class="trash-permanent" data-permanent-delete="${escapeHtml(entry.id)}">${tx('永久删除','Delete permanently')}</button></div></article>`}).join(''):empty(tx('没有最近删除的记录','No recently deleted records'),tx('删除的记录将在这里保留 7 天。','Deleted records will remain here for 7 days.'))}</div>`;
}
function recentlyDeletedEntry(){
  return `<button type="button" data-page="recently-deleted"><span><b>${tx('最近删除','Recently deleted')}</b><small>${tx('7 天内可恢复 · 不包含在导出备份中','Restore within 7 days · Not included in backups')}</small></span><i>›</i></button>`;
}
function aboutView(){
  return `<section class="about-hero"><img class="about-icon" src="icon-192.png" width="76" height="76" alt="${tx('知时 App 图标','ZHI SHI app icon')}"><h2>${tx('知时','ZHI SHI')}</h2><p class="about-version">${tx('当前版本','Current version')} ${appInfo.version}</p><p>${tx('轻量、离线优先的学习记录工具，让每一次专注留下痕迹。','A lightweight, offline-first learning log that makes every focus session count.')}</p></section><section class="settings about-links"><button type="button" data-page="changelog"><span><b>${tx('更新记录','Release notes')}</b><small>${tx('查看各版本的主要更新','See what changed in each release')}</small></span><i>›</i></button><button type="button" data-page="licenses"><span><b>${tx('开源许可','Open-source licenses')}</b><small>${tx('查看项目许可说明与组件许可','Project license information and component licenses')}</small></span><i>›</i></button></section>`;
}
function sortedReleases(){
  return [...releaseNotes].sort((a,b)=>b.version.localeCompare(a.version,'en',{numeric:true}));
}
function releaseBadge(release){
  return release.version===sortedReleases()[0]?.version?`<span class="release-latest">${tx('最新版本','Latest version')}</span>`:'';
}
function releaseDate(release){
  return `<time datetime="${escapeHtml(release.date)}">${tx('发布日期','Released')} · ${escapeHtml(release.date)}</time>`;
}
function changelogView(){
  return `<div class="release-list">${sortedReleases().map(release=>`<button type="button" class="chart-card release-card release-preview" data-release-version="${escapeHtml(release.version)}"><span class="release-preview-heading"><strong>v${escapeHtml(release.version)}</strong>${releaseBadge(release)}</span>${releaseDate(release)}<span class="release-summary">${escapeHtml(tx(...release.summary))}</span><span class="release-counts">${release.sections.filter(section=>section.items.length).map(section=>`<span>${escapeHtml(tx(...section.title))} <b>${section.items.length}</b></span>`).join('')}</span><span class="release-more">${tx('查看详情','View details')} <span aria-hidden="true">→</span></span></button>`).join('')}</div>`;
}
function changelogDetailView(){
  const release=releaseNotes.find(item=>item.version===selectedReleaseVersion);
  if(!release)return changelogView();
  return `<article class="chart-card release-card release-detail"><header><h2>v${escapeHtml(release.version)}</h2>${releaseBadge(release)}</header>${releaseDate(release)}<p class="release-summary">${escapeHtml(tx(...release.summary))}</p>${release.sections.filter(section=>section.items.length).map(section=>`<section class="release-section"><h3>${escapeHtml(tx(...section.title))} <span class="release-section-count">${section.items.length}</span></h3><ul>${section.items.map(([zh,en])=>`<li>${escapeHtml(tx(zh,en))}</li>`).join('')}</ul></section>`).join('')}</article>`;
}
function licensesView(){
  return `<section class="chart-card project-license"><h2>${tx('项目许可','Project license')}</h2><p>${tx('项目元数据标注为 ISC，但仓库尚未提供完整许可文件。完整授权信息以正式许可文件为准。','The project metadata lists ISC, but a complete project license file has not been provided. The complete licensing terms should be confirmed in the official license file.')}</p></section><section class="license-list"><h2>${tx('所用开源组件','Open-source components')}</h2>${openSourceNotices.map(notice=>`<details class="chart-card license-card"><summary><span>${escapeHtml(notice.name)}<small>${escapeHtml(notice.version)}</small></span><b>MIT</b></summary><pre>${escapeHtml(notice.text)}</pre></details>`).join('')}</section>`;
}
function validateBackup(data){
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error(tx('备份内容必须是 JSON 对象。','The backup must be a JSON object.'));
  if(!Array.isArray(data.sessions))throw new Error(tx('缺少有效的 sessions 学习记录列表。','A valid sessions list is required.'));
  if(!Number.isInteger(data.goal)||data.goal<25||data.goal>1440)throw new Error(tx('每日目标 goal 必须是 25–1440 之间的整数。','The daily goal must be an integer between 25 and 1440.'));
  if(data.language!==undefined&&!['zh','en'].includes(data.language))throw new Error(tx('language 只能是 zh 或 en。','Language must be zh or en.'));
  if(data.theme!==undefined&&!['green','bili-pink','youtube-red','bili-blue','warm-orange','apple-white','classic-dark'].includes(data.theme))throw new Error(tx('备份中的主题配色无效。','The backup contains an invalid theme.'));
  const categoryRows=data.categories===undefined?defaultCategories:data.categories;
  if(!Array.isArray(categoryRows))throw new Error(tx('categories 必须是有效的分类列表。','Categories must be a valid list.'));
  const categoryIds=new Set();
  const categories=categoryRows.map((category,index)=>{
    if(!category||typeof category!=='object'||Array.isArray(category))throw new Error(tx(`第 ${index+1} 个分类无效。`,`Category ${index+1} is invalid.`));
    const id=String(category.id||''),name=String(category.name||'').trim(),color=String(category.color||'');
    if(!/^[a-z0-9_-]{1,64}$/i.test(id)||categoryIds.has(id)||!name||name.length>24||!/^#[0-9a-f]{6}$/i.test(color))throw new Error(tx(`第 ${index+1} 个分类的名称或颜色无效。`,`Category ${index+1} has an invalid name or color.`));
    if(category.archived!==undefined&&typeof category.archived!=='boolean')throw new Error(tx(`第 ${index+1} 个分类的归档状态无效。`,`Category ${index+1} has an invalid archive status.`));
    if(category.en!==undefined&&(typeof category.en!=='string'||category.en.trim().length>48))throw new Error(tx(`第 ${index+1} 个分类的英文名称无效。`,`Category ${index+1} has an invalid English name.`));
    categoryIds.add(id);return {id,name,en:category.en?.trim()||'',color,archived:category.archived===true};
  });
  const datePattern=/^\d{4}-\d{2}-\d{2}$/, timePattern=/^\d{2}:\d{2}$/;
  const sessions=data.sessions.map((s,index)=>{
    const row=index+1;
    if(!s||typeof s!=='object'||Array.isArray(s))throw new Error(tx(`第 ${row} 条记录不是有效对象。`,`Session ${row} is not a valid object.`));
    if(typeof s.title!=='string'||!s.title.trim())throw new Error(tx(`第 ${row} 条记录缺少标题。`,`Session ${row} has no title.`));
    if(s.note!==undefined&&typeof s.note!=='string')throw new Error(tx(`第 ${row} 条记录的笔记格式无效。`,`Session ${row} has an invalid note.`));
    if(!Number.isInteger(s.minutes)||s.minutes<1||s.minutes>720)throw new Error(tx(`第 ${row} 条记录的时长必须为 1–720 分钟。`,`Session ${row} duration must be 1–720 minutes.`));
    if(typeof s.date!=='string'||!datePattern.test(s.date)||Number.isNaN(Date.parse(`${s.date}T00:00:00`)))throw new Error(tx(`第 ${row} 条记录的日期无效。`,`Session ${row} has an invalid date.`));
    if(typeof s.start!=='string'||!timePattern.test(s.start))throw new Error(tx(`第 ${row} 条记录的开始时间无效。`,`Session ${row} has an invalid start time.`));
    return {id:Number.isFinite(Number(s.id))?Number(s.id):Date.now()+index,subject:categoryIds.has(s.subject)?s.subject:null,title:s.title.trim(),note:s.note||'',minutes:s.minutes,date:s.date,start:s.start,...(Number.isFinite(Number(s.createdAt))?{createdAt:Number(s.createdAt)}:{}),...(Number.isFinite(Number(s.updatedAt))?{updatedAt:Number(s.updatedAt)}:{})};
  });
  return {goal:data.goal,language:data.language||'zh',theme:data.theme||'green',seedDataRemoved:true,active:null,categories,sessions};
}
function sessionKey(s){return [s.date,s.start,s.subject,s.minutes,s.title.trim(),(s.note||'').trim()].join('\u001f')}
function mergeSessions(current,incoming){
  const unique=new Map();
  [...current,...incoming].forEach(s=>unique.set(sessionKey(s),s));
  return [...unique.values()].sort((a,b)=>`${b.date} ${b.start}`.localeCompare(`${a.date} ${a.start}`));
}
function mergeCategories(current,incoming){
  const merged=new Map(current.map(category=>[category.id,category]));
  incoming.forEach(category=>{if(!merged.has(category.id))merged.set(category.id,category)});
  return [...merged.values()];
}
function compressAvatar(file){
  return new Promise((resolve,reject)=>{
    if(!file.type.startsWith('image/'))return reject(new Error(tx('请选择图片文件。','Please select an image file.')));
    if(file.size>8*1024*1024)return reject(new Error(tx('头像图片不能超过 8 MB。','The avatar image cannot exceed 8 MB.')));
    const image=new Image(),url=URL.createObjectURL(file);
    image.onload=()=>{const size=256,canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;const ctx=canvas.getContext('2d');const side=Math.min(image.width,image.height),sx=(image.width-side)/2,sy=(image.height-side)/2;ctx.drawImage(image,sx,sy,side,side,0,0,size,size);URL.revokeObjectURL(url);resolve(canvas.toDataURL('image/jpeg',.82))};
    image.onerror=()=>{URL.revokeObjectURL(url);reject(new Error(tx('无法读取这张图片。','Unable to read this image.')))};image.src=url;
  });
}
function openProfileEditor(){
  const overlay=document.createElement('div');overlay.className='confirm-overlay profile-editor';
  overlay.innerHTML=`<section class="confirm-box" role="dialog" aria-modal="true" aria-labelledby="profile-title"><p class="eyebrow">LOCAL PROFILE</p><h2 id="profile-title">${tx('编辑用户名和头像','Edit name and avatar')}</h2><div class="profile-preview">${avatarMarkup()}</div><label><span>${tx('用户名','Display name')}</span><input id="profile-name" maxlength="24" value="${escapeHtml(localProfile.name)}" placeholder="${tx('学习者','Learner')}"></label><label class="avatar-file"><span>${tx('选择头像','Choose avatar')}</span><input id="profile-avatar" type="file" accept="image/*"></label><button class="remove-avatar" type="button">${tx('移除头像','Remove avatar')}</button><small>${tx('资料仅保存在本机，不会包含在备份中。','Profile stays on this device and is excluded from backups.')}</small><div class="profile-buttons"><button class="profile-cancel">${tx('取消','Cancel')}</button><button class="profile-save">${tx('保存','Save')}</button></div></section>`;
  let pendingAvatar=localProfile.avatar;
  const close=()=>overlay.remove();
  overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
  overlay.querySelector('.profile-cancel').onclick=close;
  overlay.querySelector('.remove-avatar').onclick=()=>{pendingAvatar='';overlay.querySelector('.profile-preview').innerHTML='<span>竹</span>'};
  overlay.querySelector('#profile-avatar').onchange=async event=>{try{const file=event.target.files?.[0];if(!file)return;pendingAvatar=await compressAvatar(file);overlay.querySelector('.profile-preview').innerHTML=`<img src="${pendingAvatar}" alt="">`}catch(error){appAlert(error.message)}};
  overlay.querySelector('.profile-save').onclick=()=>{const name=overlay.querySelector('#profile-name').value.trim();localProfile={name,avatar:pendingAvatar};localStorage.setItem('zhishi-profile',JSON.stringify(localProfile));close();render()};
  document.body.appendChild(overlay);overlay.querySelector('#profile-name').focus();
}
function categoryManagerView(archived=false){
  const categories=state.categories.filter(category=>!!category.archived===archived);
  const archivedCount=state.categories.filter(category=>category.archived).length;
  const rows=categories.map(category=>`<div class="category-row ${archived?'archived-category-row':'active-category-row'}"><i style="--category-color:${category.color}"></i><b>${escapeHtml(subjectName(category.id))}</b>${archived?`<button type="button" data-category-restore="${category.id}">${tx('恢复','Restore')}</button>`:`<button type="button" data-category-edit="${category.id}">${tx('编辑','Edit')}</button><button type="button" data-category-archive="${category.id}">${tx('归档','Archive')}</button><button class="category-delete" type="button" data-category-delete="${category.id}" aria-label="${tx('删除分类','Delete category')}">×</button>`}</div>`).join('');
  return `<section class="category-manager"><p>${archived?tx('历史记录和统计保留原分类，恢复后可用于新的专注。','Past records and statistics keep their categories. Restore a category to use it for new sessions.'):tx('归档后不再用于新专注，历史记录和统计保留原分类。删除则将记录改为“未分类”。','Archive to hide a category from new sessions while keeping its history. Delete to make its records uncategorized.')}</p><div class="category-list">${rows||`<p>${archived?tx('暂无已归档分类','No archived categories'):tx('还没有可用分类','No available categories')}</p>`}</div>
    ${archived?'':`<button class="category-archived" type="button" data-page="archived-categories">${tx('已归档分类','Archived categories')} · ${archivedCount} ›</button>`}
  </section>`;
}
function bindCategoryManager(){
  document.querySelector('.category-add')?.addEventListener('click',()=>openCategoryEditor());
  document.querySelectorAll('[data-category-archive]').forEach(button=>button.onclick=()=>{
    const category=categoryById(button.dataset.categoryArchive);if(!category)return;
    confirmCategoryArchive(category,true,()=>{setCategoryArchived(category.id,true);render()},$app,button);
  });
  document.querySelectorAll('[data-category-restore]').forEach(button=>button.onclick=()=>{
    const category=categoryById(button.dataset.categoryRestore);if(!category)return;
    confirmCategoryArchive(category,false,()=>{setCategoryArchived(category.id,false);render()},$app,button);
  });
  document.querySelectorAll('[data-category-edit]').forEach(button=>button.onclick=()=>{const category=categoryById(button.dataset.categoryEdit);if(category)openCategoryEditor(category)});
  document.querySelectorAll('[data-category-delete]').forEach(button=>button.onclick=async()=>{
    const category=categoryById(button.dataset.categoryDelete);if(!category)return;
    if(!await confirmAction(tx(`确定删除分类“${category.name}”吗？历史记录将保留并改为“未分类”。`,`Delete “${subjectName(category.id)}”? Past records will be kept as uncategorized.`)))return;
    state.categories=state.categories.filter(item=>item.id!==category.id);state.sessions.forEach(session=>{if(session.subject===category.id)session.subject=null});if(state.active?.subject===category.id)state.active.subject=null;save();render();
  });
}
function confirmCategoryArchive(category,archived,onConfirm,parent,trigger){
  if(document.querySelector('.category-confirm-overlay'))return;
  const overlay=document.createElement('div');overlay.className='confirm-overlay category-confirm-overlay';
  const title=archived?tx(`归档“${subjectName(category.id)}”？`,`Archive “${subjectName(category.id)}”?`):tx(`恢复“${subjectName(category.id)}”？`,`Restore “${subjectName(category.id)}”?`);
  overlay.innerHTML=`<section class="confirm-box category-confirm" role="alertdialog" aria-modal="true" aria-labelledby="category-confirm-title" aria-describedby="category-confirm-description"><p class="eyebrow">${tx('分类管理','CATEGORY MANAGEMENT')}</p><h2 id="category-confirm-title">${escapeHtml(title)}</h2><p id="category-confirm-description">${archived?tx('该分类将从新专注选择中隐藏。历史记录和统计仍会保留，之后可以恢复。','This category will be hidden from new sessions. Past records and statistics will be kept. You can restore it later.'):tx('恢复后，该分类会重新出现在新专注选择中。','This category will be available for new focus sessions again.')}</p><div class="category-confirm-actions"><button class="category-confirm-cancel" type="button">${tx('取消','Cancel')}</button><button class="category-confirm-accept" type="button">${archived?tx('确认归档','Confirm archive'):tx('确认恢复','Confirm restore')}</button></div></section>`;
  const cancel=overlay.querySelector('.category-confirm-cancel'),accept=overlay.querySelector('.category-confirm-accept');
  let closed=false;
  const close=()=>{if(closed)return;closed=true;document.removeEventListener('keydown',onKey,true);overlay.remove();parent.inert=false;trigger.focus({preventScroll:true})};
  const onKey=event=>{
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close()}
    else if(event.key==='Tab'){event.preventDefault();(document.activeElement===cancel?accept:cancel).focus()}
  };
  cancel.onclick=close;accept.onclick=()=>{if(closed)return;close();onConfirm()};
  overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
  parent.inert=true;document.addEventListener('keydown',onKey,true);document.body.appendChild(overlay);cancel.focus();
}
function openCategoryEditor(category=null){
  const overlay=document.createElement('div');overlay.className='confirm-overlay category-editor-overlay';
  const selectedColor=(category?.color||'#4F7CFF').toUpperCase();
  const presets=categoryPresetColors.map(([zh,en,color])=>`<button class="color-preset ${selectedColor===color?'selected':''}" type="button" data-color="${color}" title="${tx(zh,en)} ${color}" aria-label="${tx(zh,en)} ${color}" style="--preset-color:${color}"></button>`).join('');
  overlay.innerHTML=`<section class="confirm-box category-editor" role="dialog" aria-modal="true" aria-labelledby="category-editor-title"><p class="eyebrow">${category?tx('编辑分类','EDIT CATEGORY'):tx('新增分类','NEW CATEGORY')}</p><h2 id="category-editor-title">${category?tx('修改分类','Update category'):tx('创建分类','Create category')}</h2><form><label><span>${tx('名称','Name')}</span><input name="name" maxlength="24" required value="${escapeHtml(category?.name||'')}" placeholder="${tx('例如：物理','For example: Physics')}"></label><label><span>${tx('英文名称（可选）','English name (optional)')}</span><input name="en" maxlength="48" value="${escapeHtml(category?.en||'')}" placeholder="${tx('例如：Physics；留空使用原名称','For example: Physics; blank uses the original name')}"></label><fieldset><legend>${tx('预设颜色','Preset colors')}</legend><div class="color-presets">${presets}</div></fieldset><label><span>${tx('自定义颜色','Custom color')}</span><input name="color" type="color" value="${selectedColor}"></label><p class="form-error" aria-live="polite"></p><div class="category-form-buttons"><button class="category-cancel" type="button">${tx('取消','Cancel')}</button><button class="category-save" type="submit">${tx('保存','Save')}</button></div></form></section>`;
  const trigger=document.activeElement;
  const close=()=>{overlay.remove();$app.inert=false;trigger?.focus({preventScroll:true})};
  overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
  overlay.querySelector('.category-cancel').onclick=close;
  const colorInput=overlay.querySelector('[name="color"]'),syncPreset=()=>{overlay.querySelectorAll('.color-preset').forEach(button=>button.classList.toggle('selected',button.dataset.color.toLowerCase()===colorInput.value.toLowerCase()))};
  overlay.querySelectorAll('.color-preset').forEach(button=>button.onclick=()=>{colorInput.value=button.dataset.color;syncPreset()});colorInput.oninput=syncPreset;
  overlay.querySelector('form').onsubmit=event=>{event.preventDefault();const form=new FormData(event.currentTarget),name=String(form.get('name')||'').trim(),en=String(form.get('en')||'').trim(),color=String(form.get('color')||''),error=overlay.querySelector('.form-error');if(!name){error.textContent=tx('请输入分类名称。','Enter a category name.');return}if(en.length>48){error.textContent=tx('英文名称最多 48 个字符。','English names must be at most 48 characters.');return}if(state.categories.some(item=>item.id!==category?.id&&item.name.toLowerCase()===name.toLowerCase())){error.textContent=tx('分类名称不能重复。','Category names must be unique.');return}if(category){category.name=name;category.en=en;category.color=color}else{state.categories.push({id:`category-${Date.now().toString(36)}`,name,en,color})}save();close();render()};
  $app.inert=true;document.body.appendChild(overlay);overlay.querySelector('[name="name"]').focus();
}
function empty(a,b){return `<div class="empty"><i>○</i><b>${a}</b><p>${b}</p></div>`}
function streak(){const days=new Set(state.sessions.map(s=>s.date));let n=0,d=new Date();while(days.has(localDay(d))){n++;d.setDate(d.getDate()-1)}return n}

function render(scrollTop=document.querySelector('main')?.scrollTop || 0){
  review.unbind();
  unbindSessionInteractions();
  clearInterval(timerTick);
  const retained=liveDeletedSessions(state.deletedSessions);
  if(retained.length!==state.deletedSessions.length)commitRecordState({deletedSessions:retained});
  const views={today:todayView,add:addView,history:historyView,insights:insightsView,profile:profileView,
    categories:categoryManagerView,'archived-categories':()=>categoryManagerView(true),
    about:aboutView,changelog:changelogView,'changelog-detail':changelogDetailView,licenses:licensesView,'recently-deleted':recentlyDeletedView};
  $app.innerHTML=shell(page.startsWith('review') ? review.view(page) : (views[page]||todayView)()); bind();
  const main=document.querySelector('main');
  if(main)main.scrollTop=scrollTop;
  if(page==='review'||page==='today')timerTick=setInterval(updateReviewDay,30000);
}
function bind(){
  if(page.startsWith('review')||page==='today')review.bind(page);
  if(page==='categories'||page==='archived-categories')bindCategoryManager();
  const chart=document.querySelector('.weekly-chart');
  if(chart){
    chart.onclick=event=>{
      const segment=event.target.closest('.weekly-segment');
      const previous=chart.querySelector('.weekly-segment[aria-pressed="true"]');
      if(previous){
        previous.setAttribute('aria-pressed','false');
        previous.closest('[role="group"]').querySelector('.weekly-value').removeAttribute('data-duration');
      }
      if(segment && segment!==previous){
        segment.setAttribute('aria-pressed','true');
        segment.closest('[role="group"]').querySelector('.weekly-value').dataset.duration=segment.dataset.duration;
      }
    };
  }
  document.querySelectorAll('[data-weekly-mode]').forEach(button=>button.onclick=()=>{
    if(!['total','categories'].includes(button.dataset.weeklyMode)||weeklyChartMode===button.dataset.weeklyMode)return;
    weeklyChartMode=button.dataset.weeklyMode;render();document.querySelector(`[data-weekly-mode="${weeklyChartMode}"]`)?.focus({preventScroll:true});
  });
  document.querySelectorAll('[data-restore-deleted]').forEach(el=>el.onclick=()=>restoreDeletedSession(el.dataset.restoreDeleted));
  document.querySelectorAll('[data-permanent-delete]').forEach(el=>el.onclick=()=>permanentlyDeleteSession(el.dataset.permanentDelete));
  document.querySelectorAll('[data-page]').forEach(el=>el.onclick=()=>navigate(el.dataset.page));
  document.querySelectorAll('[data-back]').forEach(el=>el.onclick=()=>navigate(el.dataset.back,{back:true}));
  document.querySelectorAll('[data-start-mode]').forEach(el=>el.onclick=()=>{
    if(state.active||!['focus','timed-practice'].includes(el.dataset.startMode)||startMode===el.dataset.startMode)return;
    startMode=el.dataset.startMode;render();document.querySelector(`[data-start-mode="${startMode}"]`)?.focus({preventScroll:true});
  });
  document.querySelectorAll('[data-release-version]').forEach(el=>el.onclick=()=>{selectedReleaseVersion=el.dataset.releaseVersion;navigate('changelog-detail')});
  document.querySelectorAll('[data-edit-profile]').forEach(el=>el.onclick=openProfileEditor);
  document.querySelectorAll('[data-subject]').forEach(el=>el.onclick=()=>{const now=Date.now(),subject=el.dataset.subject||null;if(subject&&!availableCategories().some(category=>category.id===subject))return;state.active={subject,startedAt:now,status:'running',segmentStartedAt:now,accumulatedMs:0,pausedAt:null};save();navigate('today')});
  document.querySelector('#toggle-pause')?.addEventListener('click',togglePause);
  document.querySelector('#finish')?.addEventListener('click',finishSession);
  document.querySelector('#discard')?.addEventListener('click',async()=>{if(await confirmAction(tx('确定放弃本次记录吗？','Discard this session?'))){state.active=null;save();navigate('today')}});
  bindSessionDeletion();
  document.querySelector('#search')?.addEventListener('input',e=>{clearSessionActions();const q=e.target.value.toLowerCase();document.querySelector('#history-results').innerHTML=state.sessions.filter(s=>(s.title+s.note).toLowerCase().includes(q)).map(sessionCard).join('')||empty(tx('没有找到记录','No records found'),tx('换个关键词试试。','Try another keyword.'))});
  document.querySelector('#goal')?.addEventListener('change',e=>{state.goal=Number(e.target.value);save()});
  document.querySelector('#theme')?.addEventListener('change',e=>{state.theme=e.target.value;applyTheme();save()});
  document.querySelector('#language')?.addEventListener('click',()=>{state.language=isEn()?'zh':'en';save();document.documentElement.lang=isEn()?'en':'zh-CN';render()});
  document.querySelector('#export')?.addEventListener('click',event=>exportData(event.currentTarget));
  document.querySelector('#import')?.addEventListener('click',()=>document.querySelector('#import-file').click());
  document.querySelector('#import-file')?.addEventListener('change',async event=>{
    const input=event.target,file=input.files?.[0]; if(!file)return;
    try{
      if(file.size>10*1024*1024)throw new Error(tx('备份文件不能超过 10 MB。','The backup file cannot exceed 10 MB.'));
      let raw;
      try{raw=JSON.parse(await file.text())}catch{throw new Error(tx('文件不是有效的 JSON 格式。','The file is not valid JSON.'))}
      const backup=validateBackup(raw);
      const choice=await chooseImportMode(backup.sessions.length);
      if(choice!=='1'&&choice!=='2')return;
      if(choice==='2'&&!await confirmAction(tx('覆盖后当前数据将被替换，并清空本机最近删除，确定继续吗？','Your current data will be replaced and Recently deleted will be cleared on this device. Continue?')))return;
      const sessions=choice==='1'?mergeSessions(state.sessions,backup.sessions):mergeSessions([],backup.sessions);
      const removed=choice==='1'?state.sessions.length+backup.sessions.length-sessions.length:backup.sessions.length-sessions.length;
      const categories=choice==='1'?mergeCategories(state.categories,backup.categories):backup.categories;
      sessions.forEach(session=>{if(!categories.some(category=>category.id===session.subject))session.subject=null});
      const deletedSessions=trashAfterImport(sessions,categories,choice==='2');
      if(!commitRecordState({goal:backup.goal,language:backup.language,theme:backup.theme,active:null,categories,sessions,deletedSessions}))return;
      document.documentElement.lang=isEn()?'en':'zh-CN'; applyTheme(); render();
      showToast(tx(`导入完成，共保留 ${sessions.length} 条记录，排除 ${removed} 条重复记录。`,`Import complete. ${sessions.length} sessions kept and ${removed} duplicates removed.`));
    }catch(error){appAlert(tx('无法导入：','Import failed: ')+error.message)}finally{input.value=''}
  });
  document.querySelector('#install')?.addEventListener('click',async()=>{
    if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;return}
    appAlert(tx('请确认正在使用 HTTPS 地址。Android Chrome：点右上角 ⋮ → 添加到主屏幕 → 安装。','Make sure this page uses HTTPS. In Android Chrome, tap ⋮ → Add to Home screen → Install.'));
  });
  document.querySelectorAll('[data-day]').forEach(el=>el.addEventListener('click',()=>{
    document.querySelectorAll('[data-day]').forEach(cell=>cell.classList.remove('selected'));
    el.classList.add('selected');
    const list=state.sessions.filter(s=>s.date===el.dataset.day), total=list.reduce((a,s)=>a+s.minutes,0);
    document.querySelector('#day-detail').innerHTML=`<span><b>${el.dataset.day}</b><strong>${minsText(total)}</strong></span>${list.length?`<div>${list.map(s=>`<small>${escapeHtml(subjectName(s.subject))} · ${escapeHtml(s.title)} · ${minsText(s.minutes)}</small>`).join('')}</div>`:`<small>${tx('这一天还没有学习记录','No study records on this day')}</small>`}`;
  }));
}
function bindSessionDeletion(){
  let press=null,ignoreNextClick=false,selected=null,lastOutsideTap=null;
  const history=document.querySelector('#history-results');
  const hint=document.querySelector('.session-actions-hint');
  const cancelPress=()=>{if(press?.timer)clearTimeout(press.timer);press=null};
  clearSessionActions=()=>{
    cancelPress();selected=null;lastOutsideTap=null;ignoreNextClick=false;
    document.querySelectorAll('.session.delete-enabled').forEach(item=>item.classList.remove('delete-enabled'));
    $app.classList.remove('history-actions-open');
    if(hint)hint.hidden=true;
  };
  const onScroll=()=>{if(press)ignoreNextClick=true;cancelPress();lastOutsideTap=null};
  document.addEventListener('scroll',onScroll,true);
  unbindSessionInteractions=()=>{clearSessionActions();document.removeEventListener('scroll',onScroll,true)};
  const reveal=session=>{
    clearSessionActions();
    selected=session;
    session.classList.add('delete-enabled');
    if(history?.contains(session)){
      $app.classList.add('history-actions-open');
      hint.hidden=false;
    }
    session.querySelector('.view-session')?.focus({preventScroll:true});
  };
  $app.onpointerdown=event=>{
    if(event.button!==0||event.isPrimary===false)return;
    cancelPress();ignoreNextClick=false;
    const session=event.target.closest('.session');
    press={x:event.clientX,y:event.clientY};
    if(!session||event.target.closest('button'))return;
    press.timer=setTimeout(()=>{reveal(session);ignoreNextClick=true},550);
  };
  $app.onpointermove=event=>{
    if(press&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>10){
      cancelPress();lastOutsideTap=null;ignoreNextClick=true;
    }
  };
  $app.onpointerup=cancelPress;
  $app.onpointercancel=()=>{cancelPress();lastOutsideTap=null;ignoreNextClick=true};
  $app.oncontextmenu=event=>{
    const session=event.target.closest('.session');
    if(!session)return;
    event.preventDefault();cancelPress();reveal(session);ignoreNextClick=true;
  };
  $app.onclick=async event=>{
    // Ignore the release click after a long press or a drag, including on action buttons.
    if(ignoreNextClick){ignoreNextClick=false;return}
    if(selected&&history?.contains(selected)&&!selected.contains(event.target)){
      // Navigation, search and other controls retain their normal single-click behavior.
      if(event.target.closest('button, input, select, textarea, a, label'))clearSessionActions();
      else{
        event.preventDefault();
        const tap={time:Date.now(),x:event.clientX,y:event.clientY};
        if(lastOutsideTap&&tap.time-lastOutsideTap.time<=350&&Math.hypot(tap.x-lastOutsideTap.x,tap.y-lastOutsideTap.y)<=32)clearSessionActions();
        else lastOutsideTap=tap;
        return;
      }
    }
    lastOutsideTap=null;
    const viewButton=event.target.closest('.view-session');
    if(viewButton){
      event.stopPropagation();
      const session=state.sessions.find(item=>item.id===Number(viewButton.dataset.viewId));
      clearSessionActions();
      if(session)openSessionDetail(session);
      return;
    }
    const editButton=event.target.closest('.edit-session');
    if(editButton){
      event.stopPropagation();
      const session=state.sessions.find(item=>item.id===Number(editButton.dataset.editId));
      clearSessionActions();
      if(session)openSessionEditor(session);
      return;
    }
    const button=event.target.closest('.delete-session');
    if(button){
      event.stopPropagation();
      const id=Number(button.dataset.deleteId),session=state.sessions.find(item=>item.id===id); if(!session)return;
      clearSessionActions();
      if(!await confirmAction(tx(`将“${session.title}”（${minsText(session.minutes)}）移至最近删除？7 天内可在“更多 → 最近删除”恢复。`,`Move “${session.title}” (${minsText(session.minutes)}) to Recently deleted? Restore it within 7 days from More → Recently deleted.`)))return;
      if(moveSessionToTrash(session)){render();showToast(tx('已移至最近删除，7 天内可在“更多 → 最近删除”恢复。','Moved to Recently deleted. Restore within 7 days from More → Recently deleted.'))}return;
    }
    const sessionEl=event.target.closest('.session');
    if(sessionEl){const session=state.sessions.find(item=>item.id===Number(sessionEl.dataset.id));clearSessionActions();if(session)openSessionDetail(session);return}
    clearSessionActions();
  };
  $app.onkeydown=event=>{
    if(event.key==='Escape'&&selected){event.preventDefault();const previous=selected;clearSessionActions();previous.focus({preventScroll:true});return}
    if(event.target.closest('button'))return;
    const sessionEl=event.target.closest('.session');
    if(sessionEl&&(event.key==='Enter'||event.key===' ')){event.preventDefault();const session=state.sessions.find(item=>item.id===Number(sessionEl.dataset.id));clearSessionActions();if(session)openSessionDetail(session)}
  };
}
function openSessionDetail(session){
  const overlay=document.createElement('div'); overlay.className='confirm-overlay session-detail-overlay';
  const note=session.note?.trim();
  overlay.innerHTML=`<section class="confirm-box session-detail" role="dialog" aria-modal="true" aria-labelledby="session-detail-title"><p class="eyebrow">${tx('学习详情','SESSION DETAIL')}</p><h2 id="session-detail-title">${escapeHtml(session.title)}</h2><dl><div><dt>${tx('分类','Category')}</dt><dd>${escapeHtml(subjectName(session.subject))}</dd></div><div><dt>${tx('日期','Date')}</dt><dd>${escapeHtml(session.date)}</dd></div><div><dt>${tx('开始时间','Start time')}</dt><dd>${escapeHtml(session.start)}</dd></div><div><dt>${tx('学习时长','Duration')}</dt><dd>${minsText(session.minutes)}</dd></div></dl><div class="session-detail-note"><b>${tx('学习笔记','Study note')}</b><p>${note?escapeHtml(note):tx('未填写笔记','No note added')}</p></div><button class="session-detail-close" type="button">${tx('关闭','Close')}</button></section>`;
  const close=()=>{document.removeEventListener('keydown',onKey);overlay.remove()};
  const onKey=event=>{if(event.key==='Escape')close()};
  overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
  overlay.querySelector('.session-detail-close').onclick=close;
  document.addEventListener('keydown',onKey);document.body.appendChild(overlay);overlay.querySelector('.session-detail-close').focus();
}
function sessionFormMarkup(session,mode){
  const options=`<option value="" ${session.subject?'' :'selected'}>${tx('未分类','Uncategorized')}</option>`+state.categories.filter(category=>!category.archived||category.id===session.subject).map(category=>`<option value="${category.id}" ${session.subject===category.id?'selected':''}>${escapeHtml(subjectName(category.id))}${category.archived?tx('（已归档）',' (archived)'):''}</option>`).join('');
  return `<section class="confirm-box record-form" role="dialog" aria-modal="true" aria-labelledby="record-form-title"><p class="eyebrow">${mode==='edit'?tx('编辑记录','EDIT RECORD'):tx('完成学习','FINISH SESSION')}</p><h2 id="record-form-title">${mode==='edit'?tx('修改这次学习','Update this session'):tx('记录这次收获','Record your progress')}</h2>${mode==='finish'?`<p>${tx('有效学习','Focused time')}：<b>${minsText(session.minutes)}</b></p>`:''}<form><label><span>${tx('分类（可选）','Category (optional)')}</span><select name="subject">${options}</select></label><label><span>${tx('学习标题','Title')}</span><input name="title" maxlength="80" required value="${escapeHtml(session.title||'')}" placeholder="${tx('这次学了什么？','What did you study?')}"></label><div class="form-row"><label><span>${tx('日期','Date')}</span><input name="date" type="date" required value="${escapeHtml(session.date)}"></label><label><span>${tx('开始时间','Start time')}</span><input name="start" type="time" required value="${escapeHtml(session.start)}"></label></div><label><span>${tx('学习时长（分钟）','Duration (minutes)')}</span><input name="minutes" type="number" min="1" max="720" required value="${session.minutes}"></label><label><span>${tx('学习笔记','Study note')}</span><textarea name="note" maxlength="2000" rows="4" placeholder="${tx('写下一点收获（可选）','Add a takeaway (optional)')}">${escapeHtml(session.note||'')}</textarea></label><p class="form-error" aria-live="polite"></p><div class="form-buttons"><button class="form-cancel" type="button">${mode==='finish'?tx('返回学习','Back to session'):tx('取消','Cancel')}</button><button class="form-save" type="submit">${mode==='finish'?tx('保存记录','Save record'):tx('保存修改','Save changes')}</button></div></form></section>`;
}
function openSessionEditor(session){openRecordForm({...session},'edit')}
function openRecordForm(draft,mode){
  const overlay=document.createElement('div');overlay.className='confirm-overlay record-form-overlay';overlay.innerHTML=sessionFormMarkup(draft,mode);
  const close=()=>{document.removeEventListener('keydown',onKey);overlay.remove()};
  const onKey=event=>{if(event.key==='Escape')close()};
  overlay.addEventListener('click',event=>{if(event.target===overlay)close()});overlay.querySelector('.form-cancel').onclick=close;
  overlay.querySelector('form').onsubmit=event=>{
    event.preventDefault();const form=new FormData(event.currentTarget);const title=String(form.get('title')||'').trim();const minutes=Number(form.get('minutes'));const error=overlay.querySelector('.form-error');
    if(!title){error.textContent=tx('请填写学习标题。','Please enter a title.');return}
    if(!Number.isInteger(minutes)||minutes<1||minutes>720){error.textContent=tx('学习时长必须是 1–720 分钟。','Duration must be 1–720 minutes.');return}
    const selectedSubject=String(form.get('subject')||'');
    const updated={...draft,subject:state.categories.some(category=>category.id===selectedSubject&&(!category.archived||category.id===draft.subject))?selectedSubject:null,title,note:String(form.get('note')||'').trim(),date:String(form.get('date')),start:String(form.get('start')),minutes,updatedAt:Date.now()};
    if(mode==='edit'){const index=state.sessions.findIndex(item=>item.id===draft.id);if(index<0)return;state.sessions[index]=updated}
    else{state.sessions.unshift({...updated,id:Date.now(),createdAt:Date.now()});state.active=null}
    save();close();if(mode==='edit')render();else navigate('today');
  };
  document.addEventListener('keydown',onKey);document.body.appendChild(overlay);overlay.querySelector('[name="title"]').focus();
}
function togglePause(){
  if(!state.active)return;const now=Date.now();
  if(state.active.status==='paused'){state.active.status='running';state.active.segmentStartedAt=now;state.active.pausedAt=null}
  else{state.active.accumulatedMs=activeElapsedMs(now);state.active.status='paused';state.active.segmentStartedAt=null;state.active.pausedAt=now}
  save();render();
}
function confirmShortSession(elapsed){
  return new Promise(resolve=>{
    const overlay=document.createElement('div'); overlay.className='confirm-overlay';
    overlay.innerHTML=`<section class="confirm-box" role="alertdialog" aria-modal="true" aria-labelledby="short-title"><p class="eyebrow">${tx('时长不足 25 分钟','UNDER 25 MINUTES')}</p><h2 id="short-title">${tx('确定要结束吗？','Finish this session?')}</h2><p>${tx(`目前只学习了 ${elapsed} 分钟，结束后不会保存这次记录。`,`You have studied for ${elapsed} minutes. This session will not be recorded if you finish now.`)}</p><div class="short-confirm-buttons"><button class="confirm-yes">Yes</button><button class="confirm-no">No</button></div></section>`;
    const close=result=>{document.removeEventListener('keydown',onKey);overlay.remove();resolve(result)};
    const onKey=event=>{if(event.key==='Escape'||event.key==='Backspace')close(false)};
    overlay.addEventListener('click',event=>{if(event.target===overlay)close(false)});
    overlay.querySelector('.confirm-no').onclick=()=>close(false);
    overlay.querySelector('.confirm-yes').onclick=()=>close(true);
    document.addEventListener('keydown',onKey); document.body.appendChild(overlay); overlay.querySelector('.confirm-no').focus();
  });
}
async function finishSession(){
  const elapsed=activeElapsedMinutes();
  if(elapsed < 25){
    if(!await confirmShortSession(elapsed))return;
    state.active=null;
    save();
    navigate('today');
    return;
  }
  const d=new Date(state.active.startedAt);
  openRecordForm({subject:state.active.subject,title:'',note:'',minutes:elapsed,date:localDay(d),start:d.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})},'finish');
}
applyTheme(); render();
document.documentElement.lang=isEn()?'en':'zh-CN';
if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
