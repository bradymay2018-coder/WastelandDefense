// Local cache + per-account outbox. A receipt survives an ambiguous network failure.
const ledger = (() => {
    const saves=new Map();
    let run=null,clock=0,nextSample=1,rate=0,previous=0;
    const account=()=>supabaseUser?.id||"guest";
    function file(owner=account()){
        if(!saves.has(owner)){
            const key="wd.career.1."+owner;
            let saved;
            try{saved=JSON.parse(localStorage.getItem(key));}catch{}
            const stats=saved?.stats||{}, queue=Array.isArray(saved?.queue)?saved.queue:[];
            saves.set(owner,{owner,key,stats,queue,status:owner==="guest"?"Guest / local":"Cached"});
        }
        return saves.get(owner);
    }
    function persist(f){
        try{localStorage.setItem(f.key,JSON.stringify({stats:f.stats,queue:f.queue}));f.volatile=false;}
        catch{f.volatile=true;}
    }
    function merge(stats,patch){
        for(const [key,n] of Object.entries(patch)){
            const old=stats[key]||0;
            stats[key]=/^(outfit|mod)\./.test(key)?n:key.startsWith("streak.")?Math.max(old,n):old+n;
        }
    }
    function status(){
        const f=file();
        return f.status+(f.volatile?" / storage unavailable":"");
    }
    function notify(){
        const el=document.getElementById("syncState");
        if(el)el.textContent=status();
    }
    async function sync(){
        const f=file();
        if(!supabaseClient||f.owner==="guest"||f.busy)return;
        f.busy=true;f.status="Syncing";notify();
        try{
            do{
                const entry=f.queue[0];
                const {data,error}=await supabaseClient.rpc("sync_defender_career",{
                    p_owner:f.owner,p_event:entry?.id||null,p_patch:entry?.patch||{}
                });
                if(error||!data||typeof data!=="object"||Array.isArray(data))throw error||Error("Invalid career response");
                if(entry)f.queue.shift();
                f.stats={...data};
                for(const item of f.queue)merge(f.stats,item.patch);
                persist(f);
            }while(f.owner===account()&&f.queue.length);
            f.status=f.queue.length?"Sync pending":"Cloud synced";
        }catch(error){
            f.status=error?.code==="PGRST202"?"Career SQL required / local":"Offline / sync pending";
        }finally{
            f.busy=false;notify();
            if(f.owner===account()){
                armory.refresh();
                if(typeof decorations!=="undefined")decorations.look();
                if(typeof northPole!=="undefined"){
                    northPole.refresh();
                    if(northPole.active()&&levelSelect.style.display==="block"){
                        updateCampaignLevelCardStatuses();armory.route();
                    }
                }
            }
        }
    }
    window.addEventListener("online",sync);
    function save(f,patch){
        if(!Object.keys(patch).length)return;
        const awards=typeof decorations!=="undefined" && f.owner===account()
            ? decorations.list(f.stats) : null;
        merge(f.stats,patch);
        if(awards)decorations.changed(awards,f.stats);
        if(f.owner!=="guest")f.queue.push({id:createRunId(),patch});
        persist(f);
        if(f.owner===account())sync();
    }
    function start(){
        run={file:file(),practice:gameMode==="sandbox",units:[],seen:{},boss:0,best:0,chain:0,last:-10,support:0,finished:false};
        if(typeof northPole!=="undefined"&&northPole.active()&&northPole.allowed(currentLevel))run.polar=currentLevel;
        clock=previous=rate=0;nextSample=1;
    }
    function preview(type){
        if(!run)return type;
        return {type,outfit:run.file.stats["outfit."+type]||0,
            attachment:tactics.enabled?["stock","optic","feed"][run.file.stats["mod."+type]||0]:"stock"};
    }
    function deploy(s){
        if(!run)return;
        run.units.push(s);
        Object.assign(s,preview(s.type));
    }
    function tick(dt){
        clock+=dt;
        if(clock<nextSample)return;
        const total=run.units.reduce((sum,s)=>sum+(s.damageDealt||0),run.support);
        rate=Math.round((total-previous)/Math.max(.1,clock-(nextSample-1)));
        previous=total;nextSample=clock+1;
    }
    function defeat(e){
        run.seen[e.type]=(run.seen[e.type]||0)+1;
        if(e.isWaveBoss)run.boss++;
        run.chain=clock-run.last<1.6?run.chain+1:1;
        run.best=Math.max(run.best,run.chain);run.last=clock;
        if([5,10,15,20,30,50].includes(run.chain))theatre.note(run.chain+" KILL STREAK");
    }
    function checkpoint(cleared=false,win=false){
        if(!run||run.finished||run.practice)return;
        const patch={};
        const add=(key,n)=>{if(n>0)patch[key]=(patch[key]||0)+n;};
        for(const s of run.units){
            const kills=s.kills||0, dmg=Math.round(s.damageDealt||0);
            const active=cleared&&survivors.includes(s)&&s.telemetryActiveSeconds>(s.lastActive||0);
            s.lastActive=s.telemetryActiveSeconds||0;
            const k=kills-(s.savedKills||0), d=dmg-(s.savedDamage||0);
            if(!s.counted&&s.telemetryActiveSeconds>0){add("deploy."+s.type,1);s.counted=true;}
            add("kills."+s.type,k);add("damage."+s.type,d);add("waves."+s.type,active?1:0);
            add("xp."+s.type,k*2+(active?10:0)+Math.floor(dmg/200)-Math.floor((s.savedDamage||0)/200));
            s.savedKills=kills;s.savedDamage=dmg;
        }
        for(const [id,n] of Object.entries(run.seen))add("seen."+id,n);
        add("boss.all",run.boss);add("wins.all",win?1:0);
        if(win&&run.polar&&!northPole.complete(run.polar,run.file.stats))add(northPole.key(run.polar),1);
        if(run.best>(run.file.stats["streak.all"]||0))add("streak.all",run.best);
        run.boss=0;run.seen={};
        save(run.file,patch);
    }
    function finish(){if(run){checkpoint();run.finished=true;}}
    function report(){
        const rows=new Map();
        for(const s of run.units){
            const r=rows.get(s.type)||{type:s.type,damage:0,kills:0,n:0};
            r.damage+=s.damageDealt||0;r.kills+=s.kills||0;r.n++;rows.set(s.type,r);
        }
        if(run.support)rows.set("field",{type:"field",n:1,damage:run.support,kills:run.fieldKills||0});
        return [...rows.values()].sort((a,b)=>b.damage-a.damage);
    }
    return {start,deploy,preview,defeat,checkpoint,finish,report,sync,status,tick,
        support(n,kill){run.support+=n;if(kill)run.fieldKills=(run.fieldKills||0)+1;},
        equip(key,n){
            const patch={[key]:n};
            if(n&&key==="outfit.base_frame")patch["outfit.base_frost"]=0;
            if(n&&key==="outfit.base_frost")patch["outfit.base_frame"]=0;
            save(file(),patch);
        },get stats(){return file().stats;},
        get rate(){return rate;},get seconds(){return clock;},get best(){return run?.best||0;}};
})();
