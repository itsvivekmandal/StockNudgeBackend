import dotenv from 'dotenv';
dotenv.config();
import express, {type Express, type Request, type Response} from 'express';
import cors from 'cors';
import { requestLogger, errorLogger } from './middleware/logger.ts';
import router from './routes/routes.ts';

const app: Express = express();
const PORT = Number(process.env.PORT) || 3000;

// app.get('/', (req: Request, res: Response) => {
//     res.json({message: 'Server Running'});
// });
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use(router);

app.use(errorLogger);

app.listen(PORT, () => {
    console.log(`App listning at PORT: ${PORT}`);
});

