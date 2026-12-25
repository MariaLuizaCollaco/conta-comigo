
let receitas = 0;
let despesas = 0;
let saldo = 0;

let indiceEdicao = null;
let graficoDespesas = null;

// Recupera as movimentações salvas
let movimentacoes = JSON.parse(
    localStorage.getItem("movimentacoes")
) || [];

// Seleciona os elementos do HTML
const formulario = document.getElementById("formulario");
const lista = document.getElementById("lista-movimentacoes");
const botaoSalvar = document.getElementById("botao-salvar");
const campoData = document.getElementById("data");

const filtroMes = document.getElementById("filtro-mes");
const filtroAno = document.getElementById("filtro-ano");

// Formata os valores em reais
function formatarMoeda(valor) {

    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

}

// Formata a data
function formatarData(data) {

    if (!data) {
        return "Sem data";
    }

    return data.split("-").reverse().join("/");

}

// Preenche a data atual
function preencherDataAtual() {

    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    campoData.value = `${ano}-${mes}-${dia}`;

}

// Preenche os anos disponíveis no filtro
function preencherAnos() {

    const anoSelecionado = filtroAno.value;
    const anoAtual = new Date().getFullYear();

    const anos = new Set([String(anoAtual)]);

    movimentacoes.forEach(function(movimentacao) {

        if (movimentacao.data) {
            anos.add(movimentacao.data.split("-")[0]);
        }

    });

    filtroAno.innerHTML =
        '<option value="">Todos os anos</option>';

    Array.from(anos).sort().reverse().forEach(function(ano) {

        const opcao = document.createElement("option");

        opcao.value = ano;
        opcao.textContent = ano;

        filtroAno.appendChild(opcao);

    });

    filtroAno.value = anos.has(anoSelecionado)
        ? anoSelecionado
        : "";

}

// Salva as movimentações
function salvarMovimentacoes() {

    localStorage.setItem(
        "movimentacoes",
        JSON.stringify(movimentacoes)
    );

    preencherAnos();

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

// Verifica se a movimentação pertence ao período
function verificarPeriodo(movimentacao) {

    const mesSelecionado = filtroMes.value;
    const anoSelecionado = filtroAno.value;

    if (!mesSelecionado && !anoSelecionado) {
        return true;
    }

    if (!movimentacao.data) {
        return false;
    }

    const partesData = movimentacao.data.split("-");

    const ano = partesData[0];
    const mes = partesData[1];

    if (mesSelecionado && mes !== mesSelecionado) {
        return false;
    }

    if (anoSelecionado && ano !== anoSelecionado) {
        return false;
    }

    return true;

}

// Atualiza o gráfico de despesas
function atualizarGrafico() {

    const categorias = {};

    // Agrupa as despesas por categoria
    movimentacoes.forEach(function(movimentacao) {

        if (
            movimentacao.tipo === "despesa" &&
            verificarPeriodo(movimentacao)
        ) {

            const categoria =
                movimentacao.categoria || "Outros";

            categorias[categoria] =
                (categorias[categoria] || 0) +
                movimentacao.valor;

        }

    });

    const nomes = Object.keys(categorias);
    const valores = Object.values(categorias);

    const mensagem =
        document.getElementById("mensagem-grafico");

    const canvas =
        document.getElementById("graficoDespesas");

    // Verifica se os elementos existem
    if (!mensagem || !canvas) {
        return;
    }

    // Remove o gráfico anterior
    if (graficoDespesas) {

        graficoDespesas.destroy();
        graficoDespesas = null;

    }

    // Verifica se existem despesas
    if (nomes.length === 0) {

        mensagem.textContent =
            "Nenhuma despesa registrada neste período.";

        return;

    }

    // Verifica se a biblioteca foi carregada
    if (typeof Chart === "undefined") {

        mensagem.textContent =
            "Não foi possível carregar o gráfico.";

        return;

    }

    mensagem.textContent = "";

    // Cria o gráfico
    graficoDespesas = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: nomes,

            datasets: [{

                data: valores,

                backgroundColor: [
                    "#327A20",
                    "#5BB434",
                    "#82CC2A",
                    "#A5D66A",
                    "#206B54",
                    "#48A999",
                    "#B8A44C",
                    "#547D9A",
                    "#788B60",
                    "#D4A373"
                ],

                borderWidth: 2,
                borderColor: "#FFFFFF"

            }]

        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                },

                tooltip: {

                    callbacks: {

                        label: function(contexto) {

                            return contexto.label + ": " +
                                formatarMoeda(contexto.raw);

                        }

                    }

                }

            }

        }

    });

}

// Atualiza o painel financeiro
function atualizarPainel() {

    receitas = 0;
    despesas = 0;

    lista.innerHTML = "";

    movimentacoes.forEach(function(movimentacao, indice) {

        // Aplica o filtro de período
        if (!verificarPeriodo(movimentacao)) {
            return;
        }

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

        // Botão editar
        const botaoEditar = document.createElement("button");

        botaoEditar.textContent = "Editar";
        botaoEditar.classList.add("botao-editar");

        botaoEditar.addEventListener("click", function() {

            editarMovimentacao(indice);

        });

        // Botão excluir
        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";
        botaoExcluir.classList.add("botao-excluir");

        botaoExcluir.addEventListener("click", function() {

            excluirMovimentacao(indice);

        });

        // Adiciona os botões
        colunaAcoes.appendChild(botaoEditar);
        colunaAcoes.appendChild(botaoExcluir);

        // Adiciona as colunas
        linha.appendChild(colunaData);
        linha.appendChild(colunaDescricao);
        linha.appendChild(colunaTipo);
        linha.appendChild(colunaCategoria);
        linha.appendChild(colunaValor);
        linha.appendChild(colunaAcoes);

        lista.appendChild(linha);

    });

    // Calcula o saldo do período
    saldo = receitas - despesas;

    // Atualiza os cartões financeiros
    document.getElementById("receitas").textContent =
        formatarMoeda(receitas);

    document.getElementById("despesas").textContent =
        formatarMoeda(despesas);

    document.getElementById("saldo").textContent =
        formatarMoeda(saldo);

    // Atualiza o gráfico
    atualizarGrafico();

}

// Cadastra ou edita uma movimentação
formulario.addEventListener("submit", function(evento) {

    evento.preventDefault();

    const descricao =
        document.getElementById("descricao").value;

    const valor =
        Number(document.getElementById("valor").value);

    const tipo =
        document.getElementById("tipo").value;

    const categoria =
        document.getElementById("categoria").value;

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

// Atualiza o painel quando os filtros mudam
filtroMes.addEventListener("change", atualizarPainel);
filtroAno.addEventListener("change", atualizarPainel);

// Inicializa o sistema
preencherDataAtual();
preencherAnos();
atualizarPainel();
