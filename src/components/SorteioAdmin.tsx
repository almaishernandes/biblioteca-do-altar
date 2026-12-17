import { useEffect, useState } from 'react'
import {
  enviarFotoSorteio,
  getSorteio,
  salvarSorteio,
  sorteioPadrao,
  youtubeId,
  type Sorteio,
} from '../lib/sorteioStore'

const campo = 'w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2 mt-1'

/** ISO (UTC) -> valor de <input type="datetime-local"> no horário local */
function paraInputLocal(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

export function SorteioAdmin() {
  const [form, setForm] = useState<Sorteio>(sorteioPadrao)
  const [carregado, setCarregado] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [enviandoFoto, setEnviandoFoto] = useState(false)
  const [msg, setMsg] = useState('')
  const [erro, setErro] = useState('')

  useEffect(() => {
    getSorteio().then((s) => {
      setForm(s)
      setCarregado(true)
    })
  }, [])

  function atualizar<K extends keyof Sorteio>(k: K, v: Sorteio[K]) {
    setForm((f) => ({ ...f, [k]: v }))
    setMsg('')
  }

  async function selecionarFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setErro('')
    setEnviandoFoto(true)
    try {
      atualizar('fotoUrl', await enviarFotoSorteio(file))
    } catch {
      setErro('Falha ao enviar a foto. Verifique sua conexão e tente novamente.')
    } finally {
      setEnviandoFoto(false)
    }
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    setErro('')
    setMsg('')
    setSalvando(true)
    try {
      await salvarSorteio(form)
      setMsg('Salvo! Já aparece no app (a página do sorteio se atualiza sozinha em até 30 segundos).')
    } catch {
      setErro(
        'Não foi possível salvar. Se for a primeira vez, rode o arquivo 0003_sorteio.sql no Supabase (SQL Editor).'
      )
    } finally {
      setSalvando(false)
    }
  }

  const linkInvalido = form.youtubeUrl.trim() !== '' && !youtubeId(form.youtubeUrl)

  if (!carregado) return null

  return (
    <form onSubmit={salvar} className="mb-10 rounded-xl border border-altar-border bg-altar-surface p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold text-altar-gold-light">Sorteio (rifa)</h2>
        <a href="/sorteio" target="_blank" rel="noopener noreferrer" className="text-sm text-altar-muted underline">
          Ver página
        </a>
      </div>

      <label className="block text-sm">
        Título
        <input value={form.titulo} onChange={(e) => atualizar('titulo', e.target.value)} className={campo} />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Data e hora do sorteio
          <input
            type="datetime-local"
            value={paraInputLocal(form.dataHora)}
            onChange={(e) => atualizar('dataHora', e.target.value ? new Date(e.target.value).toISOString() : '')}
            className={campo}
          />
        </label>
        <label className="block text-sm">
          Local (opcional)
          <input
            value={form.local}
            onChange={(e) => atualizar('local', e.target.value)}
            placeholder="Ex.: Salão paroquial"
            className={campo}
          />
        </label>
      </div>

      <label className="block text-sm">
        Texto da página
        <textarea
          value={form.descricao}
          onChange={(e) => atualizar('descricao', e.target.value)}
          rows={3}
          className={campo}
        />
      </label>

      <label className="block text-sm">
        Foto do prêmio
        <input
          type="file"
          accept="image/*"
          onChange={selecionarFoto}
          className={`${campo} text-sm file:mr-3 file:rounded-md file:border-0 file:bg-altar-gold file:text-altar-bg file:px-3 file:py-1.5 file:text-sm`}
        />
      </label>
      {enviandoFoto && <p className="text-xs text-altar-gold-light">Enviando foto…</p>}
      {form.fotoUrl && (
        <div className="flex items-center gap-3">
          <img src={form.fotoUrl} alt="Foto do prêmio" className="h-24 w-24 rounded-lg object-cover border border-altar-border" />
          <button type="button" onClick={() => atualizar('fotoUrl', '')} className="text-sm text-red-500 hover:underline">
            Remover foto
          </button>
        </div>
      )}

      <label className="block text-sm">
        Link da live no YouTube
        <input
          value={form.youtubeUrl}
          onChange={(e) => atualizar('youtubeUrl', e.target.value)}
          placeholder="https://youtube.com/live/..."
          className={campo}
        />
        <span className="mt-1 block text-xs text-altar-muted">
          Agende a live no YouTube e cole aqui o link dela. Depois que a live acaba, o mesmo link vira a gravação.
        </span>
      </label>
      {linkInvalido && <p className="text-xs text-red-500">Esse link não parece ser de um vídeo do YouTube.</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Número sorteado
          <input
            value={form.numeroSorteado}
            onChange={(e) => atualizar('numeroSorteado', e.target.value)}
            inputMode="numeric"
            placeholder="Preencha depois do sorteio"
            className={campo}
          />
        </label>
        <label className="block text-sm">
          Ganhador (opcional)
          <input
            value={form.ganhador}
            onChange={(e) => atualizar('ganhador', e.target.value)}
            placeholder="Ex.: Maria S."
            className={campo}
          />
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.mostrarNaInicial}
          onChange={(e) => atualizar('mostrarNaInicial', e.target.checked)}
        />
        Mostrar o destaque do sorteio na página inicial
      </label>

      {erro && <p className="text-sm text-red-500">{erro}</p>}
      {msg && <p className="text-sm text-altar-gold-light">{msg}</p>}

      <button
        type="submit"
        disabled={salvando || enviandoFoto || linkInvalido}
        className="w-full rounded-lg bg-altar-gold text-altar-bg py-2 font-semibold hover:opacity-90 disabled:opacity-60"
      >
        {salvando ? 'Salvando…' : 'Salvar sorteio'}
      </button>
    </form>
  )
}
