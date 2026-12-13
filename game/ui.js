// Cinder Ledger — screens, rendering, mouse + keyboard input, shot presets.
'use strict';

const app = document.getElementById('app');
const backdrop = document.getElementById('backdrop');
const overlay = document.getElementById('overlay');
let overlayKind = null; // 'deck' | 'draw' | 'discard' | 'exhaust' | null
let toastText = '', toastTimer = null;

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);

function showToast(text) {
  toastText = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastText = ''; render(); }, 3600);
}

function cardHTML(inst, opts) {
  opts = opts || {};
  const def = CARD_BY_ID[inst.id];
  const cost = costOf(inst);
  const playable = opts.playable !== false;
  const classes = ['card', def.type, def.rarity, playable ? '' : 'unplayable', opts.selected ? 'selected' : '', opts.extraClass || ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const click = opts.onclick ? ` onclick="${opts.onclick}"` : '';
  return `<div class="${classes}"${style}${click} title="${esc(def.flavour)}">
    <div class="cost ${playable ? '' : 'cant'}">${cost}</div>
    ${opts.hotkey ? `<div class="hotkey">${opts.hotkey}</div>` : ''}
    <div class="cname">${esc(def.name)}${inst.up ? '+' : ''}</div>
    <div class="cart">${def.icon}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="cdesc">${esc(describeFx(fxOf(inst)))}</div>
    <div class="cflavour">${esc(def.flavour)}</div>
  </div>`;
}
function hpBarHTML(hp, maxHp, cls) {
  const pct = Math.max(0, Math.min(100, hp / maxHp * 100));
  return `<div class="hpbar ${cls || ''}"><div class="fill" style="width:${pct}%"></div><span>${hp} / ${maxHp}</span></div>`;
}
function topBarHTML() {
  if (!G) return '';
  const relics = G.relics.map(id => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic-ico" title="${esc(r.name)} — ${esc(r.desc)}">${r.icon}</div>`;
  }).join('');
  const potions = G.potions.map((id, i) => id
    ? `<button class="potion-slot full ${G.combat && G.combat.potionSelected === i ? 'armed' : ''}" title="${esc(POTION_BY_ID[id].name)} — ${esc(POTION_BY_ID[id].desc)}" onclick="uiUsePotion(${i})">${POTION_BY_ID[id].icon}</button>`
    : `<button class="potion-slot" title="Empty potion slot">·</button>`).join('');
  return `<div class="topbar">
    <div class="hero-name">${esc(G.hero.name)}</div>
    <div class="hpwrap">❤️ ${hpBarHTML(G.hp, G.maxHp)}</div>
    <div class="chip gold">💰 ${G.gold}</div>
    <div class="chip">${ACTS[G.act - 1].name.split('—')[0].trim()} · Floor ${G.floor || '—'}</div>
    <div class="chip" title="Run seed">🌱 ${esc(G.seed)}</div>
    <div class="relic-row">${relics}</div>
    <div class="potion-row">${potions}</div>
    <button class="bar-btn" onclick="uiOverlay('deck')">🃏 Deck (${G.deck.length})</button>
    <button class="bar-btn" onclick="uiToggleMute()" title="Mute (M)">${Sfx.muted ? '🔇' : '🔊'}</button>
  </div>`;
}
function statusChipsHTML(s) {
  const chips = [];
  if (s.str) chips.push(`<span class="status-chip good" title="Strength: attacks deal +${s.str} damage">💪 ${s.str}</span>`);
  if (s.dex) chips.push(`<span class="status-chip good" title="Dexterity: Block cards give +${s.dex}">🩰 ${s.dex}</span>`);
  if (s.thorns) chips.push(`<span class="status-chip good" title="Thorns: attackers take ${s.thorns} damage">🌵 ${s.thorns}</span>`);
  if (s.regen) chips.push(`<span class="status-chip good" title="Regen: heal ${s.regen} each turn">🌱 ${s.regen}</span>`);
  if (s.poison) chips.push(`<span class="status-chip bad" title="Poison: takes ${s.poison} damage each turn">☠️ ${s.poison}</span>`);
  if (s.burn) chips.push(`<span class="status-chip bad" title="Burn: takes ${s.burn} damage each turn">🔥 ${s.burn}</span>`);
  if (s.weak) chips.push(`<span class="status-chip bad" title="Weak: deals 25% less damage">📉 ${s.weak}</span>`);
  if (s.vuln) chips.push(`<span class="status-chip bad" title="Vulnerable: takes 50% more attack damage">🔦 ${s.vuln}</span>`);
  if (s.frail) chips.push(`<span class="status-chip bad" title="Frail: gains 25% less Block">🥀 ${s.frail}</span>`);
  return chips.join('');
}

// ---------- title / hero select ----------
function titleHTML() {
  const best = (() => { try { return Number(localStorage.getItem('cinder-ledger-best') || 0); } catch (e) { return 0; } })();
  const panels = HEROES.map(hero => {
    const relic = RELIC_BY_ID[hero.relic];
    return `<div class="hero-panel" onclick="uiStartRun('${hero.id}')">
      ${portraitSVG(hero.shape, [hero.color, hero.color2])}
      <h2>${esc(hero.name)}</h2>
      <div class="hero-title">${esc(hero.title)}</div>
      <p>${esc(hero.blurb)}</p>
      <div class="hero-stats">
        <span class="chip">❤️ ${hero.hp} HP</span>
        <span class="chip gold">💰 ${hero.gold}</span>
        <span class="chip">🃏 ${hero.deck.length}-card deck</span>
        <span class="chip" title="${esc(relic.desc)}">${relic.icon} ${esc(relic.name)}</span>
      </div>
      <div class="chip" style="background:#ffb03c33;border-color:#ffb03c">▶ Begin the climb</div>
    </div>`;
  }).join('');
  return `<div class="title-screen">
    <div class="game-title">CINDER LEDGER</div>
    <div class="game-subtitle">Every debt is written down. Climb the burning archive and settle yours.</div>
    <div class="hero-row">${panels}</div>
    <div class="seed-row">
      <label>Run seed <input id="seed-input" placeholder="random" maxlength="24"></label>
      ${best ? `<span class="chip">🏆 Best score ${best}</span>` : ''}
      <span>Keys: 1–9 play cards · E end turn · M mute</span>
    </div>
    <div class="feature-strip">
      <span class="chip">🃏 ${CARDS.length} cards</span>
      <span class="chip">👹 ${ENEMIES.length} enemies + ${BOSSES.length} bosses</span>
      <span class="chip">🏛️ 3 acts, branching maps</span>
      <span class="chip">🔮 ${RELICS.length} relics</span>
      <span class="chip">🎭 ${EVENTS.length} events</span>
      <span class="chip">🧪 ${POTIONS.length} potions</span>
    </div>
  </div>`;
}
function uiStartRun(heroId) {
  Sfx.unlock(); Sfx.click();
  const input = document.getElementById('seed-input');
  const seed = input && input.value.trim() ? input.value.trim() : null;
  newRun(heroId, seed);
  if (G.message) showToast(G.message);
  render();
}
function uiToggleMute() { Sfx.toggle(); render(); }
function uiOverlay(kind) { overlayKind = overlayKind === kind ? null : kind; Sfx.click(); render(); }
function uiUsePotion(slot) {
  Sfx.unlock();
  const result = usePotion(slot);
  if (result === 'select') showToast('Choose a target for the potion.');
  render();
}

// ---------- map ----------
const NODE_ICONS = { combat: '⚔️', elite: '👹', event: '🎭', shop: '🛒', rest: '🔥', treasure: '💎', boss: '👑' };
const NODE_NAMES = { combat: 'Combat', elite: 'Elite (relic!)', event: 'Event', shop: 'Shop', rest: 'Rest site', treasure: 'Treasure', boss: 'Boss' };
function mapPos(node) { return { x: node.x, y: 152 + (MAP_ROWS - 1 - node.row) * 56 }; }
function mapHTML() {
  const available = availableNodes();
  const byId = Object.fromEntries(G.map.map(n => [n.id, n]));
  let edges = '';
  for (const node of G.map) {
    const a = mapPos(node);
    for (const childId of node.children) {
      const b = mapPos(byId[childId]);
      const lit = node.id === G.currentNode || (!G.currentNode && node.row === 0);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${lit ? '#ffd23c' : '#c89a5a'}" stroke-width="${lit ? 4 : 2.5}" stroke-dasharray="7 6" opacity="${lit ? 0.95 : 0.5}"/>`;
    }
  }
  const nodes = G.map.map(node => {
    const p = mapPos(node);
    const isAvail = available.includes(node);
    const cls = ['map-node', node.type, node.visited ? 'visited' : '', node.id === G.currentNode ? 'current' : '', isAvail ? 'available' : ''].join(' ');
    return `<button class="${cls}" style="left:${p.x}px;top:${p.y}px" title="${NODE_NAMES[node.type]}"
      ${isAvail ? `onclick="uiEnterNode('${node.id}')"` : ''}>${NODE_ICONS[node.type]}</button>`;
  }).join('');
  const legend = Object.keys(NODE_ICONS).map(k => `<span class="chip">${NODE_ICONS[k]} ${NODE_NAMES[k]}</span>`).join('');
  return `<div class="map-screen">
    ${topBarHTML()}
    <div class="screen-title">${ACTS[G.act - 1].name}</div>
    <div class="screen-sub">${G.currentNode ? 'Choose your next room — the road forks, the ledger watches.' : 'Choose a door to begin the act.'}</div>
    <svg class="map-edges" viewBox="0 0 1280 720">${edges}</svg>
    ${nodes}
    <div class="map-legend">${legend}</div>
  </div>`;
}
function uiEnterNode(id) {
  Sfx.unlock();
  if (enterNode(id)) {
    if (G.message && (G.screen === 'treasure')) { /* shown on screen */ }
    render();
  }
}

// ---------- combat ----------
function combatHTML() {
  const c = G.combat;
  const hero = G.hero;
  const targeting = c.selected >= 0 || (c.potionSelected !== undefined && c.potionSelected >= 0);
  const heroStatuses = statusChipsHTML(c);
  const heroHTML = `<div class="fighter" id="fighter-hero" style="left:88px;top:196px;width:230px">
    ${c.block > 0 ? `<div class="block-badge" title="Block absorbs damage">🛡️${c.block}</div>` : ''}
    ${portraitSVG(hero.shape, [hero.color, hero.color2])}
    <div class="fname">${esc(hero.name)}</div>
    <div class="fhp">${hpBarHTML(G.hp, G.maxHp)}</div>
    <div class="status-row">${heroStatuses}</div>
  </div>`;
  const living = c.enemies.filter(e => !e.dead).length;
  const enemyHTML = c.enemies.map((enemy, i) => {
    const total = c.enemies.length;
    const spacing = total === 1 ? 0 : total === 2 ? 250 : total === 3 ? 218 : 178;
    const x = 800 + (i - (total - 1) / 2) * spacing;
    const size = enemy.maxHp >= 140 ? 252 : 208;
    const intent = enemy.dead ? '' : (() => {
      const it = intentText(enemy);
      const calm = ['def', 'buff', 'enrage', 'heal', 'summon', 'charge'].includes(enemy.intent[0]);
      return `<div class="intent ${calm ? 'calm' : ''}" title="${esc(it.title)}">${it.icon} ${it.label}</div>`;
    })();
    return `<div class="fighter ${enemy.dead ? 'dead' : ''} ${targeting && !enemy.dead ? 'targetable' : ''}"
      id="fighter-enemy${i}" style="left:${x - 115}px;top:${enemy.maxHp >= 140 ? 108 : 150}px;width:230px"
      onclick="uiClickEnemy(${i})">
      ${intent}
      ${enemy.block > 0 ? `<div class="block-badge" title="Block absorbs damage">🛡️${enemy.block}</div>` : ''}
      <div style="width:${size}px;height:${size}px;margin:0 auto">${portraitSVG(enemy.shape, enemy.pal)}</div>
      <div class="fname">${esc(enemy.name)}</div>
      <div class="fhp">${hpBarHTML(enemy.hp, enemy.maxHp)}</div>
      <div class="status-row">${statusChipsHTML(enemy)}</div>
    </div>`;
  }).join('');
  const handHTML = c.hand.map((inst, i) => {
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 7;
    return cardHTML(inst, {
      playable: costOf(inst) <= c.energy,
      selected: c.selected === i,
      hotkey: i + 1,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${10 + i}`,
      onclick: `uiClickCard(${i})`,
    });
  }).join('');
  const logHTML = G.log.slice(-5).map(line => `<div>${esc(line)}</div>`).join('');
  return `<div class="combat">
    ${topBarHTML()}
    <div class="combat-log">${logHTML}</div>
    ${heroHTML}
    ${enemyHTML}
    <div class="turn-label">Turn ${c.turn} · ${living} foe${living === 1 ? '' : 's'} left</div>
    <button class="end-turn" onclick="uiEndTurn()">End Turn ⏭️</button>
    <div class="energy-orb" title="Energy: spend it on cards"><div class="enum">${c.energy}/${c.maxEnergy}</div><div class="elabel">ENERGY</div></div>
    <button class="pile draw" onclick="uiOverlay('draw')" title="Draw pile — click to peek">
      <div class="pnum">${c.drawPile.length}</div><div class="plabel">Draw</div></button>
    <button class="pile exhaust" onclick="uiOverlay('exhaust')" title="Exhaust pile — gone for this fight">
      <div class="pnum">${c.exhaust.length}</div><div class="plabel">Exhaust</div></button>
    <button class="pile discard" onclick="uiOverlay('discard')" title="Discard pile — click to peek">
      <div class="pnum">${c.discard.length}</div><div class="plabel">Discard</div></button>
    <div class="hand">${handHTML}</div>
  </div>`;
}
function uiClickCard(i) {
  Sfx.unlock();
  const c = G.combat;
  if (!c) return;
  if (c.selected === i) { c.selected = -1; render(); return; }
  const inst = c.hand[i];
  if (!inst) return;
  if (costOf(inst) > c.energy) { Sfx.error(); showToast('Not enough Energy for that card.'); render(); return; }
  const living = c.enemies.map((e, idx) => e.dead ? -1 : idx).filter(idx => idx >= 0);
  if (needsTarget(inst) && living.length > 1) {
    c.selected = i; c.potionSelected = -1;
    Sfx.click(); render();
    return;
  }
  playCard(i, living[0]);
  render();
}
function uiClickEnemy(i) {
  Sfx.unlock();
  const c = G.combat;
  if (!c || c.enemies[i].dead) return;
  if (c.potionSelected !== undefined && c.potionSelected >= 0) {
    usePotion(c.potionSelected, i);
    render();
    return;
  }
  if (c.selected >= 0) {
    playCard(c.selected, i);
    render();
  }
}
function uiEndTurn() {
  Sfx.unlock();
  if (endTurn()) render();
}

// ---------- reward / shop / rest / event / treasure / picker / end ----------
function rewardHTML() {
  const r = G.reward;
  const title = r.kind === 'boss' ? '👑 BOSS FELLED!' : r.kind === 'elite' ? '👹 ELITE FELLED!' : '⚔️ VICTORY!';
  const cards = r.choices.map((inst, i) =>
    cardHTML(inst, { onclick: `uiTakeReward(${i})`, extraClass: r.taken && r.takenIdx === i ? 'taken' : '' })).join('');
  const extras = [];
  extras.push(`<div class="extra-item claimed"><span class="eico">💰</span> +${r.gold} gold collected</div>`);
  if (r.relic) extras.push(`<div class="extra-item ${r.relicTaken ? 'claimed' : ''}" onclick="uiClaimExtras()" title="${esc(r.relic.desc)}">
    <span class="eico">${r.relic.icon}</span> ${r.relicTaken ? '✓ ' : ''}${esc(r.relic.name)} — ${esc(r.relic.desc)}</div>`);
  if (r.potion) extras.push(`<div class="extra-item ${r.potionTaken ? 'claimed' : ''}" onclick="uiClaimExtras()" title="${esc(r.potion.desc)}">
    <span class="eico">${r.potion.icon}</span> ${r.potionTaken ? '✓ ' : ''}${esc(r.potion.name)} — ${esc(r.potion.desc)}</div>`);
  return `<div class="panel-screen">
    ${topBarHTML()}
    <div class="big-banner">${title}</div>
    <div class="banner-sub">${r.taken ? 'Card drafted into your deck.' : 'Draft 1 card into your deck — or skip to keep it lean.'}</div>
    <div class="choice-row">${cards}</div>
    <div class="reward-extras">${extras.join('')}</div>
    <div class="btn-row">
      <button class="big-btn ghost" onclick="uiFinishReward()">${r.taken ? 'Continue ▶' : 'Skip card'}</button>
      ${r.taken ? '' : ''}
    </div>
  </div>`;
}
function uiTakeReward(i) {
  if (G.reward.taken) return;
  G.reward.takenIdx = i;
  takeRewardCard(i);
  render();
}
function uiClaimExtras() { claimRewardExtras(); render(); }
function uiFinishReward() {
  claimRewardExtras();
  finishReward();
  if (G.message && G.screen === 'map') showToast(G.message);
  render();
}
function shopHTML() {
  const s = G.shop;
  const cards = s.cards.map((item, i) => `<div class="shop-item ${item.sold ? 'sold' : ''}">
    ${cardHTML(item.inst, { onclick: item.sold ? '' : `uiBuyCard(${i})` })}
    <div class="price-tag ${G.gold < item.cost ? 'cant' : ''}">${item.sold ? 'SOLD' : '💰 ' + item.cost}</div>
  </div>`).join('');
  const shelf = [
    ...s.relics.map((item, i) => `<div class="shop-item ${item.sold ? 'sold' : ''}">
      <div class="extra-item" onclick="${item.sold ? '' : `uiBuyRelic(${i})`}" title="${esc(item.relic.desc)}">
      <span class="eico">${item.relic.icon}</span> ${esc(item.relic.name)}</div>
      <div class="price-tag ${G.gold < item.cost ? 'cant' : ''}">${item.sold ? 'SOLD' : '💰 ' + item.cost}</div></div>`),
    ...s.potions.map((item, i) => `<div class="shop-item ${item.sold ? 'sold' : ''}">
      <div class="extra-item" onclick="${item.sold ? '' : `uiBuyPotion(${i})`}" title="${esc(item.potion.desc)}">
      <span class="eico">${item.potion.icon}</span> ${esc(item.potion.name)}</div>
      <div class="price-tag ${G.gold < item.cost ? 'cant' : ''}">${item.sold ? 'SOLD' : '💰 ' + item.cost}</div></div>`),
    `<div class="shop-item ${s.removalUsed ? 'sold' : ''}">
      <div class="extra-item" onclick="${s.removalUsed ? '' : 'uiShopRemove()'}" title="Strike one card from your deck forever">
      <span class="eico">🗑️</span> Card Removal</div>
      <div class="price-tag ${G.gold < G.removalCost ? 'cant' : ''}">${s.removalUsed ? 'USED' : '💰 ' + G.removalCost}</div></div>`,
  ].join('');
  return `<div class="panel-screen">
    ${topBarHTML()}
    <div class="big-banner" style="font-size:44px;margin-top:60px">🛒 The Margin Merchant</div>
    <div class="banner-sub">"Everything must go — the archive is burning, after all."</div>
    <div class="shop-grid">${cards}</div>
    <div class="shop-shelf">${shelf}</div>
    <div class="btn-row"><button class="big-btn" onclick="uiLeaveShop()">Leave shop ▶</button></div>
  </div>`;
}
function uiBuyCard(i) { buyShopCard(i); render(); }
function uiBuyRelic(i) { buyShopRelic(i); render(); }
function uiBuyPotion(i) { buyShopPotion(i); render(); }
function uiShopRemove() {
  if (G.gold < G.removalCost) { Sfx.error(); showToast('Not enough gold for card removal.'); render(); return; }
  G.gold -= G.removalCost;
  G.removalCost += 25;
  G.shop.removalUsed = true;
  openPicker('remove', 'shop');
  render();
}
function uiLeaveShop() { G.shop = null; G.screen = 'map'; Sfx.click(); render(); }
function restHTML() {
  let heal = Math.round(G.maxHp * 0.3);
  if (hasRelic('quiet_bell')) heal = Math.round(heal * 1.5);
  return `<div class="panel-screen">
    ${topBarHTML()}
    <div class="big-banner" style="font-size:46px">🔥 Rest Site</div>
    <div class="banner-sub">A brazier, a bench, a moment where nothing is trying to bill you.</div>
    <div class="rest-options">
      <div class="rest-option" onclick="uiRestHeal()">
        <div class="rico">🛌</div><h3>Rest</h3>
        <p>Heal <b>${heal} HP</b> (30% of max${hasRelic('quiet_bell') ? ', Quiet Bell bonus' : ''}).<br>Currently ${G.hp} / ${G.maxHp} HP.</p>
      </div>
      <div class="rest-option" onclick="uiRestUpgrade()">
        <div class="rico">⚒️</div><h3>Smith</h3>
        <p>Upgrade one card in your deck to its <b>+</b> form — more damage, more block, new tricks.</p>
      </div>
    </div>
  </div>`;
}
function uiRestHeal() { restHeal(); render(); }
function uiRestUpgrade() { openPicker('upgrade', 'map'); render(); }
function eventHTML() {
  const ev = G.event;
  const choices = ev.choices.map((choice, i) => `<button class="event-choice" onclick="uiEventChoice(${i})">
    ${esc(choice.label)}<small>${esc(choice.desc)}</small></button>`).join('');
  return `<div class="panel-screen">
    ${topBarHTML()}
    <div class="event-panel">
      <div class="eicon">${ev.icon}</div>
      <h2>${esc(ev.name)}</h2>
      <p>${esc(ev.text)}</p>
      <div class="event-choices">${choices}</div>
    </div>
  </div>`;
}
function uiEventChoice(i) {
  chooseEventChoice(i);
  if (G.message) showToast(G.message);
  render();
}
function treasureHTML() {
  return `<div class="panel-screen">
    ${topBarHTML()}
    <div class="big-banner" style="margin-top:130px">💎 Treasure!</div>
    <div class="banner-sub" style="font-size:21px">${esc(G.message || 'You found something shiny.')}</div>
    <div style="font-size:110px;margin-top:26px">🧰</div>
    <div class="btn-row"><button class="big-btn" onclick="uiTreasureDone()">Take it and go ▶</button></div>
  </div>`;
}
function uiTreasureDone() { G.message = ''; G.screen = 'map'; Sfx.click(); render(); }
function pickerHTML() {
  const kind = G.picker.kind;
  const cards = G.deck.map(inst => {
    const blocked = kind === 'upgrade' && inst.up;
    return cardHTML(inst, {
      playable: !blocked, extraClass: blocked ? '' : 'pickable',
      onclick: blocked ? '' : `uiPickCard(${inst.uid})`,
    });
  }).join('');
  return `<div class="panel-screen">
    ${topBarHTML()}
    <div class="big-banner" style="font-size:40px;margin-top:60px">${kind === 'upgrade' ? '⚒️ Choose a card to upgrade' : '🗑️ Choose a card to remove'}</div>
    <div class="deck-grid" style="margin-top:22px">${cards}</div>
  </div>`;
}
function uiPickCard(uid) { pickCard(uid); render(); }
function endHTML(won) {
  const s = G.stats;
  const score = computeScore(won);
  const boxes = [
    [s.floors, 'Floors climbed'], [s.kills, 'Enemies felled'],
    [s.elites, 'Elites beaten'], [s.bosses, 'Bosses beaten'],
    [s.cardsDrafted, 'Cards drafted'], [G.deck.length, 'Final deck size'],
    ['💰 ' + s.goldEarned, 'Gold earned'], [s.potionsUsed, 'Potions used'],
  ].map(([n, label]) => `<div class="stat-box"><div class="snum">${n}</div><div class="slabel">${label}</div></div>`).join('');
  return `<div class="panel-screen">
    <div class="big-banner" style="margin-top:56px">${won ? '🏆 THE LEDGER IS SETTLED!' : '💀 THE LEDGER CLAIMS YOU'}</div>
    <div class="banner-sub">${won
      ? `${esc(G.hero.name)} closes the final account. The archive burns on, balanced at last.`
      : `${esc(G.hero.name)} falls on floor ${s.floors}. The ash keeps the receipt.`}
      &nbsp;·&nbsp; Seed ${esc(G.seed)}</div>
    <div class="stats-grid">${boxes}</div>
    <div class="score-line">Final score <b>${score}</b> &nbsp;·&nbsp; Best <b>${G.bestScore || score}</b></div>
    <div class="btn-row">
      <button class="big-btn" onclick="uiBackToTitle()">↻ New run</button>
      <button class="big-btn ghost" onclick="uiRetrySeed()">Retry seed ${esc(G.seed)}</button>
    </div>
  </div>`;
}
function uiBackToTitle() { G = null; overlayKind = null; Sfx.click(); render(); }
function uiRetrySeed() { const heroId = G.hero.id, seed = G.seed; newRun(heroId, seed); render(); }

// ---------- overlays (deck / piles) ----------
function overlayHTML() {
  if (!overlayKind || !G) return toastText ? `<div class="toast">${esc(toastText)}</div>` : '';
  let title = '', cards = [];
  if (overlayKind === 'deck') { title = `🃏 Your deck (${G.deck.length} cards)`; cards = G.deck; }
  else if (G.combat && overlayKind === 'draw') { title = `📚 Draw pile (${G.combat.drawPile.length}) — shuffled order hidden`; cards = G.combat.drawPile.slice().sort((a, b) => CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name)); }
  else if (G.combat && overlayKind === 'discard') { title = `🗂️ Discard pile (${G.combat.discard.length})`; cards = G.combat.discard; }
  else if (G.combat && overlayKind === 'exhaust') { title = `💨 Exhaust pile (${G.combat.exhaust.length})`; cards = G.combat.exhaust; }
  const grid = cards.length
    ? cards.map(inst => cardHTML(inst)).join('')
    : '<div class="banner-sub">Empty.</div>';
  return `<div class="modal-back" onclick="if(event.target===this)uiOverlay('${overlayKind}')">
    <h2>${title}</h2>
    <div class="deck-grid">${grid}</div>
    <div class="btn-row"><button class="big-btn ghost" onclick="uiOverlay('${overlayKind}')">Close ✕</button></div>
  </div>`;
}

// ---------- render + floaters ----------
function render() {
  const act = G ? ACTS[G.act - 1] : ACTS[0];
  backdrop.style.background = `linear-gradient(${act.sky[0]}, ${act.sky[1]} 55%, ${act.sky[2]})`;
  backdrop.innerHTML = scenerySVG(act);
  if (!G) app.innerHTML = titleHTML();
  else if (G.screen === 'map') app.innerHTML = mapHTML();
  else if (G.screen === 'combat') app.innerHTML = combatHTML();
  else if (G.screen === 'reward') app.innerHTML = rewardHTML();
  else if (G.screen === 'shop') app.innerHTML = shopHTML();
  else if (G.screen === 'rest') app.innerHTML = restHTML();
  else if (G.screen === 'event') app.innerHTML = eventHTML();
  else if (G.screen === 'treasure') app.innerHTML = treasureHTML();
  else if (G.screen === 'picker') app.innerHTML = pickerHTML();
  else if (G.screen === 'victory') app.innerHTML = endHTML(true);
  else if (G.screen === 'defeat') app.innerHTML = endHTML(false);
  overlay.innerHTML = overlayHTML() + (toastText && overlayKind ? `<div class="toast">${esc(toastText)}</div>` : '');
  spawnFloaters();
}
function spawnFloaters() {
  if (!G || !G.fx.length) return;
  const fx = G.fx.splice(0, G.fx.length);
  fx.forEach((item, i) => {
    const host = document.getElementById('fighter-' + item.target);
    const el = document.createElement('div');
    el.className = 'floater ' + item.cls;
    el.textContent = item.text;
    if (host) {
      el.style.left = (host.offsetLeft + host.offsetWidth / 2 - 30 + (i % 3 - 1) * 26) + 'px';
      el.style.top = (host.offsetTop + 40 + (i % 2) * 30) + 'px';
      if (item.cls === 'dmg' || item.cls === 'bigdmg' || item.cls === 'hurt') {
        host.classList.add('shake');
        setTimeout(() => host.classList.remove('shake'), 340);
      }
    } else {
      el.style.left = '600px'; el.style.top = '300px';
    }
    el.style.animationDelay = (i * 0.09) + 's';
    app.appendChild(el);
    setTimeout(() => el.remove(), 1500 + i * 90);
  });
}

// ---------- keyboard ----------
document.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') { uiToggleMute(); return; }
  if (e.key === 'Escape') {
    if (overlayKind) { overlayKind = null; render(); }
    else if (G && G.combat && G.combat.selected >= 0) { G.combat.selected = -1; render(); }
    return;
  }
  if (!G || G.screen !== 'combat' || overlayKind) return;
  if (e.key === 'e' || e.key === 'E' || e.key === ' ') { e.preventDefault(); uiEndTurn(); return; }
  const n = Number(e.key);
  if (n >= 1 && n <= 9 && G.combat.hand[n - 1]) uiClickCard(n - 1);
});
document.addEventListener('pointerdown', () => Sfx.unlock(), { once: true });

// ---------- deterministic screenshot presets (?shot=cover|combat|map|reward) ----------
// Each preset drives the real engine into a rich mid-run state, then renders
// with the game's own code — the screenshots are honest renders of play.
function setupShot(kind) {
  if (kind === 'cover') { G = null; return; }
  newRun('warden', 'CINDER-42');
  G.floor = 5;
  gainRelic('iron_bookmark', true); gainRelic('whetstone', true); gainRelic('golden_seal', true);
  gainPotion('fire_potion'); gainPotion('heal_potion');
  G.gold = 187;
  // Draft a few cards so the deck shows growth.
  ['flame_lash', 'kindle_rage', 'countersign', 'study'].forEach(id => addCardToDeck(id, id === 'flame_lash'));
  if (kind === 'combat') {
    startCombat('elite', ['cinder_knight', 'ink_wraith', 'ash_moth']);
    const c = G.combat;
    c.turn = 3;
    c.block = 11; c.str = 2; c.thorns = 2;
    c.enemies[0].hp = 38; c.enemies[0].burn = 4; c.enemies[0].vuln = 2;
    c.enemies[0].intent = ['atk', 12];
    c.enemies[1].hp = 29; c.enemies[1].poison = 5; c.enemies[1].weak = 1;
    c.enemies[1].intent = ['vuln', 1];
    c.enemies[2].hp = 17; c.enemies[2].intent = ['multi', 3, 2];
    G.hp = 61;
    // A hand that shows the plan: burn, strength, block, draw, finisher.
    c.hand = ['flame_lash', 'war_chant', 'molten_wall', 'study', 'cinder_slam']
      .map(id => ({ uid: uidCounter++, id, up: id === 'flame_lash' }));
    c.discard = G.deck.slice(0, 4);
    log('Flame Lash+ set the Cinder Knight burning.');
    log('Ink Wraith is poisoned — it plans to expose you.');
  } else if (kind === 'map') {
    // Walk a plausible path so visited / current / available all show.
    let node = G.map.filter(n => n.row === 0)[1];
    node.visited = true;
    for (let step = 0; step < 3; step++) {
      G.currentNode = node.id;
      const next = G.map.find(n => n.id === node.children[0]);
      if (!next) break;
      next.visited = true;
      node = next;
    }
    G.currentNode = node.id;
    G.floor = 4;
    G.screen = 'map';
  } else if (kind === 'reward') {
    G.screen = 'reward';
    G.reward = {
      gold: 58, kind: 'elite', taken: false,
      choices: ['furnace_heart', 'immolate_page', 'archivists_eye']
        .map(id => ({ uid: uidCounter++, id, up: false })),
      relic: RELIC_BY_ID['archivist_lens'], potion: POTION_BY_ID['energy_potion'],
    };
  }
}

function init() {
  fitStage();
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot) setupShot(shot);
  else if (params.get('seed') && params.get('hero')) newRun(params.get('hero'), params.get('seed'));
  render();
}
// Hooks for automated playtesting (same functions the buttons call).
window.__game = {
  get state() { return G; },
  newRun, enterNode, playCard, endTurn, usePotion, availableNodes,
  chooseEventChoice, takeRewardCard, finishReward, restHeal, openPicker, pickCard,
  counts: { cards: CARDS.length, enemies: ENEMIES.length, bosses: BOSSES.length,
            relics: RELICS.length, events: EVENTS.length, potions: POTIONS.length },
  render,
};
init();
