
let receitas = 0;
let despesas = 0;
let saldo = 0;

const formulario = document.getElementById("formulario");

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

    // Limpa o formulário
    formulario.reset();

});