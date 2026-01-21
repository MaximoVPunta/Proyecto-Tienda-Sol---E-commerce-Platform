import dotenv from 'dotenv';
import express from 'express';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import path from 'path';
import routes from './main/routes/routes.js';
import errorHandler from './main/middelware/errorHandler.js';
import cors from 'cors';

dotenv.config();
const app = express();

app.use(express.json());
app.use(morgan('dev'));
app.use(cors());


const swaggerDocument = JSON.parse(
  fs.readFileSync(path.join('main', 'docs', 'openapi.json'), 'utf8')
);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use('/', routes);

app.use(errorHandler);

export default app;


