const excelToJson = require("convert-excel-to-json");

exports.parseSponsorExcelData = (file) => {
  return new Promise((resolve, reject) => {
    const result = excelToJson({
      source: file.buffer,
      header: { rows: 1 },
      columnToKey: {
        A: "apply_nabh_price",
        B: "authority",
        C: "boarding_dis",
        D: "status",
        E: "discount",
        F: "indent_company",
        G: "ipd_bill_report",
        H: "ipd_cover_note",
        I: "ipd_disc",
        J: "ipd_lab_dis",
        K: "ipd_series",
        L: "opd_rad_disc",
        M: "ipd_rad_disc",
        N: "medical_report",
        O: "medicine_sale_on",
        P: "name",
        Q: "opd_bill_report",
        R: "opd_dis",
        S: "opd_lab_dis",
        T: "opd_note_rep",
        U: "opd_proc",
        V: "opd_series",
        W: "payee",
        X: "payment_mode",
        Y: "price_list",
        Z: "ref_form_req",
        AA: "reg_charge",
        AB: "require_card_category_reg",
        AC: "require_claim_id",
        AD: "show_advance",
        AE: "tag_category",
        AF: "type",
      },
    });

    if (result.Sheet1) {
      resolve(result.Sheet1); // Assuming sheet name is 'Sheet1'
    } else {
      reject("No data found in the Excel file");
    }
  });
};
