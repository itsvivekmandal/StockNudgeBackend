import {type Request, type Response } from 'express';
import { AppError } from "../errors.ts";
import { getStocks } from '../repositories/stockRepository.ts';

const stocks = async(req: Request, res: Response) => {
    // TODO: Request validation
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const stocks = await getStocks(page, limit);
    res.json({message: stocks});
};

export {stocks};