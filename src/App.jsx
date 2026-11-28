import React, { useEffect, useState } from 'react';

const PRODUCT_KEY = 'smart-bazaar-products';
const CART_KEY = 'smart-bazaar-cart';

function readSavedData(key) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function App() {
  // Remove the old category field from products saved by the earlier version.
  const [products, setProducts] = useState(() =>
    readSavedData(PRODUCT_KEY).map(({ category, ...product }) => product)
  );
  const [cart, setCart] = useState(() => readSavedData(CART_KEY));
  const [activePage, setActivePage] = useState('seller');
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    name: '',
    price: '',
    quantity: '',
    description: ''
  });

  useEffect(() => {
    localStorage.setItem(PRODUCT_KEY, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  function showMessage(text) {
    setMessage(text);
    window.clearTimeout(showMessage.timer);
    showMessage.timer = window.setTimeout(() => setMessage(''), 2500);
  }

  function handleInput(event) {
    const { name, value } = event.target;
    setForm((oldForm) => ({ ...oldForm, [name]: value }));
  }

  function resetForm() {
    setForm({ name: '', price: '', quantity: '', description: '' });
    setEditingId(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const cleanName = form.name.trim();
    const price = Number(form.price);
    const quantity = Number(form.quantity);

    if (!cleanName || form.price === '' || form.quantity === '') {
      showMessage('Please fill in all required fields.');
      return;
    }

    if (!Number.isFinite(price) || price < 0 || !Number.isInteger(quantity) || quantity < 1) {
      showMessage('Enter a valid price and a quantity of at least 1.');
      return;
    }

    const productDetails = {
      name: cleanName,
      price,
      description: form.description.trim()
    };

    if (editingId !== null) {
      setProducts((oldProducts) => {
        const duplicate = oldProducts.find(
          (item) => item.id !== editingId && item.name.toLowerCase() === cleanName.toLowerCase()
        );

        if (duplicate) {
          return oldProducts
            .filter((item) => item.id !== editingId)
            .map((item) => item.id === duplicate.id
              ? { ...item, ...productDetails, quantity: item.quantity + quantity }
              : item);
        }

        return oldProducts.map((item) =>
          item.id === editingId ? { ...item, ...productDetails, quantity } : item
        );
      });
      showMessage('Product updated!');
    } else {
      setProducts((oldProducts) => {
        const existing = oldProducts.find(
          (item) => item.name.toLowerCase() === cleanName.toLowerCase()
        );

        if (existing) {
          // Adding the same product again increases its remaining stock.
          return oldProducts.map((item) =>
            item.id === existing.id
              ? { ...item, ...productDetails, quantity: item.quantity + quantity }
              : item
          );
        }

        return [...oldProducts, { id: Date.now(), ...productDetails, quantity }];
      });
      showMessage('Product added to the shop!');
    }

    resetForm();
  }

  function editProduct(product) {
    setForm({
      name: product.name,
      price: String(product.price),
      quantity: String(product.quantity),
      description: product.description || ''
    });
    setEditingId(product.id);
    setActivePage('seller');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteProduct(productId) {
    const product = products.find((item) => item.id === productId);
    if (!window.confirm(`Remove ${product?.name || 'this product'} from the shop?`)) return;

    setProducts((oldProducts) => oldProducts.filter((item) => item.id !== productId));
    setCart((oldCart) => oldCart.filter((item) => item.id !== productId));
    if (editingId === productId) resetForm();
    showMessage('Product removed.');
  }

  function addToCart(productId) {
    const product = products.find((item) => item.id === productId);
    if (!product || product.quantity < 1) return;

    setProducts((oldProducts) => oldProducts.map((item) =>
      item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
    ));

    setCart((oldCart) => {
      const existing = oldCart.find((item) => item.id === productId);
      if (existing) {
        return oldCart.map((item) => item.id === productId
          ? { ...item, quantity: item.quantity + 1 }
          : item);
      }
      return [...oldCart, { ...product, quantity: 1 }];
    });
    showMessage(`${product.name} added to cart.`);
  }

  function changeCartQuantity(productId, change) {
    const cartItem = cart.find((item) => item.id === productId);
    if (!cartItem) return;

    if (change > 0) {
      const product = products.find((item) => item.id === productId);
      if (!product || product.quantity < 1) {
        showMessage('No more stock available.');
        return;
      }

      setProducts((oldProducts) => oldProducts.map((item) =>
        item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
      ));
      setCart((oldCart) => oldCart.map((item) => item.id === productId
        ? { ...item, quantity: item.quantity + 1 }
        : item));
      return;
    }

    setProducts((oldProducts) => oldProducts.map((item) =>
      item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
    ));
    setCart((oldCart) => oldCart
      .map((item) => item.id === productId ? { ...item, quantity: item.quantity - 1 } : item)
      .filter((item) => item.quantity > 0));
  }

  function removeCartItem(productId) {
    const cartItem = cart.find((item) => item.id === productId);
    if (!cartItem) return;

    setProducts((oldProducts) => oldProducts.map((item) =>
      item.id === productId ? { ...item, quantity: item.quantity + cartItem.quantity } : item
    ));
    setCart((oldCart) => oldCart.filter((item) => item.id !== productId));
    showMessage('Item removed from cart and stock restored.');
  }

  function checkout() {
    if (cart.length === 0) return;
    setCart([]);
    showMessage('Order placed! Thank you.');
  }

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">🛒</div>
          <div>
            <h1>Smart Bazaar</h1>
            <p>Your small shop, made simple</p>
          </div>
        </div>
        <div className="top-note">Fresh stock • Easy shopping</div>
      </header>

      <nav className="nav-tabs">
        <button
          className={activePage === 'seller' ? 'nav-button active' : 'nav-button'}
          onClick={() => setActivePage('seller')}
        >
          Seller Dashboard
        </button>
        <button
          className={activePage === 'shop' ? 'nav-button active' : 'nav-button'}
          onClick={() => setActivePage('shop')}
        >
          Shop Menu
        </button>
      </nav>

      {message && <div className="message">{message}</div>}

      <main>
        {activePage === 'seller' ? (
          <section className="page-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">SELLER AREA</span>
                <h2>Manage your products</h2>
                <p>Add new items or update the stock in your shop.</p>
              </div>
            </div>

            <div className="panel form-panel">
              <h3>{editingId !== null ? 'Edit product' : 'Add a product'}</h3>
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <label>
                    Product name <span>*</span>
                    <input name="name" value={form.name} onChange={handleInput} placeholder="e.g. Rice" required />
                  </label>
                  <label>
                    Price (₹) <span>*</span>
                    <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleInput} placeholder="e.g. 60" required />
                  </label>
                  <label>
                    Stock quantity <span>*</span>
                    <input name="quantity" type="number" min="1" step="1" value={form.quantity} onChange={handleInput} placeholder="e.g. 20" required />
                  </label>
                  <label className="full-width">
                    Description
                    <textarea name="description" value={form.description} onChange={handleInput} placeholder="Write a small description..." rows="3" />
                  </label>
                </div>
                <div className="form-actions">
                  <button className="primary-button" type="submit">{editingId !== null ? 'Save changes' : 'Add product'}</button>
                  {editingId !== null && <button className="light-button" type="button" onClick={resetForm}>Cancel edit</button>}
                </div>
              </form>
            </div>

            <div className="panel inventory-panel">
              <div className="panel-heading">
                <div>
                  <h3>Your product list</h3>
                  <p>Current available stock in the shop</p>
                </div>
              </div>
              {products.length === 0 ? (
                <div className="empty-state">
                  <strong>No products added yet</strong>
                  <p>Use the form above to add your first product.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Left in stock</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id}>
                          <td>
                            <strong>{product.name}</strong>
                            {product.description && <small>{product.description}</small>}
                          </td>
                          <td>₹{product.price.toFixed(2)}</td>
                          <td><span className={product.quantity === 0 ? 'stock empty-stock' : 'stock'}>{product.quantity}</span></td>
                          <td className="action-cell">
                            <button className="edit-button" onClick={() => editProduct(product)}>Edit</button>
                            <button className="delete-button" onClick={() => deleteProduct(product.id)}>Remove</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        ) : (
          <section className="page-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">CUSTOMER AREA</span>
                <h2>Today's shop menu</h2>
                <p>Choose what you need. The available quantity updates when you add an item.</p>
              </div>
            </div>

            <div className="shop-layout">
              <div className="menu-area">
                <h3 className="sub-heading">Available products</h3>
                {products.length === 0 ? (
                  <div className="empty-state menu-empty">
                    <strong>The menu is empty</strong>
                    <p>Ask the seller to add some products first.</p>
                    <button className="light-button" onClick={() => setActivePage('seller')}>Go to seller dashboard</button>
                  </div>
                ) : (
                  <div className="product-grid">
                    {products.map((product) => (
                      <article className="product-card" key={product.id}>
                        <h3>{product.name}</h3>
                        <p className="product-description">{product.description || 'No description added.'}</p>
                        <div className="product-bottom">
                          <div>
                            <strong className="product-price">₹{product.price.toFixed(2)}</strong>
                            <small>{product.quantity} left in stock</small>
                          </div>
                          <button
                            className="add-cart-button"
                            onClick={() => addToCart(product.id)}
                            disabled={product.quantity < 1}
                          >
                            {product.quantity < 1 ? 'Out of stock' : 'Add to cart'}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              <aside className="panel cart-panel">
                <div className="cart-title-row">
                  <div>
                    <h3>Your cart</h3>
                    <p>Review your selected items</p>
                  </div>
                </div>
                {cart.length === 0 ? (
                  <div className="cart-empty">
                    <p>Your cart is empty.</p>
                    <small>Add something from the menu!</small>
                  </div>
                ) : (
                  <>
                    <div className="cart-items">
                      {cart.map((item) => (
                        <div className="cart-item" key={item.id}>
                          <div className="cart-item-info">
                            <strong>{item.name}</strong>
                            <small>₹{item.price.toFixed(2)} each</small>
                            <button className="remove-cart-link" onClick={() => removeCartItem(item.id)}>Remove</button>
                          </div>
                          <div className="cart-item-right">
                            <div className="quantity-controls">
                              <button onClick={() => changeCartQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}>−</button>
                              <span>{item.quantity}</span>
                              <button onClick={() => changeCartQuantity(item.id, 1)} aria-label={`Add one ${item.name}`}>+</button>
                            </div>
                            <strong>₹{(item.price * item.quantity).toFixed(2)}</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="cart-total">
                      <span>Total amount</span>
                      <strong>₹{cartTotal.toFixed(2)}</strong>
                    </div>
                    <button className="checkout-button" onClick={checkout}>Place order</button>
                    <p className="cart-note">Placing the order clears your cart. Stock stays reduced.</p>
                  </>
                )}
              </aside>
            </div>
          </section>
        )}
      </main>

      <footer>Smart Bazaar · A simple React mini project</footer>
    </div>
  );
}

export default App;
