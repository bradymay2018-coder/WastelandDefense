// Synthesized in the browser so local copies play without fetching audio.
// All voices share the existing master mute and one bounded, filtered noise bed.
const soundscape = (() => {
    let audio, bed, score, noise, wind, air, nextBeat=0, beat=0, nextStep=0, nextBlast=0;
    let bossWave=false, active=false, musicOn=false;
    function open(){
        if(gameAudioMuted)return false;
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)return false;
        try{
            audio=window.jamesAudioContext ||= new Audio();
            if(!window.wastelandSoundGain){
                const master=audio.createGain();
                master.connect(audio.destination);
                window.wastelandSoundGain=master;
            }
            if(!bed){
                bed=audio.createGain();bed.gain.value=0;bed.connect(window.wastelandSoundGain);
                score=audio.createGain();score.gain.value=0;score.connect(bed);
                noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
                const data=noise.getChannelData(0);
                let seed=217;
                for(let i=0;i<data.length;i++)data[i]=2*((seed=seed*16807%2147483647)/2147483647)-1;
                wind=audio.createBiquadFilter();wind.type="bandpass";wind.frequency.value=340;wind.Q.value=.72;
                const gain=audio.createGain();gain.gain.value=.043;
                wind.connect(gain);gain.connect(bed);
            }
            if(audio.state==="suspended")audio.resume().catch(()=>{});
            return true;
        }catch{return false;}
    }
    function voice(source,at,duration,level,output,attack=.005){
        const amp=audio.createGain();
        amp.gain.setValueAtTime(.0001,at);
        amp.gain.exponentialRampToValueAtTime(level,at+attack);
        amp.gain.exponentialRampToValueAtTime(.0001,at+duration);
        source.connect(amp);amp.connect(output);
    }
    function tone(f,end,t,d,v,output=bed,wave="sine",rise=.005){
        const osc=audio.createOscillator();osc.type=wave;
        osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+d);
        voice(osc,t,d,v,output,rise);osc.start(t);osc.stop(t+d+.01);
    }
    function rush(hz,t,d,v,output=bed){
        const src=audio.createBufferSource(),filter=audio.createBiquadFilter();
        src.buffer=noise;filter.type="lowpass";filter.frequency.value=hz;
        src.connect(filter);voice(filter,t,d,v,output);
        src.start(t,t%1);src.stop(t+d+.01);
    }
    function reset(){beat=0;nextStep=nextBeat=nextBlast=0;bossWave=false;}
    function wave(boss){
        bossWave=boss;
        if(!open())return;
        beat=0;nextBeat=audio.currentTime+.08;
    }
    function warning(){
        if(!audio||gameAudioMuted)return;
        bossWave=true;
        for(const offset of [0,.26]){
            tone(184,92,audio.currentTime+offset,.49,.065,bed,"triangle");
            rush(620,audio.currentTime+offset,.36,.11);
        }
    }
    function blast(heavy){
        if(!audio||gameAudioMuted||audio.currentTime<nextBlast)return;
        const t=audio.currentTime;nextBlast=t+.055;
        tone(heavy ? 126 : 155,34,t,heavy ? .56 : .39,.135);
        rush(1700,t,.14,.17);rush(440,t+.025,.72,.26);
    }
    function weapon(type,t){
        if(!audio||!bed)return;
        if(["brady","nathan","boomer","cody","britney"].includes(type)){
            tone(124,38,t,.24,.079);
            rush(920,t,.25,.125);
            if(type==="brady")rush(3400,t+.15,.082,.043);
        }else if(type==="james"||type==="william")rush(1900,t,.42,.078);
        else if(type==="selena")tone(1450,660,t,.086,.022,bed,"triangle");
    }
    function victory(){
        if(!open()||!fieldUI.options.music)return;
        const t=audio.currentTime;
        [146.83,220,293.66,369.99,440,587.33].forEach((f,i)=>{
            const start=t+i*.13;
            tone(f,f,start,.84,.042,window.wastelandSoundGain,"triangle",.018);
            tone(f/2,f/2,start,.94,.036,window.wastelandSoundGain);
        });
    }
    function footstep(t){
        if(t<nextStep||!enemies.length)return;
        // Alternate the foreground voices in a crowd instead of stacking
        // one source for every member of a pack on every frame.
        const e=enemies[Math.floor(t*5)%enemies.length];
        nextStep=t+.17;
        if(e.stunTimer>0||e.finished||e.health<=0)return;
        const type=e.type.toLowerCase();
        if(e.isWaveBoss||e.isArmored||/heavy|fogkeeper/.test(type)){
            tone(93,44,t,.16,.033);rush(510,t,.12,.072);nextStep+=.15;
        }else if(type.includes("skitter")){
            tone(1190,560,t,.037,.013);rush(3100,t+.047,.034,.04);
        }else if(type.includes("spider")){
            rush(3300,t,.043,.033);rush(2300,t+.057,.036,.03);
        }else if(type.includes("snake"))rush(5100,t,.22,.023);
        else if(type.includes("bat"))rush(880,t,.16,.055);
        else if(type.includes("hollow"))tone(390,340,t,.31,.009);
        else rush(850,t,.119,.056);
    }
    function music(t){
        if(t<nextBeat-.085)return;
        const at=Math.max(t,nextBeat),n=beat%16;
        const threat=playerHealth<=30||enemies.length>14;
        const root=(campaignSeries==="underworld"?[55,58.27,49,41.2]:[73.42,55,65.41,49])[Math.floor(beat/16)%4];
        const slow=[1,1.5,2,2.4,2,1.5,1.333,1.5];
        const freq=root*slow[Math.floor(n/2)];
        if(n%4===0){
            tone(root,root,at,1.18,.045,score,"triangle",.058);
            tone(root*3,root*3,at,1.37,.012,score,"sine",.15);
        }
        if(n%2===0||bossWave){
            const note=freq*(n%2?1.5:2);
            tone(note,note,at,.45,.019,score,"triangle",.009);
        }
        if(n%4===0||(bossWave&&n%4===2))tone(115,37,at,.23,.057,score);
        if(n===4||n===12)rush(1500,at,.13,.054,score);
        if(bossWave && n%2)rush(5800,at,.058,.026,score);
        if(threat && n%2===1)tone(root*2,root,at,.14,.023,score,"triangle");
        nextBeat=at+(bossWave ? .148 : threat ? .174 : .211);beat++;
    }
    function tick(){
        if(!bed)return;
        const audible=gameRunning&&!gamePaused&&!gameAudioMuted&&!document.hidden;
        const t=audio.currentTime;
        if(audible!==active){
            active=audible;bed.gain.setTargetAtTime(active?1:0,t,.035);
            if(active){
                air=audio.createBufferSource();
                air.buffer=noise;air.loop=true;air.connect(wind);air.start();
            }else if(air){
                air.stop(t+.15);
                air=null;
            }
        }
        const enabled=audible&&waveRunning&&fieldUI.options.music;
        if(enabled!==musicOn){
            musicOn=enabled;score.gain.setTargetAtTime(enabled?1:0,t,.09);
        }
        if(!audible)return;
        wind.frequency.value=(campaignSeries==="underworld"?172:390)+58*Math.sin(t*.72);
        if(waveRunning)footstep(t);
        if(enabled)music(t);
    }
    // Unlock on player interaction, including resuming or enabling sound.
    document.addEventListener("pointerdown",()=>{if(gameRunning&&!gameAudioMuted&&!bed)open();});
    // Browsers can stop animation callbacks as soon as a tab is hidden.
    document.addEventListener("visibilitychange",tick);
    function cue(action){
        if(!open())return;
        const t=audio.currentTime;
        const pitch=action==="sell"?520:310;
        tone(pitch,pitch,t,.09,.041,bed,"triangle");
        tone(pitch,pitch*(action==="sell" ? .6:1.6),t+.065,.18,.038,bed,"triangle");
    }
    return {open,reset,wave,warning,weapon,blast,tick,victory,cue};
})();
