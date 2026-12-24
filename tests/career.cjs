// Exercise the actual browser save module against a receipt-aware RPC double.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const disk=new Map(),accounts=new Map(),receipts=new Set();
let seq=0,loseResponse=true;
const env={
    window:{addEventListener(){}},document:{getElementById:()=>null},armory:{refresh(){}},
    localStorage:{setItem:(k,v)=>disk.set(k,v),getItem:k=>disk.get(k)},
    createRunId:()=>String(++seq),gameMode:"campaign",supabaseUser:{id:"one"},
    supabaseClient:{async rpc(name,{p_owner,p_event,p_patch}){
        assert.equal(name,"sync_defender_career");assert.equal(p_owner,env.supabaseUser.id);
        const data=accounts.get(p_owner)||{};
        if(p_event&&!receipts.has(p_event)){
            receipts.add(p_event);
            for(const [k,n] of Object.entries(p_patch)){
                if(k.startsWith("streak."))data[k]=Math.max(n,data[k]||0);
                else if(/^(outfit|mod)\./.test(k))data[k]=n;
                else data[k]=(data[k]||0)+n;
            }
            accounts.set(p_owner,data);
            if(loseResponse){loseResponse=false;throw Error("simulated lost response");}
        }
        return {data};
    }},
    survivors:[],tactics:{enabled:true},theatre:{note(){}}
};
function load(){return vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../career.js"),"utf8")+"\nledger",{...env});}
const settle=()=>new Promise(r=>setImmediate(r));
(async()=>{
    const unit={type:"mason",telemetryActiveSeconds:5,damageDealt:400,kills:2};
    env.survivors=[unit];
    let l=load();l.start();l.deploy(unit);l.defeat({type:"spider"});l.checkpoint(true);await settle();
    assert.equal(l.stats["xp.mason"],16);
    assert.match(l.status(),/pending/);
    l=load();await l.sync();
    assert.equal(l.stats["kills.mason"],2);assert.equal(l.stats["damage.mason"],400);
    assert.equal(receipts.size,1);
    l.equip("mod.mason",1);l.equip("outfit.mason",2);await settle();
    assert.equal(accounts.get("one")["mod.mason"],1);
    assert.equal(accounts.get("one")["outfit.mason"],2);
    accounts.get("one")["xp.mason"]+=50;
    await l.sync();assert.equal(l.stats["xp.mason"],66);
    // A profile frame is exclusive. Reconnecting on a fresh device must
    // restore the event clears and the selected frame together.
    for(let n=1;n<=5;n++)accounts.get("one")["wins.polar26_"+n]=1;
    l.equip("outfit.base_frame",1);
    l.equip("outfit.base_frost",1);
    await settle();
    assert.equal(accounts.get("one")["outfit.base_frame"],0);
    assert.equal(accounts.get("one")["outfit.base_frost"],1);
    disk.clear();
    const restored=load();await restored.sync();
    for(let n=1;n<=5;n++)assert.equal(restored.stats["wins.polar26_"+n],1);
    assert.equal(restored.stats["outfit.base_frost"],1);
    restored.equip("outfit.base_frame",2);await settle();
    assert.equal(accounts.get("one")["outfit.base_frost"],0);
    env.supabaseUser={id:"two"};env.gameMode="sandbox";
    const two=load();await two.sync();assert.equal(two.stats["xp.mason"],undefined);
    assert.equal(two.stats["outfit.base_frost"],undefined);
    two.start();two.deploy(unit);two.checkpoint(true);two.finish();
    assert.equal(accounts.has("two"),false);
    env.supabaseUser=null;
    const guest=load();guest.equip("outfit.mason",1);assert.equal(load().stats["outfit.mason"],1);
    assert.equal(accounts.size,1);
    console.log("Career cache, retry, offline receipt, equipment, account isolation and Sandbox checks passed.");
})().catch(err=>{console.error(err);process.exitCode=1;});
