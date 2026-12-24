// Presentation and controls only. The v0.90 game owns combat, currency and timing.
const fieldUI = (() => {
    const byId = id => document.getElementById(id);
    const book = byId("handbook");
    const settingsKey = "wastelandDefense.fieldOptions.v1";
    const options = {tactical:true,splatter:true,music:true, routeAssist:true, damageReadout:true, quietFx:matchMedia("(prefers-reduced-motion: reduce)").matches};
    try {
        const saved = JSON.parse(localStorage.getItem(settingsKey));
        for (const key in options) if (typeof saved?.[key] === "boolean") options[key] = saved[key];
    } catch { /* Settings are optional. */ }
    for(const key in options){
        const input = byId(key);
        input.checked = options[key];
        input.onchange = () => {
            options[key] = input.checked;
            document.body.classList.toggle("lowMotion",options.quietFx);
            try { localStorage.setItem(settingsKey,JSON.stringify(options)); } catch {}
        };
    }
    document.body.classList.toggle("lowMotion",options.quietFx);
    byId("audioPref").onchange = e => setGameAudioMuted(!e.target.checked);
    function safePause(){
        if(!gameRunning) return;
        if(waveRunning && !gamePaused) byId("pauseButton").click();
        if(autoStartWaves && awaitingNextWave) setAutoStartWaves(false);
        previousTime = 0;
    }
    byId("helpButton").onclick = () => {
        safePause();
        byId("audioPref").checked = !gameAudioMuted;
        book.showModal();
    };
    document.addEventListener("visibilitychange",()=>{ if(document.hidden) safePause(); });
    document.addEventListener("keydown",event=>{
        if(event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || book.open || byId("outpost").open ||
           event.target.closest("input,textarea,select,[contenteditable=true]") ||
           byId("restartConfirm").offsetWidth || byId("returnMenuConfirm").offsetWidth) return;
        const key = event.key.toLowerCase();
        if(!gameRunning || !byId("battleStation").offsetWidth) return;
        if(byId("storyDialogue").offsetWidth){
            if([" ","enter"].includes(key)){
                event.preventDefault();
                if(!event.repeat) byId("dialogueContinue").click();
            }
            return;
        }
        if(key===" " && event.target.matches("button:focus-visible") && event.target.matches(":not(#pauseButton,#startWaveButton)")) return;
        const shortcuts = {
            " ":waveRunning?"pauseButton":"startWaveButton",
            "f":"speedButton","escape":"cancelPlacementButton",
            "m":"moveSurvivorButton","u":"upgradeSurvivorButton"
        };
        const button = /^[1-6]$/.test(key) ? byId("inGameSurvivorList").children[Number(key)-1] : byId(shortcuts[key]);
        if(!button || button.disabled || (!button.offsetWidth && key!=="escape"))return;
        event.preventDefault();
        if(!event.repeat)button.click();
    });
    const bossGauge = byId("bossGauge");
    const bossText = bossGauge.querySelector("b");
    const bossHealth = bossGauge.querySelector("progress");
    const pauseTag = document.querySelector(".pauseTag");
    const label = document.querySelector("#wavePreview .wave-preview-header span");
    const setText = (id,value) => {
        const node=byId(id);
        if(node.textContent!==value) node.textContent=value;
    };
    let lastTick=0, lastPhase="", lastFraction=-1;
    function reset(){
        const region=campaignSeries;
        setText("regionName",campaignSeriesCards[region][currentLevel-1][0]);
        setText("runMode",northPole.active()?"NORTH POLE / "+currentLevel+" OF "+operations.polar.length:
            gameMode==="daily" ? "DAILY / "+activeDailyChallenge.contract.title.toUpperCase() : gameMode.toUpperCase());
        setText("fieldNote","Choose a survivor, then place them off the road.");
        byId("battleStation").classList.toggle("inferno",region==="underworld");
        lastPhase="";
        lastTick=0;
        window.scrollTo(0,0);
    }
    function update(){
        const now=performance.now();
        const phase=gamePaused?"PAUSED":waveRunning?"IN COMBAT":"PREPARATION";
        if(lastPhase===phase && now-lastTick<100)return;
        lastTick=now;
        lastPhase=phase;
        if(gameMode==="daily"&&activeDailyChallenge)dailyOps.update(activeDailyChallenge,currentWave);
        pauseTag.hidden=!gamePaused;
        const boss = enemies.find(enemy=>enemy.isWaveBoss || enemy.isMiniBoss);
        bossGauge.hidden = !boss;
        if(boss){
            const name = (boss.isWaveBoss ? "BOSS" : "MINI-BOSS")+" / "+enemyLabels[boss.type]+" \u00b7 "+Math.ceil(boss.health)+" HP";
            if(bossText.textContent !== name)bossText.textContent=name;
            bossHealth.value=100*boss.health/boss.maxHealth;
        }
        const station=byId("battleStation");
        station.classList.toggle("fighting",waveRunning);
        station.classList.toggle("critical",playerHealth<=30);
        const header=waveRunning?"CURRENT WAVE":"NEXT WAVE";
        if(label.textContent!==header)label.textContent=header;
        setText("progressTitle",phase);
        setText("runKills",totalEnemiesDefeated+" DEFEATED");
        let fraction=0;
        if(waveRunning){
            const total=enemyGroups.reduce((n,g)=>n+g.count,0);
            const queued=enemyGroups.reduce((n,g,i)=>i>currentGroupIndex?n+g.count:n,enemiesToSpawn);
            fraction=1-queued/Math.max(1,total);
            setText("liveCount",enemies.length+" ON ROAD");
            setText("groupCount",groupDelayStarted?"NEXT GROUP IN "+Math.ceil(Math.max(0,spawnTimer))+"s":queued+" INCOMING");
        }else{
            setText("liveCount",survivors.length+" DEPLOYED");
            setText("groupCount",currentWave===1?"FIRST WAVE":"WAVE "+(currentWave-1)+" CLEAR");
        }
        if(lastFraction!==fraction){
            byId("progressFill").style.transform="scaleX("+fraction+")";
            lastFraction=fraction;
        }
    }
    function preview(){
        const moving=moveMode && inspectedSurvivor;
        const type=moving?moving.type:selectedSurvivor;
        if(!type||!mouseOnCanvas||!gameRunning)return null;
        const reason=isOutsideSurvivorPlacementBounds(mouseX,mouseY)?"Too close to edge":
            isSurvivorFootprintOnRoad(mouseX,mouseY)?"Keep the road clear":
            survivors.some(s=>s!==moving && Math.hypot(s.x-mouseX,s.y-mouseY)<survivorPlacementMinimumDistance)?"Too close to squad":
            !moving && scrap<survivorCosts[type]?"Need more scrap":"";
        return {x:mouseX,y:mouseY,type,range:getSurvivorStats(moving||ledger.preview(type)).range,reason};
    }
    function route(){
        const ghost=preview();
        const unit=ghost || inspectedSurvivor;
        ctx.save();
        if(unit && unit.type!=="noah" && !unit.reason){
            ctx.save();
            ctx.beginPath();
            ctx.arc(unit.x,unit.y,ghost?ghost.range:getSurvivorStats(unit).range,0,Math.PI*2);
            ctx.clip();
            ctx.beginPath();
            roadPoints.forEach(p=>ctx.lineTo(p.x,p.y));
            ctx.lineJoin="round";
            ctx.lineWidth=36;ctx.strokeStyle="rgba(255,188,61,.35)";ctx.stroke();
            ctx.lineWidth=4;ctx.strokeStyle="#ffdf80";ctx.stroke();
            ctx.restore();
        }
        if(options.routeAssist){
            for(let i=1;i<roadPoints.length;i++){
                const a=roadPoints[i-1],b=roadPoints[i];
                const length=Math.hypot(b.x-a.x,b.y-a.y);
                ctx.save();
                ctx.translate(a.x,a.y);
                ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
                ctx.globalAlpha=waveRunning ? .35 : .82;
                for(let x=length/2;x<length-18;x+=130){
                    ctx.beginPath();ctx.moveTo(x-4,-7);ctx.lineTo(x+3,0);ctx.lineTo(x-4,7);
                    ctx.lineWidth=5;ctx.strokeStyle="#493327";ctx.stroke();
                    ctx.lineWidth=2;ctx.strokeStyle="#ffe2a4";ctx.stroke();
                }
                ctx.restore();
            }
            const tag=(p,text,color)=>{
                const x=Math.max(3,Math.min(901,p.x-28)),y=Math.max(3,Math.min(513,p.y-12));
                ctx.fillStyle="#19161df2";ctx.fillRect(x,y,56,24);
                ctx.fillStyle=color;ctx.fillRect(x,y,3,24);
                ctx.font="bold 13px Consolas,monospace";ctx.textAlign="center";ctx.fillText(text,x+29,y+16);
            };
            tag(roadPoints[0],"IN >>","#ff8864");tag(roadPoints[roadPoints.length-1],"EXIT","#89ead6");
        }
        ctx.restore();
    }
    function warning(){
        const ghost=preview();
        if(!ghost?.reason)return;
        ctx.save();
        ctx.font="bold 14px Consolas,monospace";
        const w=ctx.measureText(ghost.reason).width+20;
        const x=Math.max(4,Math.min(956-w,mouseX-w/2)),y=mouseY<66?mouseY+32:mouseY-60;
        ctx.fillStyle="#381a25";ctx.fillRect(x,y,w,25);ctx.fillStyle="#ffb49f";ctx.fillText(ghost.reason,x+10,y+17);
        ctx.restore();
    }
    return {reset,update,route,warning,options};
})();
