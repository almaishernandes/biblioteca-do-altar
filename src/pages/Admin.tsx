import { useEffect, useState } from 'react'
import type { Livro } from '../data/livros'
import { gerarCodigoFonte, getLivros, hasOverrides, resetLivros, saveLivros } from '../lib/livrosStore'

const SENHA_ADMIN = 'altar2024'
const SESSION_KEY = 'biblioteca-altar:admin-logado'

const LIVRO_VAZIO: Livro = {
  slug: '',
  titulo: '',
  subtitulo: '',
  categoria: '',
  descricaoCurta: '',
  icone: '📖',
  disponivel: true,
  externalUrl: '',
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
  const [logado, setLogado] = useState(() => sessionStorage.getItem(SESSION_KEY) === '1')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [livros, setLivros] = useState<Livro[]>([])
  const [editando, setEditando] = useState<Livro | null>(null)
  const [codigoExportado, setCodigoExportado] = useState('')

  useEffect(() => {
    if (logado) setLivros(getLivros())
  }, [logado])

  function entrar(e: React.FormEvent) {
    e.preventDefault()
    if (senha === SENHA_ADMIN) {
      sessionStorage.setItem(SESSION_KEY, '1')
      setLogado(true)
      setErro('')
    } else {
      setErro('Senha incorreta.')
    }
  }

  function sair() {
    sessionStorage.removeItem(SESSION_KEY)
    setLogado(false)
  }

  function persistir(novaLista: Livro[]) {
    setLivros(novaLista)
    saveLivros(novaLista)
  }

  function salvarEdicao(livro: Livro) {
    const existe = livros.some((l) => l.slug === livro.slug)
    const novaLista = existe
      ? livros.map((l) => (l.slug === livro.slug ? livro : l))
      : [...livros, livro]
    persistir(novaLista)
    setEditando(null)
  }

  function remover(slug: string) {
    if (!confirm('Remover este livro da lista?')) return
    persistir(livros.filter((l) => l.slug !== slug))
  }

  function moverOrdem(index: number, direcao: -1 | 1) {
    const novoIndex = index + direcao
    if (novoIndex < 0 || novoIndex >= livros.length) return
    const nova = [...livros]
    ;[nova[index], nova[novoIndex]] = [nova[novoIndex], nova[index]]
    persistir(nova)
  }

  function exportar() {
    setCodigoExportado(gerarCodigoFonte(livros))
  }

  function restaurarPadrao() {
    if (!confirm('Isso descarta suas alterações locais e volta para a lista publicada. Continuar?')) return
    resetLivros()
    setLivros(getLivros())
    setCodigoExportado('')
  }

  if (!logado) {
    return (
      <div className="max-w-sm mx-auto px-4 py-20">
        <h1 className="text-xl font-bold text-[#5c1220] mb-4">Admin da Biblioteca</h1>
        <form onSubmit={entrar} className="space-y-3">
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Senha"
            className="w-full rounded-lg border border-[#e6d9c3] px-3 py-2"
            autoFocus
          />
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-[#5c1220] text-white py-2 font-semibold hover:opacity-90"
          >
            Entrar
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#5c1220]">Admin da Biblioteca</h1>
        <button onClick={sair} className="text-sm text-gray-500 hover:underline">
          Sair
        </button>
      </div>

      <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        O site é estático: o que você edita aqui fica salvo só neste navegador. Para que a
        mudança apareça para todos os visitantes, clique em <strong>Exportar código</strong> e
        cole o resultado em <code>src/data/livros.ts</code>, depois publique o site.
        {hasOverrides() && (
          <button onClick={restaurarPadrao} className="ml-2 underline">
            Restaurar lista publicada
          </button>
        )}
      </div>

      <div className="flex justify-between items-center mb-3">
        <h2 className="font-semibold text-[#5c1220]">Livros ({livros.length})</h2>
        <div className="flex gap-2">
          <button
            onClick={() =>
              setEditando({ ...LIVRO_VAZIO })
            }
            className="text-sm rounded-lg bg-[#5c1220] text-white px-3 py-1.5 font-semibold hover:opacity-90"
          >
            + Novo livro
          </button>
          <button
            onClick={exportar}
            className="text-sm rounded-lg border border-[#5c1220] text-[#5c1220] px-3 py-1.5 font-semibold hover:bg-[#5c1220]/5"
          >
            Exportar código
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {livros.map((livro, index) => (
          <div
            key={livro.slug}
            className="flex items-center gap-3 rounded-xl border border-[#e6d9c3] bg-white p-3"
          >
            <span className="text-2xl">{livro.icone}</span>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[#5c1220] truncate">{livro.titulo}</p>
              <p className="text-xs text-gray-500 truncate">
                {livro.categoria} · {livro.slug}
                {!livro.disponivel && ' · oculto (Em breve)'}
              </p>
            </div>
            <button
              onClick={() => moverOrdem(index, -1)}
              disabled={index === 0}
              className="text-gray-400 hover:text-[#5c1220] disabled:opacity-30"
              title="Mover para cima"
            >
              ↑
            </button>
            <button
              onClick={() => moverOrdem(index, 1)}
              disabled={index === livros.length - 1}
              className="text-gray-400 hover:text-[#5c1220] disabled:opacity-30"
              title="Mover para baixo"
            >
              ↓
            </button>
            <button
              onClick={() => setEditando(livro)}
              className="text-sm font-semibold text-[#5c1220] hover:underline"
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

      {codigoExportado && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-[#5c1220]">
              Código para src/data/livros.ts
            </h2>
            <button
              onClick={() => navigator.clipboard.writeText(codigoExportado)}
              className="text-sm rounded-lg border border-[#5c1220] text-[#5c1220] px-3 py-1 hover:bg-[#5c1220]/5"
            >
              Copiar
            </button>
          </div>
          <textarea
            readOnly
            value={codigoExportado}
            className="w-full h-72 font-mono text-xs rounded-lg border border-[#e6d9c3] p-3"
          />
        </div>
      )}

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
  const [arquivo, setArquivo] = useState<{ nome: string; previewUrl: string; caminhoSugerido: string } | null>(
    null
  )

  function atualizar<K extends keyof Livro>(campo: K, valor: Livro[K]) {
    setForm((f) => ({ ...f, [campo]: valor }))
  }

  function selecionarArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const nomeSemExtensao = file.name.replace(/\.pdf$/i, '')
    const slugArquivo = slugify(nomeSemExtensao)
    const caminhoSugerido = `/livros/${slugArquivo}.pdf`
    const previewUrl = URL.createObjectURL(file)

    setArquivo({ nome: file.name, previewUrl, caminhoSugerido })
    setForm((f) => ({
      ...f,
      titulo: f.titulo || nomeSemExtensao,
      slug: f.slug || slugArquivo,
      externalUrl: caminhoSugerido,
    }))
  }

  function submeter(e: React.FormEvent) {
    e.preventDefault()
    const slug = form.slug.trim() || slugify(form.titulo)
    onSalvar({
      ...form,
      slug,
      externalUrl: form.externalUrl?.trim() || undefined,
    })
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <form
        onSubmit={submeter}
        className="bg-white rounded-xl p-6 w-full max-w-lg space-y-3 max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-lg font-bold text-[#5c1220]">
          {livro.slug ? 'Editar livro' : 'Novo livro'}
        </h2>

        <label className="block text-sm">
          Título
          <input
            required
            value={form.titulo}
            onChange={(e) => atualizar('titulo', e.target.value)}
            className="w-full rounded-lg border border-[#e6d9c3] px-3 py-2 mt-1"
          />
        </label>

        <label className="block text-sm">
          Subtítulo
          <input
            value={form.subtitulo}
            onChange={(e) => atualizar('subtitulo', e.target.value)}
            className="w-full rounded-lg border border-[#e6d9c3] px-3 py-2 mt-1"
          />
        </label>

        <label className="block text-sm">
          Categoria
          <input
            value={form.categoria}
            onChange={(e) => atualizar('categoria', e.target.value)}
            className="w-full rounded-lg border border-[#e6d9c3] px-3 py-2 mt-1"
          />
        </label>

        <label className="block text-sm">
          Descrição curta
          <textarea
            value={form.descricaoCurta}
            onChange={(e) => atualizar('descricaoCurta', e.target.value)}
            className="w-full rounded-lg border border-[#e6d9c3] px-3 py-2 mt-1"
            rows={3}
          />
        </label>

        <div className="flex gap-3">
          <label className="block text-sm flex-1">
            Ícone (emoji)
            <input
              value={form.icone}
              onChange={(e) => atualizar('icone', e.target.value)}
              className="w-full rounded-lg border border-[#e6d9c3] px-3 py-2 mt-1"
            />
          </label>
          <label className="block text-sm flex-1">
            Slug (opcional)
            <input
              value={form.slug}
              onChange={(e) => atualizar('slug', e.target.value)}
              placeholder="gerado do título"
              className="w-full rounded-lg border border-[#e6d9c3] px-3 py-2 mt-1"
            />
          </label>
        </div>

        <label className="block text-sm">
          Selecionar PDF do computador (Explorer)
          <input
            type="file"
            accept="application/pdf"
            onChange={selecionarArquivo}
            className="w-full rounded-lg border border-[#e6d9c3] px-3 py-2 mt-1 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-[#5c1220] file:text-white file:px-3 file:py-1.5 file:text-sm"
          />
        </label>

        {arquivo && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 space-y-1">
            <p>
              Arquivo escolhido: <strong>{arquivo.nome}</strong>
            </p>
            <p>
              <a href={arquivo.previewUrl} target="_blank" rel="noopener noreferrer" className="underline">
                Pré-visualizar PDF selecionado
              </a>{' '}
              (abre só neste navegador, para conferir se é o arquivo certo)
            </p>
            <p>
              Para publicar de verdade, copie este arquivo para{' '}
              <code>public{arquivo.caminhoSugerido}</code> no projeto — ou diga o caminho do
              arquivo no chat que eu copio para você.
            </p>
          </div>
        )}

        <label className="block text-sm">
          Link externo (opcional — deixe vazio se não tiver link)
          <input
            value={form.externalUrl ?? ''}
            onChange={(e) => atualizar('externalUrl', e.target.value)}
            placeholder="https://... ou /livros/arquivo.pdf"
            className="w-full rounded-lg border border-[#e6d9c3] px-3 py-2 mt-1"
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
            className="flex-1 rounded-lg bg-[#5c1220] text-white py-2 font-semibold hover:opacity-90"
          >
            Salvar
          </button>
          <button
            type="button"
            onClick={onCancelar}
            className="flex-1 rounded-lg border border-[#e6d9c3] py-2 font-semibold hover:bg-gray-50"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
