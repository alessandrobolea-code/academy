import { verificaToken } from '../utils/token.js';

export function autentica(req, res, next) {
  const intestazione = req.get('Authorization');

  if (!intestazione || !intestazione.startsWith('Bearer ')) {
    return res.status(401).json({ errore: 'Token mancante' });
  }

  const token = intestazione.substring('Bearer '.length);

  try {
    const payload = verificaToken(token);
    req.utente = { id: Number(payload.sub), ruolo: payload.ruolo };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ errore: 'Token scaduto' });
    }
    return res.status(401).json({ errore: 'Token non valido' });
  }
}

export function soloReferenti(req, res, next) {
  if (req.utente.ruolo !== 'Referente') {
    return res.status(403).json({ errore: 'Operazione consentita solo ai referenti Academy' });
  }
  next();
}

export function soloDipendenti(req, res, next) {
  if (req.utente.ruolo !== 'Dipendente') {
    return res.status(403).json({ errore: 'Operazione consentita solo ai dipendenti' });
  }
  next();
}
