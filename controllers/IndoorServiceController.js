const IndoorServiceModel = require("../models/IndoorServiceModel");
const ReceiptVoucherModel = require("../models/ReceiptVoucherModel");
const PaymentRefundModel = require("../models/PaymentRefundVoucherModel");
const IndoorRegisterationModel = require("../models/IndoorRegisterationModel");
const PatientRegisterationModel = require("../models/PatientRegisterationModel");
const IndentRequisitionModel = require("../models/IndentRequisitionModel");
const voucherSeries = require("../models/VoucherSeriesSetupModel");

const os = require("os");
const mongoose = require("mongoose");

exports.createIpdBill = async (req, res) => {
  try {
    const { ipd_no, indent_no,service_items,date,...billDetails} = req.body;
    if (!ipd_no) {
      throw new Error("IPD No. Not found");
    }
    let bill_no;
    const deviceName = os.hostname();
    if (indent_no) {
      const indentRequisition = await IndentRequisitionModel.findOne({
        indent_no: indent_no,
      });
      if (!indentRequisition) {
        throw new Error("Indent Requisition not found");
      }
      indentRequisition.indent_done = true;
      await indentRequisition.save();
    }
    const VoucherSeries = await voucherSeries.findOne({
          voucher_type: "IPD SERVICE",
        });
        if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
          const { prefix, next_transaction_no, suffix } =
            VoucherSeries.add_details[0];
          if (
            prefix !== undefined &&
            next_transaction_no !== undefined &&
            suffix !== undefined
          ) {
            bill_no = `${prefix}${next_transaction_no}${suffix}`;
          } else {
            console.log(
              "Required fields (prefix, next_transaction_no, suffix) are missing"
            );
          }
        } else {
          console.log("VoucherSeries.add_details is not properly structured");
        }
    const updatedserviceItems = service_items.map((data)=> ({...data,billingDate:date}))
    const ipdBill = await IndoorServiceModel.create({
      ipd_no,
      indent_no,
      date,
      service_items:updatedserviceItems,
      ...billDetails,
      bill_no,
      status: "active",
      createdAt: new Date(),
      CreatedByDevice: deviceName,
    });
    if(ipdBill){
      if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
        const nextTransactionNo = "next_transaction_no";
        if (VoucherSeries.add_details[0][nextTransactionNo] !== undefined) {
          const nextTransactionNumber = Number(
            VoucherSeries.add_details[0][nextTransactionNo]
          );
          VoucherSeries.add_details[0][nextTransactionNo] =
            nextTransactionNumber + 1;
          await VoucherSeries.save();
          console.log("Voucher series updated successfully");
        } else {
          console.log("next_transaction_no not found in add_details[0]");
        }
      } else {
        console.log("VoucherSeries.add_details is not properly structured");
      }
    }
    res.status(200).json({
      success: true,
      data: ipdBill,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create IPD Bill");
  }
};

exports.getAllIPDBills = async (req, res) => {
  try {
    const { 
      patientName,
      today,
      opNo,
      serviceName,
      sponsorName,
      dobFrom,
      dobTo,
      startDate,
       endDate,
      page = 1, 
      limit = 10
    } = req.query;

    // Build the match object dynamically based on provided filters
    const matchConditions = {};
    if (startDate && endDate){
      const startOfDay = new Date(startDate);
      startOfDay.setHours(0, 0, 0, 0); 
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999); 
      matchConditions.date = { $gte: startOfDay, $lte: endOfDay }; 
    }
    if (today === "1") {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      matchConditions.date = { $gte: startOfDay, $lte: endOfDay };
    }
    if (patientName) {
      const regex = { $regex: patientName, $options: "i" };
      matchConditions["$or"] = [
        { "patient.first_name": regex }, 
        { "patient.uhid": regex }, 
        { ipd_no: regex }
      ];
    }
    if (opNo) {
      matchConditions["patient.op_no"] = { $regex: opNo, $options: "i" }; 
    }
    if (serviceName) {
      matchConditions["service_items.service_name"] = {
        $regex: serviceName,
        $options: "i",
      }; // Case-insensitive search for service name
    }
    if (sponsorName) {
      matchConditions["patient.sponsor.name"] = {
        $regex: sponsorName,
        $options: "i",
      }; // Case-insensitive search for sponsor name
    }
    if (dobFrom || dobTo) {
      matchConditions["patient.dob"] = {};
      if (dobFrom) matchConditions["patient.dob"].$gte = new Date(dobFrom);
      if (dobTo) matchConditions["patient.dob"].$lte = new Date(dobTo);
    }
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skipCount = (pageNum - 1) * limitNum;

    const ipdBills = await IndoorServiceModel.aggregate([
      { $match: matchConditions },
      { $sort: { createdAt: -1 }},
      { $skip: skipCount },
      { $limit: limitNum },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] },
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_servicemasters",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_listestmasters",
        },
      },
      {
        $addFields: {
          service_items: {
            $map: {
              input: "$service_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: {
                        if: {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$service_from_servicemasters",
                                  as: "service",
                                  cond: {
                                    $eq: ["$$service._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        then: {
                          $arrayElemAt: [
                            "$service_from_servicemasters.service_name",
                            {
                              $indexOfArray: [
                                "$service_from_servicemasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                        else: {
                          $arrayElemAt: [
                            "$service_from_listestmasters.test_name",
                            {
                              $indexOfArray: [
                                "$service_from_listestmasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $unset: ["service_from_servicemasters", "service_from_listestmasters"],
      },
    ]);
    const result = ipdBills.map((bill) => ({
      ...bill,
      patient: {
        name: `${bill.patient.name_suffix} ${bill.patient.first_name} ${bill.patient.last_name}`,
        sponsor: bill.patient.sponsor?.name,
        mobile_no: bill.patient.address.mobile,
        uhid: bill.patient.uhid,
        dob: bill.patient?.dob,
        gender: bill?.patient?.gender,
        consultant: bill.patient?.consultant,
        address: bill.patient.address.address,
        sponsor: bill.patient.sponsor._id,
        sponsor_name: bill.patient.sponsor.name,
        guardian_type: bill.patient.guardian_type,
        guardian_name: bill.patient.guardian_name,
      },
    }));
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch IPD Bills");
  }
};


exports.getAllIPDBillsActiveService = async (req, res) => {
  try {
    const { 
      patientName,
      today,
      opNo,
      serviceName,
      sponsorName,
      dobFrom,
      dobTo,
      startDate,
       endDate,
      page = 1, 
      limit = 10
    } = req.query;

    // Build the match object dynamically based on provided filters
    const matchConditions = {};
    if (startDate && endDate){
      const startOfDay = new Date(startDate);
      startOfDay.setHours(0, 0, 0, 0); 
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999); 
      matchConditions.date = { $gte: startOfDay, $lte: endOfDay }; 
    }
    if (today === "1") {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      matchConditions.date = { $gte: startOfDay, $lte: endOfDay };
    }
    if (patientName) {
      const regex = { $regex: patientName, $options: "i" };
      matchConditions["$or"] = [
        { "patient.first_name": regex }, 
        { "patient.uhid": regex }, 
        { ipd_no: regex }
      ];
    }
    if (opNo) {
      matchConditions["patient.op_no"] = { $regex: opNo, $options: "i" }; 
    }
    if (serviceName) {
      matchConditions["service_items.service_name"] = {
        $regex: serviceName,
        $options: "i",
      }; // Case-insensitive search for service name
    }
    if (sponsorName) {
      matchConditions["patient.sponsor.name"] = {
        $regex: sponsorName,
        $options: "i",
      }; // Case-insensitive search for sponsor name
    }
    if (dobFrom || dobTo) {
      matchConditions["patient.dob"] = {};
      if (dobFrom) matchConditions["patient.dob"].$gte = new Date(dobFrom);
      if (dobTo) matchConditions["patient.dob"].$lte = new Date(dobTo);
    }
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skipCount = (pageNum - 1) * limitNum;

    const ipdBills = await IndoorServiceModel.aggregate([
      { $match: matchConditions },
      { $sort: { createdAt: -1 }},
      { $skip: skipCount },
      { $limit: limitNum },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] },
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_servicemasters",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_listestmasters",
        },
      },
            {
        $addFields: {
          // FILTER only active service items
          service_items: {
            $filter: {
              input: "$service_items",
              as: "item",
              cond: { $eq: ["$$item.service_status", "active"] },
            },
          },
        },
      },
      {
        $addFields: {
          service_items: {
            $map: {
              input: "$service_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: {
                        if: {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$service_from_servicemasters",
                                  as: "service",
                                  cond: {
                                    $eq: ["$$service._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        then: {
                          $arrayElemAt: [
                            "$service_from_servicemasters.service_name",
                            {
                              $indexOfArray: [
                                "$service_from_servicemasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                        else: {
                          $arrayElemAt: [
                            "$service_from_listestmasters.test_name",
                            {
                              $indexOfArray: [
                                "$service_from_listestmasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $unset: ["service_from_servicemasters", "service_from_listestmasters"],
      },
    ]);
    const result = ipdBills.map((bill) => ({
      ...bill,
      patient: {
        name: `${bill.patient.name_suffix} ${bill.patient.first_name} ${bill.patient.last_name}`,
        sponsor: bill.patient.sponsor?.name,
        mobile_no: bill.patient.address.mobile,
        uhid: bill.patient.uhid,
        dob: bill.patient?.dob,
        gender: bill?.patient?.gender,
        consultant: bill.patient?.consultant,
        address: bill.patient.address.address,
        sponsor: bill.patient.sponsor._id,
        sponsor_name: bill.patient.sponsor.name,
        guardian_type: bill.patient.guardian_type,
        guardian_name: bill.patient.guardian_name,
      },
    }));
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch IPD Bills");
  }
};

exports.cancelIPDBill = async (req, res) => {
  try {
    const { id } = req.params;
    await IndoorServiceModel.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel IPD Bill");
  }
};

exports.deleteIPDBill = async (req, res) => {
  try {
    const { id } = req.params;
    await IndoorServiceModel.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete IPD Bill");
  }
};

exports.updateIPDBill = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, date, service_items, ...updateData } = req.body;
    if (Array.isArray(service_items)) {
      const billingDateFromTop = new Date(date);
      updateData.service_items = service_items.map(item => {
        return {
          ...item,
          billingDate: billingDateFromTop,
        };
      });
    }
    const ipdBill = await IndoorServiceModel.findByIdAndUpdate(
      id,
      {
        ...updateData,
        date: new Date(date), 
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true }
    );
    res.status(200).json({
      success: true,
      data: ipdBill,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to update IPD Bill");
  }
};


exports.updateDiscountBill = async (req, res) => {
  try {
    const { id } = req.params;
    const { add_discount } = req.body;
    if (typeof add_discount !== "number" || isNaN(add_discount)) {
      return res.status(400).json({ message: "Invalid discount amount" });
    }
    const updatedBill = await IndoorServiceModel.findById(id);
    if (!updatedBill) {
      return res.status(404).json({ message: "Billing record not found" });
    }
    updatedBill.add_discount += add_discount;
    await updatedBill.save();
    res.status(200).json({
      success: true,
      message: "Discount updated successfully",
      updatedBill,
    });
  } catch (error) {
    console.error("Error updating billing record:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.bulkImportIndoorService = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: "Please upload a file!" });
    }

    const indoorServiceData = await parseIndoorServiceExcelData(file);

    for (const serviceRecord of indoorServiceData) {
      const newIndoorService = new IndoorServiceModel(serviceRecord);
      await newIndoorService.save();
    }

    res.status(200).json({ message: "Bulk data imported successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to import data", error });
  }
};

exports.IndoorServiceInactive = async (req, res) => {
  try {
    const { rowId, ipdno } = req.body;
    const indoorService = await IndoorServiceModel.findOne({
      ipd_no: ipdno,
      "service_items.service": rowId,
    });
    if (!indoorService) {
      return res
        .status(404)
        .json({ message: "Service with the specified rowId not found" });
    }
    const serviceItem = indoorService.service_items.find(
      (item) => item.service.toString() === rowId
    );
    indoorService.total_amt -= serviceItem.net_amt;
    serviceItem.service_status = "inactive";
    console.log(serviceItem);
    const updatedService = await indoorService.save();
    res.status(200).json({
      success: true,
      message: "Service status updated to inactive successfully",
      updatedBill: updatedService,
    });
  } catch (error) {
    console.error("Error updating service status:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.AddNewIndoorService = async (req, res) => {
  try {
    const { ipdno, data } = req.body;
    console.log(req.body);
    const indoorService = await IndoorServiceModel.findOne({ ipd_no: ipdno });
    if (!indoorService) {
      return res
        .status(404)
        .json({ message: "Indoor service record not found" });
    }
    indoorService.total_amt += data.net_amt;
    indoorService.service_items.push(data);
    const updatedService = await indoorService.save();
    res.status(200).json({
      success: true,
      message: "New service item added successfully",
      updatedService: updatedService,
    });
  } catch (error) {
    console.error("Error adding new service item:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAllIPDBillsInvestigation = async (req, res) => {
  try {
    const { patientName, opNo, serviceName, sponsorName, dobFrom, dobTo } =
      req.query;
    // Build the match object dynamically based on provided filters
    const matchConditions = {};

    if (patientName) {
      matchConditions["patient.first_name"] = {
        $regex: patientName,
        $options: "i",
      }; // Case-insensitive search for patient name
    }
    if (opNo) {
      matchConditions["patient.op_no"] = { $regex: opNo, $options: "i" }; // Case-insensitive search for OP No.
    }
    if (serviceName) {
      matchConditions["service_items.service_name"] = {
        $regex: serviceName,
        $options: "i",
      }; // Case-insensitive search for service name
    }
    if (sponsorName) {
      matchConditions["patient.sponsor.name"] = {
        $regex: sponsorName,
        $options: "i",
      }; // Case-insensitive search for sponsor name
    }
    if (dobFrom || dobTo) {
      matchConditions["patient.dob"] = {};
      if (dobFrom) matchConditions["patient.dob"].$gte = new Date(dobFrom);
      if (dobTo) matchConditions["patient.dob"].$lte = new Date(dobTo);
    }

    const ipdBills = await IndoorServiceModel.aggregate([
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration",
        },
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_servicemasters",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_from_listestmasters",
        },
      },

      {
        $addFields: {
          service_items: {
            $map: {
              input: "$service_items",
              as: "item",
              in: {
                $mergeObjects: [
                  "$$item",
                  {
                    service_name: {
                      $cond: {
                        if: {
                          $gt: [
                            {
                              $size: {
                                $filter: {
                                  input: "$service_from_servicemasters",
                                  as: "service",
                                  cond: {
                                    $eq: ["$$service._id", "$$item.service"],
                                  },
                                },
                              },
                            },
                            0,
                          ],
                        },
                        then: {
                          $arrayElemAt: [
                            "$service_from_servicemasters.service_name",
                            {
                              $indexOfArray: [
                                "$service_from_servicemasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                        else: {
                          $arrayElemAt: [
                            "$service_from_listestmasters.test_name",
                            {
                              $indexOfArray: [
                                "$service_from_listestmasters._id",
                                "$$item.service",
                              ],
                            },
                          ],
                        },
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },
      {
        $unset: ["service_from_servicemasters", "service_from_listestmasters"],
      },
      // Add a $match stage to filter based on the constructed matchConditions
      {
        $match: matchConditions,
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $limit: 10,
      },
    ]);
    const result = ipdBills
      .map((bill) => ({
        ...bill,
        patient: {
          name: `${bill.patient.name_suffix} ${bill.patient.first_name} ${bill.patient.last_name}`,
          sponsor: bill.patient.sponsor?.name,
          mobile_no: bill.patient.address.mobile,
          uhid: bill.patient.uhid,
          dob: bill.patient?.dob,
          gender: bill?.patient?.gender,
          consultant: bill.patient?.consultant,
          address: bill.patient.address.address,
          sponsor: bill.patient.sponsor._id,
          sponsor_name: bill.patient.sponsor.name,
          guardian_type: bill.patient.guardian_type,
          guardian_name: bill.patient.guardian_name,
          investigation: bill.patient.investigation,
        },
      }))
      .filter((bill) => bill.investigation === false);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch IPD Bills");
  }
};

exports.getTotalIpdBillingBalance = async (req, res) => {
  try {
    const { ipd_no } = req.params;
    const data = await IndoorRegisterationModel.aggregate([
      {
        $match: {
          ipd_no: ipd_no,
        },
      },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] },
        },
      },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant_detail.doctor",
          foreignField: "_id",
          as: "consultant_detail.doctor",
        },
      },
      { $unwind: "$consultant_detail.doctor" },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "roommasters",
          localField: "consultant_detail.room",
          foreignField: "_id",
          as: "consultant_detail.room",
        },
      },
      { $unwind: "$consultant_detail.room" },
      {
        $lookup: {
          from: "wardmasters",
          localField: "consultant_detail.room.ward",
          foreignField: "_id",
          as: "consultant_detail.room.ward",
        },
      },
      { $unwind: "$consultant_detail.room.ward" },
      {
        $lookup: {
          from: "nursingstationmasters",
          localField: "consultant_detail.room.nurse_station",
          foreignField: "_id",
          as: "consultant_detail.room.nurse_station",
        },
      },
      { $unwind: "$consultant_detail.room.nurse_station" },
      {
        $lookup: {
          from: "doctors",
          localField: "consultant_detail.jr_res_doc",
          foreignField: "_id",
          as: "consultant_detail.jr_res_doc",
        },
      },
      {
        $lookup: {
          from: "receiptvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "receipt_voucher",
        },
      },
      {
        $lookup: {
          from: "paymentrefundvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "refund_voucher",
        },
      },
      {
        $lookup: {
          from: "indoorservices",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoor_services",
        },
      },
     {
        $lookup: {
          from: "consultantvisitings",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "consultantvisiting",
        },
      },
      {
        $project: {
          patient: {
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            adm_no_date: 1,
            mobile: 1,
            sponsor: { name: 1 },
          },
          ipd_no: 1,
          uhid: 1,
          date: 1,
          time: 1,
          adm_type: 1,
          createdAt: 1,
          status: 1,
          admission_status: 1,
          discharge_date: 1,
          roomChargeTracker: 1,
          consultantvisiting:1,
          consultant_detail: {
            jr_res_doc: { name: 1 },
            doctor: { name: 1 },
            bed_no: 1,
            room: 1,
          },
          receipt_voucher: 1,
          refund_voucher: 1,
          indoor_services: 1,
          total_days: {
            $ceil: {
              $divide: [
                {
                  $subtract: [
                    { $ifNull: ["$discharge_date", new Date()] },
                    "$date",
                  ],
                },
                1000 * 60 * 60 * 24,
              ],
            },
          },
          totalroomcharge: {
            $multiply: [
              {
                $ceil: {
                  $divide: [
                    {
                      $subtract: [
                        { $ifNull: ["$discharge_date", new Date()] },
                        "$date",
                      ],
                    },
                    1000 * 60 * 60 * 24,
                  ],
                },
              },
              "$consultant_detail.room.charge",
            ],
          },
          balance_amt: {
            $sum: "$indoor_services.balance_amt", // Sum balance_amt from indoor_services
          },
          refund_amt: {
            $sum: "$refund_voucher.amount", // Sum amount from refund_voucher
          },
          received_amt: {
            $sum: "$receipt_voucher.received_amount", // Sum received_amount from receipt_voucher
          },
        },
      },
      {
        $addFields: {
          total_balance: {
            $add: [
              "$totalroomcharge", // Add total room charge
              "$balance_amt", // Add balance from indoor_services
              "$refund_amt", // Add refund amount
              { $multiply: [-1, "$received_amt"] }, // Subtract received amount
            ],
          },
        },
      },
    ]);

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Indoor Registeration Status");
  }
};

// exports.updateIPDBillOnSponserChange = async (req, res) => {
//   const { ipd_no } = req.params;
//   const { uhid } = req.params;
//   const { sponsorId } = req.params;
//   const serviceItems = req.body;

//   try {

//     if (!sponsorId) {
//       return res.status(201).json({ message: "Sponsor ID is required" });
//     }

//     const updatedPatient = await PatientRegisterationModel.findOneAndUpdate(
//       { uhid },
//       { $set: { sponsor: new mongoose.Types.ObjectId(sponsorId) } },
//       { new: true }
//     );

//     if (!updatedPatient) {
//       return res.status(201).json({ message: 'Patient not found with the given uhid' });
//     } else {
//       try {

//         for (const item of serviceItems) {
//           const { bill_no, service, rate, amount, disc_amt, gst_amt, net_amt } = item;

//           const indoorService = await IndoorServiceModel.findOneAndUpdate(
//             {
//               ipd_no: ipd_no,
//               bill_no: bill_no,
//               'service_items.service': new mongoose.Types.ObjectId(service),
//             },
//             {
//               $set: {
//                 pay_mode: "Credit",
//                 'service_items.$.rate': rate,
//                 'service_items.$.amount': amount,
//                 'service_items.$.disc_amt': disc_amt,
//                 'service_items.$.gst_amt': gst_amt,
//                 'service_items.$.net_amt': net_amt,
//               }
//             },
//             {
//               new: true,
//             }
//           );

//           if (!indoorService) {
//             return res.status(201).json({ message: 'Service item not found for the provided criteria' });
//           }
//         }
//         return res.status(200).json({ message: 'Service items updated successfully' });
//       } catch (error) {
//         console.error('Error updating service items:', error);
//         return res.status(500).json({ message: 'Error updating service items', error: error.message });
//       }
//     }
//   } catch (error) {
//     console.error('Error updating sponsor:', error);
//     return res.status(500).json({ message: 'Error updating sponsor', error: error.message });
//   }
// };

exports.updateIPDBillOnSponserChange = async (req, res) => {
  const { ipd_no } = req.params;
  const { uhid } = req.params;
  const { sponsorId } = req.params;
  const serviceItems = req.body;
  console.log(serviceItems);

  try {
    if (!sponsorId) {
      return res.status(400).json({ message: "Sponsor ID is required" });
    }

    // Update the patient registration by uhid and sponsorId
    const updatedPatient = await PatientRegisterationModel.findOneAndUpdate(
      { uhid },
      { $set: { sponsor: new mongoose.Types.ObjectId(sponsorId) } },
      { new: true }
    );

    if (!updatedPatient) {
      return res
        .status(404)
        .json({ message: "Patient not found with the given uhid" });
    } else {
      try {
        let currentBillNo = null;
        let totalNetAmt = 0;
        let totalAmount = 0;

        for (let i = 0; i < serviceItems.length; i++) {
          const { bill_no, service, rate, amount, disc_amt, gst_amt, net_amt } =
            serviceItems[i];

          // If the bill_no changes, update the previous bill's totals and reset for the new bill_no
          if (currentBillNo !== bill_no) {
            if (currentBillNo !== null) {
              // Update the parent-level fields for the previous bill_no
              const updatedIndoorService =
                await IndoorServiceModel.findOneAndUpdate(
                  { ipd_no: ipd_no, bill_no: currentBillNo },
                  {
                    $set: {
                      net_amt: totalNetAmt,
                      total_amt: totalAmount,
                    },
                  },
                  { new: true }
                );

              if (!updatedIndoorService) {
                return res.status(404).json({
                  message: "Unable to update the parent indoor service",
                });
              }
            }

            // Reset totals for the new bill_no
            totalNetAmt = net_amt;
            totalAmount = amount;
            currentBillNo = bill_no; // Update currentBillNo to the new one
          } else {
            // If the bill_no is the same, accumulate totals
            totalNetAmt += net_amt;
            totalAmount += amount;
          }

          const indoorService = await IndoorServiceModel.findOneAndUpdate(
            {
              ipd_no: ipd_no,
              bill_no: bill_no,
              "service_items.service": new mongoose.Types.ObjectId(service),
            },
            {
              $set: {
                pay_mode: "Credit",
                "service_items.$.rate": rate,
                "service_items.$.amount": amount,
                "service_items.$.disc_amt": disc_amt,
                "service_items.$.gst_amt": gst_amt,
                "service_items.$.net_amt": net_amt,
              },
            },
            { new: true }
          );

          // If no indoor service is found
          if (!indoorService) {
            return res.status(404).json({
              message: "Service item not found for the provided criteria",
            });
          }
        }

        // After the last iteration, update the last bill_no
        const updatedIndoorService = await IndoorServiceModel.findOneAndUpdate(
          { ipd_no: ipd_no, bill_no: currentBillNo },
          {
            $set: {
              net_amt: totalNetAmt,
              total_amt: totalAmount,
            },
          },
          { new: true }
        );

        if (!updatedIndoorService) {
          return res
            .status(404)
            .json({ message: "Unable to update the parent indoor service" });
        }

        return res
          .status(200)
          .json({ message: "Service items and parent updated successfully" });
      } catch (error) {
        console.error("Error updating service items:", error);
        return res.status(500).json({
          message: "Error updating service items",
          error: error.message,
        });
      }
    }
  } catch (error) {
    console.error("Error updating sponsor:", error);
    return res
      .status(500)
      .json({ message: "Error updating sponsor", error: error.message });
  }
};



exports.getAllIPDBillRadiology = async (req, res) => {
  try {
    const ipdBills = await IndoorServiceModel.aggregate([
      {
        $match: {
        radiology_acknowledge: false,
        },
      },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorRegisteration"
        }
      },
      { $unwind: "$indoorRegisteration" },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "indoorRegisteration.uhid",
          foreignField: "uhid",
          as: "patient"
        }
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] }
        }
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor"
        }
      },
      { $unwind: "$patient.sponsor" },
      {
        $addFields: {
          service_items: {
            $filter: {
              input: "$service_items",
              as: "item",
              cond: { $eq: ["$$item.type", "R"] }
            }
          }
        }
      },
      { $unwind: "$service_items" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "serviceMaster"
        }
      },
      {
        $addFields: {
          serviceMaster: { $arrayElemAt: ["$serviceMaster", 0] }
        }
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "listTestMaster"
        }
      },
      {
        $addFields: {
          listTestMaster: { $arrayElemAt: ["$listTestMaster", 0] }
        }
      },
      {
        $lookup: {
          from: "radiologyroommasters",
          localField: "serviceMaster.sub_group",
          foreignField: "subgroup",
          as: "roomDetail"
        }
      },
      {
        $addFields: {
          roomDetail: { $arrayElemAt: ["$roomDetail", 0] }
        }
      },
      {
        $addFields: {
          "service_items.service_name": {
            $cond: {
              if: { $ifNull: ["$serviceMaster.service_name", false] },
              then: "$serviceMaster.service_name",
              else: "$listTestMaster.test_name"
            }
          },
          "service_items.room_no": {
            $ifNull: [{ $arrayElemAt: ["$roomDetail.rooms.room_no", 0] }, null]
          }
        }
      },
      {
        $group: {
          _id: "$_id",
          ipd_no: { $first: "$ipd_no" },
          date: { $first: "$date" },
          patient: { $first: "$patient" },
          doc_no: { $first: "$doc_no" },
          bill_no: { $first: "$bill_no" },
          admission_status: { $first: "$admission_status" },
          service_items: { $push: "$service_items" }
        }
      }
    ]);
    const result = ipdBills.map((bill) => ({
      ...bill,
      patient: {
        name: `${bill.patient.name_suffix} ${bill.patient.first_name} ${bill.patient.last_name}`,
        sponsor: bill.patient.sponsor?.name,
        mobile_no: bill.patient.address.mobile,
        uhid: bill.patient.uhid,
        dob: bill.patient?.dob,
        gender: bill?.patient?.gender,
        consultant: bill?.patient?.consultant,
        address: bill.patient?.address?.address,
        sponsor: bill.patient.sponsor?._id,
        sponsor_name: bill.patient.sponsor?.name,
        guardian_type: bill.patient?.guardian_type,
        guardian_name: bill.patient?.guardian_name
      }
    }));

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch IPD Bills");
  }
};

