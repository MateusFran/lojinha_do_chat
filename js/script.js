// Produtos disponíveis na loja
const products = {
    1: { name: 'Desinfetante Multiuso', price: 12.90, category: 'desinfetantes' },
    2: { name: 'Sabão Líquido Premium', price: 8.50, category: 'detergentes' },
    3: { name: 'Álcool 70%', price: 6.90, category: 'desinfetantes' },
    4: { name: 'Limpa Vidros', price: 9.90, category: 'multipropósito' },
    5: { name: 'Bactericida Hospitalar', price: 18.50, category: 'desinfetantes' },
    6: { name: 'Detergente Neutro', price: 4.90, category: 'detergentes' },
    7: { name: 'Sabão em Pó', price: 7.50, category: 'detergentes' },
    8: { name: 'Limpador Multiuso', price: 11.90, category: 'multipropósito' },
    9: { name: 'Removedor de Cera', price: 14.90, category: 'multipropósito' },
    10: { name: 'Limpa Vaso Sanitário', price: 8.90, category: 'especiais' },
    11: { name: 'Aromatizador de Ambiente', price: 12.50, category: 'especiais' },
    12: { name: 'Cera Incolor', price: 16.90, category: 'especiais' },
    13: { name: 'Desengordurante', price: 13.90, category: 'especiais' },
    14: { name: 'Cloro Ativo', price: 9.50, category: 'especiais' },
    15: { name: 'Tira Manchas', price: 11.50, category: 'especiais' }
};

// Carrinho de compras
let cart = JSON.parse(localStorage.getItem('cleanpro-cart')) || {};

// Elementos DOM
const cartIcon = document.querySelector('.cart-icon');
const cartCount = document.querySelector('.cart-count');
const cartModal = document.getElementById('cartModal');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const closeCart = document.querySelector('.close-cart');

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    updateCartDisplay();
    
    // Event listeners para adicionar produtos ao carrinho
    document.querySelectorAll('.btn-add-cart').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-product');
            addToCart(productId);
        });
    });

    // Event listeners para carrinho
    if (cartIcon) {
        cartIcon.addEventListener('click', openCart);
    }
    
    if (closeCart) {
        closeCart.addEventListener('click', closeCartModal);
    }

    // Fechar carrinho clicando fora
    cartModal?.addEventListener('click', function(e) {
        if (e.target === cartModal) {
            closeCartModal();
        }
    });

    // Botões do carrinho
    document.querySelector('.btn-clear-cart')?.addEventListener('click', clearCart);
    document.querySelector('.btn-checkout')?.addEventListener('click', checkout);

    // Filtros de produtos (apenas na página de produtos)
    if (document.querySelector('.filter-btn')) {
        initializeFilters();
    }

    // FAQ (apenas na página de contato)
    if (document.querySelector('.faq-item')) {
        initializeFAQ();
    }

    // Formulário de contato
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }

    // Newsletter
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', handleNewsletter);
    }
});

// Funções do carrinho
function addToCart(productId) {
    const product = products[productId];
    if (!product) return;

    if (cart[productId]) {
        cart[productId].quantity += 1;
    } else {
        cart[productId] = {
            ...product,
            quantity: 1
        };
    }

    saveCart();
    updateCartDisplay();
    showNotification(`${product.name} adicionado ao carrinho!`, 'success');
}

function removeFromCart(productId) {
    if (cart[productId]) {
        if (cart[productId].quantity > 1) {
            cart[productId].quantity -= 1;
        } else {
            delete cart[productId];
        }
        saveCart();
        updateCartDisplay();
        renderCartItems();
    }
}

function updateQuantity(productId, change) {
    if (cart[productId]) {
        cart[productId].quantity += change;
        if (cart[productId].quantity <= 0) {
            delete cart[productId];
        }
        saveCart();
        updateCartDisplay();
        renderCartItems();
    }
}

function clearCart() {
    cart = {};
    saveCart();
    updateCartDisplay();
    renderCartItems();
    showNotification('Carrinho limpo!', 'info');
}

function saveCart() {
    localStorage.setItem('cleanpro-cart', JSON.stringify(cart));
}

function updateCartDisplay() {
    const totalItems = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = Object.values(cart).reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
    
    if (cartTotal) {
        cartTotal.textContent = totalPrice.toFixed(2).replace('.', ',');
    }
}

function openCart() {
    renderCartItems();
    cartModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeCartModal() {
    cartModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function renderCartItems() {
    if (!cartItems) return;

    if (Object.keys(cart).length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Seu carrinho está vazio</p>
            </div>
        `;
        return;
    }

    cartItems.innerHTML = Object.entries(cart).map(([id, item]) => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>R$ ${item.price.toFixed(2).replace('.', ',')}</p>
            </div>
            <div class="cart-item-controls">
                <button class="quantity-btn" onclick="updateQuantity(${id}, -1)">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${id}, 1)">+</button>
                <button class="remove-item" onclick="removeFromCart(${id})">Remover</button>
            </div>
        </div>
    `).join('');
}

function checkout() {
    if (Object.keys(cart).length === 0) {
        showNotification('Seu carrinho está vazio!', 'error');
        return;
    }

    const total = Object.values(cart).reduce((sum, item) => sum + (item.price * item.quantity), 0);
    showNotification(`Pedido finalizado! Total: R$ ${total.toFixed(2).replace('.', ',')}`, 'success');
    
    // Limpar carrinho após checkout
    setTimeout(() => {
        clearCart();
        closeCartModal();
    }, 2000);
}

// Filtros de produtos
function initializeFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Atualizar botões ativos
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filtrar produtos
            productCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    card.style.display = 'block';
                    card.style.animation = 'fadeIn 0.5s ease';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

// FAQ
function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', function() {
            // Fechar outros itens
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle do item atual
            item.classList.toggle('active');
        });
    });
}

// Formulário de contato
function handleContactForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Validação simples
    if (!data.name || !data.email || !data.subject || !data.message) {
        showNotification('Por favor, preencha todos os campos obrigatórios.', 'error');
        return;
    }
    
    // Simular envio
    showNotification('Mensagem enviada com sucesso! Entraremos em contato em breve.', 'success');
    e.target.reset();
}

// Newsletter
function handleNewsletter(e) {
    e.preventDefault();
    
    const email = e.target.querySelector('input[type="email"]').value;
    
    if (!email) {
        showNotification('Por favor, insira um e-mail válido.', 'error');
        return;
    }
    
    showNotification('E-mail cadastrado com sucesso!', 'success');
    e.target.reset();
}

// Sistema de notificações
function showNotification(message, type = 'info') {
    // Remover notificação existente
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Criar nova notificação
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Adicionar estilos
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 1rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1001;
        min-width: 300px;
        animation: slideIn 0.3s ease;
    `;
    
    // Adicionar ao DOM
    document.body.appendChild(notification);
    
    // Fechar notificação
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => notification.remove());
    
    // Auto remover após 5 segundos
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

function getNotificationColor(type) {
    const colors = {
        success: '#27ae60',
        error: '#e74c3c',
        info: '#3498db',
        warning: '#f39c12'
    };
    return colors[type] || colors.info;
}

// Adicionar estilos de animação
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .notification-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .notification-close:hover {
        opacity: 0.8;
    }
`;
document.head.appendChild(style);

// Smooth scroll para links âncora
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Lazy loading para imagens (se houver)
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}