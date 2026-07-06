import jwt from 'jsonwebtoken';
import { AppError } from '../middlewares/errorHandler.js';
import logger from './logger.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secret_fallback_key';
const EXPIRES_IN = '1h';

// Set in-memory para blacklist de tokens revocados (para simular el cierre de sesión)
// En producción se usaría Redis o una tabla en BD
const tokenBlacklist = new Set();

export const generateToken = (payload) => {
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: EXPIRES_IN });
  logger.emit('event', {
    type: 'JWT_GENERATED',
    message: 'JWT generado exitosamente',
    user: payload.id
  });
  return token;
};

export const verifyToken = (token) => {
  if (tokenBlacklist.has(token)) {
    throw new AppError('Token revocado', 401);
  }
  
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Token vencido', 401);
    }
    throw new AppError('Token inválido', 401);
  }
};

export const revokeToken = (token) => {
  tokenBlacklist.add(token);
  logger.emit('event', {
    type: 'TOKEN_REVOKED',
    message: 'Token revocado y sesión cerrada',
    details: { token }
  });
};
