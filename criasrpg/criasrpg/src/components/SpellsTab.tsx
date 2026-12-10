"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Clock,
  Compass,
  Edit3,
  Flame,
  Hourglass,
  Image as ImageIcon,
  Link2,
  Loader2,
  Plus,
  ScrollText,
  Skull,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import type {
  SecondaryResourceKey,
  SpellDTO,
  SpellLevelKey,
} from "@/types/rpg";
import { SPELL_CATEGORIES } from "@/lib/skills-catalog";
import { SPELL_LEVEL_META, SPELL_LEVEL_ORDER } from "@/lib/rpg-catalog";
import {
  getSpellIconComponent,
  SPELL_ICON_LIBRARY,
} from "@/lib/spell-icons";
import {
  compressImageFileToDataUrl,
  validateImageFile,
} from "@/lib/image-upload";
import { CornerFiligree, RuneDivider } from "@/components/RuneOrnaments";

interface SpellsTabProps {
  spells: SpellDTO[];
  manaCurrent: number;
  manaMax: number;
  secondaryResourceType: SecondaryResourceKey;
  castingSpellId: string | null;
  onCastSpell: (spell: SpellDTO) => Promise<void>;
  onAddSpell: (data: {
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
  }) => Promise<void>;
  onUpdateSpell: (
    spellId: string,
    data: Partial<{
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
    }>
  ) => Promise<void>;
  onDeleteSpell: (spellId: string) => Promise<void>;
}

function SpellVisualEmblem({
  iconName,
  iconImageUrl,
  levelKey,
  size = "md",
}: {
  iconName: string | null;
  iconImageUrl: string | null;
  levelKey: SpellLevelKey;
  size?: "sm" | "md" | "lg";
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const meta = SPELL_LEVEL_META[levelKey];
  const IconComp = getSpellIconComponent(iconName, meta.isForbidden);

  const sizeClass =
    size === "sm"
      ? "h-10 w-10 rounded-lg"
      : size === "lg"
        ? "h-16 w-16 rounded-xl"
        : "h-12 w-12 rounded-xl";
  const iconClass =
    size === "sm" ? "h-5 w-5" : size === "lg" ? "h-8 w-8" : "h-6 w-6";

  const showImg = Boolean(iconImageUrl && !imgFailed);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border-2 transition-all ${sizeClass} ${meta.iconFrameClass}`}
    >
      {showImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={iconImageUrl!}
          alt="Símbolo da magia"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <IconComp className={iconClass} />
      )}
    </div>
  );
}

export function SpellsTab({
  spells,
  manaCurrent,
  manaMax,
  secondaryResourceType,
  castingSpellId,
  onCastSpell,
  onAddSpell,
  onUpdateSpell,
  onDeleteSpell,
}: SpellsTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<
    SpellLevelKey | "ALL"
  >("ALL");
  const [inspectSpell, setInspectSpell] = useState<SpellDTO | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSpell, setEditingSpell] = useState<SpellDTO | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Estado do formulário
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("Druidismo");
  const [spellLevel, setSpellLevel] = useState<SpellLevelKey>("NIVEL_1");
  const [manaCost, setManaCost] = useState("5");
  const [castingTime, setCastingTime] = useState("1 ação");
  const [range, setRange] = useState("18 metros");
  const [duration, setDuration] = useState("Instantânea");
  const [description, setDescription] = useState("");
  const [damageOrEffect, setDamageOrEffect] = useState("");

  // Ícone / Imagem da magia
  const [visualMode, setVisualMode] = useState<"icon" | "image">("icon");
  const [iconName, setIconName] = useState<string>("sparkles");
  const [iconImageUrl, setIconImageUrl] = useState<string | null>(null);
  const [externalImageUrl, setExternalImageUrl] = useState("");
  const [imageError, setImageError] = useState<string | null>(null);
  const [processingImage, setProcessingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isAbilityPoints = secondaryResourceType === "ABILITY_POINTS";
  const resourceLabel = isAbilityPoints ? "Pontos de Habilidade" : "Mana";
  const resourceShort = isAbilityPoints ? "PA" : "Mana";

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const s of spells) {
      if (s.category.trim()) set.add(s.category.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [spells]);

  const levelCounts = useMemo(() => {
    const map = new Map<SpellLevelKey, number>();
    for (const s of spells) {
      const lv = s.spellLevel ?? "NIVEL_1";
      map.set(lv, (map.get(lv) ?? 0) + 1);
    }
    return map;
  }, [spells]);

  const filteredSpells = useMemo(() => {
    return spells
      .filter((s) => {
        if (selectedCategory !== "ALL" && s.category !== selectedCategory) {
          return false;
        }
        if (
          selectedLevelFilter !== "ALL" &&
          (s.spellLevel ?? "NIVEL_1") !== selectedLevelFilter
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const orderA = SPELL_LEVEL_META[a.spellLevel ?? "NIVEL_1"].order;
        const orderB = SPELL_LEVEL_META[b.spellLevel ?? "NIVEL_1"].order;
        if (orderA !== orderB) return orderA - orderB;
        return a.name.localeCompare(b.name, "pt-BR");
      });
  }, [spells, selectedCategory, selectedLevelFilter]);

  const activeInspectSpell = useMemo(() => {
    if (!inspectSpell) return null;
    return spells.find((s) => s.id === inspectSpell.id) ?? null;
  }, [inspectSpell, spells]);

  function openAddModal() {
    setEditingSpell(null);
    setName("");
    setCategory("Druidismo");
    setSpellLevel("NIVEL_1");
    setManaCost("5");
    setCastingTime("1 ação");
    setRange("18 metros");
    setDuration("Instantânea");
    setDescription("");
    setDamageOrEffect("");
    setVisualMode("icon");
    setIconName("sparkles");
    setIconImageUrl(null);
    setExternalImageUrl("");
    setImageError(null);
    setFormOpen(true);
  }

  function openEditModal(spell: SpellDTO) {
    setInspectSpell(null);
    setEditingSpell(spell);
    setName(spell.name);
    setCategory(spell.category);
    setSpellLevel(spell.spellLevel ?? "NIVEL_1");
    setManaCost(String(spell.manaCost));
    setCastingTime(spell.castingTime);
    setRange(spell.range);
    setDuration(spell.duration);
    setDescription(spell.description);
    setDamageOrEffect(spell.damageOrEffect ?? "");
    setIconName(spell.iconName ?? "sparkles");
    setIconImageUrl(spell.iconImageUrl ?? null);
    setExternalImageUrl(
      spell.iconImageUrl && !spell.iconImageUrl.startsWith("data:")
        ? spell.iconImageUrl
        : ""
    );
    setVisualMode(spell.iconImageUrl ? "image" : "icon");
    setImageError(null);
    setFormOpen(true);
  }

  async function handleSpellImageUpload(file: File | undefined) {
    if (!file) return;
    setImageError(null);
    const err = validateImageFile(file);
    if (err) {
      setImageError(err);
      return;
    }

    setProcessingImage(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxDimension: 160,
        squareCrop: true,
        quality: 0.82,
      });
      setIconImageUrl(dataUrl);
    } catch (e) {
      setImageError(
        e instanceof Error ? e.message : "Erro ao processar a imagem."
      );
    } finally {
      setProcessingImage(false);
    }
  }

  function handleApplyExternalImageUrl() {
    setImageError(null);
    const trimmed = externalImageUrl.trim();
    if (!trimmed) {
      setImageError("Informe uma URL direta (https://...).");
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        setImageError("A URL deve começar com https:// ou http://.");
        return;
      }
      setIconImageUrl(trimmed);
    } catch {
      setImageError("URL de imagem inválida.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !category.trim()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        category: category.trim(),
        spellLevel,
        iconName: visualMode === "icon" ? iconName : null,
        iconImageUrl: visualMode === "image" ? iconImageUrl : null,
        manaCost: Math.max(0, parseInt(manaCost, 10) || 0),
        castingTime: castingTime.trim() || "1 ação",
        range: range.trim() || "9 metros",
        duration: duration.trim() || "Instantânea",
        description: description.trim(),
        damageOrEffect: damageOrEffect.trim() ? damageOrEffect.trim() : null,
      };
      if (editingSpell) {
        await onUpdateSpell(editingSpell.id, payload);
      } else {
        await onAddSpell(payload);
      }
      setFormOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  const formLevelMeta = SPELL_LEVEL_META[spellLevel];

  return (
    <div className="space-y-5">
      {/* Cabeçalho Arcano do Grimório de Magias */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#c5a059]/45 bg-[#191711]/90 p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full border ${
              isAbilityPoints
                ? "border-[#d4af37]/55 bg-[#36250c]/75 text-[#f4cb73]"
                : "border-sky-400/45 bg-sky-950/60 text-sky-300 shadow-mana-glow"
            }`}
          >
            <Wand2 className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-base font-bold tracking-wide text-[#f4e8cd]">
              Pergaminhos & Encantamentos
            </h3>
            <p className="font-sans text-xs text-parchment-muted">
              Reserva Atual:{" "}
              <strong
                className={`tabular-nums ${
                  isAbilityPoints ? "text-[#f5d584]" : "text-sky-300"
                }`}
              >
                {manaCurrent} / {manaMax} {resourceLabel}
              </strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="grimoire-btn-gold shrink-0"
        >
          <Plus className="h-4 w-4" />
          Inscrever Magia
        </button>
      </div>

      {/* Filtros por Nível Arcano e Escola */}
      {spells.length > 0 && (
        <div className="space-y-2.5 rounded-xl border border-[#8c734b]/35 bg-[#121410]/80 p-3.5">
          {/* Filtro por Nível / Magia Proibida */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-display text-[10px] uppercase tracking-[0.18em] text-[#c5a059]">
              Círculo:
            </span>
            <button
              type="button"
              onClick={() => setSelectedLevelFilter("ALL")}
              className={`rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium transition-all ${
                selectedLevelFilter === "ALL"
                  ? "border-[#d4af37] bg-[#2e2618] text-[#f6e8c3]"
                  : "border-[#8c734b]/35 bg-[#151410]/80 text-parchment-muted hover:border-[#c5a059]/75"
              }`}
            >
              Todos ({spells.length})
            </button>
            {SPELL_LEVEL_ORDER.filter(
              (lv) => (levelCounts.get(lv) ?? 0) > 0
            ).map((lv) => {
              const meta = SPELL_LEVEL_META[lv];
              const active = selectedLevelFilter === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setSelectedLevelFilter(active ? "ALL" : lv)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-semibold transition-all ${
                    active
                      ? `${meta.badgeClass} ring-1 ring-white/35`
                      : "border-[#8c734b]/35 bg-[#151410]/80 text-parchment-muted hover:border-[#c5a059]/75 hover:text-parchment-ivory"
                  }`}
                >
                  {meta.isForbidden && <Skull className="h-3 w-3" />}
                  {meta.label} ({levelCounts.get(lv)})
                </button>
              );
            })}
          </div>

          {/* Filtro por Escola / Categoria */}
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[#8c734b]/20 pt-2">
              <span className="mr-1 font-display text-[10px] uppercase tracking-[0.18em] text-[#c5a059]">
                Escola:
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className={`rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium transition-all ${
                  selectedCategory === "ALL"
                    ? "border-[#d4af37] bg-[#2e2618] text-[#f6e8c3]"
                    : "border-[#8c734b]/35 bg-[#151410]/80 text-parchment-muted hover:border-[#c5a059]/75"
                }`}
              >
                Todas
              </button>
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                const count = spells.filter((s) => s.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(active ? "ALL" : cat)}
                    className={`rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium transition-all ${
                      active
                        ? "border-[#d4af37] bg-[#2e2618] text-[#f6e8c3]"
                        : "border-[#8c734b]/35 bg-[#151410]/80 text-parchment-muted hover:border-[#c5a059]/75"
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Grade de Pergaminhos / Slots de Magia */}
      {filteredSpells.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#8c734b]/45 bg-[#161510]/70 px-6 py-12 text-center">
          <ScrollText className="mx-auto mb-3 h-10 w-10 text-[#c5a059]/65" />
          <h4 className="font-display text-base font-semibold text-[#f3ead8]">
            {spells.length === 0
              ? "Grimório sem magias registradas"
              : "Nenhuma magia encontrada para este filtro"}
          </h4>
          <p className="mt-1 text-sm text-parchment-muted">
            Inscreva novos feitiços do Nível 1 ao 10 ou selos de Magia Proibida
            com ícones personalizados.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredSpells.map((spell) => {
            const levelKey = spell.spellLevel ?? "NIVEL_1";
            const levelMeta = SPELL_LEVEL_META[levelKey];
            const hasEnoughResource = manaCurrent >= spell.manaCost;
            const isCasting = castingSpellId === spell.id;

            return (
              <article
                key={spell.id}
                onClick={() => setInspectSpell(spell)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setInspectSpell(spell);
                  }
                }}
                className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-4 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 ${levelMeta.cardClass}`}
              >
                <CornerFiligree className={`h-4 w-4 ${levelMeta.filigreeClass}`} />

                {/* Selo decorativo superior para Magia Proibida */}
                {levelMeta.isForbidden && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-90"
                  />
                )}

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      {/* Moldura de Ícone ou Imagem Personalizada */}
                      <SpellVisualEmblem
                        key={`${spell.id}-${spell.iconImageUrl ?? spell.iconName ?? "def"}`}
                        iconName={spell.iconName}
                        iconImageUrl={spell.iconImageUrl}
                        levelKey={levelKey}
                        size="md"
                      />

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.14em] ${levelMeta.badgeClass}`}
                          >
                            {levelMeta.isForbidden && (
                              <Skull className="h-2.5 w-2.5" />
                            )}
                            {levelMeta.label}
                          </span>

                          <span className="inline-flex items-center gap-1 rounded border border-[#c5a059]/35 bg-black/35 px-2 py-0.5 font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-[#e0c06d]">
                            {spell.category}
                          </span>
                        </div>

                        <h4
                          className={`mt-1.5 truncate font-display text-base font-bold transition-colors ${levelMeta.titleClass}`}
                        >
                          {spell.name}
                        </h4>
                      </div>
                    </div>

                    {/* Selo de Custo */}
                    <div
                      className={`flex shrink-0 flex-col items-center rounded-lg border px-2.5 py-1 text-center font-sans ${
                        hasEnoughResource
                          ? isAbilityPoints
                            ? "border-[#d4af37]/55 bg-[#33220c]/75 text-[#f5dda0]"
                            : "border-sky-400/50 bg-sky-950/70 text-sky-200"
                          : "border-red-700/60 bg-red-950/60 text-red-200"
                      }`}
                    >
                      <span className="text-sm font-bold leading-none tabular-nums">
                        {spell.manaCost}
                      </span>
                      <span className="mt-0.5 text-[9px] uppercase tracking-wider opacity-85">
                        {resourceShort}
                      </span>
                    </div>
                  </div>

                  {/* Resumo rápido de propriedades */}
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-sans text-[11px] text-parchment-dim">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#c5a059]" />
                      {spell.castingTime}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Compass className="h-3 w-3 text-[#c5a059]" />
                      {spell.range}
                    </span>
                    <span className="inline-flex items-center gap-1 opacity-80">
                      • {levelMeta.epithet}
                    </span>
                  </div>

                  {spell.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-parchment-muted">
                      {spell.description}
                    </p>
                  )}
                </div>

                {/* Rodapé do Card: Aviso + Botão Conjurar */}
                <div
                  className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setInspectSpell(spell)}
                    className="font-sans text-xs text-[#c5a059] underline-offset-4 hover:text-[#f0cf6b] hover:underline"
                  >
                    Abrir pergaminho
                  </button>

                  <div className="flex items-center gap-2">
                    {!hasEnoughResource && (
                      <span className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-amber-300/90">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {isAbilityPoints
                          ? "PA insuficientes"
                          : "Mana insuficiente"}
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={!hasEnoughResource || isCasting}
                      onClick={() => void onCastSpell(spell)}
                      title={
                        hasEnoughResource
                          ? `Conjurar ${spell.name} (-${spell.manaCost} ${resourceLabel})`
                          : `${resourceLabel} insuficiente`
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-display text-xs font-semibold tracking-wide transition-all ${
                        hasEnoughResource
                          ? `${levelMeta.castButtonClass} active:scale-95`
                          : "cursor-not-allowed border-[#8c734b]/30 bg-[#1a1c19]/80 text-parchment-dim opacity-60"
                      }`}
                    >
                      {levelMeta.isForbidden ? (
                        <Skull className="h-3.5 w-3.5" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {isCasting ? "Conjurando..." : "Conjurar"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal: Visualização Completa do Pergaminho da Magia */}
      {activeInspectSpell &&
        (() => {
          const inspectLevelKey = activeInspectSpell.spellLevel ?? "NIVEL_1";
          const inspectMeta = SPELL_LEVEL_META[inspectLevelKey];

          return (
            <div
              role="dialog"
              aria-modal="true"
              onClick={() => setInspectSpell(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className={`relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border p-6 shadow-grimoire sm:p-7 ${inspectMeta.modalClass}`}
              >
                <CornerFiligree className={inspectMeta.filigreeClass} />

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <SpellVisualEmblem
                      key={`inspect-${activeInspectSpell.id}-${activeInspectSpell.iconImageUrl ?? activeInspectSpell.iconName ?? "def"}`}
                      iconName={activeInspectSpell.iconName}
                      iconImageUrl={activeInspectSpell.iconImageUrl}
                      levelKey={inspectLevelKey}
                      size="lg"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-display text-[11px] font-bold uppercase tracking-[0.16em] ${inspectMeta.badgeClass}`}
                        >
                          {inspectMeta.isForbidden && (
                            <Skull className="h-3 w-3" />
                          )}
                          {inspectMeta.label}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#d4af37]/50 bg-black/40 px-2.5 py-0.5 font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e8c973]">
                          <ScrollText className="h-3 w-3" />
                          {activeInspectSpell.category}
                        </span>
                      </div>
                      <h3
                        className={`mt-2 font-display text-2xl font-bold ${inspectMeta.titleClass}`}
                      >
                        {activeInspectSpell.name}
                      </h3>
                      <p className="font-sans text-xs text-parchment-dim">
                        {inspectMeta.epithet}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setInspectSpell(null)}
                    className="rounded-lg p-1 text-parchment-muted hover:bg-white/10 hover:text-parchment-ivory"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {inspectMeta.isForbidden && (
                  <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/60 bg-red-950/55 px-3 py-2 font-sans text-xs text-red-200">
                    <Skull className="h-4 w-4 shrink-0 text-red-400" />
                    <span>
                      <strong>Selo de Magia Proibida:</strong> conjuração de
                      alto risco arcano sujeita às consequências do Mestre.
                    </span>
                  </div>
                )}

                <RuneDivider label="Atributos Arcanos" />

                <div className="grid grid-cols-2 gap-2.5 font-sans text-xs sm:grid-cols-4">
                  <div className="rounded-lg border border-sky-500/35 bg-sky-950/35 p-2.5">
                    <p className="text-[10px] uppercase tracking-wider text-sky-300/80">
                      Custo
                    </p>
                    <p className="mt-1 font-bold tabular-nums text-sky-100">
                      {activeInspectSpell.manaCost} {resourceShort}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#8c734b]/35 bg-black/35 p-2.5">
                    <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#c5a059]">
                      <Clock className="h-3 w-3" /> Conjuração
                    </p>
                    <p className="mt-1 font-semibold text-parchment-ivory">
                      {activeInspectSpell.castingTime}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#8c734b]/35 bg-black/35 p-2.5">
                    <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#c5a059]">
                      <Compass className="h-3 w-3" /> Alcance
                    </p>
                    <p className="mt-1 font-semibold text-parchment-ivory">
                      {activeInspectSpell.range}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#8c734b]/35 bg-black/35 p-2.5">
                    <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#c5a059]">
                      <Hourglass className="h-3 w-3" /> Duração
                    </p>
                    <p className="mt-1 font-semibold text-parchment-ivory">
                      {activeInspectSpell.duration}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-[#8c734b]/35 bg-black/35 p-4">
                  <h4 className="mb-1.5 font-display text-xs uppercase tracking-[0.18em] text-[#c5a059]">
                    Descrição e Efeito
                  </h4>
                  <p className="whitespace-pre-line text-base leading-relaxed text-parchment-ivory">
                    {activeInspectSpell.description ||
                      "Sem descrição registrada."}
                  </p>
                </div>

                {activeInspectSpell.damageOrEffect && (
                  <div className="mt-3 rounded-xl border border-[#d4af37]/45 bg-[#241d11]/75 p-3.5">
                    <h4 className="mb-1 flex items-center gap-1.5 font-display text-xs uppercase tracking-[0.16em] text-[#e6c366]">
                      <Flame className="h-3.5 w-3.5" />
                      Dano ou Efeito Adicional
                    </h4>
                    <p className="font-sans text-sm text-[#f5e7c4]">
                      {activeInspectSpell.damageOrEffect}
                    </p>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(activeInspectSpell)}
                      className="grimoire-btn-ghost text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const idToDelete = activeInspectSpell.id;
                        setInspectSpell(null);
                        await onDeleteSpell(idToDelete);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-800/50 bg-red-950/45 px-3 py-1.5 text-xs text-red-200 transition-colors hover:bg-red-900/60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Excluir
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {manaCurrent < activeInspectSpell.manaCost && (
                      <span className="font-sans text-xs font-medium text-amber-300">
                        {resourceLabel} insuficiente ({manaCurrent}/
                        {activeInspectSpell.manaCost})
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={
                        manaCurrent < activeInspectSpell.manaCost ||
                        castingSpellId === activeInspectSpell.id
                      }
                      onClick={() => void onCastSpell(activeInspectSpell)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-display text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-45 ${inspectMeta.castButtonClass}`}
                    >
                      {inspectMeta.isForbidden ? (
                        <Skull className="h-4 w-4" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                      Conjurar (-{activeInspectSpell.manaCost} {resourceShort})
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Modal Criar / Editar Magia */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setFormOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="parchment-scroll relative max-h-[92vh] w-full max-w-2xl overflow-y-auto p-6"
          >
            <CornerFiligree className={formLevelMeta.filigreeClass} />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#f4e8cd]">
                {editingSpell ? "Revisar Pergaminho" : "Inscrever Nova Magia"}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded p-1 text-parchment-muted hover:text-parchment-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <RuneDivider />

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Nome & Escola */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Nome da Magia *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex.: Névoa Esmeralda"
                    className="grimoire-input font-sans text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Escola / Categoria *
                  </label>
                  <input
                    type="text"
                    required
                    list="spell-categories-list"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Ex.: Evocação, Druidismo..."
                    className="grimoire-input font-sans text-sm"
                  />
                  <datalist id="spell-categories-list">
                    {SPELL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>
              </div>

              {/* Classificação de Nível (Nível 1 a 10 + Magia Proibida) */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Nível / Classificação Arcana *
                  </label>
                  <span className="font-sans text-[11px] text-parchment-dim">
                    {formLevelMeta.epithet}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {SPELL_LEVEL_ORDER.map((lv) => {
                    const meta = SPELL_LEVEL_META[lv];
                    const selected = spellLevel === lv;
                    return (
                      <button
                        key={lv}
                        type="button"
                        onClick={() => setSpellLevel(lv)}
                        className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 font-display text-[11px] font-semibold transition-all ${
                          meta.isForbidden ? "col-span-3 sm:col-span-2" : ""
                        } ${
                          selected
                            ? `${meta.badgeClass} ring-2 ring-white/40`
                            : "border-[#8c734b]/35 bg-[#0f1612]/90 text-parchment-muted hover:border-[#c5a059]/65 hover:text-parchment-ivory"
                        }`}
                      >
                        {meta.isForbidden && <Skull className="h-3 w-3" />}
                        {meta.isForbidden ? "Magia Proibida" : meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Seletor de Ícone / Imagem Personalizada da Magia */}
              <div className="rounded-xl border border-[#8c734b]/40 bg-[#0e1511]/85 p-3.5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <SpellVisualEmblem
                      key={`preview-${visualMode}-${iconImageUrl ?? iconName}`}
                      iconName={visualMode === "icon" ? iconName : null}
                      iconImageUrl={
                        visualMode === "image" ? iconImageUrl : null
                      }
                      levelKey={spellLevel}
                      size="md"
                    />
                    <div>
                      <p className="font-display text-xs font-semibold uppercase tracking-wider text-[#e6c670]">
                        Ícone ou Imagem da Magia
                      </p>
                      <p className="font-sans text-[11px] text-parchment-dim">
                        Exibido no slot com a moldura de {formLevelMeta.label}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#8c734b]/35 bg-[#0a100d] p-0.5 font-sans text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setVisualMode("icon");
                        setImageError(null);
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors ${
                        visualMode === "icon"
                          ? "bg-[#243427] text-[#f5dda0]"
                          : "text-parchment-muted hover:text-parchment-ivory"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Ícones
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVisualMode("image");
                        setImageError(null);
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors ${
                        visualMode === "image"
                          ? "bg-[#243427] text-[#f5dda0]"
                          : "text-parchment-muted hover:text-parchment-ivory"
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      Imagem
                    </button>
                  </div>
                </div>

                {visualMode === "icon" ? (
                  <div className="mt-3 grid grid-cols-5 gap-1.5 sm:grid-cols-8">
                    {SPELL_ICON_LIBRARY.map((opt) => {
                      const IconComp = opt.icon;
                      const active = iconName === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.label}
                          onClick={() => setIconName(opt.id)}
                          className={`flex flex-col items-center justify-center gap-1 rounded-lg border p-2 transition-all ${
                            active
                              ? `${formLevelMeta.iconFrameClass} ring-1 ring-white/40`
                              : "border-[#8c734b]/30 bg-[#121a15] text-parchment-muted hover:border-[#c5a059]/65 hover:text-parchment-ivory"
                          }`}
                        >
                          <IconComp className="h-4 w-4" />
                          <span className="max-w-full truncate font-sans text-[9px]">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    {imageError && (
                      <div className="flex items-center gap-2 rounded-lg border border-red-700/60 bg-red-950/55 px-3 py-1.5 font-sans text-xs text-red-200">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                        <span>{imageError}</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) =>
                          void handleSpellImageUpload(e.target.files?.[0])
                        }
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={processingImage}
                        onClick={() => fileInputRef.current?.click()}
                        className="grimoire-btn-primary py-1.5 text-xs"
                      >
                        {processingImage ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Otimizando...
                          </>
                        ) : (
                          <>
                            <Upload className="h-3.5 w-3.5" />
                            Enviar Imagem
                          </>
                        )}
                      </button>

                      {iconImageUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setIconImageUrl(null);
                            setExternalImageUrl("");
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-800/50 bg-red-950/45 px-2.5 py-1.5 font-sans text-xs text-red-200 hover:bg-red-900/60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remover
                        </button>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Link2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8c734b]" />
                        <input
                          type="url"
                          value={externalImageUrl}
                          onChange={(e) => setExternalImageUrl(e.target.value)}
                          placeholder="Ou cole a URL direta (https://...)"
                          className="grimoire-input py-1.5 pl-8 font-sans text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleApplyExternalImageUrl}
                        className="grimoire-btn-ghost shrink-0 text-xs"
                      >
                        Aplicar
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Atributos da Conjuração */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-sky-300">
                    Custo ({resourceShort}) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={manaCost}
                    onChange={(e) => setManaCost(e.target.value)}
                    className="grimoire-input text-center font-sans text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Conjuração
                  </label>
                  <input
                    type="text"
                    value={castingTime}
                    onChange={(e) => setCastingTime(e.target.value)}
                    placeholder="1 ação"
                    className="grimoire-input font-sans text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Alcance
                  </label>
                  <input
                    type="text"
                    value={range}
                    onChange={(e) => setRange(e.target.value)}
                    placeholder="18 metros"
                    className="grimoire-input font-sans text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Duração
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="Instantânea"
                    className="grimoire-input font-sans text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Descrição e Efeito
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descreva os efeitos mágicos, área, testes de resistência..."
                  className="grimoire-input resize-none font-sans text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Dano ou Efeito Adicional (opcional)
                </label>
                <input
                  type="text"
                  value={damageOrEffect}
                  onChange={(e) => setDamageOrEffect(e.target.value)}
                  placeholder="Ex.: 3d6 de dano radiante + ilumina o alvo"
                  className="grimoire-input font-sans text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="grimoire-btn-ghost"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting || processingImage}
                  className="grimoire-btn-gold"
                >
                  {editingSpell ? "Salvar Pergaminho" : "Inscrever no Grimório"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
