// Seasonal paint only. Keep the weather independent of combat and map RNG.
const winter=(()=>{
    const picker=document.getElementById("snowTheme"),key="wd.christmas.v1";
    const bulbs=["#ff6555","#ffdb73","#60e1b1","#8bc7ff"];
    let active=false;
    function select(value){
        picker.value=["on","off"].includes(value)?value:"auto";
        active=picker.value==="on"||(picker.value==="auto"&&new Date().getMonth()===11);
        document.body.classList.toggle("christmas",active);
    }
    let saved;
    try{saved=localStorage.getItem(key);}catch{}
    select(saved);
    picker.onchange=()=>{
        const before=active;
        select(picker.value);
        try{localStorage.setItem(key,picker.value);}catch{}
        if(before===active)return;
        generateLevelPreviews();
        if(gameMode==="daily"&&currentDailyChallenge){
            document.getElementById("dailyChallengeMapPreview").src=campaignPreviewImages[campaignSeries][currentLevel];
        }
        if(gameRunning)renderGame();
    };
    function box(x,y,w,h,c){
        ctx.fillStyle=c;
        ctx.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function ground(){
        let seed=937+currentLevel*47;
        const rand=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647);
        const hot=campaignSeries==="underworld";
        ctx.save();
        box(0,0,960,540,hot?"#7598c446":"#94b5cb95");
        // Uneven patches leave the original soil, rubble and lava visible.
        for(let i=0;i<(hot?68:146);i++){
            const x=rand(500)*2-20,y=rand(280)*2-10,w=14+rand(25)*2;
            box(x-6,y+4,w+12,10,"#c6e1f02e");
            box(x,y,w,18,"#d2e8f538");
            box(x+4,y-2,w-10,6,"#e9f7ff38");
            box(x+w+12,y+10,6,3,"#ecfaff54");
        }
        // Only the outer edges remain after the original road is painted.
        ctx.lineJoin="miter";
        for(const [width,color] of [[26,"#69809d88"],[22,"#bdd9e8aa"],[18,"#def5ffe0"]]){
            traceMapRoad();ctx.strokeStyle=color;ctx.lineWidth=roadWidth+width;ctx.stroke();
        }
        for(let i=1;i<roadPoints.length;i++){
            const a=roadPoints[i-1],b=roadPoints[i],len=Math.hypot(b.x-a.x,b.y-a.y);
            const dx=(b.x-a.x)/len,dy=(b.y-a.y)/len;
            for(let s=0;s<len;s+=7+rand(16)){
                const side=(rand(2)?1:-1)*(28+rand(4));
                const x=a.x+s*dx+side*dy,y=a.y+s*dy-side*dx;
                box(x-4,y-3,10,6,"#c4e1efcc");box(x-2,y-3,6,3,"#ecfaffda");
            }
        }
        ctx.restore();
    }
    function roofs(){
        ctx.save();
        for(const item of getActiveMapLandmarks()[currentLevel]||[]){
            const w=item.w||item.size||36,h=item.h||item.size||36;
            if(!isMapAreaClearOfRoad(item.x,item.y,w,h))continue;
            const x=Math.round(item.x-w/2),y=Math.round(item.y-h/2);
            if(item.type==="building"){
                box(x-3,y-4,w+6,8,"#8eafca");
                box(x-3,y-5,w+6,5,"#e3f5ff");
                for(let k=3;k<w-3;k+=10){
                    box(x+k,y,3,2+k%5,"#b7d7ee");
                    box(x+k,y+7,4,4,bulbs[Math.floor(k/10)%4]);
                }
            }else if(item.type==="tree"){
                box(x+10,y+5,w-20,6,"#b8d7eb");box(x+14,y+3,w-28,5,"#ecfaff");
                box(x+4,y+13,10,4,"#c5e5f1");box(x+w-16,y+16,12,4,"#c5e5f1");
            }
        }
        ctx.restore();
    }
    function flakes(g,t,base=false){
        const w=base?544:960,h=base?150:540;
        g.save();
        for(let i=0;i<(base?110:160);i++){
            const layer=i%3,rate=(base?9:21)+layer*(base?5:11)+(i*23%7);
            const x=(i*173.7+t*rate*.34+Math.sin(t*.83+i*1.7)*5+w)%w;
            const y=(i*i*13.27+i*71+t*rate)%h;
            const size=base?(i%9===0?2:1):1+layer;
            g.fillStyle=layer===0?"#e0f4ff70":layer===1?"#f1fcffa8":"#f8ffffdb";
            g.fillRect(Math.floor(x),Math.floor(y),size,size);
        }
        g.restore();
    }
    return {get active(){return active;},bulbs,ground,roofs,flakes};
})();
