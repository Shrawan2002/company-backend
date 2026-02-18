const mongoose = require("mongoose"); 
const PatientWiseConsumption = require("../models/PatientWiseConsumptionModel");
const StockMaster = require("../models/StockMasterModel");
const os = require("os");


exports.createPatientWiseConsumption = async (req, res) => {
  try {
    const { add_details = [] } = req.body;
    const deviceName = os.hostname();
    if (!Array.isArray(add_details)) {
      return res.status(400).json({ success: false, message: "add_details must be an array" });
    }
    const latestRecord = await PatientWiseConsumption.findOne({})
      .sort({ createdAt: -1 }) 
      .select('consumption_no') 
      .lean();
    let nextNumber = 1;
    if (latestRecord && latestRecord.consumption_no) {
      const lastNo = parseInt(latestRecord.consumption_no.replace('CN-', '')) || 0;
      nextNumber = lastNo + 1;
    }
    const newConsumptionNo = `CN-${nextNumber}`;
    const patientWiseConsumption = await PatientWiseConsumption.create({
      ...req.body,
      status: "active",
      consumption_no: newConsumptionNo,
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });

    const stockMasterData = {
          doc_no:patientWiseConsumption.consumption_no,
          productDetails: add_details.map((item) => ({
            product: item.product,
            inQty:0,
            outQty: item.bill_qty,
            purRate: 0,
            saleRate: item.rate,
            purAmount: 0,
            saleAmount: item.amount,
            type: "Patient Wise Consumption",
            challan_no: patientWiseConsumption.consumption_no,
            batch_no: item.batch_no,
            unit: item.unit,
            packing: item.packing,
            conversion: item.conversion,
            exp_date:item.exp_date,
            supplier:patientWiseConsumption.supplier,
            location:patientWiseConsumption.location,
            mrp: item.mrp,
            gst: item.gst,
            sgst: item.sgst,
            cgst: item.cgst,
            igst: item.igst,
            taxable: item.taxable,
            net_amt: item.net_amt,
            CreatedByDevice: deviceName,
            status: "active",
            createdAt: new Date(),
            organisation: item.organisation
          })),
          createdAt: new Date(),
          CreatedByDevice: deviceName,
          status: "active",
        };
    await StockMaster.create(stockMasterData);
    res.status(200).json({
      success: true,
      data: patientWiseConsumption,
      message: "Patient Wise Consumption created successfully",
    });

  } catch (err) {
    console.error("Error creating Patient Wise Consumption:", err);
    res.status(400).send("Failed to create Patient Wise Consumption");
  }
};

exports.getAllPatientWiseConsumption = async (req, res) => {
  const { name } = req.query;
  try {
    const filter = {};
    if (name) {
      filter.consumption_no = { $regex: name, $options: 'i' };
    }

    const data = await PatientWiseConsumption.aggregate([
      { $match: filter },

      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: 'location',
          foreignField: '_id',
          as: 'location'
        }
      },
      { $unwind: "$location" },

      {
        $lookup: {
          from: "patientregisterations",
          localField: 'uhid',
          foreignField: 'uhid',
          as: 'patient'
        }
      },
      { $unwind: "$patient" },

      {
        $lookup: {
          from: 'indoorregisterations',
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "ipdpatient"
        }
      },
      { $unwind: "$ipdpatient" },

      {
        $lookup: {
          from: 'doctors',
          localField: "ipdpatient.consultant_detail.doctor",
          foreignField: "_id",
          as: "ipdpatient.doctor"
        }
      },
      { $unwind: "$ipdpatient.doctor" },

      // Flatten and look up each product in add_details
      { $unwind: "$add_details" },

      {
        $lookup: {
          from: 'pharmacyproductmasters',
          localField: "add_details.product",
          foreignField: "_id",
          as: "productDetails"
        }
      },
      { $unwind: "$productDetails" },

      // Reconstruct add_details with product_name
      {
        $addFields: {
          "add_details.product_name": "$productDetails.main.name"
        }
      },

      // Re-group if you need to re-accumulate add_details (optional)
      {
        $group: {
          _id: "$_id",
          consumption_no: { $first: "$consumption_no" },
          remarks: { $first: "$remarks" },
          location: { $first: "$location" },
          uhid: { $first: "$uhid" },
          ipd_no: { $first: "$ipd_no" },
          patient: { $first: "$patient" },
          ipdpatient: { $first: "$ipdpatient" },
          add_details: { $push: "$add_details" },
          createdAt: { $first: "$createdAt" }
        }
      },

      {
        $project: {
          _id: 1,
          consumption_no: 1,
          remarks: 1,
          location: {
            _id: 1,
            warehouse_name: 1
          },
          uhid: 1,
          ipd_no: 1,
          patient: {
            _id: 1,
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            age: 1,
            gender: 1,
            sponsor: 1
          },
          ipdpatient: {
            _id: 1,
            doctor: {
              name: 1
            }
          },
          add_details: 1,
          createdAt: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};




exports.updatePatientWiseConsumption = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      updateData,
      supplier,
      location,
      add_details,
      organisation
    } = req.body;

    const updatedByDevice = os.hostname();

    const consumption = await PatientWiseConsumption.findByIdAndUpdate(
      id,
      {
        ...updateData,
        supplier,
        location,
        add_details,
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true }
    );

    if (!consumption) {
      return res.status(404).json({
        success: false,
        message: "Failed to update Patient Wise Consumption",
      });
    }

    const Consumption = await PatientWiseConsumption.findById(id);
    if (!Consumption) {
      return res.status(404).json({
        success: false,
        message: "Patient Wise Consumption not found",
      });
    }

    const stock = await StockMaster.findOne({ doc_no: Consumption.consumption_no });
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: "StockMaster not found",
      });
    }

    const newProductDetails = add_details.map(detail => ({
      product: detail.product,
      inQty: 0,
      outQty: detail.bill_qty,
      purRate: 0,
      saleRate: detail.rate,
      purAmount: 0,
      saleAmount: detail.amount,
      type: "Patient Wise Consumption",
      batch_no: detail.batch_no,
      mfg_date: detail.mfg_date || null,
      exp_date: detail.exp_date,
      mrp: detail.mrp,
      conversion: detail.conversion || 1,
      location: Consumption.location,
      supplier: Consumption.supplier,
      unit: detail.unit,
      gst: detail.gst,
      hsn_code: detail.hsn_code,
      bill_qty: detail.bill_qty,
      packing: detail.packing,
      challan_no: Consumption.consumption_no,
      net_amt: detail.net_amt,
      taxable: detail.taxable,
      cgst: detail.cgst,
      sgst: detail.sgst,
      igst: detail.igst,
      organisation,
      CreatedByDevice: updatedByDevice,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: "active"
    }));

    const updatedStock = await StockMaster.findByIdAndUpdate(
      stock._id,
      {
        $set: {
          productDetails: newProductDetails,
          updatedAt: new Date(),
          updatedByDevice,
        }
      },
      { new: true }
    );

    if (!updatedStock) {
      return res.status(404).json({
        success: false,
        message: "Failed to update StockMaster",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        consumption,
        stock: updatedStock
      },
      message: "Patient Wise Consumption and StockMaster updated successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Server Error: Failed to update Patient Wise Consumption",
      error: err.message
    });
  }
};