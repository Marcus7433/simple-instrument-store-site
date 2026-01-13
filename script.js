document.addEventListener('DOMContentLoaded', () => {
    
    // --- MENU LATERAL ---
    const sidebar = document.getElementById('sidebar');
    const openBtn = document.getElementById('open-sidebar');
    const closeBtn = document.getElementById('close-sidebar');
    const overlay = document.getElementById('overlay');

    if (openBtn && sidebar && overlay) {
        function toggleSidebar() {
            sidebar.classList.toggle('active');
            overlay.classList.toggle('active');
            document.body.style.overflow = sidebar.classList.contains('active') ? 'hidden' : 'auto';
        }
        openBtn.addEventListener('click', toggleSidebar);
        if(closeBtn) closeBtn.addEventListener('click', toggleSidebar);
        overlay.addEventListener('click', toggleSidebar);
    }

    // --- CARROSSEL ---
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        const prevBtn = card.querySelector('.prev');
        const nextBtn = card.querySelector('.next');
        const images = card.querySelectorAll('.carousel-images img');
        let currentIndex = 0;

        function showImage(index) {
            images.forEach(img => img.classList.remove('active'));
            images[index].classList.add('active');
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                currentIndex++;
                if (currentIndex >= images.length) currentIndex = 0;
                showImage(currentIndex);
            });
        }
        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                currentIndex--;
                if (currentIndex < 0) currentIndex = images.length - 1;
                showImage(currentIndex);
            });
        }
    });

    // --- FILTRO, BREADCRUMB E RESET ---
    const catBtns = document.querySelectorAll('.cat-btn');
    const todosProdutos = document.querySelectorAll('.product-card');
    const breadcrumbTexto = document.getElementById('breadcrumb-texto'); 
    const btnSidebarInicio = document.getElementById('btn-sidebar-inicio');
    const btnBreadcrumbHome = document.getElementById('btn-breadcrumb-home');

    function filtrarProdutos(categoria) {
        catBtns.forEach(btn => {
            if (btn.innerText === categoria) btn.classList.add('active');
            else btn.classList.remove('active');
        });
        if (breadcrumbTexto) breadcrumbTexto.innerText = categoria;

        todosProdutos.forEach(produto => {
            const categoriaProduto = produto.querySelector('.category-tag').innerText;
            if (categoria === 'Todos' || categoriaProduto === categoria) {
                produto.style.display = ''; 
            } else {
                produto.style.display = 'none';
            }
        });
    }

    catBtns.forEach(btn => {
        btn.addEventListener('click', () => filtrarProdutos(btn.innerText));
    });

    function voltarAoInicio(e) {
        if(e) e.preventDefault();
        alternarTela(false);
        if (sidebar.classList.contains('active')) toggleSidebar();
        filtrarProdutos('Todos');
    }

    if (btnSidebarInicio) btnSidebarInicio.addEventListener('click', voltarAoInicio);
    if (btnBreadcrumbHome) btnBreadcrumbHome.addEventListener('click', voltarAoInicio);
});


// ============================================================================
// LÓGICA DO CARRINHO
// ============================================================================
let carrinho = [];

function adicionarProduto(elementoBotao) {
    const card = elementoBotao.closest('.product-card');
    const nome = card.querySelector('h3').innerText;
    const precoTexto = card.querySelector('.price').innerText;
    
    // Pega a imagem que está ACTIVE (visível) no momento
    let imagemSrc = '';
    const imgAtiva = card.querySelector('.carousel-images img.active');
    imagemSrc = imgAtiva ? imgAtiva.src : card.querySelector('.carousel-images img').src;

    processarCompra(nome, precoTexto, imagemSrc);
    
    // Feedback visual
    const textoOriginal = elementoBotao.innerText;
    elementoBotao.innerText = "Adicionado! ✓";
    elementoBotao.style.backgroundColor = "#10b981";
    setTimeout(() => {
        elementoBotao.innerText = textoOriginal;
        elementoBotao.style.backgroundColor = "";
    }, 1500);
}

// Função auxiliar para processar a lógica
function processarCompra(nome, precoTexto, imagemSrc) {
    const preco = parseFloat(precoTexto.replace('R$', '').replace('.', '').replace(',', '.').trim());
    const itemExistente = carrinho.find(item => item.nome === nome);

    if (itemExistente) {
        itemExistente.qtd++;
    } else {
        carrinho.push({ nome: nome, preco: preco, img: imagemSrc, qtd: 1 });
    }
    atualizarContador();
}

function atualizarContador() {
    const contador = document.getElementById('cart-count');
    const totalItens = carrinho.reduce((total, item) => total + item.qtd, 0);
    contador.innerText = totalItens;
}

function renderizarCarrinho() {
    const tbody = document.getElementById('itens-carrinho-body');
    const totalElement = document.getElementById('total-carrinho');
    tbody.innerHTML = '';
    let totalGeral = 0;

    if (carrinho.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 2rem;">Seu carrinho está vazio.</td></tr>';
        totalElement.innerText = 'R$ 0,00';
        return;
    }

    carrinho.forEach((item, index) => {
        const totalItem = item.preco * item.qtd;
        totalGeral += totalItem;
        tbody.innerHTML += `
            <tr>
                <td><div style="display:flex;align-items:center;gap:10px;"><img src="${item.img}" width="50" height="50" style="object-fit:cover;border-radius:4px;"><strong>${item.nome}</strong></div></td>
                <td>${item.preco.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</td>
                <td><div class="qty-group"><button class="btn-qty" onclick="alterarQtd(${index}, -1)">-</button><span>${item.qtd}</span><button class="btn-qty" onclick="alterarQtd(${index}, 1)">+</button></div></td>
                <td><strong>${totalItem.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</strong></td>
                <td><button class="btn-remove" onclick="removerItem(${index})"><i class="fas fa-trash"></i></button></td>
            </tr>`;
    });
    totalElement.innerText = totalGeral.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
}

function alterarQtd(index, mudanca) {
    if (carrinho[index].qtd + mudanca > 0) {
        carrinho[index].qtd += mudanca;
    } else {
        if (confirm("Remover item?")) carrinho.splice(index, 1);
    }
    renderizarCarrinho();
    atualizarContador();
}

function removerItem(index) {
    carrinho.splice(index, 1);
    renderizarCarrinho();
    atualizarContador();
}

function alternarTela(mostrarCarrinho) {
    const vitrine = document.getElementById('vitrine-produtos');
    const telaCarrinho = document.getElementById('carrinho-tela');
    const paginacao = document.querySelector('.pagination');
    const filtros = document.querySelector('.categories'); 

    if (mostrarCarrinho) {
        vitrine.style.display = 'none';
        if(paginacao) paginacao.style.display = 'none';
        if(filtros) filtros.style.display = 'none';
        telaCarrinho.classList.remove('hidden');
        telaCarrinho.style.display = 'block';
        renderizarCarrinho();
    } else {
        telaCarrinho.style.display = 'none';
        telaCarrinho.classList.add('hidden');
        vitrine.style.display = 'grid'; 
        if(paginacao) paginacao.style.display = 'flex';
        if(filtros) filtros.style.display = 'flex';
    }
}


// ============================================================================
// LÓGICA DA MODAL DE DETALHES
// ============================================================================

// Variáveis temporárias para guardar o produto aberto na modal
let modalProdutoAtual = { nome: '', preco: '', img: '' };

function abrirModal(elementoClicado) {
    const modal = document.getElementById('modal-produto');
    const card = elementoClicado.closest('.product-card');

    // 1. Coleta dados do card
    const titulo = card.querySelector('h3').innerText;
    const preco = card.querySelector('.price').innerText;
    const descricao = card.getAttribute('data-description');
    
    // Pega a imagem ATIVA do carrossel
    const imgAtiva = card.querySelector('.carousel-images img.active');
    const srcImagem = imgAtiva ? imgAtiva.src : card.querySelector('.carousel-images img').src;

    // 2. Preenche a Modal
    document.getElementById('modal-titulo').innerText = titulo;
    document.getElementById('modal-preco').innerText = preco;
    document.getElementById('modal-descricao').innerText = descricao;
    document.getElementById('modal-img').src = srcImagem;

    // Guarda dados caso clique em comprar dentro da modal
    modalProdutoAtual = { nome: titulo, preco: preco, img: srcImagem };

    // 3. Mostra a Modal
    modal.classList.remove('hidden');
    modal.classList.add('active');
}

function fecharModal() {
    const modal = document.getElementById('modal-produto');
    modal.classList.remove('active');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300); // Espera animação acabar
}

// Permite adicionar ao carrinho diretamente da modal
function adicionarDoModal() {
    processarCompra(modalProdutoAtual.nome, modalProdutoAtual.preco, modalProdutoAtual.img);
    alert('Produto adicionado ao carrinho!');
    fecharModal();
}

// Fechar se clicar fora da caixa branca
document.getElementById('modal-produto').addEventListener('click', (e) => {
    if (e.target.id === 'modal-produto') {
        fecharModal();
    }
});