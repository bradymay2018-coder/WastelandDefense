const survivorCombatPoseConfig={},canvas={width:960,height:540},survivorPlacementMinimumDistance=58;
const stub=()=>{},missionLog={clear:stub},document={getElementById:()=>({style:{}}),querySelector:()=>({style:{}})};
const encounter={spawn:stub,victory:stub},theatre={defeat:stub,debris:stub},ledger={defeat:stub,checkpoint:stub};
tactics.install();
const battleMotion={fire:stub,defeat:stub};
const recordEndlessTelemetrySpawn=stub,recordEndlessTelemetryLeak=stub,recordEndlessTelemetryDefeat=stub,recordEndlessTelemetryWave=stub,updatePoseVisualState=stub,updateScrapDisplay=stub,playWeaponAttackSound=stub,addShotVisual=stub,updateMoveButton=stub,updateWavePreview=stub,showWaveCompleteToast=stub;
function endGame(){gameRunning=waveRunning=false}
function setup(w){
 currentWave=w;waveRunning=true;gameRunning=true;leakedEnemiesThisWave=0;
 enemyGroups=getWaveGroups(w);currentGroupIndex=currentGroupSpawnIndex=spawnTimer=0;groupDelayStarted=false;
 enemiesToSpawn=enemyGroups[0].count;
}
// Rank legal placements by road coverage. Sample the top 48% or, for focused builds, 5%.
const paths={};
function spots(id){
 let key=campaignSeries+currentLevel+id;
 if(paths[key])return paths[key];
 const range=getSurvivorStats(id).range;
 let pts=[];
 for(let i=1;i<roadPoints.length;i++){
   const a=roadPoints[i-1],b=roadPoints[i],n=Math.round(Math.hypot(b.x-a.x,b.y-a.y)/10);
   for(let j=0;j<n;j++)pts.push([a.x+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n]);
 }
 let spots=[];
 for(let x=30;x<940;x+=27)for(let y=35;y<510;y+=27){
   if(isSurvivorFootprintOnRoad(x,y))continue;
   let hits=0;for(let [u,v] of pts)if((x-u)**2+(y-v)**2<range**2)hits++;
   if(hits>=range/10)spots.push({x,y,hits});
 }
 return paths[key]=spots.sort((a,b)=>b.hits-a.hits);
}
// Spend only between waves. Trial seeds reproduce placements and income rolls.
function play(index,strategy,trial=0){
 campaignSeries=index>12?"polar":index>6?"underworld":"outskirts";currentLevel=1+(index-1)%6;
 roadPoints=getActiveCampaignRoads()[currentLevel];survivors.length=enemies.length=0;playerHealth=100;totalEnemiesDefeated=0;
 tactics.reset(process.argv[4]==="tactical",trial*39+index*3+100);
 scrap=missionBudget();let seed=trial*39+index*3+100;Math.random=()=> (seed=seed*16807%2147483647)/2147483647;
 let roster=isGuidedCampaignOperation()?getCampaignSquadIds():strategy===2?["mason","brady","zach","britney"]:["mason","cody","james","britney"];
 if(strategy===3)roster=["mason"];
 let clean=0,spent=0,seconds=0,log=[],boss=0;
 for(let w=1;w<=15;w++){
   setup(w);
   let moved=true;
   while(moved && survivors.length<28){
     moved=false;
     const upgrade=survivors.find(s=>!s.upgradeLevel);
     if(strategy===0 && w>1)break;
     if(strategy!==3 && upgrade && survivors.length>=roster.length && survivors.every(s=>s.upgradeLevel<2)){
       let cost=getSurvivorUpgradeCost(upgrade.type,1);if(scrap<cost)break;
       if(tactics.enabled)upgrade.path=strategy%2?"reach":"power";
       upgrade.upgradeLevel++;scrap-=cost;spent+=cost;moved=true;
     }else{
       let type=roster[survivors.length%roster.length],cost=survivorCosts[type];if(scrap<cost)break;
       const valid=spots(type).filter(p=>survivors.every(s=>Math.hypot(s.x-p.x,s.y-p.y)>=58));
       let p=valid[Math.floor(Math.random()*Math.min(valid.length,Math.max(1,valid.length*(strategy===4 ? .05 : .48))))];
       if(!p)break;
       survivors.push({x:p.x,y:p.y,type,upgradeLevel:0,targetingPriority:"first",name:type});scrap-=cost;spent+=cost;moved=true;
     }
   }
   const dt=campaignTick;
   for(let step=0;step<6000&&waveRunning;step++){
     if(w===15 && enemies.length===0 && !enemiesToSpawn && currentGroupIndex===enemyGroups.length-1){waveRunning=false;break}
     updateWaveSystem(dt);
     if(waveRunning){tactics.step(dt);updateSurvivorCombat(dt);updateEnemies(dt);}
     floatingDamageNumbers.length=blastEffects.length=0;
     seconds+=dt;
     if(enemies.some(e=>e.isWaveBoss))boss+=dt;
   }
   if(waveRunning)throw Error("Timeout");
   if(!leakedEnemiesThisWave && playerHealth>0)clean++;
   if(leakedEnemiesThisWave)log.push(w+"-"+leakedEnemiesThisWave);
   if(playerHealth<=0)break;
 }
 return {hp:playerHealth,w:currentWave,clean,seconds:Math.round(seconds),boss:Math.round(boss),spent,log:log.join("/")};
}

const trials=Number(process.argv[2]||3);
campaignDifficulty=process.argv[3]||"standard";
if(!["story","standard","veteran"].includes(campaignDifficulty) || !Number.isInteger(trials) || trials<1) {
    throw new Error("Usage: node tests/balance.cjs 3 standard");
}
for(const [region,missions] of Object.entries(campaignWaves)){
    if(missions.length!==(region==="polar"?5:6))throw Error("Bad operation count");
    for(const waves of missions){
        if(waves.length!==15)throw Error("Expected fifteen waves");
        waves.forEach((packs,i)=>{
            if(!packs.length || packs.some(p=>!p.count || p.types.some(id=>!enemyProfiles[id])))throw Error("Invalid enemy pack");
            const bosses=packs.filter(p=>p.specialRole==="boss").length;
            if(bosses!==(i===14?1:0))throw Error("Bad finale in "+region);
        });
    }
}
console.log("Difficulty",campaignDifficulty," runs per strategy",trials);
console.log("Map        | Start only | Mixed      | Guns       | Mason      | Focused");
console.log("Cells show wins and mean remaining HP, including losses.");
for(let i=1;i<=17;i++){
    const cells=[(i<=6?"Road ":i<=12?"Fire ":"Pole ")+((i-1)%6+1)];
    for(let style=0;style<5;style++){
        const runs=Array.from({length:trials},(_,j)=>play(i,style,j));
        const hp=Math.round(runs.reduce((sum,r)=>sum+r.hp,0)/runs.length);
        const wins=runs.filter(r=>r.hp>0).length;
        cells.push(wins+"w "+hp+"hp");
    }
    console.log(cells.map(cell=>cell.padEnd(10)).join(" | "));
}
