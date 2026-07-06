import productRepository from '../repositories/productRepository.js';
import { AppError } from '../middlewares/errorHandler.js';
import logger from '../utils/logger.js';

export const getProducts = async (search) => {
  return await productRepository.getAll(search);
};

export const getProductById = async (id) => {
  const product = await productRepository.getById(id);
  if (!product) {
    throw new AppError('Producto no encontrado', 404);
  }
  return product;
};

export const createProduct = async (productData) => {
  if (!productData.product_name) {
    throw new AppError('El nombre del producto es requerido', 400);
  }
  
  const newProduct = await productRepository.create(productData);
  logger.emit('event', {
      type: 'RECORD_CREATED',
      message: `Producto creado: ${newProduct.product_name}`,
      details: { id: newProduct.product_id }
  });
  return newProduct;
};

export const updateProduct = async (id, productData) => {
  await getProductById(id); // Verifica si existe
  const updatedProduct = await productRepository.update(id, productData);
  logger.emit('event', {
      type: 'RECORD_UPDATED',
      message: `Producto actualizado: ${updatedProduct.product_id}`,
      details: { id: updatedProduct.product_id }
  });
  
  if (productData.units_in_stock !== undefined) {
    logger.emit('event', {
      type: 'STOCK_MODIFIED',
      message: `Stock modificado para producto ${updatedProduct.product_id}`,
      details: { id: updatedProduct.product_id, new_stock: productData.units_in_stock }
    });
  }

  return updatedProduct;
};

export const deactivateProduct = async (id) => {
  await getProductById(id);
  const deactivated = await productRepository.deactivate(id);
  logger.emit('event', {
      type: 'AVAILABILITY_CHANGED',
      message: `Producto desactivado: ${deactivated.product_id}`,
      details: { id: deactivated.product_id }
  });
  return deactivated;
};

export const purchaseProduct = async (items, user) => {
  return await productRepository.processPurchase(items, user);
};
