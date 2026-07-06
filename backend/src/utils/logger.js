import EventEmitter from 'events';

class LoggerObserver extends EventEmitter {
  constructor() {
    super();
    this.on('event', this.logEvent);
  }

  logEvent({ type, message, level = 'INFO', user = 'system', details = {} }) {
    // Generar timestamp en UTC
    const timestamp = new Date().toISOString();
    
    // Filtrar información sensible de details
    const safeDetails = this.sanitize(details);

    let detailsStr = '';
    if (Object.keys(safeDetails).length > 0) {
      detailsStr = Object.entries(safeDetails).map(([k, v]) => `${k}=${v}`).join(' ');
    }

    // Formato exacto de las instrucciones
    console.log(`${timestamp} ${level} ${type} user=${user} ${detailsStr} message="${message}"`.trim());
  }

  sanitize(data) {
    if (!data) return data;
    const sanitized = { ...data };
    
    // Ocultar contraseñas y tokens
    if (sanitized.password) sanitized.password = '***';
    if (sanitized.token) {
        // Mostrar solo los primeros 10 caracteres del token si existe
        sanitized.token = sanitized.token.substring(0, 10) + '...';
    }
    
    return sanitized;
  }
}

const logger = new LoggerObserver();
export default logger;
