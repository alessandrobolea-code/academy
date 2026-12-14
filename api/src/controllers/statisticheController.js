import * as statisticheService from '../services/statisticheService.js';

export async function riepilogo(req, res) {
  const righe = await statisticheService.riepilogo(req.query);
  res.json(righe);
}
