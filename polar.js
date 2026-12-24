// The event window governs admission. A squad already deployed can finish
// after midnight, and cosmetic ownership never depends on today's date.
const northPole=(()=>{
    const id=k=>document.getElementById(k);
    const count=operations.polar.length;
    const opens=Date.UTC(2026,11,1),ends=Date.UTC(2027,0,1);
    const available=(now=Date.now())=>now>=opens&&now<ends;
    const key=n=>"wins.polar26_"+n;
    const complete=(n,stats=ledger.stats)=>stats[key(n)]>0;
    const clears=stats=>operations.polar.filter((_,i)=>complete(i+1,stats)).length;
    const earned=stats=>clears(stats)===count;
    const allowed=n=>available()&&Number.isInteger(n)&&n>=1&&n<=count&&
        operations.polar.slice(0,n-1).every((_,i)=>complete(i+1));
    const frameKey="outfit.base_frost";
    const active=()=>gameMode==="campaign"&&campaignSeries==="polar";
    const colors=["#38617c","#33436f","#4b485e","#304b55","#20384e"];
    const themes={},landmarks={};
    const sites=[
        [[120,345],[395,110],[861,196]],
        [[76,213],[497,116],[681,279]],
        [[118,408],[304,329],[844,378]],
        [[77,312],[466,80],[697,256]],
        [[226,277],[490,351],[894,181]]
    ];
    for(let i=0;i<count;i++){
        themes[i+1]={ground:["#8fadc0",colors[i]],grain:["#caddea","#537b98","#7399ac","#d9ecee"],
            roadEdge:"#233142",roadShoulder:"#67869c",road:"#53697c",roadWear:"#819bae",
            structure:"#763f46",roof:"#aa5960",accent:"#ffcb76",foliage:["#103c43","#24645f","#4d907c"],
            propTypes:["tree","debris","building"]};
        landmarks[i+1]=sites[i].map(([x,y])=>({x,y,type:"polar",w:80,h:58}));
    }
    function art(g,level){
        const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
        function landmark(x,y){
            const red="#b43d4c",gold="#ffcb64",ice="#e1fbff",dark="#172337",green="#237461";
            if(level===1){
                // Postal van with a parcel tied to the roof.
                box(x-37,y+13,77,5,"#1a293877");
                box(x-35,y-14,48,29,dark);box(x-33,y-12,44,24,red);
                box(x+11,y-8,19,22,dark);box(x+13,y-6,15,17,red);
                box(x+17,y-5,10,8,"#91dcf0");box(x+25,y+4,10,9,red);
                box(x+31,y+5,5,4,gold);box(x-35,y-16,48,5,ice);
                for(const dx of [-24,16]){box(x+dx-6,y+9,12,12,dark);box(x+dx-3,y+12,6,6,"#74849b");}
                box(x-22,y-6,20,12,ice);
                for(let k=0;k<10;k++){box(x-22+k,y-6+Math.floor(k/2),2,2,red);box(x-4-k,y-6+Math.floor(k/2),2,2,red);}
                box(x-20,y-28,19,12,green);box(x-12,y-28,4,12,gold);
            }else if(level===2){
                for(let j=0;j<14;j++){
                    box(x-6-j,y-20+j*3,4,4,dark);box(x+2+j,y-20+j*3,4,4,dark);
                    if(j%3===1)box(x-6-j,y-20+j*3,12+j*2,3,red);
                }
                box(x-12,y-28,24,10,dark);box(x-9,y-26,18,6,gold);
                box(x-4,y-32,8,4,red);box(x-22,y+20,44,5,ice);
                for(const d of [-1,1])for(let k=-3;k<=3;k++)box(x+d*(23-Math.abs(k)*2),y-24+k*3,3,3,"#89fcdb");
            }else if(level===3){
                for(let j=-40;j<40;j+=8)box(x+j,y+10,4,15,"#593a35");
                for(const dy of [12,21])box(x-40,y+dy,80,2,dark);
                box(x-34,y-22,28,32,red);box(x-24,y-18,13,12,gold);
                box(x-37,y-25,34,5,ice);box(x-6,y-10,36,20,green);
                box(x+13,y-23,11,13,dark);box(x+10,y-26,17,5,dark);
                box(x-36,y+7,70,6,red);box(x+28,y-6,5,6,gold);
                for(let dx=-27;dx<=22;dx+=16){box(x+dx-6,y+9,12,11,dark);box(x+dx-3,y+12,6,5,gold);}
            }else if(level===4){
                cabin(x,y+17,3);
                for(const dx of [-23,16]){
                    box(x+dx,y-30,8,23,red);
                    for(let h=0;h<3;h++)box(x+dx,y-30+8*h,8,4,ice);
                    box(x+dx-2,y-31,12,3,dark);
                }
                box(x-8,y-16,16,16,dark);box(x-6,y-14,12,12,gold);
                box(x-1,y-13,2,6,dark);box(x,y-9,4,2,dark);
            }else{
                for(let i=0;i<3;i++){
                    const l=x-31+i*15,t=y-11-i%2*9;
                    box(l,t,14,19,i===1?green:"#92334b");box(l+5,t,3,18,gold);box(l,t+4,14,3,gold);
                }
                box(x-34,y,57,14,red);box(x-35,y-13,7,18,red);
                box(x-35,y-14,8,4,ice);box(x-34,y,58,3,gold);
                for(let k=0;k<6;k++)box(x+19+k*2,y+7-k*3,6,7,red);
                for(const dx of [-23,10])box(x+dx,y+14,5,5,dark);
                box(x-36,y+18,68,4,gold);box(x+31,y+13,5,7,gold);
            }
        }
        if(!level){
            const sky=g.createLinearGradient(0,0,0,78);
            sky.addColorStop(0,"#0b192e");sky.addColorStop(1,"#427894");box(0,0,186,78,sky);
            for(let i=0;i<186;i++){
                const y=21+Math.sin(i*.043)*8;
                box(i,y-17,1,19,"#37efc124");box(i,y-7,1,9,"#71ffcd44");box(i,y,1,3,"#8de5c947");
                if(i%4===0)box(i,(i*i*7+i)%47,1,1,"#dcfcff");
            }
            box(0,61,186,17,"#accadd");box(0,61,186,3,"#e1fbff");
        }
        function fir(x,y,s){
            box(x-s,y-s*4,2*s,5*s,"#43313a");
            for(let k=2;k>=0;k--){
                const top=y-(14-k*3)*s;
                for(let r=0;r<5+k;r++){
                    const width=r+1;
                    box(x-width*s,top+r*s,2*width*s,s,r<2?"#e6fcff":"#144349");
                    box(x-width*s,top+r*s,s,s,"#95d6df");
                }
                box(x+(k%2?-2:1)*s,top+3*s,s,s,k===1?"#ff7762":"#ffdc74");
            }
            box(x-s,y-15*s,2*s,2*s,"#ffdf85");
        }
        function cabin(x,y,n){
            const shade=["#853d44","#285466","#974d36","#6c3951","#344f7d"][n];
            box(x-32,y-29,64,32,"#1e2936");box(x-30,y-27,60,27,shade);
            box(x+15,y-46,7,15,"#592d3b");box(x+14,y-46,10,3,"#ddf6ff");
            for(let i=0;i<8;i++){
                box(x-12-3*i,y-44+i*2,24+6*i,3,"#8eb6cb");
                box(x-12-3*i,y-44+i*2,24+6*i,2,"#f2ffff");
            }
            box(x-35,y-28,70,4,"#192a36");box(x-6,y-17,12,17,"#252437");
            box(x-4,y-15,8,6,"#e49c47");
            for(const off of [-23,12]){
                box(x+off-2,y-18,15,12,"#2d2534");
                for(const col of [0,6])box(x+off+col,y-16,5,8,"#ffe099");
            }
            for(let i=-5;i<=5;i++)box(x+i*6-1,y-24,3,3,["#ff6659","#ffe38e","#64efa6"][(i+5)%3]);
            box(x-34,y,68,3,"#ccebf4");
        }
        if(!level){
            fir(26,61,2);fir(58,63,3);cabin(107,62,0);fir(153,65,2);fir(172,68,3);
        }else{
            for(const [i,[x,y]] of sites[level-1].entries()){
                if(i===1)landmark(x,y);
                else cabin(x,y+18,level-1);
                for(const side of [-1,1])if(isMapAreaClearOfRoad(x+side*56,y,30,42))fir(x+side*56,y+18,2);
            }
        }
    }
    function refresh(){
        const live=available();
        id("polarRibbon").hidden=id("polarCampaignButton").hidden=!live;
        id("campaignSummary").textContent=live?"North Pole · "+clears()+" / "+count+" maps cleared":"Two regions, 12 operations";
        if(!live)return;
        const n=clears();
        id("polarProgress").textContent=n+" / "+count+" CLEARED   ·   "+(earned()?"BORDER EARNED":"VIEW OPERATIONS")+"  →";
        id("polarPortrait").src=getSurvivorPortraitSource(playerProfile.portrait||"mason");
    }
    function equip(){
        if(!earned())return;
        ledger.equip(frameKey,ledger.stats[frameKey]?0:1);
        decorations.look();
    }
    function prize(parent){
        parent.replaceChildren();
        const img=document.createElement("img");
        img.src=getSurvivorPortraitSource(playerProfile.portrait||"mason");img.alt="";
        img.className="polarAvatar";
        const text=document.createElement("strong");
        text.textContent=earned()?"Christmas 2026 · Frostlight border":"North Pole · "+clears()+" / "+count+" cleared";
        parent.append(img,text);
        if(!earned())return;
        const b=document.createElement("button");b.type="button";
        b.textContent=ledger.stats[frameKey]?"Remove border":"Equip border";
        b.onclick=()=>{
            equip();
            if(parent===id("polarPrize"))prize(parent);
            else armory.refresh();
            document.querySelector("#polarPrize:not([hidden]) button, #outpost[open] .polarAward button")?.focus({preventScroll:true});
        };
        parent.append(b);
    }
    function bind(){
        art(id("polarArt").getContext("2d"));
        id("polarCampaignButton").onclick=()=>{if(available())showLevelSelect("polar");else refresh();};
        refresh();
        document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
    }
    return {available,active,allowed,complete,clears,earned,key,frameKey,refresh,prize,bind,art,themes,landmarks};
})();
