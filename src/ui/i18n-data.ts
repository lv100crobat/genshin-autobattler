// Textos en inglés de personajes y lazos (terminología oficial de Genshin Impact).
// Lo escrito en latín (Dominus Lapidis, Iudex…) se deja tal cual.
export interface CharText {
  name?: string;
  skillName?: string;
  skill?: string;
  burstName?: string;
  burst?: string;
  passive?: string;
}
export interface BondText {
  name: string;
  tiers?: string[];
  note?: string;
}

export const EN_CHARS: Record<string, CharText> = {
  amber: {
    skill:
      '(10 s): summons Baron Bunny, a decoy that draws enemy attention. It explodes after taking a certain amount of damage or after 8 s: 175% AoE Pyro DMG.',
    burst: '(15 s): a shower of flaming arrows deals 125% AoE Pyro DMG.',
  },
  yanfei: {
    skill: '(12 s): 95% Pyro DMG and a shield equal to 100% of her ATK.',
    burst: '(20 s): for 10 s her Charged Attacks consume no Stamina.',
    passive: 'Performs Charged Attacks (150% Pyro) while she has Stamina. Chosen Adeptus: +10/20/30/40% ATK.',
  },
  xiangling: {
    skill: '(15 s): Guoba deals 75% Pyro DMG every 2 s for 8 s.',
    burst: '(20 s): for 10 s a Pyronado surrounds the first On-Field character; every enemy that attacks them takes 125% Pyro DMG.',
  },
  chevreuse: {
    skillName: 'Short-Range Rapid Interdiction Fire',
    skill: '(16 s): 100% Pyro DMG. If the party is only Pyro and Electro, heals the party for 125% of her ATK every 4 s for 12 s.',
    burst: '(20 s): grenades deal 85% AoE Pyro DMG and grant +15% Overloaded DMG for 10 s.',
  },
  clorinde: {
    skill: '(15 s): for 10 s her Normal Attacks deal Electro DMG and she gains +10% ATK SPD; she loses 4% of her Max HP.',
    burst: '(20 s): 125% Electro DMG to all enemies.',
  },
  fischl: {
    skill: '(15 s): Oz attacks every 3 s for 100% Electro DMG for 10 s.',
    passive: 'Hexerei: Electro reactions extend Oz by 3 s (max 12 s).',
  },
  jean: {
    skill: '(8 s): 100% Anemo DMG to one enemy.',
    burst: "(25 s): a 10 s field. Every 3.5 s it heals allies for 10% of Jean's Max HP and deals 50% Anemo DMG to enemies.",
  },
  lynette: {
    skill: '(8 s): 75% Anemo DMG to one enemy; her attacks become Anemo for 10 s.',
    burst: '(20 s): a Bogglecat Box, an immune decoy for 8 s, deals 125% Anemo DMG to a random enemy every second.',
  },
  navia: {
    skill: '(10 s): a shotgun absorbs Crystallize Shards (max 6) and deals 80% + 5% per Shard as Geo DMG.',
    burst: '(20 s): cannons deal 50% Geo DMG to random enemies every 3 s for 10 s; each hit adds 1 Shard.',
  },
  ganyu: {
    skillName: 'Celestial Shower',
    skill: '(8 s): 120% Cryo DMG to all enemies.',
    passive: 'Chosen Adeptus: +20/30/40/60% Elemental Skill DMG and −2/4/6/8 s Elemental Skill CD.',
  },
  hutao: {
    skillName: 'Guide to Afterlife',
    skill: '(12 s): consumes 20% of her current HP; for 8 s her attacks are Pyro and deal +100% DMG, +20% for every 30% of HP she is missing.',
    burst: '(20 s): 125% AoE Pyro DMG and restores 40% of her Max HP.',
  },
  escoffier: {
    skill:
      "(at the start): a cooking gadget that lasts the whole fight deals 110% Cryo DMG to a random enemy every 2 s. If the party has 1/2/3/4 Cryo or Hydro characters, its hits lower enemies' Hydro and Cryo RES by 10/20/30/60%.",
  },
  emilie: {
    skill: '(15 s): a Lumidouce Case applies Dendro to all enemies and grants the party +120 Elemental Mastery for 15 s.',
    burst: '(20 s): 70% Dendro DMG to a random enemy every 5 s for 15 s (every 2.5 s if the party is only Pyro and Dendro) and +150% Burning DMG.',
    passive: 'Base Elemental Mastery: 150.',
  },
  klee: {
    skill: '(at the start): 20% Pyro DMG every 2 s to the enemy Klee attacks.',
    passive:
      'When she drops to 40% HP, Alice deals 300% Pyro DMG to the last enemy that attacked her (a quarter against elites and bosses). Once per fight. Hexerei: at the start of the fight she throws a Jumpy Dumpty, 175% Pyro DMG to all enemies.',
  },
  albedo: {
    skillName: 'Abiogenesis: Solar Isotoma',
    skill: '(at the start): a Geo shield for allies equal to 150% of his DEF.',
    burst: '(25 s): 125% Geo DMG to enemies, then 40% Geo DMG every second for 16 s.',
    passive: 'Before each fight he brews and drinks a random common potion. Hexerei: his Elemental Burst lasts 6 s longer.',
  },
  shenhe: {
    skill: '(15 s): 80% AoE Cryo DMG every 3 s for 9 s; On-Field allies deal +15% Cryo DMG while it lasts.',
  },
  yelan: {
    skillName: 'Depth-Clarion Dice',
    skill:
      '(at the start): throws the Depth-Clarion Dice, which last the whole fight: every Normal Attack by the first On-Field ally is followed by a 110% Hydro DMG attack from Yelan.',
    passive: 'Rolls 2 dice and wins after the fight: 8–10 = 1 Mora; 11 = 2 free refreshes; 12 = a 3★ Liyue character.',
  },
  neuvillette: {
    skillName: 'O Tears, I Shall Repay',
    skill: '(15 s): 100% Hydro DMG to one enemy and creates 6 Sourcewater Droplets.',
    burstName: 'O Tides, I Have Returned',
    burst: '(25 s): 125% AoE Hydro DMG and creates 9 Sourcewater Droplets.',
    passive:
      'His DMG scales with his Max HP. Every 3rd attack is a Charged Attack (150% Hydro) that consumes 5% of his HP; with 3 Droplets he recovers 30% of his HP.',
  },
  varka: {
    skill: '(at the start): infuses his sword with Anemo for the whole fight.',
    burst: "(30 s): 150% Anemo DMG to all enemies and 100% of his second sword's element.",
    passive:
      'If he is first On-Field, his second sword takes the element of the second On-Field character if it is Hydro, Cryo or Pyro; otherwise, that of the first Hydro, Cryo or Pyro Off-Field character. He alternates both elements in his attacks.',
  },
  xiao: {
    skillName: 'Lemniscatic Wind Cycling',
    skill: '(10 s, 2 charges): 125% Anemo DMG to one enemy.',
    burstName: 'Bane of All Evil',
    burst: '(20 s): 15 s of Anemo attacks with extra ATK SPD; consumes 5% of his Max HP per second.',
    passive: 'Chosen Adeptus: 10/20/30/40% evasion (dodges the hit completely) and his Elemental Burst no longer consumes HP.',
  },
  lyney: {
    skillName: 'Bewildering Lights',
    skill: '(8 s): 110% Pyro DMG to one enemy.',
    burstName: 'Wondrous Trick: Miracle Parade',
    burst: '(20 s): 125% Pyro DMG to all enemies.',
    passive:
      'His Charged Attacks (150% Pyro), Elemental Skill and Elemental Burst mark the enemy (only one, max 4 marks). Each mark gives +35% to his Pyro DMG.',
  },
  kirara: {
    skill: '(12 s): 80% Dendro DMG and a shield for herself equal to 25% of her Max HP.',
    burst: '(20 s): 100% AoE Dendro DMG and leaves 3 Cardamoms that explode for 40% Dendro DMG on random enemies.',
  },
  yoimiya: {
    skill: '(15 s): for 10 s her Normal Attacks deal Pyro DMG with +20% DMG.',
    burst: '(20 s): 125% AoE Pyro DMG; for 10 s, an Aurous Blaze deals 50% Pyro DMG every 2 s to the front enemy.',
  },
  sara: {
    skill: '(15 s): 100% Electro DMG to the front enemy and +20% DMG to the first On-Field ally for 6 s.',
    burst: '(20 s): 120% AoE Electro DMG and 4 Tengu Juurai strikes of 30% Electro DMG on random enemies.',
  },
  ayaka: {
    skill: '(10 s): 150% AoE Cryo DMG; afterwards her Normal Attacks deal Cryo DMG for 6 s.',
    burst: '(20 s): a frostflake storm deals 30% AoE Cryo DMG every second for 5 s.',
  },
  yae: {
    skill: '(at the start): three Sesshou Sakura deal 60% Electro DMG to a random enemy every 3 s for the whole fight.',
    burst: '(25 s): 200% Electro DMG to the front enemy and 3 Tenko Thunderbolts of 100% Electro DMG on random enemies.',
  },
  itto: {
    skill: '(10 s): throws Ushi, who deals 150% AoE Geo DMG.',
    burst: '(once per fight): for 11 s his attacks are Geo, with +40% ATK SPD and +50% DMG.',
  },
  cyno: {
    skill: '(8 s): 120% Electro DMG to the front enemy.',
    burst: '(20 s): for 10 s his attacks are Electro, with +25% ATK SPD and +100 Elemental Mastery.',
  },
  tighnari: {
    skill: '(12 s): 70% AoE Dendro DMG. Uses Charged Shots (150% Dendro) with his Stamina.',
    burst: '(15 s): 6 arrows of 25% Dendro DMG on random enemies.',
  },
  alhaitham: {
    skill: '(12 s): 100% Dendro DMG and creates 3 Chisel-Light Mirrors for 12 s: his attacks are Dendro and each one fires 20% extra Dendro DMG per Mirror.',
    burst: '(20 s): 100% AoE Dendro DMG plus 40% per Mirror; consumes the Mirrors.',
  },
  collei: {
    skill: '(8 s): a boomerang deals 60% AoE Dendro DMG on the way out and again on the way back.',
    burst: '(20 s): Cuilein-Anbar deals 30% AoE Dendro DMG every second for 6 s.',
  },
  nilou: {
    skill: '(15 s): three steps dealing 60% AoE Hydro DMG.',
    burst: '(20 s): 150% AoE Hydro DMG and, 2 s later, another 100%.',
    passive: "Golden Chalice's Bounty: if the party only has Hydro and Dendro characters, Bloom's Dendro Cores burst after 2 s for double DMG.",
  },
  nefer: {
    skill: '(12 s): 100% Dendro DMG; for 8 s her Normal Attacks are Dendro with +30% DMG.',
    burst: '(20 s): two hits of 120% AoE Dendro DMG.',
    passive:
      'Joins the Sumeru or Nod-Krai bond, whichever has more members on the field. Lunar-Bloom: with Nefer in the party, Bloom (Dendro + Hydro) becomes Lunar-Bloom even without Nod-Krai 2 active.',
  },
  nahida: {
    skill:
      '(10 s): 120% AoE Dendro DMG and marks enemies with the Seed of Skandha for 25 s: every 3 s they take 60% Dendro DMG (Tri-Karma Purification), and if a marked enemy suffers a Dendro reaction, all marked enemies suffer it.',
    burst: '(25 s): Shrine of Maya: +100 Elemental Mastery to the party for 10 s.',
    passive: 'Only obtained through the Rescue of Kusanali bond (arrives at Tier 2).',
  },
  bennett: {
    skill: '(8 s): 130% Pyro DMG to the front enemy.',
    burst: '(20 s): 120% AoE Pyro DMG; for 8 s heals On-Field allies for 3% of their Max HP per second.',
    passive: 'Nightsoul (25 s at the start): +20% ATK.',
  },
  kachina: {
    skill: '(12 s): Turbo Twirly deals 40% Geo DMG to the front enemy every second for 8 s.',
    burst: '(20 s): 150% AoE Geo DMG.',
    passive: 'Nightsoul (25 s at the start): all her DMG is Geo and +10% DEF.',
  },
  mavuika: {
    skill: '(12 s): 120% Pyro DMG to the front enemy.',
    burst: '(20 s): 200% AoE Pyro DMG and +30% DMG for 8 s.',
    passive:
      'Nightsoul (25 s at the start): Pyro Normal Attacks, +25% CRIT Rate and +50% CRIT DMG (higher with more Natlan members). Growing Archon: a single copy; every 3 fights she gains a star, up to 5★.',
  },
  mavuika5: {
    skill: '(12 s): 120% Pyro DMG to the front enemy.',
    burst: '(20 s): 200% AoE Pyro DMG and +30% DMG for 8 s.',
    passive:
      'Nightsoul (25 s at the start): Pyro Normal Attacks, +25% CRIT Rate and +50% CRIT DMG (higher with more Natlan members). Arrives when Mavuika grows; from then on her copies appear in the shop.',
  },
  xilonen: {
    skill: '(12 s): 100% Geo DMG to the front enemy.',
    burst: '(20 s): 100% AoE Geo DMG and heals On-Field allies for 10% of their Max HP.',
    passive:
      'Nightsoul (25 s at the start): if the party has at least 2 characters of the same element (except Dendro), that elemental DMG increases by 30%. Geo DMG always gets the bonus.',
  },
  citlali: {
    skill:
      '(45 s): 70% AoE Cryo DMG and a shield for On-Field allies equal to 150% of her Elemental Mastery; Itzpapa deals 40% Cryo DMG to a random enemy every second for 20 s.',
    burst: '(20 s): 150% AoE Cryo DMG and 2 Ice Storm Skulls of 80% Cryo DMG.',
    passive: 'Nightsoul (25 s at the start): a Cryo shield for On-Field allies equal to 150% of her Elemental Mastery. Base Elemental Mastery: 200.',
  },
  ineffa: {
    skill: '(15 s): 80% AoE Electro DMG; Birgitta deals 50% Electro DMG to the front enemy every 2 s for 10 s.',
    burst: '(20 s): 180% AoE Electro DMG.',
    passive: 'Nightsoul (25 s at the start): Electro-Charged deals 15% more DMG.',
  },
  aino: {
    skill: '(12 s): 100% AoE Hydro DMG.',
    burst: '(20 s): for 9 s, a water ball deals 40% Hydro DMG to a random enemy every 1.5 s.',
  },
  lauma: {
    skill: '(15 s): 80% AoE Dendro DMG; a sanctuary deals 40% AoE Dendro DMG every 2 s for 8 s.',
    burst: '(20 s): +100 Elemental Mastery to the party for 10 s.',
  },
  flins: {
    skill: '(10 s): for 10 s his attacks are Electro with +20% DMG.',
    burst: '(20 s): 200% Electro DMG to the front enemy and 100% to the rest.',
  },
  linnea: {
    skill: '(15 s): Lumi deals 50% Geo DMG to the front enemy every 2 s for 10 s.',
    burst: '(20 s): 120% AoE Geo DMG and heals On-Field allies for 10% of their Max HP.',
  },
  columbina: {
    skill: '(12 s): 150% AoE Hydro DMG.',
    burst: '(25 s): 300% AoE Hydro DMG; Lunar reactions deal 25% more DMG for 15 s.',
    passive:
      'Tri-Lunar Authority: at the start of each node, a random ally on the field (herself included) gains +25% ATK, HP and DEF for that node. After taking part in a fight, her Lunar Blessings can appear in the shop (10% per roll, in the rightmost slot); the ones offered depend on her Tier.',
  },
  kazuha: {
    skill: '(8 s): 130% AoE Anemo DMG.',
    burst: '(20 s): 250% AoE Anemo DMG and a field that deals 40% AoE Anemo DMG every second for 5 s.',
    passive: 'Voyager: +15% Elemental DMG Bonus of the absorbed element (Swirl) to the whole party.',
  },
  jahoda: {
    skill: '(12 s): 90% AoE Anemo DMG.',
    burst: '(20 s): heals On-Field allies for 15% of their Max HP and deals 100% AoE Anemo DMG.',
    passive: 'Voyager: +20 Elemental Mastery to the whole party.',
  },
  mona: {
    skill: '(12 s): a Phantom deals 30% AoE Hydro DMG every second for 4 s and explodes for 130%.',
    burst: '(20 s): a bubble applies Hydro to all enemies and after 5 s explodes for 250% Hydro DMG; afterwards they take +20% DMG for 5 s (Omen).',
    passive: 'Voyager: enemies take +10% DMG. Hexerei: 30% chance to dodge attacks and apply Hydro to the attacker.',
  },
  skirk: {
    skill: '(12 s): for 10 s her attacks are Cryo with +40% DMG.',
    burst: '(20 s): 5 slashes of 60% Cryo DMG to the front enemy.',
    passive: 'Voyager: +20% CRIT Rate to the whole party. Mentor: trains a student (see bond).',
  },
  trotamundos: {
    name: 'Wanderer',
    skill: '(12 s): for 10 s his attacks are Anemo, with +30% ATK SPD and +20% DMG.',
    burst: '(20 s): 5 hits of 40% AoE Anemo DMG.',
    passive: 'Voyager: +15% ATK SPD to the whole party.',
  },
  lohen: {
    skill: '(10 s): 120% Cryo DMG to the front enemy and lowers its DEF by 20% for 10 s.',
    burst: "(20 s): 180% AoE Cryo DMG and removes 10% of each enemy's Max HP (5% for elites and bosses).",
    passive: 'Voyager: executes enemies below 5% HP on the next attack (not elites or bosses).',
  },
  nicole: {
    skill: '(15 s): 80% AoE Pyro DMG and a shield for On-Field allies equal to 20% of her Max HP.',
    burst: '(20 s): 200% AoE Pyro DMG.',
    passive: "Voyager: +25% ATK to the whole party. Hexerei: allies with her shield gain ATK equal to 150% of Nicole's ATK.",
  },
  sandrone: {
    skill: '(7 s): deals no DMG; restores 100% of her Stamina.',
    burst: '(25 s): 300% AoE Cryo DMG; +150% DMG against enemies she triggers Superconduct on.',
    passive:
      'Cryo Charged Attacks that consume Stamina; after a party Superconduct they deal +150% DMG for 8 s. Voyager: +30% CRIT DMG to the whole party. Mechanics: Fagio completes a subject at the end of each fight (see bond).',
  },
  venti: {
    skill: '(8 s): 120% AoE Anemo DMG.',
    burst: "(20 s): the Stormeye deals 25% AoE Anemo DMG every second for 8 s and absorbs the enemies' element.",
    passive: 'Hexerei: his Normal Attacks are Anemo and deal extra DMG equal to 125% of his Elemental Mastery.',
  },
  zhongli: {
    skill: '(12 s): a Jade Shield for On-Field allies equal to 30% of his Max HP; a Stone Stele deals 50% AoE Geo DMG every 2 s for 10 s.',
    burst: '(25 s): 300% AoE Geo DMG and Petrifies enemies for 3 s (1.5 s for elites and bosses).',
    passive: 'Chosen Adeptus: Petrification has a 5/10/15/30% chance to execute (not elites or bosses) and +10/15/20/30% DEF.',
  },
  raiden: {
    skill:
      '(10 s): 120% AoE Electro DMG and the Eye of Stormy Judgment for 25 s: the first On-Field ally attacks with 30% extra Electro DMG (at most once per second).',
    burst: '(25 s): 400% Electro DMG to the front enemy; if she is On-Field, for 7 s her attacks are Electro with +50% DMG.',
  },
  viajero: {
    name: 'Traveler',
    skill:
      '(10 s) depends on the element. Anemo: 140% AoE. Geo: 160% and a shield of 15% of their HP. Electro: 3 bolts of 60%. Dendro: 130% AoE. Hydro: 180% (loses 3% HP). Pyro: a flame of 60% every 2 s for 8 s.',
    burst:
      '(20 s) depends on the element. Anemo: 50% AoE every second for 5 s. Geo: 3 waves of 90% AoE. Electro: 180% AoE and 12 s of 35% coordinated attacks. Dendro: 50% AoE every second for 10 s. Hydro: 160% AoE and 40% every 2 s for 6 s. Pyro: 260% AoE.',
    passive:
      'Choose a region: Mondstadt (Anemo), Liyue (Geo), Inazuma (Electro), Sumeru (Dendro), Fontaine (Hydro) or Natlan (Pyro). The Traveler joins that regional bond and changes element and kit.',
  },
  furina: {
    skill:
      '(18 s): Pneuma: 100% AoE Hydro DMG. Ousia: Gentilhomme Usher (50% Hydro every 3 s), Surintendante Chevalmarin (25% every 1.5 s) and Mademoiselle Crabaletta (80% every 5 s) attack for 15 s; Furina loses 1% of her HP per hit and the party gains +4% DMG per hit (max +40%).',
    burst: '(20 s): 150% AoE Hydro DMG.',
    passive:
      "Bond only: with Fontaine 3+ active, 5 consecutive wins bring her at Tier 2. Masquerade: Fontaine (Arkhe: Pneuma: +20% HP to the party and a Singer of Many Waters that heals 5% of Furina's HP every 7 s) or Archon (Arkhe: Ousia).",
  },
  arlecchino: {
    skill:
      '(15 s): 120% AoE Pyro DMG. At the start of the fight she marks the front enemy with a Blood-Debt Directive: it loses 1% of its Max HP every 4 s (0.25% for elites and bosses); when it dies, the mark passes to another enemy.',
    burst: '(20 s): 250% AoE Pyro DMG.',
    passive: "5★ with no bond. Arrives with Magic Twins after a fight (once). She can't be sold, takes an Off-Field slot and leaves if the bond breaks.",
  },
};

export const EN_BONDS: Record<string, BondText> = {
  mondstadt: {
    name: 'Mondstadt',
    tiers: ['+10% ATK SPD, −5% CD', '+20% ATK SPD, −10% CD', '+35% ATK SPD, −15% CD'],
  },
  liyue: {
    name: 'Liyue',
    tiers: ['+1 Mora per node, +5% DEF', '+1 Mora per node, +8% DEF', '+2 Mora per node, +12% DEF'],
  },
  fontaine: {
    name: 'Fontaine',
    tiers: ['+20% HP', '+30% HP', '+40% HP'],
    note: 'With 3 or more active, 5 consecutive wins bring Furina (Tier 2).',
  },
  favonius: {
    name: 'Knights of Favonius',
    tiers: ['+20% ATK; Sucrose brews 1 potion after each fight', '+50% ATK; 2 potions, which can be Duplicating or Forbidden'],
    note: 'Drag a potion onto a character so they drink it in the next fight (one per character per node).',
  },
  hexerei: {
    name: 'Hexerei',
    tiers: ['2 chosen: Hexerei ability and +10% ATK and Elemental Mastery', '+15%', '+20%'],
    note: 'You choose 2 Hexerei characters (they can be changed).',
  },
  adeptus: {
    name: 'Adepti',
    note: 'You choose an Adeptus on the field; only they receive their bonus.',
  },
  mellizos: {
    name: 'Magic Twins',
    tiers: ['Enemies take +20% DMG; after a fight Arlecchino arrives (once)'],
    note: "Arlecchino can't be sold, takes an Off-Field slot and leaves if the bond breaks.",
  },
  errante: {
    name: 'Voyager',
    tiers: ['Bonuses ×100%', 'Bonuses ×110%', 'Bonuses ×125%', 'Bonuses ×150%'],
  },
  gremio: {
    name: "Adventurers' Guild",
    tiers: [
      'Level 1 commissions · up to +10% ATK and +5% DEF',
      'Level 2 commissions · up to +20% ATK and +10% DEF',
      'Level 3 commissions · up to +40% ATK and +15% DEF',
      'Level 4 commissions · up to +60% ATK and +30% DEF',
    ],
    note: "One commission per tier; it only progresses and completes while that tier is active. The ATK and DEF bonus is only for Guild members: each completed commission grants an equal share of the active tier's maximum.",
  },
  inazuma: {
    name: 'Inazuma',
    tiers: ['Every 10 s a lightning bolt removes 1% Max HP from an enemy', 'Every 9 s, 1.5%', 'Every 7 s, 2.5%'],
    note: 'Against elites and bosses, a quarter.',
  },
  sumeru: {
    name: 'Sumeru',
    tiers: ['+15% ATK, 2 Grade points per fight', '+25% ATK, 4 points', '+45% ATK, 5 points'],
    note: 'Points ×2 if you win. Every 10 points you rise one grade with a reward.',
  },
  yokai: {
    name: 'Youkai',
    tiers: ['The chosen one gains +2% ATK and HP per fight', '+3% per fight', '+4% per fight', '+5% per fight'],
    note: 'Permanent, max +40%. The choice can be changed once per Plane and the bonus passes to the new chosen one.',
  },
  rescate: {
    name: 'Rescue of Kusanali',
    tiers: ['+10% ATK', '+15% ATK', '+20% ATK; 2 fights with all three together bring Nahida'],
  },
  arconte: {
    name: 'Archon',
    tiers: ['Enemies start with 8% less HP', '15% less', '22% less', '30% less'],
    note: 'Half against bosses.',
  },
  gang: {
    name: 'Arataki Gang',
    tiers: ['Kuki Shinobu heals Itto for 5% and deals Electro DMG equal to 1% of her HP every second for 20 s'],
  },
  natlan: {
    name: 'Natlan',
    tiers: ['+10% DMG for Natlan characters', '+15% DMG', '+20% DMG'],
    note: "Natlan characters start each fight in Nightsoul's Blessing (25 s).",
  },
  nodkrai: {
    name: 'Nod-Krai',
    tiers: ['Lunar reactions; +20% ATK for Nod-Krai characters', '+40% ATK; refreshing costs 1 Mora less'],
    note: 'Electro-Charged, Bloom and Crystallize with Hydro become Lunar.',
  },
  trilunar: {
    name: 'Tri-Lunar Authority',
    tiers: ['At the start of each node, +25% ATK, HP and DEF to a random ally'],
  },
  crecimiento: {
    name: 'Growing Archon',
    tiers: ['Mavuika gains a star every 3 fights; at 5★ she gains the Archon bond'],
  },
  viajero: {
    name: 'Traveler',
    tiers: ['Choose a region: joins that bond and changes element and kit'],
  },
  mascarada: {
    name: 'Masquerade',
    tiers: ['Furina chooses Fontaine (Arkhe: Pneuma) or Archon (Arkhe: Ousia)'],
    note: 'Pneuma: +20% HP to the party and healing. Ousia: the salon attacks and the party gains up to +40% DMG.',
  },
  profesora: {
    name: 'Mentor',
    tiers: ['Skirk trains a student: every 2 fights together, both gain the training bonus'],
    note: 'Toughness +5% DEF, Frailty +5% CRIT Rate, Dexterity +10% CRIT DMG, Strength +10% ATK. It can be changed after completing one.',
  },
  mecanica: {
    name: 'Mechanics',
    tiers: ['Fagio completes his subject at the end of each fight (×2 at Tier 2, ×3 at Tier 3)'],
    note: 'Tea Time 2 HP · Calculations 2 Mora · Procrastination 2 refreshes · Upgrade +5% CRIT Rate and CRIT DMG for Sandrone.',
  },
  red: {
    name: 'Northern Intelligence Network',
    tiers: ['Nefer joins Sumeru or Nod-Krai, whichever has more members'],
  },
  boreas: {
    name: 'Knight of Boreas',
    tiers: ['Below 50% HP, Varka summons Andrius until the end of the fight: slows enemies by 25% and deals 110% Cryo DMG every 3 s'],
  },
  iudex: {
    name: 'Iudex',
    tiers: ['Neuvillette gains +1% HP per defeated enemy (permanent, max 40%)'],
  },
};

// ---------- Parte 3: Líneas Ley, bendiciones, medallas, pociones y misiones ----------
export const EN_LEY: Record<string, { name: string; desc: string }> = {
  riqueza: {
    name: 'Ley Line Blossom of Wealth',
    desc: "If you don't spend Mora during the next 5 nodes, obtain 20 Mora.",
  },
  sabiduria: {
    name: 'Ley Line Blossom of Revelation',
    desc: 'Obtain 16 EXP.',
  },
  carisma: {
    name: 'Charisma',
    desc: 'The first party member On-Field gains 20% ATK.',
  },
  chuychu: {
    name: 'Chuychu',
    desc: 'Chuychu is placed Off-Field (takes no slot). At the end of each fight it restores 2 HP.',
  },
  largoplazo: {
    name: 'Long-Term Investment',
    desc: 'When you reach level 5, obtain 30 Mora.',
  },
  reinicio: {
    name: 'Ley Line Blossom of Renewal',
    desc: 'Obtain 8 free refreshes.',
  },
  morax: {
    name: 'Blessing of Morax',
    desc: 'At the start of the fight, On-Field characters gain a Geo shield equal to 10% of their Max HP.',
  },
  barbatos: {
    name: 'Blessing of Barbatos',
    desc: 'At the start of the fight, On-Field characters gain 15% ATK SPD.',
  },
  reclutamiento: {
    name: 'Recruitment',
    desc: 'Obtain 4 random 2★ characters.',
  },
  revitalizacion: {
    name: 'Revitalization',
    desc: 'Increases Max HP by 20 and restores 20 HP.',
  },
  inversioneco: {
    name: 'Economic Investment',
    desc: 'If your party only has 1★ and/or 2★ characters, increases ATK by 10%, DEF by 10% and Elemental Mastery by 25.',
  },
  modofacil: {
    name: 'Easy Mode',
    desc: 'When you reach Plane 2, one of the remaining Madness nodes is removed at random.',
  },
  sakoku: {
    name: 'Sakoku Decree',
    desc: 'If your party only has Inazuma characters, increases ATK by 10%. Obtain 4 Mora.',
  },
  doblehogar: {
    name: 'Two Homes',
    desc: 'Obtain Bennett. Bennett also belongs to Mondstadt!',
  },
  xavier: {
    name: 'Xavier',
    desc: 'Every 4 nodes, obtain a random Fontaine character of 2★ or less.',
  },
  vision: {
    name: 'Vision',
    desc: "In 5 nodes, you choose between 3 Rare Ley Lines (they don't raise difficulty).",
  },
  tablaalquimia: {
    name: 'Alchemy Table',
    desc: 'Obtain all the common Knights of Favonius potions (Speed, Attack, Defense and Life) and 8 Mora.',
  },
  aranyaka: {
    name: 'Aranyaka',
    desc: 'Now and at the start of each Plane, the shop fills with Sumeru characters, with the rarities of your level.',
  },
  estatua: {
    name: 'Statue of The Seven',
    desc: "The first character who revives in each fight doesn't cost time.",
  },
  apuestas: {
    name: 'Game of Chance',
    desc: 'Lose 30 HP and obtain two Hydro dice. Now and at the start of each node they are rolled: if both show the same number, this item is removed and you obtain Yelan.',
  },
  medalla_mondstadt: {
    name: 'Mondstadt Medal',
    desc: 'Obtain a Mondstadt Medal and Jean.',
  },
  medalla_liyue: {
    name: 'Liyue Medal',
    desc: 'Obtain a Liyue Medal and Xiangling.',
  },
  medalla_errante: {
    name: 'Voyager Medal',
    desc: 'Obtain a Voyager Medal and Clorinde.',
  },
  medalla_fontaine: {
    name: 'Fontaine Medal',
    desc: 'Obtain a Fontaine Medal and Navia.',
  },
  medalla_gremio: {
    name: 'Guild Medal',
    desc: "Obtain an Adventurers' Guild Medal and Fischl.",
  },
  medalla_favonius: {
    name: 'Favonius Medal',
    desc: 'Obtain a Favonius Medal and Amber.',
  },
  medalla_sumeru: {
    name: 'Sumeru Medal',
    desc: 'Obtain a Sumeru Medal and Cyno.',
  },
  medalla_inazuma: {
    name: 'Inazuma Medal',
    desc: 'Obtain an Inazuma Medal and Yoimiya.',
  },
  medalla_natlan: {
    name: 'Natlan Medal',
    desc: 'Obtain a Natlan Medal and Xilonen.',
  },
  medalla_nodkrai: {
    name: 'Nod-Krai Medal',
    desc: 'Obtain a Nod-Krai Medal and Aino.',
  },
  mercenarios: {
    name: 'Mercenaries',
    desc: 'While there are exactly 2 Voyagers in the party, their bonuses are multiplied by an additional 50%.',
  },
  refuerzos: {
    name: 'Powerful Reinforcements',
    desc: 'The next 4★ character you buy arrives at Tier 2. Obtain 5 free refreshes.',
  },
  talento: {
    name: 'Talent Expansion',
    desc: 'While you have 8 or more characters on the bench, +2 EXP at the start of each node.',
  },
  wayob: {
    name: 'Tribal Wayob',
    desc: "While the Natlan bond is active, Nightsoul's Blessing lasts twice as long.",
  },
  estudio: {
    name: 'Study Plan',
    desc: 'While the Sumeru bond is active, you gain 2 more Grade points per fight.',
  },
  vision2: {
    name: 'Vision+',
    desc: "In 5 nodes, you choose between 3 Legendary Ley Lines (they don't raise difficulty).",
  },
  cuaderno: {
    name: "Adventurer's Notebook",
    desc: 'Obtain 2 Guild Copy Commissions and 7 Mora.',
  },
  seirai: {
    name: 'Seirai Climatology',
    desc: "Inazuma's lightning strikes 1 s more often. Obtain 6 Mora.",
  },
  veterania: {
    name: 'Veterancy',
    desc: 'For every 4 Mora you have (max 32), you lose 4 Mora and obtain a random 4★ character. Obtain a Premium Copy Commission.',
  },
  desercion: {
    name: 'Desertion',
    desc: 'The first character on the field loses their bonds, but gains +100% ATK and DEF. It changes if you change the order.',
  },
  narciso: {
    name: 'Narzissenkreuz Ordo',
    desc: 'When the sell value of your field and bench reaches 50 Mora, obtain Sandrone.',
  },
  reclutamiento2: {
    name: 'Recruitment+',
    desc: 'Obtain one 3★, one 2★ and one 1★ character.',
  },
  ingresos: {
    name: 'Income',
    desc: 'Obtain 4 Mora. When entering a new node, obtain 2 Mora.',
  },
  erudicion: {
    name: 'Erudition',
    desc: 'Now and at the start of each Plane, obtain 8 EXP.',
  },
  cortocircuito: {
    name: 'Short Circuit',
    desc: 'Electro reactions deal 25% more DMG.',
  },
  llamas: {
    name: 'Blazing Flames',
    desc: 'Pyro reactions deal 25% more DMG.',
  },
  ruptura: {
    name: 'Rupture',
    desc: "CRIT hits have a 20% chance to reduce the target's DEF by 30% (6 s).",
  },
  waltz: {
    name: 'Mitternachts Waltz',
    desc: "Obtain Fischl. Fischl can go On-Field and Oz moves Off-Field (takes no slot): each of Fischl's Normal Attacks makes Oz attack in sync with Electro DMG. Fischl gains 20% ATK and 15% ATK SPD.",
  },
  reclutamiento3: {
    name: 'Recruitment++',
    desc: 'Obtain a random 4★ character and 3 free refreshes.',
  },
  pacto: {
    name: 'Blood Pact',
    desc: 'Buying EXP costs 8 HP instead of Mora. After the boss fight, restore 40 HP.',
  },
  banco: {
    name: 'Deal with the Northland Bank',
    desc: 'You no longer earn interest. At the start of each node, gain 4 extra EXP. Obtain 15 Mora.',
  },
  ganancias: {
    name: 'Infinite Profits',
    desc: 'Maximum interest rises by 9 Mora (from 3 to 12). Obtain 30 Mora.',
  },
  alquimia: {
    name: 'Alchemy++',
    desc: "The effects of Sucrose's basic potions are doubled. After 5 nodes, obtain Albedo.",
  },
  contratos: {
    name: 'Land of Contracts',
    desc: 'While the Liyue bond is active, its effects are doubled. Obtain Hu Tao.',
  },
  draconicas: {
    name: 'Draconic Essences',
    desc: "Fontaine's bonuses also grant the same percentage of ATK. Obtain Escoffier.",
  },
  espirituales: {
    name: 'Spiritual Arts',
    desc: 'Obtain Shenhe. Shenhe takes no slot in the party. Enemies take 25% more Cryo DMG while Shenhe is in the party.',
  },
  promocion: {
    name: 'Promotion',
    desc: 'Obtain a random 1★ character at Tier 3.',
  },
  ultimatum: {
    name: 'Elemental Ultimatum',
    desc: 'If your party has characters of a single element (minimum 2), increases ATK and DEF by 40%.',
  },
  forense: {
    name: 'Forensic Studies',
    desc: 'Obtain Emilie. While Emilie is in the party, her Elemental Mastery increases by 100, Burning deals 50% more DMG and has a 50% chance to spread to the other enemies.',
  },
  krumkake: {
    name: 'Cling-Clang Krumkake Workshop',
    desc: "Obtain Aino and a locked Ineffa at Tier 2 (she can't be sold or added to the party). In 10 nodes Aino repairs Ineffa and equips her with Cumulonimbus. Each victory removes 1 more node from the count.",
  },
  trueque: {
    name: 'Basic Barter',
    desc: 'You can have 4 characters on the field without leveling up, but for the rest of the run region and faction bonds are disabled (only unique bonds work).',
  },
  kitsune: {
    name: 'Kitsune Mask',
    desc: 'The Youkai bonus per fight rises by 2% more and its cap becomes 50%. Obtain Kujou Sara.',
  },
  estrellas: {
    name: 'Entity of the Stars',
    desc: "Obtain Skirk. The Mentor's student needs 1 fewer fight to complete the training.",
  },
  algoritmo: {
    name: 'Algorithm of Existence',
    desc: 'Obtain Sandrone. After 2 nodes, obtain Columbina, restore 40 HP and receive 20 Mora.',
  },
  samurai: {
    name: 'Samurai Art',
    desc: 'Obtain Kaedehara Kazuha and Kamisato Ayaka. While both are on the field, both gain +25% CRIT Rate and CRIT DMG.',
  },
  lockin: {
    name: '"Lock-In"',
    desc: 'Obtain a Premium Copy Commission and 5 free refreshes. After refreshing 7 times in a node, the shop offers 5★ characters (once per node).',
  },
  patriotidad: {
    name: 'Patriotism',
    desc: 'Every 2 refreshes, the shop offers a character from the bond of the first character on the field.',
  },
  oda: {
    name: 'Incandescent Ode of Resurrection',
    desc: 'Obtain Mavuika. When she reaches 5★, obtain a Premium Copy Commission and 10 Mora.',
  },
  cocina: {
    name: 'High-and-Low Pressure Cooking',
    desc: 'Obtain Xiangling and Escoffier. Neither of them takes a slot on the field.',
  },
  carassius: {
    name: 'Carassius Auratus',
    desc: 'Obtain Yoimiya. Her Normal Attacks are 50% faster. Her HP, ATK and DEF rise by 35% when you obtain this Ley Line and another 35% at the start of each Plane.',
  },
  tour: {
    name: 'Nod-Krai Tour',
    desc: 'Linnea offers you a tour of Nod-Krai! Obtain Linnea; at the next node, Aino; at the start of Plane 2, Flins and Lauma; at the start of Plane 3, Ineffa and Nefer; before the Plane 3 boss, Columbina.',
  },
  segunda: {
    name: 'Second Chance',
    desc: 'If your HP reaches 0, you recover 40 HP and gain 40 EXP (once).',
  },
  irminsul: {
    name: 'Irminsul',
    desc: 'The offered Ley Lines can be refreshed up to 3 times and are always one Common, one Rare and one Legendary. When you obtain it, you choose another Ley Line.',
  },
  tratado: { name: 'Treatise on Weapons', desc: 'Obtain 2 random basic items.' },
  camara: { name: 'Chamber of Secrets', desc: 'Obtain Jahoda. If Jahoda takes part in 12 fights, obtain Nefer.' },
  dori: { name: 'Contract with Dori', desc: 'Lose 30 HP. At the start of Plane 3, obtain every basic item.' },
  set: { name: 'Artifact Set', desc: 'Obtain a random basic item. If a character holds 3 advanced items, all their stats rise by 10%.' },
  carrera: { name: 'Arms Race', desc: 'Obtain a random basic item. Every 4 nodes, obtain another one.' },
};
export const EN_BLESSINGS: Record<string, { name: string; desc: string }> = {
  asamblea: {
    name: 'Assembly Against Rerir',
    desc: 'Obtain Jahoda, Aino, Lauma, Flins, Nefer and Ineffa.',
  },
  vergel: {
    name: 'Rest in the Orchard',
    desc: 'Restore 2 HP.',
  },
  devocion: {
    name: 'Devotion',
    desc: 'Obtain Lauma at Tier 2.',
  },
  kuuhenki: {
    name: "Kuuhenki's Gifts",
    desc: 'Obtain 1 Mora.',
  },
  animal: {
    name: 'Animal Communication',
    desc: 'In the next fight, the first ally whose HP drops to 20% is restored to 100% (once per fight).',
  },
  kuutar: {
    name: "Kuutar's Offerings",
    desc: 'If you win the next fight, the characters who took part permanently gain +5% ATK, DEF and HP.',
  },
  kuuvaki: {
    name: "Kuuvaki's Focus",
    desc: 'Refresh the shop with 3★ characters.',
  },
  carmesi: {
    name: 'Crimson Moon',
    desc: "The next time you lose a fight, you don't lose it.",
  },
  hexerei: {
    name: 'Hexerei Alliance',
    desc: 'Obtain Varka, Nicole and Albedo.',
  },
  fae: {
    name: 'Fae Recognition',
    desc: 'Obtain Flins at Tier 2.',
  },
  amistad: {
    name: 'Friendship',
    desc: 'Obtain the Traveler.',
  },
  lunaescarcha: {
    name: 'Frostmoon Principles',
    desc: 'At the end of each fight, restore 5 HP.',
  },
  nasha: {
    name: 'Visit to Nasha Town',
    desc: 'Obtain Aino, Jahoda and Linnea.',
  },
  herencia: {
    name: 'Legacy of the Crimson Moon',
    desc: 'Refresh the shop with 4★ characters at Tier 2.',
  },
  escarchada: {
    name: 'Authority of the Frost Moon',
    desc: 'Refresh the shop with 5★ characters.',
  },
  revelacion: {
    name: 'Revelation of the Name',
    desc: 'The Tri-Lunar Authority bonuses are granted to all party members.',
  },
  cancion: {
    name: 'Lunar Song',
    desc: 'All party members become Nod-Krai and gain +50% ATK and DEF and +200 Elemental Mastery.',
  },
  festival: {
    name: 'Lunar Festival',
    desc: 'Obtain all Nod-Krai characters at Tier 3 (except Columbina).',
  },
  ninkiggia: {
    name: 'Message from Nin Kiggia',
    desc: 'Obtain 80 Mora and restore 100 HP.',
  },
  resplandor: {
    name: 'Ascending Radiance',
    desc: 'The DMG of all Hydro, Dendro, Electro and Geo characters increases by 50%.',
  },
};
export const EN_LEY_RARITY: Record<string, string> = {
  comun: 'Common',
  raro: 'Rare',
  legendario: 'Legendary',
};
export const EN_MEDAL_NAME: Record<string, string> = {
  mondstadt: 'Mondstadt Medal',
  liyue: 'Liyue Medal',
  errante: 'Voyager Medal',
  fontaine: 'Fontaine Medal',
  gremio: 'Guild Medal',
  favonius: 'Favonius Medal',
  inazuma: 'Inazuma Medal',
  sumeru: 'Sumeru Medal',
  natlan: 'Natlan Medal',
  nodkrai: 'Nod-Krai Medal',
};
export const EN_MISSIONS: Record<string, string> = {
  g_racha: 'Win 3 fights in a row',
  g_norefresh: "Don't refresh the shop with Mora for 6 nodes",
  g_xp12: 'Spend 12 Mora on EXP',
  g_nivel4: 'Reach level 4',
  g_tier3: 'Raise a character to Tier 3',
  g_refresh20: 'Spend 20 Mora on refreshes',
  g_dostier3: 'Have 2 characters at Tier 3',
  g_nivel5: 'Reach level 5',
  g_nivel6: 'Reach level 6',
  g_nomora3: "Don't spend Mora for 3 nodes",
  g_viajero: 'The Traveler takes part in 3 fights',
};
export const EN_GUILD_REWARDS: Record<string, string> = {
  mora5: '5 Mora',
  gremioUnit: '1 Guild character (1★/2★)',
  commission: 'Copy Commission: choose a character of 3★ or less',
  commissionPremium: 'Premium Copy Commission: choose a character of 5★ or less (max one free 5★ per Plane)',
};
export const EN_POTIONS: Record<string, string> = {
  velocidad: 'Speed Potion (+20% ATK SPD)',
  ataque: 'Attack Potion (+20% ATK)',
  defensa: 'Defense Potion (+10% DEF)',
  vida: 'Life Potion (at 50% HP, recovers 30%)',
  duplicadora: 'Duplicating Potion (copy of a Knight of Favonius)',
  prohibida: 'Forbidden Potion (Great Wind Spirit)',
};
export const EN_TRAININGS: Record<string, string> = {
  dureza: 'Toughness (+5% DEF)',
  fragilidad: 'Frailty (+5% CRIT Rate)',
  destreza: 'Dexterity (+10% CRIT DMG)',
  fuerza: 'Strength (+10% ATK)',
};
export const EN_SUBJECTS: Record<string, string> = {
  te: 'Tea Time (2 HP)',
  calculos: 'Calculations (2 Mora)',
  procrastinacion: 'Procrastination (2 free refreshes)',
  mejoramiento: 'Upgrade (+5% CRIT Rate and CRIT DMG for Sandrone)',
};
export const EN_SUMERU_GRADES: string[] = [
  '2 Mora',
  '2 free refreshes',
  '4 Mora',
  '3 characters of 2★ or less',
  '6 Mora',
  '5 free refreshes',
  'Nilou',
  '10 Mora',
  '12 Mora and 6 free refreshes',
  'Graduation Diploma',
];

// ---------- Parte 4: enemigos, registro, avisos y textos del combate ----------
export const EN_ENEMIES: Record<string, { name: string; desc: string }> = {
  t_mago: {
    name: 'Abyss Mage',
    desc: 'Starts with a random Hydro, Pyro, Cryo or Electro shield (60% of its HP) and attacks with that element. The shield absorbs DMG and breaks with elemental reactions.',
  },
  t_hilichurl: {
    name: 'Hilichurl',
    desc: 'A common melee enemy.',
  },
  t_lector: {
    name: 'Abyss Lector',
    desc: 'Starts with Hydro, Electro or Pyro. At 20% HP it creates a shield of its element equal to 80% of its HP; when it breaks, it is weakened: stunned for 8 s and takes +20% DMG.',
  },
  t_mitachurl: {
    name: 'Mitachurl',
    desc: 'Its shield reduces DMG by 20% until it has taken DMG equal to its Max HP.',
  },
  t_bautista: {
    name: 'Iniquitous Baptist',
    desc: 'Represents 3 random elements. After 3 s it takes on the first, attacks with it and creates a shield that absorbs 15 hits; when it breaks, it is stunned for 5 s and moves on to the next. With all 3 shields broken it is stunned for 10 s and takes +30% DMG. If a shield lasts 15 s, it performs an AoE strike (250%) and restarts the cycle.',
  },
  t_cria: {
    name: 'Geovishap Hatchling',
    desc: 'Attacks quickly. Very weak against shields: deals half DMG to shielded characters.',
  },
  t_geovishap: {
    name: 'Geovishap',
    desc: 'At 70% HP it absorbs Cryo, Electro, Pyro or Hydro and attacks with that element for the rest of the fight.',
  },
  t_primigenio: {
    name: 'Primo Geovishap',
    desc: 'Starts with Cryo, Electro, Pyro or Hydro. Every 15 s it slams the ground (200% AoE); if any On-Field character has a shield, the slam is interrupted and it loses 5% of its Max HP.',
  },
  t_azdaha: {
    name: 'Azhdaha',
    desc: 'Always attacks in an area with Geo DMG. Below 50% HP it switches to Cryo, Electro, Pyro or Hydro.',
  },
  t_slime: {
    name: 'Slime',
    desc: 'Always in groups. Each one has a random element: Anemo, Geo, Pyro, Hydro, Electro, Cryo or Dendro.',
  },
  t_fantasmal: {
    name: 'Hydro Phantasm',
    desc: 'Always affected by Hydro and cannot be Frozen. Every 10 s its flow accelerates: +20% DMG for 5 s.',
  },
  t_oceanida: {
    name: 'Oceanid',
    desc: 'Always affected by Hydro and cannot be Frozen. For every 20% HP lost it summons water that attacks every 2 s for 50% of its DMG until the end of the fight.',
  },
  t_iridiscente: {
    name: 'Iridescent Slime',
    desc: 'Every 7.5 s it shifts to another element and becomes immune to it. If it shifts to the element of characters in your party, it resets their cooldowns and deals 110% DMG to them.',
  },
  t_cria_acechador: {
    name: 'Rifthound Whelp',
    desc: 'Deals Electro or Geo DMG. Marks the character it attacks: 1% of their Max HP per second for 4 s. Any healing removes the mark.',
  },
  t_acechador: {
    name: 'Rifthound',
    desc: 'Deals Electro or Geo DMG. Its mark removes 3% of Max HP per second for 4 s; any healing removes it. 20% chance to dodge attacks.',
  },
  t_rey: {
    name: 'Golden Wolflord',
    desc: 'Attacks everyone with Geo DMG and marks them (1% HP per second for 5 s). 20% chance to dodge. At 50% HP it dodges everything for 10 s, then is stunned for 15 s, taking +20% DMG.',
  },
  t_soldado: {
    name: 'Fatui Skirmisher',
    desc: 'Always in groups.',
  },
  t_martillero: {
    name: 'Fatui Electrohammer Vanguard',
    desc: 'Attacks with Electro. After 10 s it creates an Electro shield that reduces DMG taken by 30% and breaks with reactions; when it breaks, it is stunned for 10 s and takes +10% DMG.',
  },
  t_escopetero: {
    name: 'Fatui Pyroslinger Bracer',
    desc: 'Same as the Electrohammer Vanguard, with Pyro.',
  },
  t_boxeador: {
    name: 'Fatui Anemoboxer Vanguard',
    desc: 'Same as the Electrohammer Vanguard, with Anemo (its shield breaks with hits of other elements).',
  },
  t_conjurador: {
    name: 'Fatui Geochanter Bracer',
    desc: 'Same as the Electrohammer Vanguard, with Geo (its shield breaks with hits of other elements).',
  },
  t_raskolnikov: {
    name: 'Raskolnikov',
    desc: 'Attacks with Pyro. After 15 s it stops attacking and channels an Electro shield that absorbs 30 hits for 30 s; while channeling it fires Electro bolts at random characters. If you break the shield it is stunned for 10 s.',
  },
  t_destructor: {
    name: 'Ruin Destroyer',
    desc: 'Each hit from a character has a 5% chance to stun it for 5 s; while stunned it takes +20% DMG.',
  },
  t_defensor: {
    name: 'Ruin Defender',
    desc: 'Each hit from a character has a 5% chance to stun it for 5 s; while stunned it takes +20% DMG.',
  },
  t_explorador: {
    name: 'Ruin Scout',
    desc: 'Each hit from a character has a 5% chance to stun it for 5 s; while stunned it takes +20% DMG.',
  },
  t_guardian: {
    name: 'Ruin Guard',
    desc: 'Each hit from a character has a 5% chance to stun it for 5 s; while stunned it takes +20% DMG.',
  },
  t_maquinaria: {
    name: 'Perpetual Mechanical Array',
    desc: 'Phase 1 (6000 HP): its attacks hit all characters. Phase 2 (8000 HP): it becomes immune, stops attacking and summons a Ruin Destroyer, a Ruin Defender and a Ruin Scout with 1.5 times their normal stats; characters attack the summons first. When all three are defeated it loses its immunity, is stunned for 10 s taking +20% DMG and starts attacking again.',
  },
  t_espectro: {
    name: 'Elemental Specter',
    desc: 'Always in groups. At the start it takes a random element (Electro, Hydro, Dendro, Cryo, Pyro, Geo or Anemo). When defeated it explodes, dealing 120% DMG to all On-Field characters.',
  },
  t_sucesor: {
    name: 'Frostnight Scion',
    desc: 'At the start it takes a random element and is immune to it. Takes 20% less DMG from characters. Lunar reactions ignore its immunity and its reduction, and deal 20% more DMG to it.',
  },
  t_senor: {
    name: 'Frostnight Herra',
    desc: 'Attacks all characters. Every 20 s it creates an 8-charge shield that reduces its DMG taken by 10%; only Lunar reactions remove charges (it still takes DMG to its HP). When it breaks, it is stunned for 10 s and takes +30% DMG. If the shield is still up after 20 s, it strikes all characters for 170% DMG and creates another one.',
  },
};
export const EN_TRIBES: Record<string, { name: string; desc: string }> = {
  abismo: {
    name: 'Abyss Order',
    desc: 'Mages with elemental shields, Lectors and Mitachurls; boss: Iniquitous Baptist.',
  },
  dragones: {
    name: 'Geovishaps',
    desc: 'Geovishaps that absorb elements and Primo Geovishaps that slam the ground; boss: Azhdaha.',
  },
  elemental: {
    name: 'Elemental Lifeforms',
    desc: 'Groups of Slimes of every element and Hydro Phantasms; boss: Oceanid.',
  },
  bestias: {
    name: 'Rifthounds',
    desc: 'Rifthounds that mark and dodge; boss: Golden Wolflord.',
  },
  fatui: {
    name: 'Fatui Skirmishers',
    desc: 'Groups of skirmishers and elites with elemental shields; boss: Raskolnikov.',
  },
  ruinas: {
    name: 'Ruin Machines',
    desc: 'Ruin machines that can be stunned when hit; boss: Perpetual Mechanical Array, which becomes immune and summons its three machines.',
  },
  lunares: {
    name: 'Lunar Beasts',
    desc: 'Groups of Specters that explode on death and Frostnight Scions immune to their element; boss: Frostnight Herra. Lunar reactions are the key.',
  },
};
/** Textos del motor: registro de la partida y del combate, avisos y errores. */
export const EN_ENGINE: Record<string, string> = {
  'Ese personaje no es Hexerei o no está en el campo.': "That character isn't Hexerei or isn't on the field.",
  'Líneas Ley de Riqueza: usaste Mora, el efecto se pierde.': 'Ley Line Blossom of Wealth: you spent Mora, the effect is lost.',
  '¡Comienza la partida! Recibes 5 Mora y un personaje de 1★.': 'The run begins! You receive 5 Mora and a 1★ character.',
  'Columbina: la tienda ofrece las bendiciones de la Luna.': "Columbina: the shop offers the Moon's blessings.",
  'Columbina ofrece una bendición lunar: {0}.': 'Columbina offers a Lunar Blessing: {0}.',
  'Solo en la fase de tienda.': 'Only during the shop phase.',
  'Esa bendición no está en la tienda.': "That blessing isn't in the shop.",
  'Solo puedes comprar una bendición por fase de tienda.': 'You can only buy one blessing per shop phase.',
  'Necesitas {0} Mora.': 'You need {0} Mora.',
  'Bendición lunar: {0}.{1}': 'Lunar Blessing: {0}.{1}',
  'Solo puedes refrescar en la fase de tienda.': 'You can only refresh during the shop phase.',
  'La tienda está ocupada por las bendiciones de Tier 3: elige una primero.': 'The shop is taken by Tier 3 blessings: choose one first.',
  'Necesitas {0} Mora para refrescar.': 'You need {0} Mora to refresh.',
  '"Lock-In": ¡la tienda ofrece personajes de 5★!': '"Lock-In": the shop offers 5★ characters!',
  'Patriotidad: la tienda ofrece a {0}.': 'Patriotism: the shop offers {0}.',
  '{0} sube a Tier {1}': '{0} rises to Tier {1}',
  'Solo puedes comprar en la fase de tienda.': 'You can only buy during the shop phase.',
  'Ese espacio está vacío.': 'That slot is empty.',
  'La banca está llena.': 'The bench is full.',
  'Refuerzos Poderosos: {0} llega en Tier 2.': 'Powerful Reinforcements: {0} arrives at Tier 2.',
  'Solo puedes vender en la fase de tienda.': 'You can only sell during the shop phase.',
  'Esa unidad no existe.': "That unit doesn't exist.",
  'Arlecchino no se puede vender.': "Arlecchino can't be sold.",
  '{0} vuelve al inventario.': '{0} returns to the inventory.',
  'Solo puedes comprar experiencia en la fase de tienda.': 'You can only buy EXP during the shop phase.',
  'Ya estás en el nivel máximo.': "You're already at the maximum level.",
  'Pacto de Sangre: necesitas más de {0} de vida.': 'Blood Pact: you need more than {0} HP.',
  '¡Subes a nivel {0}! Ahora caben {1} personajes en el campo.': 'You reach level {0}! The field now holds {1} characters.',
  'Inversión a Largo Plazo: +30 Mora por llegar a nivel 5.': 'Long-Term Investment: +30 Mora for reaching level 5.',
  'Solo puedes mover personajes en la fase de tienda.': 'You can only move characters during the shop phase.',
  'Esa unidad no está en la banca.': "That unit isn't on the bench.",
  'El campo está lleno (nivel {0}: {1} personajes).': 'The field is full (level {0}: {1} characters).',
  'Esa unidad no está en el campo.': "That unit isn't on the field.",
  'Esa unidad no está en el campo ni en la banca.': "That unit isn't on the field or the bench.",
  'No estás en la fase de tienda.': "You're not in the shop phase.",
  'Necesitas al menos un personaje On-Field.': 'You need at least one On-Field character.',
  'La banca está excedida: vende o combina {0} {1} para poder combatir.': 'Your bench is over capacity: sell or merge {0} {1} to be able to fight.',
  personaje: 'character',
  personajes: 'characters',
  'Luna Carmesí: la derrota no cuenta': "Crimson Moon: the defeat doesn't count",
  'Ofrendas de Kuutar: los participantes ganan +5% de ataque, defensa y vida para siempre':
    "Kuutar's Offerings: participants permanently gain +5% ATK, DEF and HP",
  'Principios Lunaescarcha: +{0} de vida': 'Frostmoon Principles: +{0} HP',
  'Chuychu: +{0} de vida': 'Chuychu: +{0} HP',
  'Pacto de Sangre: +{0} de vida tras el jefe': 'Blood Pact: +{0} HP after the boss',
  'Obtienes {0} Martillos de Herrero': "You obtain {0} Blacksmith's Hammers",
  Interés: 'Interest',
  'Combate completado': 'Fight completed',
  Victoria: 'Victory',
  'Racha de {0} victorias': '{0}-win streak',
  'Racha de {0} derrotas': '{0}-loss streak',
  'Recompensa de Élite': 'Elite reward',
  'Recompensa de Élite: 5 refrescadas gratis': 'Elite reward: 5 free refreshes',
  'Recompensa de Élite: 8 de experiencia': 'Elite reward: 8 EXP',
  'Recompensa: {0} ({1}★)': 'Reward: {0} ({1}★)',
  'Dado de Yelan': "Yelan's dice",
  'Dado de Yelan: {0} refrescadas gratis': "Yelan's dice: {0} free refreshes",
  'Dado de Yelan: {0}': "Yelan's dice: {0}",
  'Iudex: Neuvillette llega a +{0}% de vida': 'Iudex: Neuvillette reaches +{0}% HP',
  'Nodo {0}: {1} ({2}%). {3}+{4} Mora.': 'Node {0}: {1} ({2}%). {3}+{4} Mora.',
  victoria: 'victory',
  derrota: 'defeat',
  '−{0} de vida. ': '−{0} HP. ',
  'Segunda Oportunidad: recuperas 40 de vida y ganas 40 de experiencia.': 'Second Chance: you recover 40 HP and gain 40 EXP.',
  'Líneas Ley de Riqueza: 5 nodos sin usar Mora, +20 Mora.': 'Ley Line Blossom of Wealth: 5 nodes without spending Mora, +20 Mora.',
  'Liyue: +{0} Mora al iniciar el nodo.': 'Liyue: +{0} Mora at the start of the node.',
  'Ingresos: +2 Mora.': 'Income: +2 Mora.',
  'Banco del Norte: +4 de experiencia.': 'Northland Bank: +4 EXP.',
  'Erudición: +8 de experiencia al iniciar el Plano.': 'Erudition: +8 EXP at the start of the Plane.',
  'Alquimia++: {0}': 'Alchemy++: {0}',
  'Autoridad Tri-Lunar: {0} gana +25% de ataque, vida y defensa en este nodo.': 'Tri-Lunar Authority: {0} gains +25% ATK, HP and DEF this node.',
  'Aranyaka: la tienda se llena de personajes de Sumeru.': 'Aranyaka: the shop fills with Sumeru characters.',
  'Visión: eliges entre 3 Líneas Ley {0}.': 'Vision: choose between 3 {0} Ley Lines.',
  Raras: 'Rare',
  Legendarias: 'Legendary',
  'No hay Líneas Ley para refrescar.': 'There are no Ley Lines to refresh.',
  'Necesitas Irminsul para refrescar las Líneas Ley.': 'You need Irminsul to refresh Ley Lines.',
  'Ya refrescaste esta oferta 3 veces.': "You've already refreshed this offer 3 times.",
  'Ese personaje no es Yokai o no está en el campo.': "That character isn't Youkai or isn't on the field.",
  'Ya cambiaste al elegido Yokai en este Plano.': "You've already changed the Youkai chosen one this Plane.",
  'Yokai: {0} es el elegido{1}.': 'Youkai: {0} is the chosen one{1}.',
  ' y recibe el bono acumulado (+{0}%)': ' and receives the accumulated bonus (+{0}%)',
  'Sumeru: +{0} puntos de Calificación': 'Sumeru: +{0} Grade points',
  'Sumeru: ¡grado {0}! {1}': 'Sumeru: grade {0}! {1}',
  'Yokai: {0} llega a +{1}% de ataque y vida': 'Youkai: {0} reaches +{1}% ATK and HP',
  '¡Mavuika llega a 5★! Gana el lazo Arconte y sus copias ya salen en la tienda.':
    'Mavuika reaches 5★! She gains the Archon bond and her copies now appear in the shop.',
  'Oda Incandescente de la Resurrección: Comisión de Copia Premium y 10 Mora.': 'Incandescent Ode of Resurrection: Premium Copy Commission and 10 Mora.',
  'Arconte en Crecimiento: Mavuika sube a {0}★': 'Growing Archon: Mavuika rises to {0}★',
  'Rescate a Kusanali: {0}': 'Rescue of Kusanali: {0}',
  'Rescate a Kusanali: {0}/{1} combates juntos': 'Rescue of Kusanali: {0}/{1} fights together',
  '¡Fontaine! {0}': 'Fontaine! {0}',
  'Fontaine: {0}/{1} victorias seguidas para Furina': 'Fontaine: {0}/{1} consecutive wins for Furina',
  'Mellizos Mágicos: el lazo se rompió y Arlecchino se va': 'Magic Twins: the bond broke and Arlecchino leaves',
  'Mellizos Mágicos: ¡llega Arlecchino!': 'Magic Twins: Arlecchino arrives!',
  'Profesora: entrenamiento completado, {0} para Skirk y {1}': 'Mentor: training completed, {0} for Skirk and {1}',
  'Profesora: entrenamiento {0}/{1}': 'Mentor: training {0}/{1}',
  'Sucrose crea: {0}': 'Sucrose brews: {0}',
  'Región inválida.': 'Invalid region.',
  'Asignatura inválida.': 'Invalid subject.',
  'Entrenamiento inválido.': 'Invalid training.',
  'Solo puedes cambiar el entrenamiento después de completar uno.': 'You can only change the training after completing one.',
  'No se puede usar.': "It can't be used.",
  '{0} ya tomó una poción en este nodo.': '{0} has already drunk a potion this node.',
  'La Poción Duplicadora solo sirve en Caballeros de Favonius.': 'The Duplicating Potion only works on Knights of Favonius.',
  'Ya obtuviste una copia de 5★ gratis en este Plano.': "You've already obtained a free 5★ copy this Plane.",
  'Poción Duplicadora: {0}': 'Duplicating Potion: {0}',
  '{0} tomará la {1} en el próximo combate.': '{0} will drink the {1} in the next fight.',
  '+{0} refrescadas gratis': '+{0} free refreshes',
  '+12 Mora y 6 refrescadas gratis': '+12 Mora and 6 free refreshes',
  'Recibes un Diploma de Egreso.': 'You receive a Graduation Diploma.',
  'No tienes Diplomas de Egreso.': 'You have no Graduation Diplomas.',
  'El Diploma solo sirve para personajes de Sumeru.': 'The Diploma only works on Sumeru characters.',
  'Ya está en Tier 3.': "It's already at Tier 3.",
  'Diploma de Egreso: {0} sube a Tier 3.': 'Graduation Diploma: {0} rises to Tier 3.',
  'obtienes a {0} en Tier {1}.': 'you obtain {0} at Tier {1}.',
  'obtienes a {0}.': 'you obtain {0}.',
  'Juego de Apuestas: ¡dobles ({0} y {1})! Los dados desaparecen y {2}': 'Game of Chance: doubles ({0} and {1})! The dice disappear and {2}',
  'Juego de Apuestas: los dados Hydro dan {0} y {1}.': 'Game of Chance: the Hydro dice show {0} and {1}.',
  'Taller de Krumkake: faltan {0} nodos para Ineffa.': 'Krumkake Workshop: {0} nodes left until Ineffa.',
  'Taller de Krumkake: ¡Ineffa está lista! {0}': 'Krumkake Workshop: Ineffa is ready! {0}',
  'Ampliación de Talento: +2 de experiencia.': 'Talent Expansion: +2 EXP.',
  'Carassius Auratus: Yoimiya gana +35% de vida, ataque y defensa (total +{0}%).': 'Carassius Auratus: Yoimiya gains +35% HP, ATK and DEF (total +{0}%).',
  'Tour de Nod Krai: {0}': 'Nod-Krai Tour: {0}',
  'Modo Fácil: el nodo {0} ya no es de Locura.': 'Easy Mode: node {0} no longer has Madness.',
  'Xavier: {0}': 'Xavier: {0}',
  'Algoritmo de Existencia: {0} Recuperas 40 de vida y recibes 20 Mora.': 'Algorithm of Existence: {0} You recover 40 HP and receive 20 Mora.',
  'No hay Líneas Ley para elegir.': 'There are no Ley Lines to choose.',
  'Opción inválida.': 'Invalid option.',
  'Recibes una {0}.': 'You receive a {0}.',
  'Recibes las 4 pociones comunes y 8 Mora.': 'You receive the 4 common potions and 8 Mora.',
  'Veteranía: {0} personajes de 4★ por {1} Mora y una Comisión de Copia Premium.': 'Veterancy: {0} 4★ characters for {1} Mora and a Premium Copy Commission.',
  'Línea Ley elegida: {0}.{1}{2}': 'Ley Line chosen: {0}.{1}{2}',
  ' Enemigos +{0}% (total +{1}%).': ' Enemies +{0}% (total +{1}%).',
  'Orden Cruz Narciso: {0}': 'Narzissenkreuz Ordo: {0}',
  'Solo puedes equipar en la fase de tienda.': 'You can only equip during the shop phase.',
  'No se puede equipar.': "It can't be equipped.",
  'Ya tiene equipamiento. Usa un Martillo de Herrero para quitarlo.': "It already has equipment. Use a Blacksmith's Hammer to remove it.",
  '{0} ya pertenece a ese lazo.': '{0} already belongs to that bond.',
  '{0} equipa la {1}.': '{0} equips the {1}.',
  'Solo puedes usar el martillo en la fase de tienda.': 'You can only use the hammer during the shop phase.',
  'No tienes Martillos de Herrero.': "You have no Blacksmith's Hammers.",
  'Esa unidad no tiene equipamiento.': 'That unit has no equipment.',
  'Martillo de Herrero: {0} devuelve su medalla al inventario.': "Blacksmith's Hammer: {0} returns their medal to the inventory.",
  'No puedes elegir esa misión ahora.': "You can't choose that commission now.",
  'Gremio: eliges la misión "{0}".': 'Guild: you choose the commission "{0}".',
  'Gremio: ¡misión completada! "{0}"': 'Guild: commission completed! "{0}"',
  'Gremio: +5 Mora': 'Guild: +5 Mora',
  'Gremio: {0}': 'Guild: {0}',
  'Gremio: obtienes una Comisión de Copia{0}. Úsala sobre un personaje para recibir una copia.':
    'Guild: you obtain a{0} Copy Commission. Use it on a character to receive a copy.',
  ' Premium': ' Premium',
  '{0} no se puede copiar.': "{0} can't be copied.",
  'La Comisión de Copia solo sirve hasta 3★; usa una Premium.': 'The Copy Commission only works up to 3★; use a Premium one.',
  'No se puede copiar.': "It can't be copied.",
  'Comisión de Copia{0}: {1}': '{0} Copy Commission: {1}',
  'No hay comisión para elegir.': "There's no commission to choose.",
  'Comisión de copia: {0}': 'Copy Commission: {0}',
  '{0} cambia a {1}': '{0} switches to {1}',
  '{0} derrota a {1}': '{0} defeats {1}',
  '{0} sobre {1}': '{0} on {1}',
  '{0} cae y la Estatua de los Siete lo revive con 70% de vida, sin perder tiempo':
    '{0} falls and the Statue of The Seven revives them with 70% HP, without losing time',
  '{0} cae y revive con 70% de vida (−{1} s de combate)': '{0} falls and revives with 70% HP (−{1} s of fight time)',
  'Varka invoca a Andrius hasta el final del combate': 'Varka summons Andrius until the end of the fight',
  'Comunicación Animal: {0} recupera toda su vida': 'Animal Communication: {0} recovers all their HP',
  '{0} bebe la poción de Vida': '{0} drinks the Life Potion',
  '{0}: escudo {1} roto': '{0}: {1} shield broken',
  '{0} entra en la fase 2 e invoca a sus máquinas': '{0} enters phase 2 and summons its machines',
  '{0} pierde la inmunidad': '{0} loses its immunity',
  'Amber invoca a Baron Bunny': 'Amber summons Baron Bunny',
  'Baron Bunny explota': 'Baron Bunny explodes',
  'Amber: lluvia de flechas': 'Amber: Fiery Rain',
  'Yanfei: ataques cargados sin stamina': 'Yanfei: Charged Attacks without Stamina',
  'Xiangling: el Pyronado rodea a {0}': 'Xiangling: the Pyronado surrounds {0}',
  'Jean crea un campo de viento': 'Jean creates a Dandelion Field',
  'Lynette lanza su sombrero sorpresa': 'Lynette throws her Bogglecat Box',
  'Klee (Hexerei): ¡Bomba Saltarina!': 'Klee (Hexerei): Jumpy Dumpty!',
  '¡Alice viene al rescate de Klee!': "Alice comes to Klee's rescue!",
  'Albedo toma una poción de {0}': 'Albedo drinks a {0} potion',
  'Yelan saca {0} en los dados': 'Yelan rolls {0}',
  'Varka imbuye su segunda espada con {0}': 'Varka infuses his second sword with {0}',
  'Xiao activa el Azote de Todos los Males': 'Xiao activates Bane of All Evil',
  'Itto lanza a Ushi': 'Itto throws Ushi',
  'Itto: ¡Contemplad a Itto el Malvado!': 'Itto: Behold, Itto the Evil!',
  'Nilou: Cáliz Dorado activo': "Nilou: Golden Chalice's Bounty active",
  'Nahida despliega el Santuario de Maya': 'Nahida unfolds the Shrine of Maya',
  'Lauma: +100 de Maestría Elemental al equipo': 'Lauma: +100 Elemental Mastery to the party',
  'Columbina: +25% de daño a las reacciones lunares durante 15 s': 'Columbina: +25% Lunar reaction DMG for 15 s',
  'Mona: Presagio, los enemigos reciben +20% de daño': 'Mona: Omen, enemies take +20% DMG',
  'Sandrone: stamina recuperada': 'Sandrone: Stamina restored',
  'Zhongli petrifica a los enemigos': 'Zhongli Petrifies the enemies',
  'Objeto: {0}': 'Item: {0}',
  'Recompensa de Élite: {0}': 'Elite reward: {0}',
  'Martillo de Herrero: {0} devuelve su equipamiento al inventario.': "Blacksmith's Hammer: {0} returns their equipment to the inventory.",
  '{0} combina sus objetos en {1}.': '{0} combines their items into {1}.',
  '{0} ya lleva {1} objetos. Usa un Martillo de Herrero para quitarlos.': "{0} already holds {1} items. Use a Blacksmith's Hammer to remove them.",
  '{0} equipa {1}.': '{0} equips {1}.',
  'Solo se pueden combinar dos objetos básicos.': 'Only two basic items can be combined.',
  'Combinas {0} y {1} en {2}.': 'You combine {0} and {1} into {2}.',
  'Carrera Armamentista: {0}': 'Arms Race: {0}',
  'Contrato con Dori: recibes todos los objetos básicos.': 'Contract with Dori: you receive every basic item.',
  'Recibes {0} y {1}.': 'You receive {0} and {1}.',
  'Recibes {0}.': 'You receive {0}.',
  'Cámara de los Secretos: {0}': 'Chamber of Secrets: {0}',
  'Cámara de los Secretos: Jahoda {0}/12 combates': 'Chamber of Secrets: Jahoda {0}/12 fights',
  'Kresnikita: el ataque del equipo sube 15%': "Kresnik Kristall: the party's ATK rises by 15%",
  '{0} está bloqueada: no se puede vender.': "{0} is locked: she can't be sold.",
  '{0} está bloqueada: no puede entrar al equipo.': "{0} is locked: she can't join the party.",
  'Taller de Krumkake: faltan {0} nodos para que Aino repare a Ineffa.': 'Krumkake Workshop: {0} nodes until Aino repairs Ineffa.',
  'Taller de Krumkake: ¡Aino repara a Ineffa y la equipa con Cumulonimbo!': 'Krumkake Workshop: Aino repairs Ineffa and equips her with Cumulonimbus!',
  'Ineffa llega en Tier 2, bloqueada hasta que Aino la repare.': 'Ineffa arrives at Tier 2, locked until Aino repairs her.',
};
/** Nombres que aparecen flotando en el combate y fichas de invocaciones. */
export const EN_COMBAT: Record<string, string> = {
  Vaporizar: 'Vaporize',
  Derretir: 'Melt',
  Sobrecarga: 'Overloaded',
  Electrocargado: 'Electro-Charged',
  Superconductor: 'Superconduct',
  Congelar: 'Frozen',
  Torbellino: 'Swirl',
  Cristalizar: 'Crystallize',
  Quemadura: 'Burning',
  Florecimiento: 'Bloom',
  Aceleración: 'Quicken',
  Hiperflorecimiento: 'Hyperbloom',
  'Florecimiento ardiente': 'Burgeon',
  Fragmentación: 'Shattered',
  Intensificación: 'Aggravate',
  Propagación: 'Spread',
  'Cargado-Lunar': 'Lunar-Charged',
  'Florecimiento-Lunar': 'Lunar-Bloom',
  'Cristalización-Lunar': 'Lunar-Crystallize',
  'Nube lunar': 'Lunar Cloud',
  'Núcleo lunar': 'Lunar Core',
  'Núcleo Dendro': 'Dendro Core',
  'Rayo de Inazuma': 'Inazuma Lightning',
  Evasión: 'Dodge',
  '+20% de daño': '+20% DMG',
  'Canaliza un escudo Electro': 'Channels an Electro shield',
  'Escudo lunar': 'Lunar shield',
  Evade: 'Dodge',
  'Evasión total': 'Total evasion',
  Explosión: 'Explosion',
  'Fase 2: inmune': 'Phase 2: immune',
  'Golpe Nocheescarcha': 'Frostnight Strike',
  'Golpe de tierra': 'Ground Slam',
  'Golpe elemental': 'Elemental Strike',
  'Golpe interrumpido': 'Slam interrupted',
  Inmune: 'Immune',
  'Invocación de agua': 'Water summon',
  '¡Aturdido!': 'Stunned!',
  '¡Escudo roto!': 'Shield broken!',
  Andrius: 'Andrius',
  'Artilugio de cocina': 'Cooking gadget',
  Birgitta: 'Birgitta',
  Cañones: 'Cannons',
  'Cuilein-Anbar': 'Cuilein-Anbar',
  'Dados Clarividentes': 'Depth-Clarion Dice',
  'Deuda de Sangre': 'Blood-Debt Directive',
  'Estela de piedra': 'Stone Stele',
  Fantasma: 'Phantom',
  'Fantastic Voyage': 'Fantastic Voyage',
  Guoba: 'Guoba',
  Itzpapa: 'Itzpapa',
  'Kuki Shinobu': 'Kuki Shinobu',
  'Llama de Natlan': 'Natlan Flame',
  Lumi: 'Lumi',
  'Mini-Oceanida': 'Singer of Many Waters',
  Nightsoul: 'Nightsoul',
  'Núcleos lunares ×3': 'Lunar Cores ×3',
  'Ojo de la Tormenta': 'Stormeye',
  Oz: 'Oz',
  Perfumador: 'Lumidouce Case',
  'Sesshou Sakura ×3': 'Sesshou Sakura ×3',
  'Turbo Twirly': 'Turbo Twirly',
  'Usher, Chevalmarin y Crabaletta': 'Usher, Chevalmarin and Crabaletta',
  'Gran Espíritu del Viento': 'Great Wind Spirit',
};

// ---------- Objetos (nuevo7) ----------
export const EN_ITEMS: Record<string, { name: string; ability?: string; desc?: string }> = {
  viento: {
    name: 'Winds of Freedom',
    desc: '+5% ATK SPD.',
  },
  geolito: {
    name: 'Geolith',
    desc: '+5% DEF.',
  },
  cerezo: {
    name: 'Sakura Petals',
    desc: '+5% Elemental Skill CD reduction.',
  },
  dendro: {
    name: 'Dendrogranum',
    desc: '+5% Elemental Mastery.',
  },
  lucine: {
    name: 'Drops of Lucine',
    desc: '+5% Max HP.',
  },
  sacrofuego: {
    name: 'Sacred Flame',
    desc: '+5% ATK.',
  },
  hielo: {
    name: 'Supreme Ice',
    desc: '+5% CRIT Rate and CRIT DMG.',
  },
  tempestad: {
    name: 'Tempest',
    ability: '5% chance to dodge attacks.',
  },
  aura_rocosa: {
    name: 'Rocky Aura',
    ability: 'Returns 3% of the DMG taken to the attacker.',
  },
  corrientes: {
    name: 'Electric Currents',
    ability: 'Normal Attacks have a 5% chance to reset the Elemental Skill (30 s cooldown).',
  },
  cultivo: {
    name: 'Wind-Grown Crops',
    ability: 'If Anemo or Dendro, using the Elemental Skill grants +100 Elemental Mastery for 5 s.',
  },
  remolino: {
    name: 'Whirlpool',
    ability: 'Triggering Swirl heals the party for 5% of their Max HP.',
  },
  aire_caliente: {
    name: 'Hot Air',
    ability: 'Every 10 s of combat grants +3% ATK SPD and ATK (stacks).',
  },
  tormenta_hielo: {
    name: 'Ice Storm',
    ability: 'CRIT hits slow the enemy by 10% for 3 s.',
  },
  pilar: {
    name: 'Stone Pillar',
    ability: 'If Geo, gains ATK equal to 70% of their DEF.',
  },
  pararrayos: {
    name: 'Lightning Rod',
    ability: "Draws every enemy's attacks. Each hit taken grants +1% DEF (max 20%).",
  },
  suelo_mineral: {
    name: 'Mineral Soil',
    ability: 'Their Dendro reactions deal 20% more DMG.',
  },
  aguamarina: {
    name: 'Aquamarine',
    ability: "Triggering Crystallize raises the party's Max HP by 15% (once per fight). Their Lunar-Crystallize deals 30% more DMG.",
  },
  geomagma: {
    name: 'Crystallized Geomagma',
    ability: 'Grants +15% DEF and ATK to the whole party.',
  },
  prisma: {
    name: 'Prism',
    ability: 'At 50% HP, gains a shield equal to 30% of Max HP (once per fight).',
  },
  conductor: {
    name: 'Sakura Conductor',
    ability: "Every 3 Elemental Skill uses, unleashes the Elemental Burst even if it's on cooldown.",
  },
  presteza: {
    name: 'Swiftness',
    ability: 'Their Aggravate and Spread (Quicken) deal 30% more DMG.',
  },
  cumulonimbo: {
    name: 'Cumulonimbus',
    ability: 'Their Electro-Charged has a 10% chance to stun the enemy for 2 s (half on elites and bosses). Their Lunar-Charged deals 30% more DMG.',
  },
  bombas_klee: {
    name: "Klee's Bombs",
    ability: 'If Electro or Pyro, their Overloaded lowers enemy DEF by 20% for 5 s.',
  },
  granizo: {
    name: 'Electric Hail',
    ability: 'CRIT hits grant +20% ATK for 5 s.',
  },
  akasha: {
    name: 'Akasha Terminal',
    ability: 'Triggering a Dendro reaction grants +200 Elemental Mastery for 5 s.',
  },
  erinias: {
    name: 'Roots of Erinyes',
    ability: 'If Dendro or Hydro, their Bloom has a 50% chance to create another core. Their Lunar-Bloom deals 30% more DMG.',
  },
  llamas_irminsul: {
    name: 'Flames of Irminsul',
    ability: 'Enemies affected by Pyro take 20% more DMG from them. Their Burning lasts 50% longer.',
  },
  mandragoras: {
    name: "Embla's Mandrakes",
    ability: 'Starts with 3 mandrakes. When hit, consumes one to deal DMG equal to 200% of their Elemental Mastery to the attacker (5 s cooldown).',
  },
  oceanida: {
    name: 'Oceanid Core',
    ability: "+15% Healing Bonus. The whole party's Max HP rises by 15%.",
  },
  botella_termal: {
    name: 'People of the Springs Thermal Flask',
    ability: 'If they trigger Vaporize, the extra DMG spreads to other enemies as Hydro DMG.',
  },
  shivada: {
    name: 'Shivada Jade',
    ability: 'If Cryo or Hydro, deals 20% more DMG to Frozen enemies.',
  },
  phlogiston: {
    name: 'Phlogiston',
    ability: 'Their ATK rises by an additional 40%.',
  },
  kresnikita: {
    name: 'Kresnik Kristall',
    ability: "If they trigger Melt, the whole party's ATK rises by 15% (once per fight).",
  },
  tsarina: {
    name: "The Tsaritsa's Promise",
    ability: 'Takes 15% less DMG. For every 20% HP missing, +5% CRIT Rate and CRIT DMG.',
  },
};
