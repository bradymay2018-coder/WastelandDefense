// Standard Gamepad mapping. Send actions through the same controls as mouse and keyboard.
const controller=(()=>{
    const id=k=>document.getElementById(k);
    let last=[],x=480,y=270,aim=false,previous=0,index=-1,used=false;
    document.addEventListener("pointermove",()=>{aim=false;});
    window.addEventListener("gamepaddisconnected",()=>{
        if(used&&gameRunning&&waveRunning&&!gamePaused)id("pauseButton").click();
        last=[];used=aim=false;
    });
    function poll(t){
        if(!navigator.getGamepads||document.hidden)return;
        let pad;
        try{pad=Array.from(navigator.getGamepads()).find(p=>p&&p.mapping==="standard");}catch{return;}
        if(!pad)return;
        const dt=Math.min(.05,(t-previous)/1000);previous=t;
        const buttons=pad.buttons.map(b=>b.pressed),hit=i=>buttons[i]&&!last[i];
        const axis=v=>Math.abs(v)>.19?Math.sign(v)*v*v:0;
        const dx=axis(pad.axes[0]),dy=axis(pad.axes[1]);
        const dialog=document.querySelector("dialog[open]");
        const popup=["restartConfirm","returnMenuConfirm","storyDialogue"].map(id).find(el=>el?.offsetWidth);
        const battle=gameRunning&&!dialog&&!popup;
        const root=dialog||popup||document;
        const move=hit(12)||hit(14)?-1:hit(13)||hit(15)?1:0;
        if(move){
            const controls=Array.from(root.querySelectorAll("button:not(:disabled),input[type=checkbox],select,[role=button][tabindex]"))
                .filter(b=>b.offsetWidth&&b.offsetHeight&&getComputedStyle(b).visibility==="visible");
            const i=controls.indexOf(document.activeElement);
            const next=controls[i<0?0:(i+move+controls.length)%controls.length];
            next?.focus();next?.scrollIntoView({block:"nearest"});aim=false;
        }
        if(battle&&(dx||dy||hit(4)||hit(5))){
            aim=true;
            const choices=id("inGameSurvivorList").children;
            if((hit(4)||hit(5))&&choices.length){
                index=(index+(hit(5)?1:-1)+choices.length)%choices.length;
                choices[index].click();
            }
            x=Math.max(1,Math.min(959,x+dx*dt*520));y=Math.max(1,Math.min(539,y+dy*dt*520));
            mouseX=x;mouseY=y;mouseOnCanvas=true;
        }
        if(hit(0)){
            if(dialog||popup){
                const active=document.activeElement;
                if(popup===id("storyDialogue")&&!dialog)id("dialogueContinue").click();
                else if(root.contains(active))active.click();
                else root.querySelector("button")?.focus();
            }else if(battle&&aim){
                const r=canvas.getBoundingClientRect();
                canvas.dispatchEvent(new MouseEvent("click",{bubbles:true,clientX:r.left+x*r.width/960,clientY:r.top+y*r.height/540}));
            }else if(document.activeElement?.offsetWidth&&document.activeElement!==document.body)document.activeElement.click();
            else if(battle)aim=true;
        }
        if(hit(1)){
            if(dialog)dialog.close();
            else if(popup===id("storyDialogue"))id("dialogueContinue").click();
            else if(popup)popup.querySelector("button[id*='ancel']")?.click();
            else if(battle){id("cancelPlacementButton").click();aim=true;}
            else Array.from(document.querySelectorAll("button")).find(b=>b.offsetWidth&&/back/i.test(b.id))?.click();
        }
        if(battle){
            if(hit(9))id(waveRunning?"pauseButton":"startWaveButton").click();
            if(hit(3)&&inspectedSurvivor)id("upgradeSurvivorButton").click();
            if(hit(2))id("speedButton").click();
            if(hit(6)||hit(7)){tactics.arm(hit(6)?"mine":"strike");aim=true;}
        }
        if(buttons.some(Boolean)||dx||dy)used=true;
        last=buttons;
    }
    function draw(){
        if(!aim||!gameRunning)return;
        ctx.save();ctx.translate(Math.round(x),Math.round(y));
        for(const [width,color] of [[5,"#15171c"],[2,"#fff293"]]){
            ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
            for(let i=0;i<4;i++){ctx.moveTo(4,0);ctx.lineTo(12,0);ctx.rotate(Math.PI/2);}
            ctx.stroke();
        }
        ctx.restore();
    }
    return {poll,draw};
})();
