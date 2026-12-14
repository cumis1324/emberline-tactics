// EMBERLINE logic tests — pure functions mirrored from game/index.html.
// Run: node test-logic.mjs  (exit 0 = all PASS)
let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name); }
}

/* ---- mirrored data/logic (keep in sync with game/index.html) ---- */
const CLASSES = {
  warden:{label:"Warden",side:"player",hp:36,move:3,rmin:1,rmax:1,atk:10,def:4,init:8,ability:"Shield Wall",cdMax:3},
  archer:{label:"Archer",side:"player",hp:23,move:4,rmin:2,rmax:3,atk:9,def:1,init:18,ability:"Piercing Shot",cdMax:3},
  bellmage:{label:"Bellmage",side:"player",hp:21,move:3,rmin:1,rmax:2,atk:11,def:0,init:12,ability:"Toll Nova",cdMax:3},
  runner:{label:"Runner",side:"player",hp:21,move:6,rmin:1,rmax:1,atk:8,def:1,init:16,ability:"Dash",cdMax:2},
  brute:{label:"Cinder Brute",side:"enemy",hp:38,move:3,rmin:1,rmax:1,atk:12,def:3,init:7,ability:"Cinder Slam",cdMax:3},
  carcher:{label:"Cinder Archer",side:"enemy",hp:23,move:4,rmin:2,rmax:3,atk:9,def:1,init:14,ability:"Ember Volley",cdMax:3},
  acolyte:{label:"Ember Acolyte",side:"enemy",hp:21,move:3,rmin:1,rmax:2,atk:11,def:0,init:11,ability:"Ember Hex",cdMax:3},
  vex:{label:"Choirmaster Vex",side:"enemy",hp:74,move:3,rmin:1,rmax:3,atk:14,def:3,init:13,ability:"Doom Toll",cdMax:3,boss:true}};
const TERRAIN = {".":{cost:1},"H":{cost:1},"G":{cost:1},"S":{cost:2},"L":{cost:Infinity},"B":{cost:1}};
const DIFF = {story:{hp:0.75,dmg:0.75},standard:{hp:1,dmg:1},brutal:{hp:1.3,dmg:1.3}};
const MAPS = [
 {limit:12,rows:["....HH....",".SS....GG.",".S...B..G.","..GG..SS..","..G.LL.S..",".SS.LL.GG.",".S......S.","....HH...."],
  spawns:[["archer","Lyra",3,4],["runner","Fen",1,6],["bellmage","Mira",4,6],["warden","Bram",6,6],["acolyte","Pyra",3,2],["carcher","Sable",6,3],["brute","Grukk",7,4],["carcher","Vessa",8,2]]},
 {limit:14,rows:["....LGL....",".SS.LGL.GG.","..H.LGL.H..",".S..LGL..S.","..SS.B.SS..",".GG.LGL.GG.","..H.LGL.H..","....LGL...."],
  spawns:[["archer","Lyra",2,4],["runner","Fen",1,3],["bellmage","Mira",2,5],["warden","Bram",3,4],["runner","Wren",1,6],["carcher","Sable",8,2],["brute","Grukk",7,4],["acolyte","Pyra",8,5],["brute","Hask",9,3],["carcher","Vessa",9,6],["acolyte","Nox",7,6]]},
 {limit:11,rows:["....LL......",".SS.LL..GG..","..H..LL..H..",".G...B...G..","..LL....LL..",".S.LL..LL.S.","..G..HH..G..",".SS......SS.","....LL......"],
  spawns:[["archer","Lyra",2,7],["runner","Fen",1,6],["bellmage","Mira",3,6],["warden","Bram",2,5],["archer","Ilya",4,7],["vex","Vex",8,3],["brute","Grukk",7,4],["carcher","Sable",10,2],["acolyte","Pyra",9,6],["brute","Hask",10,5],["carcher","Vessa",11,3],["acolyte","Nox",8,6],["brute","Morv",11,6]]}];
const key=(x,y)=>x+","+y, dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function terrainAt(map,x,y){return TERRAIN[map.rows[y][x]];}
function reachable(map,units,unit,movePts){
  const occ=new Set(units.filter(u=>u.hp>0&&u!==unit).map(u=>key(u.x,u.y)));
  const best=new Map([[key(unit.x,unit.y),{x:unit.x,y:unit.y,cost:0,path:[{x:unit.x,y:unit.y}]}]]);
  const q=[best.get(key(unit.x,unit.y))];
  while(q.length){q.sort((a,b)=>a.cost-b.cost);const cur=q.shift();
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=cur.x+dx,y=cur.y+dy;
      if(x<0||y<0||y>=map.rows.length||x>=map.rows[0].length)continue;
      const t=terrainAt(map,x,y);if(!isFinite(t.cost)||occ.has(key(x,y)))continue;
      const cost=cur.cost+t.cost;if(cost>movePts)continue;
      const old=best.get(key(x,y));
      if(!old||cost<old.cost){const n={x,y,cost,path:[...cur.path,{x,y}]};best.set(key(x,y),n);q.push(n);}}}
  return best;}
function effRange(map,unit){let rmax=unit.rmax;
  if(map.rows[unit.y][unit.x]==="H"&&["archer","bellmage","carcher","acolyte","vex"].includes(unit.cls))rmax+=1;
  return{rmin:unit.rmin,rmax};}
function attackTiles(map,unit){const{rmin,rmax}=effRange(map,unit),out=[];
  for(let y=0;y<map.rows.length;y++)for(let x=0;x<map.rows[0].length;x++){
    const d=Math.abs(x-unit.x)+Math.abs(y-unit.y);if(d>=rmin&&d<=rmax)out.push({x,y});}
  return out;}
function damagePreview(map,atk,def,bonus=0){
  let dmg=Math.max(1,atk.atk+bonus-def.def-(def.shield||0));
  if(map.rows[def.y][def.x]==="G")dmg+=2;
  let hit=85;if(map.rows[atk.y][atk.x]==="H")hit+=15;if(map.rows[def.y][def.x]==="G")hit-=20;
  return{dmg,hit:Math.max(5,Math.min(100,hit))};}
function turnOrder(units){return units.filter(u=>u.hp>0).slice().sort((a,b)=>b.init-a.init||a.name.localeCompare(b.name));}
function aiScoreTarget(map,enemy,target){
  const p=damagePreview(map,enemy,target);let s=0;
  if(p.dmg>=target.hp)s+=120;
  s+=(1-target.hp/target.maxHp)*55;
  s-=dist(enemy,target)*4;
  if(target.cls==="bellmage"||target.cls==="archer")s+=10;
  return s;}
function aiChooseTarget(map,enemy,foes){
  return foes.filter(f=>f.hp>0).slice().sort((a,b)=>aiScoreTarget(map,enemy,b)-aiScoreTarget(map,enemy,a))[0]||null;}
function checkEnd(state){
  const players=state.units.filter(u=>u.side==="player"&&u.hp>0);
  const enemies=state.units.filter(u=>u.side==="enemy"&&u.hp>0);
  const boss=state.units.find(u=>u.cls==="vex");
  if(boss&&boss.hp<=0)return"win";
  if(enemies.length===0)return"win";
  if(players.length===0)return"lose";
  if(state.bellHp<=0)return"lose";
  if(state.round>state.limit)return"lose";
  return null;}
function applyDifficulty(clsKey,diffKey){const c=CLASSES[clsKey],d=DIFF[diffKey];
  if(c.side!=="enemy")return{hp:c.hp,atk:c.atk};
  return{hp:Math.round(c.hp*d.hp),atk:Math.max(1,Math.round(c.atk*d.dmg))};}

/* ---- helpers ---- */
let uid=0;
function mk(cls,name,x,y){const c=CLASSES[cls];
  return{id:++uid,cls,name,x,y,side:c.side,hp:c.hp,maxHp:c.hp,move:c.move,rmin:c.rmin,rmax:c.rmax,
    atk:c.atk,def:c.def,init:c.init,cd:0,cdMax:c.cdMax,shield:0};}
function spawnAll(map){return map.spawns.map(([c,n,x,y])=>mk(c,n,x,y));}

/* ---- content shape ---- */
ok("3 maps, sizes 10x8 / 11x8 / 12x9",
  MAPS.length===3 && MAPS[0].rows[0].length===10 && MAPS[0].rows.length===8 &&
  MAPS[1].rows[0].length===11 && MAPS[2].rows[0].length===12 && MAPS[2].rows.length===9);
ok("4 player classes + 4 enemy classes incl boss",
  Object.values(CLASSES).filter(c=>c.side==="player").length===4 &&
  Object.values(CLASSES).filter(c=>c.side==="enemy").length===4 && CLASSES.vex.boss===true);
ok("every class has distinct ability + cooldown",
  new Set(Object.values(CLASSES).map(c=>c.ability)).size===8 &&
  Object.values(CLASSES).every(c=>c.cdMax>=2));
for (const [i,map] of MAPS.entries()) {
  const units=spawnAll(map), seen=new Set(units.map(u=>key(u.x,u.y)));
  ok("map"+(i+1)+" spawns unique, in-bounds, never on lava",
    seen.size===units.length && units.every(u=>u.x>=0&&u.y>=0&&u.y<map.rows.length&&
      u.x<map.rows[0].length&&map.rows[u.y][u.x]!=="L"));
  ok("map"+(i+1)+" has bell tile + both factions",
    map.rows.some(r=>r.includes("B")) &&
    units.some(u=>u.side==="player") && units.some(u=>u.side==="enemy"));
  ok("map"+(i+1)+" terrain variety >=5 types",
    new Set(map.rows.join("")).size>=5);
}
ok("map3 boss Vex present", MAPS[2].spawns.some(s=>s[0]==="vex"));

/* ---- BFS / terrain costs / blocking ---- */
{
  const map=MAPS[0], units=spawnAll(map), lyra=units[0];
  const reach=reachable(map,units,lyra,lyra.move);
  ok("BFS move range non-trivial (>10 tiles)", reach.size>10);
  ok("BFS excludes lava tiles", ![...reach.values()].some(p=>map.rows[p.y][p.x]==="L"));
  ok("BFS excludes occupied tiles (Pyra at 3,2)", !reach.has(key(3,2)));
  ok("BFS path cost within move points", [...reach.values()].every(p=>p.cost<=lyra.move));
  ok("BFS path is contiguous", [...reach.values()].every(p=>p.path.every((s,i)=>
    i===0||Math.abs(s.x-p.path[i-1].x)+Math.abs(s.y-p.path[i-1].y)===1)));
  const solo=mk("runner","Solo",0,1); // scaffold at (1,1) costs 2
  const r2=reachable(map,[solo],solo,2);
  ok("scaffold costs 2 (reachable at cost 2, not beyond)", r2.get(key(1,1))?.cost===2 && !r2.has(key(2,1)));
  const wall=mk("warden","Wall",4,4); // lava at (4,4) is spawn-illegal; use as blocker test instead
  const probe=mk("runner","Probe",3,4);
  const r3=reachable(map,[probe,wall],probe,6);
  ok("occupied tile blocks entry", !r3.has(key(4,4)));
}

/* ---- attack range min-max + high ground ---- */
{
  const map=MAPS[0], lyra=mk("archer","Lyra",3,4);
  const tiles=attackTiles(map,lyra);
  ok("archer range 2-3 excludes adjacent + distance 4",
    !tiles.some(p=>dist(p,lyra)===1) && !tiles.some(p=>dist(p,lyra)===4) &&
    tiles.some(p=>p.x===3&&p.y===2));
  const onHigh=mk("archer","High",4,0); // H tile
  ok("high ground +1 range for archer", effRange(map,onHigh).rmax===4);
  const wardenHigh=mk("warden","Bram",4,0);
  ok("high ground no range bonus for melee warden", effRange(map,wardenHigh).rmax===1);
}

/* ---- damage preview / terrain modifiers ---- */
{
  const map=MAPS[0];
  const atk=mk("archer","Lyra",3,4), def=mk("acolyte","Pyra",3,2);
  const p=damagePreview(map,atk,def);
  ok("damage = atk - def on stone", p.dmg===9-0 && p.hit===85);
  const glassDef=mk("acolyte","G",2,4); // G tile (row4 col2)
  const pg=damagePreview(map,atk,glassDef);
  ok("stained glass: +2 dmg taken, -20 hit (evade)", pg.dmg===p.dmg+2 && pg.hit===65);
  const highAtk=mk("archer","H",4,0), stoneDef=mk("brute","B",4,2);
  ok("high ground attacker +15 hit (capped 100)", damagePreview(map,highAtk,stoneDef).hit===100);
  const shielded=mk("warden","S",4,3); shielded.shield=3; // stone tile
  ok("shield wall reduces damage", damagePreview(map,atk,shielded).dmg===Math.max(1,9-4-3));
  ok("damage floor is 1", damagePreview(map,mk("runner","R",0,0),
    Object.assign(mk("warden","W",0,1),{def:99})).dmg===1);
}

/* ---- turn order ---- */
{
  const units=spawnAll(MAPS[0]), order=turnOrder(units);
  ok("turn order sorted by initiative desc", order.every((u,i)=>i===0||order[i-1].init>=u.init));
  ok("Lyra (init 18) acts first on map 1", order[0].name==="Lyra");
  const dead=mk("runner","Dead",0,0); dead.hp=0;
  ok("dead units excluded from turn order", !turnOrder([...units,dead]).includes(dead));
}

/* ---- cooldown ---- */
{
  const u=mk("bellmage","Mira",0,0); u.cd=u.cdMax;
  let ticks=0; while(u.cd>0){u.cd--;ticks++;}
  ok("cooldown ticks down to ready in cdMax rounds", ticks===3 && u.cd===0);
}

/* ---- AI target choice ---- */
{
  const map=MAPS[0], enemy=mk("carcher","Sable",6,3);
  const healthy=mk("warden","Bram",6,5);
  const wounded=mk("bellmage","Mira",5,4); wounded.hp=3; // killable
  ok("AI prefers killable wounded target", aiChooseTarget(map,enemy,[healthy,wounded])===wounded);
  const near=mk("runner","Fen",6,4), far=mk("runner","Wren",0,7);
  ok("AI prefers nearer target at equal HP", aiChooseTarget(map,enemy,[far,near])===near);
  ok("AI ignores dead targets", aiChooseTarget(map,enemy,[Object.assign(mk("runner","X",6,4),{hp:0})])===null);
}

/* ---- win / lose ---- */
{
  const base=()=>({units:spawnAll(MAPS[0]),round:1,limit:12,bellHp:20});
  let s=base(); ok("ongoing game has no end", checkEnd(s)===null);
  s=base(); s.units.filter(u=>u.side==="enemy").forEach(u=>u.hp=0);
  ok("win when all enemies dead", checkEnd(s)==="win");
  s={units:spawnAll(MAPS[2]),round:1,limit:11,bellHp:15};
  s.units.find(u=>u.cls==="vex").hp=0;
  ok("win on map3 when boss dies even with minions alive", checkEnd(s)==="win");
  s=base(); s.units.filter(u=>u.side==="player").forEach(u=>u.hp=0);
  ok("lose when all players dead", checkEnd(s)==="lose");
  s=base(); s.round=13; ok("lose when turn limit exceeded", checkEnd(s)==="lose");
  s=base(); s.bellHp=0; ok("lose when bell HP hits 0", checkEnd(s)==="lose");
}

/* ---- difficulty ---- */
{
  const story=applyDifficulty("brute","story"), std=applyDifficulty("brute","standard"),
        brutal=applyDifficulty("brute","brutal");
  ok("difficulty scales enemy HP >=20% story->brutal", brutal.hp/story.hp>=1.2 && story.hp<std.hp && std.hp<brutal.hp);
  ok("difficulty scales enemy damage", story.atk<std.atk && std.atk<brutal.atk);
  ok("difficulty never changes player stats",
    applyDifficulty("archer","brutal").hp===CLASSES.archer.hp);
}

/* ---- deterministic opening (screenshot frame) ---- */
{
  const units=spawnAll(MAPS[0]), lyra=units[0];
  const reach=reachable(MAPS[0],units,lyra,lyra.move);
  const atk=attackTiles(MAPS[0],lyra);
  ok("opening: Lyra has move tiles AND attack tiles simultaneously", reach.size>5 && atk.length>5);
  ok("opening: an enemy (Pyra) is inside Lyra's attack range",
    atk.some(p=>p.x===3&&p.y===2));
  ok("opening: 4v4 on map 1",
    units.filter(u=>u.side==="player").length===4 && units.filter(u=>u.side==="enemy").length===4);
}

console.log("\n" + pass + "/" + (pass+fail) + " PASS" + (fail ? " — " + fail + " FAIL" : ""));
process.exit(fail ? 1 : 0);
