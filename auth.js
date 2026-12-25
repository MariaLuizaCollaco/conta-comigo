
// Recupera os usuários cadastrados
let usuarios = JSON.parse(
    localStorage.getItem("usuarios")
) || [];

// Identifica os formulários
const formularioCadastro =
    document.getElementById("formulario-cadastro");

const formularioLogin =
    document.getElementById("formulario-login");

// Exibe mensagens para o usuário
function exibirMensagem(id, texto, tipo) {

    const mensagem = document.getElementById(id);

    mensagem.textContent = texto;
    mensagem.className = tipo;

}

// =================================
// CADASTRO DE USUÁRIOS
// =================================

if (formularioCadastro) {

    formularioCadastro.addEventListener("submit", function(evento) {

        evento.preventDefault();

        const nome =
            document.getElementById("nome").value.trim();

        const email =
            document.getElementById("email").value.trim().toLowerCase();

        const senha =
            document.getElementById("senha").value;

        const confirmarSenha =
            document.getElementById("confirmar-senha").value;

        // Verifica o nome
        if (!nome) {

            exibirMensagem(
                "mensagem-cadastro",
                "Informe seu nome.",
                "mensagem-erro"
            );

            return;

        }

        // Verifica o tamanho da senha
        if (senha.length < 6) {

            exibirMensagem(
                "mensagem-cadastro",
                "A senha deve ter pelo menos 6 caracteres.",
                "mensagem-erro"
            );

            return;

        }

        // Verifica se as senhas são iguais
        if (senha !== confirmarSenha) {

            exibirMensagem(
                "mensagem-cadastro",
                "As senhas não coincidem.",
                "mensagem-erro"
            );

            return;

        }

        // Verifica se o e-mail já está cadastrado
        const usuarioExistente = usuarios.find(function(usuario) {

            return usuario.email === email;

        });

        if (usuarioExistente) {

            exibirMensagem(
                "mensagem-cadastro",
                "Este e-mail já está cadastrado.",
                "mensagem-erro"
            );

            return;

        }

        // Cria o usuário demonstrativo
        const novoUsuario = {

            nome: nome,
            email: email

        };

        // Adiciona o usuário à lista
        usuarios.push(novoUsuario);

        // Salva os usuários no navegador
        localStorage.setItem(
            "usuarios",
            JSON.stringify(usuarios)
        );

        // Exibe a confirmação
        exibirMensagem(
            "mensagem-cadastro",
            "Conta criada com sucesso!",
            "mensagem-sucesso"
        );

        formularioCadastro.reset();

        // Redireciona para o login
        setTimeout(function() {

            window.location.href = "login.html";

        }, 1500);

    });

}

// =================================
// LOGIN DEMONSTRATIVO
// =================================

if (formularioLogin) {

    formularioLogin.addEventListener("submit", function(evento) {

        evento.preventDefault();

        const email =
            document.getElementById("email").value.trim().toLowerCase();

        const senha =
            document.getElementById("senha").value;

        // Procura o usuário cadastrado
        const usuarioEncontrado = usuarios.find(function(usuario) {

            return usuario.email === email;

        });

        // Verifica se o usuário existe
        if (!usuarioEncontrado) {

            exibirMensagem(
                "mensagem-login",
                "Conta não encontrada. Realize seu cadastro.",
                "mensagem-erro"
            );

            return;

        }

        // Validação demonstrativa da senha
        if (senha.length < 6) {

            exibirMensagem(
                "mensagem-login",
                "Informe uma senha fictícia com pelo menos 6 caracteres.",
                "mensagem-erro"
            );

            return;

        }

        // Registra o usuário conectado
        sessionStorage.setItem(
            "usuarioLogado",
            JSON.stringify(usuarioEncontrado)
        );

        // Redireciona para o painel
        window.location.href = "painel.html";

    });

}
// =================================
// IDENTIFICAÇÃO E SAÍDA DO USUÁRIO
// =================================

const nomeUsuario =
    document.getElementById("nome-usuario");

const botaoSair =
    document.getElementById("botao-sair");

// Recupera o usuário conectado
const usuarioLogado = JSON.parse(
    sessionStorage.getItem("usuarioLogado")
);

// Verifica se estamos no painel financeiro
if (nomeUsuario) {

    // Verifica se existe um usuário conectado
    if (!usuarioLogado) {

        window.location.replace("login.html");

    } else {

        // Exibe o primeiro nome do usuário
        const primeiroNome =
            usuarioLogado.nome.split(" ")[0];

        nomeUsuario.textContent =
            "Olá, " + primeiroNome + "!";

    }

}

// Botão de sair
if (botaoSair) {

    botaoSair.addEventListener("click", function() {

        const confirmar = confirm(
            "Deseja sair da sua conta?"
        );

        if (confirmar) {

            sessionStorage.removeItem("usuarioLogado");

            window.location.replace("login.html");

        }

    });

}

