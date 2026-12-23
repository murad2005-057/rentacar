const MAX_SOURCE_BYTES = 15 * 1024 * 1024
const MAX_OUTPUT_BYTES = 1.5 * 1024 * 1024
const SUPPORTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('imageProcessError'))
    }, type, quality)
  })
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('imageProcessError'))
    reader.readAsDataURL(blob)
  })
}

export async function prepareCarImage(file) {
  if (!SUPPORTED_IMAGE_TYPES.has(file?.type)) throw new Error('invalidImage')
  if (file.size > MAX_SOURCE_BYTES) throw new Error('imageTooLarge')

  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('imageProcessError')
  }

  try {
    const canvas = document.createElement('canvas')
    const initialScale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height))
    const qualities = [0.82, 0.7, 0.58]
    for (let scale = initialScale; scale >= initialScale * 0.5; scale *= 0.75) {
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      const context = canvas.getContext('2d')
      if (!context) throw new Error('imageProcessError')
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

      for (const quality of qualities) {
        let blob = await canvasToBlob(canvas, 'image/webp', quality)
        if (blob.type !== 'image/webp') blob = await canvasToBlob(canvas, 'image/jpeg', quality)
        if (blob.size <= MAX_OUTPUT_BYTES) return await blobToDataUrl(blob)
      }
    }
    throw new Error('imageTooLarge')
  } finally {
    bitmap.close()
  }
}
