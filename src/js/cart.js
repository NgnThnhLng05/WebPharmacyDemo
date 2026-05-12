// Cart Management System
class Cart {
    constructor() {
        this.items = this.loadFromStorage() || [];
        this.eventListenersSetup = false;
        this.setupEventListeners();
        this.updateCartCount();
    }

    setupEventListeners() {
        // Prevent setting up listeners multiple times
        if (this.eventListenersSetup) return;
        this.eventListenersSetup = true;

        // Cart button to open modal
        const cartBtn = document.querySelector('.cart-btn');
        cartBtn?.addEventListener('click', () => this.openCartModal());

        // Close cart modal
        document.querySelectorAll('[data-cart-close]').forEach(el => {
            el.addEventListener('click', () => this.closeCartModal());
        });

        // Add to cart buttons on product cards
        document.querySelectorAll('.btn-add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleAddToCart(e));
        });

        // Modal buttons
        const modalAddCart = document.getElementById('modalAddCart');
        const modalBuyNow = document.getElementById('modalBuyNow');
        
        modalAddCart?.addEventListener('click', () => this.addCurrentProductToCart());
        modalBuyNow?.addEventListener('click', () => {
            this.addCurrentProductToCart();
            this.openCartModal();
        });

        // Modal quantity controls
        const qtyButtons = document.querySelectorAll('.modal-quantity [data-action]');
        qtyButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleModalQuantityChange(e));
        });

        // Checkout button
        document.getElementById('checkoutBtn')?.addEventListener('click', () => this.checkout());
    }

    handleModalQuantityChange(e) {
        const action = e.target.getAttribute('data-action');
        const qtySpan = document.getElementById('modalQty');
        let qty = parseInt(qtySpan?.textContent || 1);

        if (action === 'increase') {
            qty++;
        } else if (action === 'decrease') {
            qty = Math.max(1, qty - 1);
        }

        qtySpan.textContent = qty;
    }

    handleAddToCart(e) {
        e.preventDefault();
        const productCard = e.target.closest('.product-card');
        if (!productCard) return;

        const product = this.getProductFromCard(productCard);
        this.addItem(product);
        this.showToast('Đã thêm vào giỏ hàng thành công!');
    }

    getProductFromCard(card) {
        const img = card.querySelector('.product-image');
        const desc = card.querySelector('.product-desc');
        const price = card.querySelector('.product-price');
        const productName = desc?.textContent || 'Sản phẩm';

        return {
            id: this.generateProductId(productName),
            name: productName,
            price: this.parsePrice(price?.textContent || '0'),
            image: img?.src || '',
            quantity: 1,
            originalPrice: this.parsePrice(card.querySelector('.original-price')?.textContent || '0')
        };
    }

    generateProductId(productName) {
        // Create a stable ID based on product name
        return 'product-' + productName.replace(/\s+/g, '-').toLowerCase().substring(0, 50);
    }

    parsePrice(priceText) {
        const match = priceText.match(/\d+/g);
        return match ? parseInt(match.join('')) : 0;
    }

    addItem(product) {
        // Check if product already exists
        const existingItem = this.items.find(item => item.name === product.name);
        
        if (existingItem) {
            existingItem.quantity += product.quantity;
        } else {
            this.items.push(product);
        }

        this.saveToStorage();
        this.updateCartCount();
    }

    removeItem(itemId) {
        this.items = this.items.filter(item => item.id !== itemId);
        this.saveToStorage();
        this.updateCartCount();
        this.renderCartItems();
    }

    updateQuantity(itemId, quantity) {
        const item = this.items.find(item => item.id === itemId);
        if (item) {
            item.quantity = Math.max(1, quantity);
            this.saveToStorage();
            this.updateCartCount();
            this.renderCartItems();
        }
    }

    getTotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price).replace('₫', 'đ').trim();
    }

    updateCartCount() {
        const badge = document.getElementById('cartCountBadge');
        // Calculate total quantity instead of item types count
        const totalQuantity = this.items.reduce((sum, item) => sum + item.quantity, 0);
        
        if (totalQuantity > 0) {
            badge.textContent = totalQuantity;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    openCartModal() {
        const modal = document.getElementById('cartModal');
        modal?.classList.remove('hidden');
        this.renderCartItems();
    }

    closeCartModal() {
        const modal = document.getElementById('cartModal');
        modal?.classList.add('hidden');
    }

    renderCartItems() {
        const container = document.getElementById('cartItemsContainer');
        const emptyMsg = document.getElementById('cartEmpty');
        const footer = document.getElementById('cartFooter');

        if (this.items.length === 0) {
            container.innerHTML = '';
            emptyMsg.classList.remove('hidden');
            footer.classList.add('hidden');
            return;
        }

        emptyMsg.classList.add('hidden');
        footer.classList.remove('hidden');

        container.innerHTML = this.items.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">
                        <span class="price">${this.formatPrice(item.price)}</span>
                        ${item.originalPrice ? `<span class="original-price">${this.formatPrice(item.originalPrice)}</span>` : ''}
                    </div>
                </div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="cart.updateQuantity('${item.id}', ${item.quantity - 1})">−</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="cart.updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                </div>
                <div class="cart-item-total">
                    <span>${this.formatPrice(item.price * item.quantity)}</span>
                </div>
                <button class="cart-item-delete" onclick="cart.removeItem('${item.id}')">🗑</button>
            </div>
        `).join('');

        this.updateSummary();
    }

    updateSummary() {
        const subtotal = this.getTotal();
        const discount = 0; // You can add discount logic here
        const total = subtotal - discount;

        document.getElementById('cartSubtotal').textContent = this.formatPrice(subtotal);
        document.getElementById('cartDiscount').textContent = this.formatPrice(discount);
        document.getElementById('cartTotal').textContent = this.formatPrice(total);
    }

    addCurrentProductToCart() {
        const modalTitle = document.getElementById('modalProductTitle')?.textContent;
        const modalPrice = document.getElementById('modalProductPrice')?.textContent;
        const modalImage = document.getElementById('modalProductImage')?.src;
        const modalQty = parseInt(document.getElementById('modalQty')?.textContent || 1);

        const product = {
            id: this.generateProductId(modalTitle),
            name: modalTitle,
            price: this.parsePrice(modalPrice),
            image: modalImage,
            quantity: modalQty
        };

        this.addItem(product);
        this.showToast('Đã thêm vào giỏ hàng thành công!');

        // Reset modal quantity
        document.getElementById('modalQty').textContent = '1';

        // Close the product modal
        const productModal = document.getElementById('productModal');
        productModal?.classList.add('hidden');
        document.body.style.overflow = '';
    }

    checkout() {
        alert(`Tổng tiền: ${this.formatPrice(this.getTotal())}\n\nChuyên năng thanh toán sẽ được phát triển sớm!`);
    }

    showToast(message) {
        const toast = document.getElementById('cartToast');
        if (toast) {
            toast.classList.remove('hidden');
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
                toast.classList.add('hidden');
            }, 3000);
        }
    }

    saveToStorage() {
        localStorage.setItem('cartItems', JSON.stringify(this.items));
    }

    loadFromStorage() {
        const stored = localStorage.getItem('cartItems');
        return stored ? JSON.parse(stored) : null;
    }
}

// Initialize cart
const cart = new Cart();
