document.addEventListener('DOMContentLoaded', () => {
    const products = [
        { id: 1, name: 'Garrafa Térmica', price: 39.00, image: 'img/Garrafa de Agua.png' },
        { id: 2, name: 'Cafeína', price: 31.90, image: 'img/Cafeína.png' },
        { id: 3, name: 'Whey Protein Chocolate', price: 79.99, image: 'img/whey protein chocolate.png' },
        { id: 4, name: 'Whey Protein Morango', price: 78.99, image: 'img/whey protein strawberry2.png' },
        { id: 5, name: 'Toalha', price: 34.40, image: 'img/toalha.png' },
        { id: 6, name: 'Camiseta Aluno', price: 99.99, image: 'img/camisa.png' },
        { id: 7, name: 'Whey Protein Sachê', price: 67.90, image: 'img/sache.png' },
        { id: 8, name: 'Creatina', price: 87.90, image: 'img/creatina.png' }
    ];

    const productGrid = document.getElementById('product-grid');
    const cartCountElement = document.getElementById('cart-count');
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    function renderProducts() {
        if (!productGrid) return;

        productGrid.innerHTML = products.map(product => `
            <div class="col-lg-3 col-md-4 col-sm-6 mb-4">
                <div class="product-card h-100 d-flex flex-column">
                    <img src="${product.image}" class="card-img-top" alt="${product.name}">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${product.name}</h5>
                        <p class="card-text fw-bold fs-5 mt-auto">R$ ${product.price.toFixed(2).replace('.', ',')}</p>
                        <button class="btn btn-warning fw-bold w-100 mt-2" onclick="addToCart(${product.id}, '${product.name.replace(/'/g, "\\'")}', ${product.price}, '${product.image}')">Adicionar ao Carrinho</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    window.addToCart = (id, name, price, image) => {
        const existingItem = cart.find(item => item.id === id);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ id, name, price, image, quantity: 1 });
        }
        updateCart();
        showToast(`'${name}' foi adicionado ao carrinho!`);
    };

    function updateCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCountElement) {
            cartCountElement.textContent = totalItems;
            cartCountElement.style.display = totalItems > 0 ? 'block' : 'none';
        }
    }

    function showToast(message) {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;

        const toastEl = document.createElement('div');
        toastEl.className = 'toast align-items-center text-bg-dark border-0 show';
        toastEl.innerHTML = `
        <div class="d-flex">
          <div class="toast-body">${message}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
      `;
        toastContainer.appendChild(toastEl);

        const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
        toast.show();
        toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
    }

    renderProducts();
    updateCart();
});