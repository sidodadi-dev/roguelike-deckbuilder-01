// Cinder Ledger — run state, seeded RNG, map generation, combat rules,
// rewards, shop, rest, events. Rendering lives in ui.js.
'use strict';

// ---------- seeded RNG ----------
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- global run state ----------
let G = null;
let uidCounter = 1;
function newRun(heroId, seedText) {
  const hero = HEROES.find(h => h.id === heroId);
  const seed = seedText || ('LEDGER-' + Math.floor(Math.random() * 90000 + 10000));
  G = {
    hero, seed, rng: mulberry32(hashSeed(seed)),
    screen: 'map', act: 1, floor: 0,
    hp: hero.hp, maxHp: hero.hp, gold: hero.gold,
    deck: hero.deck.map(id => ({ uid: uidCounter++, id, up: false })),
    relics: [], potions: [null, null, null], potionSlots: 3,
    map: null, currentNode: null, combat: null, reward: null,
    shop: null, event: null, picker: null, removalCost: 75,
    phoenixUsed: false,
    stats: { kills: 0, elites: 0, bosses: 0, goldEarned: 0, cardsDrafted: 0, floors: 0, potionsUsed: 0 },
    log: [], fx: [], message: '',
  };
  gainRelic(hero.relic, true);
  G.map = generateMap(1);
  log(`A new run begins. Seed ${seed}. The ledger opens itself.`);
  return G;
}
function rnd() { return G.rng(); }
function randInt(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function log(msg) { if (G) { G.log.push(msg); if (G.log.length > 40) G.log.shift(); } }
function floatFx(target, text, cls) { G.fx.push({ target, text, cls: cls || '' }); }
function hasRelic(id) { return G.relics.includes(id); }

// ---------- cards ----------
function fxOf(inst) {
  const def = CARD_BY_ID[inst.id];
  return inst.up ? { ...def.fx, ...def.up } : { ...def.fx };
}
function costOf(inst) {
  const def = CARD_BY_ID[inst.id];
  return inst.up && def.upCost !== undefined ? def.upCost : def.cost;
}
function needsTarget(inst) {
  const fx = fxOf(inst);
  if (fx.aoe || fx.all) return false;
  return !!(fx.dmg || fx.poison || fx.burn || fx.weak || fx.vuln || fx.frail);
}
function describeFx(fx) {
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg}${fx.hits > 1 ? '×' + fx.hits : ''} damage${fx.aoe ? ' to ALL enemies' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.poison) parts.push(`Apply ${fx.poison} Poison${fx.all ? ' to ALL enemies' : ''}.`);
  if (fx.burn) parts.push(`Apply ${fx.burn} Burn${fx.all ? ' to ALL enemies' : ''}.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak${fx.all ? ' to ALL enemies' : ''}.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable${fx.all ? ' to ALL enemies' : ''}.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.str) parts.push(`Gain ${fx.str} Strength.`);
  if (fx.dex) parts.push(`Gain ${fx.dex} Dexterity.`);
  if (fx.thorns) parts.push(`Gain ${fx.thorns} Thorns.`);
  if (fx.regen) parts.push(`Gain ${fx.regen} Regen.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.gold) parts.push(`Gain ${fx.gold} gold.`);
  if (fx.loseHp) parts.push(`Lose ${fx.loseHp} HP.`);
  if (fx.strPerTurn) parts.push(`At the start of your turn, gain ${fx.strPerTurn} Strength.`);
  if (fx.blockPerTurn) parts.push(`At the start of your turn, gain ${fx.blockPerTurn} Block.`);
  if (fx.drawPerTurn) parts.push(`Draw ${fx.drawPerTurn} extra card each turn.`);
  if (fx.energyPerTurn) parts.push(`Gain ${fx.energyPerTurn} extra Energy each turn.`);
  if (fx.dmgPerTurn) parts.push(`At the start of your turn, deal ${fx.dmgPerTurn} damage to ALL enemies.`);
  if (fx.poisonPerTurn) parts.push(`At the start of your turn, apply ${fx.poisonPerTurn} Poison to ALL enemies.`);
  if (fx.burnPerTurn) parts.push(`At the start of your turn, apply ${fx.burnPerTurn} Burn to ALL enemies.`);
  if (fx.retain) parts.push('Retain.');
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
function cardPool() {
  return CARDS.filter(c => !c.hero || c.hero === G.hero.id);
}
function randomCard(rarity) {
  let pool = cardPool();
  if (rarity) pool = pool.filter(c => c.rarity === rarity);
  else {
    const roll = rnd();
    const want = roll < 0.55 ? 'common' : roll < 0.87 ? 'uncommon' : 'rare';
    pool = pool.filter(c => c.rarity === want);
  }
  return pick(pool);
}
function addCardToDeck(id, up) {
  G.deck.push({ uid: uidCounter++, id, up: !!up });
  G.stats.cardsDrafted++;
}
function gainRelic(id, silent) {
  if (!id || G.relics.includes(id)) return null;
  G.relics.push(id);
  if (id === 'ember_heart') { G.maxHp += 12; G.hp += 12; }
  if (id === 'potion_belt') { G.potionSlots++; G.potions.push(null); }
  if (!silent) log(`Relic gained: ${RELIC_BY_ID[id].name}.`);
  return RELIC_BY_ID[id];
}
function randomRelic() {
  const pool = RELICS.filter(r => !G.relics.includes(r.id));
  return pool.length ? pick(pool) : null;
}
function gainPotion(id) {
  const slot = G.potions.indexOf(null);
  if (slot === -1) return false;
  G.potions[slot] = id || pick(POTIONS).id;
  return true;
}
function gainGold(n) {
  G.gold += n;
  if (n > 0) G.stats.goldEarned += n;
}
function healPlayer(n, silent) {
  const before = G.hp;
  G.hp = Math.min(G.maxHp, G.hp + n);
  if (!silent && G.hp > before) floatFx('hero', `+${G.hp - before}`, 'heal');
}

// ---------- map generation ----------
const MAP_ROWS = 9, MAP_COLS = 4;
function generateMap(act) {
  const nodes = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    const count = row === MAP_ROWS - 1 ? 1 : row === 0 ? 3 : randInt(2, 4);
    const cols = shuffle([0, 1, 2, 3].slice()).slice(0, count).sort((a, b) => a - b);
    for (const col of cols) {
      let type;
      if (row === MAP_ROWS - 1) type = 'boss';
      else if (row === 0) type = 'combat';
      else if (row === MAP_ROWS - 2) type = rnd() < 0.7 ? 'rest' : 'shop';
      else {
        const roll = rnd();
        type = roll < 0.44 ? 'combat' : roll < 0.56 ? (row >= 2 ? 'elite' : 'combat')
          : roll < 0.74 ? 'event' : roll < 0.84 ? 'shop' : roll < 0.93 ? 'rest' : 'treasure';
      }
      nodes.push({
        id: `a${act}r${row}c${col}`, row, col, type, visited: false,
        x: row === MAP_ROWS - 1 ? 640 : 300 + col * 227 + randInt(-38, 38),
        y: 640 - row * 72, children: [],
      });
    }
  }
  // Guarantee a shop and a treasure somewhere mid-act.
  const mid = nodes.filter(n => n.row >= 2 && n.row <= 5);
  if (!nodes.some(n => n.type === 'shop') && mid.length) pick(mid).type = 'shop';
  if (!nodes.some(n => n.type === 'treasure') && mid.length) pick(mid).type = 'treasure';
  for (let row = 0; row < MAP_ROWS - 1; row++) {
    const here = nodes.filter(n => n.row === row);
    const next = nodes.filter(n => n.row === row + 1);
    for (const node of here) {
      const sorted = next.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.children.push(sorted[0].id);
      if (sorted[1] && rnd() < 0.55) node.children.push(sorted[1].id);
    }
    for (const target of next) {
      if (!here.some(n => n.children.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.children.push(target.id);
      }
    }
  }
  return nodes;
}
function availableNodes() {
  if (!G.currentNode) return G.map.filter(n => n.row === 0);
  const cur = G.map.find(n => n.id === G.currentNode);
  return G.map.filter(n => cur.children.includes(n.id));
}
function enterNode(nodeId) {
  const node = G.map.find(n => n.id === nodeId);
  if (!node || !availableNodes().includes(node)) return false;
  node.visited = true;
  G.currentNode = node.id;
  G.floor = (G.act - 1) * MAP_ROWS + node.row + 1;
  G.stats.floors = Math.max(G.stats.floors, G.floor);
  Sfx.click();
  if (node.type === 'combat') startCombat('normal', pick(ENCOUNTERS[G.act]));
  else if (node.type === 'elite') startCombat('elite', pick(ELITES[G.act]));
  else if (node.type === 'boss') startCombat('boss', [BOSSES[G.act - 1].id]);
  else if (node.type === 'shop') { G.shop = generateShop(); G.screen = 'shop'; }
  else if (node.type === 'rest') G.screen = 'rest';
  else if (node.type === 'treasure') {
    const gold = randInt(35, 70); gainGold(gold);
    const relic = randomRelic(); if (relic) gainRelic(relic.id);
    G.message = `Treasure! +${gold} gold${relic ? ' and the ' + relic.name : ''}.`;
    Sfx.gold(); G.screen = 'treasure';
  } else if (node.type === 'event') { G.event = pick(EVENTS); G.screen = 'event'; }
  return true;
}

// ---------- combat ----------
function makeEnemy(defId) {
  const def = ENEMY_BY_ID[defId];
  const hp = Math.round(def.hp * (0.92 + rnd() * 0.16));
  return {
    defId, name: def.name, shape: def.shape, pal: def.pal, moves: def.moves,
    hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, frail: 0,
    poison: 0, burn: 0, moveIdx: randInt(0, def.moves.length - 1), intent: null, dead: false,
  };
}
function chooseIntent(enemy) {
  enemy.intent = enemy.moves[enemy.moveIdx % enemy.moves.length];
  enemy.moveIdx++;
}
function intentText(enemy) {
  const [kind, val, hits] = enemy.intent;
  const dmg = Math.max(0, val + enemy.str);
  switch (kind) {
    case 'atk': return { icon: '⚔️', label: `${dmg}`, title: `Will attack for ${dmg}` };
    case 'multi': return { icon: '⚔️', label: `${dmg}×${hits}`, title: `Will attack ${hits} times for ${dmg}` };
    case 'def': return { icon: '🛡️', label: `${val}`, title: `Will gain ${val} Block` };
    case 'buff': case 'enrage': return { icon: '💪', label: `+${val}`, title: `Will gain ${val} Strength` };
    case 'weak': return { icon: '📉', label: `${val}`, title: `Will apply ${val} Weak to you` };
    case 'vuln': return { icon: '🔦', label: `${val}`, title: `Will apply ${val} Vulnerable to you` };
    case 'frail': return { icon: '🥀', label: `${val}`, title: `Will apply ${val} Frail to you` };
    case 'poison': return { icon: '☠️', label: `${val}`, title: `Will apply ${val} Poison to you` };
    case 'charge': return { icon: '🔋', label: '!', title: 'Charging a devastating blow…' };
    case 'summon': return { icon: '👥', label: '+1', title: 'Will summon help' };
    case 'heal': return { icon: '💚', label: `${val}`, title: `Will heal ${val} HP` };
    default: return { icon: '❓', label: '', title: 'Unknown intent' };
  }
}
function startCombat(kind, groupIds) {
  const c = {
    kind, turn: 1, energy: 3, maxEnergy: 3, firstAttackUsed: false,
    enemies: groupIds.map(makeEnemy),
    hand: [], drawPile: shuffle(G.deck.slice()), discard: [], exhaust: [], powers: [],
    block: 0, str: 0, dex: 0, thorns: 0, regen: 0, weak: 0, vuln: 0, frail: 0,
    poison: 0, burn: 0, selected: -1, busy: false, over: false,
  };
  G.combat = c;
  G.screen = 'combat';
  if (hasRelic('whetstone')) c.str += 1;
  if (hasRelic('shell_amulet')) c.dex += 1;
  if (hasRelic('thorn_rosary')) c.thorns += 2;
  if (hasRelic('war_drum') && kind !== 'normal') c.str += 2;
  if (hasRelic('iron_bookmark')) c.energy += 1;
  c.enemies.forEach(chooseIntent);
  if (hasRelic('burning_quill')) c.enemies.forEach(e => { e.burn += 2; });
  drawCards(handSize() + (hasRelic('tide_pearl') ? 2 : 0));
  log(kind === 'boss' ? `⚠️ ${c.enemies[0].name} bars the way!`
    : kind === 'elite' ? 'An elite guardian rises from the stacks!'
    : 'Combat begins. Settle this account.');
  Sfx.turn();
}
function handSize() { return hasRelic('card_sleeve') ? 6 : 5; }
function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = shuffle(c.discard); c.discard = [];
      log('Discard pile shuffled into the draw pile.');
    }
    if (c.hand.length >= 10) { c.discard.push(c.drawPile.pop()); continue; }
    c.hand.push(c.drawPile.pop());
  }
  Sfx.draw();
}
function damageEnemy(enemy, amount, source) {
  if (enemy.dead) return 0;
  let dmg = amount;
  if (source === 'player' && G.combat.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.vuln > 0 && source === 'player') dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  const idx = G.combat.enemies.indexOf(enemy);
  floatFx('enemy' + idx, blocked && !dealt ? 'Blocked' : `-${dealt}`, dealt >= 15 ? 'bigdmg' : 'dmg');
  if (dealt > 0) Sfx.hit();
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0;
    G.stats.kills++;
    log(`${enemy.name} is struck from the ledger.`);
    Sfx.death();
  }
  return dealt;
}
function damagePlayer(amount, attacker) {
  const c = G.combat;
  let dmg = amount;
  if (attacker && attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c && c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  let blocked = 0;
  if (c) { blocked = Math.min(c.block, dmg); c.block -= blocked; }
  const dealt = dmg - blocked;
  G.hp -= dealt;
  floatFx('hero', blocked && !dealt ? 'Blocked' : `-${dealt}`, 'hurt');
  if (dealt > 0) Sfx.hurt(); else Sfx.block();
  if (attacker && c && c.thorns > 0 && dmg > 0) damageEnemy(attacker, c.thorns, 'thorns');
  if (G.hp <= 0) {
    if (hasRelic('phoenix_page') && !G.phoenixUsed) {
      G.phoenixUsed = true;
      G.hp = Math.ceil(G.maxHp * 0.3);
      log('🔥 The Phoenix Page burns — you rise at 30% HP!');
      floatFx('hero', 'REBORN', 'heal');
      Sfx.heal();
    } else {
      G.hp = 0;
      endRun(false);
    }
  }
  return dealt;
}
function gainBlockPlayer(n) {
  const c = G.combat;
  let amount = n + c.dex;
  if (c.frail > 0) amount = Math.floor(amount * 0.75);
  c.block += Math.max(0, amount);
  floatFx('hero', `🛡️+${Math.max(0, amount)}`, 'block');
  Sfx.block();
}
function applyFxToEnemy(fx, enemy) {
  if (fx.poison) { enemy.poison += fx.poison + (hasRelic('venom_vial') ? 1 : 0); floatFx('enemy' + G.combat.enemies.indexOf(enemy), `☠️${enemy.poison}`, 'poison'); Sfx.poison(); }
  if (fx.burn) { enemy.burn += fx.burn; floatFx('enemy' + G.combat.enemies.indexOf(enemy), `🔥${enemy.burn}`, 'burn'); Sfx.burn(); }
  if (fx.weak) enemy.weak += fx.weak;
  if (fx.vuln) enemy.vuln += fx.vuln;
  if (fx.frail) enemy.frail += fx.frail;
}
function applyCardFx(inst, targetIdx) {
  const c = G.combat, fx = fxOf(inst), def = CARD_BY_ID[inst.id];
  const living = c.enemies.filter(e => !e.dead);
  const targets = fx.aoe || fx.all ? living : (targetIdx >= 0 && c.enemies[targetIdx] && !c.enemies[targetIdx].dead ? [c.enemies[targetIdx]] : []);
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const enemy of targets) {
        let dmg = fx.dmg + c.str;
        if (def.type === 'attack' && !c.firstAttackUsed && hasRelic('swift_boots') && h === 0) dmg += 4;
        damageEnemy(enemy, dmg, 'player');
      }
    }
    if (def.type === 'attack') c.firstAttackUsed = true;
  }
  for (const enemy of targets) applyFxToEnemy(fx, enemy);
  if (fx.block) gainBlockPlayer(fx.block);
  if (fx.str) { c.str += fx.str; floatFx('hero', `💪+${fx.str}`, 'buff'); }
  if (fx.dex) { c.dex += fx.dex; floatFx('hero', `🩰+${fx.dex}`, 'buff'); }
  if (fx.thorns) { c.thorns += fx.thorns; floatFx('hero', `🌵+${fx.thorns}`, 'buff'); }
  if (fx.regen) { c.regen += fx.regen; floatFx('hero', `🌱+${fx.regen}`, 'heal'); }
  if (fx.energy) { c.energy += fx.energy; floatFx('hero', `⚡+${fx.energy}`, 'energy'); }
  if (fx.heal) { healPlayer(fx.heal); Sfx.heal(); }
  if (fx.gold) { gainGold(fx.gold); floatFx('hero', `💰+${fx.gold}`, 'gold'); Sfx.gold(); }
  if (fx.loseHp) { G.hp -= fx.loseHp; floatFx('hero', `-${fx.loseHp}`, 'hurt'); if (G.hp <= 0) damagePlayer(0, null); }
  if (fx.draw) drawCards(fx.draw);
  log(`Played ${def.name}${inst.up ? '+' : ''}.`);
}
function playCard(handIdx, targetIdx) {
  const c = G.combat;
  if (!c || c.over || c.busy) return false;
  const inst = c.hand[handIdx];
  if (!inst) return false;
  const cost = costOf(inst);
  if (cost > c.energy) { Sfx.error(); log('Not enough Energy.'); return false; }
  if (needsTarget(inst) && (targetIdx === undefined || targetIdx < 0 || !c.enemies[targetIdx] || c.enemies[targetIdx].dead)) {
    c.selected = handIdx; return 'select';
  }
  c.energy -= cost;
  c.hand.splice(handIdx, 1);
  c.selected = -1;
  Sfx.play();
  applyCardFx(inst, targetIdx);
  const def = CARD_BY_ID[inst.id], fx = fxOf(inst);
  if (def.type === 'power') c.powers.push(inst);
  else if (fx.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);
  checkCombatEnd();
  return true;
}
function usePotion(slot, targetIdx) {
  const id = G.potions[slot];
  if (!id) return false;
  const potion = POTION_BY_ID[id], fx = potion.fx;
  const targeted = !fx.all && (fx.dmg || fx.poison);
  if (G.screen === 'combat' && targeted && (targetIdx === undefined || targetIdx < 0)) {
    G.combat.potionSelected = slot; return 'select';
  }
  if (G.screen !== 'combat' && !fx.heal) { Sfx.error(); log('That potion is for combat.'); return false; }
  G.potions[slot] = null;
  G.stats.potionsUsed++;
  Sfx.potion();
  if (G.screen === 'combat') {
    const c = G.combat;
    const targets = fx.all ? c.enemies.filter(e => !e.dead) : [c.enemies[targetIdx]].filter(Boolean);
    if (fx.dmg) targets.forEach(e => damageEnemy(e, fx.dmg, 'potion'));
    targets.forEach(e => applyFxToEnemy(fx, e));
    if (fx.block) gainBlockPlayer(fx.block);
    if (fx.energy) c.energy += fx.energy;
    if (fx.str) c.str += fx.str;
    if (fx.draw) drawCards(fx.draw);
    if (fx.heal) healPlayer(fx.heal);
    c.potionSelected = -1;
    checkCombatEnd();
  } else if (fx.heal) healPlayer(fx.heal);
  log(`Used ${potion.name}.`);
  return true;
}
function tickStatusesPlayer() {
  const c = G.combat;
  if (c.poison > 0) { log(`Poison ticks for ${c.poison}.`); G.hp -= c.poison; floatFx('hero', `☠️-${c.poison}`, 'poison'); c.poison--; if (G.hp <= 0) damagePlayer(0, null); }
  if (c.burn > 0) { const dmg = c.burn; G.hp -= dmg; floatFx('hero', `🔥-${dmg}`, 'burn'); c.burn--; if (G.hp <= 0) damagePlayer(0, null); }
  if (c.regen > 0) { healPlayer(c.regen); c.regen--; }
}
function tickStatusesEnemy(enemy) {
  if (enemy.dead) return;
  if (enemy.poison > 0) { enemy.hp -= enemy.poison; floatFx('enemy' + G.combat.enemies.indexOf(enemy), `☠️-${enemy.poison}`, 'poison'); enemy.poison--; }
  if (enemy.burn > 0 && enemy.hp > 0) {
    const dmg = enemy.burn + (hasRelic('furnace_core') ? 1 : 0);
    enemy.hp -= dmg; floatFx('enemy' + G.combat.enemies.indexOf(enemy), `🔥-${dmg}`, 'burn'); enemy.burn--;
  }
  if (enemy.hp <= 0 && !enemy.dead) { enemy.dead = true; enemy.hp = 0; G.stats.kills++; log(`${enemy.name} succumbs.`); Sfx.death(); }
}
function enemyAct(enemy) {
  const c = G.combat;
  const [kind, val, hits] = enemy.intent;
  switch (kind) {
    case 'atk': damagePlayer(val + enemy.str, enemy); break;
    case 'multi': for (let i = 0; i < hits && G.hp > 0; i++) damagePlayer(val + enemy.str, enemy); break;
    case 'def': enemy.block += val; floatFx('enemy' + c.enemies.indexOf(enemy), `🛡️+${val}`, 'block'); Sfx.block(); break;
    case 'buff': case 'enrage': enemy.str += val; floatFx('enemy' + c.enemies.indexOf(enemy), `💪+${val}`, 'buff'); log(`${enemy.name} grows stronger.`); break;
    case 'weak': c.weak += val; floatFx('hero', `📉 Weak ${val}`, 'debuff'); break;
    case 'vuln': c.vuln += val; floatFx('hero', `🔦 Vuln ${val}`, 'debuff'); break;
    case 'frail': c.frail += val; floatFx('hero', `🥀 Frail ${val}`, 'debuff'); break;
    case 'poison': c.poison += val; floatFx('hero', `☠️+${val}`, 'poison'); Sfx.poison(); break;
    case 'charge': log(`⚠️ ${enemy.name} is charging a devastating blow!`); floatFx('enemy' + c.enemies.indexOf(enemy), '🔋 CHARGING', 'debuff'); break;
    case 'heal': enemy.hp = Math.min(enemy.maxHp, enemy.hp + val); floatFx('enemy' + c.enemies.indexOf(enemy), `💚+${val}`, 'heal'); break;
    case 'summon': {
      if (c.enemies.filter(e => !e.dead).length < 4) {
        const pool = ENEMIES.filter(e => e.act === G.act && e.hp <= 80);
        const helper = makeEnemy(pick(pool).id);
        helper.hp = Math.round(helper.hp * 0.6); helper.maxHp = helper.hp;
        chooseIntent(helper);
        c.enemies.push(helper);
        log(`${enemy.name} summons a ${helper.name}!`);
      }
      break;
    }
  }
  if (enemy.weak > 0) enemy.weak--;
  if (enemy.vuln > 0) enemy.vuln--;
  if (enemy.frail > 0) enemy.frail--;
}
function endTurn() {
  const c = G.combat;
  if (!c || c.over || c.busy) return false;
  c.selected = -1; c.potionSelected = -1;
  const kept = [];
  for (const inst of c.hand) (fxOf(inst).retain ? kept : c.discard).push(inst);
  c.hand = kept;
  // Enemy phase: status ticks, then each living enemy acts on its intent.
  for (const enemy of c.enemies.slice()) {
    if (G.hp <= 0 || c.over) break;
    tickStatusesEnemy(enemy);
    if (!enemy.dead && G.hp > 0) { enemy.block = 0; enemyAct(enemy); }
  }
  if (checkCombatEnd()) return true;
  if (G.hp <= 0) return true;
  // New player turn.
  c.turn++;
  c.block = 0;
  c.energy = c.maxEnergy;
  tickStatusesPlayer();
  if (G.hp <= 0) return true;
  for (const inst of c.powers) {
    const fx = fxOf(inst);
    if (fx.strPerTurn) c.str += fx.strPerTurn;
    if (fx.blockPerTurn) c.block += fx.blockPerTurn + c.dex;
    if (fx.energyPerTurn) c.energy += fx.energyPerTurn;
    if (fx.dmgPerTurn) c.enemies.filter(e => !e.dead).forEach(e => damageEnemy(e, fx.dmgPerTurn, 'power'));
    if (fx.poisonPerTurn) c.enemies.filter(e => !e.dead).forEach(e => { e.poison += fx.poisonPerTurn; });
    if (fx.burnPerTurn) c.enemies.filter(e => !e.dead).forEach(e => { e.burn += fx.burnPerTurn; });
  }
  if (checkCombatEnd()) return true;
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  if (c.frail > 0) c.frail--;
  c.enemies.filter(e => !e.dead).forEach(chooseIntent);
  const bonusDraw = c.powers.reduce((sum, inst) => sum + (fxOf(inst).drawPerTurn || 0), 0);
  drawCards(handSize() + bonusDraw - c.hand.length > 0 ? handSize() + bonusDraw - c.hand.length : 0);
  log(`— Turn ${c.turn} —`);
  Sfx.turn();
  return true;
}
function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return false;
  if (c.enemies.every(e => e.dead)) {
    c.over = true;
    combatVictory();
    return true;
  }
  return false;
}
function combatVictory() {
  const c = G.combat;
  let gold = c.kind === 'boss' ? randInt(90, 120) : c.kind === 'elite' ? randInt(45, 70) : randInt(14, 32);
  if (hasRelic('golden_seal')) gold = Math.round(gold * 1.25);
  if (hasRelic('greedy_ledger')) gold += 12;
  gainGold(gold);
  if (hasRelic('blood_ink')) healPlayer(3, true);
  if (c.kind === 'elite') G.stats.elites++;
  if (c.kind === 'boss') G.stats.bosses++;
  const choices = [];
  const n = hasRelic('archivist_lens') ? 4 : 3;
  const seen = new Set();
  while (choices.length < n) {
    const card = randomCard(c.kind === 'boss' ? (rnd() < 0.6 ? 'rare' : null) : null);
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    choices.push({ uid: uidCounter++, id: card.id, up: false });
  }
  const relic = (c.kind === 'elite' || c.kind === 'boss') ? randomRelic() : null;
  const potion = rnd() < 0.45 ? pick(POTIONS) : null;
  G.reward = { gold, choices, relic, potion, kind: c.kind, taken: false };
  log(`Victory! +${gold} gold.`);
  Sfx.victory();
  G.screen = 'reward';
}
function finishReward() {
  claimRewardExtras();
  const kind = G.reward ? G.reward.kind : 'normal';
  G.reward = null;
  G.combat = null;
  if (kind === 'boss') {
    if (G.act >= 3) { endRun(true); return; }
    G.act++;
    healPlayer(Math.round(G.maxHp * 0.4), true);
    G.map = generateMap(G.act);
    G.currentNode = null;
    G.message = `${ACTS[G.act - 1].name} — the ledger turns its own page. Healed 40%.`;
    log(G.message);
  }
  G.screen = 'map';
}
function endRun(won) {
  G.screen = won ? 'victory' : 'defeat';
  G.combat = G.combat; // keep for backdrop
  const score = computeScore(won);
  try {
    const best = Number(localStorage.getItem('cinder-ledger-best') || 0);
    if (score > best) localStorage.setItem('cinder-ledger-best', String(score));
    G.bestScore = Math.max(best, score);
  } catch (e) { G.bestScore = score; }
  if (won) Sfx.victory(); else Sfx.defeat();
}
function computeScore(won) {
  const s = G.stats;
  return s.floors * 40 + s.kills * 15 + s.elites * 120 + s.bosses * 400
    + s.goldEarned + s.cardsDrafted * 10 + (won ? 1000 + G.hp * 5 : 0);
}

// ---------- shop, rest, events, pickers ----------
function price(base) { return hasRelic('lucky_coin') ? Math.round(base * 0.8) : base; }
function generateShop() {
  const cards = [];
  const seen = new Set();
  while (cards.length < 5) {
    const card = randomCard();
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    const base = card.rarity === 'rare' ? randInt(140, 180) : card.rarity === 'uncommon' ? randInt(70, 95) : randInt(40, 60);
    cards.push({ inst: { uid: uidCounter++, id: card.id, up: false }, cost: price(base), sold: false });
  }
  const relics = [];
  while (relics.length < 2) {
    const relic = randomRelic();
    if (!relic || relics.some(r => r.relic.id === relic.id)) break;
    relics.push({ relic, cost: price(randInt(130, 180)), sold: false });
  }
  const potions = [0, 1].map(() => ({ potion: pick(POTIONS), cost: price(randInt(40, 60)), sold: false }));
  return { cards, relics, potions, removalUsed: false };
}
function buyShopCard(i) {
  const item = G.shop.cards[i];
  if (!item || item.sold || G.gold < item.cost) { Sfx.error(); return false; }
  G.gold -= item.cost; item.sold = true;
  addCardToDeck(item.inst.id, false);
  Sfx.gold(); log(`Bought ${CARD_BY_ID[item.inst.id].name}.`);
  return true;
}
function buyShopRelic(i) {
  const item = G.shop.relics[i];
  if (!item || item.sold || G.gold < item.cost) { Sfx.error(); return false; }
  G.gold -= item.cost; item.sold = true;
  gainRelic(item.relic.id);
  Sfx.gold();
  return true;
}
function buyShopPotion(i) {
  const item = G.shop.potions[i];
  if (!item || item.sold || G.gold < item.cost) { Sfx.error(); return false; }
  if (!gainPotion(item.potion.id)) { Sfx.error(); log('Potion slots full.'); return false; }
  G.gold -= item.cost; item.sold = true;
  Sfx.gold();
  return true;
}
function restHeal() {
  let amount = Math.round(G.maxHp * 0.3);
  if (hasRelic('quiet_bell')) amount = Math.round(amount * 1.5);
  healPlayer(amount);
  Sfx.heal();
  log(`Rested. Healed ${amount} HP.`);
  G.screen = 'map';
}
function openPicker(kind, returnScreen) {
  G.picker = { kind, returnScreen };
  G.screen = 'picker';
}
function pickCard(uid) {
  const picker = G.picker;
  const idx = G.deck.findIndex(c => c.uid === uid);
  if (idx === -1) return false;
  const inst = G.deck[idx];
  if (picker.kind === 'upgrade') {
    if (inst.up) { Sfx.error(); return false; }
    inst.up = true;
    log(`Upgraded ${CARD_BY_ID[inst.id].name} → ${CARD_BY_ID[inst.id].name}+.`);
    Sfx.heal();
  } else if (picker.kind === 'remove') {
    G.deck.splice(idx, 1);
    log(`Removed ${CARD_BY_ID[inst.id].name} from the deck.`);
    Sfx.click();
  }
  G.picker = null;
  G.screen = picker.returnScreen || 'map';
  return true;
}
function applyEventOutcome(out) {
  const notes = [];
  if (out.chance) {
    const won = rnd() < out.chance.p;
    notes.push(won ? 'Fortune smiles.' : 'Fortune looks away.');
    return notes.concat(applyEventOutcome(won ? out.chance.win : out.chance.lose));
  }
  if (out.spendGold) {
    if (G.gold < out.spendGold) { notes.push('You cannot afford that.'); return notes; }
    G.gold -= out.spendGold; notes.push(`-${out.spendGold} gold.`);
  }
  if (out.gold) { gainGold(out.gold); notes.push(`+${out.gold} gold.`); Sfx.gold(); }
  if (out.loseHp) { G.hp -= out.loseHp; notes.push(`-${out.loseHp} HP.`); if (G.hp <= 0) { G.hp = 0; endRun(false); } }
  if (out.heal) { healPlayer(out.heal, true); notes.push(`Healed ${out.heal} HP.`); Sfx.heal(); }
  if (out.maxHp) {
    G.maxHp += out.maxHp;
    if (out.maxHp > 0) G.hp += out.maxHp;
    G.hp = Math.min(G.hp, G.maxHp);
    notes.push(`${out.maxHp > 0 ? '+' : ''}${out.maxHp} Max HP.`);
  }
  if (out.card) {
    const card = randomCard(out.card === 'any' ? null : out.card);
    addCardToDeck(card.id, false);
    notes.push(`Gained card: ${card.name}.`);
  }
  if (out.relic) {
    const relic = randomRelic();
    if (relic) { gainRelic(relic.id); notes.push(`Gained relic: ${relic.name}.`); }
    else { gainGold(60); notes.push('No relics left — took 60 gold instead.'); }
  }
  if (out.potion) notes.push(gainPotion() ? 'Gained a potion.' : 'Potion slots full.');
  if (out.upgrade) { openPicker('upgrade', 'map'); notes.push('Choose a card to upgrade.'); }
  if (out.remove) { openPicker('remove', 'map'); notes.push('Choose a card to remove.'); }
  if (out.fight) {
    notes.push('Something rises to meet you!');
    startCombat(out.fight === 'elite' ? 'elite' : 'normal',
      out.fight === 'elite' ? pick(ELITES[G.act]) : pick(ENCOUNTERS[G.act]));
  }
  return notes;
}
function chooseEventChoice(i) {
  const choice = G.event.choices[i];
  if (!choice) return false;
  const screenBefore = G.screen;
  const notes = applyEventOutcome(choice.out);
  G.message = notes.join(' ');
  log(`${G.event.name}: ${G.message}`);
  if (G.screen === screenBefore) G.screen = 'map';
  if (G.screen === 'picker' || G.screen === 'combat') { /* outcome moved us */ }
  G.event = null;
  return true;
}
function takeRewardCard(i) {
  const r = G.reward;
  if (!r || r.taken) return false;
  const inst = r.choices[i];
  if (!inst) return false;
  addCardToDeck(inst.id, false);
  r.taken = true;
  log(`Drafted ${CARD_BY_ID[inst.id].name}.`);
  Sfx.click();
  return true;
}
function claimRewardExtras() {
  const r = G.reward;
  if (!r) return;
  if (r.relic && !r.relicTaken) { gainRelic(r.relic.id); r.relicTaken = true; Sfx.gold(); }
  if (r.potion && !r.potionTaken) {
    if (gainPotion(r.potion.id)) { r.potionTaken = true; Sfx.potion(); }
    else log('Potion slots full.');
  }
}
