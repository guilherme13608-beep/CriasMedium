import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";

const updateSkillSchema = z
  .object({
    value: z.coerce.number().int().min(-50).max(999).optional(),
    acquired: z.boolean().optional(),
  })
  .refine(
    (data) => data.value !== undefined || data.acquired !== undefined,
    { message: "Informe ao menos um campo para atualizar." }
  );

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; skillId: string }> }
) {
  const { id, skillId } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = updateSkillSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Valor de perícia inválido." },
        { status: 400 }
      );
    }

    const existing = await prisma.skill.findFirst({
      where: { id: skillId, characterId: id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Perícia não encontrada." }, { status: 404 });
    }

    const updateData: { value?: number; acquired?: boolean } = {};
    if (parsed.data.value !== undefined) updateData.value = parsed.data.value;
    if (parsed.data.acquired !== undefined)
      updateData.acquired = parsed.data.acquired;

    const [skill, updatedChar] = await prisma.$transaction([
      prisma.skill.update({
        where: { id: skillId },
        data: updateData,
      }),
      prisma.character.update({
        where: { id },
        data: { updatedAt: new Date() },
        select: { updatedAt: true },
      }),
    ]);

    return NextResponse.json({
      skill,
      updatedAt: updatedChar.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Erro ao atualizar perícia:", error);
    return NextResponse.json({ error: "Erro ao salvar perícia." }, { status: 500 });
  }
}
