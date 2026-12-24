// Animate the Safehouse directly over its hand-drawn skyline.
const compound=(()=>{
    const id=k=>document.getElementById(k),canvas=id("dusk"),g=canvas.getContext("2d");
    const sky=document.createElement("canvas");
    sky.width=544;sky.height=150;sky.getContext("2d").drawImage(canvas,0,0);
    const frost=document.createElement("canvas");
    frost.width=544;frost.height=150;
    const cloud=frost.getContext("2d");
    cloud.drawImage(sky,0,0);
    cloud.globalCompositeOperation="color";
    const dusk=cloud.createLinearGradient(0,0,0,126);
    ["#173f72","#669fc6","#e7b390","#476484","#1d3249"].forEach((c,i)=>dusk.addColorStop(i/4,c));
    cloud.fillStyle=dusk;cloud.fillRect(0,0,544,150);
    const ink="#16141e",iron="#3c3140",wood="#754037",sun="#fda655";
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    const still=()=>fieldUI.options.quietFx||reduce.matches;
    let clock=0,last=0,hover=-1,walkers=[],crewOffset=0,away=false;
    const delays=[0,0,0];
    let focusType="",pointed=-1;
    function box(x,y,w,h,c){
        g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function glow(x,y,r,c){
        const light=g.createRadialGradient(x,y,0,x,y,r);
        light.addColorStop(0,c+"82");light.addColorStop(1,c+"00");
        box(x-r,y-r,r*2,r*2,light);
    }
    function disc(x,y,r,c){
        for(let dy=-r;dy<=r;dy++){
            const w=Math.round(Math.sqrt(r*r-dy*dy));
            box(x-w,y+dy,2*w+1,1,c);
        }
    }
    function evergreen(t){
        const x=235;
        box(x-3,95,6,18,"#56392f");
        for(let tier=2;tier>=0;tier--){
            const y=53+13*tier;
            for(let j=0;j<12+tier*2;j++){
                const w=Math.round(j*1.36)+2;
                box(x-w,y+j*2,w*2+1,3,"#0d2730");
                box(x-w+2,y+j*2,w*2-3,2,j%4===0?"#21514d":"#266359");
                box(x-w+1,y+j*2,3,2,"#c1e7fb");box(x+w-3,y+j*2,3,2,"#74b1c6");
            }
            const r=9+tier*4;
            for(let i=-r;i<=r;i++){
                const h=y+14+tier*4+Math.round(4*(1-(i/r)**2));
                box(x+i,h-3,1,2,"#9cc5d6");box(x+i,h-4,1,1,"#e6f6ff");
                if((i+r)%6===0){
                    const color=winter.bulbs[(tier+(i+r)/6)%4];
                    box(x+i-1,h,3,3,color);box(x+i,h,1,1,"#fffadd");
                    glow(x+i,h+1,5+Math.round(Math.sin(t*2+i)),color);
                }
            }
        }
        glow(x,51,15,"#ffb747");
        ["...#...","...#...","#######",".#####.","..###..",".##.##.",".#...#."].forEach((row,j)=>{
            for(let i=0;i<7;i++)if(row[i]==="#")box(x-7+i*2,44+j*2,2,2,j<4?"#fff8b3":"#ffb436");
        });
        for(const [left,y,w,c] of [[214,104,12,"#b9393c"],[225,108,14,"#1c8870"],[239,102,10,"#c63939"]]){
            box(left,y,w,118-y,ink);box(left+1,y+1,w-2,116-y,c);
            box(left,y+3,w,2,"#ffce76");box(left+w/2-1,y,2,117-y,"#ffce76");
        }
    }
    function garland(x,y,t){
        box(x-2,y-9,80,4,"#a0c4dc");box(x,y-10,76,3,"#f0fbff");
        for(let i=0;i<13;i++){
            const a=x+i*6;
            box(a,y-7,3,1+(i*5%4),"#d3e8f3");
            const h=y+Math.round(Math.abs(Math.sin(i*Math.PI/6))*3);
            box(a-1,h,7,3,"#153937");box(a,h-1,4,2,"#36705a");
            const color=winter.bulbs[i%4];
            box(a+1,h+2,2,3,color);
            glow(a+2,h+3,5+Math.round(Math.sin(t*2+i)),color);
        }
    }
    function drum(x,t){
        box(x-6,107,12,14,ink);box(x-5,108,10,11,wood);
        for(let i=0;i<6;i++){
            const h=4+Math.round(4*(1+Math.sin(t*11+i*7)));
            box(x-5+i*2,108-h,2,h,i%2?"#e84b24":"#ff953a");
            box(x-5+i*2,109-h*.5,2,h*.5,"#ffe788");
            const life=(t*11+i*3)%17;
            box(x+Math.sin(life+i)*4,102-life,1,1,sun);
        }
        box(x-6,108,12,2,ink);box(x-6,115,12,2,ink);box(x-5,110,2,5,sun);
        glow(x,106,16,"#ff812d");
    }
    function hut(i,x,y,lamp,t,night){
        const w=76;
        box(x,y,w,111-y,ink);box(x+3,y+2,w-6,107-y,wood);
        for(let a=5;a<74;a+=5)box(x+a,y+2,2,106-y,iron);
        box(x+7,y+4,w-14,104-y,"#261f29");
        for(let a=0;a<7;a++){
            box(x-a,y-7+a,w+a*2,1,a<2?"#ae6344":iron);
            for(let j=2;j<76;j+=8)box(x+j-a*.4,y-7+a,2,1,ink);
        }
        box(x-6,y-1,w+12,4,ink);box(x-5,y-1,w+10,1,"#975138");
        const lit=hover===i||Math.sin(t*8+i*12)>-.95;
        box(x+26,y+3,24,2,lit?lamp:"#7d4d3f");
        if(i===0){
            box(x+10,87,56,19,"#382938");box(x+10,103,56,3,wood);
            for(let k=0;k<3;k++){
                const pos=x+15+18*k;
                const won=playerTrophyRecords.some(r=>+r.place===k+1)||playerDailyTrophyRecords.some(r=>+r.place===k+1);
                const color=won?["#ffc04b","#c7d4e2","#e37e49"][k]:"#705054";
                box(pos-2,91,13,5,color);box(pos-1,92,11,3,iron);
                box(pos,90,9,7,color);box(pos+2,97,5,1,color);box(pos+4,98,1,4,color);
                box(pos+1,101,7,2,color);box(pos+1,90,6,1,won?"#fff3bc":"#aa7764");
            }
        }else if(i===1){
            box(x+25,86,26,24,ink);
            for(let j=0;j<4;j++){
                box(x+10,88+j*4,11,3,lamp);box(x+55,88+j*4,11,3,lamp);
            }
            box(x+28,86,20,22,wood);box(x+29,88,18,20,iron);
            box(x+32,91,11,6,lamp);box(x+37,90,1,9,ink);box(x+43,101,2,2,sun);
        }else{
            for(let j=0;j<3;j++){
                const pos=x+18+j*20;
                box(pos-1,94,3,13,wood);
                for(const [r,c] of [[7,ink],[6,"#ca6340"],[4,"#efd2a0"],[2,"#b13528"]])disc(pos,95,r,c);
            }
            for(let j=0;j<14;j++)box(x+3+j*5,106,3,2,j%2?ink:sun);
        }
        g.globalAlpha=(lit ? .48 : .2)+night*.28;
        glow(x+38,y+5,24,lamp);g.globalAlpha=1;
        if(winter.active)garland(x,y,t);
        if(hover===i||pointed===i){box(x-5,y-2,w+10,1,lamp);box(x+36,y-15,5,3,lamp);box(x+37,y-12,3,2,lamp);}
    }
    // Each patrol covers ten full strides. Ease into and out of the stop
    // with constant speed in between, then turn while both feet are down.
    function patrol(type,n,t){
        const period=[9.8,11.1,10.5][n],travel=period-[2.6,3.1,3.7][n];
        const time=t+[0,5.2,12.3][n],pass=Math.floor(time/period);
        const s=Math.min(travel,time-pass*period),ramp=.65;
        const distance=s<ramp?s*s/(2*ramp):s>travel-ramp?
            travel-ramp-(travel-s)**2/(2*ramp):s-ramp/2;
        const pixels=Math.round(60*distance/(travel-ramp));
        const dir=pass%2?-1:1;
        return {type,x:290+n*100+dir*(pixels-30),y:119+n*3,dir,step:pixels%6};
    }
    function person({type,x,y,dir,step}){
        const image=getSurvivorImage(type);
        if(!image?.naturalWidth)return;
        const unit={type,outfit:ledger.stats["outfit."+type],attachment:practiceRange.equipped(type)};
        const frame=tidewatch.sprite(unit,image);
        if(type===focusType){
            box(x-5,y-39,10,2,sun);box(x-3,y-37,6,2,sun);box(x-1,y-35,2,1,sun);
        }
        if(type===focusType||still())step=0;
        box(x-9,y-1,18,2,"#110f1b99");
        const spread=Math.min(step,5-step),dip=spread===2?1:0;
        if(step===0){
            g.drawImage(frame,x-16,y-32);
        }else{
            // Keep the coat and weapon together. Only the cuffs and boots move.
            for(const side of [-1,1]){
                const sx=side<0?11:16,dx=x+sx-16;
                const lift=side===dir?Number(step<3):Number(step>3);
                const knee=side*Math.round(spread/2);
                g.drawImage(frame,sx,27,5,2,dx+knee,y-5,5,2);
                g.drawImage(frame,sx,29,5,3,dx+side*spread,y-3-lift,5,3);
            }
            g.drawImage(frame,0,0,32,27,x-16,y-32+dip,32,27);
            if(type==="bas")g.drawImage(frame,21,27,1,2,x+5,y-5+dip,1,2);
        }
        if(unit.outfit===2||unit.attachment!=="stock"){
            g.save();g.translate(x,y-32+dip);g.scale(.5,.5);
            fieldArt.gear(unit,image,0,0,g);g.restore();
        }
    }
    function paint(t){
        const art=decorations.look(),night=(1-Math.cos(t*Math.PI/48))*.5;
        g.imageSmoothingEnabled=false;g.drawImage(winter.active?frost:sky,0,0);
        g.globalAlpha=night*.87;box(0,0,544,150,"#101734");
        g.globalAlpha=night;
        for(let i=0;i<46;i++)box(216+(i*67)%328,(i*i*13)%59,1,1,"#fff1ca");
        disc(373,59,24,"#e5e0bb");disc(383,53,24,"#39304c");
        g.globalAlpha=1;
        box(226,109,318,41,ink);box(228,110,316,21,"#52323a");
        for(let i=0;i<5;i++){
            box(230,110+i*5,314,1,"#291e29");
            for(let j=0;j<9;j++)box(230+j*37+i*4,111+i*5,2,4,iron);
        }
        const light=art.light;
        box(338,43,2,70,ink);box(337,42,4,2,sun);
        decorations.flag(g,340,44,1,t*3,art);
        hut(0,252,78,light,t,night);hut(1,352,75,light,t,night);hut(2,452,79,light,t,night);
        for(let i=0;i<2;i++)for(let k=0;k<38;k++){
            const x=321+100*i+k,y=69+Math.sin(k/38*Math.PI)*6;
            box(x,y,1,1,ink);
            if(k%8===3){box(x,y+1,2,3,light);glow(x,y+2,5,light);}
        }
        if(winter.active){
            box(210,115,334,14,"#97b4c9");
            for(let i=0;i<46;i++){
                const x=209+i*8;
                box(x,112+i*5%4,10,4,"#d8edf6");
                box(x+3,118+i*7%10,4,1,"#5e7e98");
            }
            evergreen(t);
            g.globalAlpha=night*.45;box(210,112,334,17,"#0d275a");g.globalAlpha=1;
            winter.flakes(g,t,true);
        }
        const people=Object.keys(survivorDetails).filter(type=>survivorDetails[type].unlocked);
        if(!people.length)people.push(...campaignStarterSurvivorIds);
        walkers=people.slice(0,3).map((_,n)=>patrol(people[(crewOffset+n)%people.length],n,t-delays[n]));
        walkers.forEach(person);
        drum(340,t);drum(440,t+2);
        box(226,129,318,2,ink);
    }
    function update(now){
        if(id("mainMenu").style.display==="none"){away=true;last=0;return;}
        if(document.hidden||id("outpost").open){last=0;return;}
        if(away){crewOffset+=3;away=false;clearPoint();}
        if(last&&now-last<32)return;
        if(last&&!still()){
            const dt=Math.min(.08,(now-last)/1000);
            const held=walkers.findIndex(p=>p.type===focusType);
            if(held>=0)delays[held]+=dt;
            clock+=dt;
        }
        last=now;paint(clock);
    }
    ["cabinetButton","honorsButton","rangeButton"].forEach((key,i)=>{
        const button=id(key);
        for(const event of ["focus","pointerenter"])button.addEventListener(event,()=>{hover=i;});
        for(const event of ["blur","pointerleave"])button.addEventListener(event,()=>{hover=-1;});
    });
    function find(e){
        const r=canvas.getBoundingClientRect(),x=544*(e.clientX-r.left)/r.width,y=150*(e.clientY-r.top)/r.height;
        const w=walkers.find(p=>Math.abs(x-p.x)<12&&y>=p.y-32&&y<=p.y);
        if(w)return {type:w.type,title:survivorDetails[w.type].name,action:()=>armory.inspect(w.type)};
        const keys=["cabinetButton","honorsButton","rangeButton"];
        const index=keys.findIndex((_,i)=>Math.abs(x-290-100*i)<41&&y>66&&y<111);
        return index<0?null:{index,title:id(keys[index]).textContent,action:()=>id(keys[index]).click()};
    }
    function clearPoint(){focusType="";pointed=-1;canvas.title="";canvas.style.cursor="default";}
    canvas.addEventListener("pointermove",e=>{
        const hit=find(e);canvas.style.cursor=hit?"pointer":"default";canvas.title=hit?.title||"";
        focusType=hit?.type||"";pointed=hit?.index??-1;
    });
    canvas.addEventListener("pointerleave",clearPoint);
    canvas.addEventListener("click",e=>{const hit=find(e);clearPoint();hit?.action();});
    function animate(now){update(now);requestAnimationFrame(animate);}
    requestAnimationFrame(animate);
    return {update,paint};
})();
