import pool from '../utils/db.js';

class OrderRepository {
  async getAllOrders() {
    const query = `
      SELECT o.order_id, o.order_date, c.company_name
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.customer_id
      ORDER BY o.order_date DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  async getOrdersByCustomerId(customerId) {
    const query = `
      SELECT o.order_id, o.order_date
      FROM orders o
      WHERE o.customer_id = $1
      ORDER BY o.order_date DESC
    `;
    const result = await pool.query(query, [customerId]);
    return result.rows;
  }

  async getOrderDetails(orderId) {
    const orderRes = await pool.query('SELECT * FROM orders WHERE order_id = $1', [orderId]);
    if (orderRes.rows.length === 0) return null;
    const order = orderRes.rows[0];

    const detailsQuery = `
      SELECT od.quantity, od.unit_price, p.product_name, p.product_id
      FROM order_details od
      JOIN products p ON p.product_id = od.product_id
      WHERE od.order_id = $1
    `;
    const detailsRes = await pool.query(detailsQuery, [orderId]);
    
    return { ...order, details: detailsRes.rows };
  }
}
export default new OrderRepository();
