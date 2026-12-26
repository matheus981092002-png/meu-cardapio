import { useState, useEffect } from "react"
import {
  Plus,
  Minus,
  ShoppingCart,
  Trash2,
  CheckCircle,
  Search,
  Clock,
  MapPin,
  Star,
  Moon,
  Sun,
  X,
} from "lucide-react"
import { pratos, categorias } from "./data/pratos"
import { loja } from "./data/loja"

function App() {
  const [pedido, setPedido] = useState(() => {
    try {
      const pedidoSalvo = localStorage.getItem("meu-cardapio-pedido")
      return pedidoSalvo ? JSON.parse(pedidoSalvo) : []
    } catch {
      return []
    }
  })
  const [mensagem, setMensagem] = useState("")
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("Todos")
  const [busca, setBusca] = useState("")
  const [temaEscuro, setTemaEscuro] = useState(() => {
    return localStorage.getItem("meu-cardapio-tema") === "escuro"
  })
  const [pratoSelecionado, setPratoSelecionado] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [cliente, setCliente] = useState(() => {
    try {
      const clienteSalvo = localStorage.getItem("meu-cardapio-cliente")
      return clienteSalvo
        ? JSON.parse(clienteSalvo)
        : { nome: "", endereco: "", pagamento: "Pix", observacao: "" }
    } catch {
      return { nome: "", endereco: "", pagamento: "Pix", observacao: "" }
    }
  })

  useEffect(() => {
    document.documentElement.classList.toggle("dark", temaEscuro)
    localStorage.setItem(
      "meu-cardapio-tema",
      temaEscuro ? "escuro" : "claro"
    )
  }, [temaEscuro])

  useEffect(() => {
    localStorage.setItem(
      "meu-cardapio-pedido",
      JSON.stringify(pedido)
    )
  }, [pedido])

  useEffect(() => {
    localStorage.setItem(
      "meu-cardapio-cliente",
      JSON.stringify(cliente)
    )
  }, [cliente])

  useEffect(() => {
    if (!aviso) return

    const temporizador = setTimeout(() => {
      setAviso(null)
    }, 2500)

    return () => clearTimeout(temporizador)
  }, [aviso])

  const pratosFiltrados = pratos.filter((prato) => {
    const combinaCategoria =
      categoriaSelecionada === "Todos" ||
      prato.categoria === categoriaSelecionada

    const combinaBusca = prato.nome
      .toLowerCase()
      .includes(busca.toLowerCase())

    return combinaCategoria && combinaBusca
  })

  const quantidade = pedido.reduce(
    (soma, item) => soma + item.quantidade,
    0
  )
  const subtotal = pedido.reduce(
    (soma, item) => soma + item.preco * item.quantidade,
    0
  )
  const taxaEntrega = pedido.length > 0 ? loja.taxaEntrega : 0
  const total = subtotal + taxaEntrega

  function adicionar(prato) {
    setMensagem("")
    setAviso({
      id: Date.now(),
      texto: `${prato.nome} adicionado ao pedido`,
    })

    const itemExistente = pedido.find((item) => item.id === prato.id)

    if (itemExistente) {
      setPedido(
        pedido.map((item) =>
          item.id === prato.id
            ? { ...item, quantidade: item.quantidade + 1 }
            : item
        )
      )
    } else {
      setPedido([...pedido, { ...prato, quantidade: 1 }])
    }
  }

  function aumentar(id) {
    setPedido(
      pedido.map((item) =>
        item.id === id
          ? { ...item, quantidade: item.quantidade + 1 }
          : item
      )
    )
  }

  function diminuir(id) {
    setPedido(
      pedido
        .map((item) =>
          item.id === id
            ? { ...item, quantidade: item.quantidade - 1 }
            : item
        )
        .filter((item) => item.quantidade > 0)
    )
  }

  function remover(id) {
    setPedido(pedido.filter((item) => item.id !== id))
  }

  function finalizar() {
    if (!cliente.nome.trim() || !cliente.endereco.trim()) {
      setMensagem("Preencha seu nome e endereço para enviar o pedido.")
      setAviso({
        id: Date.now(),
        texto: "Preencha seu nome e endereço",
      })
      return
    }

    const linhas = pedido.map((item) => {
      const subtotalItem = (item.preco * item.quantidade)
        .toFixed(2)
        .replace(".", ",")

      return `${item.quantidade}x ${item.nome} - R$ ${subtotalItem}`
    })

    const subtotalFormatado = subtotal.toFixed(2).replace(".", ",")
    const taxaFormatada = taxaEntrega.toFixed(2).replace(".", ",")
    const totalFormatado = total.toFixed(2).replace(".", ",")

    const texto = [
      `Olá, ${loja.nome}! Quero fazer um pedido:`,
      "",
      "*Pedido:*",
      ...linhas,
      "",
      `Subtotal: R$ ${subtotalFormatado}`,
      `Taxa de entrega: R$ ${taxaFormatada}`,
      `*Total: R$ ${totalFormatado}*`,
      "",
      "*Dados do cliente:*",
      `Nome: ${cliente.nome.trim()}`,
      `Endereço: ${cliente.endereco.trim()}`,
      `Pagamento: ${cliente.pagamento}`,
      ...(cliente.observacao.trim()
        ? [`Observação: ${cliente.observacao.trim()}`]
        : []),
    ].join("\n")

    const link = `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent(texto)}`

    window.open(link, "_blank")
    setMensagem("Pedido enviado para o WhatsApp da loja. Obrigado!")
    setPedido([])
  }

  return (
    <div className="bg-gray-100 dark:bg-gray-950 min-h-screen transition-colors">
      <header className="bg-white/90 dark:bg-gray-900/90 backdrop-blur border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {loja.nome}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {loja.slogan}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setTemaEscuro(!temaEscuro)}
              className="flex items-center gap-2 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 text-sm font-bold px-3 py-2 rounded-full hover:bg-gray-50 dark:hover:bg-gray-800 transition active:scale-95"
            >
              {temaEscuro ? <Sun size={16} /> : <Moon size={16} />}
              <span className="hidden sm:inline">
                {temaEscuro ? "Claro" : "Escuro"}
              </span>
            </button>

            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200 font-bold">
              <ShoppingCart size={22} />
              <span>{quantidade}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6">
        {mensagem && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-800 rounded-xl p-4 mb-6 font-bold">
            <CheckCircle size={20} />
            <span>{mensagem}</span>
          </div>
        )}

        <section className="bg-gray-900 dark:border dark:border-gray-800 text-white rounded-3xl p-8 mb-6">
          <h2 className="text-3xl font-bold">
            Bem-vindo ao {loja.nome}
          </h2>
          <p className="text-gray-300 mt-2 max-w-xl">
            Escolha seus itens favoritos, monte seu pedido e finalize
            em poucos cliques.
          </p>

          <div className="flex flex-wrap gap-4 mt-6 text-sm text-gray-200">
            <span className="flex items-center gap-2">
              <Clock size={16} />
              {loja.horario}
            </span>
            <span className="flex items-center gap-2">
              <MapPin size={16} />
              {loja.endereco}
            </span>
            <span className="flex items-center gap-2">
              <Star size={16} />
              Avaliação {loja.avaliacao}
            </span>
          </div>
        </section>

        <div className="flex flex-col-reverse lg:grid lg:grid-cols-[1fr_360px] gap-6 items-start">
          <div>
            <div className="flex items-center gap-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-full px-4 py-3">
              <Search size={18} className="text-gray-400" />
              <input
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
                placeholder="Buscar item..."
                className="w-full bg-transparent outline-none text-gray-800 dark:text-gray-100"
              />
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {categorias.map((categoria) => (
                <button
                  key={categoria}
                  onClick={() => setCategoriaSelecionada(categoria)}
                  className={
                    categoriaSelecionada === categoria
                      ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-bold px-4 py-2 rounded-full"
                      : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-800 text-sm font-bold px-4 py-2 rounded-full hover:bg-gray-50 dark:hover:bg-gray-800"
                  }
                >
                  {categoria}
                </button>
              ))}
            </div>

            {pratosFiltrados.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-400 mt-10">
                Nenhum item encontrado.
              </p>
            ) : (
              <section className="grid gap-4 sm:grid-cols-2 mt-4">
                {pratosFiltrados.map((prato) => (
                  <article
                    key={prato.id}
                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden transition hover:shadow-md hover:-translate-y-0.5"
                  >
                    <button
                      onClick={() => setPratoSelecionado(prato)}
                      className="relative block w-full h-36 overflow-hidden cursor-pointer"
                    >
                      <img
                        src={prato.imagem}
                        alt={prato.nome}
                        className="w-full h-full object-cover hover:scale-105 transition duration-300"
                      />
                      {prato.popular && (
                        <span className="absolute top-3 left-3 bg-white/90 text-gray-900 text-xs font-bold px-2 py-1 rounded-full shadow">
                          Popular
                        </span>
                      )}
                    </button>

                    <div className="p-5">
                      <span className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-full px-2 py-1">
                        {prato.categoria}
                      </span>

                      <h2 className="text-lg font-bold text-gray-900 dark:text-white mt-3">
                        {prato.nome}
                      </h2>
                      <p className="text-gray-500 dark:text-gray-400 mt-1">
                        {prato.descricao}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-3">
                        <span className="flex items-center gap-1 font-bold text-gray-700 dark:text-gray-200">
                          <Star
                            size={14}
                            className="text-yellow-500 fill-yellow-500"
                          />
                          {prato.avaliacao}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {prato.tempo}
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-5">
                        <span className="font-bold text-gray-900 dark:text-white">
                          R$ {prato.preco.toFixed(2).replace(".", ",")}
                        </span>

                        <button
                          onClick={() => adicionar(prato)}
                          className="flex items-center gap-1 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-bold px-4 py-2 rounded-full hover:bg-gray-700 dark:hover:bg-gray-200 transition active:scale-95"
                        >
                          <Plus size={16} />
                          Adicionar
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </div>

          <aside className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm p-5 lg:sticky lg:top-24">
            <h2 className="font-bold text-gray-900 dark:text-white">
              Seu pedido
            </h2>

            {pedido.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 mt-3">
                Seu pedido está vazio. Adicione um item ao lado.
              </p>
            ) : (
              <div className="mt-3">
                {pedido.map((item) => (
                  <div
                    key={item.id}
                    className="border-b border-gray-100 dark:border-gray-800 py-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-gray-800 dark:text-gray-100 font-bold">
                        {item.nome}
                      </span>
                      <button
                        onClick={() => remover(item.id)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => diminuir(item.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition active:scale-95"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="font-bold text-gray-900 dark:text-white">
                          {item.quantidade}
                        </span>
                        <button
                          onClick={() => aumentar(item.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition active:scale-95"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <span className="text-gray-700 dark:text-gray-200 font-bold">
                        R${" "}
                        {(item.preco * item.quantidade)
                          .toFixed(2)
                          .replace(".", ",")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {pedido.length > 0 && (
              <div className="mt-5 space-y-3">
                <h3 className="font-bold text-gray-900 dark:text-white">
                  Seus dados
                </h3>

                <div>
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-200">
                    Seu nome *
                  </label>
                  <input
                    value={cliente.nome}
                    onChange={(event) =>
                      setCliente({ ...cliente, nome: event.target.value })
                    }
                    placeholder="Ex.: Maria Silva"
                    className="w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-gray-800 dark:text-gray-100 outline-none focus:border-gray-400"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-200">
                    Endereço de entrega *
                  </label>
                  <input
                    value={cliente.endereco}
                    onChange={(event) =>
                      setCliente({
                        ...cliente,
                        endereco: event.target.value,
                      })
                    }
                    placeholder="Rua, número, bairro"
                    className="w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-gray-800 dark:text-gray-100 outline-none focus:border-gray-400"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-200">
                    Forma de pagamento
                  </label>
                  <select
                    value={cliente.pagamento}
                    onChange={(event) =>
                      setCliente({
                        ...cliente,
                        pagamento: event.target.value,
                      })
                    }
                    className="w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-gray-800 dark:text-gray-100 outline-none focus:border-gray-400"
                  >
                    <option>Pix</option>
                    <option>Cartão na entrega</option>
                    <option>Dinheiro</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-200">
                    Observação (opcional)
                  </label>
                  <input
                    value={cliente.observacao}
                    onChange={(event) =>
                      setCliente({
                        ...cliente,
                        observacao: event.target.value,
                      })
                    }
                    placeholder="Ex.: sem cebola, troco para R$ 50"
                    className="w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-gray-800 dark:text-gray-100 outline-none focus:border-gray-400"
                  />
                </div>
              </div>
            )}

            <div className="mt-5 space-y-1 text-sm text-gray-600 dark:text-gray-300">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span>R$ {subtotal.toFixed(2).replace(".", ",")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Taxa de entrega</span>
                <span>R$ {taxaEntrega.toFixed(2).replace(".", ",")}</span>
              </div>
            </div>

            <div className="flex items-center justify-between font-bold text-gray-900 dark:text-white mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
              <span>Total</span>
              <span>R$ {total.toFixed(2).replace(".", ",")}</span>
            </div>

            {pedido.length > 0 && (
              <button
                onClick={finalizar}
                className="w-full bg-green-600 text-white font-bold py-3 rounded-xl mt-4 hover:bg-green-700 transition active:scale-95"
              >
                Enviar pedido no WhatsApp
              </button>
            )}
          </aside>
        </div>
      </main>

      {pratoSelecionado && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-xl max-w-md w-full overflow-hidden">
            <div className="h-44 bg-gray-200 dark:bg-gray-800 relative overflow-hidden">
              <img
                src={pratoSelecionado.imagem}
                alt={pratoSelecionado.nome}
                className="absolute inset-0 w-full h-full object-cover"
              />
              {pratoSelecionado.popular && (
                <span className="absolute top-3 left-3 bg-white/90 text-gray-900 text-xs font-bold px-2 py-1 rounded-full shadow">
                  Popular
                </span>
              )}
              <button
                onClick={() => setPratoSelecionado(null)}
                className="absolute top-3 right-3 z-10 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 rounded-full p-2 shadow hover:bg-gray-50 dark:hover:bg-gray-800 transition active:scale-95"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              <span className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-full px-2 py-1">
                {pratoSelecionado.categoria}
              </span>

              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-3">
                {pratoSelecionado.nome}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2">
                {pratoSelecionado.descricao}
              </p>

              <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-3">
                <span className="flex items-center gap-1 font-bold text-gray-700 dark:text-gray-200">
                  <Star
                    size={14}
                    className="text-yellow-500 fill-yellow-500"
                  />
                  {pratoSelecionado.avaliacao}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {pratoSelecionado.tempo}
                </span>
              </div>

              <div className="flex items-center justify-between mt-6">
                <span className="text-xl font-bold text-gray-900 dark:text-white">
                  R${" "}
                  {pratoSelecionado.preco
                    .toFixed(2)
                    .replace(".", ",")}
                </span>

                <button
                  onClick={() => {
                    adicionar(pratoSelecionado)
                    setPratoSelecionado(null)
                  }}
                  className="flex items-center gap-1 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-bold px-5 py-3 rounded-full hover:bg-gray-700 dark:hover:bg-gray-200 transition active:scale-95"
                >
                  <Plus size={16} />
                  Adicionar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {aviso && (
        <div
          key={aviso.id}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-bold px-5 py-3 rounded-full shadow-xl"
        >
          <CheckCircle size={18} />
          <span>{aviso.texto}</span>
        </div>
      )}

      <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 mt-10">
        <div className="max-w-6xl mx-auto px-6 py-6 text-sm text-gray-500 dark:text-gray-400 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>{loja.nome}</span>
          <span>Peça online e receba em casa</span>
        </div>
      </footer>
    </div>
  )
}

export default App