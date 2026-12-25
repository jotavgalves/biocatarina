/** Corta pelo centro, reduz para o tamanho pedido e devolve um JPEG. */
export async function preparePhoto(file, width, height) {
  const source = await createImageBitmap(file).catch(() => { throw new Error("Este arquivo não abriu. Use uma foto JPG, PNG ou WebP."); });
  const scale = Math.max(width / source.width, height / source.height);
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const [w, h] = [source.width * scale, source.height * scale];
  const context = canvas.getContext("2d");
  context.fillStyle = "#561925";
  context.fillRect(0, 0, width, height);
  context.drawImage(source, (width - w) / 2, (height - h) / 2, w, h);
  return new Promise((resolve) => { canvas.toBlob(resolve, "image/jpeg", 0.85); });
}
