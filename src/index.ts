import dotenv from 'dotenv';
dotenv.config();
import express, {type Express, type Request, type Response} from 'express';
import { requestLogger, errorLogger } from './middleware/logger.ts';
import router from './routes/routes.ts';

const app: Express = express();

// app.get('/', (req: Request, res: Response) => {
//     res.json({message: 'Server Running'});
// });
app.use(express.json());
app.use(requestLogger);

app.use(router);

app.use(errorLogger);

app.listen(3000, () => {
    console.log('App listning at PORT: 3000');
});

