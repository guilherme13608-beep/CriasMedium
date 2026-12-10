import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedCharacter } from "@/lib/auth-server";
import { createImageUrlSchema } from "@/lib/validation";

const profileImageSchema = z.object({
  profileImageUrl: createImageUrlSchema(1_300_000),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireOwnedCharacter(id);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = profileImageSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Imagem inválida." },
        { status: 400 }
      );
    }

    const cleanUrl =
      parsed.data.profileImageUrl && parsed.data.profileImageUrl.length > 0
        ? parsed.data.profileImageUrl
        : null;

    const updated = await prisma.character.update({
      where: { id },
      data: { profileImageUrl: cleanUrl },
      select: { id: true, profileImageUrl: true, updatedAt: true },
    });

    return NextResponse.json({
      profileImageUrl: updated.profileImageUrl,
      updatedAt: updated.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Erro ao atualizar ilustração do personagem:", error);
    return NextResponse.json(
      { error: "Erro interno ao salvar ilustração do personagem." },
      { status: 500 }
    );
  }
}
