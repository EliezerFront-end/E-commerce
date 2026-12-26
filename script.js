// ===== Dados da loja: edite aqui =====
const produtos = [
    { id: 1, nome: "Fone de ouvido sem fio", descricao: "Bluetooth, até 30 horas de bateria", preco: 249.9, categoria: "Áudio", imagem: "🎧" },
    { id: 2, nome: "Caixa de som portátil", descricao: "Resistente à água", preco: 189.9, categoria: "Áudio", imagem: "🔊" },
    { id: 3, nome: "Microfone de mesa", descricao: "Conexão USB, com tripé", preco: 219.9, categoria: "Áudio", imagem: "🎙️" },
    { id: 4, nome: "Teclado mecânico", descricao: "Padrão ABNT2, com iluminação", preco: 329.9, categoria: "Computador", imagem: "⌨️" },
    { id: 5, nome: "Mouse sem fio", descricao: "Silencioso, 1600 DPI", preco: 89.9, categoria: "Computador", imagem: "🖱️" },
    { id: 6, nome: "Monitor 24 polegadas", descricao: "Full HD, 75 Hz", preco: 799.9, categoria: "Computador", imagem: "🖥️" },
    { id: 7, nome: "Relógio inteligente", descricao: "Monitora passos e batimentos", preco: 299.9, categoria: "Acessórios", imagem: "⌚" },
    { id: 8, nome: "Mochila para notebook", descricao: "Cabe notebook de até 15,6 polegadas", preco: 159.9, categoria: "Acessórios", imagem: "🎒" }
];
const VALOR_FRETE = 19.9;
const FRETE_GRATIS_A_PARTIR_DE = 300;

// ===== Estado =====
let categoriaAtual = "Todos";
let carrinho = carregarCarrinho(); // formato: { idDoProduto: quantidade }

const pegar = (id) => document.getElementById(id);
const dinheiro = (valor) => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
// Ignora maiúsculas e acentos: "relogio" encontra "Relógio"
const simplificar = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// O carrinho fica salvo no navegador, mesmo depois de fechar a página
function carregarCarrinho() {
    try {
        return JSON.parse(localStorage.getItem("carrinho")) || {};
    } catch {
        return {};
    }
}

// ===== Catálogo =====
function mostrarCategorias() {
    const categorias = ["Todos", ...new Set(produtos.map((p) => p.categoria))];
    pegar("categorias").innerHTML = categorias.map((c) => `
        <button type="button" class="botao-claro" data-categoria="${c}" aria-pressed="${c === categoriaAtual}">${c}</button>
    `).join("");
}

function mostrarProdutos() {
    const busca = simplificar(pegar("busca").value.trim());
    const ordem = pegar("ordem").value;

    const lista = produtos.filter((p) =>
        (categoriaAtual === "Todos" || p.categoria === categoriaAtual) &&
        simplificar(p.nome + " " + p.descricao).includes(busca)
    );
    if (ordem === "menor") lista.sort((a, b) => a.preco - b.preco);
    if (ordem === "maior") lista.sort((a, b) => b.preco - a.preco);

    pegar("produtos").innerHTML = lista.map((p) => `
        <article class="produto">
            <div class="produto-imagem" aria-hidden="true">${p.imagem}</div>
            <h2>${p.nome}</h2>
            <p class="descricao">${p.descricao}</p>
            <p class="preco">${dinheiro(p.preco)}</p>
            <button type="button" class="botao" data-adicionar="${p.id}" aria-label="Adicionar ${p.nome} ao carrinho">Adicionar ao carrinho</button>
        </article>
    `).join("");
    pegar("sem-resultado").hidden = lista.length > 0;
}

// ===== Carrinho =====
function mudarQuantidade(id, mudanca) {
    carrinho[id] = (carrinho[id] || 0) + mudanca;
    if (carrinho[id] <= 0) delete carrinho[id];
    pegar("confirmacao").textContent = "";
    atualizarCarrinho();
}

function atualizarCarrinho() {
    try {
        localStorage.setItem("carrinho", JSON.stringify(carrinho));
    } catch {
        // Sem acesso ao armazenamento: o carrinho vale só até fechar a página
    }

    const itens = produtos.filter((p) => carrinho[p.id]);
    const quantidade = itens.reduce((soma, p) => soma + carrinho[p.id], 0);
    const subtotal = itens.reduce((soma, p) => soma + p.preco * carrinho[p.id], 0);
    const frete = subtotal >= FRETE_GRATIS_A_PARTIR_DE ? 0 : VALOR_FRETE;

    pegar("contador").textContent = quantidade;
    pegar("itens").innerHTML = itens.map((p) => `
        <li>
            <span class="item-nome">${p.nome}</span>
            <span class="quantidade">
                <button type="button" class="botao-claro" data-id="${p.id}" data-mudanca="-1" aria-label="Diminuir ${p.nome}">−</button>
                ${carrinho[p.id]}
                <button type="button" class="botao-claro" data-id="${p.id}" data-mudanca="1" aria-label="Aumentar ${p.nome}">+</button>
            </span>
            <span>${dinheiro(p.preco * carrinho[p.id])}</span>
        </li>
    `).join("");

    pegar("carrinho-vazio").hidden = itens.length > 0;
    pegar("resumo").hidden = itens.length === 0;
    pegar("subtotal").textContent = dinheiro(subtotal);
    pegar("frete").textContent = frete === 0 ? "Grátis" : dinheiro(frete);
    pegar("total").textContent = dinheiro(subtotal + frete);
}

// ===== Eventos =====
pegar("busca").addEventListener("input", mostrarProdutos);
pegar("ordem").addEventListener("change", mostrarProdutos);

pegar("categorias").addEventListener("click", (evento) => {
    const botao = evento.target.closest("[data-categoria]");
    if (!botao) return;
    categoriaAtual = botao.dataset.categoria;
    for (const b of pegar("categorias").children) {
        b.setAttribute("aria-pressed", b === botao);
    }
    mostrarProdutos();
});

pegar("produtos").addEventListener("click", (evento) => {
    const botao = evento.target.closest("[data-adicionar]");
    if (!botao) return;
    mudarQuantidade(botao.dataset.adicionar, 1);
    botao.textContent = "Adicionado";
    setTimeout(() => { botao.textContent = "Adicionar ao carrinho"; }, 1200);
});

pegar("itens").addEventListener("click", (evento) => {
    const botao = evento.target.closest("[data-mudanca]");
    if (!botao) return;
    const { id, mudanca } = botao.dataset;
    mudarQuantidade(id, Number(mudanca));
    // A lista foi redesenhada: devolve o foco ao mesmo botão para quem usa teclado
    const mesmoBotao = pegar("itens").querySelector(`[data-id="${id}"][data-mudanca="${mudanca}"]`);
    (mesmoBotao || pegar("fechar-carrinho")).focus();
});

pegar("abrir-carrinho").addEventListener("click", () => {
    pegar("confirmacao").textContent = "";
    pegar("conteudo-carrinho").hidden = false;
    pegar("carrinho").showModal();
});
pegar("fechar-carrinho").addEventListener("click", () => pegar("carrinho").close());

// Pedido simulado: nenhum dado é enviado e nada é cobrado
pegar("form-pedido").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const nome = new FormData(evento.target).get("nome").trim();
    const total = pegar("total").textContent;
    carrinho = {};
    evento.target.reset();
    atualizarCarrinho();
    pegar("conteudo-carrinho").hidden = true;
    pegar("confirmacao").textContent = `Obrigado, ${nome}! Seu pedido de ${total} foi registrado (simulação).`;
});

mostrarCategorias();
mostrarProdutos();
atualizarCarrinho();
