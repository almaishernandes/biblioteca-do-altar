import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Send, Sun } from 'lucide-react'
import {
  ALTURA,
  LARGURA,
  carregarMensagem,
  compartilharCard,
  desenharCard,
  linkWhatsAppTexto,
  type Mensagem,
} from '../lib/bomDia'

// Card "Bom dia" do Evangelho de hoje, mostrado logo abaixo das leituras do dia,
// com envio direto para o WhatsApp (o usuário escolhe a sua Lista de transmissão).
export function BomDiaDoDia() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [msg, setMsg] = useState<Mensagem | null>(null)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    carregarMensagem().then(setMsg).catch(() => setMsg(null))
  }, [])

  useEffect(() => {
    if (msg && canvasRef.current) desenharCard(canvasRef.current, msg)
  }, [msg])

  if (!msg) return null

  async function enviar() {
    const compartilhou = await compartilharCard(canvasRef.current!, msg!)
    if (!compartilhou) {
      // Computador: a imagem foi baixada; abre o WhatsApp com o texto pronto.
      window.open(linkWhatsAppTexto(msg!), '_blank', 'noopener')
      setAviso('Imagem baixada: no WhatsApp, escolha a lista e anexe-a pelo clipe 📎.')
    }
  }

  return (
    <div className="mt-3 rounded-lg bg-white p-3">
      <canvas
        ref={canvasRef}
        width={LARGURA}
        height={ALTURA}
        className="hidden"
      />
      <div>
        <h3 className="flex items-center gap-1 text-sm font-bold text-altar-bg">
          <Sun className="h-4 w-4 text-amber-500" /> Bom dia com o Evangelho do dia
        </h3>
        <p className="mt-1 text-xs italic text-gray-600">“{msg.trecho}” <span className="not-italic font-semibold">({msg.referencia})</span></p>
        <button
          onClick={enviar}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-3 py-2 text-xs font-bold text-white hover:opacity-90"
        >
          <Send className="h-4 w-4" /> Enviar no WhatsApp
        </button>
        <Link
          to="/mensagem-do-dia"
          className="mt-1 block text-center text-[11px] font-semibold text-altar-bg underline hover:text-altar-gold"
        >
          Ver maior · lembrete diário das 7h
        </Link>
        {aviso && <p className="mt-1 text-[11px] text-gray-600">{aviso}</p>}
      </div>
    </div>
  )
}
