/**
 * Compresión de fotos en el navegador, antes de subirlas.
 *
 * Se reencodea en WebP (JPEG si el navegador no sabe encodear WebP, como
 * Safari), por pasos: se prueba el tamaño grande y, si pesa más de lo
 * buscado, uno más chico.
 *
 * Antes iba a 1600 px del lado largo y se veía pixelada: varias pantallas
 * muestran la foto entera en el celular, que en una pantalla 3× son
 * 1170 × 2532 píxeles reales (una foto horizontal de 1600 × 1200 se estiraba
 * más del doble). Ahora va a 2560 px y con más calidad: ~0,6–1,5 MB por foto
 * (en Storage, no en la base). Con el tope de 30 fotos por Ribbly, una llena
 * pesa 45 MB como mucho; una común, unos 10 MB.
 */

export interface CompressedImage {
  blob: Blob
  width: number
  height: number
  type: 'image/webp' | 'image/jpeg'
}

export interface EncodeStep {
  maxSide: number
  quality: number
}

export interface PhotoProfile {
  /** Se prueban en orden: el primero que pesa menos que `target`. */
  steps: readonly EncodeStep[]
  target: number
}

/** Las fotos de una Ribbly. */
export const FULL_PHOTO: PhotoProfile = {
  steps: [
    { maxSide: 2560, quality: 0.86 },
    { maxSide: 2048, quality: 0.8 },
    { maxSide: 1600, quality: 0.75 },
  ],
  target: 2_500_000,
}

/**
 * El modo prueba guarda las fotos en el navegador (localStorage, ~5 MB en
 * total entre todas): ahí van como antes, más livianas.
 */
export const LIGHT_PHOTO: PhotoProfile = {
  steps: [
    { maxSide: 1600, quality: 0.82 },
    { maxSide: 1200, quality: 0.72 },
  ],
  target: 1_500_000,
}

/**
 * Nunca más que esto: el servidor acepta hasta 4 MiB (MAX_PHOTO_BYTES en
 * src/server/media.ts) y Vercel corta los pedidos de más de 4,5 MB.
 */
export const MAX_UPLOAD_BYTES = 3_800_000

export class ImageError extends Error {
  override name = 'ImageError'
}

/** Medidas para que el lado largo no pase de `max`, sin agrandar nunca. */
export function fitWithin(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height))
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

type Source = { image: CanvasImageSource; width: number; height: number; close(): void }

async function decode(file: Blob): Promise<Source> {
  if (typeof createImageBitmap === 'function') {
    try {
      // Respeta la orientación EXIF (las fotos verticales del celular).
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return {
        image: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      }
    } catch {
      // Algunos navegadores no aceptan opciones o el formato: se prueba con <img>.
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    return { image: img, width: img.naturalWidth, height: img.naturalHeight, close: () => {} }
  } catch {
    throw new ImageError('No pudimos leer esa imagen. Probá con una foto JPG o PNG.')
  } finally {
    // Decodificada (o descartada), el blob URL ya no hace falta.
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

async function encode(source: Source, maxSide: number, quality: number): Promise<CompressedImage> {
  const { width, height } = fitWithin(source.width, source.height, maxSide)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new ImageError('Tu navegador no pudo procesar la foto.')
  // Fondo blanco: un PNG con transparencia no queda negro al pasar a JPEG.
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source.image, 0, 0, width, height)

  const webp = await toBlob(canvas, 'image/webp', quality)
  if (webp && webp.type === 'image/webp') return { blob: webp, width, height, type: 'image/webp' }
  const jpeg = await toBlob(canvas, 'image/jpeg', quality)
  if (!jpeg) throw new ImageError('Tu navegador no pudo procesar la foto.')
  return { blob: jpeg, width, height, type: 'image/jpeg' }
}

export async function compressImage(
  file: Blob,
  profile: PhotoProfile = FULL_PHOTO,
): Promise<CompressedImage> {
  if (file.type && !file.type.startsWith('image/')) {
    throw new ImageError('Ese archivo no es una imagen.')
  }
  const source = await decode(file)
  try {
    let result: CompressedImage | null = null
    for (const step of profile.steps) {
      result = await encode(source, step.maxSide, step.quality)
      if (result.blob.size <= profile.target) break
    }
    if (!result || result.blob.size > MAX_UPLOAD_BYTES) {
      throw new ImageError('Esa foto es demasiado pesada. Probá con otra o sacale una captura.')
    }
    return result
  } finally {
    source.close()
  }
}
