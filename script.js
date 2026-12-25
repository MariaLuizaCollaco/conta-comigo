
// Identificação do usuário
const usuarioAtual = JSON.parse(sessionStorage.getItem("usuarioLogado"));

if (!usuarioAtual || !usuarioAtual.email) {
    window.location.replace("login.html");
} else {
    iniciarPainel(usuarioAtual);
}

function iniciarPainel(usuario) {

    const chave = "movimentacoes_" + usuario.email;

    let movimentacoes = JSON.parse(localStorage.getItem(chave)) || [];
    let indiceEdicao = null;
    let graficoDespesas = null;

    const formulario = document.getElementById("formulario");
    const lista = document.getElementById("lista-movimentacoes");
    const botaoSalvar = document.getElementById("botao-salvar");
    const campoData = document.getElementById("data");
    const filtroMes = document.getElementById("filtro-mes");
    const filtroAno = document.getElementById("filtro-ano");

    // Formatação de valores e datas
    function formatarMoeda(valor) {
        return valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    function formatarData(data) {
        return data ? data.split("-").reverse().join("/") : "Sem data";
    }

    function preencherDataAtual() {
        const hoje = new Date();
        const ano = hoje.getFullYear();
        const mes = String(hoje.getMonth() + 1).padStart(2, "0");
        const dia = String(hoje.getDate()).padStart(2, "0");

        campoData.value = `${ano}-${mes}-${dia}`;
    }

    // Filtros
    function preencherAnos() {
        const selecionado = filtroAno.value;
        const anos = new Set([String(new Date().getFullYear())]);

        movimentacoes.forEach(m => {
            if (m.data) anos.add(m.data.split("-")[0]);
        });

        filtroAno.innerHTML = '<option value="">Todos os anos</option>';

        [...anos].sort().reverse().forEach(ano => {
            const opcao = document.createElement("option");
            opcao.value = ano;
            opcao.textContent = ano;
            filtroAno.appendChild(opcao);
        });

        filtroAno.value = anos.has(selecionado) ? selecionado : "";
    }

    function verificarPeriodo(m) {
        if (!filtroMes.value && !filtroAno.value) return true;
        if (!m.data) return false;

        const [ano, mes] = m.data.split("-");

        return (!filtroMes.value || mes === filtroMes.value) &&
               (!filtroAno.value || ano === filtroAno.value);
    }

    // Armazenamento individual
    function salvarMovimentacoes() {
        localStorage.setItem(chave, JSON.stringify(movimentacoes));
        preencherAnos();
    }

    function limparFormulario() {
        formulario.reset();
        indiceEdicao = null;
        botaoSalvar.textContent = "Adicionar movimentação";
        preencherDataAtual();
    }

    // Editar movimentação
    function editarMovimentacao(indice) {
        const m = movimentacoes[indice];

        document.getElementById("descricao").value = m.descricao;
        document.getElementById("valor").value = m.valor;
        document.getElementById("tipo").value = m.tipo;
        document.getElementById("categoria").value = m.categoria || "Outros";
        campoData.value = m.data || "";

        indiceEdicao = indice;
        botaoSalvar.textContent = "Salvar alterações";

        document.getElementById("descricao").focus();
    }

    // Excluir movimentação
    function excluirMovimentacao(indice) {
        if (!confirm("Deseja excluir esta movimentação?")) return;

        movimentacoes.splice(indice, 1);
        limparFormulario();
        salvarMovimentacoes();
        atualizarPainel();
    }

    // Gráfico de despesas
    function atualizarGrafico() {
        const categorias = {};

        movimentacoes.filter(verificarPeriodo).forEach(m => {
            if (m.tipo === "despesa") {
                const categoria = m.categoria || "Outros";
                categorias[categoria] = (categorias[categoria] || 0) + m.valor;
            }
        });

        const nomes = Object.keys(categorias);
        const valores = Object.values(categorias);
        const mensagem = document.getElementById("mensagem-grafico");
        const canvas = document.getElementById("graficoDespesas");

        if (!mensagem || !canvas) return;

        if (graficoDespesas) {
            graficoDespesas.destroy();
            graficoDespesas = null;
        }

        if (!nomes.length) {
            mensagem.textContent = "Nenhuma despesa registrada neste período.";
            return;
        }

        if (typeof Chart === "undefined") {
            mensagem.textContent = "Não foi possível carregar o gráfico.";
            return;
        }

        mensagem.textContent = "";

        graficoDespesas = new Chart(canvas, {
            type: "doughnut",
            data: {
                labels: nomes,
                datasets: [{
                    data: valores,
                    backgroundColor: [
                        "#327A20", "#5BB434", "#82CC2A",
                        "#A5D66A", "#206B54", "#48A999",
                        "#B8A44C", "#547D9A", "#788B60",
                        "#D4A373"
                    ],
                    borderWidth: 2,
                    borderColor: "#FFFFFF",
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: "bottom" },
                    tooltip: {
                        callbacks: {
                            label: contexto =>
                                contexto.label + ": " + formatarMoeda(contexto.raw)
                        }
                    }
                }
            }
        });
    }

    // Criação dos botões da tabela
    function criarBotao(texto, classe, acao) {
        const botao = document.createElement("button");

        botao.textContent = texto;
        botao.className = classe;
        botao.addEventListener("click", acao);

        return botao;
    }

    // Atualização do painel financeiro
    function atualizarPainel() {
        let receitas = 0;
        let despesas = 0;

        lista.innerHTML = "";

        movimentacoes.forEach((m, indice) => {
            if (!verificarPeriodo(m)) return;

            if (m.tipo === "receita") {
                receitas += m.valor;
            } else {
                despesas += m.valor;
            }

            const linha = document.createElement("tr");

            const dados = [
                formatarData(m.data),
                m.descricao,
                m.tipo === "receita" ? "Receita" : "Despesa",
                m.categoria || "Outros",
                formatarMoeda(m.valor)
            ];

            dados.forEach((dado, posicao) => {
                const coluna = document.createElement("td");
                coluna.textContent = dado;

                if (posicao === 2) {
                    coluna.className = m.tipo;
                }

                linha.appendChild(coluna);
            });

            const acoes = document.createElement("td");

            acoes.appendChild(criarBotao(
                "Editar", "botao-editar",
                () => editarMovimentacao(indice)
            ));

            acoes.appendChild(criarBotao(
                "Excluir", "botao-excluir",
                () => excluirMovimentacao(indice)
            ));

            linha.appendChild(acoes);
            lista.appendChild(linha);
        });

        if (!lista.children.length) {
            lista.innerHTML = `
                <tr>
                    <td colspan="6"
                        style="text-align: center; padding: 30px; color: #687166;">
                        Nenhuma movimentação registrada neste período.
                    </td>
                </tr>
            `;
        }

        document.getElementById("receitas").textContent = formatarMoeda(receitas);
        document.getElementById("despesas").textContent = formatarMoeda(despesas);
        document.getElementById("saldo").textContent = formatarMoeda(receitas - despesas);

        atualizarGrafico();
    }

    // Cadastro de movimentações
    formulario.addEventListener("submit", evento => {
        evento.preventDefault();

        const movimentacao = {
            descricao: document.getElementById("descricao").value.trim(),
            valor: Number(document.getElementById("valor").value),
            tipo: document.getElementById("tipo").value,
            categoria: document.getElementById("categoria").value,
            data: campoData.value
        };

        if (!movimentacao.descricao ||
            !Number.isFinite(movimentacao.valor) ||
            movimentacao.valor <= 0 ||
            !movimentacao.categoria ||
            !movimentacao.data) {

            alert("Preencha os campos corretamente.");
            return;
        }

        if (indiceEdicao === null) {
            movimentacoes.push(movimentacao);
        } else {
            movimentacoes[indiceEdicao] = movimentacao;
        }

        salvarMovimentacoes();
        atualizarPainel();
        limparFormulario();
    });

    // Inicialização
    filtroMes.addEventListener("change", atualizarPainel);
    filtroAno.addEventListener("change", atualizarPainel);

    preencherDataAtual();
    preencherAnos();
    atualizarPainel();
}
