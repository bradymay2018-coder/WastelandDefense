// Developer-only combat harness. Load the local game logic and omit browser UI,
// cloud and audio. Throws if a boundary moves during a refactor.
const path=require("node:path");
const fs=require("node:fs");
process.chdir(path.resolve(__dirname,".."));
const js=fs.readFileSync("game.js","utf8");
function between(a,b){let x=js.indexOf(a),y=js.indexOf(b,x);if(x<0||y<0) throw Error(a+b);return js.substring(x,y)}
const sources=["const customSurvivors=[];",
 fs.readFileSync("campaign.js","utf8"),
 fs.readFileSync("tactics.js","utf8"),
 between("const roadWidth =", "const mapThemes"),
 between("const survivors = []","function sanitizeEndlessTelemetryGroups").replace(/image: \w+Image,/g,"image:null,"),
 between("let scrap = 250","function updateScrapDisplay"),
 between("const survivorStats =","function updateSurvivorUpgradeButton"),
 between("function knockEnemyBackAlongRoad","function drawSurvivorPreview"),
 between("function addBlastEffect","function getBritneyTarget"),
 between("function updateSurvivorCombat","function drawDamageNumbers"),
 between("function updateEnemies","function traceRoundedRectPath"),
 between("let previousTime =","function cancelAutoStartWave"),
 between("function updateWaveSystem","function gameLoop"),
 fs.readFileSync("tests/strategies.js","utf8")
];
new Function("process",sources.join("\n").replace("function updatePlayerHealthDisplay() {","function updatePlayerHealthDisplay() {return;"))(process);


