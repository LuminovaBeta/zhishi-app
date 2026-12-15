// Run with: node --experimental-vm-modules tests/navigation.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
(async()=>{
  let main;
  const root={classList:{remove(){}},set innerHTML(html){this.html=html;main={scrollTop:0}}};
  const document={documentElement:{dataset:{}},querySelector:s=>s==='#app'?root:s==='main'?main:null,
    querySelectorAll:()=>[],addEventListener(){},removeEventListener(){}};
  const context=vm.createContext({document,window:{addEventListener(){}},navigator:{},
    localStorage:{getItem:()=>null,setItem(){}},clearInterval(){},setInterval(){}});
  const moduleFor=file=>new vm.SourceTextModule(read(file),{context});
  const app=new vm.SourceTextModule(read('app.js')+'\nglobalThis.test={navigate,render,state,selectVersion(){selectedReleaseVersion=releaseNotes[0].version}}',{context});
  await app.link(name=>moduleFor(name.slice(2)));
  await app.evaluate();
  const {navigate,render,state,selectVersion}=context.test;
  for(const language of ['zh','en']){
    state.language=language;
    for(const page of ['today','history','add','insights','profile']){
      navigate(page);
      assert.match(root.html,/class="wordmark"/);
      assert.doesNotMatch(root.html,/data-back=/);
      assert.equal(main.scrollTop,0);
      main.scrollTop=145;
    }
    function child(page,parent){
      navigate(page);
      assert.equal(main.scrollTop,0);
      assert.match(root.html,new RegExp('data-back="'+parent+'"'));
      assert.doesNotMatch(root.html,/wordmark|info-back|category-manager-overlay/);
      assert.equal((root.html.match(/<h1>/g)||[]).length,1);
      assert.match(root.html,/class="active " data-page="profile"/);
    }
    child('about','profile');
    child('licenses','about');
    navigate('about',{back:true});
    child('changelog','about');
    main.scrollTop=320;
    selectVersion();
    child('changelog-detail','changelog');
    navigate('changelog',{back:true});
    assert.equal(main.scrollTop,320);
    navigate('about',{back:true});
    navigate('profile',{back:true});
    assert.equal(main.scrollTop,145);
    child('categories','profile');
    assert.match(root.html,/nav-action category-add/);
    main.scrollTop=100;
    child('archived-categories','categories');
    assert.doesNotMatch(root.html,/nav-action category-add/);
    navigate('categories',{back:true});
    assert.equal(main.scrollTop,100);
    navigate('profile',{back:true});
    child('recently-deleted','profile');
    navigate('profile',{back:true});
    child('review','profile');
    assert.match(root.html,/class="nav-action" data-page="review-manage"/);
    main.scrollTop=240;
    render();
    assert.equal(main.scrollTop,240);
    child('review-manage','review');
    navigate('review',{back:true});
    assert.equal(main.scrollTop,240);
    child('review-add','review');
  }
  console.log('PASS: primary and secondary headers, category pages, active tab, nested returns and scroll restoration');
})().catch(error=>{console.error(error);process.exitCode=1});
