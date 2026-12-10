"use client";

import React, { useMemo, useState } from "react";
import { Check, Minus, Plus, Search, Sparkles } from "lucide-react";
import type { AttributeKey, CharacterFullDTO, SkillDTO } from "@/types/rpg";
import {
  ATTRIBUTE_META,
  DEFAULT_SKILLS,
  SKILL_GROUP_ORDER,
} from "@/lib/skills-catalog";

interface SkillsTabProps {
  character: CharacterFullDTO;
  onSkillChange: (skillId: string, value: number) => void;
  onSkillToggleAcquired: (skillId: string, acquired: boolean) => void;
}

const DEFAULT_SKILL_ORDER = new Map(
  DEFAULT_SKILLS.map((s, idx) => [s.name, idx])
);

export function SkillsTab({
  character,
  onSkillChange,
  onSkillToggleAcquired,
}: SkillsTabProps) {
  const [query, setQuery] = useState("");
  const [onlyAcquired, setOnlyAcquired] = useState(false);

  const acquiredCount = useMemo(
    () => character.skills.filter((s) => s.acquired).length,
    [character.skills]
  );

  const groupedSkills = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const map = new Map<AttributeKey, SkillDTO[]>();
    for (const key of SKILL_GROUP_ORDER) {
      map.set(key, []);
    }

    for (const skill of character.skills) {
      if (onlyAcquired && !skill.acquired) {
        continue;
      }
      if (normalized && !skill.name.toLowerCase().includes(normalized)) {
        continue;
      }
      const list = map.get(skill.attribute);
      if (list) list.push(skill);
    }

    // Ordenar respeitando a ordem canônica da especificação
    for (const [, list] of map) {
      list.sort((a, b) => {
        const orderA = DEFAULT_SKILL_ORDER.get(a.name) ?? 999;
        const orderB = DEFAULT_SKILL_ORDER.get(b.name) ?? 999;
        if (orderA !== orderB) return orderA - orderB;
        return a.name.localeCompare(b.name, "pt-BR");
      });
    }

    return map;
  }, [character.skills, onlyAcquired, query]);

  const totalVisible = useMemo(() => {
    let count = 0;
    for (const [, list] of groupedSkills) {
      count += list.length;
    }
    return count;
  }, [groupedSkills]);

  return (
    <div className="space-y-5">
      {/* Barra superior da aba Perícias */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-display text-lg font-bold text-[#f3ead8]">
              Perícias de Campo & Sabedoria
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/50 bg-emerald-950/65 px-2.5 py-0.5 font-sans text-[11px] font-semibold text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
              {acquiredCount} / {character.skills.length} adquiridas
            </span>
          </div>
          <p className="mt-0.5 text-sm text-parchment-muted">
            Clique no marcador à esquerda para assinalar perícias adquiridas.
            Todas as perícias sociais pertencem à{" "}
            <span className="font-semibold text-[#d4af37]">Presença (PRE)</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyAcquired((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-sans text-xs font-medium transition-all ${
              onlyAcquired
                ? "border-emerald-400/80 bg-emerald-950/80 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.28)]"
                : "border-[#8c734b]/40 bg-[#121c16]/80 text-parchment-muted hover:border-emerald-500/50 hover:text-emerald-200"
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            Somente Adquiridas
          </button>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c734b]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar perícia..."
              className="grimoire-input py-1.5 pl-9 font-sans text-xs"
            />
          </div>
        </div>
      </div>

      {/* Estado vazio para filtro */}
      {totalVisible === 0 ? (
        <div className="rounded-xl border border-dashed border-[#8c734b]/45 bg-[#0f1813]/70 px-6 py-10 text-center">
          <Sparkles className="mx-auto mb-2.5 h-8 w-8 text-emerald-400/60" />
          <h4 className="font-display text-sm font-semibold text-[#f3ead8]">
            Nenhuma perícia encontrada
          </h4>
          <p className="mt-1 font-sans text-xs text-parchment-muted">
            {onlyAcquired
              ? "Nenhuma perícia foi marcada como adquirida com os filtros atuais."
              : "Tente buscar por outro nome de perícia."}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOnlyAcquired(false);
            }}
            className="grimoire-btn-ghost mt-3 text-xs"
          >
            Mostrar Todas
          </button>
        </div>
      ) : (
        /* Grupos por Atributo */
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {SKILL_GROUP_ORDER.map((attrKey) => {
            const skills = groupedSkills.get(attrKey) ?? [];
            if ((query.trim() || onlyAcquired) && skills.length === 0) {
              return null;
            }

            const meta = ATTRIBUTE_META[attrKey];
            const attrValue = character[meta.field];
            const attrMod = Math.floor((attrValue - 10) / 2);
            const groupAcquiredCount = skills.filter((s) => s.acquired).length;

            return (
              <section
                key={attrKey}
                className={`rounded-xl border border-[#8c734b]/45 bg-[#101a14]/85 p-4 ${
                  attrKey === "PRE" ? "xl:col-span-2" : ""
                }`}
              >
                <div className="mb-3 flex items-center justify-between border-b border-[#8c734b]/30 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded border border-[#c5a059]/60 bg-[#223226] px-2 py-0.5 font-display text-xs font-bold tracking-widest text-[#d4af37]">
                      {meta.code}
                    </span>
                    <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-[#f3ead8]">
                      {meta.label}
                    </h4>
                    {groupAcquiredCount > 0 && (
                      <span className="rounded-full border border-emerald-500/40 bg-emerald-950/60 px-2 py-0.5 font-sans text-[10px] font-semibold text-emerald-300">
                        {groupAcquiredCount}{" "}
                        {groupAcquiredCount === 1 ? "adquirida" : "adquiridas"}
                      </span>
                    )}
                  </div>
                  <span className="font-sans text-xs text-parchment-dim">
                    Atributo:{" "}
                    <strong className="tabular-nums text-[#e6d7b2]">
                      {attrValue} ({attrMod >= 0 ? `+${attrMod}` : attrMod})
                    </strong>
                  </span>
                </div>

                <div
                  className={`grid grid-cols-1 gap-2 ${
                    attrKey === "PRE" ? "sm:grid-cols-2 lg:grid-cols-3" : ""
                  }`}
                >
                  {skills.map((skill) => {
                    const isAcquired = Boolean(skill.acquired);

                    return (
                      <div
                        key={skill.id}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 transition-all ${
                          isAcquired
                            ? "border-emerald-500/55 bg-gradient-to-r from-emerald-950/55 via-[#13261c]/90 to-[#14221a]/90 shadow-[inset_3px_0_0_0_#10b981,0_0_14px_-6px_rgba(16,185,129,0.4)]"
                            : "border-[#8c734b]/25 bg-[#15211a]/80 hover:border-[#c5a059]/55"
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          {/* Marcador Interativo de Perícia Adquirida */}
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isAcquired}
                            aria-label={
                              isAcquired
                                ? `Desmarcar ${skill.name} como adquirida`
                                : `Marcar ${skill.name} como adquirida`
                            }
                            title={
                              isAcquired
                                ? "Perícia adquirida — clique para remover"
                                : "Clique para marcar como adquirida"
                            }
                            onClick={() =>
                              onSkillToggleAcquired(skill.id, !isAcquired)
                            }
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all active:scale-90 ${
                              isAcquired
                                ? "border-emerald-300 bg-emerald-500 text-[#062114] shadow-[0_0_12px_rgba(16,185,129,0.75)]"
                                : "border-[#8c734b]/55 bg-[#0c140f] text-transparent hover:border-emerald-400/75 hover:bg-emerald-950/40"
                            }`}
                          >
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </button>

                          <label
                            htmlFor={`skill-${skill.id}`}
                            className={`min-w-0 flex-1 truncate text-sm font-medium transition-colors ${
                              isAcquired
                                ? "font-semibold text-emerald-100"
                                : "text-parchment-ivory"
                            }`}
                          >
                            {skill.name}
                          </label>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Diminuir ${skill.name}`}
                            onClick={() =>
                              onSkillChange(skill.id, skill.value - 1)
                            }
                            className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/30 bg-[#0d1611] text-parchment-muted transition-colors hover:border-[#c5a059] hover:text-parchment-ivory"
                          >
                            <Minus className="h-3 w-3" />
                          </button>

                          <input
                            id={`skill-${skill.id}`}
                            type="number"
                            value={skill.value}
                            onChange={(e) => {
                              const num = Number(e.target.value);
                              if (!Number.isNaN(num)) {
                                onSkillChange(
                                  skill.id,
                                  Math.max(-50, Math.min(999, num))
                                );
                              }
                            }}
                            className={`h-7 w-12 rounded border bg-[#0a120d] text-center font-sans text-sm font-bold tabular-nums focus:outline-none ${
                              isAcquired
                                ? "border-emerald-500/60 text-emerald-200 focus:border-emerald-300"
                                : "border-[#8c734b]/50 text-[#f2dfaa] focus:border-[#d4af37]"
                            }`}
                          />

                          <button
                            type="button"
                            aria-label={`Aumentar ${skill.name}`}
                            onClick={() =>
                              onSkillChange(skill.id, skill.value + 1)
                            }
                            className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/30 bg-[#0d1611] text-parchment-muted transition-colors hover:border-[#c5a059] hover:text-parchment-ivory"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
