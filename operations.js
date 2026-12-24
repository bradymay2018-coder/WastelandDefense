// Local medals use region, operation and account. The original server stores
// only six level numbers, so never use those numbers as Underworld medals.
const missionLog = (() => {
    const el = id => document.getElementById(id);
    const difficulties = {
        story:"100 extra starting scrap. Enemies have 18% less health.",
        standard:"The regular campaign. Build up your squad between waves.",
        veteran:"Enemies have 12% more health and move 3% faster."
    };
    const session = new Map();
    const storageKey = () => "wastelandDefense.medals.v1." + (supabaseUser?.id || "guest");
    function book(){
        const key=storageKey();
        if (!session.has(key)) {
            let entries;
            try { entries=JSON.parse(localStorage.getItem(key)); } catch {}
            session.set(key,entries && typeof entries==="object" && !Array.isArray(entries) ? entries : {});
        }
        return session.get(key);
    }
    function best(region,level) {
        const record=book()[region+"-"+level];
        if(region==="polar"&&northPole.complete(level)&&!record?.stars)return {stars:1,veteran:false};
        // Existing v0.90 saves have no region tag. Keep those clears on the original route.
        const legacy=region==="outskirts" && playerProfile.campaignLevels.includes(level);
        return {stars:Math.min(3,Math.max(0,Number(record?.stars)||0,legacy?1:0)),veteran:!!record?.veteran};
    }
    function counts(region){
        const visits=operations[region].map((_,i)=>best(region,i+1).stars);
        return {stars:visits.reduce((sum,n)=>sum+n,0),clears:visits.filter(Boolean).length};
    }
    function updateCards(){
        for (const region of ["outskirts","underworld"]){
            const {stars,clears}=counts(region);
            el(region+"CampaignButton").querySelector(".campaign-status").textContent =
                clears+" / 6 CLEARED     •     "+stars+" / 18 ★";
        }
    }
    const difficulty=el("missionDifficulty");
    function describe(){
        campaignDifficulty=difficulty.value;
        el("difficultyHint").textContent=difficulties[campaignDifficulty];
        el("budget").textContent=missionBudget()+" SCRAP";
    }
    difficulty.onchange=describe;
    function brief(){
        el("orders").hidden=gameMode!=="campaign";
        if(gameMode!=="campaign")return;
        const operation=currentOperation();
        describe();
        const boss=campaignWaves[campaignSeries][currentLevel-1][14].find(g=>g.specialRole==="boss").types[0];
        el("ordersText").textContent=operation.objective;
        el("ordersBonus").textContent=operation.award;
        el("bossIntel").textContent="FINAL BOSS  /  "+enemyLabels[boss];
        el("bossImage").src=getEnemyProfile(boss).image.src;
    }
    let run;
    function reset(){
        run={upgrades:0,maxRank:0,clean:0,finalClean:false};
        el("medals").hidden=true;
        el("nextOperation").hidden=true;
        el("contract").hidden=gameMode!=="campaign";
        if(gameMode!=="campaign")return;
        el("contractTitle").textContent=campaignDifficulty.toUpperCase()+"   /   BONUS STAR";
        el("contractText").textContent=currentOperation().award;
        refresh();
    }
    function refresh(){
        if(gameMode!=="campaign"||!run)return;
        run.scrap=scrap;
        run.count=survivors.length;
        run.types=new Set(survivors.map(s=>s.type)).size;
        el("contractScore").textContent=run.clean+" CLEAN   ·   "+run.upgrades+" UPGRADES";
        el("contract").classList.toggle("earned",run.count>0 && currentOperation().test(run));
    }
    function upgrade(rank){
        if(gameMode!=="campaign")return;
        run.upgrades++;
        run.maxRank=Math.max(run.maxRank,rank);
        refresh();
    }
    function clear(wave){
        if(gameMode!=="campaign")return;
        if(!leakedEnemiesThisWave)run.clean++;
        run.finalClean=wave===totalWaves && !leakedEnemiesThisWave;
        refresh();
    }
    function victory(){
        refresh();
        const bonus=currentOperation().test(run), healthy=playerHealth>=70;
        const stars=1+Number(healthy)+Number(bonus);
        const old=best(campaignSeries,currentLevel);
        book()[campaignSeries+"-"+currentLevel]={stars:Math.max(stars,old.stars),veteran:old.veteran||campaignDifficulty==="veteran"};
        try {localStorage.setItem(storageKey(),JSON.stringify(book()));} catch {}
        el("medals").hidden=false;
        el("medalStars").setAttribute("aria-label",stars+" of 3 stars");
        el("medalStars").replaceChildren(...[1,2,3].map(rank=>{
            const star=document.createElement("span");
            star.textContent=rank<=stars?"\u2605":"\u2606";
            star.style.animationDelay=(rank*.17)+"s";
            star.setAttribute("aria-hidden","true");
            return star;
        }));
        el("medalDetails").textContent=(healthy?"\u2713 ":"- ")+"70+ HP   \u00b7   "+(bonus?"\u2713 ":"- ")+currentOperation().award;
        el("victoryMessage").textContent=currentOperation().ending;
        el("nextOperation").textContent=currentLevel<6?"NEXT OPERATION →":campaignSeries==="outskirts"?"ENTER THE UNDERWORLD →":"CAMPAIGNS →";
        el("nextOperation").hidden=false;
        if(northPole.active()&&(currentLevel>=operations.polar.length||!northPole.available()))
            el("nextOperation").textContent="CAMPAIGNS →";
        updateCards();
    }
    el("nextOperation").onclick=()=>{
        const last=currentLevel===operations[campaignSeries].length;
        const next=last?1:currentLevel+1;
        const region=last?"underworld":campaignSeries;
        const finished=last && campaignSeries!=="outskirts";
        showMenu();
        gameMode="campaign";
        showCampaignSelect();
        if(!finished){ showLevelSelect(region);showDeployment(next); }
        window.scrollTo(0,0);
    };
    return {brief,reset,clear,upgrade,refresh,victory,best,counts,updateCards};
})();

