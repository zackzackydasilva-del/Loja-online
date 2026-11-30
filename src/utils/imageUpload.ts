export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 960,
  quality = 0.76,
  preferredFormat?: 'image/webp' | 'image/jpeg'
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecione um ficheiro de imagem válido (PNG, JPG ou WebP).');
  }
  if (file.type === 'image/svg+xml') {
    throw new Error('Ficheiros SVG não são permitidos por segurança. Use PNG, JPG ou WebP.');
  }

  const outputMime =
    preferredFormat || (file.type === 'image/webp' ? 'image/webp' : 'image/jpeg');

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
      el.src = objectUrl;
    });

    const renderScaled = (targetMaxWidth: number, targetQuality: number): string => {
      const scale = img.naturalWidth > targetMaxWidth ? targetMaxWidth / img.naturalWidth : 1;
      const width = Math.max(1, Math.round(img.naturalWidth * scale));
      const height = Math.max(1, Math.round(img.naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Erro ao processar imagem no navegador.');
      }

      if (outputMime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0, width, height);
      return canvas.toDataURL(outputMime, targetQuality);
    };

    let dataUrl = renderScaled(maxWidth, quality);
    if (dataUrl.length > 480_000) {
      dataUrl = renderScaled(Math.min(maxWidth, 1200), 0.72);
    }
    if (dataUrl.length > 400_000) {
      dataUrl = renderScaled(Math.min(maxWidth, 880), 0.62);
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
