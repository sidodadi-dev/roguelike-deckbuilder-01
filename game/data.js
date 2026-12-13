// Cinder Ledger — all game content: heroes, cards, enemies, bosses,
// relics, events, potions and act tables. Pure data, no logic.
'use strict';

const HEROES = [
  {
    id: 'warden', name: 'The Cinder Warden', title: 'Keeper of the Burning Stacks',
    hp: 78, gold: 99, color: '#ff7a3c', color2: '#ffd23c', shape: 'warden',
    blurb: 'Strength, burn and heavy, honest hits. Starts every fight already smouldering.',
    relic: 'burning_quill',
    deck: ['ember_strike','ember_strike','ember_strike','ember_strike','ember_strike',
           'guard_ash','guard_ash','guard_ash','guard_ash','cinder_slam','stoke'],
  },
  {
    id: 'oracle', name: 'The Tide Oracle', title: 'Reader of Drowned Margins',
    hp: 66, gold: 99, color: '#37c8d9', color2: '#9be7ff', shape: 'oracle',
    blurb: 'Poison, card draw and hands she refuses to discard. The tide always collects.',
    relic: 'tide_pearl',
    deck: ['tide_dart','tide_dart','tide_dart','tide_dart','tide_dart',
           'mist_veil','mist_veil','mist_veil','mist_veil','venom_ink','deep_current'],
  },
];

const ACTS = [
  { name: 'Act I — The Ashen Stacks', sky: ['#2b1408','#5a2410','#8a3b16'], glow: '#ff8a3c',
    silhouette: 'shelves', floor: '#3a1c0e' },
  { name: 'Act II — The Drowned Vaults', sky: ['#04141f','#0a2e3d','#14586b'], glow: '#37c8d9',
    silhouette: 'arches', floor: '#0a2531' },
  { name: 'Act III — The Gilded Furnace', sky: ['#160a24','#33134d','#5c1f63'], glow: '#e8b13c',
    silhouette: 'furnace', floor: '#241033' },
];

// Card row: C(id, name, type, rarity, cost, icon, hero, effects, upgradeEffects, flavour)
// effects keys the engine understands: dmg, hits, aoe, all, block, draw, energy,
// poison, burn, weak, vuln, frail, str, dex, heal, gold, thorns, regen, loseHp,
// exhaust, retain, strPerTurn, blockPerTurn, drawPerTurn, dmgPerTurn,
// poisonPerTurn, burnPerTurn, energyPerTurn. upCost lowers cost when upgraded.
function C(id, name, type, rarity, cost, icon, hero, fx, up, flavour, upCost) {
  return { id, name, type, rarity, cost, icon, hero, fx, up, flavour, upCost };
}

const CARDS = [
  // ---- Cinder Warden cards (16) ----
  C('ember_strike','Ember Strike','attack','common',1,'🔥','warden',{dmg:7},{dmg:10},'Signed in ash.'),
  C('guard_ash','Ashen Guard','skill','common',1,'🛡️','warden',{block:6},{block:9},'Ash remembers being a wall.'),
  C('cinder_slam','Cinder Slam','attack','common',2,'💥','warden',{dmg:14},{dmg:18},'The shelf comes down with you.'),
  C('twin_sparks','Twin Sparks','attack','common',1,'✨','warden',{dmg:4,hits:2},{dmg:5},'Two debts, collected at once.'),
  C('stoke','Stoke','skill','common',0,'🪵','warden',{energy:1,exhaust:1},{draw:1},'Feed the margin fire.'),
  C('iron_stance','Iron Stance','skill','common',1,'🧱','warden',{block:8,retain:1},{block:11},'Stand where the fire was.'),
  C('kindle_rage','Kindle Rage','power','uncommon',1,'😤','warden',{str:2},{str:3},'Anger, catalogued and shelved.'),
  C('flame_lash','Flame Lash','attack','uncommon',1,'🔥','warden',{dmg:6,burn:3},{dmg:8,burn:4},'It keeps burning after you leave.'),
  C('molten_wall','Molten Wall','skill','uncommon',2,'🌋','warden',{block:14,thorns:3},{block:18,thorns:4},'Touch it. Please.'),
  C('reckless_swing','Reckless Swing','attack','uncommon',0,'🪓','warden',{dmg:9,loseHp:2},{dmg:12},'No time to read the fine print.'),
  C('furnace_heart','Furnace Heart','power','rare',2,'❤️‍🔥','warden',{strPerTurn:1},{str:1},'Every turn, a little more fire.'),
  C('immolate_page','Immolate the Page','attack','rare',2,'📄','warden',{dmg:10,aoe:1,burn:2,exhaust:1},{dmg:13,burn:3},'Some entries must burn.'),
  C('anvil_drop','Anvil Drop','attack','uncommon',2,'⚒️','warden',{dmg:16,weak:1},{dmg:20,weak:2},'Gravity is a strict auditor.'),
  C('second_wind','Second Wind','skill','uncommon',1,'🌬️','warden',{heal:6,exhaust:1},{heal:9},'Breathe in. The ash settles.'),
  C('ember_shield','Ember Shield','skill','common',1,'🔶','warden',{block:5,burn:2},{block:7,burn:3},'A shield that bites back.'),
  C('war_chant','War Chant','skill','uncommon',1,'📣','warden',{str:1,draw:1},{str:2},'The stacks chant along.'),
  // ---- Tide Oracle cards (16) ----
  C('tide_dart','Tide Dart','attack','common',1,'💧','oracle',{dmg:6},{dmg:9},'The tide throws small, sharp things.'),
  C('mist_veil','Mist Veil','skill','common',1,'🌫️','oracle',{block:6},{block:9},'Hard to bill what you cannot see.'),
  C('venom_ink','Venom Ink','skill','common',1,'🖋️','oracle',{poison:4},{poison:6},'Write their name. Wait.'),
  C('riptide','Riptide','attack','common',1,'🌊','oracle',{dmg:5,draw:1},{dmg:7},'It pulls you somewhere useful.'),
  C('deep_current','Deep Current','skill','common',1,'🌀','oracle',{draw:2},{draw:3},'Read the water, not the words.'),
  C('moonlit_shroud','Moonlit Shroud','power','uncommon',1,'🌙','oracle',{blockPerTurn:3},{blockPerTurn:5},'The moon keeps your accounts.'),
  C('brine_needle','Brine Needle','attack','uncommon',0,'📌','oracle',{dmg:3,poison:2},{dmg:4,poison:3},'A small, salty signature.'),
  C('undertow','Undertow','skill','uncommon',1,'🪝','oracle',{weak:2,vuln:1},{weak:3,vuln:2},'Feet first, pride later.'),
  C('tidal_wave','Tidal Wave','attack','uncommon',2,'🌊','oracle',{dmg:9,aoe:1},{dmg:12},'The vaults flood on schedule.'),
  C('oracle_sight','Oracle Sight','skill','uncommon',0,'🔮','oracle',{draw:1,energy:1,exhaust:1},{draw:2},'She saw this page yesterday.'),
  C('abyssal_pact','Abyssal Pact','power','rare',2,'🐙','oracle',{poisonPerTurn:2},{poisonPerTurn:3},'Signed below the waterline.'),
  C('drown_debt','Drown the Debt','attack','rare',2,'⚓','oracle',{dmg:12,poison:6},{dmg:16,poison:8},'Some debts sink. Some pull you down.'),
  C('salt_circle','Salt Circle','skill','common',1,'🧂','oracle',{block:7,retain:1},{block:10},'Nothing crosses uninvited.'),
  C('echoing_current','Echoing Current','skill','rare',1,'🔁','oracle',{draw:3,exhaust:1},{draw:4},'Every wave arrives twice.'),
  C('venom_fan','Venom Fan','attack','uncommon',1,'🪭','oracle',{dmg:3,aoe:1,poison:2,all:1},{dmg:4,poison:3},'A polite way to poison a room.'),
  C('still_waters','Still Waters','skill','uncommon',1,'🪷','oracle',{heal:5,draw:1},{heal:8},'Calm is a kind of armour.'),
  // ---- Neutral attacks (14) ----
  C('quick_cut','Quick Cut','attack','common',0,'✂️',null,{dmg:4},{dmg:6},'Between the lines.'),
  C('heavy_ledger','Heavy Ledger','attack','common',2,'📕',null,{dmg:13},{dmg:17},'Nine hundred pages of consequences.'),
  C('triple_notch','Triple Notch','attack','uncommon',1,'🪵',null,{dmg:3,hits:3},{dmg:4},'One notch per unpaid year.'),
  C('piercing_quill','Piercing Quill','attack','common',1,'🪶',null,{dmg:7,vuln:1},{dmg:9,vuln:2},'The pen is sharper than expected.'),
  C('sweep_shelves','Sweep the Shelves','attack','common',1,'🧹',null,{dmg:5,aoe:1},{dmg:7},'Everything must go.'),
  C('executioners_mark',"Executioner's Mark",'attack','rare',2,'🎯',null,{dmg:18,vuln:2},{dmg:24},'A red line under a name.'),
  C('paper_storm','Paper Storm','attack','uncommon',2,'🌪️',null,{dmg:4,hits:2,aoe:1},{dmg:5},'Loose pages, sharp edges.'),
  C('siphon_entry','Siphon Entry','attack','uncommon',1,'🩸',null,{dmg:8,heal:3},{dmg:11,heal:4},'Their loss, your column.'),
  C('gilded_blade','Gilded Blade','attack','uncommon',1,'🗡️',null,{dmg:8,gold:8},{dmg:11,gold:12},'It pays for itself.'),
  C('desperate_lunge','Desperate Lunge','attack','common',0,'🏃',null,{dmg:6,loseHp:1},{dmg:9},'Worth it. Probably.'),
  C('cross_out','Cross Out','attack','uncommon',1,'❌',null,{dmg:10,exhaust:1},{dmg:14},'Struck from the record.'),
  C('avalanche_books','Avalanche of Books','attack','rare',3,'📚',null,{dmg:16,aoe:1},{dmg:21},'The top shelf always wins.'),
  C('needlework','Needlework','attack','common',1,'🧵',null,{dmg:2,hits:4},{dmg:3},'Stitch by stitch.'),
  C('countersign','Countersign','attack','uncommon',1,'✍️',null,{dmg:6,block:6},{dmg:8,block:8},'Attack and defence, one signature.'),
  // ---- Neutral skills (18) ----
  C('brace','Brace','skill','common',1,'🛡️',null,{block:7},{block:10},'Feet planted, ledger raised.'),
  C('sidestep','Sidestep','skill','common',0,'👣',null,{block:4},{block:6},'Not where the blow lands.'),
  C('study','Study','skill','uncommon',1,'🔎',null,{draw:2},{draw:3},'Read ahead. Cheat fate.'),
  C('adrenaline_ink','Adrenaline Ink','skill','uncommon',0,'💉',null,{energy:2,exhaust:1},{draw:1},'Writes faster than thought.'),
  C('weakening_margin','Weakening Margin','skill','common',1,'📉',null,{weak:2},{weak:3},'A footnote that saps the arm.'),
  C('expose','Expose','skill','common',1,'🔦',null,{vuln:2},{vuln:3},'Every armour has a seam.'),
  C('fortify','Fortify','skill','uncommon',2,'🏰',null,{block:16},{block:20},'A wall of bound volumes.'),
  C('bandage','Bandage','skill','common',1,'🩹',null,{heal:7,exhaust:1},{heal:10},'Torn from a blank page.'),
  C('bribe','Bribe','skill','uncommon',0,'💰',null,{gold:25,exhaust:1},{gold:40},'Everyone has a column.'),
  C('smoke_bomb','Smoke Bomb','skill','uncommon',1,'💨',null,{block:8,weak:1,all:1},{block:11,weak:2},'Now you see the ledger. Now you do not.'),
  C('sharpen','Sharpen','skill','common',1,'🔪',null,{str:1},{str:2},'Hone the argument.'),
  C('footwork','Footwork','skill','uncommon',1,'🩰',null,{dex:1},{dex:2},'Grace is just arithmetic.'),
  C('meditate','Meditate','skill','uncommon',1,'🧘',null,{draw:2,retain:1},{draw:3},'The page turns itself.'),
  C('recycle_page','Recycle the Page','skill','common',0,'♻️',null,{draw:1,exhaust:1},{draw:2},'Nothing is wasted here.'),
  C('thorn_binding','Thorn Binding','skill','common',1,'🌵',null,{thorns:3},{thorns:5},'Handle with care.'),
  C('renewal','Renewal','skill','rare',2,'🌱',null,{regen:4},{regen:6},'New growth in the margins.'),
  C('ledger_trance','Ledger Trance','skill','uncommon',0,'💤',null,{draw:3,exhaust:1},{draw:4},'You wake with three new ideas.'),
  C('armored_coat','Armored Coat','skill','uncommon',1,'🧥',null,{block:9,thorns:2},{block:12,thorns:3},'Lined with old verdicts.'),
  // ---- Neutral powers and finishers (14) ----
  C('burning_margin','Burning Margin','power','uncommon',1,'🔥',null,{dmgPerTurn:3},{dmgPerTurn:5},'The edges smoulder on their own.'),
  C('stone_skin','Stone Skin','power','uncommon',1,'🗿',null,{blockPerTurn:4},{blockPerTurn:6},'Petrified, but punctual.'),
  C('archivists_eye',"Archivist's Eye",'power','rare',2,'👁️',null,{drawPerTurn:1},{},'Nothing escapes the catalogue.',1),
  C('ember_aura','Ember Aura','power','uncommon',1,'☀️',null,{burnPerTurn:1},{burnPerTurn:2},'Stand too close, catch light.'),
  C('giants_grip',"Giant's Grip",'power','rare',2,'✊',null,{str:3},{str:4},'The ledger feels lighter now.'),
  C('flowing_script','Flowing Script','power','rare',2,'🖌️',null,{energyPerTurn:1},{},'Ink that never runs dry.',1),
  C('venom_scribe','Venom Scribe','power','uncommon',1,'🐍',null,{poisonPerTurn:1},{poisonPerTurn:2},'Every word, slightly toxic.'),
  C('last_stand','Last Stand','skill','rare',2,'🚩',null,{block:20,heal:5,exhaust:1},{block:26,heal:8},'Here. No further.'),
  C('grand_audit','Grand Audit','attack','rare',3,'⚖️',null,{dmg:24},{dmg:32},'Every column must balance.'),
  C('thousand_cuts','Thousand Cuts','attack','rare',2,'🗡️',null,{dmg:1,hits:8},{dmg:2},'Death by footnote.'),
  C('mirror_page','Mirror Page','skill','rare',1,'🪞',null,{draw:2,energy:1},{draw:3},'It reads you back.'),
  C('iron_will','Iron Will','skill','uncommon',1,'🧲',null,{block:6,str:1},{block:10},'Resolve, bound in iron.'),
  C('burning_question','Burning Question','attack','uncommon',1,'❓',null,{dmg:7,burn:2,draw:1},{dmg:9,burn:3},'It demands an answer.'),
  C('final_entry','The Final Entry','attack','rare',3,'📖',null,{dmg:20,exhaust:1},{dmg:28},'The last line of the book.'),
];
const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

// Enemy row: E(id, name, act, hp, shape, palette, moves)
// move: [kind, value, hits?] kinds: atk, multi, def, buff, weak, vuln, frail,
// charge (next move is huge), summon, poison, heal, enrage.
function E(id, name, act, hp, shape, pal, moves) {
  return { id, name, act, hp, shape, pal, moves };
}
const ENEMIES = [
  // Act I — Ashen Stacks (9)
  E('ash_moth','Ash Moth',1,26,'moth',['#c96f2e','#ffd23c'],[['atk',6],['weak',1],['multi',3,2]]),
  E('soot_imp','Soot Imp',1,30,'imp',['#5a3a22','#ff8a3c'],[['atk',7],['atk',5],['buff',1]]),
  E('page_rat','Page Rat',1,24,'beast',['#8a7a5c','#e8dcc0'],[['multi',2,3],['atk',6]]),
  E('cinder_knight','Cinder Knight',1,52,'knight',['#7a2a1a','#ffb03c'],[['atk',10],['def',10],['atk',12]]),
  E('shelf_spider','Shelf Spider',1,38,'spider',['#3a2a4a','#b48ae0'],[['atk',8],['frail',1],['multi',4,2]]),
  E('ink_wraith','Ink Wraith',1,42,'wraith',['#1c2a4a','#7ab8e0'],[['atk',9],['vuln',1],['atk',11]]),
  E('ember_golem','Ember Golem',1,64,'golem',['#6b3a1e','#ff6a2a'],[['charge',0],['atk',20],['def',12]]),
  E('marginalia','Marginalia',1,34,'eye',['#4a5a2a','#cfe08a'],[['weak',2],['atk',8],['buff',1]]),
  E('book_wyrm','Book Wyrm',1,48,'serpent',['#2a6b4a','#a8e0b0'],[['atk',9],['poison',2],['multi',4,2]]),
  // Act II — Drowned Vaults (9)
  E('brine_crab','Brine Crab',2,58,'crab',['#1e5a6b','#7ad9e0'],[['def',14],['atk',12],['atk',10]]),
  E('drowned_scribe','Drowned Scribe',2,50,'wraith',['#14404d','#9be7ff'],[['vuln',2],['atk',11],['weak',1]]),
  E('lantern_eel','Lantern Eel',2,46,'serpent',['#0f3d5c','#ffe08a'],[['multi',4,3],['atk',12]]),
  E('vault_sentinel','Vault Sentinel',2,78,'sentinel',['#2a4a5a','#c8e8f0'],[['atk',13],['def',16],['charge',0],['atk',24]]),
  E('mimic_ledger','Mimic Ledger',2,62,'mimic',['#6b1e2a','#ffd23c'],[['atk',13],['atk',9],['buff',2]]),
  E('tide_cultist','Tide Cultist',2,54,'cultist',['#123a4a','#37c8d9'],[['buff',2],['atk',12],['summon',0]]),
  E('glass_jelly','Glass Jelly',2,44,'jelly',['#3a7ab8','#d9f4ff'],[['poison',3],['atk',9],['def',10]]),
  E('coral_brute','Coral Brute',2,84,'brute',['#8a3a5c','#ffb0c8'],[['atk',15],['atk',11],['enrage',2]]),
  E('paper_shark','Paper Shark',2,56,'shark',['#5a7a8a','#ffffff'],[['multi',5,2],['atk',14]]),
  // Act III — Gilded Furnace (9)
  E('gilded_doll','Gilded Doll',3,66,'doll',['#8a6a1e','#ffe9a8'],[['atk',13],['weak',2],['multi',5,3]]),
  E('furnace_hound','Furnace Hound',3,70,'beast',['#7a1e0e','#ff9a3c'],[['multi',6,2],['atk',16]]),
  E('coin_wraith','Coin Wraith',3,62,'wraith',['#5c4a10','#ffd23c'],[['vuln',2],['atk',14],['frail',2]]),
  E('magma_sentinel','Magma Sentinel',3,102,'sentinel',['#4a1408','#ff7a3c'],[['def',20],['atk',17],['charge',0],['atk',30]]),
  E('audit_mage','Audit Mage',3,72,'mage',['#33134d','#c89aff'],[['buff',2],['atk',15],['weak',2],['multi',6,2]]),
  E('slag_hydra','Slag Hydra',3,96,'hydra',['#3d2a10','#ffb03c'],[['multi',5,3],['atk',16],['heal',10]]),
  E('gilt_spider','Gilt Spider',3,68,'spider',['#6b5210','#ffe08a'],[['poison',4],['atk',13],['multi',5,2]]),
  E('ledger_giant','Ledger Giant',3,118,'golem',['#4d3410','#e8b13c'],[['atk',19],['def',18],['atk',15]]),
  E('choir_of_ash','Choir of Ash',3,80,'cultist',['#5c1f3d','#ff9ac8'],[['summon',0],['atk',14],['buff',2]]),
];
const BOSSES = [
  E('boss_ash','The Ashen Librarian',1,150,'mage',['#7a2a1a','#ffd23c'],
    [['atk',12],['summon',0],['multi',5,2],['def',16],['charge',0],['atk',26]]),
  E('boss_tide','Mother of the Drowned Vault',2,210,'hydra',['#0a3d4d','#9be7ff'],
    [['poison',4],['multi',6,3],['vuln',2],['atk',18],['heal',14],['charge',0],['atk',32]]),
  E('boss_furnace','The Gilded Auditor',3,280,'sentinel',['#5c3d08','#ffe9a8'],
    [['atk',20],['buff',2],['multi',7,3],['def',24],['charge',0],['atk',40],['weak',2]]),
];
const ENEMY_BY_ID = Object.fromEntries([...ENEMIES, ...BOSSES].map(e => [e.id, e]));

// Encounter groups per act: normal fights and elites (enemy id lists).
const ENCOUNTERS = {
  1: [['ash_moth','ash_moth'],['soot_imp'],['page_rat','page_rat','ash_moth'],['shelf_spider'],
      ['ink_wraith'],['soot_imp','page_rat'],['marginalia','ash_moth'],['book_wyrm'],['cinder_knight']],
  2: [['brine_crab'],['drowned_scribe','glass_jelly'],['lantern_eel','lantern_eel'],['mimic_ledger'],
      ['tide_cultist'],['paper_shark'],['glass_jelly','glass_jelly'],['coral_brute'],['drowned_scribe','lantern_eel']],
  3: [['gilded_doll'],['furnace_hound','gilt_spider'],['coin_wraith'],['audit_mage'],
      ['slag_hydra'],['gilded_doll','coin_wraith'],['ledger_giant'],['choir_of_ash'],['furnace_hound']],
};
const ELITES = {
  1: [['ember_golem'],['cinder_knight','soot_imp'],['book_wyrm','ink_wraith']],
  2: [['vault_sentinel'],['coral_brute','glass_jelly'],['mimic_ledger','tide_cultist']],
  3: [['magma_sentinel'],['ledger_giant','audit_mage'],['slag_hydra','choir_of_ash']],
};

const RELICS = [
  { id:'burning_quill', name:'Burning Quill', icon:'🪶', desc:'At the start of combat, apply 2 Burn to ALL enemies.' },
  { id:'tide_pearl', name:'Tide Pearl', icon:'🦪', desc:'Draw 2 extra cards on your first turn of combat.' },
  { id:'iron_bookmark', name:'Iron Bookmark', icon:'🔖', desc:'Gain 1 extra Energy on your first turn of combat.' },
  { id:'blood_ink', name:'Blood Ink', icon:'🩸', desc:'Heal 3 HP after each combat.' },
  { id:'golden_seal', name:'Golden Seal', icon:'🏅', desc:'Gain 25% more gold from combat.' },
  { id:'thorn_rosary', name:'Thorn Rosary', icon:'📿', desc:'Start each combat with 2 Thorns.' },
  { id:'ember_heart', name:'Ember Heart', icon:'🧡', desc:'Gain 12 Max HP.' },
  { id:'swift_boots', name:'Swift Boots', icon:'🥾', desc:'Your first Attack each combat deals 4 extra damage.' },
  { id:'archivist_lens', name:"Archivist's Lens", icon:'🔍', desc:'Card rewards offer 4 choices instead of 3.' },
  { id:'potion_belt', name:'Potion Belt', icon:'🧰', desc:'Gain 1 extra potion slot.' },
  { id:'whetstone', name:'Whetstone', icon:'🪨', desc:'Start each combat with 1 Strength.' },
  { id:'shell_amulet', name:'Shell Amulet', icon:'🐚', desc:'Start each combat with 1 Dexterity.' },
  { id:'lucky_coin', name:'Lucky Coin', icon:'🪙', desc:'Shop prices are 20% lower.' },
  { id:'phoenix_page', name:'Phoenix Page', icon:'🐦‍🔥', desc:'The first time you would die, revive at 30% HP instead.' },
  { id:'venom_vial', name:'Venom Vial', icon:'🧪', desc:'Poison you apply is increased by 1.' },
  { id:'furnace_core', name:'Furnace Core', icon:'🌋', desc:'Burn ticks for 1 extra damage.' },
  { id:'quiet_bell', name:'Quiet Bell', icon:'🔔', desc:'Resting heals 50% more.' },
  { id:'card_sleeve', name:'Card Sleeve', icon:'🃏', desc:'Draw 6 cards each turn instead of 5.' },
  { id:'war_drum', name:'War Drum', icon:'🥁', desc:'Start Elite and Boss fights with 2 Strength.' },
  { id:'greedy_ledger', name:'Ledger of Greed', icon:'💸', desc:'Gain 12 gold after each combat.' },
];
const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));

const POTIONS = [
  { id:'heal_potion', name:'Mending Draught', icon:'🧴', desc:'Heal 15 HP.', fx:{heal:15} },
  { id:'block_potion', name:'Stonewater', icon:'🫙', desc:'Gain 12 Block.', fx:{block:12} },
  { id:'energy_potion', name:'Spark Tonic', icon:'⚡', desc:'Gain 2 Energy.', fx:{energy:2} },
  { id:'strength_potion', name:'Giant Ink', icon:'💪', desc:'Gain 2 Strength.', fx:{str:2} },
  { id:'poison_potion', name:'Venom Flask', icon:'☠️', desc:'Apply 8 Poison to an enemy.', fx:{poison:8} },
  { id:'fire_potion', name:'Ember Flask', icon:'🔥', desc:'Deal 14 damage to an enemy.', fx:{dmg:14} },
  { id:'draw_potion', name:'Clarity Phial', icon:'👁️', desc:'Draw 3 cards.', fx:{draw:3} },
  { id:'weak_potion', name:'Sapping Mist', icon:'🌫️', desc:'Apply 3 Weak and 2 Vulnerable to ALL enemies.', fx:{weak:3,vuln:2,all:1} },
];
const POTION_BY_ID = Object.fromEntries(POTIONS.map(p => [p.id, p]));

// Choice events: outcome keys the engine applies — heal, loseHp, gold,
// spendGold, maxHp, card ('any'|'rare'|'uncommon'), relic, potion,
// upgrade, remove, fight ('elite'|'normal'), chance {p, win, lose}.
const EVENTS = [
  { id:'burning_shrine', name:'The Burning Shrine', icon:'⛩️',
    text:'A shrine of stacked, smouldering books. An offering bowl glows. Something in the smoke is listening.',
    choices:[
      { label:'Offer 40 gold', desc:'The smoke approves.', out:{spendGold:40, relic:1} },
      { label:'Offer blood', desc:'Lose 8 HP. Gain a rare card.', out:{loseHp:8, card:'rare'} },
      { label:'Warm your hands', desc:'Heal 12 HP.', out:{heal:12} },
    ] },
  { id:'drowned_door', name:'The Drowned Door', icon:'🚪',
    text:'A door stands in ankle-deep black water, knocking from the other side. Politely. In rhythm.',
    choices:[
      { label:'Open it', desc:'Whatever is inside, fight it for a relic.', out:{fight:'elite'} },
      { label:'Knock back and leave', desc:'Gain 30 gold found floating by.', out:{gold:30} },
    ] },
  { id:'wandering_scribe', name:'The Wandering Scribe', icon:'🧙',
    text:'An old scribe offers to copy one of your pages in finer ink, or strike a page from your ledger entirely.',
    choices:[
      { label:'Upgrade a card', desc:'Choose a card to improve.', out:{upgrade:1} },
      { label:'Remove a card', desc:'Choose a card to strike out.', out:{remove:1} },
      { label:'Buy her a meal (25g)', desc:'She teaches you something. Gain an uncommon card.', out:{spendGold:25, card:'uncommon'} },
    ] },
  { id:'golden_fountain', name:'The Golden Fountain', icon:'⛲',
    text:'Liquid gold burbles from a cracked fountain. It smells of honey and old coins. Drinkers report vivid dreams.',
    choices:[
      { label:'Drink deeply', desc:'50% heal 25 HP, 50% lose 10 HP.', out:{chance:{p:0.5, win:{heal:25}, lose:{loseHp:10}}} },
      { label:'Fill a flask', desc:'Gain a random potion.', out:{potion:1} },
      { label:'Scoop coins', desc:'Gain 45 gold.', out:{gold:45} },
    ] },
  { id:'caged_imp', name:'The Caged Imp', icon:'👺',
    text:'A soot imp rattles its cage of bent bookmarks. "Free me and I will teach you the good words. The sharp ones."',
    choices:[
      { label:'Free the imp', desc:'Gain a rare card. It bites you first (lose 5 HP).', out:{loseHp:5, card:'rare'} },
      { label:'Sell the cage', desc:'Gain 60 gold. The imp sulks.', out:{gold:60} },
      { label:'Walk away', desc:'Nothing happens. Probably.', out:{} },
    ] },
  { id:'mirror_archive', name:'The Mirror Archive', icon:'🪞',
    text:'Every shelf here reflects a slightly different you — one richer, one stronger, one already ash.',
    choices:[
      { label:'Trade memories', desc:'Lose 6 Max HP. Gain a relic.', out:{maxHp:-6, relic:1} },
      { label:'Study your reflection', desc:'Upgrade a card.', out:{upgrade:1} },
      { label:'Shatter a mirror', desc:'Gain 35 gold in silver shards.', out:{gold:35} },
    ] },
  { id:'quiet_garden', name:'The Quiet Garden', icon:'🌿',
    text:'Impossible green grows between the stacks. A bench. A teapot. For once, nobody wants anything from you.',
    choices:[
      { label:'Rest a while', desc:'Heal 18 HP.', out:{heal:18} },
      { label:'Tend the garden', desc:'Gain 6 Max HP.', out:{maxHp:6} },
      { label:'Pick strange fruit', desc:'Gain a random potion and heal 6 HP.', out:{potion:1, heal:6} },
    ] },
  { id:'gambling_ghost', name:'The Gambling Ghost', icon:'👻',
    text:'A translucent clerk shuffles three face-down pages. "Double or nothing, keeper. The house is already dead."',
    choices:[
      { label:'Bet 50 gold', desc:'50% gain 110 gold, 50% lose your bet.', out:{chance:{p:0.5, win:{gold:60}, lose:{spendGold:50}}} },
      { label:'Bet blood', desc:'50% gain a relic, 50% lose 12 HP.', out:{chance:{p:0.5, win:{relic:1}, lose:{loseHp:12}}} },
      { label:'Decline politely', desc:'The ghost respects that.', out:{} },
    ] },
  { id:'sunken_vault', name:'The Sunken Vault', icon:'🔐',
    text:'A vault door hangs open underwater, gold glinting inside — guarded by something with too many eyes.',
    choices:[
      { label:'Dive in', desc:'Fight an elite for its hoard.', out:{fight:'elite'} },
      { label:'Fish from the edge', desc:'Gain 40 gold, lose 4 HP to cold water.', out:{gold:40, loseHp:4} },
    ] },
  { id:'poets_corner', name:"The Poet's Corner", icon:'🎭',
    text:'A masked poet will compose a verse about you. Verses here have a way of becoming true.',
    choices:[
      { label:'A verse of mending (30g)', desc:'Heal 20 HP.', out:{spendGold:30, heal:20} },
      { label:'A verse of fury', desc:'Gain an uncommon card.', out:{card:'uncommon'} },
      { label:'A verse of wealth', desc:'Lose 6 HP. Gain 70 gold.', out:{loseHp:6, gold:70} },
    ] },
  { id:'broken_elevator', name:'The Broken Elevator', icon:'🛗',
    text:'The brass elevator to the upper stacks is stuck between floors. The shaft is dark. The cables hum.',
    choices:[
      { label:'Climb the cables', desc:'Lose 7 HP. Gain a relic from a stuck parcel.', out:{loseHp:7, relic:1} },
      { label:'Wait and meditate', desc:'Upgrade a card.', out:{upgrade:1} },
      { label:'Take the stairs', desc:'Heal 8 HP on the way.', out:{heal:8} },
    ] },
  { id:'feast_of_moths', name:'The Feast of Moths', icon:'🦋',
    text:'Thousands of ash moths orbit a banquet table set for no one. The food is warm. The chairs are empty.',
    choices:[
      { label:'Join the feast', desc:'Heal 14 HP, gain 20 gold in crumbs of coin.', out:{heal:14, gold:20} },
      { label:'Catch a moth', desc:'Gain a random potion.', out:{potion:1} },
      { label:'Burn the tablecloth', desc:'Gain a rare card in the ashes.', out:{card:'rare'} },
    ] },
  { id:'old_auditor', name:'The Old Auditor', icon:'🧓',
    text:'A retired auditor squints at your ledger. "Sloppy. I can tidy one page, or teach you where the bodies are buried."',
    choices:[
      { label:'Tidy my ledger', desc:'Remove a card.', out:{remove:1} },
      { label:'Show me the bodies', desc:'Gain 55 gold.', out:{gold:55} },
      { label:'Audit the auditor', desc:'He laughs and upgrades a card.', out:{upgrade:1} },
    ] },
  { id:'starlit_well', name:'The Starlit Well', icon:'🌌',
    text:'A well indoors, reflecting stars that are not above you. Drop a coin, make a wish, mind the echo.',
    choices:[
      { label:'Wish for strength', desc:'Gain 8 Max HP and heal 8 HP.', out:{maxHp:8, heal:8} },
      { label:'Wish for fortune (20g)', desc:'Gain a relic.', out:{spendGold:20, relic:1} },
      { label:'Wish for knowledge', desc:'Gain an uncommon card.', out:{card:'uncommon'} },
    ] },
];
