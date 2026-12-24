// Each space separates a pack. A number repeats the
// preceding enemy, ! marks a lieutenant and * marks the final boss. Mixed
// packs use the exact spawn order in the preview and in the game.
const campaignCodes = {
    outskirts: { S:"spider", K:"skitter", C:"wastelandcow", N:"mutantsnake",
        T:"mutantsnakered", R:"spiderRunner", B:"spiderBrute", M:"mutantman",
        H:"hollow", G:"fogkeeper", L:"heavymutant" },
    underworld: { S:"underworldSpider", K:"underworldSkitter", C:"underworldCow",
        A:"underworldBat", M:"underworldMutantman", H:"underworldHollow",
        G:"underworldFogkeeper", L:"underworldHeavymutant" }
};
const campaignSchedules = {
    outskirts: [
        // The Outskirts. Establish the corner, then break the herd.
        ["S6","S6 K2","S7 K3","S8 K4","S6 K4 C",
         "S4C S5K4","C S8 K6","S5K3 S5K4 C2","C2 S8 K6","S7K4 !C S4K4",
         "S6C2 K8S5","C3 S8K8","S6C2 S7K9 C","C3 S6K8 S6K5","S8C2 *C S6K8"],
        // Highway. Splitters appear alone before the skitter convoy.
        ["S7","S6 K4","S8K6","S6K3 N","S6 NK3 S6",
         "S6C N2 K5","S5N S4NK5 C","S7N2 CH K5","N2 S6C2 S4NK5","S6C2 !N SK6N",
         "S6N2 C2H K6N","C2N2 K7 S7N2","N3 S7K7 CHC","C2HN S6N3 K10N","S6C2 *N K6N2 HNK4"],
        // Dead Zone. Medics escorted by mutant patrols.
        ["S7 K3","S6K5 S4","S6M K5","M S6K4 M","S5M MK6 M",
         "M2 S7K7 M","MH S8 M2K4","S6M2 K8 MH","M3 S8K6 MHM","S6 !M S5HK6M",
         "S7M3 K6M MHM","M2HM S7K8 M2","S6M2H M2K10 M2","M2HM2 S8K8 M2H","M2S6 *M HM2 K10M2"],
        // Ruins. Fast flanks overtake the slower front line.
        ["S7R3","R5 S7K3","S6 R6 B2","B2 S7K4 R6","C S7R6 BK4",
         "C2 R8 S5NK4","S8B3 R9 N2","C2B2 K7R6 S6N2","B4C R9 K6N2","C2 !B S8R8 N2K5",
         "B3C2 S6K6 R9N2","C3 N3 R10K8 B2","B4N3 C2K7 R11S6","C3B3 N3 K9R12","C2B2 *C N3 R10K9B2"],
        // Industrial District. Red splitters resist fire.
        ["S7K4","S6 M2 K4","S6C K5M","M2 S7K4 N","C2 S6K6 MH",
         "N2 S8K5 C2M","S8C2 T K6M2","M2HC N2 S8K7","C2M2 S8NT K8N","C2M !G S7HK6 N2",
         "M2C2 TN2 K9S7 M","S6C3 HMT N2K8","C2T M2HN2 K9S8","G C3M2 HNT K8N2","C3 *L M2HK6 TN2S6"],
        // Safe Zone. Pressure from both the fast and armored columns.
        ["S8K5","S7M K6C","C2 S8K5 N","C2H S6M2 K6","M2C2 S8N2 K7",
         "CHM2 N2K5 S7C","C2N2 S6K8 M2H","G N2K8 M2TC","M3C2 TN2 K8S8","C2T !G N2H S7K8M",
         "M2L N2C2 S7K9H","C3H T2N2 M3K10","G M2C3 NT2 S9K9","LC2 HN3T M3K10","G *L C3HM2 N2TK9 S8"]
    ],
    underworld: [
        // Ember Gate. Ember skitters split, so stagger them at first.
        ["S7","S8 K","S7K2 S4","K2 S8 C","CS5 K2 S5",
         "C2 S8 K3","S6K2 C2 S6K2","C2 S8K4 M","S8M2 C2 K4S5","C2 !C S8K4",
         "M2C2 S8K5 S6","C3 K4 S7M2K2","M3 S8K5 C3","C3M2 S8K4 S6K3","C2 *C M2S8 K6S5"],
        // Cinder Trench. Bats dive past an armored vanguard.
        ["S8","S6K2 S4","S7A K2","S8 K2 A2","C2 S6A2 K2",
         "M2 S8K3 A2","C2 S7A2 S5K3","A3 CK2M S9","C2M2 S8K3 A3","S6C2 !A K4S6 A2",
         "C3 S8A3 M2K3","M2C2 A3 S7K5A","C3 S7K4 A4M2","L C2M2 K4A4 S8","C3 *L S8K4 A4M"],
        // Ashen Cathedral. A lone healer first, then paired processions.
        ["S8 K","M S7K2","S7M2 K2","S6M H S6K2","M2H S8K3",
         "M2C S8K3 HM","G S8M K3M","M2HC S6K4 M2","G S7M2H K4C","M2 !G HS8 M2K3",
         "G M3H S8K4 M","C2HM M3 K4S7H","GCH M3K4 S7M2","G2 M3H S8HK4","G *L HM3 S8K4M2"],
        // Foundry. Bring explosives for the long armor train.
        ["S8C","S8M K2","C2 S8K2","M2C S7K3","C3 S7M K3",
         "L S7C2 K2","C3M S8K3 A","L C2S6 K3A2","C3H M2K3 S7A2","C3 !L S8K3 A2",
         "L C3M S7A3 K3","C4H S8M2 K4A2","LC2 C2M2 K4A3","L2 C3H S8K4 A2","LC2 *L C3HM S7K4A2"],
        // Bone Orchard. Small flights, then alternate bats and splitters.
        ["S8 K","S7A S4","S8K2 A","S7K2 M A2","S6A2 K3 M2",
         "M2H S7K3 A2","A3 S8M K4","C2A2 K4 S7HM","A3 M2HK3 S8A","M2K3 !H S7A3 K2",
         "S8A3 K4M2 HA2","C2H A4 S7K5 M","A3M2 K4H S7A3K","G M3H A4 K5S8","M2A2 *G HK4 S7A4K2"],
        // Throne. The last escort follows the boss into the choke.
        ["S8M K","S8C K2","M2 S7A2 K2","C2M S8K3 A","M2CH S8K3 A2",
         "C3 S7A3 K4","G M2H S8K4","LC S7M2 K3A3","GCM H S8A3 K4","C2M2 !G HA3 S7K4",
         "L C3H M2K4 S7A3","G M3C2 A4K4 HS6","LC2 M2HA3 S8K5","G2 C3HM K5A4 S7","G *L HC3M2 A4K5 S8M"]
    ]
};
// The seasonal route has its own roads and packs. It never receives a
// numbered Endless map ID or enters the ranked daily rotation.
const polarRoads=Object.fromEntries([
    [[0,134],[248,134],[248,390],[510,390],[510,202],[758,202],[758,350],[960,350]],
    [[0,390],[174,390],[174,126],[392,126],[392,286],[580,286],[580,430],[790,430],[790,150],[960,150]],
    [[0,248],[216,248],[216,98],[576,98],[576,250],[384,250],[384,415],[758,415],[758,156],[960,156]],
    [[0,108],[172,108],[172,432],[356,432],[356,190],[596,190],[596,400],[796,400],[796,114],[960,114]],
    [[0,424],[136,424],[136,110],[826,110],[826,310],[640,310],[640,220],[324,220],[324,430],[960,430]]
].map((points,i)=>[i+1,points.map(([x,y])=>({x,y}))]));
campaignCodes.polar={...campaignCodes.outskirts,A:"underworldBat"};
campaignSchedules.polar=[
    ["S7","S4 K4","S8 R4","S6K4 R4","S6 C K6",
     "S5C K6S4","R8 S8K4","C2 K6 R5","C S6K4 S6K4","S7 !C R7",
     "B3 R6 S8","C3 S8K8","S8C2 B4 R8","C3 S6R8 K8","B3R5 *C S6K8 C2"],
    ["K4 S4","R6 S6","A3 S7","S6 A4 R6","C A4 K6",
     "A4 S6K5 A3","C2 K6 A4","R8 A5 S6K5","M2 A5 K6C","A6 !A R6K5",
     "C3 S8 A6","M3 A5 K7 M2","A6 C2K5 S6A4","M3C2 A7 K8","C2M2 *A R6A6 K8"],
    ["K6 S5","S6 M2","M2 R6 S6","B3 K5 M2","M2H S6 K5",
     "C2 S6 M2H","K8 M3H R6","C3 K8 M2","M3H M2H R6","C2 !M M3HK5",
     "S8 C2M3 K8","M3H B4M3 R7","C3H M4 K8A4","M3H C3 R8M3H","C3 *M M3H S8K7"],
    ["S8 R5","B2 K6 S5","N S8 K4","C2 R6 N","N2 K8 B3",
     "C2 M2 R6 N2","N2 S8K6 C2","C3 N2H S8","T N2 R8 B3","N2 !N C2 K7",
     "T2 S7 C3 K7","M3H N3 R7","C3 N2T K9 B4","N3T C3H R9","M3H *G N3 C3K7"],
    ["R6 S7","K8 M2 S4","M2 C2 R6","A5 K7 C2","M3H R8 C2",
     "C3 R7 A5","B4 N2 S8 K7","C2M3H N2 R6","G C3 K8A4","C2 !G A6 M3H",
     "N3 C3 M3H K6","G M3H A7 R8","L C3 N2T M3","C4H G A7 R8K6","C3M2 *L G M2H A6R8"]
];
const campaignWaves = {};
for (const [region,missions] of Object.entries(campaignSchedules)) {
    campaignWaves[region] = missions.map(waves => waves.map(line => line.split(" ").map(pack => {
        const role = pack[0]==="*" ? "boss" : pack[0]==="!" ? "miniBoss" : "normal";
        const types = [];
        for(const [,code,n] of pack.matchAll(/([A-Z])(\d*)/g)){
            const type = campaignCodes[region][code];
            if(!type) throw new Error("Unknown campaign unit " + code);
            for(let i=0;i<Number(n||1);i++) types.push(type);
        }
        return {types,count:types.length,specialRole:role};
    })));
}

let campaignDifficulty = "standard";
// Starting scrap, early health, finale health, spawn interval in seconds.
const campaignTuning = {
 polar:[[390,.91,1.08,.67],[410,.96,1.17,.64],[430,1,1.23,.62],[460,.99,1.23,.62],[480,1.04,1.32,.59]],
 "outskirts": [
  [350, 0.92, 1.04, 0.68],
  [500, 1, 1.34, 0.62],
  [390, 1, 1.44, 0.6],
  [440, 0.94, 1.19, 0.64],
  [450, 1, 1.31, 0.62],
  [490, 0.95, 1.15, 0.63]
 ],
 "underworld": [
  [450, 0.88, 1.07, 0.68],
  [460, 0.91, 1.1, 0.66],
  [480, 0.89, 1.08, 0.67],
  [490, 0.88, 1.08, 0.67],
  [490, 0.98, 1.23, 0.6],
  [515, 0.9, 1.09, 0.63]
 ]
};
function missionTuning(){
    return campaignTuning[campaignSeries][currentLevel-1];
}
function missionBudget(){
    return missionTuning()[0] + (campaignDifficulty==="story"?100:0);
}
function campaignStrength(wave){
    const [,early,late]=missionTuning();
    const t=Math.min(1,Math.max(0,(wave-3)/12));
    return (early+(late-early)*t) * (campaignDifficulty==="story" ? .82 : campaignDifficulty==="veteran" ? 1.12 : 1);
}
function packInterval(type,wave){
    const rush = ["skitter","spiderRunner","underworldSkitter"].includes(type);
    return (missionTuning()[3] - .005*(wave-1)) * (rush ? .76 : 1);
}

// Per-operation story beats and optional third-star contracts.
const operations = {
    polar:[
        {title:"Frostline Crossing",speaker:"mason",objective:"Escort the last mail truck across the ice.",award:"Make two upgrades",test:r=>r.upgrades>=2,
         opening:"The mail truck is carrying a spare boiler valve for the North Pole. Keep the crossing clear until the driver gets through.",
         wave:5,warning:"Armored cattle on the ice. Put Cody where he can cover both bends.",
         ending:"The truck makes it across. The signal lamps on the ridge go dark one by one."},
        {title:"Aurora Ridge",speaker:"britney",objective:"Relight the beacon above the pass.",award:"Finish with three different survivors",test:r=>r.types>=3,
         opening:"The beacon is iced over. I'll climb the tower while you cover the switchbacks.",
         wave:3,warning:"Bats coming over the ridge. James can catch a whole flight at the bend.",
         ending:"The beacon lights up a stalled freight train. Something is moving between the cars."},
        {title:"Gingerbread Junction",speaker:"brady",objective:"Free the supply train at the junction.",award:"Clear 10 waves without leaks",test:r=>r.clean>=10,
         opening:"We need the coal in those wagons. Hold the rail yard while we thaw the points.",
         wave:5,warning:"A Hollow is patching up the patrol. Cover the long straight with a rifle.",
         ending:"The freight train rolls out with a single blast of its whistle. The elves wave from the workshop roof."},
        {title:"Workshop Row",speaker:"james",objective:"Keep the boiler room secure.",award:"Reach upgrade level 3",test:r=>r.maxRank>=3,
         opening:"We've got fuel and a new valve. I need a few minutes to get the workshop hot again.",
         wave:9,warning:"Red splitters are coming through the steam. My fire won't stop them. Get a gun on the last bend.",
         ending:"The workshop hums back to life. Every conveyor is sending parcels straight to the launch pad."},
        {title:"Midnight Launch",speaker:"zach",objective:"Defend the sleigh until takeoff.",award:"Stop every enemy in wave 15",test:r=>r.finalClean,
         opening:"The runners are iced up and the sleigh is heavy. Hold the runway until we get the last parcel aboard.",
         wave:13,warning:"Heavy on the runway. Save a grenade launcher for the last escort.",
         ending:"The sleigh lifts past the radio mast. A line of green light stretches across the sky all the way home."}
    ],
    outskirts: [
        {speaker:"james", objective:"Keep the water convoy moving.", award:"Upgrade any survivor", test:r=>r.upgrades>=1,
         opening:"That water tower marks the first turn. Set Mason near the bend and save a spot for Cody. The tankers are right behind us.",
         wave:5, warning:"Hear that rattling? The cows have road signs bolted to their hides. Cody can punch through the armor with grenades.",
         ending:"The last tanker makes the turn. A voice on the truck radio calls for help from the highway."},
        {speaker:"britney",objective:"Get the stranded bus through the blockade.",award:"Finish with all four recruits on the field",test:r=>r.types>=4,
         opening:"Britney here. I’ve got a bus full of kids and one working tire. Give us fifteen waves and I can get them rolling. My rifle covers both sides of the ramp.",
         wave:4,warning:"A snake just split in two under the bus. James can set them alight. Leave someone farther down the road for the young ones.",
         ending:"The bus pulls out with four good tires. A red flare climbs above the quarantine fence."},
        {speaker:"zach",objective:"Recover the missing survey team.",award:"Keep 100 scrap in reserve",test:r=>r.scrap>=100,
         opening:"The survey crew is alive in that bunker. They’ve been tapping on the pipes all night. Cover the evacuation while I cut the fence.",
         wave:4,warning:"Those mutants take a beating. Put one long-range rifle on Strongest and keep the rest watching the exit. A Hollow will follow them soon.",
         ending:"The surveyors hand over a marked-up map. Someone circled an intact bridge in the ruins."},
        {speaker:"brady",objective:"Hold the bridge for the convoy.",award:"Clear 10 waves without leaks",test:r=>r.clean>=10,
         opening:"One lane left on this bridge. I’ll keep the runners off our bumper. Get some explosives covering the turns before the herd shows up.",
         wave:5,warning:"The big ones are drawing our fire. Put a shotgun on Fastest to catch the runners slipping through behind them.",
         ending:"The bridge holds. Across the river, a factory starts drawing power from the safe zone."},
        {speaker:"britney",objective:"Restart the generator beside the foundry.",award:"Reach level 3 with a survivor",test:r=>r.maxRank>=3,
         opening:"The generator feeds the gates. I need ten minutes with that breaker box. Keep a rifle trained on anything healing the pack.",
         wave:7,warning:"Red snakes in the slag pits. Fire won’t touch them. Give Cody a clear line and back him up with gunfire.",
         ending:"Streetlights flicker on all the way to the gates. Everything in the dark starts moving toward them."},
        {speaker:"mason",objective:"Protect the gates until the convoy is inside.",award:"Stop every enemy in wave 15",test:r=>r.finalClean,
         opening:"I can see the tankers, the bus, even the survey crew. They’re all here. Give them time to get inside before we drop the gate.",
         wave:8,warning:"Fogkeeper on the road. Keep one grenade launcher on Strongest and a second line near the exit. The little ones will try to sneak past.",
         ending:"The gate locks behind the last truck. Then the radio crackles. A rescue beacon is transmitting from underneath the city."}
    ],
    underworld: [
        {speaker:"brady",objective:"Open a path to the underground beacon.",award:"Deploy three different survivors",test:r=>r.types>=3,
         opening:"We found a service lift under the safe zone. The beacon’s still pinging below us. Tie off the cable and hold this gate while we lower the cage.",
         wave:2,warning:"Ember skitters split when they drop. Give the shotgun a second bend to work with, or those little ones will get behind us.",
         ending:"The lift reaches an old rail bed. A string of work lights leads into a trench."},
        {speaker:"james",objective:"Restore power to the mine railway.",award:"Finish with 75 spare scrap",test:r=>r.scrap>=75,
         opening:"There’s a rail cart here with a warm engine. Somebody came through recently. Hold the junction while we reconnect the power.",
         wave:3,warning:"Bats! They fly low over the rails and burn fast. Put me where the track doubles back. Watch for armor behind them.",
         ending:"The cart rolls into a cavern full of bells. Each one rings in time with the signal."},
        {speaker:"britney",objective:"Silence the bells calling the swarm.",award:"Clear 9 waves without leaks",test:r=>r.clean>=9,
         opening:"The bells are wired to a rescue transmitter. Someone’s using it to draw the swarm away from a shelter. I can cut the wires if you buy me some time.",
         wave:4,warning:"Ash Hollows heal everyone around them. My rifle hits them hard. Cover the front of the procession before it reaches the last bend.",
         ending:"In the sudden quiet you hear hammering. The shelter door is welded shut from the outside."},
        {speaker:"cody",objective:"Seize the cutting torch at the foundry.",award:"Buy five upgrades",test:r=>r.upgrades>=5,
         opening:"I used to work here. There’s a torch in the tool cage. We’ll have to get through the casting floor to reach it.",
         wave:6,warning:"Lava mutants are slow enough for a few volleys. Stack grenade coverage across the turns and keep a quick shooter free for the bats.",
         ending:"Cody cuts through the welds. The shelter is empty except for a trail of chalk arrows."},
        {speaker:"zach",objective:"Escort the miners through the orchard.",award:"Finish with at most eight survivors",test:r=>r.count<=8,
         opening:"Those white trees are old support beams. The miners have been hiding between them. Get the first line up early. I hear wings.",
         wave:6,warning:"The bats are following the medics now. Aim fire at the fast ones and let a rifle cut through the healers.",
         ending:"The miners make it to the lift. Their foreman stays behind to point out the pressure valve feeding the breach."},
        {speaker:"mason",objective:"Seal the breach beneath the safe zone.",award:"Stop every enemy in wave 15",test:r=>r.finalClean,
         opening:"That valve is the only thing holding the breach open. The foreman needs fifteen waves to close it. Everybody gets a seat on the lift home.",
         wave:7,warning:"The Fogkeeper has an escort. Put explosives on the heavy targets. Save room by the exit for whatever gets past the first line.",
         ending:"The valve shuts. The lift climbs past the bells and the rails, all the way back to daylight. For the first time in weeks, the radio is quiet."}
    ]
};
function currentOperation(){return operations[campaignSeries][currentLevel-1]}

