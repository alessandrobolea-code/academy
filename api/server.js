import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { config } from './src/config/env.js';
import { logChiamate } from './src/middlewares/logChiamate.js';
import { rottaNonTrovata, gestioneErrori } from './src/middlewares/gestioneErrori.js';
import rotte from './src/routes/index.js';
import openapi from './openapi.json' with { type: 'json' };

const app = express();

app.use(logChiamate);
app.use(express.json());
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use('/api', rotte);
app.use(rottaNonTrovata);
app.use(gestioneErrori);

app.listen(config.port, function () {
  console.log('API su http://localhost:' + config.port);
  console.log('Swagger su http://localhost:' + config.port + '/api/docs');
});
