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

    // A mechanical six-legged runner with alternating tripod contacts.
    // Each pair has its own contact, extension, lift and return poses.
    const legs = [
        [[5,21],[4,24],[8,26]], [[4,20],[5,25],[9,25]],
        [[5,21],[6,24],[7,26]], [[6,22],[4,23],[6,27]]
    ];
    function runner(g, frame, hot) {
        const p = pixel(g);
        const shell = hot ? "#be4524" : "#506b73";
        const light = hot ? "#ff9f38" : "#9ab6b5";
        const eye = hot ? "#fff48e" : "#ff5438";
        for (const dir of [-1,1]) {
            g.save();
            if (dir === 1) { g.translate(32,0); g.scale(-1,1); }
            const feet = legs[(frame + (dir===1 ? 2 : 0)) % 4];
            for (let j=0;j<3;j++) {
                const [x,y] = feet[j], joint=15+j*3;
                p(x+1,joint,10-x,3,ink); p(x,joint+1,3,y-joint,ink);
                p(x+1,joint+1,9-x,1,shell); p(x+1,joint+2,1,y-joint-2,light);
                p(x-1,y,3,1,ink);
            }
            g.restore();
        }
        p(10,12,12,12,ink); p(8,15,16,7,ink);
        p(11,12,10,3,shell); p(12,12,8,1,light);
        p(9,15,14,3,light); p(9,17,14,4,shell); p(11,20,10,3,"#30313e");
        p(10,16,12,4,ink); p(11,17,4,2,eye); p(17,17,4,2,eye);
        p(11,17,2,1,"#fff5c1"); p(17,17,2,1,"#fff5c1");
        p(14,21,4,2,light); p(11,22,2,3,ink); p(19,22,2,3,ink);
    }
    function skitterSource() {
        const c=document.createElement("canvas");
        c.width=c.height=32;
        runner(c.getContext("2d"),0,false);
        return c.toDataURL();
    }

    const strides = [[0,0,0,0],[-1,-2,1,0],[0,0,0,0],[1,0,-1,-2]];
    function enemyFrame(enemy, image, frame) {
        const {type,isWaveBoss:boss,isMiniBoss:mini}=enemy;
        const rank=boss ? 2 : mini ? 1 : 0;
        const key=type+"/"+rank+"/"+frame;
        if (cache.has(key)) return cache.get(key);
        const hot=type.startsWith("underworld");
        const tall=image.naturalHeight===64;
        const c=document.createElement("canvas");
        c.width=32; c.height=tall?64:32;
        const g=c.getContext("2d"), p=pixel(g);
        const metal=hot?"#79312d":"#435066", rim=hot?"#ff973d":"#a5b1c3";
        const signal=hot?"#fff06b":boss?"#f48aff":mini?"#ffc362":"#ff6847";
        const y=tall ? 62 : /cow/i.test(type) ? 30 : 27;
        const spider=/spider/i.test(type), cow=/cow/i.test(type), hood=/hollow|mutantman/i.test(type);
        const heavy=/fogkeeper|heavymutant/i.test(type);
        const [lx,ly,rx,ry]=strides[frame];
        if (/skitter/i.test(type)) {
            runner(g,frame,hot);
            if (type.endsWith("Splitter")) { p(15,10,2,5,"#ffbd38"); p(12,11,8,2,"#ff5d21"); }
        } else {
            g.drawImage(image,0,0);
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
            if(type==="spiderRunner") {p(14,12,4,1,"#c9ed5d");p(15,13,2,2,"#92ae43");}
            if(type==="spiderBrute"||rank) {p(10,12,13,3,metal);p(12,11,9,2,rim);p(15,12,3,2,signal);}
        }
        if(cow || heavy) {
            const hip=y-(tall?11:5);
            g.clearRect(0,hip,32,c.height-hip);
            for (const side of [-1,1]) {
                const x=(side<0?8:17)+(side<0?lx:rx);
                const foot=y+(side<0?ly:ry);
                p(x,hip,7,foot-hip,ink);
                p(x+1,hip,5,foot-hip-1,metal);
                p(x+1,hip,4,1,rim); p(x,foot-3,7,2,"#28232d");
            }
        }
        if (cow) {
            // Riveted jaw guard, plated flanks and swept horns.
            for (const side of [-1,1]) {
                const x=side<0?6:20;
                p(x,17,6,8,ink);p(x+1,18,4,5,metal);p(x+1,18,4,1,rim);
                p(x+2,21,2,1,"#e8b84f");
                p(side<0?6:21,9,5,3,rim);p(side<0?5:25,6,2,5,"#e6d4ae");
            }
            p(11,14,10,6,ink);p(12,15,8,4,metal);p(12,15,8,1,rim);
            p(13,17,2,1,ink);p(17,17,2,1,ink);
        }
        if (hood) {
            const mask=tall?18:9;
            p(12,mask,8,3,ink);p(13,mask+1,2,1,hot?"#ffbd4b":"#9cf6ea");
            p(17,mask+1,2,1,hot?"#ffbd4b":"#9cf6ea");
            if(/hollow/i.test(type)) {
                p(14,31,4,10,"#73ffb4");p(11,34,10,4,"#73ffb4");
            } else {
                for(let i=0;i<4;i++)p(10+i*3,29+(i+frame)%2,3,2,hot?"#b33f26":"#465477");
            }
        }
        if(heavy) {
            p(11,14,10,3,ink);p(12,15,8,1,signal);
            for(let i=0;i<3;i++)p(12,34+i*3,8,1,metal);
        }
        if (rank) {
            // Each boss family has its own silhouette and combat equipment.
            const gold=boss?"#f2c060":"#b6884e";
            if(cow) {
                for(const side of [-1,1]) {
                    const x=side<0?1:26;
                    p(x,5,5,10,ink);p(x+1,3,3,9,gold);p(x+1,1,2,5,"#fff0b5");
                    p(side<0?3:23,11,6,4,metal);p(side<0?3:23,11,6,1,rim);
                    p(x,16,5,7,metal);p(x,17,5,2,gold);
                }
                p(10,7,12,4,metal);p(11,8,10,1,gold);p(14,6,4,5,signal);
            } else if(/snake/i.test(type)) {
                // Flared cobra hood with a double stripe.
                g.globalCompositeOperation="destination-over";
                p(5,5,21,10,ink);p(3,7,25,6,ink);p(6,6,19,8,metal);p(4,8,23,4,gold);
                p(7,6,2,7,signal);p(22,6,2,7,signal);
                g.globalCompositeOperation="source-over";
                p(19,9,2,1,signal);p(19,11,1,3,"#ffe3ab");
            } else if(heavy || hood) {
                const mantle=tall?22:13;
                const fog=/fogkeeper/i.test(type);
                for(const side of [-1,1]){
                    const x=side<0?0:22;
                    p(x,mantle,10,9,ink);p(x+1,mantle+1,8,6,metal);p(x+1,mantle+1,8,2,gold);
                    p(x+3,mantle+4,4,2,signal);
                    p(x+2,mantle-(boss?9:5),3,boss?10:6,gold);
                    if(fog){p(x+2,5,4,18,ink);p(x+3,6,2,14,rim);p(x+3,4,2,4,signal);}
                    else if(tall){p(x,39,9,11,ink);p(x+1,40,7,7,metal);p(x+1,43,7,2,gold);}
                    else {p(x+3,21,3,9,gold);p(x+2,19,5,4,signal);}
                }
                const cy=tall?29:18;
                p(11,cy,10,7,ink);p(12,cy+1,8,5,gold);p(14,cy,4,7,signal);
                p(15,cy+1,2,4,"#fffbd0");
                // Seat the crest on the hood, including the padded heavy sprites.
                const brow=tall ? 9 : 4;
                p(9,brow-1,14,4,ink);p(10,brow,12,2,gold);
                for(const x of [10,15,20])p(x,brow-3,2,4,gold);
                p(15,brow,2,2,signal);
            } else if(spider) {
                for(const x of [7,22]){
                    p(x,7,3,9,ink);p(x+1,6,1,8,gold);
                    p(x,13,3,2,signal);p(x,19,2,4,"#fff1bb");
                }
                p(11,15,10,2,ink);
                for(const x of [12,18])p(x,15,2,2,signal);
            } else if(/bat/i.test(type)) {
                // Wing-mounted gold spurs follow the flap.
                for(const x of [4,25]){
                    p(x,11,3,5,ink);p(x+1,10,1,5,gold);
                    p(x-2,14,7,1,gold);p(x,15,3,2,signal);
                }
                p(13,12,6,3,ink);p(14,13,4,1,signal);
            } else {
                for(const x of [8,21]){p(x,8,3,7,gold);p(x,8,3,2,signal);}
                p(12,10,8,3,metal);p(14,10,4,2,signal);
            }
        }
        cache.set(key,c);
        return c;
    }

    // Draw in the survivor's local coordinates, after facing and recoil.
    function gear(unit, image, x, y) {
        const level=getSurvivorUpgradeLevel(unit);
        if(!level) return;
        const type=unit.type, accent=pigments[type] || "#ffdc81";
        const elite=level===3, p=pixel(ctx);
        const attacking=image!==getSurvivorImage(type);
        const steel=elite?"#6c6074":"#53606a";
        const trim=elite?accent:"#bec6c2";
        ctx.save();
        ctx.translate(x,y);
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
            if(attacking || ["cody","james","boomer","william","brady","britney"].includes(type)){
                if(["britney","brady","knox","rork","boomer"].includes(type)){
                    p(10,23,12,4,ink);p(11,24,9,2,steel);p(20,23,2,4,trim);
                }else if(["james","cody","william"].includes(type)){
                    p(17,33,8,5,ink);p(18,34,6,3,steel);p(19,34,2,3,trim);
                }else if(["zach","mason","nathan"].includes(type)){
                    p(13,27,8,3,ink);p(15,27,4,1,trim);
                }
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
        ctx.restore();
    }
    return {enemyFrame, skitterSource, gear, pigments};
})();

