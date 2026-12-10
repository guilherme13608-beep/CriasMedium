"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Backpack,
  Coins,
  Edit3,
  GripVertical,
  LayoutGrid,
  List,
  Minus,
  Package,
  Plus,
  Scale,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { InventoryItemDTO, ItemRarityKey } from "@/types/rpg";
import {
  calculateInventoryCapacity,
  ITEM_RARITY_META,
  ITEM_RARITY_ORDER,
} from "@/lib/rpg-catalog";
import { CornerFiligree, RuneDivider } from "@/components/RuneOrnaments";

interface InventoryTabProps {
  items: InventoryItemDTO[];
  goldCoins: number;
  strength: number;
  onGoldChange: (gold: number) => void;
  onAddItem: (data: {
    name: string;
    quantity: number;
    description: string;
    weight: number | null;
    rarity: ItemRarityKey;
  }) => Promise<void>;
  onUpdateItem: (
    itemId: string,
    data: Partial<{
      name: string;
      quantity: number;
      description: string;
      weight: number | null;
      rarity: ItemRarityKey;
    }>
  ) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
  onReorderItems: (reordered: InventoryItemDTO[]) => Promise<void>;
}

type SortMode = "manual" | "rarity_desc" | "name_asc";
type ViewMode = "grid" | "list";

function formatWeight(weight: number): string {
  return weight.toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function InventoryTab({
  items,
  goldCoins,
  strength,
  onGoldChange,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onReorderItems,
}: InventoryTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItemDTO | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [rarityFilter, setRarityFilter] = useState<ItemRarityKey | "ALL">("ALL");
  const [sortMode, setSortMode] = useState<SortMode>("manual");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [formName, setFormName] = useState("");
  const [formQty, setFormQty] = useState("1");
  const [formWeight, setFormWeight] = useState("");
  const [formRarity, setFormRarity] = useState<ItemRarityKey>("COMUM");
  const [formDesc, setFormDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const capacity = useMemo(
    () => calculateInventoryCapacity(strength),
    [strength]
  );

  const occupiedSlots = items.length;
  const availableSlots = Math.max(0, capacity.totalSlots - occupiedSlots);
  const isOverloaded = occupiedSlots > capacity.totalSlots;
  const isFull = occupiedSlots === capacity.totalSlots;
  const capacityPct = Math.min(
    100,
    Math.round((occupiedSlots / Math.max(1, capacity.totalSlots)) * 100)
  );

  const totalWeight = useMemo(() => {
    return items.reduce((acc, item) => {
      if (item.weight === null || Number.isNaN(item.weight)) return acc;
      return acc + item.weight * item.quantity;
    }, 0);
  }, [items]);

  const totalUnits = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  const rarityCounts = useMemo(() => {
    const counts = new Map<ItemRarityKey, number>();
    for (const item of items) {
      const key = item.rarity ?? "COMUM";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [items]);

  const canReorder =
    sortMode === "manual" &&
    rarityFilter === "ALL" &&
    searchQuery.trim() === "";

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = items.filter((item) => {
      if (rarityFilter !== "ALL" && (item.rarity ?? "COMUM") !== rarityFilter) {
        return false;
      }
      if (q) {
        const matchName = item.name.toLowerCase().includes(q);
        const matchDesc = item.description.toLowerCase().includes(q);
        const rarityLabel =
          ITEM_RARITY_META[item.rarity ?? "COMUM"].label.toLowerCase();
        if (!matchName && !matchDesc && !rarityLabel.includes(q)) {
          return false;
        }
      }
      return true;
    });

    if (sortMode === "rarity_desc") {
      list = [...list].sort((a, b) => {
        const rankA = ITEM_RARITY_META[a.rarity ?? "COMUM"].rank;
        const rankB = ITEM_RARITY_META[b.rarity ?? "COMUM"].rank;
        if (rankB !== rankA) return rankB - rankA;
        return a.name.localeCompare(b.name, "pt-BR");
      });
    } else if (sortMode === "name_asc") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    }

    return list;
  }, [items, rarityFilter, searchQuery, sortMode]);

  function adjustGold(delta: number) {
    const next = Math.max(0, Math.min(999999999, goldCoins + delta));
    onGoldChange(next);
  }

  function openAddModal() {
    setEditingItem(null);
    setFormName("");
    setFormQty("1");
    setFormWeight("");
    setFormRarity("COMUM");
    setFormDesc("");
    setModalOpen(true);
  }

  function openEditModal(item: InventoryItemDTO) {
    setEditingItem(item);
    setFormName(item.name);
    setFormQty(String(item.quantity));
    setFormWeight(item.weight !== null ? String(item.weight) : "");
    setFormRarity(item.rarity ?? "COMUM");
    setFormDesc(item.description);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formName.trim()) return;

    const quantity = Math.max(0, parseInt(formQty, 10) || 0);
    const parsedWeight =
      formWeight.trim() === ""
        ? null
        : Math.max(0, Number(formWeight.replace(",", ".")));
    const weight =
      parsedWeight !== null && !Number.isNaN(parsedWeight)
        ? parsedWeight
        : null;

    setSubmitting(true);
    try {
      if (editingItem) {
        await onUpdateItem(editingItem.id, {
          name: formName.trim(),
          quantity,
          description: formDesc.trim(),
          weight,
          rarity: formRarity,
        });
      } else {
        await onAddItem({
          name: formName.trim(),
          quantity,
          description: formDesc.trim(),
          weight,
          rarity: formRarity,
        });
      }
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  function moveItem(index: number, direction: -1 | 1) {
    if (!canReorder) return;
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reindexed = copy.map((it, idx) => ({ ...it, order: idx }));
    void onReorderItems(reindexed);
  }

  function handleDrop(targetId: string) {
    if (!canReorder || !draggedId || draggedId === targetId) return;
    const fromIndex = items.findIndex((i) => i.id === draggedId);
    const toIndex = items.findIndex((i) => i.id === targetId);
    if (fromIndex < 0 || toIndex < 0) return;

    const copy = [...items];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    const reindexed = copy.map((it, idx) => ({ ...it, order: idx }));
    setDraggedId(null);
    void onReorderItems(reindexed);
  }

  const selectedFormRarityMeta = ITEM_RARITY_META[formRarity];

  return (
    <div className="space-y-5">
      {/* Painel Superior: Moedas de Ouro + Capacidade Dinâmica + Carga Total */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Contador de Moedas de Ouro */}
        <section className="relative overflow-hidden rounded-xl border border-[#d4af37]/55 bg-gradient-to-br from-[#271e0d]/95 via-[#18160f]/95 to-[#101511]/95 p-4 shadow-[0_0_24px_-8px_rgba(212,175,55,0.28)] xl:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#f0cf6b]/60 bg-gradient-to-b from-[#5e471a] to-[#36270c] text-[#f7da7c] shadow-[0_0_16px_rgba(212,175,55,0.3)]">
                <Coins className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e6c46a]">
                  Moedas de Ouro
                </p>
                <p className="font-sans text-[11px] text-parchment-dim">
                  Tesouro na bolsa do aventureiro
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                max={999999999}
                aria-label="Quantidade de Moedas de Ouro"
                value={goldCoins}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  onGoldChange(
                    Number.isNaN(parsed)
                      ? 0
                      : Math.max(0, Math.min(999999999, parsed))
                  );
                }}
                className="h-10 w-28 rounded-lg border border-[#d4af37]/60 bg-[#0d120e]/90 px-2.5 text-right font-display text-xl font-bold tabular-nums text-[#fae28c] shadow-inner focus:border-[#f5d87a] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/50"
              />
              <span className="font-display text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                PO
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-[#d4af37]/20 pt-2.5 font-sans text-xs">
            <div className="flex items-center gap-1">
              {[-100, -10, -1].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  disabled={goldCoins === 0}
                  onClick={() => adjustGold(delta)}
                  className="rounded-md border border-red-900/50 bg-[#1f1212]/80 px-2 py-1 font-semibold tabular-nums text-red-200 transition-colors hover:border-red-500/60 hover:bg-red-950/70 disabled:opacity-35"
                >
                  {delta}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              {[1, 10, 100].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => adjustGold(delta)}
                  className="rounded-md border border-[#c5a059]/45 bg-[#241d0f]/85 px-2 py-1 font-semibold tabular-nums text-[#f5dda0] transition-colors hover:border-[#f0cf6b] hover:bg-[#382b12]"
                >
                  +{delta}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Capacidade Dinâmica da Mochila (Base 5 + Bônus de Força) */}
        <section
          className={`relative rounded-xl border p-4 transition-colors xl:col-span-4 ${
            isOverloaded
              ? "border-red-500/75 bg-gradient-to-br from-[#2b1014]/95 via-[#1b1114]/95 to-[#110d0f]/95 shadow-[0_0_22px_-4px_rgba(239,68,68,0.38)]"
              : isFull
                ? "border-amber-400/65 bg-gradient-to-br from-[#261c0f]/95 via-[#181610]/95 to-[#101410]/95"
                : "border-[#8c734b]/45 bg-[#101a14]/90"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                  isOverloaded
                    ? "border-red-400/70 bg-red-950/75 text-red-300"
                    : isFull
                      ? "border-amber-400/65 bg-amber-950/70 text-amber-300"
                      : "border-emerald-500/45 bg-emerald-950/60 text-emerald-300"
                }`}
              >
                {isOverloaded ? (
                  <AlertTriangle className="h-4 w-4" />
                ) : (
                  <Package className="h-4 w-4" />
                )}
              </span>
              <div>
                <p className="font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c5a059]">
                  Capacidade da Mochila
                </p>
                <p className="font-sans text-sm font-bold tabular-nums text-[#f4ecdc]">
                  {occupiedSlots} / {capacity.totalSlots} espaços ocupados
                </p>
              </div>
            </div>

            <span
              className={`rounded-full border px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-wider ${
                isOverloaded
                  ? "border-red-500/75 bg-red-950/85 text-red-200"
                  : isFull
                    ? "border-amber-400/70 bg-amber-950/80 text-amber-200"
                    : "border-emerald-500/45 bg-emerald-950/70 text-emerald-200"
              }`}
            >
              {isOverloaded
                ? `+${occupiedSlots - capacity.totalSlots} acima`
                : isFull
                  ? "Lotada"
                  : `${availableSlots} livres`}
            </span>
          </div>

          {/* Barra de Progresso de Capacidade */}
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full border border-[#8c734b]/35 bg-[#09100c]">
            <div
              style={{ width: `${capacityPct}%` }}
              className={`h-full rounded-full transition-all duration-300 ${
                isOverloaded
                  ? "bg-gradient-to-r from-red-600 via-rose-500 to-red-400"
                  : isFull
                    ? "bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300"
                    : capacityPct >= 75
                      ? "bg-gradient-to-r from-emerald-600 via-amber-400 to-amber-300"
                      : "bg-gradient-to-r from-emerald-700 via-emerald-500 to-teal-300"
              }`}
            />
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-1 font-sans text-[11px] text-parchment-dim">
            <span>
              Base {capacity.baseSlots} + Bônus FOR (
              <strong className="text-[#e6d7b2]">
                +{capacity.strengthBonusSlots}
              </strong>
              )
            </span>
            <span>
              FOR {strength} ({capacity.strengthModifier >= 0 ? `+${capacity.strengthModifier}` : capacity.strengthModifier})
            </span>
          </div>
        </section>

        {/* Resumo de Peso + Botão Adicionar Item */}
        <section className="flex flex-col justify-between gap-3 rounded-xl border border-[#8c734b]/45 bg-[#101a14]/90 p-4 xl:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#c5a059]/50 bg-[#1c2c21] text-[#d4af37]">
                <Scale className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-[11px] uppercase tracking-[0.16em] text-[#c5a059]">
                  Peso Total
                </p>
                <p className="font-sans text-base font-bold tabular-nums text-[#f4ecdc]">
                  {formatWeight(totalWeight)} kg
                </p>
              </div>
            </div>
            <div className="text-right font-sans text-[11px] text-parchment-dim">
              <p className="font-semibold tabular-nums text-parchment-ivory">
                {totalUnits} {totalUnits === 1 ? "un." : "uns."}
              </p>
              <p>em carga</p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="grimoire-btn-gold w-full"
          >
            <Plus className="h-4 w-4" />
            Adicionar Item
          </button>
        </section>
      </div>

      {/* Alerta explícito de Capacidade Cheia / Excedida */}
      {(isOverloaded || isFull) && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 font-sans text-xs ${
            isOverloaded
              ? "border-red-500/65 bg-red-950/50 text-red-100"
              : "border-amber-500/55 bg-amber-950/45 text-amber-100"
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle
              className={`h-4 w-4 shrink-0 ${
                isOverloaded ? "text-red-400" : "text-amber-300"
              }`}
            />
            <span>
              {isOverloaded ? (
                <>
                  <strong>Sobrecarga de Inventário:</strong> você está carregando{" "}
                  <strong>{occupiedSlots - capacity.totalSlots}</strong>{" "}
                  {occupiedSlots - capacity.totalSlots === 1
                    ? "espaço acima"
                    : "espaços acima"}{" "}
                  da sua capacidade atual ({capacity.totalSlots}). Aumente sua{" "}
                  <strong>Força</strong> ou libere itens da mochila.
                </>
              ) : (
                <>
                  <strong>Mochila Cheia:</strong> todos os{" "}
                  <strong>{capacity.totalSlots}</strong> espaços disponíveis
                  estão ocupados.
                </>
              )}
            </span>
          </div>
        </div>
      )}

      {/* Barra de Organização: Busca, Filtro de Raridade, Ordenação e Modo de Exibição */}
      <div className="space-y-3 rounded-xl border border-[#8c734b]/35 bg-[#0e1812]/80 p-3.5">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c734b]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nome, descrição ou raridade..."
              className="grimoire-input py-1.5 pl-9 font-sans text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filtrar por raridade"
              value={rarityFilter}
              onChange={(e) =>
                setRarityFilter(e.target.value as ItemRarityKey | "ALL")
              }
              className="grimoire-input w-auto py-1.5 font-sans text-xs"
            >
              <option value="ALL">Todas as Raridades ({items.length})</option>
              {ITEM_RARITY_ORDER.map((rKey) => {
                const count = rarityCounts.get(rKey) ?? 0;
                return (
                  <option key={rKey} value={rKey}>
                    {ITEM_RARITY_META[rKey].label} ({count})
                  </option>
                );
              })}
            </select>

            <select
              aria-label="Ordenar itens"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="grimoire-input w-auto py-1.5 font-sans text-xs"
            >
              <option value="manual">Ordem Manual</option>
              <option value="rarity_desc">Maior Raridade</option>
              <option value="name_asc">Ordem Alfabética</option>
            </select>

            <div className="flex rounded-lg border border-[#8c734b]/40 bg-[#0b130e] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title="Visualização em Grade"
                aria-label="Visualização em Grade"
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === "grid"
                    ? "bg-[#243629] text-[#f2d478]"
                    : "text-parchment-dim hover:text-parchment-ivory"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                title="Visualização em Lista"
                aria-label="Visualização em Lista"
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === "list"
                    ? "bg-[#243629] text-[#f2d478]"
                    : "text-parchment-dim hover:text-parchment-ivory"
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Filtros Rápidos das Raridades Presentes na Mochila */}
        {rarityCounts.size > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => setRarityFilter("ALL")}
              className={`rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium transition-all ${
                rarityFilter === "ALL"
                  ? "border-[#d4af37] bg-[#2a2314] text-[#f5e3b0]"
                  : "border-[#8c734b]/35 bg-[#121c16] text-parchment-muted hover:border-[#c5a059]/60"
              }`}
            >
              Todos ({items.length})
            </button>
            {ITEM_RARITY_ORDER.filter((key) => (rarityCounts.get(key) ?? 0) > 0).map(
              (key) => {
                const meta = ITEM_RARITY_META[key];
                const active = rarityFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRarityFilter(active ? "ALL" : key)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-semibold transition-all ${
                      active
                        ? `${meta.badgeClass} ring-1 ring-white/30`
                        : "border-[#8c734b]/30 bg-[#121c16]/90 text-parchment-muted hover:border-[#c5a059]/60 hover:text-parchment-ivory"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: meta.dotColor }}
                    />
                    {meta.label} ({rarityCounts.get(key)})
                  </button>
                );
              }
            )}
          </div>
        )}
      </div>

      {/* Lista / Grade de Itens */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#8c734b]/45 bg-[#0f1813]/70 px-6 py-12 text-center">
          <Backpack className="mx-auto mb-3 h-10 w-10 text-[#8c734b]/70" />
          <h4 className="font-display text-base font-semibold text-[#f3ead8]">
            Mochila vazia
          </h4>
          <p className="mt-1 text-sm text-parchment-muted">
            Adicione armas, poções, relíquias ou suprimentos para acompanhar sua
            carga e raridades.
          </p>
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#8c734b]/45 bg-[#0f1813]/70 px-6 py-10 text-center">
          <Search className="mx-auto mb-2.5 h-8 w-8 text-[#8c734b]/70" />
          <h4 className="font-display text-sm font-semibold text-[#f3ead8]">
            Nenhum item encontrado com os filtros atuais
          </h4>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setRarityFilter("ALL");
            }}
            className="grimoire-btn-ghost mt-3 text-xs"
          >
            Limpar Filtros
          </button>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 gap-3.5 md:grid-cols-2"
              : "space-y-2.5"
          }
        >
          {visibleItems.map((item, idx) => {
            const rarityKey = item.rarity ?? "COMUM";
            const rarityMeta = ITEM_RARITY_META[rarityKey];
            const subtotalWeight =
              item.weight !== null ? item.weight * item.quantity : null;

            return (
              <div
                key={item.id}
                draggable={canReorder}
                onDragStart={() => canReorder && setDraggedId(item.id)}
                onDragOver={(e) => canReorder && e.preventDefault()}
                onDrop={() => handleDrop(item.id)}
                onDragEnd={() => setDraggedId(null)}
                className={`group relative flex overflow-hidden rounded-xl border transition-all duration-200 ${
                  rarityMeta.cardClass
                } ${
                  draggedId === item.id ? "scale-[0.98] opacity-60" : ""
                } ${
                  viewMode === "grid"
                    ? "flex-col justify-between p-4 pl-5"
                    : "flex-col gap-3 p-3.5 pl-4 sm:flex-row sm:items-center"
                }`}
              >
                {/* Faixa lateral de raridade */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-1.5 ${rarityMeta.accentBarClass}`}
                />

                {/* Conteúdo Principal */}
                <div
                  className={`flex min-w-0 flex-1 gap-2.5 ${
                    viewMode === "grid" ? "flex-col" : "items-start sm:items-center"
                  }`}
                >
                  {/* Controles de Reordenação (modo manual) */}
                  {canReorder && viewMode === "list" && (
                    <div className="flex items-center gap-1 self-start sm:self-center">
                      <span
                        title="Arraste para reordenar"
                        className="hidden cursor-grab text-[#8c734b]/65 hover:text-[#d4af37] sm:inline-flex"
                      >
                        <GripVertical className="h-4 w-4" />
                      </span>
                      <div className="flex sm:flex-col">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveItem(idx, -1)}
                          aria-label="Mover item para cima"
                          className="rounded p-0.5 text-parchment-dim transition-colors hover:bg-black/30 hover:text-[#d4af37] disabled:opacity-25"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === visibleItems.length - 1}
                          onClick={() => moveItem(idx, 1)}
                          aria-label="Mover item para baixo"
                          className="rounded p-0.5 text-parchment-dim transition-colors hover:bg-black/30 hover:text-[#d4af37] disabled:opacity-25"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.14em] ${rarityMeta.badgeClass}`}
                        >
                          {rarityMeta.rank >= 5 && (
                            <Sparkles className="h-2.5 w-2.5" />
                          )}
                          {rarityMeta.label}
                        </span>

                        {item.weight !== null && (
                          <span className="rounded-full border border-[#8c734b]/35 bg-black/35 px-2 py-0.5 font-sans text-[11px] tabular-nums text-[#d8c494]">
                            {formatWeight(item.weight)} kg/un
                            {subtotalWeight !== null && item.quantity !== 1
                              ? ` • ${formatWeight(subtotalWeight)} kg`
                              : ""}
                          </span>
                        )}
                      </div>

                      {canReorder && viewMode === "grid" && (
                        <div className="flex items-center gap-0.5 opacity-60 transition-opacity group-hover:opacity-100">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveItem(idx, -1)}
                            aria-label="Mover item para cima"
                            className="rounded p-1 text-parchment-dim hover:bg-black/35 hover:text-[#d4af37] disabled:opacity-25"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === visibleItems.length - 1}
                            onClick={() => moveItem(idx, 1)}
                            aria-label="Mover item para baixo"
                            className="rounded p-1 text-parchment-dim hover:bg-black/35 hover:text-[#d4af37] disabled:opacity-25"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>

                    <h4
                      className={`mt-1.5 font-display text-base font-bold leading-snug ${rarityMeta.titleClass}`}
                    >
                      {item.name}
                    </h4>

                    {item.description && (
                      <p className="mt-1 text-sm leading-relaxed text-parchment-muted">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Controles de Quantidade + Ações */}
                <div
                  className={`flex items-center justify-between gap-3 border-t border-white/10 pt-2.5 ${
                    viewMode === "grid"
                      ? "mt-3.5"
                      : "sm:justify-end sm:border-t-0 sm:pt-0"
                  }`}
                >
                  <div className="flex items-center gap-1.5 rounded-lg border border-[#8c734b]/45 bg-black/45 px-2 py-1 font-sans">
                    <button
                      type="button"
                      aria-label={`Diminuir quantidade de ${item.name}`}
                      onClick={() =>
                        void onUpdateItem(item.id, {
                          quantity: Math.max(0, item.quantity - 1),
                        })
                      }
                      className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/35 bg-[#15211a] text-parchment-muted transition-colors hover:border-[#c5a059] hover:text-parchment-ivory"
                    >
                      <Minus className="h-3 w-3" />
                    </button>

                    <span className="min-w-[2.25rem] text-center text-sm font-bold tabular-nums text-[#f2dfaa]">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      aria-label={`Aumentar quantidade de ${item.name}`}
                      onClick={() =>
                        void onUpdateItem(item.id, {
                          quantity: item.quantity + 1,
                        })
                      }
                      className="flex h-6 w-6 items-center justify-center rounded border border-[#8c734b]/35 bg-[#15211a] text-parchment-muted transition-colors hover:border-[#c5a059] hover:text-parchment-ivory"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      title="Editar item"
                      className="rounded-lg border border-transparent p-1.5 text-parchment-muted transition-colors hover:border-[#8c734b]/50 hover:bg-black/35 hover:text-[#e8d198]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteItem(item.id)}
                      title="Remover item"
                      className="rounded-lg border border-transparent p-1.5 text-parchment-dim transition-colors hover:border-red-800/60 hover:bg-red-950/50 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Adicionar / Editar Item */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="grimoire-panel relative max-h-[92vh] w-full max-w-xl overflow-y-auto p-6"
          >
            <CornerFiligree />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#f3ead8]">
                {editingItem ? "Editar Equipamento" : "Novo Item no Inventário"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-parchment-muted hover:text-parchment-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <RuneDivider />

            {!editingItem && occupiedSlots >= capacity.totalSlots && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-500/55 bg-amber-950/45 px-3 py-2 font-sans text-xs text-amber-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>
                  Sua mochila atingiu o limite de{" "}
                  <strong>{capacity.totalSlots} espaços</strong> (atual:{" "}
                  {occupiedSlots}). Você ainda pode registrar o item, mas o
                  personagem ficará em estado de sobrecarga.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Nome do Item *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ex.: Adaga de Obsidiana"
                  className="grimoire-input font-sans text-sm"
                />
              </div>

              {/* Seletor Visual de Raridade (10 Níveis) */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Raridade do Item
                  </label>
                  <span className="font-sans text-[11px] text-parchment-dim">
                    {selectedFormRarityMeta.subtitle}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                  {ITEM_RARITY_ORDER.map((rKey) => {
                    const meta = ITEM_RARITY_META[rKey];
                    const selected = formRarity === rKey;
                    return (
                      <button
                        key={rKey}
                        type="button"
                        onClick={() => setFormRarity(rKey)}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 font-display text-[11px] font-semibold transition-all ${
                          selected
                            ? `${meta.badgeClass} scale-[1.02] ring-2 ring-white/35`
                            : "border-[#8c734b]/35 bg-[#0f1813]/90 text-parchment-muted hover:border-[#c5a059]/65 hover:text-parchment-ivory"
                        }`}
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: meta.dotColor }}
                        />
                        <span className="truncate">{meta.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Pré-visualização ao vivo do estilo da raridade */}
                <div
                  className={`relative mt-2.5 overflow-hidden rounded-lg border px-3.5 py-2.5 pl-4 ${selectedFormRarityMeta.cardClass}`}
                >
                  <span
                    className={`absolute inset-y-0 left-0 w-1.5 ${selectedFormRarityMeta.accentBarClass}`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-display text-xs font-bold ${selectedFormRarityMeta.titleClass}`}
                    >
                      {formName.trim() || "Pré-visualização do Item"}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider ${selectedFormRarityMeta.badgeClass}`}
                    >
                      {selectedFormRarityMeta.label}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Quantidade
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formQty}
                    onChange={(e) => setFormQty(e.target.value)}
                    className="grimoire-input font-sans text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                    Peso Unitário (kg, opcional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={formWeight}
                    onChange={(e) => setFormWeight(e.target.value)}
                    placeholder="Ex.: 0.5"
                    className="grimoire-input font-sans text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Descrição
                </label>
                <textarea
                  rows={3}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Propriedades, efeito ou anotações do item..."
                  className="grimoire-input resize-none font-sans text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="grimoire-btn-ghost"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="grimoire-btn-gold"
                >
                  {editingItem ? "Salvar Alterações" : "Guardar na Mochila"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
