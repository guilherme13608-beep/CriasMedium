import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

const updateTraitSchema = z.object({
  title: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().min(1).max(40).optional(),
  description: z.string().trim().max(1500).optional(),
  order: z.coerce.number().int().min(0).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; traitId: string }> }
) {
  const { id, traitId } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = updateTraitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const existing = await prisma.characterTrait.findFirst({
      where: { id: traitId, characterId: id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Traço não encontrado." }, { status: 404 });
    }

    const [trait, updatedChar] = await prisma.$transaction([
      prisma.characterTrait.update({
        where: { id: traitId },
        data: parsed.data,
      }),
      prisma.character.update({
        where: { id },
        data: { updatedAt: new Date() },
        select: { updatedAt: true },
      }),
    ]);

    return NextResponse.json({
      trait: {
        ...trait,
        createdAt: trait.createdAt.toISOString(),
      },
      updatedAt: updatedChar.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Erro ao atualizar traço do personagem:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar traço do personagem." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; traitId: string }> }
) {
  const { id, traitId } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  const existing = await prisma.characterTrait.findFirst({
    where: { id: traitId, characterId: id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Traço não encontrado." }, { status: 404 });
  }

  const [, updatedChar] = await prisma.$transaction([
    prisma.characterTrait.delete({ where: { id: traitId } }),
    prisma.character.update({
      where: { id },
      data: { updatedAt: new Date() },
      select: { updatedAt: true },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    updatedAt: updatedChar.updatedAt.toISOString(),
  });
}
