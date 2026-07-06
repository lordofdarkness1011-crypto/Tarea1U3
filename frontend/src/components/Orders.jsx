import { useState, useEffect } from 'react';
import axios from 'axios';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  const user = JSON.parse(localStorage.getItem('user'));
  const isAdmin = user && user.role === 'Admin';

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/orders');
      setOrders(res.data.data);
    } catch (err) {
      setError('Error al cargar las órdenes');
    } finally {
      setLoading(false);
    }
  };

  const loadOrderDetails = async (id) => {
    try {
      const res = await axios.get(`/orders/${id}`);
      setSelectedOrder(res.data.data);
    } catch (err) {
      alert('No se pudo cargar el detalle de la orden');
    }
  };

  if (loading) return <p>Cargando órdenes...</p>;
  if (error) return <div style={{ color: 'red' }}>{error}</div>;

  return (
    <div className="glass-panel">
      <h2>{isAdmin ? 'Todas las Órdenes' : 'Mis Órdenes'}</h2>
      
      {orders.length === 0 ? (
        <p>No hay órdenes registradas.</p>
      ) : (
        <table className="data-table" style={{ marginBottom: '2rem' }}>
          <thead>
            <tr>
              <th>ID Orden</th>
              <th>Fecha</th>
              {isAdmin && <th>Empresa / Cliente</th>}
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.order_id}>
                <td>{o.order_id}</td>
                <td>{new Date(o.order_date).toLocaleDateString()}</td>
                {isAdmin && <td>{o.company_name || 'N/A'}</td>}
                <td>
                  <button className="btn btn-primary" onClick={() => loadOrderDetails(o.order_id)}>Ver Detalles</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {selectedOrder && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel fade-in" style={{ maxWidth: '600px' }}>
            <h3>Detalle de la Orden #{selectedOrder.order_id}</h3>
            <table className="data-table" style={{ marginTop: '1rem' }}>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Precio Unitario</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.details.map(d => (
                  <tr key={d.product_id}>
                    <td>{d.product_name}</td>
                    <td>{d.quantity}</td>
                    <td>${d.unit_price}</td>
                    <td>${(d.quantity * d.unit_price).toFixed(2)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan="3" style={{ textAlign: 'right', fontWeight: 'bold' }}>Total:</td>
                  <td style={{ fontWeight: 'bold' }}>
                    ${selectedOrder.details.reduce((sum, d) => sum + (d.quantity * d.unit_price), 0).toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="actions" style={{ marginTop: '1rem' }}>
              <button className="btn btn-danger" onClick={() => setSelectedOrder(null)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
