import { z } from "zod";

export const itemRaritySchema = z.enum([
  "COMUM",
  "INCOMUM",
  "RARO",
  "LENDARIO",
  "MITICO",
  "DIVINO",
  "ANCESTRAL",
  "RELIQUIA",
  "INOMINAVEL",
  "DESCONHECIDO",
]);

export const spellLevelSchema = z.enum([
  "NIVEL_1",
  "NIVEL_2",
  "NIVEL_3",
  "NIVEL_4",
  "NIVEL_5",
  "NIVEL_6",
  "NIVEL_7",
  "NIVEL_8",
  "NIVEL_9",
  "NIVEL_10",
  "MAGIA_PROIBIDA",
]);

export function createImageUrlSchema(maxBase64Length = 750_000) {
  return z
    .string()
    .trim()
    .nullable()
    .refine(
      (val) => {
        if (val === null || val === "") return true;
        if (
          /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(val)
        ) {
          return val.length <= maxBase64Length;
        }
        try {
          const parsed = new URL(val);
          return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
          return false;
        }
      },
      {
        message:
          "Formato de imagem inválido ou arquivo muito grande. Use JPG, PNG, WebP (comprimido) ou uma URL válida.",
      }
    );
}
