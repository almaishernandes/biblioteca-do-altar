import * as pdfjsLib from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

export async function gerarCapaDoPdf(file: File): Promise<File> {
  const bytes = await file.arrayBuffer()
  const documento = await pdfjsLib.getDocument({ data: bytes }).promise
  const pagina = await documento.getPage(1)

  const escala = 2
  const viewport = pagina.getViewport({ scale: escala })

  const canvas = document.createElement('canvas')
  canvas.width = viewport.width
  canvas.height = viewport.height
  const contexto = canvas.getContext('2d')
  if (!contexto) throw new Error('Não foi possível criar o canvas da capa')

  await pagina.render({ canvas, canvasContext: contexto, viewport }).promise

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.85)
  )
  if (!blob) throw new Error('Não foi possível gerar a imagem da capa')

  return new File([blob], file.name.replace(/\.pdf$/i, '.jpg'), { type: 'image/jpeg' })
}
