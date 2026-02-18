const  StockTransferVoucherAccept = require("../models/StockTransferVoucherAcceptModel");
const StockMaster = require("../models/StockMasterModel")
const os = require("os");

exports.createStockTransferVoucherAccept = async (req, res) => {
  try {
    let doc_no 
    const { invoice_date,to_location_id, productDetails = [], ...billDetails } = req.body;
        const latestStockTransferAcceptNo = await StockTransferVoucherAccept.findOne(
          {},
          "doc_no"
        ).sort({
          createdAt: -1,
        });
        if (latestStockTransferAcceptNo && latestStockTransferAcceptNo.doc_no) {
          const latestStockTransferAcceptNumber =
            parseInt(latestStockTransferAcceptNo.doc_no.split("-")[1], 10) || 0;
            doc_no = `AN-${latestStockTransferAcceptNumber + 1}`;
        } else {
          doc_no = `AN-1`; 
        }
    const deviceName = os.hostname();
    const data = await StockTransferVoucherAccept.create({
      ...billDetails,
      doc_no,
      productDetails,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    const stockMasterData = {
      doc_no: doc_no,
      productDetails: productDetails.map((item) => ({
        product:item.product,
        inQty: item.quantity,
        outQty:0,
        purRate: 0,
        saleRate: item.rate,
        purAmount: 0,
        saleAmount: item.amount,
        type:item.type,
        challan_no: doc_no,
        batch_no:item.batch_no,
        unit: item.unit,
        packing: item.packing,
        conversion: item.conversion,
        exp_date: item.exp_date,
        mrp: item.mrp,
        gst: item.gst,
        sgst: item.sgst,
        cgst: item.cgst,
        igst: item.igst,
        taxable: item.taxable,
        net_amt: item.net_amt,
        location : to_location_id,
        CreatedByDevice: deviceName,
        status: "active",
        createdAt: new Date(),
        organisation: item.organisation,
      })),
      createdAt: new Date(),
      CreatedByDevice: deviceName,
      status: "active",
    };
    await StockMaster.create(stockMasterData);
    res.status(200).json({
      success: true,
      data: data,
      message: "Stock Transfer Voucher Accepted Successfully",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Accept Stock Transfer Voucher");
  }
};

exports.getAllStockTransferVoucherAccept = async (req, res) => {
  const { name } = req.query;
  const condition = {};
console.log(name,"NAME IS HERE !!")
  if (name) {
    const regex = { $regex: name, $options: "i" };
    condition["$or"] = [{ 
      stock_transfer_no : regex }];
  }
  try {
    const stockTransferVoucher = await StockTransferVoucherAccept.aggregate([
      {
        $lookup: {
          from: "warestocktransferrequests",
          localField: "indent_no",
          foreignField: "indent_no",
          as: "warehousestocktransferinfo",
        },
      },
      { $unwind: "$warehousestocktransferinfo" },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "warehousestocktransferinfo.from_location",
          foreignField: "_id",
          as: "from_location",
        },
      },
      { $unwind: "$from_location" },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "warehousestocktransferinfo.to_location",
          foreignField: "_id",
          as: "to_location",
        },
      },
      { $unwind: "$to_location" },

      // Unwind productDetails to enrich each item
      { $unwind: "$productDetails" },

      // Lookup product from pharmacyproductmasters using productDetails.product
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      {
        $addFields: {
          "productDetails.product_name": {
            $arrayElemAt: ["$productInfo.main.name", 0],
          },
        },
      },
      {
        $unset: "productInfo", // Remove the temporary productInfo field
      },

      // Group productDetails back into array
      {
        $group: {
          _id: "$_id",
          doc: { $first: "$$ROOT" },
          productDetails: { $push: "$productDetails" },
        },
      },
      {
        $addFields: {
          "doc.productDetails": "$productDetails",
        },
      },
      {
        $replaceRoot: {
          newRoot: "$doc",
        },
      },

      // Final filter
      { $match: condition },
    ]);

    const result = stockTransferVoucher.map((item) => ({
      ...item,
      from_location_name: item.from_location?.warehouse_name,
      to_location_name: item.to_location?.warehouse_name,
      date: item.date,
    }));

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch Stock Transfer Voucher");
  }
};

