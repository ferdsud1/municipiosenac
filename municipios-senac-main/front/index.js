const API = "http://127.0.0.1:3000/municipios";

const CLIENT_API_KEY = "SUA_CHAVE_SECRETA_MUITO_FORTE_123456";


const listagem = document.getElementById("listagem");
const btnCarregar = document.getElementById("btn");

let todosDados = [];
let posicao = 0;
const LIMITE = 3;

// Carregar dados ao clicar
btnCarregar.addEventListener("click", carregarMunicipios);

// --------------------------------------------------
// BUSCAR TODOS
// --------------------------------------------------
async function carregarMunicipios() {
    try {
        const resposta = await fetch(API,{
            headers:{
                'minha-chave' : CLIENT_API_KEY
            }
        });
        todosDados = await resposta.json();

        listagem.innerHTML = "";
        posicao = 0;

        carregarMais();

    } catch (erro) {
        console.error("Erro:", erro.message);
    }
}

// --------------------------------------------------
// MOSTRAR MAIS 3
// --------------------------------------------------
function carregarMais() {
    const parte = todosDados.slice(posicao, posicao + LIMITE);
    parte.forEach(m => criarCard(m));
    posicao += LIMITE;
}

// --------------------------------------------------
// VOLTAR 3
// --------------------------------------------------
function carregarAnterior() {
    posicao = Math.max(0, posicao - LIMITE * 2);
    listagem.innerHTML = "";
    carregarMais();
}

// --------------------------------------------------
// CRIA CARD
// --------------------------------------------------
function criarCard(m) {
    const card = document.createElement("div");
    card.classList.add("card");

    card.innerHTML = `
        <h3>${m.nome} (${m.estado})</h3>
        <p>${m.caracteristica}</p>
        <button onclick="deletar(${m.id})">Excluir</button>
        <button onclick="abrirModal(${m.id})">Editar</button>
    `;

    listagem.appendChild(card);
}

// --------------------------------------------------
// SCROLL GLOBAL
// --------------------------------------------------
window.addEventListener("scroll", () => {
    const top = window.scrollY;
    const alturaPagina = document.documentElement.scrollHeight;
    const alturaJanela = window.innerHeight;
    console.log("alturaPagina ", alturaPagina)
    console.log("alturaJanela ", alturaPagina)
    console.log((top + alturaJanela >= alturaPagina - 5))

    // Scroll para baixo → carregar mais
    if (top + alturaJanela >= alturaPagina - 5) {
        console.log("⬇ Rolou para BAIXO");
        carregarMais();
    }

    // Scroll topo → voltar
    if (top === 0) {
        console.log("⬆ Rolou para CIMA");
        carregarAnterior();
    }
});

// --------------------------------------------------
// DELETAR
// --------------------------------------------------
// --------------------------------------------------
// DELETAR (Versão Otimizada)
// --------------------------------------------------
async function deletar(id) {
    // É sempre bom confirmar antes de uma ação destrutiva
    if (!confirm("Deseja realmente excluir este registro?")) return;

    try {
        const resposta = await fetch(`${API}/${id}`, {
            method: "DELETE",
            headers: {
                "minha-chave": CLIENT_API_KEY, // Mantém o padrão de segurança
                "Content-Type": "application/json"
            }
        });

        if (resposta.ok) {
            console.log(`ID ${id} deletado com sucesso.`);
            // Recarrega a lista para mostrar os dados atualizados
            carregarMunicipios();
        } else {
            alert("Erro ao excluir o município. Verifique suas permissões.");
        }
    } catch (erro) {
        console.error("Erro na conexão ao deletar:", erro.message);
    }
}
// --------------------------------------------------
// MODAL (Editar)
// --------------------------------------------------
async function abrirModal(id) {
    try {
        const resp = await fetch(`${API}/${id}`, {
            headers: { "minha-chave": CLIENT_API_KEY } // Autenticação aqui também
        });
        
        if (!resp.ok) throw new Error("Não foi possível carregar os dados");

        const m = await resp.json();

        document.getElementById("editId").value = m.id;
        document.getElementById("editNome").value = m.nome;
        document.getElementById("editUF").value = m.estado;
        document.getElementById("editCaract").value = m.caracteristica;

        document.getElementById("modalEditar").style.display = "flex";
    } catch (erro) {
        alert(erro.message);
    }
}

function fecharModal() {
    document.getElementById("modalEditar").style.display = "none";
}


document.getElementById("btnSalvarEdicao").addEventListener("click", async () => {
    const id = document.getElementById("editId").value;
    const nome = document.getElementById("editNome").value;
    const estado = document.getElementById("editUF").value;
    const caracteristica = document.getElementById("editCaract").value;

    const atualizado = { nome, estado, caracteristica };

    try {
        const resposta = await fetch(`${API}/${id}`, {
            method: "PUT",
            headers: { 
                "Content-Type": "application/json",
                "minha-chave": CLIENT_API_KEY // Adicionada a autenticação
            },
            body: JSON.stringify(atualizado)
        });

        if (resposta.ok) {
            fecharModal();
            carregarMunicipios(); // Recarrega a lista para mostrar o nome novo
            alert("Atualizado com sucesso!");
        } else {
            alert("Erro ao salvar alterações.");
        }
    } catch (erro) {
        console.error("Erro no PUT:", erro);
    }
});

    fecharModal();
    carregarMunicipios();
