import * as orderService from '../services/orderService.js';

export const getOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getOrders(req.user);
    res.status(200).json({ status: 'success', data: orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.params.id, req.user);
    res.status(200).json({ status: 'success', data: order });
  } catch (error) {
    next(error);
  }
};
