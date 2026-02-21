// Shopping Cart Logic for BunBabe

// State
let cart = JSON.parse(localStorage.getItem('bunbabe_cart')) || [];

// Initialize Cart UI
function initCart() {
    renderCart();
    updateCartIcon();
}

// Add Item to Cart
function addToCart(name, priceStr, emoji) {
    const price = parseInt(priceStr.replace(/[^\d]/g, ''), 10);
    const existing = cart.find(item => item.name === name);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ name, price, emoji, quantity: 1 });
    }

    saveCart();
    renderCart();
    openCart();
    showToast(`Added ${name} to cart! 🛒`);
}

// Remove from Cart
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    saveCart();
    renderCart();
}

// Change Quantity
function changeQuantity(name, change) {
    const item = cart.find(i => i.name === name);
    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(name);
    } else {
        saveCart();
        renderCart();
    }
}

// Save to LocalStorage
function saveCart() {
    localStorage.setItem('bunbabe_cart', JSON.stringify(cart));
    updateCartIcon();
}

// Calculate Total
function getCartTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

// Update Nav Icon Counter
function updateCartIcon() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const badges = document.querySelectorAll('.cart-badge');
    badges.forEach(badge => {
        badge.innerText = count;
        badge.style.display = count > 0 ? 'inline-block' : 'none';
    });
}

// Render the Cart Drawer HTML
function renderCart() {
    const drawerItems = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');

    if (!drawerItems || !totalEl) return;

    if (cart.length === 0) {
        drawerItems.innerHTML = '<p style="text-align:center; margin-top: 2rem; color:var(--text-light);">Your cart is empty! 🌸</p>';
        totalEl.innerText = 'GH₵ 0';
        return;
    }

    drawerItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-emoji">${item.emoji}</div>
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <div class="cart-item-price">GH₵ ${item.price}</div>
                <div class="cart-item-controls">
                    <button onclick="changeQuantity('${item.name}', -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeQuantity('${item.name}', 1)">+</button>
                    <button class="remove-btn" onclick="removeFromCart('${item.name}')">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');

    totalEl.innerText = `GH₵ ${getCartTotal()}`;
}

// Toggle Drawer UI
function toggleCart() {
    const drawer = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    if (drawer.classList.contains('open')) {
        closeCart();
    } else {
        openCart();
    }
}

function openCart() {
    document.getElementById('cartDrawer').classList.add('open');
    document.getElementById('cartOverlay').style.display = 'block';
}

function closeCart() {
    document.getElementById('cartDrawer').classList.remove('open');
    document.getElementById('cartOverlay').style.display = 'none';
}


// Mock Checkout Process
async function checkout() {
    if (cart.length === 0) return;

    let customerName = prompt("Awesome! What is your first name?", "Guest");
    if (!customerName) return;

    let customerEmail = prompt("What is your email address so we can confirm the order?", "guest@example.com");
    if (!customerEmail) return;

    const btn = document.querySelector('.cart-checkout-btn');
    const originalText = btn.innerText;
    btn.innerText = 'Processing... ⏳';
    btn.disabled = true;

    const orderNum = Math.floor(Math.random() * 9000) + 1000;
    const total = getCartTotal();
    const itemsList = cart.map(item => `${item.quantity}x ${item.name}`).join(', ');

    const orderDetails = `Order ID: #ORD-${orderNum}\nName: ${customerName}\nEmail: ${customerEmail}\n\nItems:\n${itemsList}\n\nTotal: GH₵ ${total}`;

    try {
        // Send email via Formspree using the existing endpoint
        const response = await fetch('https://formspree.io/f/xjgeezrg', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                name: customerName,
                email: customerEmail,
                message: orderDetails,
                subject: `New BunBabe Order #ORD-${orderNum}`
            })
        });

        if (response.ok) {
            // Save to local admin dashboard
            const newOrder = {
                id: `#ORD-${orderNum}`,
                customerName: customerName,
                total: total,
                items: itemsList,
                date: new Date().toLocaleDateString()
            };

            const pastOrders = JSON.parse(localStorage.getItem('bunbabe_orders')) || [];
            pastOrders.unshift(newOrder);
            localStorage.setItem('bunbabe_orders', JSON.stringify(pastOrders));

            // Clear cart
            cart = [];
            saveCart();
            renderCart();
            closeCart();

            alert(`💕 Order sent to BunBabe successfully! We've emailed the details. Total: GH₵ ${total}. You can view this order in your Admin Dashboard!`);
        } else {
            alert('Oops! Something went wrong sending the order to our email. Please try again.');
        }
    } catch (err) {
        alert('Oops! Network error. Please check your connection.');
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
    }
}

// Helper: Show temporary tiny notification (requires an element with id="toast" on the page)
function showToast(message) {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.innerText = message;
        toast.style.display = 'block';
        setTimeout(() => toast.style.display = 'none', 3000);
    }
}

// Initialize when DOM loads
window.addEventListener('DOMContentLoaded', initCart);
