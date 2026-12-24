// Static details are baked once with each map, outside the combat loop.
// Coordinates are world pixels. A private generator leaves the combat RNG alone.
function paintTerrainDetails(theme) {
    const below = campaignSeries==="underworld" && gameMode!=="daily";
    let seed = 749 + currentLevel * 57 + (below ? 191 : 0);
    const roll = n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
    function rect(x,y,w,h,color){
        ctx.fillStyle=color;
        ctx.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function glow(x,y,r,color){
        const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
        gradient.addColorStop(0,color);
        gradient.addColorStop(1,"transparent");
        rect(x-r,y-r,r*2,r*2,gradient);
    }
    function brush(x,y){
        rect(x-9,y,18,4,"#13132150");
        const dry=roll(3)===0;
        for(let i=-3;i<=3;i++){
            const h=3+roll(9);
            rect(x+i*2,y-h,2,h,dry?"#93704d":theme.foliage[0]);
            rect(x+i*2,y-h,2,3,dry?"#c19a61":theme.foliage[2]);
        }
    }
    function post(x,y){
        rect(x-4,y,16,5,"#16141a80");rect(x-2,y-14,6,16,"#211f25");
        if(winter.active||campaignSeries==="polar"){
            const bulb=winter.bulbs[Math.floor((x+y)/12)&3];
            glow(x,y-10,13,bulb+"66");
            rect(x-3,y-16,8,3,"#e2f6ff");rect(x-2,y-13,6,6,bulb);
        }else rect(x-2,y-14,5,5,theme.accent);
        rect(x-1,y-13,2,2,"#fff1bc");
        if(below)glow(x,y-12,20,theme.accent+"51");
    }
    ctx.save();
    // Sand, bent grass and small ground fractures.
    for(let j=0;j<145;j++){
        const x=roll(960),y=roll(540);
        if(!isMapAreaClearOfRoad(x,y,22,20))continue;
        if(!below && j%3!==0)brush(x,y);
        else {
            const length=roll(7)+2;
            let a=x,b=y;
            if(below && j%3===0)glow(a,b,34,theme.accent+"3b");
            for(let n=0;n<length;n++){
                if(isOnRoad(a,b))break;
                rect(a,b,7,4,"#15141e96");
                rect(a+1,b+1,5,2,below && j%3===0 ? theme.accent+"ba" : "#82725971");
                a+=4;b+=roll(3)*3-3;
            }
        }
    }
    // Remnants of pale mine supports in the orchard.
    if(below && currentLevel===5){
        for(const [x,y] of [[80,220],[295,410],[385,100],[578,170],[837,366],[814,153],[516,490]]){
            if(!isMapAreaClearOfRoad(x,y-16,36,52))continue;
            rect(x-12,y+1,34,6,"#120d17a0");
            rect(x-3,y-43,7,46,"#937279");rect(x-3,y-43,3,39,"#cab1a1");
            for(let i=0;i<5;i++)rect(x-2-i*3,y-16-i*4,4,6,"#ad8981");
            for(let i=0;i<4;i++)rect(x+2+i*3,y-23-i*4,4,6,"#cba498");
            rect(x-14,y-39,3,9,"#c1a393");rect(x+10,y-40,4,8,"#c1a393");
        }
    }
    // Rutted shoulders, ties and reflective edge markers.
    for(let i=1;i<roadPoints.length;i++){
        const a=roadPoints[i-1],b=roadPoints[i],length=Math.hypot(b.x-a.x,b.y-a.y);
        const dx=(b.x-a.x)/length,dy=(b.y-a.y)/length;
        ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(dy,dx));
        for(let t=24;t<length-24;t+=5){
            for(const side of [-1,1]){
                rect(t,side*12,5,3,"#281c212e");
                if(roll(4)===0)rect(t,side*18,roll(7)+1,2,"#ffe3a02e");
                if(roll(5)===0)rect(t,side*25,5,2,"#211a2370");
            }
            if(below && currentLevel===2 && t%20===4)rect(t,-17,4,34,"#41241a61");
        }
        ctx.restore();
        for(let t=50;t<length-30;t+=144){
            const side=roll(2)?1:-1;
            post(a.x+dx*t+dy*side*33,a.y+dy*t-dx*side*33);
        }
    }
    const exit=roadPoints[roadPoints.length-1];
    for(const side of [-1,1]){
        const y=exit.y+side*32;
        rect(902,y-5,58,10,"#171c20");
        for(let i=0;i<6;i++)rect(904+i*10,y-3,4,6,"#d0ab55");
        rect(948,y-8,10,12,"#16222a");rect(950,y-6,6,6,"#6bfcca");
        glow(953,y-3,22,"#5cfebc62");
    }
    ctx.restore();
}

// Only moving details are repainted during a wave. Seed all placement locally,
// keeping gameplay randomness and deployment rules independent of scenery.
const landscape = (() => {
    const fires=[], tufts=[], vents=[], chimneys=[];
    let below=false, light, foliage, weather;
    function rect(x,y,w,h,c) {
        ctx.fillStyle=c;
        ctx.fillRect(Math.round(x), Math.round(y), w,h);
    }
    function bake(theme) {
        below=campaignSeries==="underworld" && gameMode!=="daily";
        let seed=currentLevel*457 + (below?37:149);
        const rand=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
        fires.length=tufts.length=vents.length=chimneys.length=0;
        foliage=theme.foliage;
        weather=(below?["","ash","cinders","ash","mist","ash","cinders"]
            :["","sun","rain","mist","leaves","rain","dust"])[currentLevel];
        ctx.save();
        // Fractured seams with a sunlit lip and small, offset chips.
        for(let i=1;i<roadPoints.length;i++) {
            const a=roadPoints[i-1], b=roadPoints[i];
            ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
            for(let t=28+rand(37);t<Math.hypot(b.x-a.x,b.y-a.y)-18;t+=40+rand(68)){
                let x=t, side=rand(2)?1:-1;
                for(let j=0;j<6;j++){
                    const y=side*(17-j*3);
                    rect(x,y,4,3,"#201d214d");rect(x+4,y,1,3,"#fff0cc2e");
                    if(j===3)rect(x-5,y+side*2,6,1,"#17131960");
                    x+=rand(5)-2;
                }
            }
            ctx.restore();
        }
        const landmarks=getActiveMapLandmarks()[currentLevel]||[];
        for(const item of landmarks) {
            const {x,y,w,h,type}=item;
            if(!w || !isMapAreaClearOfRoad(x,y,w,h)) continue;
            if(type==="building"){
                // Broken joists, brick courses and a collapsed front wall.
                for(let i=0;i<5;i++){
                    const bx=x-w/2+3+i*8;
                    rect(bx,y+h/2-2,7,3,i===2?"#251f21":theme.roof);
                    rect(bx+rand(7),y+h/2+rand(8),5,3,"#342d2b");
                }
                for(let i=0;i<3;i++){
                    rect(x-w/3+i*7,y-h/2+4,3,9+rand(16),"#302524");
                    rect(x-w/3+i*7,y-h/2+4,1,11,"#a07a53");
                }
                rect(x+w/4,y-h/4,8,9,"#201e22");rect(x+w/4,y-h/4,8,2,"#ad7951");
                if(chimneys.length<2)chimneys.push([x+w/4+4,y-h/4]);
            } else if(type==="wreck"){
                ctx.save();ctx.translate(x,y);ctx.rotate(item.angle||0);
                rect(-w*.39,-h*.21,9,h*.44,"#91492f");
                rect(-w*.38,-h*.2,3,h*.36,"#c68147");
                for(let n=0;n<3;n++)rect(w*.18+n*2,-h*.2+n*3,2,4,"#1c2025");
                rect(w*.25,-h*.31,6,3,"#cc9749");rect(w*.25,h*.21,4,3,"#583928");
                rect(-w*.32,h*.44,10,4,"#19191b");
                ctx.restore();
            }
        }

        for(let i=0;i<240;i++){
            const x=32+rand(896),y=48+rand(452);
            const fire=fires.length<2;
            const lava=below && vents.length<45;
            const width=fire?52:lava?78:22;
            if(!isMapAreaClearOfRoad(x,y,width,fire?50:32))continue;
            if(landmarks.some(l=>Math.abs(l.x-x)<((l.w||l.size)+width)*.5 &&
                Math.abs(l.y-y)<(l.h||l.size)*.5+18))continue;
            if(fires.some(([a,b])=>Math.hypot(a-x,b-y)<(fire?300:40)))continue;
            if(fire){
                fires.push([x,y]);
                rect(x-14,y-1,28,6,"#211c1b");
                for(let n=0;n<7;n++)rect(x-13+n*4,y+rand(4),4,3,n%2?"#64504a":"#907560");
                rect(x-9,y-1,17,3,"#a93c22");
            }else if(lava){
                let dy=0;
                for(let j=-5;j<6;j++){
                    dy+=rand(5)-2;
                    rect(x+j*5,y+dy-4,7,11,"#201620");
                    rect(x+j*5,y+dy-2,6,7,"#9d2b20");
                    rect(x+j*5,y+dy,6,3,"#ff8127");
                    if(j%2===0)vents.push([x+j*5,y+dy]);
                }
            }else if(!below && tufts.length<25)tufts.push([x,y]);
            if(fires.length===2 && (below ? vents.length>=45 : tufts.length===25))break;
        }
        light=ctx.createLinearGradient(0,0,960,540);
        light.addColorStop(0,below?"#ff501612":weather==="rain"?"#7eaaff16":"#ffa33d16");
        light.addColorStop(1,below?"#2e0d4b42":weather==="rain"?"#09152e58":"#19162c40");
        ctx.restore();
    }
    function smoke(x,y,t){
        for(let i=0;i<4;i++){
            const f=(t/2100+i/4+x*.01)%1;
            const size=3+Math.floor(8*f);
            rect(x+Math.sin(f*7)*3+f*12-size/2,y-42*f,size,size,"rgba(26,22,28,"+(1-f)*.34+")");
        }
    }
    function draw() {
        const still=fieldUI.options.quietFx;
        const t=still?0:battleMotion.time;
        ctx.save();
        rect(0,0,960,540,light);
        for(const [x,y] of tufts){
            const wind=Math.sin(t/510+x*.1+y)*2;
            for(let i=-2;i<=2;i++){
                const h=7+(i*i)%5;
                rect(x+i*2,y-h+4,2,h-3,foliage[0]);
                rect(x+i*2+wind,y-h,2,5,foliage[2]);
            }
        }
        ctx.globalAlpha=.55+.3*Math.sin(t/275);
        for(const [x,y] of vents) {
            rect(x-3,y-3,11,10,"#ff501144");
            rect(x,y+Math.sin(t/150+x)*1.4,6,2,"#ffda50");
        }
        ctx.globalAlpha=1;
        for(const [x,y] of chimneys)smoke(x,y,t);
        for(const [x,y] of fires){
            const glow=ctx.createRadialGradient(x,y,1,x,y,34+Math.sin(t/140)*3);
            glow.addColorStop(0,"#ff942480");glow.addColorStop(1,"#ff4d0000");
            rect(x-40,y-40,80,80,glow);
            smoke(x,y-10,t);
            for(let i=-2;i<=2;i++){
                const h=Math.round(13-Math.abs(i)*3+Math.sin(t/85+x+i*4)*3);
                rect(x+i*3-1,y-h,3,h,"#ff6220");rect(x+i*3-1,y-h*.65,3,Math.ceil(h*.65),"#ffcd40");
            }
            rect(x-2,y-5,5,5,"#fff4ac");
        }
        if (!still && !winter.active && campaignSeries!=="polar"){
            const rain=weather==="rain", mist=weather==="mist", ash=weather==="ash"||weather==="cinders";
            if(mist)for(let i=0;i<4;i++){
                const x=(i*387+t*.013)%1360-200, y=70+i*137;
                const fog=ctx.createRadialGradient(x,y,1,x,y,194);
                fog.addColorStop(0,"#c9dfdb20");fog.addColorStop(1,"#b6d6ff00");
                rect(x-195,y-195,390,390,fog);
            }
            if(rain||ash||weather==="leaves"||weather==="dust"){
                const count=rain?104:ash?48:22;
                for(let i=0;i<count;i++){
                    const x=(i*157+t*(rain ? .078 : .025))%994-17;
                    const y=(i*83+t*(rain ? .33 : (.02+i%3*.006)))%566-13;
                    if(rain){
                        rect(x,y,1,5,"#bddcff45");rect(x+1,y+5,1,5,"#bddcff39");
                    }else rect(x+Math.sin(t/500+i)*6,y,ash?2:4,2,ash?"#ffd4ad72":"#e3ac476e");
                }
            }
        }
        ctx.restore();
    }
    return {bake,draw};
})();
