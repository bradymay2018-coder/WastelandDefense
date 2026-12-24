// Headless smoke test for script order, event hooks, HUD, and tactical rules.
// Uses in-memory DOM, storage and canvas doubles. Never contacts a live project.
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
process.chdir(path.join(__dirname,".."));
const noop=()=>{},elements=new Map(),html=fs.readFileSync("index.html","utf8");
const gradient=()=>({addColorStop:noop});
function get(k){if(!elements.has(k))elements.set(k,element(k));return elements.get(k);}
function element(id="test"){
    const handlers={};
    const e={id,tagName:id.toUpperCase(),dataset:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},
        style:{setProperty:noop,removeProperty:noop},width:960,height:540,children:[],textContent:"",innerHTML:"",value:"",
        querySelector:k=>k==="dialog[open]"?null:get(id+k),querySelectorAll:()=>[],closest:()=>null,contains:()=>false,matches:()=>false,
        hasAttribute:()=>false,getAttribute:()=>"",setAttribute:noop,removeAttribute:noop,cloneNode:()=>element(id),focus:noop,blur:noop,
        getBoundingClientRect:()=>({width:960,height:540,top:0,left:0}),toDataURL:()=>"data:image/png;base64,",
        insertBefore:noop,insertAdjacentHTML:noop,remove:noop,
        append(...a){e.children.push(...a);},appendChild(a){e.append(a);return a;},replaceChildren(...a){e.children=a;},
        addEventListener(k,fn){(handlers[k]??=[]).push(fn);},removeEventListener:noop,
        showModal(){e.open=true;},close(){e.open=false;for(const f of handlers.close||[])f();},
        click(){if(e.disabled)return;const ev={target:e,currentTarget:e,stopPropagation:noop,preventDefault:noop};
            e.onclick?.(ev);for(const fn of handlers.click||[])fn(ev);},
        getContext(){return e.ctx??=new Proxy({canvas:e,createLinearGradient:gradient,createRadialGradient:gradient,
            paints:new Set(),overlays:[],
            fillRect(x,y,w,h){
                if(e.width!==32)return;
                this.paints.add(this.fillStyle);
                if(this.globalCompositeOperation!=="destination-over")this.overlays.push([x,y,w,h]);
            },
            drawImage(source){
                if(e.width!==32||!source.ctx?.paints)return;
                for(const color of source.ctx.paints)this.paints.add(color);
                this.overlays.push(...source.ctx.overlays);
            },
            measureText:s=>({width:String(s).length*7}),getImageData:()=>({data:new Uint8ClampedArray(16384)})},
            {get:(o,k)=>o[k]??noop});}};
    e.parentElement=e.parentNode=e;return e;
}
class Image{
    set src(s){this._src=s;this.complete=true;const b=fs.existsSync(s)?fs.readFileSync(s):null;
        this.width=this.naturalWidth=b?.readUInt32BE(16)||32;this.height=this.naturalHeight=b?.readUInt32BE(20)||32;}
    get src(){return this._src;}
}
const storage={getItem:()=>null,setItem:noop,removeItem:noop};
const env={assert,console,innerWidth:1280,innerHeight:940,Image,getComputedStyle:()=>({display:"block"}),
    navigator:{},localStorage:storage,sessionStorage:storage,location:{hostname:"localhost",protocol:"file:",search:"",href:"file:///game.html",hash:""},
    addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),
    MutationObserver:class{observe(){}},ResizeObserver:class{observe(){}},document:{...element(),body:get("body"),
    documentElement:get("html"),head:get("head"),createDocumentFragment:()=>element(),getElementById:get,createElement:element,createTextNode:element},
    URLSearchParams,URL,requestAnimationFrame:noop,performance,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,
    alert:noop,confirm:()=>false,crypto:require("node:crypto").webcrypto,scrollTo:noop,structuredClone};
env.window=env;
env.document.createElementNS=(_,tag)=>element(tag);
const mapTabs=Array.from(html.matchAll(/data-leaderboard-map="(\d+)"/g),([,id])=>{
    const tab=element("button");
    tab.dataset.leaderboardMap=id;
    tab.setAttribute=(key,value)=>{tab[key]=value;};
    return tab;
});
assert.deepEqual(mapTabs.map(tab=>+tab.dataset.leaderboardMap),Array.from({length:12},(_,i)=>i+1));
env.document.querySelectorAll=selector=>selector==="[data-leaderboard-map]"?mapTabs:[];
vm.createContext(env);
function run(s,filename="field-test.js"){return vm.runInContext(s,env,{filename});}
for(const [,file,inline] of html.matchAll(/<script(?: src="([\w.-]+\.js)[^"]*")?>([\s\S]*?)<\/script>/g)){
    if(file==="supabase-config.js"){
        // Hold SDK loading pending in the inert document. No sockets or storage.
        env.WD_SUPABASE_CONFIG={url:"https://example.invalid",publishableKey:"test"};
        continue;
    }
    run(file?fs.readFileSync(file,"utf8"):inline,file);
}
run(`
const elTest=k=>document.getElementById(k);
let outfitted=0;
for(const type of Object.keys(survivorDetails)){
    const unit={type,outfit:1}, poses=survivorCombatPoseConfig[type];
    for(const img of [getSurvivorImage(type),poses?.aimImage,poses?.shootImage].filter(Boolean)){
        const frame=tidewatch.sprite(unit,img);
        assert.notEqual(frame,img,type);
        assert.ok(frame.ctx.paints.size>=3,type);
        assert.equal(tidewatch.sprite(unit,img),frame);
        assert.equal(tidewatch.sprite({type,outfit:0},img),img);
        outfitted++;
    }
}
console.log("Tidewatch poses checked:",outfitted);
let optics=0;
for(const type of Object.keys(survivorDetails)){
    const poses=survivorCombatPoseConfig[type];
    const locations=[];
    for(const image of [getSurvivorImage(type),poses?.aimImage,poses?.shootImage].filter(Boolean)){
        const lenses=[];
        const brush={save(){},restore(){},translate(){},fillRect(x,y,w,h){
            if(this.fillStyle==="#97e6ff")lenses.push([x,y,w,h]);
        }};
        for(const upgradeLevel of [0,3]){
            fieldArt.gear({type,upgradeLevel,attachment:"optic"},image,0,0,brush);
        }
        if(type==="noah"){assert.equal(lenses.length,0);continue;}
        assert.equal(lenses.length,2,type);
        assert.deepEqual(lenses[0],lenses[1]);
        if(type==="bas")assert.ok(lenses[0][1]>=40&&lenses[0][0]+lenses[0][2]<=16);
        locations.push(lenses[0]);optics++;
    }
    if(poses && type!=="selena")assert.notDeepEqual(locations[0],locations[1],type);
}
console.log("Optic mounts checked:",optics);
const season=elTest("snowTheme"),originalSeason=season.value,originalSeed=randomSeed;
for(const mode of ["off","on","off","on"]){
    season.value=mode;season.onchange();
    assert.equal(winter.active,mode==="on");
    assert.equal(randomSeed,originalSeed);
    compound.paint(0);compound.paint(48);
}
const yard=elTest("dusk").getContext("2d"),drawYard=yard.drawImage;
let walkerFrames=0;
yard.drawImage=(image,...coords)=>{
    if(coords.length===8){
        assert.equal(coords[2],coords[6]);assert.equal(coords[3],coords[7]);
        assert.ok(coords.every(Number.isInteger));
        walkerFrames++;
    }
};
for(let i=0;i<=100;i++)compound.paint(i*.23);
assert.ok(walkerFrames>100);
yard.drawImage=drawYard;
console.log("Christmas theme switching, isolated map seed and unscaled walk frames passed.");
compound.paint(0);compound.paint(48);
for(const station of ["cabinetButton","honorsButton","rangeButton"]){
    elTest(station).click();
    assert.ok(elTest("outpost").open);
    const body=elTest("outpostContent");
    if(station==="rangeButton"){
        const line=body.children.find(c=>c.className==="rangeLine");
        const previousRAF=requestAnimationFrame;
        let advance;
        window.requestAnimationFrame=fn=>{advance=fn;};
        line.children[0].click();
        assert.equal(line.children[0].textContent,"Restart test");
        advance(performance.now()+10500);
        assert.match(line.children[2].textContent,/^Complete/);
        const meters=body.children.find(c=>c.className==="wdStats");
        assert.ok(parseFloat(meters.children[3].children[1].textContent)>0);
        line.children[0].click();
        line.children[1].click();
        advance(performance.now()+10500);
        assert.equal(line.children[2].textContent,"Ready");
        assert.equal(line.children[0].textContent,"Run 10s test");
        window.requestAnimationFrame=previousRAF;
    }
    elTest("outpost").close();
}
for(const type of Object.keys(survivorDetails)){
    for(let level=0;level<4;level++){
        const test=practiceRange.sample(type,level,"wastelandcow");
        assert.ok(test.perHit>0&&test.stats.fireRate>0&&test.repeat>=1,type);
        const optic=practiceRange.sample(type,level,"wastelandcow","optic");
        const feed=practiceRange.sample(type,level,"wastelandcow","feed");
        if(type!=="noah"){
            assert.ok(optic.stats.range>test.stats.range&&feed.stats.range<test.stats.range);
            assert.ok(optic.stats.fireRate>test.stats.fireRate&&feed.stats.fireRate<test.stats.fireRate);
        }else assert.deepEqual(optic.stats,feed.stats);
    }
}
assert.deepEqual(Object.keys(ledger.stats),[]);
const earnedTest={"deploy.mason":1,"seen.spider":101,"wins.all":3,"streak.all":12};
assert.equal(decorations.list(earnedTest).filter(a=>a.earned).length,4);
Object.assign(ledger.stats,earnedTest);
elTest("honorsButton").click();
const awardGrid=()=>elTest("outpostContent").children[1];
assert.equal(awardGrid().children.length,12);
awardGrid().children[0].children.at(-1).click();
assert.equal(decorations.look().crest,1);
compound.paint(32);
awardGrid().children[0].children.at(-1).click();
assert.equal(decorations.look().crest,undefined);
elTest("outpost").close();
console.log("Safehouse stations, reward equips and all range loadouts passed.");
elTest("careerButton").click();
const crewBody=elTest("outpostContent");
const detail=()=>crewBody.children[0].children[1];
const posesRow=()=>detail().children[0].children[1].children.find(c=>c.className==="poseRow");
posesRow().children[1].click();
const crewID=crewBody.children[0].children[0].children[0].dataset.unit;
crewBody.scrollTop=90;
detail().children.find(c=>c.className==="choices modChoices").children[1].click();
assert.equal(crewBody.scrollTop,90);
assert.equal(practiceRange.equipped(crewID),"optic");
detail().children.at(-2).click();
const controls=crewBody.children[0].children;
assert.equal(controls[0].children[1].value,crewID);
assert.equal(controls[2].children[1].value,"optic");
controls[2].children[1].value="feed";controls[2].children[1].onchange();
assert.equal(practiceRange.equipped(crewID),"optic");
ledger.equip("mod."+crewID,0);
for(const button of [...elTest("outpostTabs").children])button.click();
elTest("outpost").close();
showLevelSelect("outskirts");showDeployment(1);startDefense();
elTest("storyDialogue").style.display="none";
assert.ok(gameRunning && tactics.enabled);
assert.equal(Object.keys(enemyProfiles).length,23);
function checkScenery(){
    // Observe the scenery layer independently from the map underneath it.
    let layer;
    const draw=ctx.drawImage;
    ctx.drawImage=c=>{layer=c.getContext("2d");};
    aftermath.reset();aftermath.draw();
    ctx.drawImage=draw;
    const ovals=[],ellipse=layer.ellipse;
    layer.ellipse=(...args)=>ovals.push(args);
    const render=()=>{ovals.length=0;aftermath.draw();};
    aftermath.reset();render();
    const shadows=ovals.filter(r=>r[2]===12 && r[3]===4);
    assert.ok(shadows.length>0,campaignSeries+" map "+currentLevel+" has no props");
    const [x,y]=shadows[0],shot={endX:x-2,groundY:y-4};
    const rubble=()=>ovals.some(r=>r[2]===14&&r[3]===7);
    aftermath.impact(shot);render();assert.ok(!rubble());
    aftermath.impact(shot);render();assert.ok(rubble());
    aftermath.reset();render();assert.deepEqual(ovals,shadows);
    aftermath.impact({...shot,blastRadius:40});render();assert.ok(rubble());
    layer.ellipse=ellipse;aftermath.reset();
}
for(const series of ["outskirts","underworld"]){
    campaignSeries=series;
    for(let level=1;level<=6;level++){
        currentLevel=level;roadPoints=getActiveCampaignRoads()[level];drawMap();renderGame();
        checkScenery();
    }
}
season.value=originalSeason;season.onchange();
for(const type in enemyProfiles) {
    spawnEnemy(type,"normal",{x:240,y:240});
    for(const dir of ["north","south","east","west"]){
        const e=enemies.at(-1);e.direction=dir;
        const pose=()=>battleMotion.enemyPose(e,enemyProfiles[type]).image;
        const before=pose();
        // These rectangles in the original sprite contain the face. Extra
        // movement behind the artwork is fine, foreground equipment is not.
        const chin=/cow/i.test(type)?20:/hollow/i.test(type)?26:
            /fogkeeper|heavymutant/i.test(type)?23:/spider|burrower/i.test(type)?18:
            /skitter|bat/i.test(type)?22:/snake/i.test(type)?32:15;
        for(const rank of [0,1,2])for(const broken of [false,true])for(let step=0;step<4;step++){
            const actor={...e,broken,isMiniBoss:rank===1,isWaveBoss:rank===2};
            const sprite=fieldArt.enemyFrame(actor,enemyProfiles[type].image,step);
            for(const [x,y,w] of sprite.ctx.overlays){
                assert.ok(y>=chin||x+w<=9||x>=23,type+" face covered at "+[x,y]+" facing "+dir+" rank "+rank);
            }
        }
        if(/cow|shieldbearer/i.test(type)){
            const paint=type.startsWith("underworld")?"#ff8b24":"#ecaf36";
            assert.ok(before.ctx.paints.has(paint),type+" missing warning paint");
            e.broken=true;
            assert.ok(!pose().ctx.paints.has(paint),type+" retained intact plating");
            e.broken=false;
            assert.equal(pose(),before);
        }
        if(/mutantman|hollow|summoner|shieldbearer/i.test(type)){
            const hot=type.startsWith("underworld"), paints=before.ctx.paints;
            assert.ok(!paints.has(hot?"#79312d":"#435066"),type+" gained a metal plate facing "+dir);
            assert.ok(!paints.has(hot?"#ffbd4b":"#9cf6ea"),type+" must keep the original eyes");
            e.hitFlash=.12;
            assert.equal(pose(),before);
            gamePaused=true;
            assert.equal(pose(),before);
            gamePaused=false;e.hitFlash=0;
        }
    }
}
gamePaused=true;renderGame();gamePaused=false;
const projectile={impacted:false},emit=theatre.debris;
let bursts=0;
theatre.debris=()=>bursts++;
for(const e of enemies)battleMotion.defeat({...e,isArmored:true,defeatShot:projectile,lastHitBy:{type:"mason",x:0}});
battleMotion.tick(.12);battleMotion.drawDefeats();assert.equal(bursts,0);
projectile.impacted=true;
for(const dt of [.04,.14,.25,.28]){
    battleMotion.tick(dt);battleMotion.drawDefeats();assert.equal(bursts,enemies.length);
}
theatre.debris=emit;
console.log("Face clearance for 23 enemy types, impact timing and destruction on all 12 maps passed.");
enemies.length=0;
for(const type of Object.keys(survivorDetails)){
    const unit={type,x:220,y:250,upgradeLevel:3,targetingPriority:"first",name:type};
    survivors.push(unit);ledger.deploy(unit);theatre.arrival(unit);
    spawnEnemy("wastelandcow","boss",{x:245,y:260});enemies[0].health=50000;
    waveRunning=true;
    for(let i=0;i<18;i++){
        updateSurvivorCombat(1/30);battleMotion.tick(1/30);updateBullets(1/30);
        updateBlastEffects(1/30);ledger.tick(1/30);renderGame();
    }
    assert.equal(unit.damageDealt>0,type!=="noah",type);
    theatre.extract(unit);survivors.length=enemies.length=0;
}
waveRunning=false;
const mason={type:"mason",name:"Mason",upgradeLevel:0,x:120,y:100};
survivors.push(mason);ledger.deploy(mason);inspectedSurvivor=mason;scrap=1000;
armory.upgrade(mason);
assert.equal(elTest("outpostTitle").textContent,survivorDetails.mason.name+" / Level 1");
const choicesTest=elTest("outpostContent").children.at(-1).children;
assert.equal(choicesTest.length,2);choicesTest[1].children.at(-1).click();
assert.equal(mason.path,"reach");assert.equal(mason.upgradeLevel,1);
elTest("dpsMeter").click();elTest("outpost").close();
currentWave=3;startWave();assert.ok(waveRunning);assert.ok(tactics.drop);
tactics.click(tactics.drop.x,tactics.drop.y);assert.equal(tactics.mines,3);
const targetTest=roadPoints[1];
tactics.arm("mine");tactics.click(targetTest.x,targetTest.y);assert.equal(tactics.mines,2);
spawnEnemy("spider","normal",targetTest);tactics.step(.03);assert.equal(enemies[0].health,0);
updateSurvivorCombat(.03);
spawnEnemy("shieldbearer","normal",targetTest);enemies[0].health=1;tactics.step(.03);assert.ok(enemies[0].broken);
tactics.arm("strike");tactics.click(targetTest.x,targetTest.y);tactics.step(.5);assert.equal(enemies[0].health,0);
updateSurvivorCombat(.03);spawnEnemy("summoner","normal",targetTest);enemies[0].stride=180;
tactics.step(.03);assert.equal(enemies.length,2);
for(let i=1;i<90;i++)gameLoop(i*16);
gamePaused=true;const pausedAt=battleMotion.time;gameLoop(1450);assert.equal(pausedAt,battleMotion.time);
fieldUI.options.quietFx=true;renderGame();
gamePaused=false;fieldUI.options.quietFx=false;
const buttonsTest=Array.from({length:16},()=>({pressed:false}));
navigator.getGamepads=()=>[{mapping:"standard",buttons:buttonsTest,axes:[.6,.1]}];
buttonsTest[9].pressed=true;controller.poll(1550);assert.ok(gamePaused);
controller.poll(1600);assert.ok(gamePaused);
buttonsTest[9].pressed=false;controller.poll(1650);
buttonsTest[9].pressed=true;controller.poll(1700);assert.ok(!gamePaused);controller.draw();
navigator.getGamepads=()=>[];
currentWave=15;theatre.defeat({x:250,y:220,isWaveBoss:true,type:"wastelandcow"});
assert.ok(theatre.slow);theatre.advance(1.5);assert.ok(!theatre.slow);
const comrade={x:150,y:135,type:"james",upgradeLevel:0};
survivors.push(comrade);tactics.syncPairs();assert.ok(mason.paired&&comrade.paired);
assert.ok(getSurvivorStats(mason).range>getSurvivorStats({...mason,path:"power"}).range);
const propsTest=tactics.props.filter(p=>p.kind==="barrier");
assert.ok(propsTest.length>0);
spawnEnemy("wastelandcow","normal",propsTest[0]);
for(let j=0;j<8;j++)tactics.step(1);
assert.ok(!tactics.props.includes(propsTest[0]));
for(const mode of ["daily","endless"]){gameMode=mode;tactics.reset(true,1);assert.equal(tactics.enabled,false);}
console.log("Field scripts, menus, maps, sprites, weapons, upgrade, support orders, pause and ranked isolation passed.");
gameMode="daily";
const routes=new Set(), contracts=new Set();
for(let day=0;day<48;day++){
    const key=getDailyChallengeDate(new Date(Date.UTC(2026,11,1+day)));
    const c=createDailyChallenge(key);
    assert.deepEqual(c,createDailyChallenge(key));
    assert.equal(new Set(c.survivorIds).size,5);
    assert.equal(c.guestIds.length,2);
    assert.ok(c.survivorIds.some(id=>getDailyEnemyWeaknessTypes([c.escort]).includes(getSurvivorDamageTypeForId(id))));
    if(c.kind===1)assert.ok(c.survivorIds.includes("cody"));
    routes.add(c.mapId);contracts.add(c.kind);
    if(day===11)assert.equal(routes.size,12);
    activeDailyChallenge=currentDailyChallenge=c;
    if(day<12){
        showDeployment(c.mapId);
        assert.equal(getSelectedMapId(),c.mapId);
        assert.equal(campaignSeries,c.mapId>6?"underworld":"outskirts");
        assert.equal(roadPoints,getActiveCampaignRoads()[(c.mapId-1)%6+1]);
        assert.equal(elTest("dailyChallengeMapName").textContent,dailyOps.mapName(c));
        assert.equal(Object.keys(survivorDetails).filter(isSurvivorAvailableForCurrentMode).length,5);
    }
    for(let wave=1;wave<=15;wave++){
        const groups=getWaveGroups(wave);
        assert.ok(groups.every(g=>enemyProfiles[g.type]&&g.count>0&&Number.isInteger(g.count)));
        assert.equal(groups.some(g=>g.specialRole==="boss"),wave===15);
        assert.equal(groups.some(g=>g.specialRole==="miniBoss"),wave===5||wave===10);
        assert.equal(dailyOps.bonus(c,wave,0,100,60),[5,10].includes(wave)?40:0);
        assert.equal(dailyOps.bonus(c,wave,1,79,59),0);
    }
}
assert.equal(contracts.size,4);
openDailyChallenge();
for(const id of currentDailyChallenge.survivorIds.slice(0,3))selectedSurvivors.add(id);
startDefense();
assert.ok(!tactics.enabled && gameRunning);
for(let w=1;w<=15;w++){
    startWave();assert.ok(waveRunning);
    dailyOps.update(activeDailyChallenge,w);
    assert.ok(elTest("contractTitle").textContent.includes(String(w<=5?5:w<=10?10:15)));
    for(let i=0;i<100&&waveRunning;i++){
        updateWaveSystem(10);
        enemies.length=0; // Fast-forward combat, exercising real spawns, rewards and victory.
    }
    assert.ok(!waveRunning);
}
assert.equal(pendingDailyScore.bestWave,15);
assert.ok(dailyOps.recap().includes("80 bonus scrap"));
assert.equal(pendingDailyScore.date,currentDailyChallenge.date);
console.log("Daily draft, maps, contracts, checkpoints and 15-wave victory passed.");
showMenu();
const realClock=Date.now;
Date.now=()=>Date.UTC(2026,11,24);
assert.equal(northPole.available(Date.UTC(2026,10,30,23,59)),false);
assert.equal(northPole.available(Date.UTC(2026,11,1)),true);
assert.equal(northPole.available(Date.UTC(2027,0,1)),false);
elTest("campaignButton").click();
assert.equal(elTest("polarRibbon").hidden,false);
elTest("polarCampaignButton").click();
assert.equal(campaignSeries,"polar");
assert.equal(elTest("level6Button").style.display,"none");
assert.equal(elTest("level2Button").disabled,true);
assert.equal(northPole.allowed(5),false);
const beforePolar=playerCoinBalance,oldClears=[...playerProfile.campaignLevels];
elTest("level1Button").click();
function skipStory(){
    if(elTest("storyDialogue").style.display==="flex"){
        dialogueFinished=true;elTest("dialogueContinue").click();
    }
}
for(let i=1;i<=5;i++){
    assert.equal(currentLevel,i);assert.equal(roadPoints,polarRoads[i]);
    assert.ok(northPole.allowed(i));
    assert.equal(northPole.clears(),i-1);
    assert.equal(northPole.earned(),false);
    selectedSurvivors.add("mason");startDefense();skipStory();
    assert.ok(gameRunning);checkScenery();
    for(let w=1;w<=15;w++){
        startWave();skipStory();assert.ok(waveRunning,"polar "+i+" wave "+w);
        for(let tick=0;tick<120&&waveRunning;tick++){
            updateWaveSystem(10);enemies.length=0;
        }
        assert.equal(waveRunning,false);
    }
    assert.equal(northPole.clears(),i);
    assert.equal(playerCoinBalance,beforePolar);
    assert.deepEqual(playerProfile.campaignLevels,oldClears);
    if(i<5)elTest("nextOperation").click();
}
const prize=elTest("polarPrize");
assert.equal(prize.hidden,false);prize.children.at(-1).click();
assert.equal(decorations.look().frame,3);
elTest("nextOperation").click();
assert.equal(campaignSelect.style.display,"flex");
Date.now=()=>Date.UTC(2027,0,1);
northPole.refresh();assert.equal(elTest("polarRibbon").hidden,true);
assert.ok(!northPole.allowed(1)&&northPole.earned());
supabaseUser={id:"other"};
assert.equal(northPole.clears(),0);assert.equal(decorations.look().frame,undefined);
supabaseUser=null;assert.equal(decorations.look().frame,3);
Date.now=realClock;showMenu();showLevelSelect("outskirts");
assert.equal(elTest("level6Button").disabled,false);
assert.equal(elTest("level6Button").style.display,"");
console.log("North Pole dates, locked progression, 75 waves, border ownership and campaign isolation passed.");
`);

run(`
(async()=>{
    const tabs=document.querySelectorAll("[data-leaderboard-map]");
    const titles=[...campaignSeriesCards.outskirts,...campaignSeriesCards.underworld];
    const queries=[];
    supabaseUser={id:"test"};
    const submissions=new Map();
    supabaseClient={rpc(name,args){
        if(name==="submit_endless_score")submissions.set(args.p_map_id,args.p_best_wave);
        return {};
    },from(table){
        const query={table,data:[],select(){return this;},order(){return this;},limit(){return this;},
            maybeSingle(){return {data:{best_wave:submissions.get(this.map_id)}};},
            insert(row){this.row=row;return {};},
            eq(key,value){this[key]=value;return this;},or(){return this;},in(key,values){this[key]=values;return this;}};
        queries.push(query);
        return query;
    }};
    localStorage.getItem=key=>key===endlessRecordKey?JSON.stringify({1:13,7:27,12:42}):null;
    for(const [index,tab] of tabs.entries()){
        tab.click();
        await Promise.resolve();
        assert.equal(queries.at(-1).map_id,index+1);
        assert.equal(elTest("leaderboardMapTitle").textContent,titles[index][0]);
        assert.ok(tabs.every(t=>t["aria-selected"]===String(t===tab)));
    }
    activeLeaderboardScope="friends";
    tabs[6].click();
    await Promise.resolve();await Promise.resolve();
    assert.equal(queries.at(-1).map_id,7);
    assert.equal(queries.at(-1).user_id[0],"test");
    elTest("leaderboardMyRunsButton").click();
    await Promise.resolve();
    assert.equal(elTest("leaderboardRows").children.length,1);
    for(const [id,best] of [[1,13],[7,27],[12,42]]){
        tabs[id-1].click();
        assert.equal(elTest("leaderboardPersonalBest").textContent,"YOUR BEST: "+best+" WAVES");
    }
    elTest("dailyLeaderboardTab").click();
    assert.ok(document.querySelector(".leaderboard-map-tabs").hidden);
    elTest("endlessLeaderboardTab").click();
    assert.ok(!document.querySelector(".leaderboard-map-tabs").hidden);
    assert.equal(activeLeaderboardMap,12);
    gameMode="endless";
    for(let id=1;id<=12;id++){
        showDeployment(id);
        const mapId=getSelectedMapId();
        const score={mapId,bestWave:10+id,telemetry:{runId:"test-"+id,mapId}};
        await persistEndlessLeaderboardScore(score);
        assert.equal(submissions.get(id),10+id);
        assert.equal(queries.find(q=>q.row?.run_id==="test-"+id).row.map_id,id);
    }
    console.log("All twelve Endless maps, scopes, personal bests, Daily switching and simulated submissions passed.");
})()
`).catch(error=>{console.error(error);process.exitCode=1;});
