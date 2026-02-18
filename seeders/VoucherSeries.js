const VoucherModel = require("../models/VoucherSeriesSetupModel");

exports.createOpdBillingVoucher = async () => {
    const voucherModel = await VoucherModel.create({

        "voucher_type": "OPD BILLING",
        "remarks": "Testing !!",
        "type_id": "",
        "add_details": [
            {
                "prefix": "OPDB-",
                "suffix": "",
                "start_transaction_no": "1",
                "next_transaction_no": "1",
            }
        ],
        "status": "active",
        "createdBy": "HealthPlus Clinic",
        "updatedBy": "",
        "organisation": "hospital",
        "CreatedByDevice": "erpserver",

    });
    console.log({ voucherModel: voucherModel.toJSON() });
};

exports.createIpdBillingVoucher = async () => {
    const voucherModel = await VoucherModel.create({

        "voucher_type": "IPD SERVICE",
        "remarks": "Testing !!",
        "type_id": "",
        "add_details": [
            {
                "prefix": "IPDB-",
                "suffix": "",
                "start_transaction_no": "1",
                "next_transaction_no": "1",
            }
        ],
        "status": "active",
        "createdBy": "HealthPlus Clinic",
        "updatedBy": "",
        "organisation": "hospital",
        "CreatedByDevice": "erpserver",

    });
    console.log({ voucherModel: voucherModel.toJSON() });
};

exports.createInvestingationVoucher = async () => {
    const voucherModel = await VoucherModel.create({

        "voucher_type": "INVESTIGATION BOOKING",
        "remarks": "Testing !!",
        "type_id": "",
        "add_details": [
            {
                "prefix": "INVB-",
                "suffix": "",
                "start_transaction_no": "1",
                "next_transaction_no": "1",
            }
        ],
        "status": "active",
        "createdBy": "HealthPlus Clinic",
        "updatedBy": "",
        "organisation": "hospital",
        "CreatedByDevice": "erpserver",

    });
    console.log({ voucherModel: voucherModel.toJSON() });
};

exports.createRetailSalePosVoucher = async () => {
    const voucherModel = await VoucherModel.create({

        "voucher_type": "RETAIL SALE POS",
        "remarks": "Testing !!",
        "type_id": "",
        "add_details": [
            {
                "prefix": "POS-",
                "suffix": "",
                "start_transaction_no": "1",
                "next_transaction_no": "1",
            }
        ],
        "status": "active",
        "createdBy": "HealthPlus Clinic",
        "updatedBy": "",
        "organisation": "hospital",
        "CreatedByDevice": "erpserver",

    });
    console.log({ voucherModel: voucherModel.toJSON() });
};

exports.createPatientReceiptVoucher = async () => {
    const voucherModel = await VoucherModel.create({

        "voucher_type": "PATIENT RECEIPT VOUCHER",
        "remarks": "Testing !!",
        "type_id": "",
        "add_details": [
            {
                "prefix": "PRV-",
                "suffix": "",
                "start_transaction_no": "1",
                "next_transaction_no": "1",
            }
        ],
        "status": "active",
        "createdBy": "HealthPlus Clinic",
        "updatedBy": "",
        "organisation": "hospital",
        "CreatedByDevice": "erpserver",

    });
    console.log({ voucherModel: voucherModel.toJSON() });
};

exports.createReceiptVoucher = async () => {
    const voucherModel = await VoucherModel.create({

        "voucher_type": "RECEIPT VOUCHER",
        "remarks": "Testing !!",
        "type_id": "",
        "add_details": [
            {
                "prefix": "REC-",
                "suffix": "",
                "start_transaction_no": "1",
                "next_transaction_no": "1",
            }
        ],
        "status": "active",
        "createdBy": "HealthPlus Clinic",
        "updatedBy": "",
        "organisation": "hospital",
        "CreatedByDevice": "erpserver",

    });
    console.log({ voucherModel: voucherModel.toJSON() });
};

exports.createRefundVoucher = async () => {
    const voucherModel = await VoucherModel.create({

        "voucher_type": "REFUND VOUCHER",
        "remarks": "Testing !!",
        "type_id": "",
        "add_details": [
            {
                "prefix": "REF-",
                "suffix": "",
                "start_transaction_no": "1",
                "next_transaction_no": "1",
            }
        ],
        "status": "active",
        "createdBy": "HealthPlus Clinic",
        "updatedBy": "",
        "organisation": "hospital",
        "CreatedByDevice": "erpserver",

    });
    console.log({ voucherModel: voucherModel.toJSON() });
};

exports.createConsignmentReceiptVoucher = async () => {
    const voucherModel = await VoucherModel.create({

        "voucher_type": "CONSIGNMENT RECEIPT",
        "remarks": "Testing !!",
        "type_id": "",
        "add_details": [
            {
                "prefix": "CONREC-",
                "suffix": "",
                "start_transaction_no": "1",
                "next_transaction_no": "1",
            }
        ],
        "status": "active",
        "createdBy": "HealthPlus Clinic",
        "updatedBy": "",
        "organisation": "hospital",
        "CreatedByDevice": "erpserver",

    });
    console.log({ voucherModel: voucherModel.toJSON() });
};

exports.createGoodReceiptNoteVoucher = async () => {
    const voucherModel = await VoucherModel.create({

        "voucher_type": "GOOD RECEIPT NOTE",
        "remarks": "Testing !!",
        "type_id": "",
        "add_details": [
            {
                "prefix": "GRN-",
                "suffix": "",
                "start_transaction_no": "1",
                "next_transaction_no": "1",
            }
        ],
        "status": "active",
        "createdBy": "HealthPlus Clinic",
        "updatedBy": "",
        "organisation": "hospital",
        "CreatedByDevice": "erpserver",

    });
    console.log({ voucherModel: voucherModel.toJSON() });
};

exports.createIndentRequisitionFormVoucher = async () => {
    const voucherModel = await VoucherModel.create({

        "voucher_type": "INDENT REQUISITION FORM",
        "remarks": "Testing !!",
        "type_id": "",
        "add_details": [
            {
                "prefix": "INDT-",
                "suffix": "",
                "start_transaction_no": "1",
                "next_transaction_no": "1",
            }
        ],
        "status": "active",
        "createdBy": "HealthPlus Clinic",
        "updatedBy": "",
        "organisation": "hospital",
        "CreatedByDevice": "erpserver",

    });
    console.log({ voucherModel: voucherModel.toJSON() });
};

exports.createIndoorBillManagementVoucher = async () => {
    const voucherModel = await VoucherModel.create({

        "voucher_type": "INDOOR BILL MANAGEMENT",
        "remarks": "Testing !!",
        "type_id": "",
        "add_details": [
            {
                "prefix": "FB-",
                "suffix": "",
                "start_transaction_no": "1",
                "next_transaction_no": "1",
            }
        ],
        "status": "active",
        "createdBy": "HealthPlus Clinic",
        "updatedBy": "",
        "organisation": "hospital",
        "CreatedByDevice": "erpserver",

    });
    console.log({ voucherModel: voucherModel.toJSON() });
};

