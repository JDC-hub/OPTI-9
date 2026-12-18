import {
  ACT1_QUESTS,
  ACT2_ASCENSIONS,
  ACT2_QUESTS,
  FAMILIARS,
  QUESTS,
  SKILLS,
  STAGES,
  WOOD_DUNGEON_STAGES,
  STONE_DUNGEON_STAGES,
  createGearItem,
  createInitialState,
  getTodayDayKey,
} from '../data/gameData';
import { ALL_RELICS } from '../data/relicData';
import { CONTINENTS } from '../data/worldMapData';
import { CATHEDRAL_TOTAL_FLOORS } from '../data/cathedralData';
import { MINES_TOTAL_SUBFLOORS } from '../data/minesData';
import { MERCENARIES } from '../data/mercenaryData';
import { ALL_ORDER_NODES } from '../data/orderData';
import { Act2AscensionId, EquipSlot, GameState, HeroClassId, Rarity } from '../types/game';

const POST_ACT1_CODE_MAP: Record<string, HeroClassId> = {
  'POST-ACT1': 'swordsman',
  'POST-ACT1-SWORDSMAN': 'swordsman',
  'POST-ACT1-MAGE': 'mage',
};

const POST_ACT2_CODE_MAP: Record<string, Act2AscensionId> = {
  'POST-ACT2': 'knight',
  'POST-ACT2-KNIGHT': 'knight',
  'POST-ACT2-SORCERER': 'sorcerer',
  'POST-ACT2-ASSASSIN': 'assassin',
  'POST-ACT2-CLERIC': 'cleric',
};

export interface PresetAccountCodeInfo {
  code: string;
  label: string;
  phase: 'Post-Act I' | 'Post-Act II';
}

export const PRESET_ACCOUNT_CODES: PresetAccountCodeInfo[] = [
  { code: 'POST-ACT1-SWORDSMAN', label: 'Act I Swordsman (Lv.30)', phase: 'Post-Act I' },
  { code: 'POST-ACT1-MAGE', label: 'Act I Mage (Lv.30)', phase: 'Post-Act I' },
  { code: 'POST-ACT2-KNIGHT', label: 'Act II Knight (Lv.75)', phase: 'Post-Act II' },
  { code: 'POST-ACT2-SORCERER', label: 'Act II Sorcerer (Lv.75)', phase: 'Post-Act II' },
  { code: 'POST-ACT2-ASSASSIN', label: 'Act II Assassin (Lv.75)', phase: 'Post-Act II' },
  { code: 'POST-ACT2-CLERIC', label: 'Act II Cleric (Lv.75)', phase: 'Post-Act II' },
];

export const POST_ACT2_GAME_CODES = [
  ...Object.keys(POST_ACT1_CODE_MAP),
  ...Object.keys(POST_ACT2_CODE_MAP),
];

function buildPostAct1Preset(heroClass: HeroClassId): GameState {
  const gender = heroClass === 'mage' ? 'girl' : 'boy';
  const base = createInitialState(heroClass, gender);

  const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
  const equipped = {
    weapon: createGearItem('weapon', 'legendary', 30, heroClass, 1, 30),
    offhand: createGearItem('offhand', 'legendary', 30, heroClass, 1, 30),
    helm: createGearItem('helm', 'legendary', 30, heroClass, 1, 30),
    armor: createGearItem('armor', 'legendary', 30, heroClass, 1, 30),
    boots: createGearItem('boots', 'legendary', 30, heroClass, 1, 30),
  };
  const inventory = slots.map((slot) =>
    createGearItem(slot, 'epic', 30, heroClass, 1, 28)
  );

  const act1Skills = SKILLS.filter(
    (s) =>
      s.origin === 'Light' &&
      s.classType === heroClass &&
      !s.ascensionId &&
      !s.requiresAct2
  );
  const unlockedSkills = Array.from(
    new Set([...base.unlockedSkills, ...act1Skills.map((s) => s.id)])
  );
  const skillLevels: Record<string, number> = { ...base.skillLevels };
  const skillRarities: Record<string, Rarity> = { ...base.skillRarities };
  const skillStars: Record<string, number> = { ...base.skillStars };
  const skillShards: Record<string, number> = { ...base.skillShards };

  for (const sk of act1Skills) {
    skillLevels[sk.id] = 20;
    skillRarities[sk.id] = 'legendary';
    skillStars[sk.id] = 5;
    skillShards[sk.id] = 24;
  }

  const equippedNormals = act1Skills
    .filter((s) => !s.isUltimate)
    .slice(0, 3)
    .map((s) => s.id);
  const classUlt = act1Skills.find((s) => s.isUltimate);

  // Act I Familiars maxed at Lv.30 & 5★
  const ownedFamiliars: Record<string, number> = {};
  const familiarStars: Record<string, number> = {};
  for (const fam of FAMILIARS.slice(0, 4)) {
    ownedFamiliars[fam.id] = 30;
    familiarStars[fam.id] = 5;
  }

  // Unlocked Act I Relics (2★–3★) + 5 equipped slots
  const act1Relics = ALL_RELICS.filter((r) => r.rarity !== 'mythic');
  const relics: Record<string, number> = {};
  const relicStars: Record<string, number> = {};
  for (const rel of act1Relics) {
    relics[rel.id] = 1;
    relicStars[rel.id] = rel.rarity === 'legendary' ? 2 : 3;
  }
  const topAct1Relics = [
    ...act1Relics.filter((r) => r.rarity === 'legendary'),
    ...act1Relics.filter((r) => r.rarity === 'epic'),
  ]
    .slice(0, 5)
    .map((r) => r.id);

  // Liberate Valenport Prologue + Pelagos (water) settlements, outposts, and shrines
  const waterContinent = CONTINENTS.find((c) => c.id === 'water');
  const waterHubs = waterContinent?.settlements ?? [];
  const settlementLevels: Record<string, number> = {};
  const liberatedNodes: string[] = ['valenport_prologue'];
  const clearedOutposts: string[] = [];
  const activatedShrines: string[] = [];
  for (const hub of waterHubs) {
    if (hub.tier === 'capital' || hub.tier === 'city' || hub.tier === 'settlement') {
      settlementLevels[hub.id] = 5;
    }
    if (hub.tier === 'outpost' || hub.tier === 'megacamp') {
      clearedOutposts.push(hub.id);
    }
    if (hub.tier === 'shrine') {
      activatedShrines.push(hub.id);
    }
    liberatedNodes.push(hub.id);
  }

  const copperMercs = MERCENARIES.filter((m) => m.sealId.startsWith('copper_'));
  const act1OrderDefeated = ALL_ORDER_NODES.filter(
    (n) => n.playableInCh1 && n.id !== 'harb_malakor'
  ).map((n) => n.id);
  const act1MatStages = [
    ...WOOD_DUNGEON_STAGES.slice(0, 3),
    ...STONE_DUNGEON_STAGES.slice(0, 3),
  ].map((s) => s.id);

  const now = Date.now();
  return {
    ...base,
    heroName: heroClass === 'mage' ? 'Pelagos Archmage' : 'Pelagos Blade',
    heroClass,
    heroGender: gender,
    starterClassChosen: true,
    ascendedClass: null,
    terravoraUnlocked: false,
    level: 30,
    exp: 0,
    overflowExp: 120000,
    rankIndex: 5,
    gold: 185000,
    starShards: 3200,
    prayerSeals: 30,
    specialPrayerSeals: 0,
    specialPrayerTargetClass: heroClass,
    skillEssence: 2400,
    energy: 300,
    classBadges: {
      swordsman: 25,
      mage: 25,
    },
    materials: {
      ...base.materials,
      ore: 850,
      refinedOre: 220,
      astralOre: 0,
      wood: 950,
      stone: 950,
      seaGlass: 240,
      coralAmber: 200,
      abyssalPearl: 160,
      spiritDew: 180,
      soulFruit: 65,
      emberRoot: 90,
      tideKelp: 90,
      iceDew: 90,
    },
    settlementLevels,
    slotLevels: {
      weapon: 30,
      offhand: 30,
      helm: 30,
      armor: 30,
      boots: 30,
    },
    equipped,
    inventory,
    unlockedSkills,
    equippedSkills: equippedNormals.length > 0 ? equippedNormals : base.equippedSkills,
    equippedUltimate: classUlt?.id ?? base.equippedUltimate,
    skillLevels,
    skillRarities,
    skillStars,
    skillShards,
    familiarUnlocked: true,
    activeFamiliarId: FAMILIARS[0].id,
    ownedFamiliars,
    familiarStars,
    currentStage: 56,
    highestStage: 56,
    currentContinentId: 'water',
    reclaimedContinents: ['water'],
    activatedShrines,
    clearedOutposts,
    liberatedNodes,
    smugglerUnlocked: true,
    act1FinaleClaimed: true,
    act1ReadinessClaimed: true,
    act1GuideSeen: true,
    act2GuideSeen: false,
    frostspireNormalCleared: true,
    frostspireHardCleared: true,
    frostspireCrests: 60,
    cathedralHighestFloor: CATHEDRAL_TOTAL_FLOORS,
    cathedralKeys: 8,
    clearedMaterialDungeons: [17, 23, 34, 43, 56, ...act1MatStages],
    dungeonClears: {
      frostcrown: ['normal', 'hard'],
    },
    discoveredMercenaries: copperMercs.map((m) => m.id),
    defeatedMercenaries: copperMercs.map((m) => m.id),
    revealedOrderNodes: ['gen_pyra', 'harb_malakor', ...act1OrderDefeated],
    escapedOrderNodes: ['harb_malakor'],
    defeatedOrderNodes: act1OrderDefeated,
    continentRep: { water: 1000 },
    fortuneKeys: 35,
    fortuneChestLevel: 12,
    relics,
    relicStars,
    equippedRelics: [
      topAct1Relics[0] ?? null,
      topAct1Relics[1] ?? null,
      topAct1Relics[2] ?? null,
      topAct1Relics[3] ?? null,
      topAct1Relics[4] ?? null,
    ],
    relicSlotLevels: [3, 3, 3, 3, 3],
    relicResonanceFloor: 3,
    relicDust: 1200,
    claimedQuests: [...QUESTS, ...ACT1_QUESTS].map((q) => q.id),
    statsTracker: {
      kills: 480,
      enhances: 150,
      prayers: 55,
      bosses: 32,
    },
    dailyBountiesDay: getTodayDayKey(),
    materialSweepsDay: getTodayDayKey(),
    lastSavedAt: now,
    lastIdleCollectAt: now,
  };
}

function buildPostAct2Preset(ascId: Act2AscensionId): GameState {
  const ascDef = ACT2_ASCENSIONS[ascId];
  const heroClass = ascDef.baseClass;
  const base = createInitialState(heroClass, heroClass === 'mage' ? 'girl' : 'boy');

  const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
  const equipped = {
    weapon: {
      ...createGearItem('weapon', 'mythic', 75, heroClass, 2, 74),
      gems: ['crimson_fury@3', 'amber_tempo@3', 'cobalt_pierce@3'],
    },
    offhand: createGearItem('offhand', 'mythic', 75, heroClass, 2, 74),
    helm: createGearItem('helm', 'mythic', 75, heroClass, 2, 74),
    armor: createGearItem('armor', 'mythic', 75, heroClass, 2, 74),
    boots: createGearItem('boots', 'mythic', 75, heroClass, 2, 74),
  };
  const inventory = slots.map((slot) =>
    createGearItem(slot, 'legendary', 75, heroClass, 2, 72)
  );

  // Unlock all skills of the chosen class path + base Act I/II skills
  const eligibleSkills = SKILLS.filter(
    (s) =>
      s.origin === 'Light' &&
      s.classType === heroClass &&
      (!s.ascensionId || s.ascensionId === ascId)
  );
  const unlockedSkills = Array.from(
    new Set([...base.unlockedSkills, ...eligibleSkills.map((s) => s.id)])
  );
  const skillLevels: Record<string, number> = { ...base.skillLevels };
  const skillRarities: Record<string, Rarity> = {
    ...base.skillRarities,
  };
  const skillStars: Record<string, number> = { ...base.skillStars };
  const skillShards: Record<string, number> = { ...base.skillShards };

  for (const sk of eligibleSkills) {
    skillLevels[sk.id] = 40;
    skillRarities[sk.id] = 'mythic';
    skillStars[sk.id] = 5;
    skillShards[sk.id] = 50;
  }

  const equippedNormals = eligibleSkills
    .filter((s) => !s.isUltimate && s.ascensionId === ascId)
    .slice(0, 3)
    .map((s) => s.id);
  const classUlt = eligibleSkills.find((s) => s.isUltimate && s.ascensionId === ascId);

  // Familiars maxed out
  const ownedFamiliars: Record<string, number> = {};
  const familiarStars: Record<string, number> = {};
  for (const fam of FAMILIARS) {
    ownedFamiliars[fam.id] = 75;
    familiarStars[fam.id] = 5;
  }

  // Relics 45/45 unlocked + 5★ maxed + Mythic/Legendary loadout equipped
  const relics: Record<string, number> = {};
  const relicStars: Record<string, number> = {};
  for (const rel of ALL_RELICS) {
    relics[rel.id] = 1;
    relicStars[rel.id] = 5;
  }
  const topRelics = [
    ...ALL_RELICS.filter((r) => r.rarity === 'mythic'),
    ...ALL_RELICS.filter((r) => r.rarity === 'legendary'),
  ]
    .slice(0, 5)
    .map((r) => r.id);

  // Liberate Act I & Act II world map hubs, outposts, shrines, and bridges
  const waterContinent = CONTINENTS.find((c) => c.id === 'water');
  const earthContinent = CONTINENTS.find((c) => c.id === 'earth');
  const allAct12Hubs = [
    ...(waterContinent?.settlements ?? []),
    ...(earthContinent?.settlements ?? []),
  ];
  const settlementLevels: Record<string, number> = {};
  const liberatedNodes: string[] = ['valenport_prologue'];
  const clearedOutposts: string[] = [];
  const activatedShrines: string[] = [];
  for (const hub of allAct12Hubs) {
    if (hub.tier === 'capital' || hub.tier === 'city' || hub.tier === 'settlement') {
      settlementLevels[hub.id] = 5;
    }
    if (hub.tier === 'outpost' || hub.tier === 'megacamp') {
      clearedOutposts.push(hub.id);
    }
    if (hub.tier === 'shrine') {
      activatedShrines.push(hub.id);
    }
    liberatedNodes.push(hub.id);
  }

  const allAct12OrderDefeated = ALL_ORDER_NODES.filter(
    (n) => n.actTag === 'Act I' || n.actTag === 'Act II'
  ).map((n) => n.id);

  const now = Date.now();
  return {
    ...base,
    heroName: `${ascDef.name}`,
    heroClass,
    heroGender: heroClass === 'mage' ? 'girl' : 'boy',
    starterClassChosen: true,
    ascendedClass: ascId,
    terravoraUnlocked: true,
    level: 75,
    exp: 0,
    overflowExp: 250000,
    rankIndex: 14,
    gold: 2500000,
    starShards: 18500,
    prayerSeals: 120,
    specialPrayerSeals: 45,
    specialPrayerTargetClass: ascId,
    skillEssence: 15000,
    energy: 300,
    classBadges: {
      swordsman: 50,
      mage: 50,
    },
    materials: {
      ore: 5000,
      refinedOre: 1200,
      astralOre: 850,
      wood: 2500,
      stone: 2500,
      seaGlass: 500,
      coralAmber: 400,
      abyssalPearl: 300,
      ochreShard: 600,
      ironrootAmber: 500,
      slagQuartz: 450,
      basaltCore: 350,
      sunforgeRelic: 250,
      spiritDew: 450,
      soulFruit: 180,
      emberRoot: 220,
      tideKelp: 220,
      iceDew: 220,
      abyssalPrism: 12,
    },
    settlementLevels,
    slotLevels: {
      weapon: 75,
      offhand: 75,
      helm: 75,
      armor: 75,
      boots: 75,
    },
    equipped,
    inventory,
    unlockedSkills,
    equippedSkills: equippedNormals.length > 0 ? equippedNormals : base.equippedSkills,
    equippedUltimate: classUlt?.id ?? base.equippedUltimate,
    skillLevels,
    skillRarities,
    skillStars,
    skillShards,
    familiarUnlocked: true,
    activeFamiliarId: FAMILIARS[0].id,
    ownedFamiliars,
    familiarStars,
    currentStage: STAGES.length,
    highestStage: STAGES.length,
    currentContinentId: 'earth',
    reclaimedContinents: ['water', 'earth'],
    activatedShrines,
    clearedOutposts,
    liberatedNodes,
    smugglerUnlocked: true,
    act1FinaleClaimed: true,
    act1ReadinessClaimed: true,
    act1GuideSeen: true,
    act2GuideSeen: true,
    frostspireNormalCleared: true,
    frostspireHardCleared: true,
    frostspireCrests: 120,
    cathedralHighestFloor: CATHEDRAL_TOTAL_FLOORS,
    cathedralKeys: 8,
    minesHighestSubFloor: MINES_TOTAL_SUBFLOORS,
    repairedBridges: ['quarry_gorge_span'],
    clearedMaterialDungeons: [91, 94, 95, 92, 93, 96, 17, 23, 34, 43, 56, 201, 202, 203, 204, 205],
    dungeonClears: {
      frostcrown: ['normal', 'hard'],
      sun_pyramid: ['normal', 'hard'],
      jade_fault_sanctum: ['normal', 'hard'],
      obsidian_sunforge_core: ['normal', 'hard', 'insane'],
    },
    discoveredMercenaries: MERCENARIES.map((m) => m.id),
    defeatedMercenaries: MERCENARIES.map((m) => m.id),
    revealedOrderNodes: allAct12OrderDefeated,
    defeatedOrderNodes: allAct12OrderDefeated,
    continentRep: { water: 1000, earth: 1000 },
    fortuneKeys: 80,
    fortuneChestLevel: 25,
    relics,
    relicStars,
    equippedRelics: [
      topRelics[0] ?? null,
      topRelics[1] ?? null,
      topRelics[2] ?? null,
      topRelics[3] ?? null,
      topRelics[4] ?? null,
    ],
    relicSlotLevels: [5, 5, 5, 5, 5],
    relicResonanceFloor: 5,
    relicDust: 4500,
    gemBag: {
      crimson_fury: 2,
      amber_tempo: 2,
      emerald_vital: 2,
      cobalt_pierce: 2,
      violet_ward: 2,
    },
    claimedQuests: [...QUESTS, ...ACT1_QUESTS, ...ACT2_QUESTS].map((q) => q.id),
    statsTracker: {
      kills: 2400,
      enhances: 375,
      prayers: 180,
      bosses: 85,
    },
    dailyBountiesDay: getTodayDayKey(),
    materialSweepsDay: getTodayDayKey(),
    lastSavedAt: now,
    lastIdleCollectAt: now,
  };
}

/**
 * Resolves a short Game Code (e.g. "POST-ACT1-MAGE", "POST-ACT1-SWORDSMAN",
 * "POST-ACT2-KNIGHT", "POST-ACT2-SORCERER", "POST-ACT2-ASSASSIN", "POST-ACT2-CLERIC")
 * into a ready-to-play GameState for the chosen progression point & class.
 */
export function resolveGameCodePreset(rawInput: string): GameState | null {
  const normalized = rawInput.trim().toUpperCase();
  const act1Class = POST_ACT1_CODE_MAP[normalized];
  if (act1Class) {
    return buildPostAct1Preset(act1Class);
  }
  const ascId = POST_ACT2_CODE_MAP[normalized];
  if (ascId) {
    return buildPostAct2Preset(ascId);
  }
  return null;
}
