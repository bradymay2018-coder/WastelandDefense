// Unlocks are derived from the same cumulative career totals on every device.
// Each cosmetic slot uses the existing 0 / 1 / 2 outfit selection format.
const decorations=(()=>{
    const awards=[
        ["First watch","Deployments","deploy",1,"crest",1,"Ranger star"],
        ["Road cleaner","Hostiles defeated","seen",100,"dye",1,"Sea glass banner"],
        ["Deadeye","Best kill streak","streak.all",10,"frame",1,"Brass portrait frame"],
        ["Home safe","Operations won","wins.all",3,"title",1,"Roadwarden title"],
        ["Heavy metal","Bosses defeated","boss.all",5,"cut",1,"Forked pennant"],
        ["Old guard","Combined crew XP","xp",3000,"lamp",1,"Harbor lights"],
        ["Scavenger","Enemy types defeated","species",14,"crest",2,"Twin bolts"],
        ["Burning road","Total damage","damage",250000,"dye",2,"Ember banner"],
        ["Crossfire","Best kill streak","streak.all",25,"frame",2,"Jade portrait frame"],
        ["Fortress","Operations won","wins.all",25,"lamp",2,"Reactor lights"],
        ["Warlord","Bosses defeated","boss.all",50,"cut",2,"Siege standard"],
        ["Last light","Hostiles defeated","seen",10000,"title",2,"Wasteland legend title"]
    ];
    const slot=k=>"outfit.base_"+k;
    function list(stats){
        const totals={species:0};
        for(const [key,n] of Object.entries(stats)){
            const family=key.split(".")[0];
            totals[family]=(totals[family]||0)+n;
            if(family==="seen"&&n>0)totals.species++;
        }
        return awards.map(([title,metric,key,goal,part,value,prize])=>{
            const progress=(key.includes(".")?stats[key]:totals[key])||0;
            return {title,metric,goal,part,value,prize,progress,earned:progress>=goal};
        });
    }
    let lastFile,signature="",style={};
    function look(){
        const stats=ledger.stats;
        const key=awards.map(a=>stats[slot(a[4])]||0).join("")+(stats[northPole.frameKey]||0);
        if(stats!==lastFile||signature!==key){
            lastFile=stats;signature=key;style={};
            for(const a of list(stats)){
                if(a.earned&&stats[slot(a.part)]===a.value)style[a.part]=a.value;
            }
            style.titleText=["","Roadwarden","Wasteland Legend"][style.title||0];
            style.light=["#ffb356","#6dddf2","#abeb6b"][style.lamp||0];
            style.color=["#efa93d","#49c7bb","#f26943"][style.dye||0];
            if(stats[northPole.frameKey]&&northPole.earned(stats))style.frame=3;
            document.body.dataset.careerFrame=String(style.frame||0);
            for(const id of ["watchTitle","profileHonor"]){
                const el=document.getElementById(id);
                el.textContent=style.titleText;el.hidden=!style.titleText;
            }
        }
        return style;
    }
    function flag(g,x,y,unit=1,phase=0,art=look()){
        const color=art.color;
        const icon=[
            ["00100","01110","11111","01110","00100"],
            ["0001000","0011100","1111111","0111110","0011100","0110110","0100010"],
            ["0110011","1100110","1110111","0100010","1000100"]
        ][art.crest||0];
        const pixel=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
        g.save();g.translate(x,y);g.scale(unit,unit);
        for(let i=0;i<26;i++){
            const dy=Math.round(Math.sin(i*.32+phase)*i/16);
            const h=art.cut===2?19-Math.floor(Math.abs(13-i)*.48):15;
            const gap=art.cut===1?Math.max(0,i-18):0;
            const parts=gap?[[0,Math.floor((h-gap)/2)],[Math.floor((h+gap)/2),Math.ceil((h-gap)/2)]]:[[0,h]];
            for(const [offset,size] of parts){
                pixel(i,dy+offset,1,size,"#211922");pixel(i,dy+offset+1,1,size-2,color);
                if(i%11<3)pixel(i,dy+offset+1,1,size-2,"#20142339");
            }
        }
        icon.forEach((row,j)=>[...row].forEach((v,i)=>{
            if(v==="1")pixel(11-Math.floor(row.length/2)+i,7-Math.floor(icon.length/2)+j,1,1,"#211c29");
        }));
        g.restore();
    }
    const waiting=[];
    let showing=false;
    function announce(){
        if(showing||!waiting.length)return;
        showing=true;
        const el=document.getElementById("awardToast"),next=waiting.shift();
        el.textContent="★ "+next.title+"  /  "+next.prize+" unlocked";
        el.hidden=false;
        setTimeout(()=>{el.hidden=true;showing=false;announce();},3200);
    }
    function changed(before,stats){
        lastFile=null;
        const earned=list(stats).filter((a,i)=>a.earned&&!before[i].earned);
        waiting.push(...earned);announce();
    }
    function render(parent,node,btn){
        const stats=ledger.stats,items=list(stats),art=look();
        parent.replaceChildren();
        const top=node(parent,"div",undefined,"insignia");
        const banner=node(top,"canvas");banner.width=60;banner.height=44;
        flag(banner.getContext("2d"),4,3,2);
        const copy=node(top,"div");
        node(copy,"small","SAFEHOUSE  /  "+items.filter(a=>a.earned).length+" OF "+items.length+" EARNED");
        node(copy,"h3",art.titleText||"Defender");
        node(copy,"p","Equip a reward to customize your base and profile. Sandbox runs do not count.");
        const grid=node(parent,"div",undefined,"medalGrid");
        if(northPole.earned(stats)){
            const event=node(parent,"div",undefined,"polarAward");
            parent.insertBefore(event,grid);
            northPole.prize(event);
        }
        for(const a of items){
            const active=art[a.part]===a.value;
            const tile=node(grid,"article",undefined,"wdSheet medal"+(a.earned?" earned":""));
            node(tile,"small",a.earned?"★  EARNED":Math.floor(a.progress/a.goal*100)+"% COMPLETE");
            node(tile,"h3",a.title);
            node(tile,"p",a.metric+" · "+Math.round(a.progress).toLocaleString()+" / "+a.goal.toLocaleString());
            const bar=node(tile,"progress");bar.max=a.goal;bar.value=Math.min(a.goal,a.progress);
            bar.setAttribute("aria-label",a.metric);
            const pick=btn(tile,(active?"Remove ":a.earned?"Equip ":"Locked · ")+a.prize,()=>{
                if(!a.earned)return;
                ledger.equip(slot(a.part),active?0:a.value);
                const scroll=parent.scrollTop;
                render(parent,node,btn);
                parent.scrollTop=scroll;
                parent.querySelectorAll(".medal button")[items.indexOf(a)]?.focus({preventScroll:true});
            },active);
            pick.disabled=!a.earned;pick.setAttribute("aria-pressed",String(active));
        }
    }
    return {render,list,look,flag,changed};
})();
