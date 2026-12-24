// Visual damage lives on a separate canvas. Nothing here changes a route,
// a hit box, a placement check or the random stream used for combat.
const aftermath=(()=>{
    const layer=document.createElement("canvas");
    layer.width=960;layer.height=540;
    const g=layer.getContext("2d"), props=[], marks=[], smoke=[];
    const ink="#201b20", steel="#87847a", rust="#924933", warm="#eab768";
    let dirty=true,serial=0,lastSplatter=false;
    const quiet=()=>fieldUI.options.quietFx;
    function box(x,y,w,h,c){
        g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function oval(x,y,w,h,c){
        g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
    }
    function reset(){
        props.length=marks.length=smoke.length=serial=0;
        dirty=true;
        // Small breakable props sit beside straight road sections.
        for(let i=1;i<roadPoints.length;i++){
            const a=roadPoints[i-1],b=roadPoints[i],dx=b.x-a.x,dy=b.y-a.y;
            const len=Math.hypot(dx,dy);
            for(let n=52;n<len-30;n+=96){
                const offset=(roadBuffer+10)*((i+Math.floor(n/96))%2?1:-1);
                const x=Math.round(a.x+(dx*n-dy*offset)/len),y=Math.round(a.y+(dy*n+dx*offset)/len);
                if(x<14||x>946||y<22||y>525||!isMapAreaClearOfRoad(x,y,18,17))continue;
                if(props.some(p=>Math.hypot(x-p.x,y-p.y)<46))continue;
                props.push({x,y,kind:(currentLevel+props.length)%3,hp:2});
            }
        }
    }
    function prop({x,y,kind,hp}){
        oval(x+2,y+4,12,4,"#17121880");
        if(!hp){
            oval(x,y,14,7,"#20182178");
            for(let i=0;i<8;i++){
                const dx=(i*7)%19-10,dy=(i*11)%9-4;
                box(x+dx,y+dy,5,3,ink);box(x+dx,y+dy,4,1,[rust,steel,warm][i%3]);
            }
        }else if(kind===0){
            // A dented drum with a faded band.
            box(x-6,y-12,12,16,ink);box(x-5,y-11,10,13,rust);
            box(x-4,y-11,2,12,"#c66a3b");box(x-5,y-7,10,4,"#d69942");
            box(x-6,y-12,12,2,steel);box(x-3,y-12,2,1,ink);box(x-6,y,12,2,"#613b30");
        }else if(kind===1){
            box(x-9,y-10,18,15,ink);box(x-8,y-9,16,12,"#78513c");
            for(let i=-7;i<8;i+=4)box(x+i,y-8,2,10,"#a77345");
            for(let i=0;i<7;i++)box(x-8+i*2,y-i-1,4,2,"#dda766");
            for(const j of [-9,1])box(x-8,y+j,16,2,"#50474a");
        }else{
            for(const j of [-8,5])box(x+j,y-8,3,13,ink);
            box(x-11,y-10,22,8,ink);
            for(let i=0;i<3;i++)for(let j=0;j<5;j++)box(x-6+6*i-j,y-9+j,3,1,warm);
        }
        if(hp===1){
            box(x-2,y-10,5,6,ink);box(x-4,y-6,3,4,ink);box(x-1,y-3,2,3,ink);
            box(x+2,y-8,1,4,"#c57847");
        }
    }
    function add(kind,x,y,w){
        if(marks.length>=144)marks.shift();
        marks.push({kind,x:Math.round(x),y:Math.round(y),w,seed:++serial});dirty=true;
    }
    function puff(x,y){
        if(smoke.length>=12)smoke.shift();
        smoke.push({x,y,start:battleMotion.time});
    }
    function impact(s){
        if(quiet())return;
        const x=s.endX,y=s.groundY,fire=s.type==="james"||s.type==="william";
        if(!Number.isFinite(x+y))return;
        if(s.blastRadius){
            add("crater",x,y,Math.min(24,9+s.blastRadius*.18));puff(x,y);
        }else if(fire||serial%4===0)add(fire?"char":"pit",x,y,fire?8:3);
        else serial++;
        for(const p of props){
            if(!p.hp || Math.hypot(x-p.x,y-p.y)>(s.blastRadius||0)+46)continue;
            p.hp=Math.max(0,p.hp-(s.blastRadius?2:1));dirty=true;
            if(!p.hp){puff(p.x,p.y);theatre.debris(p.x,p.y-6,p.kind===1?warm:rust);}
        }
    }
    function settle(d){
        if(quiet())return;
        const x=d.x+d.dir*d.travel,y=d.y;
        if(d.plated||d.family==="machine"){
            add("scrap",x,y,11);puff(x,y);
        }else if(d.kind==="fire"||d.family==="ash")add("char",x,y,10);
        else if(fieldUI.options.splatter)add("trail",d.x,y,d.dir*d.travel);
    }
    function mark({kind,x,y,w,seed}){
        if(kind==="trail"){
            if(!lastSplatter)return;
            for(let i=0;i<7;i++)oval(x+w*i/7,y+Math.sin(i*7+seed)*3,i*.55+1,1+i*.25,"#661d2380");
        }else if(kind==="scrap"){
            oval(x,y,w,4,"#20182060");
            for(let i=0;i<5;i++){
                const a=x+Math.sin(seed+i*4)*w,b=y+Math.cos(i*7)*5;
                box(a,b,5,3,ink);box(a,b,4,1,i%2?steel:rust);
            }
        }else{
            oval(x,y+1,w+1,w*.49,"#daa76f50");
            oval(x,y,w,w*.5,"#241a2288");oval(x-1,y-1,w*.65,w*.31,"#18141c88");
            if(kind==="crater")for(let i=0;i<9;i++){
                const a=i*2.4+seed;
                for(let j=0;j<4;j++)box(x+Math.cos(a)*(w+j*3),y+Math.sin(a)*(w+j*3)*.55,3,2,"#31212788");
            }
        }
    }
    function draw(){
        if(quiet())return;
        if(dirty||lastSplatter!==fieldUI.options.splatter){
            lastSplatter=fieldUI.options.splatter;
            g.clearRect(0,0,960,540);marks.forEach(mark);props.forEach(prop);dirty=false;
        }
        ctx.drawImage(layer,0,0);
        ctx.save();
        for(let i=smoke.length-1;i>=0;i--){
            const {x,y,start}=smoke[i],age=(battleMotion.time-start)/1900;
            if(age>=1){smoke.splice(i,1);continue;}
            for(let k=0;k<5;k++){
                const t=age-k*.075;if(t<0)continue;
                const size=4+Math.floor(t*10);
                ctx.globalAlpha=.43*(1-age);ctx.fillStyle=t<.08?"#ffac40":"#2b2528";
                ctx.fillRect(Math.round(x+Math.sin(k+age*5)*4+12*t-size/2),Math.round(y-8-t*40),size,size);
            }
        }
        ctx.restore();
    }
    return {reset,draw,impact,settle};
})();
