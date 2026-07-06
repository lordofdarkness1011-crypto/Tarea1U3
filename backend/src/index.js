import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { protect, authorizeRole } from './middlewares/authMiddleware.js';
import { errorHandler } from './middlewares/errorHandler.js';
import * as authController from './controllers/authController.js';
import * as productController from './controllers/productController.js';
import * as orderController from './controllers/orderController.js';

dotenv.config({ path: '../.env' });

const app = express();

app.use(cors());
app.use(express.json());

// Auth routes
app.post('/api/auth/google', authController.login);
app.post('/api/auth/login_manual', authController.loginManual);
app.post('/api/auth/register', authController.registerManual);
app.post('/api/auth/logout', protect, authController.logoutUser);

// Products routes (Protected)
// Todos pueden ver productos
app.get('/api/products', protect, productController.getAll);
app.get('/api/products/:id', protect, productController.getById);

// Solo Admin puede crear, actualizar y desactivar
app.post('/api/products', protect, authorizeRole('Admin'), productController.create);
app.put('/api/products/:id', protect, authorizeRole('Admin'), productController.update);
app.delete('/api/products/:id', protect, authorizeRole('Admin'), productController.deactivate);

// Purchase route
// Solo Customer puede comprar
app.post('/api/purchase', protect, authorizeRole('Customer'), productController.purchase);

// Orders routes
app.get('/api/orders', protect, orderController.getOrders);
app.get('/api/orders/:id', protect, orderController.getOrderById);

// Centralized error handling
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
