
let receitas = 0;
let despesas = 0;
let saldo = 0;

const formulario = document.getElementById("formulario");
const lista = document.getElementById("lista-movimentacoes");

formulario.addEventListener("submit", function(evento) {

    evento.preventDefault();

    // Captura os dados do formulário
    const descricao = document.getElementById("descricao").value;
    const valor = Number(document.getElementById("valor").value);
    const tipo = document.getElementById("tipo").value;

    // Calcula as receitas e despesas
    if (tipo === "receita") {
        receitas = receitas + valor;
    } else {
        despesas = despesas + valor;
    }

    // Calcula o saldo
    saldo = receitas - despesas;

    // Atualiza os valores na tela
    document.getElementById("receitas").textContent =
        "R$ " + receitas.toFixed(2);

    document.getElementById("despesas").textContent =
        "R$ " + despesas.toFixed(2);

    document.getElementById("saldo").textContent =
        "R$ " + saldo.toFixed(2);

    // Cria uma nova linha no histórico
    const linha = document.createElement("tr");

    // Cria a coluna de descrição
    const colunaDescricao = document.createElement("td");
    colunaDescricao.textContent = descricao;

    // Cria a coluna de tipo
    const colunaTipo = document.createElement("td");

    // Diferencia receitas e despesas
    if (tipo === "receita") {
        colunaTipo.textContent = "Receita";
        colunaTipo.classList.add("receita");
    } else {
        colunaTipo.textContent = "Despesa";
        colunaTipo.classList.add("despesa");
    }

    // Cria a coluna de valor
    const colunaValor = document.createElement("td");
    colunaValor.textContent = "R$ " + valor.toFixed(2);

    // Adiciona as colunas à linha
    linha.appendChild(colunaDescricao);
    linha.appendChild(colunaTipo);
    linha.appendChild(colunaValor);

    // Adiciona a linha ao histórico
    lista.appendChild(linha);

    // Limpa o formulário
    formulario.reset();

});