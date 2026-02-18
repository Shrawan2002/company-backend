const excelToJson = require("convert-excel-to-json");

// Parse the Excel file for OPD Billing data
exports.parseOpdBillingExcelData = (file) => {
  return new Promise((resolve, reject) => {
    const result = excelToJson({
      source: file.buffer,
      header: { rows: 1 },
      columnToKey: {
        A: "uhid",
        B: "date",
        C: "time",
        D: "aca_jr_id",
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
        W: "status",
        X: "service", // Assuming you have multiple services in additional rows
        Y: "doctor",
        Z: "quantity",
        AA: "rate",
        AB: "amount",
        AC: "disc_amt",
        AD: "gst_amt",
        AE: "net_amt",
      },
    });

    if (result.Sheet1) {
      const parsedData = result.Sheet1.reduce((acc, record) => {
        const uhid = record.uhid;

        // Create a new entry if it doesn't exist
        if (!acc[uhid]) {
          acc[uhid] = {
            uhid,
            date: new Date(record.date),
            time: record.time,
            aca_jr_id: record.aca_jr_id,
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
            status: record.status || "active",
            createdAt: new Date(),
            service_items: [], // Initialize service items
          };
        }

        // Add the service item to the array if available
        if (record.service) {
          acc[uhid].service_items.push({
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
