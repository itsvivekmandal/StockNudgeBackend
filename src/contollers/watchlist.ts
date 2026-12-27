import {type Request, type Response} from 'express';
import { fetch, store, remove } from '../repositories/watchlistRepository.ts';

const list = () => {

};

const view = async(req: Request, res: Response) => {
    const result = await fetch();
    console.log(result);
    console.log('test');
    res.json({message: result});
};

const create = async(req: Request, res: Response) => {
    const {instrument_id} = req.body;
    // console.log(instrument_id);
    const result = await store(instrument_id);
    let msg = 'Failed to add in watch list';
    if(result > 0) {
        msg = 'Instrument successfully added in watchlist';
    }
    res.json({message: msg});
};

const update = () => {

};

const destroy = async(req:Request, res: Response) => {
    const instrument_id = Number(req.params.symbol);
    // console.log(instrument_id);
    const result = await remove(instrument_id);
    let msg = 'Failed to remove in intrument';
    if(result > 0) {
        msg = 'Instrument successfully removed from watchlist';
    }
    res.json({message: msg});
};

export {list, view, create, update, destroy}

