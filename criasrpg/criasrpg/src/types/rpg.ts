export type UserRole = "PLAYER" | "GM";
export type SecondaryResourceKey = "MANA" | "ABILITY_POINTS";
export type AttributeKey = "STR" | "VIG" | "AGI" | "INT" | "PRE";
export type AbilityTypeKey = "ACTIVE" | "PASSIVE" | "SPECIAL";

export type ItemRarityKey =
  | "COMUM"
  | "INCOMUM"
  | "RARO"
  | "LENDARIO"
  | "MITICO"
  | "DIVINO"
  | "ANCESTRAL"
  | "RELIQUIA"
  | "INOMINAVEL"
  | "DESCONHECIDO";

export type SpellLevelKey =
  | "NIVEL_1"
  | "NIVEL_2"
  | "NIVEL_3"
  | "NIVEL_4"
  | "NIVEL_5"
  | "NIVEL_6"
  | "NIVEL_7"
  | "NIVEL_8"
  | "NIVEL_9"
  | "NIVEL_10"
  | "MAGIA_PROIBIDA";

export interface SkillDTO {
  id: string;
  characterId: string;
  name: string;
  attribute: AttributeKey;
  value: number;
  acquired: boolean;
}

export interface InventoryItemDTO {
  id: string;
  characterId: string;
  name: string;
  quantity: number;
  description: string;
  weight: number | null;
  rarity: ItemRarityKey;
  order: number;
}

export interface AbilityDTO {
  id: string;
  characterId: string;
  name: string;
  type: AbilityTypeKey;
  description: string;
  cost: string;
  resourceCost: number | null;
  additionalInfo: string | null;
}

export interface SpellDTO {
  id: string;
  characterId: string;
  name: string;
  category: string;
  spellLevel: SpellLevelKey;
  iconName: string | null;
  iconImageUrl: string | null;
  description: string;
  manaCost: number;
  range: string;
  duration: string;
  castingTime: string;
  damageOrEffect: string | null;
}

export interface CharacterTraitDTO {
  id: string;
  characterId: string;
  title: string;
  category: string;
  description: string;
  order: number;
  createdAt: string;
}

export interface CharacterFullDTO {
  id: string;
  userId: string;
  name: string;
  avatarUrl: string | null;
  profileImageUrl: string | null;
  description: string;
  origin: string;
  class: string;
  race: string;
  level: number;
  hpCurrent: number;
  hpMax: number;
  manaCurrent: number;
  manaMax: number;
  secondaryResourceType: SecondaryResourceKey;
  movement: string;
  defense: number;
  goldCoins: number;
  str: number;
  agi: number;
  vig: number;
  int: number;
  pre: number;
  createdAt: string;
  updatedAt: string;
  skills: SkillDTO[];
  inventory: InventoryItemDTO[];
  abilities: AbilityDTO[];
  spells: SpellDTO[];
  traits: CharacterTraitDTO[];
}

export interface CharacterSummaryDTO {
  id: string;
  name: string;
  avatarUrl: string | null;
  origin: string;
  class: string;
  race: string;
  level: number;
  hpCurrent: number;
  hpMax: number;
  manaCurrent: number;
  manaMax: number;
  secondaryResourceType: SecondaryResourceKey;
  updatedAt: string;
  _count: {
    inventory: number;
    abilities: number;
    spells: number;
  };
}

export interface GmPartyCharacterDTO {
  id: string;
  userId: string;
  ownerName: string;
  ownerEmail: string;
  name: string;
  avatarUrl: string | null;
  origin: string;
  class: string;
  race: string;
  level: number;
  hpCurrent: number;
  hpMax: number;
  manaCurrent: number;
  manaMax: number;
  secondaryResourceType: SecondaryResourceKey;
  defense: number;
  movement: string;
  str: number;
  agi: number;
  vig: number;
  int: number;
  pre: number;
  updatedAt: string;
}

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "warning" | "error" | "arcane" | "amber";
}
