import { OAuth2Client } from 'google-auth-library';
import { generateToken, revokeToken } from '../utils/jwt.js';
import { AppError } from '../middlewares/errorHandler.js';
import logger from '../utils/logger.js';

import pool from '../utils/db.js';
import bcrypt from 'bcryptjs';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const loginWithGoogle = async (idToken) => {
  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    
    // Buscar o crear usuario en BD
    let userResult = await pool.query('SELECT * FROM app_users WHERE email = $1', [payload.email]);
    let dbUser;
    
    if (userResult.rows.length === 0) {
      // Por defecto asignaremos un customer_id de Northwind para poder crear órdenes, ej. 'ALFKI'
      const insertRes = await pool.query(
        'INSERT INTO app_users (email, name, role, customer_id) VALUES ($1, $2, $3, $4) RETURNING *',
        [payload.email, payload.name, 'Customer', 'ALFKI']
      );
      dbUser = insertRes.rows[0];
    } else {
      dbUser = userResult.rows[0];
    }

    const user = {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
      customer_id: dbUser.customer_id
    };

    const jwtToken = generateToken(user);
    
    logger.emit('event', {
      type: 'USER_LOGIN',
      message: `Usuario autenticado exitosamente con Google: ${user.email}`,
      user: user.id,
      details: { email: user.email, role: user.role }
    });

    return { user, token: jwtToken };
  } catch (error) {
    throw new AppError('Fallo la autenticación con Google', 401);
  }
};

export const logout = (token) => {
  revokeToken(token);
};

export const registerStandard = async (email, password, name, role = 'Customer') => {
  const existing = await pool.query('SELECT * FROM app_users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    throw new AppError('El usuario ya existe', 409, 'USER_EXISTS');
  }
  const hash = await bcrypt.hash(password, 10);
  const insertRes = await pool.query(
    'INSERT INTO app_users (email, name, role, customer_id, password) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [email, name, role, 'ALFKI', hash]
  );
  const dbUser = insertRes.rows[0];
  const user = { id: dbUser.id, email: dbUser.email, name: dbUser.name, role: dbUser.role, customer_id: dbUser.customer_id };
  const jwtToken = generateToken(user);
  return { user, token: jwtToken };
};

export const loginStandard = async (email, password) => {
  const userResult = await pool.query('SELECT * FROM app_users WHERE email = $1', [email]);
  if (userResult.rows.length === 0) {
    logger.emit('event', { type: 'LOGIN_FAILED', message: `Credenciales incorrectas (no existe) para: ${email}` });
    throw new AppError('Credenciales incorrectas', 401, 'UNAUTHORIZED');
  }
  const dbUser = userResult.rows[0];
  if (!dbUser.password) {
     logger.emit('event', { type: 'LOGIN_FAILED', message: `Intento de acceso manual a cuenta OAuth: ${email}` });
     throw new AppError('Debes iniciar sesión con Google', 401, 'UNAUTHORIZED');
  }
  const match = await bcrypt.compare(password, dbUser.password);
  if (!match) {
    logger.emit('event', { type: 'LOGIN_FAILED', message: `Contraseña incorrecta para: ${email}` });
    throw new AppError('Credenciales incorrectas', 401, 'UNAUTHORIZED');
  }
  const user = { id: dbUser.id, email: dbUser.email, name: dbUser.name, role: dbUser.role, customer_id: dbUser.customer_id };
  const jwtToken = generateToken(user);
  
  logger.emit('event', {
    type: 'USER_LOGIN',
    message: `Usuario autenticado exitosamente (Standard): ${user.email}`,
    user: user.id,
    details: { email: user.email, role: user.role }
  });
  
  return { user, token: jwtToken };
};
