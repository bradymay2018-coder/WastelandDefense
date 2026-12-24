// Time-limited battlefield decals, impact effects and encounter introductions.
const encounter = (() => {
    const marks=[], arrivals=[];
    let banner=null, quake=0, strength=0;
    function reset(){
        marks.length=arrivals.length=0;
        banner=null;quake=0;
        soundscape.reset();
    }
    function mark(kind,x,y,life,delay=0){
        if(fieldUI.options.quietFx)return;
        if(marks.length>=100)marks.shift();
        marks.push({kind,x,y,life,start:battleMotion.time+delay});
    }
    function casing(unit,attack){
        for(let i=0;i<attack.repeats;i++){
            mark(unit.type==="brady"?"shell":"brass",unit.x-attack.facing*(26+i*4),unit.y+31,3300,300+i*55);
        }
    }
    function announce(title,caption,boss=false){
        banner={title,caption,boss,start:battleMotion.time,duration:boss?1850:1280};
    }
    function wave(groups){
        theatre.waveStart=battleMotion.time;
        const boss=groups.find(g=>g.specialRole==="boss"||g.specialRole==="miniBoss");
        announce("WAVE "+String(currentWave).padStart(2,"0"),boss?"HEAVY CONTACT EXPECTED":
            groups.reduce((n,g)=>n+g.count,0)+" HOSTILES INBOUND");
        soundscape.wave(Boolean(boss));
    }
    function spawn(e){
        theatre.spawn(e);
        const elite=e.isWaveBoss||e.isMiniBoss;
        if(elite){
            announce(e.isWaveBoss?"BOSS INBOUND":"MINI-BOSS",enemyLabels[e.type]||"HEAVY HOSTILE",true);
            soundscape.warning();
        }
        if(!fieldUI.options.quietFx){
            if(arrivals.length>=24)arrivals.shift();
            arrivals.push({enemy:e,start:battleMotion.time,elite});
        }
    }
    function impact(shot){
        const {type,endX:x,groundY:y}=shot;
        if(shot.blastRadius){
            mark("blast",x,y,5700);
            soundscape.blast(type==="boomer");
            if(!fieldUI.options.quietFx){
                quake=battleMotion.time+170;
                strength=type==="boomer"?3:shot.upgraded?2:1;
            }
        } else if(type==="james"||type==="william"){
            mark("fire",x,y,1700);
        }
    }
    function camera(){
        if(gamePaused||fieldUI.options.quietFx||quake<=battleMotion.time)return;
        const t=(quake-battleMotion.time)/170;
        const offset=strength*t;
        ctx.translate(Math.round(Math.sin(t*32)*offset),Math.round(Math.cos(t*21)*offset));
    }
    function ground(){
        const now=battleMotion.time;
        if(fieldUI.options.quietFx){marks.length=arrivals.length=0;return;}
        ctx.save();
        for(let i=marks.length-1;i>=0;i--){
            const {kind,x,y,start,life}=marks[i];
            const age=now-start;
            if(age>=life){marks.splice(i,1);continue;}
            if(age<0)continue;
            const fade=Math.min(1,2*(1-age/life));
            ctx.globalAlpha=fade;
            if(kind==="brass"||kind==="shell"){
                ctx.fillStyle="#261d19";ctx.fillRect(x-1,y,6,3);
                ctx.fillStyle=kind==="shell"?"#ec5032":"#dba149";ctx.fillRect(x,y,4,2);
                ctx.fillStyle="#ffe690";ctx.fillRect(x,y,1,2);
                continue;
            }
            const size=kind==="blast"?19:9;
            ctx.fillStyle="#1c14167a";
            ctx.beginPath();ctx.ellipse(x,y,size,size*.49,0,0,Math.PI*2);ctx.fill();
            for(let j=0;j<9;j++){
                ctx.fillStyle=j%3===0&&age<450?"#eb6f29":"#2c202298";
                ctx.fillRect(Math.round(x+Math.sin(j*3.6)*size),Math.round(y+Math.cos(j*3.6)*size*.45),4,3);
            }
            if(age<1350&&!gamePaused)for(let j=0;j<5;j++){
                const t=(age-j*85)/960;
                if(t<0||t>1)continue;
                const r=Math.round(4+t*6);
                ctx.globalAlpha=(1-t)*.34;ctx.fillStyle=j%2?"#494143":"#211d22";
                ctx.fillRect(Math.round(x+Math.sin(j*4)*9+t*14)-r,Math.round(y-48*t)-r,2*r,2*r);
            }
        }
        for(let i=arrivals.length-1;i>=0;i--){
            const {enemy:e,elite,start}=arrivals[i];
            const t=(now-start)/(elite?1150:350);
            if(t>=1||e.finished||e.health<=0){arrivals.splice(i,1);continue;}
            if(gamePaused)continue;
            ctx.globalAlpha=(1-t)*.8;
            ctx.strokeStyle=elite?"#ff693e":"#f9c266";
            ctx.lineWidth=elite?3:1;
            const r=10+t*(elite?48:16);
            ctx.beginPath();ctx.ellipse(e.x,e.y,r,r*.4,0,0,Math.PI*2);ctx.stroke();
            for(let j=0;j<(elite?14:5);j++){
                ctx.fillStyle=j%2?"#f2b965":"#a37251";
                ctx.fillRect(Math.round(e.x+Math.sin(j*7)*r),Math.round(e.y-24*Math.sin(t*Math.PI)+5*Math.cos(j)),3,3);
            }
        }
        ctx.restore();
    }
    function overlay(){
        if(!banner||gamePaused||!waveRunning)return;
        const {title,caption,boss,start,duration}=banner;
        const t=(battleMotion.time-start)/duration;
        if(t>=1){banner=null;return;}
        const quiet=fieldUI.options.quietFx;
        const fade=quiet?1:Math.min(t*8,1,(1-t)*5);
        const color=boss?"#ff805d":"#ffc268";
        ctx.save();
        ctx.translate(480,Math.round(15-12*(1-fade)));
        ctx.globalAlpha=fade;
        ctx.fillStyle="#13151cf0";ctx.fillRect(-139,0,278,53);
        ctx.fillStyle=color;ctx.fillRect(-139,0,4,53);ctx.fillRect(135,0,4,53);
        ctx.fillRect(-135,51,Math.round(270*(quiet?1:1-t)),2);
        ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 21px Consolas,monospace";
        ctx.fillText(title,0,17);ctx.fillStyle="#f0e7db";ctx.font="bold 12px Consolas,monospace";
        ctx.fillText(caption,0,38,253);
        ctx.restore();
    }
    function victory(){
        const screen=document.getElementById("victoryScreen");
        screen.classList.remove("celebrate");
        if(!fieldUI.options.quietFx){
            void screen.offsetWidth;
            screen.classList.add("celebrate");
        }
        soundscape.victory();
    }
    return {reset, wave, spawn, casing, impact, camera, ground, overlay, victory};
})();
