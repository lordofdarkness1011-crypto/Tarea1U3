import orderRepository from '../repositories/orderRepository.js';
import { AppError } from '../middlewares/errorHandler.js';

export const getOrders = async (user) => {
  if (user.role === 'Admin') {
    return await orderRepository.getAllOrders();
  } else {
    return await orderRepository.getOrdersByCustomerId(user.customer_id);
  }
};

export const getOrderById = async (id, user) => {
  const order = await orderRepository.getOrderDetails(id);
  if (!order) {
    throw new AppError('Orden no encontrada', 404, 'NOT_FOUND');
  }
  if (user.role !== 'Admin' && order.customer_id !== user.customer_id) {
    throw new AppError('No tienes permiso para ver esta orden', 403, 'FORBIDDEN');
  }
  return order;
};
