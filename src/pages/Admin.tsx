import { useEffect, useState } from 'react'
import type { Livro } from '../data/livros'
import {
  enviarArquivo,
  enviarCapa,
  getLivros,
  removerLivro,
  salvarLivro,
  salvarOrdem,
} from '../lib/livrosStore'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { gerarCapaDoPdf } from '../lib/capaDoPdf'
import { SorteioAdmin } from '../components/SorteioAdmin'

const LIVRO_VAZIO: Livro = {
  slug: '',
  titulo: '',
  subtitulo: '',
  categoria: '',
  descricaoCurta: '',
  icone: '📖',
  disponivel: true,
  externalUrl: '',
  capaUrl: '',
}

function slugify(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function Admin() {
  const [sessaoCarregada, setSessaoCarregada] = useState(false)
  const [logado, setLogado] = useState(false)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [entrando, setEntrando] = useState(false)
  const [livros, setLivros] = useState<Livro[]>([])
  const [editando, setEditando] = useState<Livro | null>(null)

  useEffect(() => {
    if (!supabase) {
      setSessaoCarregada(true)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setLogado(!!data.session)
      setSessaoCarregada(true)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setLogado(!!session)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (logado) carregarLivros()
  }, [logado])

  async function carregarLivros() {
    setLivros(await getLivros())
  }

  async function entrar(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setErro('')
    setEntrando(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    setEntrando(false)
    if (error) setErro('E-mail ou senha incorretos.')
  }

  async function sair() {
    await supabase?.auth.signOut()
  }

  async function salvarEdicao(livro: Livro) {
    const ordem = livros.findIndex((l) => l.slug === livro.slug)
    await salvarLivro(livro, ordem === -1 ? livros.length : ordem)
    setEditando(null)
    await carregarLivros()
  }

  async function remover(slug: string) {
    if (!confirm('Remover este livro da lista?')) return
    await removerLivro(slug)
    await carregarLivros()
  }

  async function moverOrdem(index: number, direcao: -1 | 1) {
    const novoIndex = index + direcao
    if (novoIndex < 0 || novoIndex >= livros.length) return
    const nova = [...livros]
    ;[nova[index], nova[novoIndex]] = [nova[novoIndex], nova[index]]
    setLivros(nova)
    await salvarOrdem(nova)
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-sm text-altar-muted">
        Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.
      </div>
    )
  }

  if (!sessaoCarregada) return null

  if (!logado) {
    return (
      <div className="max-w-sm mx-auto px-4 py-20">
        <h1 className="text-xl font-bold text-altar-gold-light mb-4">Admin da Biblioteca</h1>
        <form onSubmit={entrar} className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-mail"
            className="w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2"
            autoFocus
          />
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Senha"
            className="w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2"
          />
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <button
            type="submit"
            disabled={entrando}
            className="w-full rounded-lg bg-altar-gold text-altar-bg py-2 font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {entrando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-altar-gold-light">Admin da Biblioteca</h1>
        <button onClick={sair} className="text-sm text-altar-muted hover:underline">
          Sair
        </button>
      </div>

      <div className="mb-6 rounded-lg border border-altar-gold bg-altar-surface p-4 text-sm text-altar-gold-light">
        Publicação ao vivo: o que você salvar aqui já aparece no site na hora, sem precisar
        exportar código nem publicar nada.
      </div>

      <SorteioAdmin />

      <div className="flex justify-between items-center mb-3">
        <h2 className="font-semibold text-altar-gold-light">Livros ({livros.length})</h2>
        <button
          onClick={() => setEditando({ ...LIVRO_VAZIO })}
          className="text-sm rounded-lg bg-altar-gold text-altar-bg px-3 py-1.5 font-semibold hover:opacity-90"
        >
          + Novo livro
        </button>
      </div>

      <div className="space-y-2">
        {livros.map((livro, index) => (
          <div
            key={livro.slug}
            className="flex items-center gap-3 rounded-xl border border-altar-border bg-altar-surface p-3"
          >
            {livro.capaUrl ? (
              <img
                src={livro.capaUrl}
                alt=""
                className="w-9 h-12 object-cover rounded shrink-0"
              />
            ) : (
              <span className="text-2xl shrink-0">{livro.icone}</span>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-altar-gold-light truncate">{livro.titulo}</p>
              <p className="text-xs text-altar-muted truncate">
                {livro.categoria} · {livro.slug}
                {!livro.disponivel && ' · oculto (Em breve)'}
              </p>
            </div>
            <button
              onClick={() => moverOrdem(index, -1)}
              disabled={index === 0}
              className="text-altar-muted hover:text-altar-gold-light disabled:opacity-30"
              title="Mover para cima"
            >
              ↑
            </button>
            <button
              onClick={() => moverOrdem(index, 1)}
              disabled={index === livros.length - 1}
              className="text-altar-muted hover:text-altar-gold-light disabled:opacity-30"
              title="Mover para baixo"
            >
              ↓
            </button>
            <button
              onClick={() => setEditando(livro)}
              className="text-sm font-semibold text-altar-gold-light hover:underline"
            >
              Editar
            </button>
            <button
              onClick={() => remover(livro.slug)}
              className="text-sm font-semibold text-red-600 hover:underline"
            >
              Remover
            </button>
          </div>
        ))}
      </div>

      {editando && (
        <FormularioLivro
          livro={editando}
          onSalvar={salvarEdicao}
          onCancelar={() => setEditando(null)}
        />
      )}
    </div>
  )
}

function FormularioLivro({
  livro,
  onSalvar,
  onCancelar,
}: {
  livro: Livro
  onSalvar: (livro: Livro) => void
  onCancelar: () => void
}) {
  const [form, setForm] = useState(livro)
  const [enviando, setEnviando] = useState(false)
  const [erroUpload, setErroUpload] = useState('')
  const [arquivoNome, setArquivoNome] = useState('')
  const [enviandoCapa, setEnviandoCapa] = useState(false)
  const [erroCapa, setErroCapa] = useState('')
  const [usarPrimeiraPagina, setUsarPrimeiraPagina] = useState(true)
  const [salvando, setSalvando] = useState(false)

  function atualizar<K extends keyof Livro>(campo: K, valor: Livro[K]) {
    setForm((f) => ({ ...f, [campo]: valor }))
  }

  async function selecionarArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setErroUpload('')
    setEnviando(true)
    setArquivoNome(file.name)

    const nomeSemExtensao = file.name.replace(/\.pdf$/i, '')
    const slug = form.slug.trim() || slugify(nomeSemExtensao)

    try {
      const url = await enviarArquivo(file, slug)
      setForm((f) => ({
        ...f,
        titulo: f.titulo || nomeSemExtensao,
        slug,
        externalUrl: url,
      }))

      if (usarPrimeiraPagina) {
        setEnviandoCapa(true)
        try {
          const imagemCapa = await gerarCapaDoPdf(file)
          const urlCapa = await enviarCapa(imagemCapa, slug)
          setForm((f) => ({ ...f, capaUrl: urlCapa }))
        } catch {
          setErroCapa('Não foi possível gerar a capa a partir do PDF.')
        } finally {
          setEnviandoCapa(false)
        }
      }
    } catch {
      setErroUpload('Falha ao enviar o arquivo. Verifique sua conexão e tente novamente.')
    } finally {
      setEnviando(false)
    }
  }

  async function selecionarCapa(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setErroCapa('')
    setEnviandoCapa(true)

    const slug = form.slug.trim() || slugify(form.titulo) || `livro-${Date.now()}`

    try {
      const url = await enviarCapa(file, slug)
      setForm((f) => ({ ...f, capaUrl: url }))
    } catch {
      setErroCapa('Falha ao enviar a imagem. Verifique sua conexão e tente novamente.')
    } finally {
      setEnviandoCapa(false)
    }
  }

  async function submeter(e: React.FormEvent) {
    e.preventDefault()
    setSalvando(true)
    const slug = form.slug.trim() || slugify(form.titulo)
    try {
      await onSalvar({
        ...form,
        slug,
        externalUrl: form.externalUrl?.trim() || undefined,
        capaUrl: form.capaUrl?.trim() || undefined,
      })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <form
        onSubmit={submeter}
        className="bg-altar-surface rounded-xl p-6 w-full max-w-lg space-y-3 max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-lg font-bold text-altar-gold-light">
          {livro.slug ? 'Editar livro' : 'Novo livro'}
        </h2>

        <label className="block text-sm">
          Título
          <input
            required
            value={form.titulo}
            onChange={(e) => atualizar('titulo', e.target.value)}
            className="w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2 mt-1"
          />
        </label>

        <label className="block text-sm">
          Subtítulo
          <input
            value={form.subtitulo}
            onChange={(e) => atualizar('subtitulo', e.target.value)}
            className="w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2 mt-1"
          />
        </label>

        <label className="block text-sm">
          Categoria
          <input
            value={form.categoria}
            onChange={(e) => atualizar('categoria', e.target.value)}
            className="w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2 mt-1"
          />
        </label>

        <label className="block text-sm">
          Descrição curta
          <textarea
            value={form.descricaoCurta}
            onChange={(e) => atualizar('descricaoCurta', e.target.value)}
            className="w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2 mt-1"
            rows={3}
          />
        </label>

        <div className="flex gap-3">
          <label className="block text-sm flex-1">
            Ícone (emoji)
            <input
              value={form.icone}
              onChange={(e) => atualizar('icone', e.target.value)}
              className="w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2 mt-1"
            />
          </label>
          <label className="block text-sm flex-1">
            Slug (opcional)
            <input
              value={form.slug}
              onChange={(e) => atualizar('slug', e.target.value)}
              placeholder="gerado do título"
              className="w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2 mt-1"
            />
          </label>
        </div>

        <label className="block text-sm">
          Capa do livro (imagem, opcional se usar a 1ª página do PDF)
          <input
            type="file"
            accept="image/*"
            onChange={selecionarCapa}
            className="w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2 mt-1 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-altar-gold file:text-altar-bg file:px-3 file:py-1.5 file:text-sm"
          />
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={usarPrimeiraPagina}
            onChange={(e) => setUsarPrimeiraPagina(e.target.checked)}
          />
          Usar a 1ª página do PDF como capa (ao enviar o PDF abaixo)
        </label>

        {enviandoCapa && <p className="text-xs text-altar-gold-light">Gerando/enviando capa…</p>}
        {erroCapa && <p className="text-xs text-red-600">{erroCapa}</p>}
        {form.capaUrl && (
          <img
            src={form.capaUrl}
            alt="Pré-visualização da capa"
            className="w-24 h-32 object-cover rounded-lg border border-altar-border"
          />
        )}

        <label className="block text-sm">
          Selecionar PDF do computador (Explorer)
          <input
            type="file"
            accept="application/pdf"
            onChange={selecionarArquivo}
            className="w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2 mt-1 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-altar-gold file:text-altar-bg file:px-3 file:py-1.5 file:text-sm"
          />
        </label>

        {enviando && <p className="text-xs text-altar-gold-light">Enviando {arquivoNome}…</p>}
        {erroUpload && <p className="text-xs text-red-600">{erroUpload}</p>}
        {!enviando && form.externalUrl && (
          <p className="text-xs text-altar-gold-light break-all">
            Arquivo publicado: <a href={form.externalUrl} target="_blank" rel="noopener noreferrer" className="underline">{form.externalUrl}</a>
          </p>
        )}

        <label className="block text-sm">
          Link externo (opcional — preenchido automaticamente ao enviar um PDF)
          <input
            value={form.externalUrl ?? ''}
            onChange={(e) => atualizar('externalUrl', e.target.value)}
            placeholder="https://..."
            className="w-full rounded-lg border border-altar-border bg-altar-bg-soft px-3 py-2 mt-1"
          />
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.disponivel}
            onChange={(e) => atualizar('disponivel', e.target.checked)}
          />
          Visível no site (desmarcado = aparece como "Em breve")
        </label>

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            disabled={salvando || enviando}
            className="flex-1 rounded-lg bg-altar-gold text-altar-bg py-2 font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {salvando ? 'Salvando…' : 'Salvar'}
          </button>
          <button
            type="button"
            onClick={onCancelar}
            className="flex-1 rounded-lg border border-altar-border py-2 font-semibold hover:bg-altar-bg-soft"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
