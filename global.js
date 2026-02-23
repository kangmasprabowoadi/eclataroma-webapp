/* ===============================
    MOBILE NAV
================================ */
function toggleMobileNav() {
    document.getElementById("mobileMenu").classList.toggle("show");
}

/* ===============================
    PRODUCTS SYSTEM
================================ */
document.addEventListener("DOMContentLoaded", function () {

    const filterButtons = document.querySelectorAll(".filter-btn");
    const searchInput = document.getElementById("searchInput");
    const sortSelect = document.getElementById("sortSelect");
    const productCards = Array.from(document.querySelectorAll(".product-card"));
    const grid = document.getElementById("productsGrid");

    let currentFilter = "all";
    let currentSearch = "";
    let currentSort = "default";

    /* ===== FILTER BUTTON ===== */
    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentFilter = btn.dataset.filter;
            updateProducts();
        });
    });

    /* ===== SEARCH ===== */
    searchInput.addEventListener("input", (e) => {
        currentSearch = e.target.value.toLowerCase();
        updateProducts();
    });

    /* ===== SORT ===== */
    sortSelect.addEventListener("change", (e) => {
        currentSort = e.target.value;
        updateProducts();
    });

    /* ===== UPDATE SYSTEM ===== */
    function updateProducts() {

        let filtered = productCards.filter(card => {

            const category = card.dataset.category;
            const name = card.dataset.name.toLowerCase();

            const matchCategory = currentFilter === "all" || category === currentFilter;
            const matchSearch = name.includes(currentSearch);

            return matchCategory && matchSearch;
        });

        /* SORT */
        if (currentSort === "low-high") {
            filtered.sort((a, b) => a.dataset.price - b.dataset.price);
        } else if (currentSort === "high-low") {
            filtered.sort((a, b) => b.dataset.price - a.dataset.price);
        }

        /* CLEAR GRID */
        grid.innerHTML = "";

        /* SHOW WITH ANIMATION */
        filtered.forEach((card, index) => {
            card.style.opacity = "0";
            card.style.transform = "translateY(20px)";
            grid.appendChild(card);

            setTimeout(() => {
                card.style.transition = "0.4s ease";
                card.style.opacity = "1";
                card.style.transform = "translateY(0)";
            }, index * 50);
        });
    }

    /* ===============================
        CART SYSTEM
    ================================ */

    const cartCount = document.getElementById("cart-count");
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    updateCartCount();

    document.querySelectorAll(".add-to-cart").forEach(button => {
        button.addEventListener("click", function () {

            const card = this.closest(".product-card");
            const name = card.dataset.name;
            const price = parseInt(card.dataset.price);

            const existing = cart.find(item => item.name === name);

            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({ name, price, quantity: 1 });
            }

            localStorage.setItem("cart", JSON.stringify(cart));
            updateCartCount();

            /* Mini feedback animation */
            this.innerText = "Added ✓";
            this.style.background = "#b88e72";

            setTimeout(() => {
                this.innerText = "Add to Cart";
                this.style.background = "#2d2d2d";
            }, 1200);
        });
    });

    function updateCartCount() {
        const total = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.innerText = total;
    }

});

/* ===============================
    CART PAGE SYSTEM
================================ */

if (document.getElementById("cartItems")) {

    const cartItemsContainer = document.getElementById("cartItems");
    const subtotalEl = document.getElementById("subtotal");
    const taxEl = document.getElementById("tax");
    const totalEl = document.getElementById("total");
    const checkoutBtn = document.getElementById("checkoutBtn");
    const checkoutModal = document.getElementById("checkoutModal");
    const confirmCheckout = document.getElementById("confirmCheckout");
    const closeModal = document.getElementById("closeModal");

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    renderCart();

    function renderCart() {

        cartItemsContainer.innerHTML = "";

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
            updateSummary();
            return;
        }

        cart.forEach((item, index) => {

            const div = document.createElement("div");
            div.classList.add("cart-item");

            div.innerHTML = `
                <div class="cart-info">
                    <h4>${item.name}</h4>
                    <p>Rp${item.price.toLocaleString()}</p>
                </div>
                <div class="cart-actions">
                    <button onclick="changeQty(${index}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeQty(${index}, 1)">+</button>
                    <button class="remove-btn" onclick="removeItem(${index})">x</button>
                </div>
            `;

            cartItemsContainer.appendChild(div);
        });

        updateSummary();
    }

    window.changeQty = function(index, delta) {
        cart[index].quantity += delta;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        saveCart();
        renderCart();
    }

    window.removeItem = function(index) {
        cart.splice(index, 1);
        saveCart();
        renderCart();
    }

    function updateSummary() {
        let subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        let tax = subtotal * 0.1;
        let total = subtotal + tax;

        subtotalEl.innerText = "Rp" + subtotal.toLocaleString();
        taxEl.innerText = "Rp" + tax.toLocaleString();
        totalEl.innerText = "Rp" + total.toLocaleString();
    }

    function saveCart() {
        localStorage.setItem("cart", JSON.stringify(cart));
        document.getElementById("cart-count").innerText =
            cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) {
            alert("Cart is empty!");
            return;
        }
        checkoutModal.style.display = "flex";
    });

    closeModal.addEventListener("click", () => {
        checkoutModal.style.display = "none";
    });

    confirmCheckout.addEventListener("click", () => {
        alert("Order placed successfully!");
        cart = [];
        saveCart();
        renderCart();
        checkoutModal.style.display = "none";
    });
}