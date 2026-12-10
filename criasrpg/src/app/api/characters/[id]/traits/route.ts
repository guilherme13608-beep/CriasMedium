import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

const createTraitSchema = z.object({
  title: z.string().trim().min(1, "Informe o título do traço.").max(100),
  category: z.string().trim().min(1).max(40).default("Personalidade"),
  description: z.string().trim().max(1500).default(""),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createTraitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 }
      );
    }

    const lastTrait = await prisma.characterTrait.findFirst({
      where: { characterId: id },
      orderBy: { order: "desc" },
      select: { order: true },
    });

    const [trait, updatedChar] = await prisma.$transaction([
      prisma.characterTrait.create({
        data: {
          characterId: id,
          title: parsed.data.title,
          category: parsed.data.category,
          description: parsed.data.description,
          order: (lastTrait?.order ?? -1) + 1,
        },
      }),
      prisma.character.update({
        where: { id },
        data: { updatedAt: new Date() },
        select: { updatedAt: true },
      }),
    ]);

    return NextResponse.json(
      {
        trait: {
          ...trait,
          createdAt: trait.createdAt.toISOString(),
        },
        updatedAt: updatedChar.updatedAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro ao criar traço do personagem:", error);
    return NextResponse.json(
      { error: "Erro ao registrar traço do personagem." },
      { status: 500 }
    );
  }
}
