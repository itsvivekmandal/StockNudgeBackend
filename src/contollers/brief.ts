import { type Request, type Response } from "express";
import { isValidDate } from "../helpers/helper.ts";
import { fetch } from "../repositories/briefRepository.ts";

const details = async(req: Request, res: Response) => {
    const rawDate = String(req.query.date);

    if (!isValidDate(rawDate)) {
        return res.status(400).json({ message: "Invalid date" });
    }

    // console.log(rawDate);
    const data = await fetch(rawDate);

    const bySymbol = await groupBySymbol(data);
    const result = await buildBrief(bySymbol);
    

    res.json({message: result});

};

const groupBySymbol = (data: any) => {
  const rows = Array.isArray(data) ? data : data.message;

  return rows.reduce((acc: any, row: any) => {
    if (!acc[row.symbol]) {
      acc[row.symbol] = [];
    }
    acc[row.symbol].push(row);
    return acc;
  }, {});
}

const buildBrief = (data: any) => {

    const briefData = { date: null as string | null, stocks: [] as any[] };

    for(const key in data) {
        console.log(key);
        // let rows = data
        let count = 0;
        let newData: any = {};
        let volumeSum = 0;
        for (const row of data[key]) {
           
            if(count === 0) {
                briefData.date = row.date;

                newData = {
                    ...row,
                    dayChangePercent: 0,
                    volumeRatio: 0,
                    high20Day: row.high,
                    low20Day: row.low,
                    flags: []
                };

            } else if(count === 1) {
                let dayChangePercent = (Number(newData.close) - Number(row.close)) / Number(row.close) * 100;
                dayChangePercent = Number(dayChangePercent.toFixed(2));

                newData.dayChangePercent = dayChangePercent;
                volumeSum += Number(row.volume);

                if(newData.high20Day < row.high) newData.high20Day = Number(row.high);
                if(newData.low20Day > row.low) newData.low20Day = Number(row.low);

            } else {
                volumeSum += Number(row.volume);
                if(newData.high20Day < row.high) newData.high20Day = Number(row.high);
                if(newData.low20Day > row.low) newData.low20Day = Number(row.low);
            }
            console.log(volumeSum);
            let volRatio = newData.volume/(volumeSum/20);
            newData.volumeRatio = Number(volRatio.toFixed(2));
            count++;
        }

        // Flags
        if(Math.abs(newData.dayChangePercent) >= 5) {
            newData.flags.push({ name: "Large move", level: "CRITICAL" });
        }

        if(Math.abs(newData.dayChangePercent) >= 2 && Math.abs(newData.dayChangePercent) < 5) {
            newData.flags.push({ name: "Notable move", level: "CAUTION" });
        }

        if(Math.abs(newData.volumeRatio) >= 2) {
            newData.flags.push({ name: "Volume spike", level: "CAUTION" });
        }

        if(Number(newData.close) > newData.high20Day) {
            newData.flags.push({ name: "New 20-day high", level: "INFO" });
        }

        if(Number(newData.close) < newData.low20Day) {
            newData.flags.push({ name: "New 20-day low", level: "INFO" });
        }

        console.log(newData);
        briefData.stocks.push(newData);
        // process.exit(1);
    }
    return briefData;
};


export {details};