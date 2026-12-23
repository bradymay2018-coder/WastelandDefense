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
        rect(x-2,y-14,5,5,theme.accent);rect(x-1,y-13,2,2,"#fff1bc");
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
