// Ten seconds against one stationary target, independent of the combat clock.
const practiceRange=(()=>{
    let generation=0;
    function stop(){generation++;}
    const setups=[["stock","Stock"],["optic","Optic"],["feed","Fast feed"]];
    function equipped(type){
        return type==="noah"?"stock":setups[ledger.stats["mod."+type]]?.[0]||"stock";
    }
    function sample(id,level,foe,attachment="stock"){
        const unit={type:id==="noah"?"mason":id,upgradeLevel:id==="noah"?0:level,
            attachment:id==="noah"?"stock":attachment};
        const stats=tactics.tuneLoadout(getSurvivorStats(unit,true),unit),profile=getEnemyProfile(foe);
        const kind=getSurvivorDamageType(unit);
        const pierce=["mason","brady","cody"].includes(unit.type)||(id==="james"&&level===3);
        const armor=profile.isArmored?(pierce ? .86 : profile.armorMultiplier||.58):1;
        const boost=id==="noah"?1+getNoahDamageBuffPercent({upgradeLevel:level})/100:1;
        const multiplier=getEnemyDamageMultiplier({type:foe},kind);
        const repeat=getCustomAttackProfile(unit)?.repeat?.(unit.upgradeLevel)||1;
        const perHit=multiplier>0?Math.max(1,stats.damage*boost*multiplier*armor):0;
        return {unit,stats,profile,perHit,repeat,kind,boost};
    }
    function open(parent,node,btn,initialType){
        const controls=node(parent,"div",undefined,"benchControls");
        function choose(label,options){
            const holder=node(controls,"label");node(holder,"small",label);
            const select=node(holder,"select");
            for(const [key,title] of options)node(select,"option",title).value=key;
            select.value=options[0][0];
            select.onchange=reset;
            return select;
        }
        const who=choose("Survivor",Object.entries(survivorDetails).map(([id,s])=>[id,s.name]));
        if(initialType&&survivorDetails[initialType])who.value=initialType;
        const tier=choose("Upgrade",["Base","Level 1","Level 2","Level 3"].map((n,i)=>[String(i),n]));
        const mod=choose("Attachment",setups);
        const target=choose("Target",["mutantman","wastelandcow","hollow","heavymutant","mutantsnake","underworldBat"]
            .map(id=>[id,enemyLabels[id]]));
        const canvas=node(parent,"canvas",undefined,"rangeScene");
        canvas.width=352;canvas.height=88;canvas.setAttribute("aria-label","Firing lane and practice target");
        const g=canvas.getContext("2d");g.imageSmoothingEnabled=false;
        const meters=node(parent,"div",undefined,"wdStats");
        const numbers=["Hit","Interval","Total damage","Test DPS"].map(label=>{
            const m=node(meters,"div",undefined,"wdStat");node(m,"small",label);return node(m,"strong");
        });
        const line=node(parent,"div",undefined,"rangeLine");
        const start=btn(line,"Run 10s test",()=>run(true));
        btn(line,"Reset",reset);
        const status=node(line,"strong");status.setAttribute("role","status");
        const info=node(parent,"p");
        node(parent,"p","Starts with your equipped attachment. Changes here only affect practice. Damage counts direct hits on one target and excludes burn, splash, weather and squad bonuses.");
        const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
        const format=n=>Number(n.toFixed(2)).toLocaleString();
        function run(active){
            const ticket=++generation,id=who.value,level=Number(tier.value),foe=target.value;
            const {unit,stats,profile,perHit,repeat,kind,boost}=sample(id,level,foe,mod.value);
            const idle=getSurvivorImage(unit.type),poses=survivorCombatPoseConfig[unit.type];
            const gear={...unit,outfit:ledger.stats["outfit."+unit.type]||0};
            const melee=kind==="melee"||kind==="blunt";
            const lane=melee?115:277;
            const begin=performance.now();
            start.textContent=active?"Restart test":"Run 10s test";
            info.textContent=(id==="noah"?"Noah supports a base Mason · +"+Math.round(100*(boost-1))+"% damage":
                survivorDetails[id].name+" · "+kind+" · "+stats.range+" range")+
                " · "+repeat+" hit"+(repeat===1?"":"s")+" per attack";
            numbers[0].textContent=format(perHit);
            numbers[1].textContent=format(stats.fireRate)+"s";
            function paint(now){
                if(ticket!==generation)return;
                const t=active?Math.min(10,Math.max(0,(now-begin)/1000)):0;
                const shots=active?1+Math.floor(Math.min(t,9.999999)/stats.fireRate):0;
                const total=shots*perHit*repeat;
                numbers[2].textContent=format(total);
                numbers[3].textContent=t>=1?format(total/t):"—";
                const age=t-(shots-1)*stats.fireRate;
                const firing=active&&t<10&&age<.12&&!fieldUI.options.quietFx;
                const image=firing?poses?.shootImage:active&&t<10?poses?.aimImage:idle;
                const sprite=image?.naturalWidth?image:idle;
                rect(0,0,352,88,"#302b30");rect(0,51,352,37,"#645246");
                for(let x=0;x<352;x+=22){
                    rect(x,0,2,51,"#201f25");rect(x+2,0,1,51,"#534144");
                    rect(x,49,20,3,"#18171d");rect(x,50,6,2,"#db9845");
                    rect(x+9,78,12,2,"#a7845a");
                }
                for(const x of [19,153,285]){
                    rect(x,1,37,6,"#17151c");rect(x+3,4,31,3,"#ffdc97");
                    rect(x-4,7,45,19,"#ffc26610");
                }
                const x=firing?(melee?65:48):51;
                rect(x-17,68,34,4,"#312928");rect(lane-19,68,38,4,"#312928");
                if(sprite?.naturalWidth){
                    g.drawImage(tidewatch.sprite(gear,sprite),x-32,7,64,64);
                    fieldArt.gear(gear,sprite,x,7,g);
                }
                if(id==="noah"){
                    const medic=getSurvivorImage("noah");
                    if(medic?.naturalWidth)g.drawImage(medic,0,28,40,40);
                }
                if(profile.image.naturalWidth){
                    const frame=fieldArt.enemyFrame({type:foe,direction:"west"},profile.image,0);
                    const h=profile.spriteHeight,w=profile.spriteWidth;
                    g.drawImage(frame,lane-w/2+(firing?2:0),69-h*profile.spriteBottomRatio,w,h);
                }
                if(firing){
                    rect(x+23,39,lane-x-23,1,fieldArt.pigments[unit.type]||"#ffb843");
                    for(let i=-2;i<=2;i++)rect(lane+i*5,37+i*i*3,3,3,"#ffdb78");
                }
                const message=!active?"Ready":t===10?"Complete · "+shots+" attacks":Math.ceil(10-t)+"s remaining";
                if(status.textContent!==message)status.textContent=message;
                if(t===10)start.textContent="Run again";
                if(active&&t<10)requestAnimationFrame(paint);
            }
            paint(begin);
            if(!active)for(const img of [idle,profile.image])if(!img.complete)img.addEventListener("load",()=>paint(begin),{once:true});
        }
        function reset(){run(false);}
        who.onchange=()=>{
            mod.value=equipped(who.value);
            mod.disabled=who.value==="noah";
            reset();
        };
        who.onchange();
    }
    return {open,stop,sample,equipped,setups};
})();
