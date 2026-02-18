const excelToJson = require("convert-excel-to-json");

exports.parseIndoorServiceExcelData = (file) => {
    return new Promise((resolve, reject) => {
        const result = excelToJson({
            source: file.buffer,
            header: { rows: 1 },
            columnToKey: {
                A: "ipd_no",
                B: "aca_jr_id",
                C: "date",
                D: "time",
                E: "auth_code",
                F: "balance_amt",
                G: "bank_cash",
                H: "bill_no",
                I: "bill_type",
                J: "cheque_no",
                K: "disc_amt",
                L: "gst_amt",
                M: "net_amt",
                N: "out_sourced",
                O: "pay_mode",
                P: "rec_amt_1",
                Q: "rec_amt_2",
                R: "service_disc",
                S: "tds_amt",
                T: "total_amt",
                U: "total_qty",
                V: "total_recpt",
                W: "add_discount",
                X: "status",
                Y: "service", // Assuming you have multiple services in additional rows
                Z: "doctor",
                AA: "quantity",
                AB: "rate",
                AC: "amount",
                AD: "disc_amt",
                AE: "gst_amt",
                AF: "net_amt",
            },
        });

        if (result.Sheet1) {
            const parsedData = result.Sheet1.reduce((acc, record) => {
                const ipd_no = record.ipd_no;

                // Create a new entry if it doesn't exist
                if (!acc[ipd_no]) {
                    acc[ipd_no] = {
                        ipd_no,
                        aca_jr_id: record.aca_jr_id,
                        date: new Date(record.date),
                        time: record.time,
                        auth_code: record.auth_code,
                        balance_amt: record.balance_amt,
                        bank_cash: record.bank_cash,
                        bill_no: record.bill_no,
                        bill_type: record.bill_type,
                        cheque_no: record.cheque_no,
                        disc_amt: record.disc_amt,
                        gst_amt: record.gst_amt,
                        net_amt: record.net_amt,
                        out_sourced: record.out_sourced,
                        pay_mode: record.pay_mode,
                        rec_amt_1: record.rec_amt_1,
                        rec_amt_2: record.rec_amt_2,
                        service_disc: record.service_disc,
                        tds_amt: record.tds_amt,
                        total_amt: record.total_amt,
                        total_qty: record.total_qty,
                        total_recpt: record.total_recpt,
                        add_discount: record.add_discount,
                        status: record.status || "active",
                        createdAt: new Date(),
                        service_items: [] // Initialize service items
                    };
                }

                // Add the service item to the array if available
                if (record.service) {
                    acc[ipd_no].service_items.push({
                        service: record.service,
                        doctor: record.doctor,
                        quantity: Number(record.quantity),
                        rate: Number(record.rate),
                        amount: Number(record.amount),
                        disc_amt: Number(record.disc_amt),
                        gst_amt: Number(record.gst_amt),
                        net_amt: Number(record.net_amt),
                    });
                }

                return acc;
            }, {});

            // Convert object back to an array for insertion
            resolve(Object.values(parsedData));
        } else {
            reject("No data found in the Excel file");
        }
    });
};
