import pool from '../utils/db.js';

class ProductRepository {
  async getAll(search) {
    let query = 'SELECT * FROM products WHERE discontinued = 0';
    const values = [];

    if (search) {
      query += ' AND product_name ILIKE $1';
      values.push(`%${search}%`);
    }

    query += ' ORDER BY product_id ASC';

    const result = await pool.query(query, values);
    return result.rows;
  }

  async getById(id) {
    const result = await pool.query('SELECT * FROM products WHERE product_id = $1', [id]);
    return result.rows[0];
  }

  async create(product) {
    const { product_name, units_in_stock, unit_price } = product;
    const result = await pool.query(
      'INSERT INTO products (product_name, units_in_stock, unit_price, discontinued) VALUES ($1, $2, $3, 0) RETURNING *',
      [product_name, units_in_stock, unit_price]
    );
    return result.rows[0];
  }

  async update(id, product) {
    const { product_name, units_in_stock, unit_price } = product;
    const result = await pool.query(
      'UPDATE products SET product_name = $1, units_in_stock = $2, unit_price = $3 WHERE product_id = $4 RETURNING *',
      [product_name, units_in_stock, unit_price, id]
    );
    return result.rows[0];
  }

  async deactivate(id) {
    const result = await pool.query(
      'UPDATE products SET discontinued = 1 WHERE product_id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }

  async processPurchase(items, user) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      const customerId = user.customer_id;
      if (!customerId) {
        throw new AppError('Usuario sin cliente asociado', 400, 'NO_CUSTOMER_ID');
      }

      const maxOrderRes = await client.query('SELECT COALESCE(MAX(order_id), 0) + 1 AS next_id FROM orders');
      const orderId = maxOrderRes.rows[0].next_id;
      
      await client.query(
        'INSERT INTO orders (order_id, customer_id, order_date) VALUES ($1, $2, CURRENT_DATE)',
        [orderId, customerId]
      );
      
      let total = 0;
      let orderDetailsList = [];

      for (const item of items) {
        const { productId, quantity } = item;
        
        const productRes = await client.query('SELECT * FROM products WHERE product_id = $1 FOR UPDATE', [productId]);
        if (productRes.rows.length === 0) {
          throw new AppError(`Producto con ID ${productId} no encontrado`, 404, 'NOT_FOUND');
        }
        
        const product = productRes.rows[0];
        
        if (product.discontinued === 1) {
          throw new AppError(`El producto '${product.product_name}' está inactivo y no puede comprarse`, 409, 'PRODUCT_DISCONTINUED');
        }

        if (product.units_in_stock < quantity) {
          throw new AppError(`Stock insuficiente para el producto '${product.product_name}'. Solicitado: ${quantity}, Disponible: ${product.units_in_stock}`, 409, 'STOCK_INSUFFICIENTE');
        }
        
        const unitPrice = product.unit_price;
        const subtotal = unitPrice * quantity;
        total += subtotal;
        
        await client.query(
          'INSERT INTO order_details (order_id, product_id, unit_price, quantity, discount) VALUES ($1, $2, $3, $4, 0)',
          [orderId, productId, unitPrice, quantity]
        );
        
        await client.query(
          'UPDATE products SET units_in_stock = units_in_stock - $1 WHERE product_id = $2',
          [quantity, productId]
        );

        orderDetailsList.push({ product_name: product.product_name, quantity, unit_price: unitPrice, subtotal });
      }
      
      await client.query('COMMIT');
      return { order_id: orderId, total: total, items: orderDetailsList };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

export default new ProductRepository();
