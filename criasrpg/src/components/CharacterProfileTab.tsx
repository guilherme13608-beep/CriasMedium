"use client";

import React, { useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Edit3,
  Feather,
  Image as ImageIcon,
  Link2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import type { CharacterFullDTO, CharacterTraitDTO } from "@/types/rpg";
import {
  TRAIT_CATEGORIES,
  TRAIT_CATEGORY_STYLES,
} from "@/lib/rpg-catalog";
import {
  compressImageFileToDataUrl,
  validateImageFile,
} from "@/lib/image-upload";
import { CornerFiligree, RuneDivider } from "@/components/RuneOrnaments";

interface CharacterProfileTabProps {
  character: CharacterFullDTO;
  onDescriptionChange: (description: string) => void;
  onSaveProfileImage: (profileImageUrl: string | null) => Promise<void>;
  onAddTrait: (data: {
    title: string;
    category: string;
    description: string;
  }) => Promise<void>;
  onUpdateTrait: (
    traitId: string,
    data: Partial<{
      title: string;
      category: string;
      description: string;
    }>
  ) => Promise<void>;
  onDeleteTrait: (traitId: string) => Promise<void>;
}

export function CharacterProfileTab({
  character,
  onDescriptionChange,
  onSaveProfileImage,
  onAddTrait,
  onUpdateTrait,
  onDeleteTrait,
}: CharacterProfileTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Estado da imagem de destaque do personagem
  const [urlInputOpen, setUrlInputOpen] = useState(false);
  const [externalUrl, setExternalUrl] = useState(
    character.profileImageUrl && !character.profileImageUrl.startsWith("data:")
      ? character.profileImageUrl
      : ""
  );
  const [imageError, setImageError] = useState<string | null>(null);
  const [imgBroken, setImgBroken] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Estado dos Traços do Personagem
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [traitModalOpen, setTraitModalOpen] = useState(false);
  const [editingTrait, setEditingTrait] = useState<CharacterTraitDTO | null>(
    null
  );
  const [traitTitle, setTraitTitle] = useState("");
  const [traitCategory, setTraitCategory] = useState<string>("Personalidade");
  const [traitDesc, setTraitDesc] = useState("");
  const [savingTrait, setSavingTrait] = useState(false);

  const displayedImage = character.profileImageUrl;
  const showImage = Boolean(displayedImage && !imgBroken);

  const visibleTraits =
    selectedCategory === "ALL"
      ? character.traits
      : character.traits.filter((t) => t.category === selectedCategory);

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setImageError(null);
    const err = validateImageFile(file);
    if (err) {
      setImageError(err);
      return;
    }

    setUploadingImage(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxDimension: 640,
        squareCrop: false,
        quality: 0.84,
      });
      setImgBroken(false);
      await onSaveProfileImage(compressed);
      setUrlInputOpen(false);
    } catch (e) {
      setImageError(
        e instanceof Error
          ? e.message
          : "Não foi possível salvar a imagem do personagem."
      );
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSaveExternalUrl() {
    setImageError(null);
    const trimmed = externalUrl.trim();
    if (!trimmed) {
      setImageError("Informe a URL direta de uma imagem (https://...).");
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        setImageError("A URL deve começar com https:// ou http://.");
        return;
      }
    } catch {
      setImageError("Informe uma URL de imagem válida.");
      return;
    }

    setUploadingImage(true);
    try {
      setImgBroken(false);
      await onSaveProfileImage(trimmed);
      setUrlInputOpen(false);
    } catch {
      setImageError("Não foi possível salvar a imagem.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleRemoveImage() {
    setImageError(null);
    setUploadingImage(true);
    try {
      await onSaveProfileImage(null);
      setExternalUrl("");
      setImgBroken(false);
    } catch {
      setImageError("Não foi possível remover a imagem.");
    } finally {
      setUploadingImage(false);
    }
  }

  function openAddTraitModal() {
    setEditingTrait(null);
    setTraitTitle("");
    setTraitCategory("Personalidade");
    setTraitDesc("");
    setTraitModalOpen(true);
  }

  function openEditTraitModal(trait: CharacterTraitDTO) {
    setEditingTrait(trait);
    setTraitTitle(trait.title);
    setTraitCategory(trait.category);
    setTraitDesc(trait.description);
    setTraitModalOpen(true);
  }

  async function handleTraitSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!traitTitle.trim()) return;

    setSavingTrait(true);
    try {
      const payload = {
        title: traitTitle.trim(),
        category: traitCategory.trim() || "Personalidade",
        description: traitDesc.trim(),
      };
      if (editingTrait) {
        await onUpdateTrait(editingTrait.id, payload);
      } else {
        await onAddTrait(payload);
      }
      setTraitModalOpen(false);
    } finally {
      setSavingTrait(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Aba Personagem */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-lg font-bold text-[#f3ead8]">
            Crônica & Retrato do Personagem
          </h3>
          <p className="text-sm text-parchment-muted">
            Ilustração, aparência, história pessoal e traços marcantes de{" "}
            <span className="font-semibold text-[#e6c46a]">
              {character.name}
            </span>
            .
          </p>
        </div>
      </div>

      {/* Layout Principal: Retrato em Destaque + Descrição Editável */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Vitrine de Imagem do Personagem */}
        <section className="relative flex flex-col overflow-hidden rounded-xl border border-[#c5a059]/50 bg-[#0f1914]/90 p-4 shadow-grimoire xl:col-span-5">
          <CornerFiligree className="h-4 w-4 text-[#d4af37]/60" />

          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#d4af37]">
              <ImageIcon className="h-3.5 w-3.5" />
              Ilustração do Personagem
            </span>

            {displayedImage && (
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => void handleRemoveImage()}
                title="Remover ilustração"
                className="inline-flex items-center gap-1 rounded-md border border-red-900/50 bg-red-950/40 px-2 py-0.5 font-sans text-[11px] text-red-200 transition-colors hover:bg-red-900/60 disabled:opacity-50"
              >
                <Trash2 className="h-3 w-3" />
                Remover
              </button>
            )}
          </div>

          {/* Moldura de Arte do Personagem */}
          <div className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-xl border-2 border-[#8c734b]/60 bg-gradient-to-b from-[#17261e] via-[#101a15] to-[#0a110d] shadow-inner">
            {showImage ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={displayedImage!}
                  src={displayedImage!}
                  alt={`Arte de ${character.name}`}
                  onError={() => setImgBroken(true)}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
                />
                <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-bold text-[#faf1dc] drop-shadow">
                      {character.name}
                    </p>
                    <p className="truncate font-sans text-xs text-[#e0c88f]">
                      {character.race} • {character.class}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#d4af37]/70 bg-black/65 px-2.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-[#f3d479]">
                    Nível {character.level}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center px-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#c5a059]/45 bg-[#16241b] text-[#c5a059]/75 shadow-[0_0_24px_rgba(212,175,55,0.14)]">
                  <UserRound className="h-8 w-8" />
                </span>
                <p className="mt-3 font-display text-sm font-semibold text-[#f0e4c8]">
                  Nenhuma ilustração definida
                </p>
                <p className="mt-1 font-sans text-xs leading-relaxed text-parchment-dim">
                  Envie uma arte, retrato de corpo inteiro ou emblema do seu
                  personagem para exibir no grimório.
                </p>
              </div>
            )}

            {uploadingImage && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-xs">
                <Loader2 className="h-7 w-7 animate-spin text-[#d4af37]" />
                <span className="mt-2 font-sans text-xs text-[#f5e7c4]">
                  Salvando ilustração...
                </span>
              </div>
            )}
          </div>

          {imageError && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-700/60 bg-red-950/55 px-3 py-2 font-sans text-xs text-red-200">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
              <span>{imageError}</span>
            </div>
          )}

          {/* Ações de Upload / URL */}
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleFileSelect(e.target.files?.[0])}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingImage}
              onClick={() => fileInputRef.current?.click()}
              className="grimoire-btn-gold flex-1 py-2 text-xs"
            >
              <Upload className="h-3.5 w-3.5" />
              {displayedImage ? "Trocar Imagem" : "Enviar Imagem"}
            </button>
            <button
              type="button"
              disabled={uploadingImage}
              onClick={() => {
                setUrlInputOpen((prev) => !prev);
                setImageError(null);
              }}
              className="grimoire-btn-ghost text-xs"
            >
              <Link2 className="h-3.5 w-3.5" />
              URL
            </button>
          </div>

          {urlInputOpen && (
            <div className="mt-2.5 flex gap-2">
              <input
                type="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://exemplo.com/arte-personagem.webp"
                className="grimoire-input py-1.5 font-sans text-xs"
              />
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => void handleSaveExternalUrl()}
                className="grimoire-btn-primary shrink-0 py-1.5 text-xs"
              >
                Salvar
              </button>
            </div>
          )}

          {/* Placa de Identidade */}
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#8c734b]/30 pt-3 font-sans text-xs">
            <div className="rounded-lg border border-[#8c734b]/25 bg-black/30 px-2.5 py-1.5">
              <span className="block text-[10px] uppercase tracking-wider text-parchment-dim">
                Origem
              </span>
              <span className="font-semibold text-parchment-ivory">
                {character.origin || "—"}
              </span>
            </div>
            <div className="rounded-lg border border-[#8c734b]/25 bg-black/30 px-2.5 py-1.5">
              <span className="block text-[10px] uppercase tracking-wider text-parchment-dim">
                Raça & Classe
              </span>
              <span className="font-semibold text-parchment-ivory">
                {character.race} • {character.class}
              </span>
            </div>
          </div>
        </section>

        {/* Coluna Direita: Descrição do Personagem + Traços */}
        <div className="flex flex-col gap-5 xl:col-span-7">
          {/* Bloco de Descrição do Personagem */}
          <section className="parchment-scroll relative p-5">
            <CornerFiligree className="h-4 w-4" />

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#d4af37]" />
                <h4 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-[#f3ead8]">
                  Descrição do Personagem
                </h4>
              </div>
              <span className="font-sans text-[11px] tabular-nums text-parchment-dim">
                {character.description.length} / 10.000 caracteres • Salvo
                automaticamente
              </span>
            </div>

            <textarea
              rows={8}
              value={character.description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              placeholder="Descreva a aparência física, vestimentas, personalidade, história de origem, objetivos, temores e detalhes marcantes do seu personagem..."
              className="grimoire-input min-h-[190px] resize-y font-serif text-base leading-relaxed text-[#f2ebdc]"
            />
          </section>

          {/* Seção: Traços do Personagem */}
          <section className="rounded-xl border border-[#8c734b]/45 bg-[#101a14]/90 p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <Feather className="h-4 w-4 text-[#d4af37]" />
                  <h4 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-[#f3ead8]">
                    Traços do Personagem
                  </h4>
                  <span className="rounded-full border border-[#c5a059]/45 bg-[#202d22] px-2 py-0.5 font-sans text-[10px] font-bold tabular-nums text-[#f2d478]">
                    {character.traits.length}
                  </span>
                </div>
                <p className="mt-0.5 font-sans text-xs text-parchment-muted">
                  Personalidade, ideais, vínculos, defeitos, marcas físicas e
                  peculiaridades.
                </p>
              </div>

              <button
                type="button"
                onClick={openAddTraitModal}
                className="grimoire-btn-gold shrink-0 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Novo Traço
              </button>
            </div>

            {/* Filtros de Categoria dos Traços */}
            {character.traits.length > 0 && (
              <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-[#8c734b]/25 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("ALL")}
                  className={`rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium transition-all ${
                    selectedCategory === "ALL"
                      ? "border-[#d4af37] bg-[#2a2314] text-[#f5e3b0]"
                      : "border-[#8c734b]/35 bg-[#131d17] text-parchment-muted hover:border-[#c5a059]/60"
                  }`}
                >
                  Todos ({character.traits.length})
                </button>
                {Array.from(
                  new Set(character.traits.map((t) => t.category))
                ).map((cat) => {
                  const active = selectedCategory === cat;
                  const count = character.traits.filter(
                    (t) => t.category === cat
                  ).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(active ? "ALL" : cat)}
                      className={`rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium transition-all ${
                        active
                          ? "border-[#d4af37] bg-[#2a2314] text-[#f5e3b0]"
                          : "border-[#8c734b]/35 bg-[#131d17] text-parchment-muted hover:border-[#c5a059]/60"
                      }`}
                    >
                      {cat} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Lista de Cards de Traços */}
            {visibleTraits.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-[#8c734b]/40 bg-[#0c140f]/75 px-5 py-8 text-center">
                <Sparkles className="mx-auto mb-2 h-8 w-8 text-[#c5a059]/60" />
                <p className="font-display text-sm font-semibold text-[#f3ead8]">
                  {character.traits.length === 0
                    ? "Nenhum traço registrado ainda"
                    : "Nenhum traço nesta categoria"}
                </p>
                <p className="mt-1 font-sans text-xs text-parchment-muted">
                  Adicione traços de personalidade, juramentos, cicatrizes ou
                  manias que dão vida ao personagem.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {visibleTraits.map((trait) => {
                  const catBadge =
                    TRAIT_CATEGORY_STYLES[trait.category] ??
                    "border-[#c5a059]/45 bg-[#231f15] text-[#e6c97a]";

                  return (
                    <article
                      key={trait.id}
                      className="group relative flex flex-col justify-between rounded-xl border border-[#8c734b]/40 bg-gradient-to-br from-[#17231c]/95 via-[#131d17]/95 to-[#0f1612]/95 p-3.5 transition-all hover:border-[#c5a059]/75"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 font-display text-[10px] font-semibold uppercase tracking-[0.14em] ${catBadge}`}
                          >
                            {trait.category}
                          </span>

                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => openEditTraitModal(trait)}
                              title="Editar traço"
                              className="rounded-md p-1 text-parchment-dim transition-colors hover:bg-white/5 hover:text-[#f0cf6b]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void onDeleteTrait(trait.id)}
                              title="Excluir traço"
                              className="rounded-md p-1 text-parchment-dim transition-colors hover:bg-red-950/60 hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <h5 className="mt-2 font-display text-sm font-bold text-[#f4ead5]">
                          {trait.title}
                        </h5>

                        {trait.description && (
                          <p className="mt-1 whitespace-pre-line font-sans text-xs leading-relaxed text-parchment-muted">
                            {trait.description}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Modal Criar / Editar Traço do Personagem */}
      {traitModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setTraitModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="grimoire-panel relative w-full max-w-lg p-6"
          >
            <CornerFiligree />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#f3ead8]">
                {editingTrait
                  ? "Editar Traço do Personagem"
                  : "Novo Traço do Personagem"}
              </h3>
              <button
                type="button"
                onClick={() => setTraitModalOpen(false)}
                className="rounded p-1 text-parchment-muted hover:text-parchment-ivory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <RuneDivider />

            <form onSubmit={handleTraitSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Título do Traço *
                </label>
                <input
                  type="text"
                  required
                  value={traitTitle}
                  onChange={(e) => setTraitTitle(e.target.value)}
                  placeholder="Ex.: Juramento da Árvore-Mãe"
                  className="grimoire-input font-sans text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Categoria
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TRAIT_CATEGORIES.map((cat) => {
                    const selected = traitCategory === cat;
                    const badge =
                      TRAIT_CATEGORY_STYLES[cat] ??
                      "border-[#c5a059]/60 bg-[#231f15] text-[#e6c97a]";
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setTraitCategory(cat)}
                        className={`rounded-full border px-2.5 py-1 font-sans text-xs font-medium transition-all ${
                          selected
                            ? `${badge} ring-1 ring-white/35`
                            : "border-[#8c734b]/35 bg-[#0f1813] text-parchment-muted hover:border-[#c5a059]/65"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-display text-xs uppercase tracking-wider text-[#d4af37]">
                  Descrição
                </label>
                <textarea
                  rows={4}
                  value={traitDesc}
                  onChange={(e) => setTraitDesc(e.target.value)}
                  placeholder="Explique como esse traço se manifesta na narrativa ou nas decisões do personagem..."
                  className="grimoire-input resize-none font-sans text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTraitModalOpen(false)}
                  className="grimoire-btn-ghost"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingTrait}
                  className="grimoire-btn-gold"
                >
                  {editingTrait ? "Salvar Alterações" : "Adicionar Traço"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
