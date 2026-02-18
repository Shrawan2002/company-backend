const excelToJson = require('convert-excel-to-json');

exports.parseExcelData = (file) => {
  return new Promise((resolve, reject) => {
    try {
      const result = excelToJson({
        source: file.buffer, // Reading the file buffer
        header: { rows: 1 },  // First row is treated as the header
        columnToKey: {
          A: 'product',           // Product name
          B: 'hsn_code',          // HSN code
          C: 'mrp',               // MRP
          D: 'supplier',          // Supplier
          E: 'unit',              // Unit
          F: 'bill_qty',          // Bill quantity
          G: 'packing',           // Packing
          H: 'free_qty',          // Free quantity
          I: 'rate',              // Rate
          J: 'gst',               // GST
          K: 'dis_amt',           // Discount amount
          L: 'dis_percent',       // Discount percentage
          M: 'batch_no',          // Batch number
          N: 'total_qty',         // Total quantity
          O: 'mfg_date',          // Manufacturing date
          P: 'exp_date', 
          Q:  'cnt' ,       // Expiry date
          R: 'location',
        },
      });

      if (result.Sheet1 && result.Sheet1.length > 0) {
        resolve(result.Sheet1);  // Return the parsed data
      } else {
        reject('No data found in the Excel file');
      }
    } catch (error) {
      reject(`Error parsing Excel file: ${error.message}`);
    }
  });
};
