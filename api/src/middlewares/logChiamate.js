export function logChiamate(req, res, next) {
  const inizio = Date.now();

  res.on('finish', function () {
    const durata = Date.now() - inizio;
    const percorso = req.originalUrl.split('?')[0];

    let utente = '-';
    if (req.utente) {
      utente = req.utente.id;
    }

    console.log(
      new Date().toISOString() + ' ' + req.method + ' ' + percorso + ' ' +
      res.statusCode + ' ' + durata + 'ms utente=' + utente
    );
  });

  next();
}
