import { loginWithGoogle, logout, registerStandard, loginStandard } from '../services/authService.js';

export const login = async (req, res, next) => {
  try {
    const { idToken } = req.body;
    
    if (!idToken) {
      return res.status(400).json({ status: 'error', message: 'Se requiere idToken de Google', error: 'BAD_REQUEST' });
    }

    const { user, token } = await loginWithGoogle(idToken);
    
    res.status(200).json({
      status: 'success',
      data: { user, token }
    });
  } catch (error) {
    next(error);
  }
};

export const loginManual = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ status: 'error', message: 'Campos incompletos', error: 'BAD_REQUEST' });
    }
    const { user, token } = await loginStandard(email, password);
    res.status(200).json({ status: 'success', data: { user, token } });
  } catch (error) {
    next(error);
  }
};

export const registerManual = async (req, res, next) => {
  try {
    const { email, password, name, role } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ status: 'error', message: 'Campos incompletos', error: 'BAD_REQUEST' });
    }
    const { user, token } = await registerStandard(email, password, name, role);
    res.status(201).json({ status: 'success', data: { user, token } });
  } catch (error) {
    next(error);
  }
};

export const logoutUser = (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      logout(token);
    }

    res.status(200).json({
      status: 'success',
      message: 'Sesión cerrada exitosamente'
    });
  } catch (error) {
    next(error);
  }
};
