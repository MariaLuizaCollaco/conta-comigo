let receitas = 0;
let despesas = 0;
let saldo = 0;

// Recupera as movimentações salvas
let movimentacoes = JSON.parse(
    localStorage.getItem("movimentacoes")
) || [];

const formulario = document.getElementById("formulario");
const lista = document.getElementById("lista-movimentacoes");

// Formata os valores em reais
function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Salva as movimentações
function salvarMovimentacoes() {
    localStorage.setItem(
        "movimentacoes",
        JSON.stringify(movimentacoes)
    );
}

// Exclui uma movimentação
function excluirMovimentacao(indice) {

    const confirmar = confirm(
        "Deseja excluir esta movimentação?"
    );

    if (confirmar) {
        movimentacoes.splice(indice, 1);

        salvarMovimentacoes();
        atualizarPainel();
    }
}

// Atualiza o painel financeiro
function atualizarPainel() {

    receitas = 0;
    despesas = 0;

    lista.innerHTML = "";

    movimentacoes.forEach(function(movimentacao, indice) {

        // Calcula receitas e despesas
        if (movimentacao.tipo === "receita") {
            receitas += movimentacao.valor;
        } else {
            despesas += movimentacao.valor;
        }

        // Cria uma linha no histórico
        const linha = document.createElement("tr");

        const colunaDescricao = document.createElement("td");
        colunaDescricao.textContent = movimentacao.descricao;

        const colunaTipo = document.createElement("td");

        if (movimentacao.tipo === "receita") {
            colunaTipo.textContent = "Receita";
            colunaTipo.classList.add("receita");
        } else {
            colunaTipo.textContent = "Despesa";
            colunaTipo.classList.add("despesa");
        }

        const colunaValor = document.createElement("td");
        colunaValor.textContent = formatarMoeda(movimentacao.valor);

        // Cria a coluna de ações
        const colunaAcoes = document.createElement("td");

        // Cria o botão de exclusão
        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";
        botaoExcluir.classList.add("botao-excluir");

        botaoExcluir.addEventListener("click", function() {
            excluirMovimentacao(indice);
        });

        colunaAcoes.appendChild(botaoExcluir);

        // Adiciona as colunas à linha
        linha.appendChild(colunaDescricao);
        linha.appendChild(colunaTipo);
        linha.appendChild(colunaValor);
        linha.appendChild(colunaAcoes);

        lista.appendChild(linha);

    });

    // Calcula o saldo
    saldo = receitas - despesas;

    // Atualiza os cartões financeiros
    document.getElementById("receitas").textContent =
        formatarMoeda(receitas);

    document.getElementById("despesas").textContent =
        formatarMoeda(despesas);

    document.getElementById("saldo").textContent =
        formatarMoeda(saldo);
}

// Cadastra uma nova movimentação
formulario.addEventListener("submit", function(evento) {

    evento.preventDefault();

    const descricao = document.getElementById("descricao").value;
    const valor = Number(document.getElementById("valor").value);
    const tipo = document.getElementById("tipo").value;

    const movimentacao = {
        descricao: descricao,
        valor: valor,
        tipo: tipo
    };

    movimentacoes.push(movimentacao);

    salvarMovimentacoes();
    atualizarPainel();

    formulario.reset();

});

// Carrega o painel ao abrir a página
atualizarPainel();