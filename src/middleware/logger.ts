import {type Request, type Response, type NextFunction} from 'express';
import fs, { stat } from 'fs';
import path from 'path';

const logDir = path.join(process.cwd(), "logs");
fs.mkdirSync(logDir, { recursive: true });

const writeLog = (file: string, data: object) => {
    const line = JSON.stringify({ time: new Date().toISOString(), ...data }) + "\n";
    fs.appendFile(path.join(logDir, file), line, (err) => {
        if (err) console.error("Could not write log:", err);
    });
};

const requestLogger = (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
        writeLog('requests.log',{
            method: req.method,
            url: req.originalUrl,
            status: req.statusCode,
            duration: Date.now() - start,
            ip: req.ip
        });
    });
    // console.log(process.cwd());
    next();
}

const errorLogger = (err: any, req: Request, res: Response, next: NextFunction) => {
    const status = err.status || 500;

    writeLog('errors.log', {
        method: req.method,
        url: req.originalUrl,
        status: status,
        message: err.message,
        stack: err.stack
    });

    if (res.headersSent) return next(err);

    res.status(status).json({
        error: status >= 500 ? "Internal Server Error" : err.message,
    });
}

export {requestLogger, errorLogger};

