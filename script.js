// انتظر حتى يتم تحميل الصفحة بالكامل أولاً
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. تفعيل زر السكرول السلس (Scroll Smooth)
    const viewCollectionBtn = document.getElementById('view-collection-btn');
    const catalogSection = document.getElementById('catalog');

    if (viewCollectionBtn && catalogSection) {
        viewCollectionBtn.addEventListener('click', () => {
            catalogSection.scrollIntoView({ behavior: 'smooth' });
        });
    }

    // 2. تفعيل أزرار "إضافة إلى السلة" لجميع المنتجات والكومبو ديناميكياً
    const addToCartButtons = document.querySelectorAll('.btn-add');
    const autocallInput = document.getElementById('autocall-input');
    const modalOverlay = document.getElementById('autocall-modal-overlay');
    const modalClose = document.getElementById('autocall-modal-close');
    const autocallForm = document.getElementById('autocall-form');
    const bagButton = document.getElementById('bag-button');
    const orderModalOverlay = document.getElementById('order-modal-overlay');
    const orderModalClose = document.getElementById('order-modal-close');
    const orderForm = document.getElementById('order-form');

    addToCartButtons.forEach(button => {
        if (!button.hasAttribute('data-item')) return;
        button.addEventListener('click', (event) => {
            const itemName = event.target.getAttribute('data-item');
            const price = parseFloat(event.target.getAttribute('data-price')) || 0;
            addItemToCart(itemName, price);
            executeAddToCart(itemName);
        });
    });

    if (bagButton) {
        bagButton.addEventListener('click', () => {
            showOrderModal();
        });
    }

    if (autocallInput) {
        autocallInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                const value = autocallInput.value.trim().toLowerCase();
                if (value === 'autocall') {
                    event.preventDefault();
                    showAutocallModal();
                }
            }
        });
    }

    if (modalClose) {
        modalClose.addEventListener('click', closeAutocallModal);
    }

    if (modalOverlay) {
        modalOverlay.addEventListener('click', (event) => {
            if (event.target === modalOverlay) {
                closeAutocallModal();
            }
        });
    }

    if (orderModalClose) {
        orderModalClose.addEventListener('click', closeOrderModal);
    }

    if (orderModalOverlay) {
        orderModalOverlay.addEventListener('click', (event) => {
            if (event.target === orderModalOverlay) {
                closeOrderModal();
            }
        });
    }

    if (autocallForm) {
        autocallForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const name = document.getElementById('autocall-name').value.trim();
            const phone = document.getElementById('autocall-phone').value.trim();
            const location = document.getElementById('autocall-location').value.trim();
            if (name && phone && location) {
                sendAutocallWhatsApp(name, phone, location);
                closeAutocallModal();
                showAutocallConfirmation();
            }
        });
    }

    if (orderForm) {
        orderForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const name = document.getElementById('order-name').value.trim();
            const phone = document.getElementById('order-phone').value.trim();
            const location = document.getElementById('order-location').value.trim();
            if (cartState.length === 0) {
                alert('Your bag is empty. Add items before placing an order.');
                return;
            }
            if (name && phone && location) {
                sendOrderWhatsApp(name, phone, location);
                closeOrderModal();
                cartState.length = 0;
                renderCart();
            }
        });
    }
});

const whatsappNumber = '81986945';
const offerCode = 'RIHAMERA25';

function showAutocallModal() {
    const overlay = document.getElementById('autocall-modal-overlay');
    if (overlay) {
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
        document.getElementById('autocall-name').focus();
    }
}

function closeAutocallModal() {
    const overlay = document.getElementById('autocall-modal-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        overlay.setAttribute('aria-hidden', 'true');
    }
}

function sendAutocallWhatsApp(name, phone, location) {
    const message = `Autocall Request:%0AName: ${name}%0APhone: ${phone}%0ALocation: ${location}`;
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

function showAutocallConfirmation() {
    const confirmation = document.getElementById('autocall-confirmation');
    if (confirmation) {
        confirmation.textContent = '🎉 Your autocall request is ready! WhatsApp will open in a new tab.';
        confirmation.classList.add('active');
        setTimeout(() => {
            confirmation.classList.remove('active');
        }, 4500);
    }
}

function showOrderModal() {
    const overlay = document.getElementById('order-modal-overlay');
    if (overlay) {
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
        renderOrderSummary();
        document.getElementById('order-name').focus();
    }
}

function closeOrderModal() {
    const overlay = document.getElementById('order-modal-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        overlay.setAttribute('aria-hidden', 'true');
    }
}

const cartState = [];

function addItemToCart(name, price) {
    cartState.push({ name, price });
    renderCart();
}

function removeCartItem(index) {
    cartState.splice(index, 1);
    renderCart();
}

function renderCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const cartStatus = document.getElementById('cart-status');

    if (!cartItemsContainer || !cartTotal || !cartStatus) return;

    cartItemsContainer.innerHTML = '';
    let total = 0;

    if (cartState.length === 0) {
        cartStatus.textContent = 'Your bag is empty. Add an item to start.';
    } else {
        cartStatus.textContent = `You have ${cartState.length} item${cartState.length > 1 ? 's' : ''} in your bag.`;
    }

    cartState.forEach((item, index) => {
        total += item.price;

        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${item.price.toFixed(2)}</div>
            </div>
            <button type="button" class="cart-item-remove" aria-label="Remove ${item.name}">×</button>
        `;

        const removeButton = itemElement.querySelector('.cart-item-remove');
        removeButton.addEventListener('click', () => removeCartItem(index));
        cartItemsContainer.appendChild(itemElement);
    });

    cartTotal.textContent = `$${total.toFixed(2)}`;
    const bagCount = document.getElementById('bag-count');
    if (bagCount) {
        bagCount.textContent = `${cartState.length}`;
    }
}

function renderOrderSummary() {
    const orderSummary = document.getElementById('order-summary');
    if (!orderSummary) return;

    if (cartState.length === 0) {
        orderSummary.innerHTML = '<p>Your bag is empty. Add items first.</p>';
        return;
    }

    const total = cartState.reduce((sum, item) => sum + item.price, 0);
    orderSummary.innerHTML = cartState.map((item, index) => `
        <p>${index + 1}. ${item.name} — $${item.price.toFixed(2)}</p>
    `).join('') + `<strong>Total: $${total.toFixed(2)}</strong>`;
}

function sendOrderWhatsApp(name, phone, location) {
    const lineBreak = '%0A';
    const summary = cartState.map((item, index) => `${index + 1}. ${item.name} - $${item.price.toFixed(2)}`).join(lineBreak);
    const total = cartState.reduce((sum, item) => sum + item.price, 0).toFixed(2);
    const message = `Order Request:${lineBreak}${summary}${lineBreak}Total: $${total}${lineBreak}Name: ${name}${lineBreak}Phone: ${phone}${lineBreak}Location: ${location}`;
    const whatsappUrl = `https://wa.me/78931987?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

function sendWhatsAppNotification(itemName) {
    const message = `Hello! A customer wants to order: ${itemName}. Offer code: ${offerCode}.`;
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// دالة محاكاة إضافة المنتج بنجاح وإظهار تنبيه تفاعلي أنيق
function executeAddToCart(name) {
    alert(`✨ Splendid! "${name}" has been successfully added to your boutique cart! ✨\nUse code ${offerCode} for an exclusive offer.`);
}

renderCart();