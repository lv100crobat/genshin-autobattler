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
    desc: 'Obtain Aino. In 8 nodes she builds Ineffa, who arrives on the bench. Each victory removes 1 more node from the count.',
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
