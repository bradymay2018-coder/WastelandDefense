// Tactical rules belong to a run. Never inject them into competitive queues.
const tactics = (() => {
    const pairs = [["mason","james"],["brady","zach"],["cody","britney"],["selena","radhesh"],
        ["knox","rork"],["bas","gregory"],["william","boomer"],["nathan","noah"]];
    const partners = Object.fromEntries(pairs.flatMap(([a,b])=>[[a,b],[b,a]]));
    const conditions = ["Clear road","Dust front","Forced march","Salvage convoy","Thin armor"];
    const hints = ["Normal conditions","Visibility cuts range by 6%","Hostiles move 8% faster",
        "Clear for 18 extra scrap","Hostiles have 8% less health"];
    const specials = ["burrower","shieldbearer","summoner"];
    let enabled=false, runSeed=0, command="", strikes=0, mines=0, drop=null, pending=null;
    const props=[];
    function install() {
        const register=(type,base,name,description,stats)=>{
            enemyProfiles[type]={...enemyProfiles[base],...stats};
            enemyLabels[type]=name;
            enemyDescriptions[type]=description;
        };
        register("burrower","spider","BURROWER","Digs underground in short bursts. Direct hits deal half damage underground. Explosions still hit hard.",
            {speed:73,baseHealth:43,weaknesses:{explosive:1.55}});
        register("shieldbearer","mutantman","GUARD","Its shield blocks half of incoming damage until it breaks. Use explosives to crack it.",
            {speed:43,baseHealth:100,isArmored:true,armorMultiplier:.5,weaknesses:{explosive:1.6}});
        register("summoner","mutantman","CALLER","Calls two skitters along its path. Take it down early with precision fire.",
            {speed:42,baseHealth:98,weaknesses:{precision:1.6}});
    }
    function at(fraction){
        const lengths=roadPoints.slice(1).map((b,i)=>Math.hypot(b.x-roadPoints[i].x,b.y-roadPoints[i].y));
        let left=lengths.reduce((sum,n)=>sum+n,0)*fraction;
        for(let i=0;i<lengths.length;i++){
            const a=roadPoints[i],b=roadPoints[i+1];
            if(left<=lengths[i]){
                const f=left/lengths[i];
                return {x:Math.round(a.x+(b.x-a.x)*f),y:Math.round(a.y+(b.y-a.y)*f)};
            }
            left-=lengths[i];
        }
        return {...roadPoints.at(-1)};
    }
    function reset(useRules,seed){
        enabled=useRules && (gameMode==="campaign"||gameMode==="sandbox");
        runSeed=seed;
        command="";pending=drop=null;props.length=0;
        strikes=enabled?1:0;mines=enabled?2:0;
        if(enabled)for(const f of [.32,.69])props.push({...at(f),kind:"barrier",hp:6});
    }
    function condition(wave=currentWave){
        if(!enabled||wave<3||wave%5===0)return 0;
        // Stable while previewing or re-opening intel. Independent of scrap RNG.
        let n=runSeed^Math.imul(wave,0x45d9f3b);
        n=Math.imul(n^(n>>>16),0x45d9f3b);
        return (n>>>0)%5;
    }
    function groups(source,wave){
        if(!enabled || wave<3)return source;
        const index=source.findIndex(g=>g.count>=2 && (!g.specialRole||g.specialRole==="normal"));
        if(index<0)return source;
        const out=source.slice(), g=source[index];
        const types=Array.from({length:g.count},(_,i)=>g.types?.length?g.types[i%g.types.length]:g.type);
        types[Math.floor(types.length/2)]=specials[(wave-3)%3];
        out[index]={...g,types};
        return out;
    }
    function spawn(e){
        if(!enabled)return;
        if(condition()===2)e.speed*=1.08;
        if(e.type==="summoner")e.called=0;
    }
    function wave(){
        if(!enabled)return;
        if(currentWave%3===0 && !drop){
            drop={...at(.46),born:battleMotion.time};
            drop.x=Math.max(26,Math.min(934,drop.x));
            drop.y=Math.max(28,Math.min(508,drop.y));
        }
    }
    function clear(w){
        if(pending)strikes++;
        command="";pending=null;
        return enabled && condition(w)===3 ? 18 : 0;
    }
    function syncPairs(){
        if(!enabled)return;
        for(const s of survivors){
            s.paired=survivors.some(other=>other.type===partners[s.type] && Math.hypot(s.x-other.x,s.y-other.y)<=155);
        }
    }
    function tune(stats,s){
        if(!enabled||!s)return stats;
        return tuneLoadout(stats,s,condition()===1 ? .94:1);
    }
    // The range uses the same attachment math without reading a live wave.
    function tuneLoadout(stats,s,weatherScale=1){
        const rank=getSurvivorUpgradeLevel(s);
        const power=s.path==="power" ? rank : 0, reach=s.path==="reach" ? rank : 0;
        const mod=s.attachment;
        const range=1+reach*.05+(s.type==="noah"?power*.025:0)+(mod==="optic" ? .09:mod==="feed"?-.06:0);
        const cadence=(1+power*.035-reach*.015)*(mod==="feed" ? .93:mod==="optic"?1.055:1);
        stats.damage=+(stats.damage*(1+power*.09)*(s.paired?1.06:1)).toFixed(2);
        stats.fireRate*=cadence;
        stats.range=Math.round(stats.range*range*weatherScale);
        return stats;
    }
    function blast(x,y,r,damage){
        encounter.impact({type:"boomer",endX:x,groundY:y,blastRadius:r});
        blastEffects.push({kind:"rpg",x,y,radius:r,life:.4,maxLife:.4});
        for(const e of enemies){
            if(e.finished||e.health<=0||Math.hypot(e.x-x,e.y-y)>r)continue;
            const hit=Math.min(e.health,damage);
            e.health-=hit;e.hitFlash=.12;e.hitOffsetX=e.hitOffsetY=0;
            if(e.health<=0){e.lastHitBy=null;e.fieldKill=true;}
            ledger.support(hit,e.health<=0);
            floatingDamageNumbers.push({x:e.x,y:getEnemyBarY(e)-15,amount:hit,isSplash:true,life:.65,maxLife:.65});
        }
    }
    function step(dt){
        if(!enabled)return;
        if(pending && (pending.delay-=dt)<=0){
            const {x,y}=pending;pending=null;blast(x,y,109,240);
        }
        for(let i=enemies.length-1;i>=0;i--){
            const e=enemies[i];
            if(e.health<=0||e.finished)continue;
            if(e.type==="burrower")e.dug=(e.stride||0)%245>136;
            if(e.type==="summoner"&&e.called<2&&e.stride>135+e.called*230){
                e.called++;
                spawnEnemy(campaignSeries==="underworld"?"underworldSkitter":"skitter","normal",
                    {x:e.x,y:e.y,targetPoint:e.targetPoint,isSplitChild:true,visualLaneOffsetY:e.visualLaneOffsetY});
            }
            if(e.isArmored && !e.broken && e.health<=e.maxHealth*.45){
                e.broken=true;e.isArmored=false;
                theatre.debris(e.x,e.y-16,"#afbfce");
            }
            e.blocked=false;
            for(let j=props.length-1;j>=0;j--){
                const p=props[j];
                if(Math.hypot(e.x-p.x,e.y-p.y)>22)continue;
                if(p.kind==="mine"){
                    props.splice(j,1);blast(p.x,p.y,70,115);
                    if(!e.health)break;
                }else{
                    e.blocked=true;
                    p.hp-=dt*(e.isWaveBoss?5:1);
                    if(p.hp<=0){props.splice(j,1);theatre.debris(p.x,p.y,"#dfa965");}
                }
            }
        }
    }
    function arm(kind){
        if(!enabled||!gameRunning||gamePaused||pending)return;
        command=command===kind?"":kind;
        if(command==="strike"&&(!waveRunning||!strikes)||command==="mine"&&!mines)command="";
    }
    function click(x,y){
        if(!gameRunning||!enabled||gamePaused||document.getElementById("storyDialogue").style.display==="flex")return false;
        if(drop && Math.hypot(x-drop.x,y-drop.y)<=28){
            drop=null;scrap+=30;mines++;strikes++;
            updateScrapDisplay();theatre.note("+30 SCRAP  /  +1 MINE  /  +1 STRIKE");
            return true;
        }
        if(!command)return false;
        if(command==="strike"&&waveRunning&&strikes>0){
            pending={x,y,delay:.45};strikes--;
        }else if(command==="mine"&&mines>0){
            if(!isOnRoad(x,y)||props.some(p=>Math.hypot(x-p.x,y-p.y)<30)){
                theatre.note("SELECT AN OPEN ROAD TILE");return true;
            }
            props.push({kind:"mine",x,y});mines--;
        }
        command="";return true;
    }
    return {install,reset,groups,condition,wave,clear,step,spawn,tune,tuneLoadout,syncPairs,partners,arm,click,
        cancel(){command="";},get enabled(){return enabled;},get conditionName(){return conditions[condition()];},
        get hint(){return hints[condition()];},get props(){return props;},get drop(){return drop;},
        get command(){return command;},get mines(){return mines;},get strikes(){return strikes;},get pending(){return pending;}};
})();
