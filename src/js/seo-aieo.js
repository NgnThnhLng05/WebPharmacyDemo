const AieoSeo = (() => {
    const origin = window.location.origin || window.location.href.split(window.location.pathname)[0];
    const metadata = {
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content || 'Nhà thuốc Như Ý cung cấp thuốc, thực phẩm bảo vệ sức khỏe và dịch vụ tra cứu bệnh lý trực tuyến.',
        keywords: ['nhà thuốc', 'thuốc', 'sức khỏe', 'vitamin', 'dược phẩm', 'tra cứu bệnh', 'bảo vệ da', 'mẹ và bé', 'flash sale'],
        siteName: 'Nhà thuốc NHƯ Ý',
        url: origin + window.location.pathname,
        image: origin + '/assets/images/image-1.png'
    };

    function injectMeta(name, content, property = false) {
        if (!content) return;
        const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
        const existing = document.head.querySelector(selector);
        if (existing) {
            existing.setAttribute('content', content);
            return;
        }

        const meta = document.createElement('meta');
        if (property) meta.setAttribute('property', name);
        else meta.setAttribute('name', name);
        meta.setAttribute('content', content);
        document.head.appendChild(meta);
    }

    function injectLink(rel, href) {
        if (!href) return;
        const existing = document.head.querySelector(`link[rel="${rel}"]`);
        if (existing) {
            existing.href = href;
            return;
        }

        const link = document.createElement('link');
        link.rel = rel;
        link.href = href;
        document.head.appendChild(link);
    }

    function injectSchema() {
        const existing = document.head.querySelector('script[type="application/ld+json"]#seoAieoSchema');
        if (existing) return;

        const schema = {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'Organization',
                    name: metadata.siteName,
                    url: metadata.url,
                    logo: metadata.image,
                    sameAs: [
                        'https://www.facebook.com/share/1E4pssJuMP/?mibextid=wwXIfr',
                        'https://github.com/NgnThnhLng05',
                        'https://www.instagram.com/_nguyn.thanhlong'
                    ]
                },
                {
                    '@type': 'WebSite',
                    name: metadata.siteName,
                    url: metadata.url,
                    potentialAction: {
                        '@type': 'SearchAction',
                        target: `${metadata.url}?q={search_term_string}`,
                        'query-input': 'required name=search_term_string'
                    }
                }
            ]
        };

        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.id = 'seoAieoSchema';
        script.text = JSON.stringify(schema, null, 2);
        document.head.appendChild(script);
    }

    function normalizeText(text) {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/\p{Diacritic}/gu, '')
            .replace(/[^a-z0-9\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function buildProductDataset() {
        const cards = Array.from(document.querySelectorAll('.product-card'));
        return cards.map(card => {
            const name = card.querySelector('.product-desc')?.textContent.trim() || 'Sản phẩm';
            const priceText = card.querySelector('.product-price')?.textContent || '';
            const price = priceText.match(/\d+/g)?.join('') ? parseInt(priceText.match(/\d+/g).join('')) : 0;
            const image = card.querySelector('.product-image')?.src || '';
            const originalPriceText = card.querySelector('.original-price')?.textContent || '';
            const originalPrice = originalPriceText.match(/\d+/g)?.join('') ? parseInt(originalPriceText.match(/\d+/g).join('')) : 0;
            const searchText = normalizeText(name);

            return {
                id: name,
                name,
                price,
                image,
                originalPrice,
                searchText
            };
        });
    }

    function getProductCardByName(name) {
        const normalizedName = normalizeText(name);
        return Array.from(document.querySelectorAll('.product-card')).find(card => {
            const cardName = card.querySelector('.product-desc')?.textContent || '';
            return normalizeText(cardName) === normalizedName;
        });
    }

    function highlightProductCard(card) {
        if (!card) return;
        card.classList.add('highlighted');
        setTimeout(() => card.classList.remove('highlighted'), 2200);
    }

    function scrollToProductAndOpenModal(productName) {
        const card = getProductCardByName(productName);
        if (!card) return false;

        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        highlightProductCard(card);

        const buyButton = card.querySelector('.btn-buy');
        if (buyButton) {
            setTimeout(() => buyButton.click(), 320);
        }

        return true;
    }

    function createAieoSearchWidget() {
        const searchWrap = document.querySelector('.search-wrap');
        if (!searchWrap) return;

        const existingWidget = document.querySelector('.search-ai-widget');
        if (existingWidget) {
            if (!existingWidget.querySelector('#aieoResults')) {
                const resultsContainer = document.createElement('div');
                resultsContainer.id = 'aieoResults';
                resultsContainer.className = 'search-ai-results';
                existingWidget.appendChild(resultsContainer);
            }
            existingWidget.querySelectorAll('.suggestion-chip').forEach(button => {
                button.addEventListener('click', () => {
                    const query = button.textContent.trim();
                    const input = document.querySelector('.search-wrap input[type="search"]');
                    if (input) {
                        input.value = query;
                        updateSuggestions(query);
                        input.focus();
                    }
                });
            });
            return;
        }

        const widget = document.createElement('section');
        widget.className = 'search-ai-widget';
        widget.setAttribute('aria-label', 'Gợi ý tìm kiếm AI');
        widget.innerHTML = `
            <div class="search-ai-header">
                <span class="search-ai-title">AIEO - Trợ lý tìm kiếm thông minh</span>
                <p class="search-ai-text">Nhập tên thuốc, triệu chứng hoặc nhu cầu chăm sóc để nhận gợi ý sản phẩm phù hợp.</p>
            </div>
            <div class="search-ai-suggestions" id="aieoSuggestions">
                <button type="button" class="suggestion-chip">thuốc đau đầu</button>
                <button type="button" class="suggestion-chip">vitamin cho mẹ bầu</button>
                <button type="button" class="suggestion-chip">kem chống nắng</button>
            </div>
            <div id="aieoResults" class="search-ai-results"></div>
        `;
        searchWrap.insertAdjacentElement('afterend', widget);

        widget.querySelectorAll('.suggestion-chip').forEach(button => {
            button.addEventListener('click', () => {
                const query = button.textContent.trim();
                const input = document.querySelector('.search-wrap input[type="search"]');
                if (input) {
                    input.value = query;
                    updateSuggestions(query);
                    input.focus();
                }
            });
        });
    }

    function findProductMatches(query) {
        const normalizedQuery = normalizeText(query);
        if (!normalizedQuery) return [];

        const terms = normalizedQuery.split(' ').filter(Boolean);
        return productData
            .map(product => {
                let score = 0;
                terms.forEach(term => {
                    if (product.searchText.includes(term)) score += 3;
                    if (product.searchText.split(' ').some(word => word.startsWith(term))) score += 1;
                });
                return { product, score };
            })
            .filter(item => item.score > 0)
            .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
            .map(item => item.product);
    }

    function renderProductSuggestions(products, query) {
        const container = document.getElementById('aieoResults');
        if (!container) return;

        if (!query) {
            container.innerHTML = `
                <div class="suggestion-response" role="status" aria-live="polite">
                    <strong>Gợi ý sản phẩm nổi bật</strong>
                    <p>Chọn một từ khóa để nhận đề xuất nhanh.</p>
                </div>
                <div class="suggestion-card-list">
                    ${productData.slice(0, 3).map(product => `
                        <div class="suggestion-card" role="button" tabindex="0" data-query="${product.name}">
                            <img src="${product.image}" alt="${product.name}" class="suggestion-card-image">
                            <div class="suggestion-card-body">
                                <div class="suggestion-card-title">${product.name}</div>
                                <div class="suggestion-card-price">${product.price ? product.price.toLocaleString('vi-VN') + ' đ' : 'Giá đang cập nhật'}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
            return;
        }

        if (!products.length) {
            container.innerHTML = `
                <div class="suggestion-response" role="status" aria-live="polite">
                    <strong>Không tìm thấy sản phẩm phù hợp.</strong>
                    <p>Thử các từ khóa khác như: đau đầu, vitamin, kem chống nắng, phụ nữ mang thai.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="suggestion-response" role="status" aria-live="polite">
                <strong>Đã tìm thấy ${products.length} sản phẩm phù hợp</strong>
                <p>Nhấp vào sản phẩm để đưa từ khóa vào ô tìm kiếm hoặc thu hẹp kết quả.</p>
            </div>
            <div class="suggestion-card-list">
                ${products.slice(0, 4).map(product => `
                    <div class="suggestion-card" role="button" tabindex="0" data-query="${product.name}">
                        <img src="${product.image}" alt="${product.name}" class="suggestion-card-image">
                        <div class="suggestion-card-body">
                            <div class="suggestion-card-title">${product.name}</div>
                            <div class="suggestion-card-price">${product.price ? product.price.toLocaleString('vi-VN') + ' đ' : 'Giá đang cập nhật'}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        container.querySelectorAll('.suggestion-card').forEach(card => {
            card.addEventListener('click', () => {
                const query = card.getAttribute('data-query');
                const input = document.querySelector('.search-wrap input[type="search"]');
                if (input && query) {
                    input.value = query;
                    updateSuggestions(query);
                    input.focus();
                    scrollToProductAndOpenModal(query);
                }
            });
            card.addEventListener('keydown', event => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    card.click();
                }
            });
        });
    }

    const productData = [];
    const popularQueries = ['thuốc đau đầu', 'vitamin cho mẹ bầu', 'kem chống nắng', 'bông tẩy trang', 'nước súc miệng'];

    function updateSuggestions(query) {
        const box = document.getElementById('aieoSuggestions');
        if (!box) return;

        const normalizedQuery = normalizeText(query);
        if (!normalizedQuery) {
            box.innerHTML = popularQueries.map(keyword => `
                <button type="button" class="suggestion-chip">${keyword}</button>
            `).join('');
            renderProductSuggestions(productData.slice(0, 4), '');
        } else {
            const matches = findProductMatches(query);
            box.innerHTML = `
                <div class="suggestion-response" role="status" aria-live="polite">
                    <strong>Gợi ý tìm kiếm cho “${query}”</strong>
                    <p>${matches.length ? 'Dưới đây là những sản phẩm phù hợp nhất.' : 'Không tìm thấy sản phẩm chính xác. Hãy thử từ khóa khác.'}</p>
                </div>
            `;
            renderProductSuggestions(matches, query);
        }

        box.querySelectorAll('.suggestion-chip').forEach(button => {
            button.addEventListener('click', () => {
                const query = button.textContent.trim();
                const input = document.querySelector('.search-wrap input[type="search"]');
                if (input) {
                    input.value = query;
                    updateSuggestions(query);
                    input.focus();
                }
            });
        });
    }

    function registerSearchEvents() {
        const input = document.querySelector('.search-wrap input[type="search"]');
        if (!input) return;
        input.setAttribute('aria-label', 'Tìm kiếm sản phẩm và tra cứu sức khỏe');

        input.addEventListener('input', () => {
            updateSuggestions(input.value);
        });

        input.addEventListener('keydown', event => {
            if (event.key === 'Enter') {
                event.preventDefault();
                updateSuggestions(input.value);
            }
        });
    }

    function init() {
        injectMeta('description', metadata.description);
        injectMeta('keywords', metadata.keywords.join(', '));
        injectMeta('robots', 'index, follow');
        injectMeta('author', 'Nhà thuốc NHƯ Ý');
        injectMeta('og:title', metadata.title, true);
        injectMeta('og:description', metadata.description, true);
        injectMeta('og:type', 'website', true);
        injectMeta('og:url', metadata.url, true);
        injectMeta('og:image', metadata.image, true);
        injectMeta('twitter:card', 'summary_large_image');
        injectMeta('twitter:title', metadata.title);
        injectMeta('twitter:description', metadata.description);
        injectLink('canonical', metadata.url);
        injectSchema();
        createAieoSearchWidget();
        productData.push(...buildProductDataset());
        updateSuggestions('');
        registerSearchEvents();
    }

    document.addEventListener('DOMContentLoaded', init);
})();
