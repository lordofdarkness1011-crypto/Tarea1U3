import { verifyToken } from '../utils/jwt.js';
import { AppError } from './errorHandler.js';
import logger from '../utils/logger.js';

export const protect = (req, res, next) => {
  try {
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      logger.emit('event', {
        type: 'UNAUTHENTICATED_ACCESS',
        message: 'Acceso denegado: No se proporcionó token',
        details: { url: req.originalUrl, ip: req.ip }
      });
      throw new AppError('No estás autenticado. Por favor, inicia sesión.', 401);
    }
    
    const decoded = verifyToken(token);
    
    // Adjuntamos la información del usuario al request
    req.user = decoded;
    
    next();
  } catch (error) {
    logger.emit('event', {
        type: 'UNAUTHENTICATED_ACCESS',
        message: 'Intento de acceso con token inválido, expirado o revocado',
        details: { url: req.originalUrl, ip: req.ip, error: error.message }
    });
    next(error);
  }
};

export const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      logger.emit('event', {
          type: 'UNAUTHORIZED_ROLE',
          message: `Intento de acceso con rol no autorizado. Rol actual: ${req.user?.role}`,
          user: req.user?.id || 'unknown',
          details: { url: req.originalUrl, ip: req.ip, requiredRoles: roles }
      });
      return next(new AppError('No tienes permisos para realizar esta acción', 403, 'FORBIDDEN'));
    }
    next();
  };
};
