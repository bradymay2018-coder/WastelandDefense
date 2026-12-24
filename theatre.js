// Battlefield presentation uses the animation clock. Simulation never samples these particles.
const theatre=(()=>{
    let night=0, dusk=0, slow=0, notice, entrance, title, storm=0;
    const remains=[],flecks=[],departures=[];
    const time=()=>battleMotion.time;
    const quiet=()=>fieldUI.options.quietFx;
    function reset(){
        remains.length=flecks.length=departures.length=0;
        entrance=notice=title=null;slow=night=dusk=storm=0;
    }
    function note(text){notice={text,t:time()};}
    function intro(){title={text:campaignSeriesCards[campaignSeries][currentLevel-1][0],t:time()};}
    function arrival(s){s.entered=time();soundscape.cue("place");}
    function extract(s){
        if(!quiet())departures.push({...s,t:time(),image:getSurvivorRenderImage(s)});
        soundscape.cue("sell");
    }
    function deployPose(s){
        if(quiet()||gamePaused||s.entered===undefined)return;
        const t=Math.min(1,(time()-s.entered)/330);
        ctx.translate(0,Math.round(-24*(1-t)**2+Math.sin(t*Math.PI)*4));
        ctx.globalAlpha*=.25+.75*t;
    }
    function rect(x,y,w,h,c){
        ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function glow(x,y,r,c){
        const grad=ctx.createRadialGradient(x,y,0,x,y,r);
        grad.addColorStop(0,c);grad.addColorStop(1,"rgba(255,135,45,0)");
        rect(x-r,y-r,r*2,r*2,grad);
    }
    function tag(text,x,y,color="#ffcf7c"){
        ctx.font="bold 13px Consolas,monospace";ctx.textAlign="center";ctx.textBaseline="middle";
        const w=Math.ceil(ctx.measureText(text).width)+26;
        rect(x-w/2,y-13,w,26,"#15151deb");rect(x-w/2,y-13,3,26,color);
        ctx.fillStyle=color;ctx.fillText(text,x,y+1);
    }
    function mark(x,y,c,w){
        if(remains.length>=180)remains.shift();
        remains.push({x,y,c,w});
    }
    function debris(x,y,color,dir=1,blood=false){
        if(quiet())return;
        for(let i=0;i<7;i++){
            const vx=dir*(6+Math.sin(i*7+x)*18),vy=8+i*3;
            const c=i%2?color:blood?"#571d26":"#5a4a43";
            if(flecks.length>=100)flecks.shift();
            flecks.push({x,y,vx,vy,t:time(),c});
            if(i<4)mark(x+vx,y+10+Math.sin(i*13)*7,c,2+i);
        }
    }
    function defeat(e){
        if(quiet())return;
        if(gameMode==="campaign"&&currentWave===15&&e.isWaveBoss){
            slow=1.42;note("BOSS DOWN");
        }
    }
    function impact(s){
        if(quiet())return;
        if(s.deflected)debris(s.endX,s.endY,"#ffda88",s.startX<s.endX?-1:1);
        aftermath.impact(s);
    }
    function spawn(e){
        if(e.isWaveBoss||e.isMiniBoss){
            entrance={e,t:time()};e.arrival=time();
            debris(e.x,e.y-8,"#b9956d");
        }
    }
    function shadow(x,y,h){
        ctx.save();ctx.translate(x,y);ctx.scale(1,.42);
        ctx.rotate(-.3);ctx.fillStyle="#100e1a38";ctx.beginPath();
        const len=Math.round(h*(.14+dusk*.28));
        ctx.ellipse(len*.68,0,len,8,0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    function ground(){
        const t=quiet()?0:time();
        const cycle=(currentWave-1+(waveRunning?Math.min(1,(t-(theatre.waveStart||0))/19000):0))%15/14;
        dusk=Math.min(1,Math.max(0,cycle*1.6-.25));
        night=Math.min(1,Math.max(0,(cycle-.43)*2.5));
        ctx.save();
        ctx.globalAlpha=dusk*(1-night)*.23;rect(0,0,960,540,"#ff792f");
        ctx.globalAlpha=.49*night;rect(0,0,960,540,"#071439");
        ctx.globalAlpha=.74;
        for(const m of remains)rect(m.x,m.y,m.w,Math.ceil(m.w*.48),m.c);
        // New fissures and rubble after successive waves.
        for(let i=0;i<Math.min(currentWave-1,22);i++){
            let x=40+(i*211+currentLevel*31)%880,y=45+(i*151)%448;
            for(let j=0;j<6;j++){rect(x,y,4,2,"#241a1d87");x+=3;y+=Math.round(2*Math.sin(j*2+i));}
            rect(x-10,y-5,4,3,"#b4986949");
        }
        if(!quiet()){
            const snow=winter.active||northPole.active();
            const sand=!snow&&(tactics.condition()===1||currentLevel===6&&campaignSeries==="outskirts");
            if(sand){
                for(let i=0;i<55;i++)rect((i*139+t*.24)%1070-100,(i*193+t*.014)%540,20+i%7*8,1+i%3,"#ffe1a62c");
                rect(0,0,960,540,"#d79b3f17");
            }
            storm=!snow&&[2,5].includes(currentLevel)&&waveRunning&&t%13700>13530 ? .13:0;
            // Distant flocks / ember bats.
            for(let i=0;i<6;i++){
                const x=(t*.05+currentLevel*129)%1600-160-i*15,y=90+Math.sin(t*.001+i*.26)*18+i%3*7;
                const wing=Math.round(Math.sin(t*.009+i)*3);
                rect(x-1,y,4,2,"#171620");rect(x-5,y-wing,4,2,"#171620");rect(x+3,y-wing,4,2,"#171620");
            }
        }
        ctx.globalAlpha=1;
        for(const p of tactics.props){
            const {x,y}=p;
            if(p.kind==="mine"){
                rect(x-10,y-4,20,10,"#13151b");rect(x-8,y-5,16,7,"#637276");
                rect(x-5,y-3,10,2,"#e3913c");rect(x-2,y-7,4,3,"#ff4231");
            }else{
                for(const offset of [-11,7])rect(x+offset,y-9,4,17,"#26212a");
                rect(x-16,y-7,32,10,"#1a1b23");rect(x-15,y-6,30,6,"#efa440");
                for(let i=-12;i<14;i+=8)for(let j=0;j<3;j++)rect(x+i-j,y-6+j*2,4,2,"#47332d");
                rect(x-15,y+5,Math.ceil(30*p.hp/6),2,"#81e1bc");
            }
        }
        if(inspectedSurvivor?.paired){
            ctx.strokeStyle="#80f8c9";ctx.setLineDash([4,6]);ctx.lineWidth=2;
            for(const s of survivors)if(s.type===tactics.partners[inspectedSurvivor.type]&&Math.hypot(s.x-inspectedSurvivor.x,s.y-inspectedSurvivor.y)<=155){
                ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(inspectedSurvivor.x,inspectedSurvivor.y);ctx.stroke();
            }
        }
        ctx.restore();
    }
    function enemy(e,image,x,y,w,h){
        if(e.dug){
            rect(x+w*.22,y+h*.65,Math.round(w*.56),6,"#3b2e29");
            for(let i=0;i<5;i++)rect(x+w*.26+i*4,y+h*.6+(i%2)*2,4,4,"#b88043");
            return;
        }
        ctx.drawImage(image,x,y,w,h);
    }
    function enemyLight(e,x,y,w,h){
        if(e.dug)return;
        ctx.save();
        if(e.isWaveBoss&&!quiet()&&!gamePaused){
            const phase=((e.stride||0)%130)/130;
            if(phase<.24){
                ctx.translate(x+w/2,y+h*.62);
                ctx.lineWidth=3;ctx.strokeStyle="#ff8247";
                ctx.beginPath();ctx.arc(0,0,18+phase*75,phase*13,phase*13+2.4);ctx.stroke();
            }
        }
        if(e.type==="summoner"&&!quiet()){
            const z=(time()%900)/900;
            rect(x+5,y-z*13,3,3,"#78ffe1");
        }
        ctx.restore();
    }
    function lights(){
        if(quiet()||gamePaused)return;
        const t=time();
        ctx.save();
        ctx.globalCompositeOperation="lighter";
        if(storm){ctx.globalAlpha=storm;rect(0,0,960,540,"#b9ceff");}
        for(const s of bullets.slice(-32)){
            if(s.age<0)continue;
            const f=Math.max(0,1-s.age/.10);
            if(f){ctx.globalAlpha=f*.54;glow(s.startX,s.startY,39,s.style.trail);}
            const dx=s.endX-s.startX,dy=s.endY-s.startY,len=Math.hypot(dx,dy)||1;
            if(s.type==="boomer"){
                const u=Math.min(1,s.age/s.flight);
                for(let i=0;i<18;i++){
                    const a=u-i*.05;
                    if(a<0)break;
                    const curl=Math.sin(i*.7+s.age*16)*i*.57;
                    ctx.globalAlpha=(1-i/19)*.35*Math.min(1,(s.flight+s.linger-s.age)/s.linger);
                    rect(s.startX+a*dx-curl*dy/len-4,s.startY+a*dy+curl*dx/len-4,6+i/2,6+i/2,"#b9aca5");
                }
            }
            if(!s.impacted)continue;
            const p=(s.age-s.flight)/s.linger;
            ctx.globalAlpha=Math.max(0,1-p)*.78;
            ctx.strokeStyle=s.deflected?"#ffe28a":s.style.core;ctx.lineWidth=2;
            if(s.deflected||["britney","nathan","bas"].includes(s.type)){
                ctx.beginPath();ctx.moveTo(s.endX,s.endY);
                ctx.lineTo(s.endX+(s.deflected?-dy:dx)/len*p*46,s.endY+(s.deflected?-Math.abs(dx):dy)/len*p*46);
                ctx.stroke();
            }
        }
        for(const b of blastEffects.slice(-12)){
            if(!b.radius||b.kind==="heal")continue;
            ctx.globalAlpha=.65*b.life/b.maxLife;glow(b.x,b.y,b.radius+45,"#ff9944");
        }
        ctx.globalCompositeOperation="source-over";
        for(let i=flecks.length-1;i>=0;i--){
            const f=flecks[i],u=(t-f.t)/360;
            if(u>1){flecks.splice(i,1);continue;}
            ctx.globalAlpha=1-u;rect(f.x+f.vx*u,f.y-f.vy*u+34*u*u,3,3,f.c);
        }
        for(let i=departures.length-1;i>=0;i--){
            const s=departures[i],u=(t-s.t)/420;
            if(u>=1){departures.splice(i,1);continue;}
            ctx.globalAlpha=1-u;
            if(s.image?.naturalWidth)battleMotion.drawUnit(s,s.image,s.x+Math.round(26*u),s.y-32-Math.round(39*u*u),1);
        }
        ctx.restore();
    }
    function overlay(){
        if(gamePaused)return;
        const t=time();ctx.save();
        if(tactics.drop){
            const {x,y,born}=tactics.drop;
            const fall=quiet()?0:Math.max(0,1-(t-born)/650);
            const top=y-13-fall*68;
            rect(x-15,top,30,26,"#151922");rect(x-12,top+3,24,20,"#378167");
            rect(x-2,top+5,4,16,"#fff0b9");rect(x-8,top+11,16,4,"#fff0b9");
            if(fall){
                rect(x-21,top-21,42,7,"#ffca80");rect(x-14,top-26,28,7,"#ffc465");
                for(const sx of [-12,12])rect(x+sx,top-15,1,16,"#e3d4ac");
            }
        }
        const cursor=tactics.pending||(tactics.command&&mouseOnCanvas?{x:mouseX,y:mouseY}:null);
        if(cursor){
            ctx.lineWidth=2;ctx.strokeStyle="#ffcf73";ctx.setLineDash([6,4]);ctx.beginPath();
            ctx.arc(cursor.x,cursor.y,tactics.command==="mine"?70:109,0,Math.PI*2);ctx.stroke();
            if(tactics.pending&&!quiet()){
                const u=tactics.pending.delay/.45;
                for(let i=-1;i<=1;i++)rect(cursor.x+i*23,cursor.y-u*410,5,14,"#ff8942");
            }
        }
        if(entrance && !quiet() && t-entrance.t<1040){
            const u=(t-entrance.t)/1040;
            const h=Math.round(12*Math.sin(u*Math.PI));
            rect(0,0,960,h,"#140f1a");rect(0,540-h,960,h,"#140f1a");
            const e=entrance.e;
            ctx.globalAlpha=1-u;glow(e.x,e.y,58,"#f04c2080");ctx.globalAlpha=1;
        }
        if(title && t-title.t<2150 && !waveRunning && !quiet()){
            const u=(t-title.t)/2150;
            ctx.globalAlpha=Math.min(1,(1-u)*5);
            const inset=Math.round(24*(1-u)**3);
            rect(0,0,960,78+inset,"#100f19ea");rect(0,540-22-inset,960,22+inset,"#100f19");
            ctx.textAlign="center";ctx.font="bold 12px monospace";ctx.fillStyle="#ffc063";
            ctx.fillText("OPERATION  /  0"+currentLevel+"     +     "+campaignSeries.toUpperCase(),480,26);
            ctx.font="bold 26px monospace";ctx.fillStyle="#ffebc6";ctx.fillText(title.text,480,58+inset);
            rect(380,69,Math.round(u*200),2,"#ffab55");ctx.globalAlpha=1;
        }
        if(notice&&t-notice.t<1350)tag(notice.text,480,501);
        else if(tactics.command)tag("MARK "+tactics.command.toUpperCase()+"  /  ESC CANCEL",480,501);
        ctx.restore();
    }
    return {reset,note,arrival,extract,deployPose,ground,overlay,lights,spawn,shadow,enemy,enemyLight,
        intro,defeat,impact,debris,waveStart:0,get slow(){return slow>0;},advance(dt){slow=Math.max(0,slow-dt);}};
})();
