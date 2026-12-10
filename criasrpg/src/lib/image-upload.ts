const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface CompressOptions {
  maxDimension: number;
  squareCrop?: boolean;
  quality?: number;
}

export function validateImageFile(file: File): string | null {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Formato não suportado. Envie uma imagem JPG, PNG ou WebP.";
  }
  if (file.size > MAX_FILE_BYTES) {
    return "A imagem excede o limite de 5 MB. Escolha um arquivo menor.";
  }
  return null;
}

export async function compressImageFileToDataUrl(
  file: File,
  options: CompressOptions
): Promise<string> {
  const { maxDimension, squareCrop = false, quality = 0.82 } = options;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () =>
      reject(new Error("Falha ao ler o arquivo selecionado."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () =>
        reject(new Error("O arquivo não pôde ser decodificado como imagem."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas indisponível no navegador."));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        if (squareCrop) {
          const side = Math.min(img.width, img.height);
          const sx = (img.width - side) / 2;
          const sy = (img.height - side) / 2;
          const outputSize = Math.min(maxDimension, side);
          canvas.width = outputSize;
          canvas.height = outputSize;
          ctx.drawImage(img, sx, sy, side, side, 0, 0, outputSize, outputSize);
        } else {
          const scale = Math.min(
            1,
            maxDimension / Math.max(img.width, img.height)
          );
          const outW = Math.max(1, Math.round(img.width * scale));
          const outH = Math.max(1, Math.round(img.height * scale));
          canvas.width = outW;
          canvas.height = outH;
          ctx.drawImage(img, 0, 0, outW, outH);
        }

        let dataUrl = canvas.toDataURL("image/webp", quality);
        if (!dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
