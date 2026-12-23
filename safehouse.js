// A low-resolution, layered landscape. Its random sequence is independent of the maps.
(() => {
    const scene = document.getElementById("dusk");
    const c = scene.getContext("2d");
    c.imageSmoothingEnabled = false;
    let seed = 4521;
    const rand = n => Math.floor((seed = seed * 16807 % 2147483647) / 2147483647 * n);
    function box(x,y,w,h,ink) {
        c.fillStyle = ink;
        c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
    }
    function line(x,y,endX,endY,ink,t=1) {
        const count = Math.max(Math.abs(endX-x),Math.abs(endY-y),1);
        for(let i=0;i<=count;i++) box(x+(endX-x)*i/count,y+(endY-y)*i/count,t,t,ink);
    }
    function disc(x,y,r,ink) {
        for(let j=-r;j<=r;j++){
            const w = Math.round(Math.sqrt(r*r-j*j));
            box(x-w,y+j,2*w+1,1,ink);
        }
    }
    const black="#14131d", deep="#28202b", rust="#61313a", gleam="#ed8853";
    const sky=c.createLinearGradient(0,0,0,110);
    ["#462f50","#a84548","#f87542","#ffaf52","#ffda7d"].forEach((v,i)=>sky.addColorStop(i/4,v));
    box(0,0,544,150,sky);
    const glow=c.createRadialGradient(373,61,20,373,61,97);
    glow.addColorStop(0,"#ffdb65");glow.addColorStop(1,"#ff793400");
    box(240,0,280,126,glow);
    disc(373,59,31,"#ffda77"); disc(373,59,29,"#fff2a4");
    // Wind-sheared banks of clouds and trails across the sun.
    for(let i=0;i<40;i++){
        const x=rand(560),y=rand(75),w=12+rand(63);
        if(Math.abs(375-x)<60 && y<52)continue;
        for(let k=0;k<5;k++) box(x+rand(w)-w/2,y-rand(6),w/2+rand(16),1+rand(5),y<30?"#562a4477":"#be4b4170");
        box(x-w/3,y+3,w,1,"#ffc06685");
    }
    for(let i=0;i<85;i++)box(180+rand(364),rand(83),3+rand(33),1,"#ffb86961");
    box(320,66,42,1,"#ffaf57"); box(386,57,51,2,"#ffac57");
    for (const [x,y] of [[317,32],[329,37],[336,28],[310,40],[404,20]]){
        line(x-3,y-1,x,y+1,deep);line(x,y+1,x+3,y-1,deep);
    }
    // Distant mesas, ruined skyline and a switchback road.
    for(let j=0;j<3;j++){
        let drift=0;
        for(let x=0;x<544;x++){
            drift=Math.max(-5,Math.min(5,drift+rand(3)-1));
            const y=79+10*j+Math.sin(x/27+j*5)*5+Math.sin(x/12)*3+drift;
            box(x,y,1,122-y,["#ce6245","#a8443c","#77303a"][j]);
        }
        if(j===0)for(let i=0;i<44;i++){
            const x=220+rand(320),w=4+rand(12),y=47+rand(43);
            if(x>338 && x<408)continue;
            box(x,y,w,92-y,"#a8443c");box(x+2,y-3,w-3,5,"#a8443c");
            if(i%3===0)box(x+3,y-rand(13),1,18,"#a8443c");
            for(let k=0;k<12;k++)box(x+rand(w),y+rand(30),1,2,"#f781475e");
        }
    }
    box(0,101,544,49,"#8f4037");
    for(let j=0;j<49;j++){
        const x=375-j*1.25+Math.sin(j/7)*12,w=3+j*j/31;
        box(x-w,j+101,2*w,1,j%4?"#d46540":"#f68644");
        box(x-w,j+101,4,1,rust);box(x+w,j+101,6,1,rust);
    }
    for(let i=0;i<670;i++)box(rand(544),101+rand(49),1+rand(9),1,rand(2)?"#47213436":"#ffb45247");
    // Cross-braced reservoir, external ladder, catwalk.
    for(let x of [266,288])box(x,60,3,58,deep);
    for(let i=62;i<115;i+=16){
        line(268,i,289,i+16,deep);line(289,i,268,i+16,deep);
    }
    box(261,39,34,25,deep);box(283,39,11,24,rust);box(291,39,3,24,gleam);
    for(let y of [40,47,58,62])box(260,y,36,2,black);
    for(let i=0;i<10;i++)box(258+i*2,38-i,40-i*4,1,deep);
    box(277,24,1,9,deep);box(277,24,7,3,"#ff9d4a");
    box(257,65,42,2,black);
    for(let i=42;i<99;i+=4)box(258,i,5,1,black);
    box(258,42,1,65,black);box(262,42,1,65,black);
    // Poles and slack cables recede with the road.
    const posts=[[399,83,104,1],[414,69,108,1],[436,46,117,2],[480,10,132,4],[557,-22,142,5]];
    posts.forEach(([x,y,b,t],i)=>{
        box(x,y,t,b-y,deep); box(x-t*3,y+4,t*7,t,deep);
        for(const d of [-2,2])box(x+d*t,y+1,t,5,deep);
        if(!i)return;
        const [px,py,,pt]=posts[i-1];
        for(let d of [-2,2]){
            const start=px+pt*d,end=x+t*d;
            for(let a=start;a<end;a++){
                const u=(a-start)/(end-start);
                box(a,py+2+(y-py)*u+u*(1-u)*(end-start)*1.22,1,1,deep);
            }
        }
    });
    // Foreground barricades, scrub and the old safehouse.
    for(let x=0;x<544;x++){
        let y=144-Math.max(0,330-x)*.33-Math.max(0,x-378)*.21+Math.sin(x/14)*2+rand(4);
        if(x>312 && x<385)continue;
        box(x,y,1,150-y,deep);
        if(rand(9)===1)for(let i=0;i<6;i++)line(x,y,x+rand(10)-5,y-rand(10),deep);
    }
    box(493,73,51,65,black);box(490,70,54,5,black);
    box(507,56,37,17,black);box(517,48,17,10,black);
    box(502,83,26,8,rust);
    for(let i=503;i<530;i+=6)box(i,83,4,6,rand(2)?gleam:"#af4c37");
    for(let i=0;i<12;i++){
        box(491+i*5,63,1,8,black);
        box(236+i*6,94,1,14,black);
    }
    box(491,64,53,1,black);box(236,96,70,1,black);
    for(let x of [220,242,261,463,487,512]){
        let y=116+rand(15);
        box(x,y,24,17,black);box(x+1,y+1,22,1,rust);
        for(let i=0;i<4;i++)line(x+3+i*5,y+3,x+i*5,y+7,"#bc6b39",2);
    }
    for(let i=0;i<350;i++){
        const x=rand(544),y=rand(150);
        if(y<125 && x>220 && x<470)continue;
        if(y>143||x<220||x>460)box(x,y,rand(3)+1,1,"#ffc26544");
    }
    const landscape=c.getImageData(0,0,544,150);
    const crew=[["Masonsurv_aim",277,82,56],["JamesSurv_aim",234,91,50],["Britneychar_aim",439,86,54]].map(([name,x,y,w])=>{
        const img=new Image();
        img.onload=paintCrew;
        img.src="Images/"+name+".png";
        return {img,x,y,w};
    });
    function paintCrew(){
        c.putImageData(landscape,0,0);
        for(const {img,x,y,w} of crew){
            if(!img.naturalWidth)continue;
            const h=Math.round(w*img.height/img.width);
            box(x+4,y+h-3,w-8,3,black);
            c.save();
            if(x>400){c.translate(x*2+w,0);c.scale(-1,1)}
            c.drawImage(img,x,y,w,h);
            c.restore();
        }
    }
    // Block lettering with a chipped enamel face, stepped shadow and dark keyline.
    const letters={
        W:[17,17,17,21,21,31,10],A:[14,17,17,31,17,17,17],S:[15,16,16,14,1,1,30],
        T:[31,31,4,4,4,4,4],E:[31,16,16,30,16,16,31],L:[16,16,16,16,16,16,31],
        N:[17,25,25,21,19,19,17],D:[30,17,17,17,17,17,30],F:[31,16,16,30,16,16,16]
    };
    const g=document.getElementById("logoArt").getContext("2d");
    function type(word,y,dx,dy,edge,ink) {
        g.fillStyle=ink;
        [...word].forEach((ch,j)=>letters[ch].forEach((row,k)=>{
            for(let i=0;i<5;i++)if(row&(16>>i))g.fillRect(4+j*26+i*4+dx-edge,y+k*4+dy-edge,6+edge*2,5+edge*2);
        }));
    }
    for(const [word,y,tint,shade] of [["WASTELAND",2,"#fff0c9","#ac7860"],["DEFENSE",38,"#ffb448","#b64b28"]]){
        type(word,y,1,2,2,"#18151b");type(word,y,0,2,0,shade);type(word,y,0,0,0,tint);
    }
    g.globalCompositeOperation="source-atop";
    for(let i=0;i<500;i++){g.fillStyle=i%4?"#783e2538":"#3c171a91";g.fillRect(rand(235),rand(70),1+rand(3),1)}
})();
