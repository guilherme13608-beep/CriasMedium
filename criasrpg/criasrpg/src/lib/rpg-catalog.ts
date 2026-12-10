import type { ItemRarityKey, SpellLevelKey } from "@/types/rpg";

// ============================================================================
// CAPACIDADE DINÂMICA DO INVENTÁRIO
// Base de 5 espaços + bônus derivado do atributo Força (FOR)
// ============================================================================
export const BASE_INVENTORY_SLOTS = 5;

export function calculateInventoryCapacity(strValue: number): {
  baseSlots: number;
  strengthModifier: number;
  strengthBonusSlots: number;
  totalSlots: number;
} {
  const strengthModifier = Math.floor((strValue - 10) / 2);
  const strengthBonusSlots = Math.max(0, strengthModifier);
  return {
    baseSlots: BASE_INVENTORY_SLOTS,
    strengthModifier,
    strengthBonusSlots,
    totalSlots: BASE_INVENTORY_SLOTS + strengthBonusSlots,
  };
}

// ============================================================================
// SISTEMA DE 10 NÍVEIS DE RARIDADE DE ITENS
// ============================================================================
export interface ItemRarityMeta {
  key: ItemRarityKey;
  rank: number;
  label: string;
  subtitle: string;
  cardClass: string;
  badgeClass: string;
  titleClass: string;
  accentBarClass: string;
  dotColor: string;
}

export const ITEM_RARITY_ORDER: ItemRarityKey[] = [
  "COMUM",
  "INCOMUM",
  "RARO",
  "LENDARIO",
  "MITICO",
  "DIVINO",
  "ANCESTRAL",
  "RELIQUIA",
  "INOMINAVEL",
  "DESCONHECIDO",
];

export const ITEM_RARITY_META: Record<ItemRarityKey, ItemRarityMeta> = {
  COMUM: {
    key: "COMUM",
    rank: 1,
    label: "Comum",
    subtitle: "Equipamento cotidiano",
    cardClass:
      "border-[#7a7365]/45 bg-gradient-to-br from-[#161c18]/95 via-[#121814]/95 to-[#0e1310]/95 hover:border-[#a69b86]/70",
    badgeClass:
      "border-[#8c8270]/50 bg-[#1c221e] text-[#c7bfb0]",
    titleClass: "text-[#ece6d9]",
    accentBarClass: "bg-[#8c8270]/60",
    dotColor: "#a69b86",
  },
  INCOMUM: {
    key: "INCOMUM",
    rank: 2,
    label: "Incomum",
    subtitle: "Forja silvestre superior",
    cardClass:
      "border-emerald-500/45 bg-gradient-to-br from-[#12261c]/95 via-[#0f1d16]/95 to-[#0b1510]/95 shadow-[0_0_16px_-4px_rgba(16,185,129,0.22)] hover:border-emerald-400/75",
    badgeClass:
      "border-emerald-500/55 bg-emerald-950/75 text-emerald-300",
    titleClass: "text-emerald-100",
    accentBarClass: "bg-gradient-to-b from-emerald-300 to-emerald-600",
    dotColor: "#34d399",
  },
  RARO: {
    key: "RARO",
    rank: 3,
    label: "Raro",
    subtitle: "Imbuído de essência arcana",
    cardClass:
      "border-sky-400/55 bg-gradient-to-br from-[#102030]/95 via-[#0e1924]/95 to-[#0b131b]/95 shadow-[0_0_20px_-4px_rgba(56,189,248,0.28)] hover:border-sky-300/85",
    badgeClass:
      "border-sky-400/60 bg-sky-950/80 text-sky-200 shadow-[0_0_10px_rgba(56,189,248,0.25)]",
    titleClass: "text-sky-100",
    accentBarClass: "bg-gradient-to-b from-sky-300 via-blue-400 to-cyan-600",
    dotColor: "#38bdf8",
  },
  LENDARIO: {
    key: "LENDARIO",
    rank: 4,
    label: "Lendário",
    subtitle: "Cantado nas crônicas antigas",
    cardClass:
      "border-amber-400/65 bg-gradient-to-br from-[#2b200e]/95 via-[#1c160c]/95 to-[#12100a]/95 shadow-[0_0_24px_-4px_rgba(245,158,11,0.34)] hover:border-amber-300/90",
    badgeClass:
      "border-amber-400/75 bg-amber-950/80 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.35)]",
    titleClass: "text-amber-100",
    accentBarClass: "bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-600",
    dotColor: "#fbbf24",
  },
  MITICO: {
    key: "MITICO",
    rank: 5,
    label: "Mítico",
    subtitle: "Tecido em poder transcendental",
    cardClass:
      "rarity-mythic-card border-purple-400/70 bg-gradient-to-br from-[#231233]/95 via-[#180f24]/95 to-[#100b18]/95 shadow-[0_0_26px_-4px_rgba(168,85,247,0.4)] hover:border-purple-300/95",
    badgeClass:
      "border-purple-400/80 bg-purple-950/85 text-purple-200 shadow-[0_0_14px_rgba(192,132,252,0.42)]",
    titleClass: "text-purple-100",
    accentBarClass: "bg-gradient-to-b from-fuchsia-300 via-purple-400 to-violet-700",
    dotColor: "#c084fc",
  },
  DIVINO: {
    key: "DIVINO",
    rank: 6,
    label: "Divino",
    subtitle: "Tocado pela luz celestial",
    cardClass:
      "rarity-divine-card border-[#fde68a]/80 bg-gradient-to-br from-[#302812]/95 via-[#1f1c12]/95 to-[#14140e]/95 shadow-[0_0_28px_-3px_rgba(253,224,71,0.38)] hover:border-[#fef9c3]",
    badgeClass:
      "border-[#fef08a]/85 bg-gradient-to-r from-[#574514] via-[#755e1c] to-[#574514] text-[#fefce8] shadow-[0_0_14px_rgba(254,240,138,0.5)]",
    titleClass: "text-[#fefce8] drop-shadow-[0_0_8px_rgba(254,240,138,0.45)]",
    accentBarClass: "bg-gradient-to-b from-[#fffbeb] via-[#fde047] to-[#ca8a04]",
    dotColor: "#fef08a",
  },
  ANCESTRAL: {
    key: "ANCESTRAL",
    rank: 7,
    label: "Ancestral",
    subtitle: "Anterior ao despertar das eras",
    cardClass:
      "rarity-ancestral-card border-orange-400/75 bg-gradient-to-br from-[#2c1510]/95 via-[#1d1410]/95 to-[#111510]/95 shadow-[0_0_28px_-3px_rgba(249,115,22,0.4)] hover:border-rose-300/90",
    badgeClass:
      "border-orange-400/80 bg-gradient-to-r from-rose-950/90 via-orange-950/90 to-amber-950/90 text-orange-200 shadow-[0_0_14px_rgba(251,146,60,0.45)]",
    titleClass: "text-orange-100 drop-shadow-[0_0_8px_rgba(251,113,133,0.35)]",
    accentBarClass: "bg-gradient-to-b from-amber-300 via-orange-500 to-rose-700",
    dotColor: "#fb923c",
  },
  RELIQUIA: {
    key: "RELIQUIA",
    rank: 8,
    label: "Relíquia",
    subtitle: "Artefato único irrepetível",
    cardClass:
      "rarity-relic-card border-teal-300/80 bg-gradient-to-br from-[#0e2928]/95 via-[#1a221d]/95 to-[#24161b]/95 shadow-[0_0_30px_-3px_rgba(45,212,191,0.42)] hover:border-amber-200/95",
    badgeClass:
      "border-teal-300/85 bg-gradient-to-r from-teal-950/90 via-amber-950/80 to-rose-950/90 text-teal-100 shadow-[0_0_16px_rgba(45,212,191,0.5)]",
    titleClass: "text-teal-50 drop-shadow-[0_0_10px_rgba(45,212,191,0.45)]",
    accentBarClass: "bg-gradient-to-b from-teal-200 via-amber-300 to-rose-400",
    dotColor: "#2dd4bf",
  },
  INOMINAVEL: {
    key: "INOMINAVEL",
    rank: 9,
    label: "Inominável",
    subtitle: "Corrupção abissal proibida",
    cardClass:
      "rarity-eldritch-card border-rose-500/80 bg-gradient-to-br from-[#230714]/98 via-[#140519]/98 to-[#07020a]/98 shadow-[0_0_32px_-2px_rgba(225,29,72,0.52)] hover:border-fuchsia-400/95",
    badgeClass:
      "border-rose-500/90 bg-gradient-to-r from-[#3b0616] via-[#2b0638] to-[#3b0616] text-rose-200 shadow-[0_0_16px_rgba(225,29,72,0.6)]",
    titleClass: "text-rose-100 drop-shadow-[0_0_10px_rgba(225,29,72,0.65)]",
    accentBarClass: "bg-gradient-to-b from-rose-400 via-fuchsia-600 to-purple-950",
    dotColor: "#f43f5e",
  },
  DESCONHECIDO: {
    key: "DESCONHECIDO",
    rank: 10,
    label: "???",
    subtitle: "Anomalia além da realidade",
    cardClass:
      "rarity-unknown-card border-cyan-300/80 bg-gradient-to-br from-[#070914]/98 via-[#0d0618]/98 to-[#040609]/98 shadow-[0_0_34px_-2px_rgba(217,70,239,0.5)] hover:border-fuchsia-300",
    badgeClass:
      "rarity-unknown-badge border-cyan-300/90 bg-black/85 font-mono tracking-[0.2em] text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.55)]",
    titleClass: "text-white drop-shadow-[0_0_10px_rgba(217,70,239,0.7)]",
    accentBarClass: "bg-gradient-to-b from-cyan-300 via-fuchsia-400 to-white",
    dotColor: "#e879f9",
  },
};

// ============================================================================
// SISTEMA DE CLASSIFICAÇÃO DE MAGIAS (NÍVEL 1–10 + MAGIA PROIBIDA)
// ============================================================================
export interface SpellLevelMeta {
  key: SpellLevelKey;
  order: number;
  label: string;
  shortLabel: string;
  epithet: string;
  isForbidden: boolean;
  cardClass: string;
  modalClass: string;
  badgeClass: string;
  filigreeClass: string;
  iconFrameClass: string;
  titleClass: string;
  castButtonClass: string;
}

export const SPELL_LEVEL_ORDER: SpellLevelKey[] = [
  "NIVEL_1",
  "NIVEL_2",
  "NIVEL_3",
  "NIVEL_4",
  "NIVEL_5",
  "NIVEL_6",
  "NIVEL_7",
  "NIVEL_8",
  "NIVEL_9",
  "NIVEL_10",
  "MAGIA_PROIBIDA",
];

export const SPELL_LEVEL_META: Record<SpellLevelKey, SpellLevelMeta> = {
  NIVEL_1: {
    key: "NIVEL_1",
    order: 1,
    label: "Nível 1",
    shortLabel: "Nv. 1",
    epithet: "Círculo do Aprendiz",
    isForbidden: false,
    cardClass:
      "border-[#8c734b]/60 bg-gradient-to-br from-[#1d1a14]/95 via-[#161814]/95 to-[#101410]/95 hover:border-[#c5a059]/85",
    modalClass:
      "border-[#8c734b]/70 bg-gradient-to-br from-[#201c15]/98 via-[#171915]/98 to-[#101410]/98",
    badgeClass:
      "border-[#8c734b]/60 bg-[#241f16] text-[#d9c396]",
    filigreeClass: "text-[#c5a059]/55",
    iconFrameClass:
      "border-[#8c734b]/65 bg-[#1b1812] text-[#d9c396]",
    titleClass: "text-[#f5ebd6] group-hover:text-[#f0cf6b]",
    castButtonClass:
      "border-[#c5a059]/75 bg-gradient-to-b from-[#4f4228] to-[#322918] text-[#faf0d9] hover:border-[#e6c473]",
  },
  NIVEL_2: {
    key: "NIVEL_2",
    order: 2,
    label: "Nível 2",
    shortLabel: "Nv. 2",
    epithet: "Círculo do Iniciado",
    isForbidden: false,
    cardClass:
      "border-emerald-500/50 bg-gradient-to-br from-[#13241b]/95 via-[#111c16]/95 to-[#0c1410]/95 shadow-[0_0_18px_-5px_rgba(16,185,129,0.28)] hover:border-emerald-400/80",
    modalClass:
      "border-emerald-500/60 bg-gradient-to-br from-[#14271d]/98 via-[#101c16]/98 to-[#0b130f]/98",
    badgeClass:
      "border-emerald-500/60 bg-emerald-950/80 text-emerald-200",
    filigreeClass: "text-emerald-400/55",
    iconFrameClass:
      "border-emerald-400/65 bg-emerald-950/75 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.28)]",
    titleClass: "text-emerald-50 group-hover:text-emerald-200",
    castButtonClass:
      "border-emerald-400/75 bg-gradient-to-b from-[#17573c] to-[#0f3927] text-emerald-50 hover:border-emerald-300",
  },
  NIVEL_3: {
    key: "NIVEL_3",
    order: 3,
    label: "Nível 3",
    shortLabel: "Nv. 3",
    epithet: "Círculo do Adepto",
    isForbidden: false,
    cardClass:
      "border-teal-400/55 bg-gradient-to-br from-[#102527]/95 via-[#0f1c1f]/95 to-[#0b1416]/95 shadow-[0_0_20px_-5px_rgba(20,184,166,0.3)] hover:border-teal-300/85",
    modalClass:
      "border-teal-400/65 bg-gradient-to-br from-[#10282a]/98 via-[#0e1c1f]/98 to-[#0a1316]/98",
    badgeClass:
      "border-teal-400/60 bg-teal-950/80 text-teal-200",
    filigreeClass: "text-teal-300/60",
    iconFrameClass:
      "border-teal-400/70 bg-teal-950/80 text-teal-200 shadow-[0_0_14px_rgba(45,212,191,0.3)]",
    titleClass: "text-teal-50 group-hover:text-teal-200",
    castButtonClass:
      "border-teal-400/75 bg-gradient-to-b from-[#155a5e] to-[#0e3c3f] text-teal-50 hover:border-teal-300",
  },
  NIVEL_4: {
    key: "NIVEL_4",
    order: 4,
    label: "Nível 4",
    shortLabel: "Nv. 4",
    epithet: "Círculo do Conjurador",
    isForbidden: false,
    cardClass:
      "border-sky-400/60 bg-gradient-to-br from-[#102133]/95 via-[#0e1926]/95 to-[#0a121b]/95 shadow-[0_0_22px_-4px_rgba(56,189,248,0.34)] hover:border-sky-300/90",
    modalClass:
      "border-sky-400/70 bg-gradient-to-br from-[#102438]/98 via-[#0d1926]/98 to-[#09111a]/98",
    badgeClass:
      "border-sky-400/65 bg-sky-950/85 text-sky-200 shadow-[0_0_10px_rgba(56,189,248,0.28)]",
    filigreeClass: "text-sky-300/65",
    iconFrameClass:
      "border-sky-400/75 bg-sky-950/85 text-sky-200 shadow-[0_0_14px_rgba(56,189,248,0.35)]",
    titleClass: "text-sky-50 group-hover:text-sky-200",
    castButtonClass:
      "border-sky-400/75 bg-gradient-to-b from-[#1a5678] to-[#113952] text-sky-50 shadow-mana-glow hover:border-sky-300",
  },
  NIVEL_5: {
    key: "NIVEL_5",
    order: 5,
    label: "Nível 5",
    shortLabel: "Nv. 5",
    epithet: "Círculo do Arcanista",
    isForbidden: false,
    cardClass:
      "border-indigo-400/65 bg-gradient-to-br from-[#161a38]/95 via-[#111529]/95 to-[#0c0e1c]/95 shadow-[0_0_24px_-4px_rgba(129,140,248,0.38)] hover:border-indigo-300/95",
    modalClass:
      "border-indigo-400/75 bg-gradient-to-br from-[#181c3d]/98 via-[#12152b]/98 to-[#0b0d1b]/98",
    badgeClass:
      "border-indigo-400/70 bg-indigo-950/85 text-indigo-200 shadow-[0_0_12px_rgba(129,140,248,0.35)]",
    filigreeClass: "text-indigo-300/70",
    iconFrameClass:
      "border-indigo-400/80 bg-indigo-950/85 text-indigo-200 shadow-[0_0_16px_rgba(129,140,248,0.4)]",
    titleClass: "text-indigo-50 group-hover:text-indigo-200",
    castButtonClass:
      "border-indigo-400/80 bg-gradient-to-b from-[#2f3b82] to-[#1e2657] text-indigo-50 hover:border-indigo-300",
  },
  NIVEL_6: {
    key: "NIVEL_6",
    order: 6,
    label: "Nível 6",
    shortLabel: "Nv. 6",
    epithet: "Círculo do Místico",
    isForbidden: false,
    cardClass:
      "border-purple-400/70 bg-gradient-to-br from-[#231438]/95 via-[#191029]/95 to-[#100b1a]/95 shadow-[0_0_26px_-4px_rgba(192,132,252,0.42)] hover:border-purple-300/95",
    modalClass:
      "border-purple-400/80 bg-gradient-to-br from-[#27163e]/98 via-[#1a112b]/98 to-[#100b1b]/98",
    badgeClass:
      "border-purple-400/75 bg-purple-950/85 text-purple-200 shadow-[0_0_12px_rgba(192,132,252,0.42)]",
    filigreeClass: "text-purple-300/75",
    iconFrameClass:
      "border-purple-400/80 bg-purple-950/85 text-purple-200 shadow-[0_0_16px_rgba(192,132,252,0.45)]",
    titleClass: "text-purple-50 group-hover:text-purple-200",
    castButtonClass:
      "border-purple-400/80 bg-gradient-to-b from-[#542685] to-[#351657] text-purple-50 hover:border-purple-300",
  },
  NIVEL_7: {
    key: "NIVEL_7",
    order: 7,
    label: "Nível 7",
    shortLabel: "Nv. 7",
    epithet: "Círculo do Grão-Mago",
    isForbidden: false,
    cardClass:
      "spell-tier-high border-fuchsia-400/70 bg-gradient-to-br from-[#2d1233]/95 via-[#1e1024]/95 to-[#130a18]/95 shadow-[0_0_28px_-3px_rgba(232,121,249,0.42)] hover:border-fuchsia-300",
    modalClass:
      "border-fuchsia-400/80 bg-gradient-to-br from-[#311438]/98 via-[#201026]/98 to-[#130a18]/98",
    badgeClass:
      "border-fuchsia-400/80 bg-fuchsia-950/85 text-fuchsia-200 shadow-[0_0_14px_rgba(232,121,249,0.48)]",
    filigreeClass: "text-fuchsia-300/80",
    iconFrameClass:
      "border-fuchsia-400/85 bg-fuchsia-950/85 text-fuchsia-200 shadow-[0_0_18px_rgba(232,121,249,0.5)]",
    titleClass: "text-fuchsia-50 group-hover:text-fuchsia-200",
    castButtonClass:
      "border-fuchsia-400/80 bg-gradient-to-b from-[#73237d] to-[#4a1552] text-fuchsia-50 hover:border-fuchsia-300",
  },
  NIVEL_8: {
    key: "NIVEL_8",
    order: 8,
    label: "Nível 8",
    shortLabel: "Nv. 8",
    epithet: "Círculo do Arquimago",
    isForbidden: false,
    cardClass:
      "spell-tier-high border-amber-400/75 bg-gradient-to-br from-[#30200c]/95 via-[#21170b]/95 to-[#141009]/95 shadow-[0_0_30px_-3px_rgba(245,158,11,0.46)] hover:border-amber-200",
    modalClass:
      "border-amber-400/85 bg-gradient-to-br from-[#35240e]/98 via-[#23190c]/98 to-[#141009]/98",
    badgeClass:
      "border-amber-400/85 bg-gradient-to-r from-amber-950 via-orange-950 to-amber-950 text-amber-200 shadow-[0_0_14px_rgba(245,158,11,0.52)]",
    filigreeClass: "text-amber-300/85",
    iconFrameClass:
      "border-amber-300/85 bg-amber-950/85 text-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.52)]",
    titleClass: "text-amber-50 drop-shadow-[0_0_8px_rgba(251,191,36,0.35)]",
    castButtonClass:
      "border-amber-300/85 bg-gradient-to-b from-[#9c6317] to-[#693f0b] text-amber-50 hover:border-amber-200",
  },
  NIVEL_9: {
    key: "NIVEL_9",
    order: 9,
    label: "Nível 9",
    shortLabel: "Nv. 9",
    epithet: "Círculo Transcendente",
    isForbidden: false,
    cardClass:
      "rarity-divine-card border-yellow-200/80 bg-gradient-to-br from-[#332b12]/95 via-[#1f2116]/95 to-[#121614]/95 shadow-[0_0_32px_-2px_rgba(253,224,71,0.45)] hover:border-yellow-100",
    modalClass:
      "border-yellow-200/85 bg-gradient-to-br from-[#382f14]/98 via-[#212317]/98 to-[#121614]/98",
    badgeClass:
      "border-yellow-200/90 bg-gradient-to-r from-[#574514] via-[#7c621d] to-[#574514] text-yellow-50 shadow-[0_0_16px_rgba(254,240,138,0.55)]",
    filigreeClass: "text-yellow-200/90",
    iconFrameClass:
      "border-yellow-200/90 bg-gradient-to-br from-[#4f3f14] to-[#26200d] text-yellow-100 shadow-[0_0_20px_rgba(254,240,138,0.55)]",
    titleClass: "text-yellow-50 drop-shadow-[0_0_10px_rgba(254,240,138,0.5)]",
    castButtonClass:
      "border-yellow-200/90 bg-gradient-to-b from-[#a8821d] to-[#6e520e] text-yellow-50 hover:border-yellow-100",
  },
  NIVEL_10: {
    key: "NIVEL_10",
    order: 10,
    label: "Nível 10",
    shortLabel: "Nv. 10",
    epithet: "Círculo da Apoteose",
    isForbidden: false,
    cardClass:
      "spell-tier-apotheosis border-amber-200/90 bg-gradient-to-br from-[#2d1e3b]/96 via-[#292214]/96 to-[#11242b]/96 shadow-[0_0_36px_-2px_rgba(250,204,21,0.5)] hover:border-white",
    modalClass:
      "border-amber-200/90 bg-gradient-to-br from-[#312040]/98 via-[#2c2416]/98 to-[#12262e]/98",
    badgeClass:
      "border-amber-200/95 bg-gradient-to-r from-violet-900 via-amber-700 to-cyan-900 text-white shadow-[0_0_18px_rgba(250,204,21,0.65)]",
    filigreeClass: "text-amber-200",
    iconFrameClass:
      "border-amber-200/95 bg-gradient-to-br from-violet-950 via-amber-950 to-cyan-950 text-amber-100 shadow-[0_0_22px_rgba(250,204,21,0.6)]",
    titleClass: "text-white drop-shadow-[0_0_12px_rgba(250,204,21,0.65)]",
    castButtonClass:
      "border-amber-200/95 bg-gradient-to-r from-[#6c35a8] via-[#a37518] to-[#1a738a] text-white hover:brightness-110",
  },
  MAGIA_PROIBIDA: {
    key: "MAGIA_PROIBIDA",
    order: 11,
    label: "Magia Proibida",
    shortLabel: "Proibida",
    epithet: "Grimório Selado & Abissal",
    isForbidden: true,
    cardClass:
      "spell-tier-forbidden border-red-600/85 bg-gradient-to-br from-[#24060d]/98 via-[#140414]/98 to-[#070208]/98 shadow-[0_0_34px_-2px_rgba(220,38,38,0.58)] hover:border-rose-400",
    modalClass:
      "border-red-600/90 bg-gradient-to-br from-[#28070f]/99 via-[#160516]/99 to-[#080209]/99",
    badgeClass:
      "border-red-500/95 bg-gradient-to-r from-[#4a040e] via-[#2b032b] to-[#4a040e] text-red-200 shadow-[0_0_16px_rgba(220,38,38,0.65)]",
    filigreeClass: "text-red-500/90",
    iconFrameClass:
      "border-red-500/90 bg-gradient-to-br from-[#38050d] via-[#1c041c] to-[#0a020a] text-red-300 shadow-[0_0_20px_rgba(220,38,38,0.65)]",
    titleClass: "text-red-100 drop-shadow-[0_0_12px_rgba(220,38,38,0.75)]",
    castButtonClass:
      "border-red-500/90 bg-gradient-to-b from-[#8f1122] to-[#4d0713] text-red-50 shadow-[0_0_16px_rgba(220,38,38,0.5)] hover:border-rose-400 hover:from-[#a8162a] hover:to-[#630a19]",
  },
};

// ============================================================================
// CATEGORIAS DE TRAÇOS DO PERSONAGEM
// ============================================================================
export const TRAIT_CATEGORIES = [
  "Personalidade",
  "Origem",
  "Aparência",
  "Ideal",
  "Vínculo",
  "Defeito",
  "Peculiaridade",
] as const;

export const TRAIT_CATEGORY_STYLES: Record<string, string> = {
  Personalidade: "border-emerald-500/45 bg-emerald-950/60 text-emerald-200",
  Origem: "border-amber-500/45 bg-amber-950/60 text-amber-200",
  Aparência: "border-sky-500/45 bg-sky-950/60 text-sky-200",
  Ideal: "border-yellow-400/50 bg-yellow-950/60 text-yellow-200",
  Vínculo: "border-teal-400/50 bg-teal-950/60 text-teal-200",
  Defeito: "border-rose-500/50 bg-rose-950/60 text-rose-200",
  Peculiaridade: "border-purple-400/50 bg-purple-950/60 text-purple-200",
};
