// The UTC date decides the whole contract. Account unlocks, combat RNG and
// preview order must never affect the draft or a wave's composition.
const dailyOps = (() => {
    const contracts = [
        {title:"Redline", hazard:"rush_hour", boon:"long_sight", goal:"Stop every runner",
            rule:"No leaks on the checkpoint wave", tip:"Cover the last bend. Fast packs arrive behind the escort."},
        {title:"Iron Convoy", hazard:"iron_hide", boon:"bounty", goal:"Break the convoy",
            rule:"Finish the checkpoint with 80+ HP", tip:"Bring explosives for the armored column and its escort."},
        {title:"The Long Night", hazard:"swarm", boon:"overclock", goal:"Hold the line",
            rule:"No leaks on the checkpoint wave", tip:"Smaller packs surround the medic. Focus it before it heals the swarm."},
        {title:"Last Shipment", hazard:"rush_hour", boon:"bounty", goal:"Bank supplies",
            rule:"Keep 60 scrap unspent at the checkpoint", tip:"Save scrap for the delivery, then spend it before the next rush."}
    ];
    const guests=["selena","radhesh","rork","bas","knox","nathan","gregory","william","noah","boomer"];
    const stages=["Approach","Reinforcements","Final assault"];
    const stage=wave=>Math.min(2,Math.floor((wave-1)/5));
    const mapName=c=>campaignSeriesCards[c.mapId>6?"underworld":"outskirts"][(c.mapId-1)%6][0];
    function create(date,random,shuffle){
        const day=Math.floor(Date.parse(date+"T00:00:00Z")/86400000);
        // Alternate regions and visit every map once in each twelve-day cycle.
        const mapId=1+(day%2)*6+Math.floor(day/2)%6;
        const hot=mapId>6;
        const kind=(day+Math.floor(day/4))%contracts.length;
        const contract=contracts[kind];
        const [scout,runner,grunt,armor,medic]=hot
            ? ["underworldSpider","underworldSkitter","underworldMutantman","underworldCow","underworldHollow"]
            : ["spider","skitter","mutantman","wastelandcow","hollow"];
        const boss=(hot?["underworldFogkeeper","underworldHeavymutant"]:["fogkeeper","heavymutant"])[Math.floor(random()*2)];
        const escort=[runner,armor,medic,hot?"underworldBat":"mutantsnake"][kind];
        const enemyTypes=[...new Set([scout,runner,grunt,escort,boss])];
        // Guarantee the signature enemy's counter, leaving two starter slots open.
        const starters=chooseDailySurvivors([escort],shuffle(campaignStarterSurvivorIds));
        const guestIds=shuffle(guests.filter(id=>survivorDetails[id])).slice(0,2);
        return {date,mapId,kind,contract,scout,runner,grunt,escort,boss,enemyTypes,
            survivorIds:[...starters,...guestIds],guestIds,modifierIds:[contract.hazard,contract.boon]};
    }
    function groups(c,wave){
        const phase=stage(wave);
        const count=Math.ceil((4+Math.floor(wave*.75))*getDailyModifierValue("enemyCountScale",1,c));
        const packs=[];
        const add=(type,n,specialRole="normal")=>{
            if(n>0)packs.push({type,count:n,specialRole});
        };
        const rush=wave%3===0;
        const first=wave%2?c.scout:c.runner;
        const last=wave%2?c.runner:c.scout;
        const front=Math.ceil(count*(rush ? .65 : .4));
        const guards=phase+(wave%5===0?1:0);
        add(rush?c.runner:first,front);
        if(wave===5||wave===10)add(wave===5?c.grunt:c.boss,1,"miniBoss");
        if(wave===15)add(c.boss,1,"boss");
        if(guards)add(c.escort,guards);
        add(phase===0?c.grunt:rush?c.scout:last,count-front-guards);
        return packs;
    }
    function bonus(c,wave,leaks,hp,reserve){
        if(!c || (wave!==5 && wave!==10))return 0;
        const met=c.kind===1?hp>=80:c.kind===3?reserve>=60:leaks===0;
        return met?40:0;
    }
    function status(c,wave){
        if(wave===15)return "Final assault / "+enemyLabels[c.boss]+" and escort";
        const target=wave<=5?5:10;
        return wave<=10?"Wave "+target+" / "+c.contract.rule+" for +40 scrap."
            :"Final assault / "+enemyLabels[c.boss]+" arrives on wave 15.";
    }
    let secured=0;
    function reset(){
        secured=0;
        const panel=document.getElementById("contract");
        panel.hidden=false;
        panel.classList.remove("earned");
    }
    function checkpoint(reward){
        if(reward)secured++;
    }
    function recap(){
        return secured+" of 2 checkpoints secured · "+(secured*40)+" bonus scrap";
    }
    function update(c,wave){
        const set=(id,text)=>{
            const el=document.getElementById(id);
            if(el.textContent!==text)el.textContent=text;
        };
        const finale=wave>10;
        const target=wave<=5?5:10;
        const live=c.kind===1?Math.ceil(playerHealth)+" HP":c.kind===3?scrap+" SCRAP":
            wave===target&&waveRunning?leakedEnemiesThisWave+" LEAKED":"WAVE "+target+" ONLY";
        set("contractTitle",stages[stage(wave)].toUpperCase()+" / "+(finale?"BOSS 15":"WAVE "+target));
        set("contractText",finale?enemyLabels[c.boss]+" · "+c.contract.tip:c.contract.rule+" for +40 scrap.");
        set("contractScore",finale?recap():live+" · "+secured+"/2 SECURED");
    }
    function brief(c){
        const el=id=>document.getElementById(id);
        const panel=el("dailyChallengeMapPanel");
        panel.dataset.region=c.mapId>6?"underworld":"outskirts";
        el("dailyChallengeMapName").textContent=mapName(c);
        el("dailyChallengeRegion").textContent=(c.mapId>6?"UNDERWORLD":"OUTSKIRTS")+" / "+c.date+" UTC";
        el("dailyChallengeDetails").textContent=c.contract.tip;
        el("dailyTask").textContent=c.contract.rule+" on waves 5 and 10 for +40 scrap each.";
        el("dailyTaskName").textContent=c.contract.goal;
        el("dailyGuests").textContent="Loaned today · "+c.guestIds.map(id=>survivorDetails[id].name).join(" + ");
        el("dailyFinale").textContent=enemyLabels[c.boss];
        const mods=el("dailyChallengeModifiers");
        mods.replaceChildren();
        for(const m of getDailyModifiers(c)){
            const item=document.createElement("div");
            item.className=m.kind;
            const title=document.createElement("b");
            title.textContent=m.label;
            const note=document.createElement("span");
            note.textContent=m.description;
            item.append(title,note);mods.append(item);
        }
        panel.hidden=false;
    }
    return {create,groups,bonus,brief,status,mapName,reset,checkpoint,recap,update};
})();
