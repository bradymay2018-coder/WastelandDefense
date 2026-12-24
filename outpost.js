// Career, combat reports and the upgrade workbench share one keyboard-friendly dialog.
const armory=(()=>{
    const id=s=>document.getElementById(s), modal=id("outpost"), content=id("outpostContent"), tabs=id("outpostTabs");
    const fmt=n=>Math.round(n||0).toLocaleString("en");
    const name=type=>survivorDetails[type]?.name||type;
    const outfits=["Original","Tidewatch","Sunfall"];
    const levels=[0,100,300,650,1200,2000];
    let resume=false,auto=false,selection="",last="",page="",stance=0;
    function node(parent,tag,text,cls){
        const el=document.createElement(tag);
        if(text!==undefined)el.textContent=text;
        if(cls)el.className=cls;
        parent.append(el);return el;
    }
    function btn(parent,title,action,active=false){
        const el=node(parent,"button",title);el.onclick=action;
        if(active)el.classList.add("chosen");
        return el;
    }
    function head(title,kicker){
        practiceRange.stop();
        id("outpostTitle").textContent=title;
        id("outpostKicker").textContent=kicker;
        id("syncState").textContent=ledger.status();
        content.replaceChildren();tabs.replaceChildren();
        if(!modal.open){
            resume=gameRunning&&waveRunning&&!gamePaused;
            auto=gameRunning&&autoStartWaves&&awaitingNextWave;
            if(resume)id("pauseButton").click();
            if(auto)cancelAutoStartWave();
            modal.showModal();
        }
        content.scrollTop=0;
    }
    function stat(parent,label,value){
        const el=node(parent,"div",undefined,"wdStat");
        node(el,"small",label);node(el,"strong",value);return el;
    }
    function portrait(parent,type){
        const image=node(parent,"img");image.src=getSurvivorPortraitSource(type);image.alt=name(type);
    }
    function crew(){
        const stats=ledger.stats;
        const people=getSortedRosterEntries({unlockedOnly:false}).filter(([type,s])=>s.unlocked||campaignStarterSurvivorIds.includes(type)||stats["xp."+type]);
        if(!people.some(([type])=>type===selection))selection=people[0]?.[0]||"mason";
        const layout=node(content,"div",undefined,"careerLayout");
        const list=node(layout,"div",undefined,"personList");
        const detail=node(layout,"section",undefined,"wdSheet");
        const show=type=>{
            if(selection!==type)stance=0;
            selection=type;detail.replaceChildren();
            for(const b of list.children){
                b.classList.toggle("chosen",b.dataset.unit===type);
                b.setAttribute("aria-pressed",String(b.dataset.unit===type));
            }
            const s=ledger.stats, xp=s["xp."+type]||0;
            const rank=levels.filter(t=>xp>=t).length;
            const banner=node(detail,"div",undefined,"wdBanner");
            const preview=node(banner,"canvas");
            preview.width=preview.height=72;
            preview.setAttribute("aria-label",name(type)+" outfit preview");
            const idle=getSurvivorImage(type),poses=survivorCombatPoseConfig[type];
            const images=poses?[idle,poses.aimImage,poses.shootImage]:[idle];
            if(!images[stance])stance=0;
            const identity=node(banner,"div");node(identity,"small","MASTERY  /  "+rank);
            node(identity,"h3",name(type));
            const poseRow=node(identity,"div",undefined,"poseRow");
            const paint=()=>{
                const model=images[stance];
                for(const [i,b] of Array.from(poseRow.children).entries()){
                    b.setAttribute("aria-pressed",String(stance===i));
                    b.classList.toggle("chosen",stance===i);
                }
                if(!model?.naturalWidth){
                    if(!model?.complete)model?.addEventListener("load",paint,{once:true});
                    return;
                }
                const g=preview.getContext("2d");
                g.clearRect(0,0,72,72);
                g.imageSmoothingEnabled=false;
                const unit={type,outfit:s["outfit."+type],attachment:practiceRange.equipped(type)};
                g.drawImage(tidewatch.sprite(unit,model),4,4,64,64);
                fieldArt.gear(unit,model,36,4,g);
                preview.setAttribute("aria-label",name(type)+" / "+["Idle","Aim","Fire"][stance]+" / "+unit.attachment);
            };
            if(poses)["Idle","Aim","Fire"].forEach((label,i)=>btn(poseRow,label,()=>{stance=i;paint();}));
            paint();
            const change=(key,i)=>{
                if((s[key]||0)===i)return;
                const scroll=content.scrollTop;
                ledger.equip(key,i);show(type);
                content.scrollTop=scroll;
                detail.querySelectorAll(key.startsWith("mod.")?".modChoices button":".skinChoices button")[i]?.focus({preventScroll:true});
            };
            const partner=tactics.partners[type];
            if(partner)node(identity,"p","Pair with "+name(partner)+" within 155 px for +6% attack damage.");
            const progress=node(detail,"progress");progress.max=levels[rank]||xp||1;progress.value=xp;
            node(detail,"small",fmt(xp)+" XP  /  "+(levels[rank]?fmt(levels[rank])+" NEXT RANK":"MASTERED"));
            const counts=node(detail,"div",undefined,"wdStats");
            for(const [key,label] of [["damage","Damage"],["kills","Kills"],["waves","Waves"],["deploy","Deployed"]])
                stat(counts,label,fmt(s[key+"."+type]));
            node(detail,"h4","Outfit");
            const skins=node(detail,"div",undefined,"choices skinChoices");
            outfits.forEach((o,i)=>{
                const unlock=[0,100,650][i],locked=xp<unlock;
                const b=btn(skins,o+(locked?" / "+unlock+" XP":""),()=>change("outfit."+type,i),i===(s["outfit."+type]||0));
                b.disabled=locked;
            });
            if(type!=="noah"){
                node(detail,"h4","Weapon setup / tactical runs");
                const rack=node(detail,"div",undefined,"choices modChoices");
                practiceRange.setups.forEach(([,m],i)=>btn(rack,m,()=>change("mod."+type,i),i===(s["mod."+type]||0)));
                node(detail,"p",["Standard handling.","+9% range, 5.5% longer between attacks.","7% less time between attacks, 6% shorter range."][s["mod."+type]||0]);
            }
            btn(detail,"Test "+name(type)+" in range",()=>career("Range"));
            node(detail,"p","Earn 10 XP per wave held, 2 per kill and 1 per 200 damage. Sandbox is practice only.");
        };
        for(const [type] of people){
            const b=btn(list,"",()=>show(type));b.dataset.unit=type;
            portrait(b,type);node(b,"span",name(type));
        }
        show(selection);
    }
    function intel(){
        const grid=node(content,"div",undefined,"foeGrid");
        for(const [type,p] of Object.entries(enemyProfiles)){
            const card=node(grid,"article",undefined,"wdSheet");
            const canvas=node(card,"canvas");canvas.width=64;canvas.height=64;
            const paint=()=>{
                const img=fieldArt.enemyFrame({type},p.image,0),g=canvas.getContext("2d");
                g.imageSmoothingEnabled=false;
                const w=img.height===64?32:64;
                g.drawImage(img,32-w/2,0,w,64);
            };
            if(p.image.complete&&p.image.naturalWidth)paint();
            else p.image.addEventListener("load",paint,{once:true});
            node(card,"small",fmt(ledger.stats["seen."+type])+" DEFEATED");
            node(card,"h4",enemyLabels[type]);node(card,"p",enemyDescriptions[type]);
            node(card,"small",p.baseHealth+" BASE HP   /   "+p.speed+" SPEED");
            const weak=Object.entries(p.weaknesses||{}).map(([id,v])=>id+" x"+v);
            if(weak.length)node(card,"p","Weak to "+weak.join(", "));
        }
    }
    function honors(){decorations.render(content,node,btn);}
    function cabinet(){
        const shelf=node(content,"div",undefined,"cupShelf");
        const records=[...playerTrophyRecords,...playerDailyTrophyRecords];
        for(const [index,material] of ["Gold","Silver","Bronze"].entries()){
            const place=index+1;
            const cups=records.filter(r=>Number(r.place)===place);
            const plinth=node(shelf,"div",undefined,"plinth"+(cups.length?"":" vacant"));
            plinth.append(createTrophyIcon(place));
            node(plinth,"b",material+" × "+cups.length);
            const daily=cups.filter(r=>r.challenge_date).length;
            node(plinth,"small",(cups.length-daily)+" Endless · "+daily+" Daily");
        }
        if(!records.length){
            node(content,"p",supabaseUser?"Finish in the top three on an Endless map or Daily Challenge to display your first trophy."
                :"Sign in to see your leaderboard trophies. You can earn career awards as a guest.");
        }
        for(const r of records){
            const card=node(content,"div",undefined,"cupRow");
            card.append(createTrophyIcon(Number(r.place)));
            node(card,"strong",r.challenge_date?"Daily · "+r.challenge_date:leaderboardMapNames[r.map_id]);
            node(card,"small",String(r.earned_at||"").slice(0,10));
        }
    }
    function career(tab="Crew"){
        page=tab;
        head(tab==="Range"?"Shooting range":tab==="Trophies"?"Trophy cabinet":"Career","SAFEHOUSE  /  "+tab.toUpperCase());
        const pages={Crew:crew,Bestiary:intel,Achievements:honors,Trophies:cabinet,Range:()=>practiceRange.open(content,node,btn,selection)};
        for(const label in pages)btn(tabs,label,()=>career(label),label===tab);
        pages[tab]();
    }
    function report(){
        page="report";head("Damage report",gameRunning?"FIELD REPORT  /  PAUSED":"AFTER ACTION  /  SQUAD");
        const rows=ledger.report(),sum=rows.reduce((a,b)=>a+b.damage,0);
        const data=node(content,"div",undefined,"wdStats");
        stat(data,"Damage",fmt(sum));stat(data,"Avg DPS",fmt(sum/Math.max(1,ledger.seconds)));
        stat(data,"Kills",fmt(totalEnemiesDefeated));stat(data,"Best streak",ledger.best);
        if(!rows.length)node(content,"p","Deploy a survivor to start recording combat.");
        for(const r of rows){
            const row=node(content,"article",undefined,"reportRow");
            const pct=sum?100*r.damage/sum:0;
            node(row,"b",r.type==="field"?"Field orders":name(r.type)+(r.n>1?" x"+r.n:""));
            node(row,"span",fmt(r.damage)+" DMG");node(row,"span",r.kills+" KILLS");node(row,"small",pct.toFixed(1)+"%");
            const bar=node(row,"div");bar.style.width=pct+"%";bar.style.background=fieldArt.pigments[r.type]||"#f6c360";
        }
        node(content,"p","Totals include sold survivors. Average DPS uses combat time. Support damage is credited to the attacker.");
    }
    function upgrade(s){
        if(!gameRunning||!s||!survivors.includes(s))return;
        const level=getSurvivorUpgradeLevel(s);if(level>=3)return;
        const cost=getSurvivorUpgradeCost(s.type,level+1);
        page="upgrade";head(name(s.type)+" / Level "+(level+1),"WORKBENCH  /  "+scrap+" SCRAP");
        const branch=tactics.enabled&&!level;
        node(content,"p",branch?"Choose a path for this deployment. Future upgrades build on your choice.":"Compare the next upgrade with your current equipment.");
        const grid=node(content,"div",undefined,"compareGrid");
        const support=s.type==="noah";
        for(const path of branch?["power","reach"]:[s.path||"standard"]){
            const card=node(grid,"section",undefined,"wdSheet"),next={...s,path,upgradeLevel:level+1};
            node(card,"small",path.toUpperCase()+"  /  "+(level===2?"SIGNATURE":"TIER "+(level+1)));
            node(card,"h3",path==="power"?(support?"Stronger aura":"Heavy load"):path==="reach"?"Extended reach":id("survivorUpgradeLabel").textContent);
            const from=getSurvivorStats(s),to=getSurvivorStats(next);
            const line=(label,a,b)=>{
                const row=node(card,"div",undefined,"wdLine");
                node(row,"span",label);node(row,"b",a+" \u2192 "+b);
            };
            if(!support){
                line("Hit",from.damage,to.damage);
                line("Interval",from.fireRate.toFixed(2)+"s",to.fireRate.toFixed(2)+"s");
                line("Est. DPS",getSurvivorDps(s),getSurvivorDps(next));
            }else line("Aura",getNoahDamageBuffPercent(s)+"%",getNoahDamageBuffPercent(next)+"%");
            line("Range",from.range,to.range);
            if(level===2)node(card,"p",id("upgradeSurvivorButton").title);
            const buy=btn(card,"UPGRADE / "+cost+" SCRAP",()=>{commitUpgrade(s,path);modal.close();});
            buy.disabled=scrap<cost;
        }
    }
    function route(){
        const host=id("campaignRoute");
        host.hidden=gameMode!=="campaign";host.replaceChildren();
        if(host.hidden)return;
        const trail=node(host,"div",undefined,"trail"),readout=node(host,"div",undefined,"routeIntel");
        const terrain=node(trail,"canvas");terrain.width=650;terrain.height=94;
        const g=terrain.getContext("2d");
        const count=operations[campaignSeries].length;
        const pin=i=>[51+550*i/(count-1),[59,33,54,30,60,35][i]];
        for(let i=0;i<220;i++){
            g.fillStyle=i%2?"#ada37d12":"#ffdca20d";
            g.fillRect(i*73%650,i*19%94,3+i%9,2+i%7);
        }
        g.strokeStyle="#b89969";g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();
        for(let i=0;i<count;i++)g.lineTo(...pin(i));
        g.stroke();
        function reveal(i){
            const level=i+1,record=missionLog.best(campaignSeries,level);
            readout.replaceChildren();
            node(readout,"small","0"+level+" / "+record.stars+" OF 3 STARS");
            node(readout,"strong",campaignSeriesCards[campaignSeries][i][0]);
            node(readout,"span",operations[campaignSeries][i].award);
        }
        for(let i=0;i<count;i++){
            const b=btn(trail,String(i+1),()=>id("level"+(i+1)+"Button").click(),missionLog.best(campaignSeries,i+1).stars>0);
            b.disabled=northPole.active()&&!northPole.allowed(i+1);
            b.style.left=pin(i)[0]/6.5+"%";b.style.top=pin(i)[1]/.94+"%";
            b.onfocus=b.onmouseenter=()=>reveal(i);b.title=campaignSeriesCards[campaignSeries][i][0];
        }
        reveal(Math.max(0,operations[campaignSeries].findIndex((_,i)=>!missionLog.best(campaignSeries,i+1).stars)));
    }
    function update(){
        const active=tactics.enabled, unit=inspectedSurvivor;
        const message=active?unit&&tactics.partners[unit.type]?
            (unit.paired?"Linked +6% / ":"Partner / ")+name(tactics.partners[unit.type]):
            tactics.drop?"Tap crate for supplies":tactics.conditionName+" / "+tactics.hint:"Classic rules";
        const dps=waveRunning?ledger.rate:0;
        const key=[message,dps,tactics.mines,tactics.strikes,tactics.command,!!tactics.pending,gamePaused,waveRunning].join("|");
        if(last===key)return;
        last=key;
        id("dpsMeter").textContent=fmt(dps)+" DPS";
        id("orderWeather").textContent=message;
        for(const [button,kind,n] of [["mineOrder","mine",tactics.mines],["airOrder","strike",tactics.strikes]]){
            const b=id(button);b.hidden=!active;b.disabled=!n||gamePaused||!!tactics.pending||(kind==="strike"&&!waveRunning);
            b.textContent=kind.toUpperCase()+" "+n;b.classList.toggle("chosen",kind===tactics.command);
        }
    }
    function bind(){
        id("careerButton").onclick=()=>{career();ledger.sync();};
        id("cabinetButton").onclick=async()=>{
            career("Trophies");
            if(supabaseUser&&supabaseClient){
                try{await refreshPlayerTrophies(supabaseClient);}
                catch{if(page==="Trophies")node(content,"p","Offline. Showing the last available trophies.");return;}
                if(modal.open&&page==="Trophies"){content.replaceChildren();cabinet();}
            }
        };
        id("honorsButton").onclick=()=>{career("Achievements");ledger.sync();};
        id("rangeButton").onclick=()=>career("Range");
        id("outpostClose").onclick=()=>modal.close();
        modal.addEventListener("close",()=>{
            practiceRange.stop();
            if(!document.hidden&&resume&&gameRunning&&gamePaused&&waveRunning)id("pauseButton").click();
            if(auto&&!document.hidden)scheduleAutoStartWave();
            resume=auto=false;page="";
        });
        document.querySelectorAll(".openReport").forEach(b=>b.onclick=report);
        id("dpsMeter").onclick=report;
        id("mineOrder").onclick=()=>tactics.arm("mine");
        id("airOrder").onclick=()=>tactics.arm("strike");
        id("cancelPlacementButton").addEventListener("click",tactics.cancel);
        id("inGameSurvivorList").addEventListener("click",tactics.cancel);
        canvas.addEventListener("contextmenu",tactics.cancel);
        canvas.addEventListener("click",event=>{
            const r=canvas.getBoundingClientRect();
            if(tactics.click((event.clientX-r.left)*960/r.width,(event.clientY-r.top)*540/r.height)){
                event.stopImmediatePropagation();event.preventDefault();
            }
        },true);
    }
    return {bind,update,upgrade,route,inspect(type){selection=type;stance=0;career();},refresh(){
        if(!modal.open)return;
        if(page==="Achievements"){
            const scroll=content.scrollTop;
            const focused=Array.from(content.querySelectorAll(".medal button")).indexOf(document.activeElement);
            honors();content.scrollTop=scroll;
            content.querySelectorAll(".medal button")[focused]?.focus({preventScroll:true});
        }else if(page==="Crew"||page==="Bestiary"){
            const scroll=content.scrollTop,list=content.querySelector(".personList");
            const top=list?.scrollTop,left=list?.scrollLeft;
            const focus=Array.from(content.querySelectorAll("button")).indexOf(document.activeElement);
            content.replaceChildren();
            if(page==="Crew")crew();else intel();
            const next=content.querySelector(".personList");
            if(next&&list){next.scrollTop=top;next.scrollLeft=left;}
            content.scrollTop=scroll;
            content.querySelectorAll("button")[focus]?.focus({preventScroll:true});
        }
    }};
})();
