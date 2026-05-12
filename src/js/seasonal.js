document.addEventListener('DOMContentLoaded', () => {
    const carouselButtons = document.querySelectorAll('.arrow-btn');

    carouselButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetId = button.dataset.target;
            const target = document.getElementById(targetId);
            if (!target) return;

            const firstCard = target.querySelector(':scope > *');
            const style = window.getComputedStyle(target);
            const gap = parseInt(style.gap || style.columnGap || '18', 10);
            const scrollAmount = firstCard ? firstCard.offsetWidth + gap : target.clientWidth * 0.8;
            const direction = button.classList.contains('prev-btn') ? -1 : 1;

            target.scrollBy({
                left: scrollAmount * direction,
                behavior: 'smooth'
            });
        });
    });

    const carouselTargets = document.querySelectorAll('.carousel-wrapper .product-row, .carousel-wrapper .seasonal-grid');
    carouselTargets.forEach(target => {
        function updateButtons() {
            const wrapper = target.closest('.carousel-wrapper');
            if (!wrapper) return;

            const prevBtn = wrapper.querySelector('.prev-btn');
            const nextBtn = wrapper.querySelector('.next-btn');
            const maxScrollLeft = target.scrollWidth - target.clientWidth;

            if (prevBtn) {
                prevBtn.classList.toggle('hidden', target.scrollLeft <= 10);
            }
            if (nextBtn) {
                nextBtn.classList.toggle('hidden', target.scrollLeft >= maxScrollLeft - 10);
            }
        }

        target.addEventListener('scroll', updateButtons);
        updateButtons();
    });

    const modal = document.getElementById('productModal');
    const modalImage = document.getElementById('modalProductImage');
    const modalTitle = document.getElementById('modalProductTitle');
    const modalPrice = document.getElementById('modalProductPrice');
    const modalOldPrice = document.getElementById('modalProductOldPrice');
    const modalDesc = document.getElementById('modalProductDesc');
    const modalQty = document.getElementById('modalQty');
    const qtyButtons = document.querySelectorAll('.qty-btn');
    const closeButtons = document.querySelectorAll('[data-modal-close]');
    const modalAddCart = document.getElementById('modalAddCart');
    const modalBuyNow = document.getElementById('modalBuyNow');
    // const cartCountBadge = document.getElementById('cartCountBadge');
    // const cartToast = document.getElementById('cartToast');

    // let cartCount = 0;

    // function updateCartCount() {
    //     if (cartCount > 0) {
    //         cartCountBadge.textContent = cartCount > 99 ? '99+' : cartCount;
    //         cartCountBadge.classList.remove('hidden');
    //     } else {
    //         cartCountBadge.classList.add('hidden');
    //     }
    // }

    // function showToast() {
    //     cartToast.classList.remove('hidden');
    //     cartToast.classList.add('show');
    //     setTimeout(() => {
    //         cartToast.classList.remove('show');
    //         cartToast.classList.add('hidden');
    //     }, 3000);
    // }

    // updateCartCount();

    function formatPrice(value) {
        return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' đ';
    }

    function parsePrice(text) {
        const digits = text.replace(/[^0-9]/g, '');
        return digits ? Number(digits) : 0;
    }

    function openModal(data) {
        modalImage.src = data.imgSrc;
        modalImage.alt = data.imgAlt;
        modalTitle.textContent = data.title;
        modalPrice.textContent = formatPrice(data.priceValue);
        //const oldValue = Math.round(data.priceValue * 1.12);
        //modalOldPrice.textContent = formatPrice(oldValue);
        //modalOldPrice.style.display = 'inline';
        modalDesc.textContent = data.description;
        modalQty.textContent = '1';
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    document.querySelectorAll('.btn-buy').forEach(button => {
        button.addEventListener('click', event => {
            const card = event.currentTarget.closest('.product-card');
            if (!card) return;

            const title = card.querySelector('.product-desc')?.textContent || 'Sản phẩm';
            const priceText = card.querySelector('.product-price')?.textContent || '0 đ';
            const image = card.querySelector('img');
            const description = card.querySelector('.product-desc')?.textContent || 'Sản phẩm chất lượng, giao hàng nhanh. Hãy chọn số lượng và hoàn tất đơn hàng.';
            const priceValue = parsePrice(priceText);

            openModal({
                title,
                priceValue,
                imgSrc: image?.src || '',
                imgAlt: image?.alt || title,
                description
            });
        });
    });

    modalBuyNow.addEventListener('click', () => {
        closeModal();
    });

    closeButtons.forEach(button => {
        button.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeModal();
        }
    });

    modal.addEventListener('click', event => {
        if (event.target === modal) {
            closeModal();
        }
    });
});

qtyButtons.forEach(button => {  
        button.addEventListener('click', () => {
            let current = Number(modalQty.textContent) || 1;
            if (button.dataset.action === 'increase') {
                current += 1;
            } else if (button.dataset.action === 'decrease' && current > 1) {
                current -= 1;
            }
            modalQty.textContent = current;
        });
    });