import * as productService from '../services/productService.js';
import logger from '../utils/logger.js';
import { AppError } from '../middlewares/errorHandler.js';
export const getAll = async (req, res, next) => {
  try {
    const search = req.query.search;
    const products = await productService.getProducts(search);
    res.status(200).json({ status: 'success', data: products });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    res.status(200).json({ status: 'success', data: product });
  } catch (error) {
    next(error);
  }
};

export const create = async (req, res, next) => {
  try {
    const newProduct = await productService.createProduct(req.body);
    res.status(201).json({ status: 'success', data: newProduct });
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const updatedProduct = await productService.updateProduct(req.params.id, req.body);
    res.status(200).json({ status: 'success', data: updatedProduct });
  } catch (error) {
    next(error);
  }
};

export const deactivate = async (req, res, next) => {
  try {
    const result = await productService.deactivateProduct(req.params.id);
    res.status(200).json({ status: 'success', data: result });
  } catch (error) {
    next(error);
  }
};

export const purchase = async (req, res, next) => {
  try {
    const { items } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new AppError('El carrito no puede estar vacío (se requiere compra con al menos un producto)', 400, 'EMPTY_CART');
    }

    for (const item of items) {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty <= 0) {
        throw new AppError('La cantidad de todos los productos debe ser un número entero mayor a cero', 400, 'CANTIDAD_INVALIDA');
      }
    }

    const result = await productService.purchaseProduct(items, req.user);
    
    logger.emit('event', {
      type: 'PURCHASE_SUCCESS',
      message: `Compra realizada. Orden ID: ${result.order_id}`,
      user: req.user.id,
      details: { items: result.items.length, total: result.total }
    });

    res.status(200).json({ status: 'success', message: 'Compra exitosa', data: result });
  } catch (error) {
    next(error);
  }
};
