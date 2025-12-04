document.addEventListener('DOMContentLoaded', () => {
    const cartContent = document.getElementById('cart-content');
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    function renderCart() {
        if (!cartContent) return;

        if (cart.length === 0) {
            cartContent.innerHTML = `
                <div class="text-center py-5">
                    <i class="bi bi-cart-x" style="font-size: 5rem; color: #ccc;"></i>
                    <h3 class="mt-4">Seu carrinho está vazio</h3>
                    <p class="text-muted">Adicione produtos da nossa loja para continuar.</p>
                    <a href="loja.html" class="btn btn-warning fw-bold mt-3">Ir para a Loja</a>
                </div>`;
            return;
        }

        const itemsHtml = cart.map(item => `
            <div class="d-flex align-items-center gap-3 mb-4">
                <div class="flex-shrink-0">
                    <img src="img/planos.png" alt="${item.name}" width="100" class="rounded">
                </div>
                <div class="flex-grow-1">
                    <h5 class="mb-1">${item.name}</h5>
                    <p class="text-muted mb-1">R$ ${item.price.toFixed(2).replace('.', ',')}</p>
                </div>
                <div class="flex-shrink-0 text-end">
                     ${item.type !== 'plan' ?
                `<div class="d-flex align-items-center border rounded-pill p-1">
                        <button class="btn btn-sm" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span class="mx-2">${item.quantity}</span>
                        <button class="btn btn-sm" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>` : '<span class="text-muted">Plano Mensal</span>'
            }
                </div>
                 <div class="flex-shrink-0">
                    <h5 class="fw-bold">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</h5>
                </div>
                <div class="flex-shrink-0">
                    <button class="btn btn-outline-danger btn-sm" onclick="removeFromCart(${item.id})"><i class="bi bi-trash3"></i></button>
                </div>
            </div>
        `).join('');

        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        cartContent.innerHTML = `
            <div class="row g-5">
                <div class="col-lg-7">
                    <div class="cart-card">
                        <h4 class="mb-4">Itens no Carrinho</h4>
                        ${itemsHtml}
                    </div>
                </div>
                <div class="col-lg-5">
                    <div class="cart-card payment-card text-white">
                        <h4 class="mb-4 fw-bold">Resumo da Compra</h4>
                        <div class="d-flex justify-content-between mb-2"><span>Subtotal:</span><span>R$ ${subtotal.toFixed(2).replace('.', ',')}</span></div>
                        <div class="d-flex justify-content-between mb-3"><span>Frete:</span><span>Grátis</span></div>
                        <hr style="border-color: #444;">
                        <div class="d-flex justify-content-between fw-bold fs-5 mb-4"><span>Total:</span><span>R$ ${subtotal.toFixed(2).replace('.', ',')}</span></div>
                        
                        <h5 class="mb-3">Pagamento</h5>
                        <form id="payment-form">
                            <div class="mb-3">
                                <input type="text" class="form-control custom-input-dark" placeholder="Nome no Cartão" required>
                            </div>
                            <div class="mb-3">
                                <input type="text" class="form-control custom-input-dark" id="cardNumber" placeholder="Número do Cartão" required>
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <input type="text" class="form-control custom-input-dark" id="cardExpiry" placeholder="Validade (MM/AA)" required>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <input type="text" class="form-control custom-input-dark" id="cardCvv" placeholder="CVV" required>
                                </div>
                            </div>
                            <div class="d-grid">
                                <button type="submit" id="checkoutButton" class="btn btn-warning fw-bold btn-lg">Finalizar Compra</button>
                            </div>
                        </form>
                        <div id="payment-feedback" class="text-center mt-3 fw-bold text-success"></div>
                    </div>
                </div>
            </div>`;

        initCardMasks();

        document.getElementById('payment-form').addEventListener('submit', handleCheckout);
    }

    window.updateQuantity = (id, change) => {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                removeFromCart(id);
            } else {
                localStorage.setItem('cart', JSON.stringify(cart));
                renderCart();
            }
        }
    };

    window.removeFromCart = (id) => {
        cart = cart.filter(item => item.id !== id);
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
    };

    function handleCheckout(e) {
        e.preventDefault();

        const checkoutButton = document.getElementById('checkoutButton');
        const feedbackDiv = document.getElementById('payment-feedback');

        checkoutButton.disabled = true;
        checkoutButton.innerHTML = `
            <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
            Processando...`;

        feedbackDiv.textContent = "Obrigado por comprar na nossa loja!";

        setTimeout(() => {
            localStorage.removeItem('cart');
            cart = [];
            renderCart();
        }, 3000);
    }

    function initCardMasks() {
        const cardNumber = document.getElementById('cardNumber');
        const cardExpiry = document.getElementById('cardExpiry');
        const cardCvv = document.getElementById('cardCvv');

        if (cardNumber) {
            cardNumber.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').slice(0, 19);
            });
        }
        if (cardExpiry) {
            cardExpiry.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '').replace(/(\d{2})(?=\d)/g, '$1/').slice(0, 5);
            });
        }
        if (cardCvv) {
            cardCvv.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '').slice(0, 3);
            });
        }
    }

    renderCart();
});