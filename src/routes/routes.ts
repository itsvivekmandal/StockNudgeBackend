import express, {type Express, type Request, type Response } from 'express';
const router = express.Router();
import { stocks } from '../contollers/stock.ts';
import { list, view, create, update, destroy } from '../contollers/watchlist.ts';
import { details } from '../contollers/brief.ts';

router.get("/test", (_req, res) => res.json({ ok: true }));
router.get('/instruments', stocks);
router.get('/watchlist', view);
router.post('/watchlist', create);
// router.put('/watchlist', update);
router.delete('/watchlist/:symbol', destroy);
router.get('/brief', details);

export default router;
