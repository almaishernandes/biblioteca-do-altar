// Roda 1x por dia (via GitHub Actions) para buscar o Evangelho do dia e pedir
// à IA uma mensagem curta de "Bom dia" inspirada nele. Escreve o resultado em
// src/data/mensagemEvangelho.json, usado pela página /mensagem-do-dia.

import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Anthropic from '@anthropic-ai/sdk'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_PATH = path.join(__dirname, '..', 'src', 'data', 'mensagemEvangelho.json')

function limparVersiculos(texto) {
  // A API coloca o número do versículo colado na palavra: "28“Que vos parece?"
  return texto.replace(/(^|[\s(])\d{1,3}(?=[“"‘'A-Za-zÀ-ÿ])/g, '$1').replace(/\s+/g, ' ').trim()
}

async function main() {
  const res = await fetch('https://liturgia.up.railway.app/v2/?format=json')
  if (!res.ok) throw new Error(`Falha ao buscar liturgia: ${res.status}`)
  const liturgia = await res.json()
  const [evangelho] = liturgia.leituras?.evangelho ?? []
  if (!evangelho) {
    console.log('Sem Evangelho na resposta. Mantendo arquivo anterior.')
    return
  }

  const texto = limparVersiculos(evangelho.texto)
  const anthropic = new Anthropic()

  const message = await anthropic.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 2000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low' },
    messages: [
      {
        role: 'user',
        content: `Você escreve mensagens curtas de "Bom dia" para serem compartilhadas no WhatsApp por católicos, num card com o Evangelho do dia.

Evangelho de hoje (${liturgia.data}, ${liturgia.liturgia}) — ${evangelho.referencia}:
${texto}

Escreva:
1. "mensagem": uma mensagem de bom dia de 25 a 40 palavras, em português do Brasil, que resuma o ensinamento deste Evangelho e o transforme num desejo/oração para o dia de quem recebe. Tom acolhedor e simples, fiel ao texto, sem inventar fatos. Não comece com "Bom dia" (isso já aparece no card).
2. "versiculo": a frase mais marcante do Evangelho, copiada literalmente do texto acima (no máximo 22 palavras), sem aspas.

Responda APENAS com um JSON válido, sem nenhum texto antes ou depois:
{"mensagem": "...", "versiculo": "..."}`,
      },
    ],
  })

  if (message.stop_reason === 'refusal') {
    console.log('A IA recusou o pedido. Mantendo arquivo anterior.')
    return
  }

  const textoResposta = message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')

  const jsonMatch = textoResposta.match(/\{[\s\S]*\}/)
  const gerado = JSON.parse(jsonMatch ? jsonMatch[0] : textoResposta)
  if (!gerado.mensagem) throw new Error('Resposta da IA sem "mensagem": ' + textoResposta)

  const saida = {
    geradoEm: new Date().toISOString(),
    data: liturgia.data,
    liturgia: liturgia.liturgia,
    cor: liturgia.cor,
    referencia: evangelho.referencia,
    mensagem: gerado.mensagem.trim(),
    versiculo: (gerado.versiculo ?? '').trim(),
  }

  await writeFile(OUT_PATH, JSON.stringify(saida, null, 2) + '\n', 'utf-8')
  console.log(`Mensagem do dia gravada em ${OUT_PATH}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
