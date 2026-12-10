import React from "react";
import {
  BookOpen,
  CloudLightning,
  Compass,
  Crown,
  Droplets,
  Eye,
  Feather,
  Flame,
  Ghost,
  Heart,
  Hourglass,
  Leaf,
  Moon,
  Mountain,
  Orbit,
  Shield,
  Skull,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Trees,
  Wand2,
  Wind,
  Zap,
} from "lucide-react";

export interface SpellIconOption {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const SPELL_ICON_LIBRARY: SpellIconOption[] = [
  { id: "sparkles", label: "Arcano", icon: Sparkles },
  { id: "flame", label: "Fogo", icon: Flame },
  { id: "snowflake", label: "Gelo", icon: Snowflake },
  { id: "zap", label: "Raio", icon: Zap },
  { id: "cloud-lightning", label: "Tempestade", icon: CloudLightning },
  { id: "leaf", label: "Natureza", icon: Leaf },
  { id: "trees", label: "Bosque", icon: Trees },
  { id: "droplets", label: "Água", icon: Droplets },
  { id: "wind", label: "Vento", icon: Wind },
  { id: "mountain", label: "Terra", icon: Mountain },
  { id: "sun", label: "Solar", icon: Sun },
  { id: "moon", label: "Lunar", icon: Moon },
  { id: "shield", label: "Proteção", icon: Shield },
  { id: "heart", label: "Cura", icon: Heart },
  { id: "eye", label: "Visão", icon: Eye },
  { id: "skull", label: "Necromancia", icon: Skull },
  { id: "ghost", label: "Espectro", icon: Ghost },
  { id: "swords", label: "Guerra", icon: Swords },
  { id: "wand", label: "Encanto", icon: Wand2 },
  { id: "orbit", label: "Cósmico", icon: Orbit },
  { id: "crown", label: "Soberania", icon: Crown },
  { id: "hourglass", label: "Tempo", icon: Hourglass },
  { id: "feather", label: "Ilusão", icon: Feather },
  { id: "book-open", label: "Grimório", icon: BookOpen },
  { id: "compass", label: "Presságio", icon: Compass },
];

const ICON_MAP = new Map(
  SPELL_ICON_LIBRARY.map((item) => [item.id, item.icon])
);

export function getSpellIconComponent(
  iconName: string | null | undefined,
  isForbidden?: boolean
): React.ComponentType<{ className?: string }> {
  if (iconName && ICON_MAP.has(iconName)) {
    return ICON_MAP.get(iconName)!;
  }
  return isForbidden ? Skull : Sparkles;
}
