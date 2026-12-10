-- ============================================================================
-- GRIMÓRIO DA FLORESTA RPG — ATUALIZAÇÃO INCREMENTAL (V2) PARA SUPABASE EXISTENTE
-- ============================================================================
-- Execute este script no SQL Editor do Supabase caso já tenha criado o banco
-- com a versão anterior do setup.sql.
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE "ItemRarity" AS ENUM (
    'COMUM',
    'INCOMUM',
    'RARO',
    'LENDARIO',
    'MITICO',
    'DIVINO',
    'ANCESTRAL',
    'RELIQUIA',
    'INOMINAVEL',
    'DESCONHECIDO'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "SpellLevel" AS ENUM (
    'NIVEL_1',
    'NIVEL_2',
    'NIVEL_3',
    'NIVEL_4',
    'NIVEL_5',
    'NIVEL_6',
    'NIVEL_7',
    'NIVEL_8',
    'NIVEL_9',
    'NIVEL_10',
    'MAGIA_PROIBIDA'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "Character"
  ADD COLUMN IF NOT EXISTS "profileImageUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "description" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "goldCoins" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "Skill"
  ADD COLUMN IF NOT EXISTS "acquired" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "InventoryItem"
  ADD COLUMN IF NOT EXISTS "rarity" "ItemRarity" NOT NULL DEFAULT 'COMUM';

ALTER TABLE "Spell"
  ADD COLUMN IF NOT EXISTS "spellLevel" "SpellLevel" NOT NULL DEFAULT 'NIVEL_1',
  ADD COLUMN IF NOT EXISTS "iconName" TEXT,
  ADD COLUMN IF NOT EXISTS "iconImageUrl" TEXT;

CREATE TABLE IF NOT EXISTS "CharacterTrait" (
    "id" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'Personalidade',
    "description" TEXT NOT NULL DEFAULT '',
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CharacterTrait_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "CharacterTrait_characterId_order_idx"
  ON "CharacterTrait"("characterId", "order");

DO $$ BEGIN
  ALTER TABLE "CharacterTrait"
    ADD CONSTRAINT "CharacterTrait_characterId_fkey"
    FOREIGN KEY ("characterId") REFERENCES "Character"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
