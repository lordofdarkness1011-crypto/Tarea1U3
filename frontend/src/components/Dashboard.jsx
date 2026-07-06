import { useState, useEffect } from 'react';
import axios from 'axios';

function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user'));
  const isAdmin = user && user.role === 'Admin';
  const isCustomer = user && user.role === 'Customer';

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal de Admin
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  
  // Estado del Carrito
  const [cart, setCart] = useState([]);
  const [cartModal, setCartModal] = useState(false);
  const [addQtyModal, setAddQtyModal] = useState(false);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`/products${search ? `?search=${search}` : ''}`);
      setProducts(res.data.data);
      setError('');
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleError = (err) => {
    if (err.response && err.response.data && err.response.data.message) {
      setError(err.response.data.message);
    } else {
      setError('Ha ocurrido un error');
    }
    setTimeout(() => setError(''), 5000);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (currentProduct.product_id) {
        await axios.put(`/products/${currentProduct.product_id}`, currentProduct);
      } else {
        await axios.post('/products', currentProduct);
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      handleError(err);
    }
  };

  const handleDeactivate = async (id) => {
    if (window.confirm('¿Estás seguro de desactivar este producto?')) {
      try {
        await axios.delete(`/products/${id}`);
        fetchProducts();
      } catch (err) {
        handleError(err);
      }
    }
  };

  const openEditModal = (product = null) => {
    setCurrentProduct(product || { product_name: '', units_in_stock: 0, unit_price: 0 });
    setIsModalOpen(true);
  };

  const openAddQtyModal = (product) => {
    setCurrentProduct(product);
    setPurchaseQuantity(1);
    setAddQtyModal(true);
  };

  const confirmAddToCart = (e) => {
    e.preventDefault();
    const existing = cart.find(i => i.product_id === currentProduct.product_id);
    const qty = parseInt(purchaseQuantity);
    
    if (existing) {
      if (existing.quantity + qty > currentProduct.units_in_stock) {
        alert('No hay suficiente stock para añadir esa cantidad adicional.');
        return;
      }
      setCart(cart.map(i => i.product_id === currentProduct.product_id ? { ...i, quantity: i.quantity + qty } : i));
    } else {
      setCart([...cart, { ...currentProduct, quantity: qty }]);
    }
    setAddQtyModal(false);
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(i => i.product_id !== id));
  };

  const handlePurchaseCart = async () => {
    try {
      const items = cart.map(i => ({ productId: i.product_id, quantity: i.quantity }));
      await axios.post(`/purchase`, { items });
      setCartModal(false);
      setCart([]);
      alert('¡Compra realizada exitosamente!');
      fetchProducts();
    } catch (err) {
      setCartModal(false);
      handleError(err);
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="glass-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>Inventario de Productos ({isAdmin ? 'Vista Administrador' : 'Vista Cliente'})</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          {isCustomer && (
            <button className="btn btn-success" onClick={() => setCartModal(true)}>
              🛒 Ver Carrito ({totalCartItems})
            </button>
          )}
          {isAdmin && <button className="btn btn-primary" onClick={() => openEditModal()}>+ Nuevo Producto</button>}
        </div>
      </div>

      {error && <div style={{ background: '#ef4444', color: 'white', padding: '10px', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}

      <div className="form-group">
        <input 
          type="text" 
          placeholder="Buscar producto..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p>Cargando productos...</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Stock</th>
                <th>Precio</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.product_id}>
                  <td>{p.product_id}</td>
                  <td>{p.product_name}</td>
                  <td>
                    <span style={{ color: p.units_in_stock > 0 ? '#10b981' : '#ef4444' }}>
                      {p.units_in_stock}
                    </span>
                  </td>
                  <td>${p.unit_price}</td>
                  <td style={{ display: 'flex', gap: '8px' }}>
                    {isCustomer && <button className="btn btn-success" onClick={() => openAddQtyModal(p)}>Añadir al Carrito</button>}
                    {isAdmin && (
                      <>
                        <button className="btn btn-primary" onClick={() => openEditModal(p)}>Editar</button>
                        <button className="btn btn-danger" onClick={() => handleDeactivate(p.product_id)}>Desactivar</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>No hay productos disponibles</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Añadir Cantidad Carrito */}
      {addQtyModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel fade-in">
            <h3>Añadir {currentProduct.product_name} al Carrito</h3>
            <p>Stock disponible: {currentProduct.units_in_stock}</p>
            <form onSubmit={confirmAddToCart}>
              <div className="form-group">
                <label>Cantidad</label>
                <input 
                  required
                  type="number" 
                  min="1"
                  max={currentProduct.units_in_stock}
                  value={purchaseQuantity}
                  onChange={e => setPurchaseQuantity(e.target.value)}
                />
              </div>
              <div className="actions">
                <button type="button" className="btn btn-danger" onClick={() => setAddQtyModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-success">Añadir</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Carrito (Múltiples Items) */}
      {cartModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel fade-in" style={{ maxWidth: '600px' }}>
            <h3>Tu Carrito de Compras</h3>
            {cart.length === 0 ? (
              <p>El carrito está vacío.</p>
            ) : (
              <>
                <table className="data-table" style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Cant.</th>
                      <th>Precio Unit.</th>
                      <th>Subtotal</th>
                      <th>X</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map(c => (
                      <tr key={c.product_id}>
                        <td>{c.product_name}</td>
                        <td>{c.quantity}</td>
                        <td>${c.unit_price}</td>
                        <td>${(c.unit_price * c.quantity).toFixed(2)}</td>
                        <td>
                          <button onClick={() => removeFromCart(c.product_id)} style={{ color: 'red', cursor: 'pointer', background: 'none', border: 'none', fontWeight: 'bold' }}>X</button>
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'right', fontWeight: 'bold' }}>Gran Total:</td>
                      <td style={{ fontWeight: 'bold' }}>${cartTotal.toFixed(2)}</td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}
            <div className="actions">
              <button type="button" className="btn btn-danger" onClick={() => setCartModal(false)}>Cerrar</button>
              {cart.length > 0 && <button type="button" className="btn btn-success" onClick={handlePurchaseCart}>Confirmar Compra</button>}
            </div>
          </div>
        </div>
      )}

      {/* Modal CRUD Admin */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel fade-in">
            <h3>{currentProduct.product_id ? 'Editar Producto' : 'Nuevo Producto'}</h3>
            <form onSubmit={handleSaveProduct}>
              <div className="form-group">
                <label>Nombre del Producto</label>
                <input 
                  required
                  type="text" 
                  value={currentProduct.product_name}
                  onChange={e => setCurrentProduct({...currentProduct, product_name: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Stock</label>
                <input 
                  required
                  type="number" 
                  min="0"
                  value={currentProduct.units_in_stock}
                  onChange={e => setCurrentProduct({...currentProduct, units_in_stock: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Precio Unitario</label>
                <input 
                  required
                  type="number" 
                  step="0.01"
                  min="0"
                  value={currentProduct.unit_price}
                  onChange={e => setCurrentProduct({...currentProduct, unit_price: e.target.value})}
                />
              </div>
              <div className="actions">
                <button type="button" className="btn btn-danger" onClick={() => setIsModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
