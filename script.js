let receitas = 0;
let despesas = 0;
let saldo = 0;

let indiceEdicao = null;

// Recupera as movimentações salvas
let movimentacoes = JSON.parse(
    localStorage.getItem("movimentacoes")
) || [];

// Seleciona os elementos do HTML
const formulario = document.getElementById("formulario");
const lista = document.getElementById("lista-movimentacoes");
const botaoSalvar = document.getElementById("botao-salvar");
const campoData = document.getElementById("data");

// Formata os valores em reais
function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Formata a data no padrão brasileiro
function formatarData(data) {

    if (!data) {
        return "Sem data";
    }

    return data.split("-").reverse().join("/");
}

// Preenche o campo com a data atual
function preencherDataAtual() {

    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    campoData.value = `${ano}-${mes}-${dia}`;
}

// Salva as movimentações
function salvarMovimentacoes() {
    localStorage.setItem(
        "movimentacoes",
        JSON.stringify(movimentacoes)
    );
}

// Limpa o formulário
function limparFormulario() {

    formulario.reset();

    indiceEdicao = null;

    botaoSalvar.textContent = "Adicionar movimentação";

    preencherDataAtual();
}

// Edita uma movimentação
function editarMovimentacao(indice) {

    const movimentacao = movimentacoes[indice];

    document.getElementById("descricao").value =
        movimentacao.descricao;

    document.getElementById("valor").value =
        movimentacao.valor;

    document.getElementById("tipo").value =
        movimentacao.tipo;

    document.getElementById("categoria").value =
        movimentacao.categoria || "Outros";

    campoData.value = movimentacao.data || "";

    indiceEdicao = indice;

    botaoSalvar.textContent = "Salvar alterações";

    document.getElementById("descricao").focus();
}

// Exclui uma movimentação
function excluirMovimentacao(indice) {

    const confirmar = confirm(
        "Deseja excluir esta movimentação?"
    );

    if (confirmar) {

        movimentacoes.splice(indice, 1);

        limparFormulario();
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

        // Coluna de data
        const colunaData = document.createElement("td");

        colunaData.textContent =
            formatarData(movimentacao.data);

        // Coluna de descrição
        const colunaDescricao = document.createElement("td");

        colunaDescricao.textContent =
            movimentacao.descricao;

        // Coluna de tipo
        const colunaTipo = document.createElement("td");

        if (movimentacao.tipo === "receita") {
            colunaTipo.textContent = "Receita";
            colunaTipo.classList.add("receita");
        } else {
            colunaTipo.textContent = "Despesa";
            colunaTipo.classList.add("despesa");
        }

        // Coluna de categoria
        const colunaCategoria = document.createElement("td");

        colunaCategoria.textContent =
            movimentacao.categoria || "Outros";

        // Coluna de valor
        const colunaValor = document.createElement("td");

        colunaValor.textContent =
            formatarMoeda(movimentacao.valor);

        // Coluna de ações
        const colunaAcoes = document.createElement("td");

        // Botão Editar
        const botaoEditar = document.createElement("button");

        botaoEditar.textContent = "Editar";
        botaoEditar.classList.add("botao-editar");

        botaoEditar.addEventListener("click", function() {
            editarMovimentacao(indice);
        });

        // Botão Excluir
        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";
        botaoExcluir.classList.add("botao-excluir");

        botaoExcluir.addEventListener("click", function() {
            excluirMovimentacao(indice);
        });

        colunaAcoes.appendChild(botaoEditar);
        colunaAcoes.appendChild(botaoExcluir);

        // Adiciona as colunas à linha
        linha.appendChild(colunaData);
        linha.appendChild(colunaDescricao);
        linha.appendChild(colunaTipo);
        linha.appendChild(colunaCategoria);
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

// Cadastra ou edita uma movimentação
formulario.addEventListener("submit", function(evento) {

    evento.preventDefault();

    const descricao = document.getElementById("descricao").value;
    const valor = Number(document.getElementById("valor").value);
    const tipo = document.getElementById("tipo").value;
    const categoria = document.getElementById("categoria").value;
    const data = campoData.value;

    const movimentacao = {
        descricao: descricao,
        valor: valor,
        tipo: tipo,
        categoria: categoria,
        data: data
    };

    if (indiceEdicao === null) {

        movimentacoes.push(movimentacao);

    } else {

        movimentacoes[indiceEdicao] = movimentacao;

    }

    salvarMovimentacoes();
    atualizarPainel();
    limparFormulario();

});

// Inicializa o sistema
preencherDataAtual();
atualizarPainel();