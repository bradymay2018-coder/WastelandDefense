// Hand-authored pixel frames, shared by the wave preview and battlefield.
// All coordinates below are on a 32-pixel grid. Equipment follows the pose.
const fieldArt = (() => {
    const cache = new Map();
    const ink = "#100f18";
    const pigments = {
        mason:"#ffbe56", james:"#ff6930", cody:"#f6cb49", britney:"#73e4ff",
        zach:"#c4fb64", brady:"#ef7955", selena:"#91ebff", radhesh:"#ffca78",
        bas:"#48ffd4", rork:"#a6e35b", knox:"#ff9748", nathan:"#ff8947",
        gregory:"#f6ca8d", william:"#ff4735", noah:"#ffdf80", boomer:"#ff7849"
    };
    function pixel(g) {
        return (x,y,w,h,color) => {
            g.fillStyle = color;
            g.fillRect(Math.round(x),Math.round(y),w,h);
        };
    }

    const legs = [
        [[5,21],[4,24],[8,26]], [[4,20],[5,25],[9,25]],
        [[5,21],[6,24],[7,26]], [[6,22],[4,23],[6,27]]
    ];
    const strides = [[0,0,0,0],[-1,-2,1,0],[0,0,0,0],[1,0,-1,-2]];
    // Salvaged road signs, oxidised steel, leather and scorched enamel.
    // Draw at sprite resolution once per cached pose. A dot leaves the base art visible.
    const salvage = {
        "#":ink, d:"#33272a", b:"#624135", r:"#a04c2b", o:"#dc8041",
        s:"#514f46", m:"#787866", t:"#aba78a", w:"#eedcb0",
        y:"#ecaf36", f:"#ffda67", v:"#ef5129", g:"#c4ed61"
    };
    const charred = {...salvage,b:"#542829",r:"#923220",o:"#e55623",
        s:"#403337",m:"#72504a",t:"#bb8461",y:"#ff8b24",f:"#ffce42",g:"#fff268"};
    function stamp(p,x,y,rows,colors) {
        rows.forEach((row,j)=>{
            for(let i=0;i<row.length;i++){
                const color=colors[row[i]];
                if(color)p(x+i,y+j,1,1,color);
            }
        });
    }
    const guardShield = [
        "....##########...",
        ".###ttmmtrrrrb##.",
        "#twwmmssssrrormm#",
        "#ms###########sr#",
        "#rs###fy###yy##t#",
        "#rr##ffy###yyy#s#",
        "#bs#fyy#####yyys#",
        "#ms#yyy##f##yyyb#",
        "#ts#####yfy####r#",
        "#ms######y#####s#",
        "#ss############m#",
        "#rs#####yyy####s#",
        "#br####yyyyy###s#",
        "#ds###########mb#",
        ".#tssmmsrrsstsb#.",
        ".##bbdddbbrrbd#..",
        "...###########..."
    ];
    const scrapShoulder = [
        "...######..",
        ".##ttmrrr#.",
        "#tmmsmrror#",
        "#wsssrssrb#",
        "#ssbbssstb#",
        "#byy##yy#d#",
        ".#y##yy#dd#",
        "..#######.."
    ];
    function drawSalvage(p,enemy,colors,frame) {
        const {type,broken,isWaveBoss:boss,isMiniBoss:mini}=enemy;
        const cow=/cow/i.test(type), fog=/fogkeeper/i.test(type);
        const {b,r,o,s,m,t,w,y}=colors;
        const [lx,ly,rx,ry]=strides[frame];
        for(const left of [true,false]){
            const x=(left?9:17)+(left?lx:rx);
            const foot=(cow?30:62)+(left?ly:ry);
            // Split leather boots and old tyre treads.
            const top=cow?24:51;
            p(x,top,6,foot-top,ink);
            p(x+1,top,4,foot-top-2,b);
            p(x+1,foot-3,4,2,s);p(x+1,foot-3,2,1,t);
            if(!cow){
                p(x+1,top,4,4,left?r:m);p(x+1,top,3,1,left?o:t);
                p(x+2,top+2,1,1,w);
                p(x+1,top+4,4,1,ink);
            }
        }
        if(cow){
            // Keep every pixel of the original muzzle and horns exposed.
            for(const left of [true,false]){
                if(!broken)stamp(p,left?3:18,20,scrapShoulder,colors);
                else {p(left?9:21,21,2,4,b);p(left?9:21,22,2,1,t);}
                if(boss||mini){
                    const x=left?4:25;
                    p(x,13,3,8,ink);p(x+1,12,1,8,t);
                    p(x,16,3,2,boss?y:r);
                }
            }
            return;
        }
        // Wear the scrap below the jaw. Leave the artist's head untouched.
        for(let i=0;i<13;i++){
            const x=8+i, yy=23+i;
            p(x,yy,3,6,ink);p(x,yy+1,3,4,b);
            if(i%3===1){p(x,yy+1,2,3,y);p(x,yy+1,2,1,w);}
        }
        stamp(p,1,23,scrapShoulder,colors);
        if(boss||mini||fog)stamp(p,20,23,scrapShoulder,colors);
        else {p(24,26,6,4,b);p(25,27,5,2,r);p(25,27,2,1,o);}
        p(9,41,14,3,ink);p(10,41,12,2,b);p(13,41,5,3,t);p(14,42,3,1,ink);
        if(boss||mini){
            for(const x of [3,26]){
                if(boss){
                    p(x,13,3,12,ink);p(x+1,14,1,10,t);
                    p(x,13,3,3,r);p(x,16,3,1,y);
                }
                p(x-2,36,7,8,ink);p(x-1,37,5,6,s);p(x-1,38,5,2,r);
                p(x,38,1,1,w);
            }
            stamp(p,11,29,scrapShoulder,colors);
        }
    }

    function enemyFrame(enemy, image, frame) {
        const {type,isWaveBoss:boss,isMiniBoss:mini}=enemy;
        const rank=boss ? 2 : mini ? 1 : 0;
        const dir=enemy.direction||"south";
        const key=[type,rank,frame,dir,!!enemy.broken].join("/");
        if (cache.has(key)) return cache.get(key);
        const hot=type.startsWith("underworld");
        const tall=image.naturalHeight===64;
        const c=document.createElement("canvas");
        c.width=32; c.height=tall?64:32;
        const g=c.getContext("2d"), p=pixel(g);
        const colors=hot?charred:salvage;
        const {s:metal,t:rim}=colors;
        const signal=hot?"#fff06b":boss?"#f48aff":mini?"#ffc362":"#ff6847";
        const snake=/snake/i.test(type), skitter=/skitter/i.test(type);
        const spider=/spider|burrower/i.test(type), cow=/cow/i.test(type), hood=/hollow|mutantman/i.test(type);
        const robed=hood || type==="shieldbearer" || type==="summoner";
        const heavy=/fogkeeper|heavymutant/i.test(type);
        g.drawImage(image,0,0);
        if(skitter){
            // Animate feet behind the original skitter sprite.
            g.globalCompositeOperation="destination-over";
            const [lx,ly,rx,ry]=strides[frame];
            for(const [x,dy] of [[10+lx,ly],[18+rx,ry]]){
                p(x,21,4,8+dy,ink);p(x+1,22,2,6+dy,metal);p(x+1,26+dy,2,1,rim);
            }
            g.globalCompositeOperation="source-over";
        }
        if (spider) {
            // Draw additional jointed outer legs behind the intact carapace.
            g.globalCompositeOperation="destination-over";
            for (const dir of [-1,1]) {
                const [x,foot]=legs[(frame+(dir===1?2:0))%4][1];
                const root=dir<0?x:30-x;
                p(dir<0?root:20,16,12-x,2,ink);
                p(root,17,2,foot-17,ink); p(root,17,1,3,hot?"#f96620":"#71506b");
            }
            g.globalCompositeOperation="source-over";
            if(type==="spiderRunner") {p(14,19,4,1,"#c9ed5d");p(15,20,2,1,"#92ae43");}
            if(type==="spiderBrute"||rank)for(const x of [5,23]){p(x,16,4,4,ink);p(x,16,3,2,colors.r);p(x+1,16,1,1,rim);}
        }
        if (cow || heavy) {
            const hip=cow?24:51;
            g.clearRect(0,hip,32,c.height-hip);
            drawSalvage(p,enemy,colors,frame);
        }
        if (hood) {
            if(/hollow/i.test(type)) {
                p(14,31,4,10,"#73ffb4");p(11,34,10,4,"#73ffb4");
            } else {
                for(let i=0;i<4;i++)p(10+i*3,29+(i+frame)%2,3,2,hot?"#b33f26":"#465477");
            }
        }
        if (rank && !heavy && !cow) {
            // The warning paint and extra gear pick out elite enemies.
            const gold=boss?colors.y:colors.o;
            if(snake) {
                // Flared cobra hood with a double stripe.
                g.globalCompositeOperation="destination-over";
                p(5,5,21,10,ink);p(3,7,25,6,ink);p(6,6,19,8,metal);p(4,8,23,4,gold);
                p(7,6,2,7,signal);p(22,6,2,7,signal);
                g.globalCompositeOperation="source-over";

            } else if(robed) {
                const mantle=tall?26:16;
                stamp(p,1,mantle,scrapShoulder,colors);
                stamp(p,20,mantle,scrapShoulder,colors);
                p(10,mantle,12,2,colors.r);p(14,mantle,4,3,gold);
                p(15,mantle+1,2,1,signal);
            } else if(spider) {
                for(const x of [5,24]){
                    p(x,8,3,8,ink);p(x+1,7,1,7,rim);
                    p(x,11,3,2,colors.r);p(x,19,2,3,colors.w);
                }

            } else if(/bat/i.test(type)) {
                // Wing-mounted gold spurs follow the flap.
                for(const x of [4,25]){
                    p(x,11,3,5,ink);p(x+1,10,1,5,gold);
                    p(x-2,14,7,1,gold);p(x,15,3,2,signal);
                }

            } else {
                for(const x of [5,24]){p(x,16,3,7,gold);p(x,16,3,2,signal);}
                p(12,23,8,3,metal);p(14,23,4,2,signal);
            }
        }
        if(type==="shieldbearer"){
            if(!enemy.broken)stamp(p,2,15,guardShield,colors);
            else stamp(p,5,18,[".###..","#bmt#.","#srrb#","#tb##.","#b#..."],colors);
        }else if(type==="burrower"){
            p(12,18,8,3,"#a44d2b");p(13,18,6,1,"#ef9749");
            for(const x of [5,23]){p(x,16,4,7,ink);p(x+1,17,2,5,"#f6dfaa");}
        }else if(type==="summoner"){
            p(4,4,3,25,ink);p(5,7,1,21,"#b380ec");p(2,3,7,6,"#7c4a99");
            p(4,2,3,6,"#95ffe5");p(14,16,4,8,"#7f42a7");
        }
        if(dir==="west" || (snake && dir==="north")){
            const flipped=document.createElement("canvas");
            flipped.width=c.width;flipped.height=c.height;
            const fg=flipped.getContext("2d");
            fg.translate(32,0);fg.scale(-1,1);fg.drawImage(c,0,0);
            cache.set(key,flipped);return flipped;
        }
        cache.set(key,c);
        return c;
    }

    // Mount centres and top edge of each weapon in the original 32px art.
    // Order matches the idle, aim and recoil sprites.
    const mounts={
        mason:[[23,18],[24,15],[23,15]],
        nathan:[[23,18],[24,15],[23,15]],
        zach:[[22,17],[23,15],[22,15]],
        james:[[21,18],[21,19],[20,19]],
        cody:[[21,18],[21,17],[20,17]],
        britney:[[20,17],[22,12],[21,12]],
        brady:[[21,17],[22,15],[21,15]],
        rork:[[20,19],[21,16],[20,16]],
        knox:[[19,19],[21,16],[20,16]],
        william:[[21,17],[21,18],[20,18]],
        boomer:[[21,18],[21,15],[20,15]],
        gregory:[[21,20],[24,16],[23,16]]
    };
    function attachment(unit,image,p,scale){
        const type=unit.type;
        if(type==="noah")return;
        if(unit.attachment==="feed"){
            // A spare magazine on the belt stays visible over upgraded armor.
            const top=Math.round(40*scale);
            p(4,top,7,7,ink);p(5,top+1,5,5,"#865136");
            p(5,top+1,2,3,"#ffbd63");p(8,top+1,2,3,"#ffbd63");
            return;
        }
        if(unit.attachment!=="optic")return;
        const poses=survivorCombatPoseConfig[type];
        const pose=image===poses?.shootImage?2:image===poses?.aimImage?1:0;
        const lens="#97e6ff";
        // Bas carries a syringe upright at his side. Fit a narrow sight
        // along its barrel rather than putting a rifle scope over his arm.
        if(type==="bas"){
            const top=Math.round((pose===1?40:42)*scale);
            p(10,top,5,8,ink);p(11,top+1,3,5,"#386171");p(11,top+1,3,3,lens);
        }else if(type==="selena"||type==="radhesh"){
            const top=Math.round(34*scale);
            p(-10,top,6,4,ink);p(-9,top+1,4,2,lens);
        }else if(mounts[type]){
            const [cx,edge]=mounts[type][pose];
            const width=["mason","zach","nathan","gregory"].includes(type)?6:10;
            const left=2*cx-32-width/2,base=Math.round(edge*2*scale);
            p(left+1,base-2,width-2,3,ink);
            p(left,base-5,width,4,ink);
            p(left+1,base-4,width-2,2,"#465967");
            p(left+width-3,base-4,2,2,lens);
        }
    }
    // Draw in the survivor's local coordinates, after facing and recoil.
    function gear(unit, image, x, y, g = ctx, torsoScale=1) {
        const level=getSurvivorUpgradeLevel(unit);
        if(!level&&!unit.outfit&&!unit.attachment) return;
        const type=unit.type, accent=pigments[type] || "#ffdc81";
        const elite=level===3, p=pixel(g);
        const steel=elite?"#6c6074":"#53606a";
        const trim=elite?accent:"#bec6c2";
        g.save();
        g.translate(x,y);
        if(unit.outfit===2){
            const color="#ffc356",shade="#802d27";
            p(-11,22,22,4,shade);p(-10,22,18,2,color);
            for(let i=0;i<6;i++){p(-12-i,24+i*2,6,3,shade);p(-12-i,24+i*2,2,3,color);}
            p(5,27,5,5,shade);p(6,28,3,2,color);p(-10,47,6,3,color);p(4,47,6,3,color);
        }
        if(!level){
            attachment(unit,image,p,torsoScale);
            g.restore();return;
        }
        // Utility belt, brass buckle and field pouch.
        p(-10,41,20,4,ink);p(-8,42,16,1,"#86654b");p(-2,41,4,3,"#e4ad57");
        p(-12,40,6,7,ink);p(-11,41,4,4,"#906647");p(-11,41,4,1,"#e0b66d");
        if(level>=2){
            for (const side of [-1,1]){
                const sx=side<0?-18:9;
                p(sx,26,9,8,ink);p(sx+1,25,7,7,steel);p(sx+2,25,5,2,trim);
                p(sx+2,30,5,1,"#302e39");
                if(elite)p(sx+1,28,7,2,accent);
            }
            if(unit.attachment!=="optic"&&mounts[type]){
                const config=survivorCombatPoseConfig[type];
                const [cx,edge]=mounts[type][image===config.shootImage?2:image===config.aimImage?1:0];
                const left=2*cx-34,top=Math.round(edge*2*torsoScale);
                p(left,top-1,5,3,ink);p(left+1,top,3,1,trim);
            }
        }
        if(elite){
            // Individual veteran gear keeps the faces and hair recognizable.
            const helmet=["boomer","knox","rork","brady","cody"].includes(type);
            if(helmet){
                p(-13,6,26,6,ink);p(-10,2,20,8,ink);p(-8,3,16,6,steel);
                p(-11,6,22,4,steel);p(-13,9,26,2,accent);p(-2,3,4,6,trim);
            }else if(type==="noah"){
                p(-10,8,20,2,accent);p(-2,5,4,7,"#fff4ac");
                p(-2,28,4,10,trim);p(-5,31,10,3,trim);
            }else if(type==="james"||type==="william"||type==="bas"){
                p(-7,18,14,7,ink);p(-5,19,10,4,steel);
                for(const sx of [-9,5]){p(sx,19,4,6,ink);p(sx+1,20,2,4,accent);}
                p(-3,20,6,1,accent);
            }else{
                p(-12,8,24,4,ink);p(-11,9,22,2,accent);p(-16,11,6,3,accent);p(-18,14,5,2,accent);
            }
            if(type==="selena"){p(-19,31,2,9,trim);p(17,31,2,9,trim);}
            if(type==="gregory"){p(-15,34,6,4,accent);p(-13,38,3,3,trim);}
            if(type==="radhesh"){p(-16,33,5,5,trim);p(11,33,5,5,trim);}
        }
        attachment(unit,image,p,torsoScale);
        g.restore();
    }
    return {enemyFrame, gear, pigments};
})();

