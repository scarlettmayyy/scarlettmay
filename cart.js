(() => {
  const cartKey = 'scarlettMayCart';
  const products = {
    'ceramic-diamond-belt': {
      name: 'CERAMIC DIAMOND BELT',
      price: 140,
      image: 'scarlett-may-site/images/rtw/diamond_belt.jpg',
      url: 'ceramic-diamond-belt.html'
    },
    'chatelaine-blouse': {
      name: 'CHÂTELAINE BLOUSE',
      price: 240,
      image: 'scarlett-may-site/images/rtw/châtelaine_blouse.jpg',
      url: 'chatelaine-blouse.html'
    }
  };
  const sizes = ['6', '8', '10', '12', '14'];
  const itemKey = item => `${item.id}:${item.fabric || ''}:${item.size || ''}`;

  const readCart = () => {
    const saved = JSON.parse(localStorage.getItem(cartKey) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(item => {
      if (!item || !Object.prototype.hasOwnProperty.call(products, item.id) || !Number.isInteger(item.quantity) || item.quantity < 1) return false;
      if (item.id === 'chatelaine-blouse') {
        return Number.isInteger(item.fabric) && item.fabric >= 1 && item.fabric <= 5 && sizes.includes(item.size);
      }
      return true;
    }).map(item => ({
      id: item.id,
      ...products[item.id],
      quantity: item.quantity,
      ...(item.id === 'chatelaine-blouse' ? { fabric: item.fabric, size: item.size } : {})
    }));
  };
  const saveCart = cart => {
    localStorage.setItem(cartKey, JSON.stringify(cart));
    updateCount(cart);
  };
  const updateCount = cart => {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    document.querySelectorAll('.cart-count').forEach(element => {
      element.textContent = count ? `(${count})` : '';
    });
  };

  let cart = readCart();
  updateCount(cart);

  document.querySelector('[data-add-to-cart]')?.addEventListener('click', event => {
    const button = event.currentTarget;
    const id = button.dataset.addToCart || 'ceramic-diamond-belt';
    const message = document.querySelector('[data-product-message]');
    const selection = {};
    if (id === 'chatelaine-blouse') {
      const selectedFabric = document.querySelector('[data-fabric][aria-pressed="true"]');
      const selectedSize = document.querySelector('input[name="blouse-size"]:checked');
      if (!selectedFabric || !selectedSize) {
        if (message) message.textContent = 'Please choose a fabric and size before pre-ordering.';
        return;
      }
      selection.fabric = Number(selectedFabric.dataset.fabric);
      selection.size = selectedSize.value;
    }

    const newItem = { id, ...selection, ...products[id], quantity: 1 };
    const item = cart.find(entry => itemKey(entry) === itemKey(newItem));
    if (item) item.quantity += 1;
    else cart.push(newItem);
    saveCart(cart);
    window.location.href = 'cart.html';
  });

  const container = document.querySelector('[data-cart-items]');
  if (!container) return;
  const renderCart = () => {
    cart = readCart();
    updateCount(cart);
    if (!cart.length) {
      container.innerHTML = '<p>Your cart is empty.</p><a class="back-link" href="rtw.html">Continue shopping</a>';
      return;
    }

    container.innerHTML = cart.map((item, index) => `
      <article class="cart-item">
        <a href="${item.url}"><img src="${item.image}" alt="${item.name}"></a>
        <div class="cart-item-info">
          <h2><a href="${item.url}">${item.name}</a></h2>
          <p>$${item.price}</p>
          ${item.id === 'chatelaine-blouse' ? `<p>Fabric option ${item.fabric} · Size ${item.size}</p>` : ''}
          <p class="cart-lead-time">Pre-order · 3 week wait</p>
          <p>Quantity: ${item.quantity}</p>
          <button class="remove-from-cart" type="button" data-remove-from-cart="${index}">Remove</button>
        </div>
      </article>
    `).join('');
    container.querySelectorAll('[data-remove-from-cart]').forEach(button => button.addEventListener('click', () => {
      cart.splice(Number(button.dataset.removeFromCart), 1);
      saveCart(cart);
      renderCart();
    }));
  };
  renderCart();
})();
