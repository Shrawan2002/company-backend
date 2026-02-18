const GoodReceiptNote = require("../models/GoodReceiptNoteModel");
const mongoose = require("mongoose");


exports.getAllGRNs = async (req, res) => {
  try {
    const refId = JSON.parse(req.query.refId);
    const fromDate = new Date(refId.from_date);
    const toDate = new Date(refId.to_date);
    toDate.setHours(23, 59, 59, 999);


    const toObjectIdArray = (input) => {
      if (!input) return [];
      const parts = typeof input === "string" ? input.split(",") : input;
      return Array.isArray(parts)
        ? parts
            .map((id) => id.trim())
            .filter((id) => mongoose.Types.ObjectId.isValid(id))
            .map((id) => new mongoose.Types.ObjectId(id))
        : [];
    };

    const productIds = toObjectIdArray(refId.name);
    const groupIds = toObjectIdArray(refId.group);
    const subgroupIds = toObjectIdArray(refId.subgroup);
    const categoryIds = toObjectIdArray(refId.category);
    const saltIds = toObjectIdArray(refId.salt);
    const supplierId = refId.supplier;
    const locationId = refId.location;
    const reportType = refId.report_type;

    const matchStage = {
      grn_date: { $gte: fromDate, $lte: toDate },
    };

    if (mongoose.Types.ObjectId.isValid(supplierId)) {
      matchStage.supplier = new mongoose.Types.ObjectId(supplierId);
    }

    if (mongoose.Types.ObjectId.isValid(locationId)) {
      matchStage.location = new mongoose.Types.ObjectId(locationId);
    }

    if (reportType === "DIRECT") {
      matchStage.type = "Direct";
    } else if (reportType === "AGAINST") {
      matchStage.type = { $in: ["Against PO", "Against Consignment"] };
    }

    const pipeline = [
      { $match: matchStage },

      {
        $lookup: {
          from: "accountledgers",
          localField: "supplier",
          foreignField: "_id",
          as: "supplier",
        },
      },
      { $unwind: { path: "$supplier", preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "location",
          foreignField: "_id",
          as: "location",
        },
      },
      { $unwind: { path: "$location", preserveNullAndEmptyArrays: true } },

      { $unwind: { path: "$add_details", preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "add_details.product",
          foreignField: "_id",
          as: "add_details.product",
        },
      },
      {
        $unwind: {
          path: "$add_details.product",
          preserveNullAndEmptyArrays: true,
        },
      },

      ...(productIds.length > 0
        ? [
            {
              $match: {
                "add_details.product._id": { $in: productIds },
              },
            },
          ]
        : []),

      ...(groupIds.length > 0
        ? [
            {
              $match: {
                "add_details.product.main.group": { $in: groupIds },
              },
            },
          ]
        : []),

      ...(subgroupIds.length > 0
        ? [
            {
              $match: {
                "add_details.product.main.sub_group": { $in: subgroupIds },
              },
            },
          ]
        : []),

      ...(categoryIds.length > 0
        ? [
            {
              $match: {
                "add_details.product.main.category": { $in: categoryIds },
              },
            },
          ]
        : []),

            ...(saltIds.length > 0
        ? [
            {
              $match: {
                "add_details.product.product_config.generic_1": { $in: saltIds },
              },
            },
          ]
        : []),

      {
        $project: {
          _id: 0,
          product: "$add_details.product",
          bill_qty: "$add_details.bill_qty",
          po_qty: "$add_details.po_qty",
          free_qty: "$add_details.free_qty",
          loose_qty: "$add_details.loose_qty",
          total_qty: "$add_details.total_qty",
          packing: "$add_details.packing",
          conversion: "$add_details.conversion",
          rate: "$add_details.rate",
          amount: "$add_details.amount",
          net_amt: "$add_details.net_amt",
          taxable: "$add_details.taxable",
          cgst: "$add_details.cgst",
          sgst: "$add_details.sgst",
          igst: "$add_details.igst",
          gst: "$add_details.gst",
          hsn_code: "$add_details.hsn_code",
          batch_no: "$add_details.batch_no",
          exp_date: "$add_details.exp_date",
          mfg_date: "$add_details.mfg_date",
          mrp: "$add_details.mrp",
          per_piece_rate: "$add_details.per_piece_rate",
          dis_amt: "$add_details.dis_amt",
          dis_percent: "$add_details.dis_percent",
          type: "$type",
          sal_dis: "$add_details.sal_dis",
          sal_rate: "$add_details.sal_rate",
          cnt: "$cnt",
          invoice_no: "$invoice_no",
          supplier_name: "$supplier.ledger_name",
          location_name: "$location.warehouse_name",
        },
      },

      {
        $group: {
          _id: "$cnt",
          items: { $push: "$$ROOT" },
          supplier_name: { $first: "$supplier_name" },
          location_name: { $first: "$location_name" },
          invoice_no: { $first: "$invoice_no" },
        },
      },
      {
        $project: {
          _id: 0,
          cnt: "$_id",
          supplier_name: 1,
          location_name: 1,
          invoice_no: 1,
          items: 1,
        },
      },
    ];
    const groupedResults = await GoodReceiptNote.aggregate(pipeline);
    res.status(200).json({
      success: true,
      data: groupedResults,
    });
  } catch (err) {
    console.error("Error in getAllGRNs:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching GRN records",
    });
  }
};

