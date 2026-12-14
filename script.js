    // ==================== DATA ====================
    const products = [
      // ---- RESTAURANTS (cooked foods) ----
      { id: 1,  name: "Jollof Rice & Chicken",   vendor: "Mama Cass",        price: 4500,  emoji: "🍛", type: "restaurant" },
      { id: 2,  name: "Beef Suya Platter",       vendor: "Suya Spot",        price: 3500,  emoji: "🥩", type: "restaurant" },
      { id: 3,  name: "Pepper Soup (Catfish)",   vendor: "Iya Basira",       price: 3200,  emoji: "🐟", type: "restaurant" },
      { id: 4,  name: "Pounded Yam & Egusi",     vendor: "Amala Joint",      price: 3800,  emoji: "🍲", type: "restaurant" },
      { id: 5,  name: "Chicken Shawarma",        vendor: "Shawarma King",    price: 2500,  emoji: "🌯", type: "restaurant" },
      { id: 6,  name: "Fried Rice & Turkey",     vendor: "Chicken Republic", price: 5000,  emoji: "🍚", type: "restaurant" },
      { id: 7,  name: "Ofada Rice & Ayamase",    vendor: "Ofada Kitchen",    price: 4200,  emoji: "🍚", type: "restaurant" },
      { id: 8,  name: "Goat Meat Pepper Soup",   vendor: "Northern Delight", price: 4000,  emoji: "🥘", type: "restaurant" },

      // ---- STORES (packaged food stuff) ----
      { id: 9,  name: "Rice (50kg Bag)",         vendor: "ShopRite",         price: 62000, emoji: "🌾", type: "store" },
      { id: 10, name: "Beans (Oloyin) 5kg",      vendor: "Market Fresh",     price: 8500,  emoji: "🫘", type: "store" },
      { id: 11, name: "Palm Oil (5L)",           vendor: "Ebeano",           price: 9200,  emoji: "🫗", type: "store" },
      { id: 12, name: "Groundnut Oil (5L)",      vendor: "ShopRite",         price: 11000, emoji: "🫙", type: "store" },
      { id: 13, name: "Eggs (Crate of 30)",      vendor: "Farm Fresh",       price: 3800,  emoji: "🥚", type: "store" },
      { id: 14, name: "Spaghetti (Carton)",      vendor: "Ebeano",           price: 14500, emoji: "🍝", type: "store" },

      // ---- MARKETS (fresh produce) ----
      { id: 15, name: "Tomatoes (Big Basket)",   vendor: "Mile 12 Market",   price: 12000, emoji: "🍅", type: "market" },
      { id: 16, name: "Onions (5kg Bag)",        vendor: "Mile 12 Market",   price: 5500,  emoji: "🧅", type: "market" },
      { id: 17, name: "Fresh Pepper (Basket)",   vendor: "Oja Oba Market",   price: 7000,  emoji: "🌶️", type: "market" },
      { id: 18, name: "Yam Tubers (5 pcs)",      vendor: "Bodija Market",    price: 9000,  emoji: "🍠", type: "market" },
      { id: 19, name: "Plantain (Bunch)",        vendor: "Oja Oba Market",   price: 4500,  emoji: "🍌", type: "market" },
      { id: 20, name: "Fresh Fish (Catfish)",    vendor: "Mile 12 Market",   price: 6500,  emoji: "🐟", type: "market" },
    ];

    // ==================== STATE ====================
    let cart = [];            // { id, qty }
    let activeTab = "all";
    let searchQuery = "";
    let filterCategory = "";

    // ==================== DOM ELEMENTS ====================
    const productGrid  = document.getElementById("productGrid");
    const statusEl     = document.getElementById("status");
    const cartBtn      = document.getElementById("cartBtn");
    const cartDrawer   = document.getElementById("cartDrawer");
    const closeCart    = document.getElementById("closeCart");
    const overlay      = document.getElementById("overlay");
    const cartItemsEl  = document.getElementById("cartItems");
    const cartCount    = document.getElementById("cartCount");
    const subtotalEl   = document.getElementById("subtotal");
    const deliveryEl   = document.getElementById("delivery");
    const taxEl        = document.getElementById("tax");
    const totalEl      = document.getElementById("total");
    const checkoutBtn  = document.getElementById("checkoutBtn");
    const toast        = document.getElementById("toast");
    const searchInput  = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");
    const tabs         = document.querySelectorAll(".tab");

    // ==================== HELPERS ====================
    // Formats a number as Naira, e.g. 4500 -> ₦4,500.00
    function formatNaira(amount) {
      return "₦" + Number(amount).toLocaleString("en-NG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    }

    function showToast(msg) {
      toast.textContent = msg;
      toast.classList.add("show");
      clearTimeout(toast._timer);
      toast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
    }

    function getProduct(id) {
      return products.find(p => p.id === id);
    }

    function typeLabel(type) {
      if (type === "restaurant") return "Restaurant";
      if (type === "store") return "Store";
      if (type === "market") return "Market";
      return "";
    }

    // ==================== RENDER PRODUCTS ====================
    function renderProducts() {
      const filtered = products.filter(p => {
        const matchesTab      = activeTab === "all" || p.type === activeTab;
        const matchesSearch   = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                p.vendor.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = !filterCategory || p.type === filterCategory;
        return matchesTab && matchesSearch && matchesCategory;
      });

      if (filtered.length === 0) {
        productGrid.innerHTML = "";
        statusEl.textContent = "😕 No items match your search. Try something else.";
        statusEl.style.display = "block";
        return;
      }

      statusEl.style.display = "none";
      productGrid.innerHTML = filtered.map(p => `
        <div class="card" data-id="${p.id}">
          <div class="card-emoji">${p.emoji}</div>
          <span class="badge">${typeLabel(p.type)}</span>
          <h3>${p.name}</h3>
          <div class="vendor">${p.vendor}</div>
          <div class="price">${formatNaira(p.price)}</div>
          <div class="card-actions">
            <button class="add-btn" data-id="${p.id}">＋ Add</button>
            <button class="order-btn" data-id="${p.id}">Order now</button>
          </div>
        </div>
      `).join("");

      // Attach event listeners
      document.querySelectorAll(".add-btn").forEach(btn => {
        btn.addEventListener("click", e => {
          e.stopPropagation();
          addToCart(Number(btn.dataset.id), 1);
        });
      });
      document.querySelectorAll(".order-btn").forEach(btn => {
        btn.addEventListener("click", e => {
          e.stopPropagation();
          addToCart(Number(btn.dataset.id), 1);
          showToast("✅ Added to cart! Proceed to checkout.");
        });
      });
    }

    // ==================== CART LOGIC ====================
    function addToCart(productId, qty = 1) {
      const existing = cart.find(item => item.id === productId);
      if (existing) {
        existing.qty += qty;
      } else {
        cart.push({ id: productId, qty });
      }
      updateCartUI();
      showToast("🛒 Item added to cart!");
    }

    function removeFromCart(productId) {
      cart = cart.filter(item => item.id !== productId);
      updateCartUI();
    }

    function changeQty(productId, delta) {
      const item = cart.find(i => i.id === productId);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) {
        removeFromCart(productId);
      } else {
        updateCartUI();
      }
    }

    function updateCartUI() {
      // Cart count
      const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
      cartCount.textContent = totalItems;

      // Cart items list
      if (cart.length === 0) {
        cartItemsEl.innerHTML = `<p style="text-align:center;color:#8a8a9e;padding:2rem 0;font-weight:500;">Your cart is empty 🛒</p>`;
      } else {
        cartItemsEl.innerHTML = cart.map(item => {
          const p = getProduct(item.id);
          if (!p) return "";
          return `
            <div class="cart-item">
              <div class="cart-item-emoji">${p.emoji}</div>
              <div class="cart-item-info">
                <h4>${p.name}</h4>
                <div class="cart-item-price">${formatNaira(p.price)}</div>
                <div class="cart-item-qty">
                  <button class="qty-minus" data-id="${p.id}">−</button>
                  <span>${item.qty}</span>
                  <button class="qty-plus" data-id="${p.id}">+</button>
                </div>
              </div>
              <button class="remove-item" data-id="${p.id}">🗑️</button>
            </div>
          `;
        }).join("");
      }

      // Attach cart item listeners
      document.querySelectorAll(".qty-minus").forEach(btn =>
        btn.addEventListener("click", () => changeQty(Number(btn.dataset.id), -1))
      );
      document.querySelectorAll(".qty-plus").forEach(btn =>
        btn.addEventListener("click", () => changeQty(Number(btn.dataset.id), 1))
      );
      document.querySelectorAll(".remove-item").forEach(btn =>
        btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.id)))
      );

      // Totals (in Naira)
      const subtotal = cart.reduce((sum, item) => {
        const p = getProduct(item.id);
        return sum + (p ? p.price * item.qty : 0);
      }, 0);
      const delivery = subtotal > 0 ? 1500 : 0;
      const tax = subtotal * 0.075;
      const total = subtotal + delivery + tax;

      subtotalEl.textContent = formatNaira(subtotal);
      deliveryEl.textContent = formatNaira(delivery);
      taxEl.textContent      = formatNaira(tax);
      totalEl.textContent    = formatNaira(total);
    }

    // ==================== OPEN / CLOSE CART ====================
    function openCart() {
      cartDrawer.classList.add("open");
      overlay.classList.add("active");
    }

    function closeCartDrawer() {
      cartDrawer.classList.remove("open");
      overlay.classList.remove("active");
    }

    cartBtn.addEventListener("click", openCart);
    closeCart.addEventListener("click", closeCartDrawer);
    overlay.addEventListener("click", closeCartDrawer);

    // ==================== CHECKOUT ====================
    checkoutBtn.addEventListener("click", () => {
      if (cart.length === 0) {
        showToast("🛒 Your cart is empty. Add something first!");
        return;
      }
      const total = totalEl.textContent;
      showToast(`✅ Order placed! Total: ${total}. Thank you!`);
      cart = [];
      updateCartUI();
      closeCartDrawer();
    });

    // ==================== TABS ====================
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        tabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        activeTab = tab.dataset.tab;
        renderProducts();
      });
    });

    // ==================== SEARCH & FILTER ====================
    searchInput.addEventListener("input", e => {
      searchQuery = e.target.value;
      renderProducts();
    });

    categoryFilter.addEventListener("change", e => {
      filterCategory = e.target.value;
      renderProducts();
    });

    // ==================== INIT ====================
    renderProducts();
    updateCartUI();
  
