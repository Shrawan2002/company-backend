const IndoorRegisterationModel = require("../models/IndoorRegisterationModel");
const ServiceModel = require("../models/ServiceModel");
const DoctorModel = require("../models/DoctorModel");
const IndoorServiceModel = require("../models/IndoorServiceModel");
const RoomModel = require("../models/RoomMasterModel");
const WardMasterModel = require("../models/WardMasterModel");
const FinalBill = require("../models/FinalBillModel");
const os = require("os");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const moment = require("moment-timezone");
const { log } = require("console");

exports.createIndoorRegisteration = async (req, res) => {
  try {
    const { consultant_detail, ...others } = req.body;

    const {
      jr_res_doc,
      doctor_unit,
      bed_no,
      room: roomId,
      ...otherConsultant_details
    } = consultant_detail;
    let ipd_no;
    let bill_no;
    const existingPatient = await IndoorRegisterationModel.findOne({
      ipd_no,
      admission_status: "admit",
    });
    if (existingPatient) {
      return res.status(400).json({
        success: false,
        message: `Patient with IPD No ${ipd_no} is already admitted`,
      });
    }
    const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "IPD REGISTRATION",
    });
    if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
      // Ensure prefix, next_transaction_no, and suffix exist
      const { prefix, next_transaction_no, suffix } =
        VoucherSeries.add_details[0];

      if (
        prefix !== undefined &&
        next_transaction_no !== undefined &&
        suffix !== undefined
      ) {
        // Increment and create the new Uhid
        ipd_no = `${prefix}${next_transaction_no}${suffix}`;
      } else {
        console.log(
          "Required fields (prefix, next_transaction_no, suffix) are missing"
        );
      }
    } else {
      console.log("VoucherSeries.add_details is not properly structured");
    }
    const deviceName = os.hostname();
    const latestIPDBill = await IndoorServiceModel.findOne({}, "bill_no").sort({
      createdAt: "desc",
    });
    if (latestIPDBill) {
      bill_no = latestIPDBill.bill_no + 1;
    } else {
      bill_no = 1;
    }
    const room = await RoomModel.findById(roomId);
    if (!room) {
      return res
        .status(400)
        .json({ success: false, message: "Room not found" });
    }

    const bedIndex = room.beds.findIndex(
      (bed) => bed.bed_no === bed_no && (bed.occupy_status === "F" || bed.occupy_status === "R")
    );

    if (bedIndex === -1) {
      return res.status(400).json({
        success: false,
        message: "Bed not available or already occupied",
      });
    }
    const roomChargeData = {
      room_id: consultant_detail?.room,
      room_no: room.room_no,
      ward_id: consultant_detail?.ward,
      bed_no: consultant_detail?.bed_no,
      date: req.body?.date,
      charge: consultant_detail?.ward_charges,
    };

    const ward = await WardMasterModel.findById(consultant_detail?.ward);
    if (ward) {
      roomChargeData.ward_name = ward.name;
    }

    const data = await IndoorRegisterationModel.create({
      ...others,
      consultant_detail: {
        ...otherConsultant_details,
        jr_res_doc: jr_res_doc || null,
        doctor_unit: doctor_unit || null,
        bed_no: bed_no,
        room: room._id, // Associate the room ID with the indoor registration
      },
      ipd_no,
      roomChargeTracker: [roomChargeData],
      status: "active",
      createdAt: new Date(),
      CreatedByDevice: deviceName,
    });

    if (data) {
      try {

        room.beds[bedIndex].occupy_status = "B";
        await room.save();
        const serviceModel = await ServiceModel.find({ status: "default" });
        console.log(serviceModel)
        const doctorModel = await DoctorModel.findById(consultant_detail?.doctor)?.name;
        if (serviceModel.length !== 0) {
          const serviceItems = serviceModel.map((service) => {
            const quantity = 2;
            const rate = service.ipd_charges;
            const amount = rate * quantity;
            const disc_amt = 0;
            const gst_amt = 0;
            const net_amt = amount;



            return {
              type: service.type,
              doctor: doctorModel,
              service: service._id,
              quantity: quantity,
              rate: rate,
              amount: amount,
              disc_amt: disc_amt,
              gst_amt: gst_amt,
              net_amt: net_amt,
              service_status: "active",
              billingDate: new Date(),
            };
          });
          const totalAmount = serviceItems.reduce((total, item) => total + item.net_amt, 0);
          const total_qty = serviceItems.reduce((total, item) => total + item.quantity, 0);
    


          const currentDate = new Date();


          const newIndoorService = new IndoorServiceModel({
            ipd_no: ipd_no,
            aca_jr_id: '',
            date: currentDate,
            time: currentDate.toLocaleTimeString(),
            auth_code: "",
            balance_amt: totalAmount,
            bank_cash: "",
            bill_no: bill_no,
            bill_type: "",
            indent_no: null,
            cheque_no: "",
            disc_amt: 0,
            gst_amt: 0,
            net_amt: totalAmount,
            out_sourced: "",
            pay_mode: "Credit",
            rec_amt_1: 0,
            rec_amt_2: 0,
            service_disc: "",
            tds_amt: 0,
            total_amt: totalAmount,
            total_qty: total_qty,
            total_recpt: 0,
            add_discount: 0,
            investigation: false,
            service_items: serviceItems,
            createdBy: req?.body?.createdBy,
            updatedBy: "",
            organisation: req.body.organisation,
            CreatedByDevice: deviceName,
            updatedByDevice: "",
            createdAt: currentDate,
            updatedAt: currentDate,
          });
          const savedIndoorService = await newIndoorService.save();
        }


        if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
          const nextTransactionNo = "next_transaction_no";


          if (VoucherSeries.add_details[0][nextTransactionNo] !== undefined) {
            const nextTransactionNumber = Number(
              VoucherSeries.add_details[0][nextTransactionNo]
            );
            VoucherSeries.add_details[0][nextTransactionNo] =
              nextTransactionNumber + 1;
            await VoucherSeries.save();
          } else {
            console.log("next_transaction_no not found in add_details[0]");
          }
        } else {
          console.log("VoucherSeries.add_details is not properly structured");
        }
      } catch (error) {
        console.log("Error updating VoucherSeries:", error);
      }
    }

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send({ success: false, message: "Something Went Wrong While Creating Indoore Registration" });
  }
};

exports.getAllIndoorRegisteration = async (req, res) => {
  const { name, startDate, endDate, page, limit } = req.query;
  const condition = {};

  if (startDate && endDate) {
    const startOfDay = new Date(startDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(endDate);
    endOfDay.setHours(23, 59, 59, 999);
    condition.date = { $gte: startOfDay, $lte: endOfDay };
  }

  if (name) {
    const regex = { $regex: name, $options: "i" };
    condition["$or"] = [{ uhid: regex }, 
      { ipd_no: regex },
      { 'patient.first_name': regex }
    ];
  }
  const pageNum = page ? parseInt(page, 10) : null;
  const limitNum = limit ? parseInt(limit, 10) : null;
  const skip = pageNum && limitNum ? (pageNum - 1) * limitNum : 0;
  try {
    const aggregationPipeline  = [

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
          from: "patientregisterations",
          localField: "op_no",
          foreignField: "op_no",
          as: "patient",
        },
      },
      {
        $addFields: {
          patient: { $arrayElemAt: ["$patient", 0] },
        },
      },
      {
        $match: condition,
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
          from: "departments",
          localField: "consultant_detail.department",
          foreignField: "_id",
          as: "consultant_detail.department",
        },
      },
      { $unwind: "$consultant_detail.department" },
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
          from: "departmentunitmasters",
          localField: "consultant_detail.room.department_unit",
          foreignField: "_id",
          as: "consultant_detail.room.department_unit",
        },
      },
      { $unwind: "$consultant_detail.room.department_unit" },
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
        $sort: { createdAt: -1 },
      },
    ];
    if (pageNum && limitNum) {
      aggregationPipeline.push({ $skip: skip });
      aggregationPipeline.push({ $limit: limitNum });
    }
    const data = await IndoorRegisterationModel.aggregate(aggregationPipeline);
    const result = data.map((indoorData) => ({
      ...indoorData,
      patient: {
        name: `${indoorData?.patient?.name_suffix} ${indoorData?.patient?.first_name} ${indoorData?.patient?.last_name}`,
        mobile: indoorData?.patient?.address?.mobile,
        address: indoorData?.patient?.address?.address,
        state: indoorData?.patient?.address?.state,
        country: indoorData?.patient?.address?.country,
        city: indoorData?.patient?.address?.city,
        gender: indoorData?.patient?.gender,
        sponsor: indoorData?.patient?.sponsor,
        doctor: indoorData?.consultantDetail?.doctor?.name,
        dob: indoorData?.patient?.dob,
        _id: indoorData?.patient?._id,
      },
    }));
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to list all Indoor Registeration");
  }
};

exports.updateIndoorRegisteration = async (req, res) => {

  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;

    // Fetch the existing Indoor Registration document
    console.log(updateData)
    const indoorRegisteration = await IndoorRegisterationModel.findById(id);

    if (!indoorRegisteration) {
      return res.status(404).json({
        success: false,
        message: "Indoor Registration not found.",
      });
    }

    // Get the previous bed_no and the room_id from the consultant details
    const previousBedNo = indoorRegisteration.consultant_detail?.bed_no;
    const previousRoomId = indoorRegisteration.consultant_detail?.room;

    if (!previousRoomId || !previousBedNo) {
      return res.status(400).json({
        success: false,
        message: "Room ID or Bed No is missing in the indoor registration.",
      });
    }

    // Find the corresponding room in the RoomModel using the roomId
    const room = await RoomModel.findById(previousRoomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found.",
      });
    }

    // Check if the roomId and bed_no in the update request match the previous data
    const newRoomId = updateData.consultant_detail?.room;
    const newBedNo = updateData.consultant_detail?.bed_no;

    if (newRoomId && newBedNo) {
      // Only change the bed if the room or bed number has changed
      if (newRoomId !== previousRoomId || newBedNo !== previousBedNo) {
        // Handle releasing the previous bed
        const previousBed = room.beds.find((b) => b.bed_no === previousBedNo);
        if (previousBed) {
          // Set the previous bed's occupy_status to "F" (Free)
          previousBed.occupy_status = "F";
        }

        // Find the new bed in the RoomModel's beds array
        const newBed = room.beds.find((b) => b.bed_no === newBedNo);

        if (newBed) {
          // Set the new bed's occupy_status to "B" (Occupied)
          newBed.occupy_status = "B";
        } else {
          return res.status(400).json({
            success: false,
            message: "New bed number does not exist in the room.",
          });
        }
      }
    }

    // Save the updated Room document
    await room.save();

    // Proceed with updating the Indoor Registration document
    const updatedIndoorRegisteration =
      await IndoorRegisterationModel.findByIdAndUpdate(
        id,
        {
          ...updateData,
          status: "active",
          updatedAt: new Date(),
          updatedByDevice,
        },
        { new: true }
      );

    // Return a successful response with the updated data
    res.status(200).json({
      success: true,
      data: updatedIndoorRegisteration,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Indoor Registeration");
  }
};

exports.cancelIndoorRegisteration = async (req, res) => {
  try {
    const { id } = req.params;
    await IndoorRegisterationModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Indoor Registeration");
  }
};

exports.deleteIndoorRegisteration = async (req, res) => {
  try {
    const { id } = req.params;
    await IndoorRegisterationModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Indoor Registeration");
  }
};

exports.getIndoorRegisterationDetail = async (req, res) => {
  try {
    const { ipd_no } = req.params;

    const [indoorRegisterationData] = await IndoorRegisterationModel.aggregate([
      {
        $match: {
          ipd_no: ipd_no,
          status: "active",
          // final_bill_generated:{$ne:true}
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
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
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
          from: "verticals",
          localField: "patient.vertical",
          foreignField: "_id",
          as: "patient.vertical",
        },
      },
      { $unwind: "$patient.vertical" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "patient.ref_by",
          foreignField: "_id",
          as: "patient.ref_by",
        },
      },
      { $unwind: "$patient.ref_by" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "indoorservices",
          let: { ipd_no: "$ipd_no" },  // Passing the ipd_no to the lookup
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$ipd_no", "$$ipd_no"] }, // Matching the ipd_no
                status: "active"  // Filter out inactive services
              }
            }
          ],
          as: "indoorService",
        },
      },
      {
        $lookup: {
          from: "receiptvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "receiptvouchers",
        },
      },
      {
        $lookup: {
          from: "paymentrefundvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "refundvoucher",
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
          from: "departments",
          localField: "consultant_detail.department",
          foreignField: "_id",
          as: "consultant_detail.department",
        },
      },
      { $unwind: "$consultant_detail.department" },
      {
        $lookup: {
          from: "patientdischarges",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "patientDischarge",
        },
      },
      {
        $unwind: {
          path: "$patientDischarge",
          preserveNullAndEmptyArrays: true,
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
        $lookup: {
          from: "finalbills",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "finalbill",
        },
      },
      {
        $unwind: {
          path: "$finalbill",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "servicemasters",
          localField: "indoorService.service_items.service",
          foreignField: "_id",
          as: "servicemasters_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "indoorService.service_items.service",
          foreignField: "_id",
          as: "listestmasters_details",
        },
      },
      {
        $addFields: {
          indoorService: {
            $map: {
              input: "$indoorService",
              as: "service",
              in: {
                $mergeObjects: [
                  "$$service",
                  {
                    service_items: {
                      $map: {
                        input: "$$service.service_items",
                        as: "item",
                        in: {
                          $mergeObjects: [
                            "$$item",
                            {
                              service_name: {
                                $cond: [
                                  {
                                    $gt: [
                                      {
                                        $size: {
                                          $filter: {
                                            input: "$servicemasters_details",
                                            as: "detail",
                                            cond: {
                                              $eq: [
                                                "$$detail._id",
                                                "$$item.service",
                                              ],
                                            },
                                          },
                                        },
                                      },
                                      0,
                                    ],
                                  },
                                  {
                                    $arrayElemAt: [
                                      {
                                        $map: {
                                          input: {
                                            $filter: {
                                              input: "$servicemasters_details",
                                              as: "detail",
                                              cond: {
                                                $eq: [
                                                  "$$detail._id",
                                                  "$$item.service",
                                                ],
                                              },
                                            },
                                          },
                                          as: "detail",
                                          in: "$$detail.service_name",
                                        },
                                      },
                                      0,
                                    ],
                                  },
                                  {
                                    $arrayElemAt: [
                                      {
                                        $map: {
                                          input: {
                                            $filter: {
                                              input: "$listestmasters_details",
                                              as: "detail",
                                              cond: {
                                                $eq: [
                                                  "$$detail._id",
                                                  "$$item.service",
                                                ],
                                              },
                                            },
                                          },
                                          as: "detail",
                                          in: "$$detail.test_name",
                                        },
                                      },
                                      0,
                                    ],
                                  },
                                ],
                              },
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
        $project: {
          _id: 1,
          uhid: 1,
          ipd_no: 1,
          finalbill:{
           bill_no:1,
           net_amt:1,
          },
          admission_status: 1,
          consultantvisiting:1,
          admissionDate: "$date",
          admissionTime: "$time",
          discharge_date: 1,
          roomChargeTracker: 1,
          patientDischarge: {
            date: 1,
            time: 1,
            discharge_mode: 1,
          },
          indoorService: 1,
          receiptvouchers: 1,
          refundvoucher: 1,
          patient: {
            first_name: 1,
            last_name: 1,
            name_suffix: 1,
            guardian_name: 1,
            guardian_type: 1,
            dob: 1,
            gender: 1,
            address: {
              address: 1,
              mobile: 1,
              email: 1,
              country: 1,
              state: 1,
              city: 1,
              aadhar: 1,
            },
            consultant: {
              name: 1,
              _id: 1,
            },
            sponsor: 1,
            vertical: {
              verticalname: 1,
            },
            department: { department: 1 },
            ref_by: { refferal_name: "$patient.ref_by" },
          },
          consultant_detail: {
            bed_no: 1,
            room: {
              room_no: 1,
              charge: 1,
              ward: {
                name: 1,
              },
            },
            doctor: {
              name: 1, // Adjust these fields according to what you need from the doctor document
              specialization: 1,
              _id: 1,
            },
            department: 1,
          },
        },
      },
    ]);
    if (indoorRegisterationData) {
      return res.status(200).json({
        success: true,
        data: indoorRegisterationData,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "No data found for this IPD number",
      });
    }
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch Indoor Registration Details");
  }
};

exports.getIndoorRegisterationDetailList = async (req, res) => {
  try {
    const { 
      patientName , 
      page = 1, 
      limit = 10
    } = req.query;
    const matchConditions = {};
    if (patientName) {
      const regex = { $regex: patientName, $options: "i" };
      matchConditions["$or"] = [
        { "patient.first_name": regex }, 
        { uhid: regex },
        { ipd_no: regex } 
      ];
    }
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skipCount = (pageNum - 1) * limitNum;
    const data = await IndoorRegisterationModel.aggregate([
      {
        $match: {
          status: "active",
        },
      },
      { $match: matchConditions },
      { $sort: { createdAt: -1 } },
      { $skip: skipCount },
      { $limit: limitNum },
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
        $match: {
          final_bill_generated: false, 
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
        $project: {
          uhid: 1,
          ipd_no: 1,
          admissionDate: "$date",
          admission_status: 1,
          final_bill_generated: 1,
          patient: {
            address: {
              mobile: 1,
              address: 1,
            },
            first_name: 1,
            last_name: 1,
            reg_date: 1,
            sponsor: {
              name: 1,
            },
          },
        },
      },
    ]);
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch IPD detail list");
  }
};



exports.getIndoorRegisterationDetailListAll = async (req, res) => {
  try {
    const { patientName , 
      page = 1, 
      limit = 10
    } = req.query;
    const matchConditions = {
      final_bill_generated: true,
    };

    if (patientName) {
      const regex = { $regex: patientName, $options: "i" };
      matchConditions["$or"] = [
        { "patient.first_name": regex },
        { uhid: regex }, 
        { ipd_no: regex }
      ];
    }
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skipCount = (pageNum - 1) * limitNum;
    const data = await IndoorRegisterationModel.aggregate([
      {
        $match: {
          status: "active",
        },
      },
      { $match: matchConditions },
      { $sort: { createdAt: -1 } },
      { $skip: skipCount },
      { $limit: limitNum },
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
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" },
      {
        $lookup: {
          from: "finalbills",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "finalbill",
        },
      },
      { $unwind: "$finalbill" },
      {
        $project: {
          uhid: 1,
          ipd_no: 1,
          finalbill:{
            bill_no:1
          },
          admissionDate: "$date",
          admission_status: 1,
          final_bill_generated: 1,
          patient: {
            address: {
              mobile: 1,
              address: 1,
            },
            first_name: 1,
            last_name: 1,
            reg_date: 1,
            sponsor: {
              name: 1,
            },
          },
        },
      },
    ]);

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch IPD detail list");
  }
};

function getMidnightInIST() {
  // Get the current date and time
  const now = new Date();

  // Set the time to midnight in the local time zone first
  now.setHours(0, 0, 0, 0);

  // Create a new Date object for IST (UTC +05:30)
  const istOffset = 5.5 * 60; // IST is UTC +5:30, so in minutes: 5 * 60 + 30 = 330 minutes

  // Adjust the time to IST (by adding the IST offset)
  now.setMinutes(now.getMinutes() + istOffset);

  return now;
}


exports.getIndoorRegisterationDischargeToday = async (req, res) => {
  try {
    const today = getMidnightInIST();
   
    const date = today instanceof Date ? today : new Date(today);
 
    const data = await IndoorRegisterationModel.aggregate([
      {
        $match: {
          status: "active",
          admission_status: "discharged",
          discharge_date: {
            $gte: date,
            $lte: new Date(date.getTime() + 86400000),
          },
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
        $sort: { createdAt: -1 },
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
          from: "doctors",
          localField: "consultant_detail.doctor",
          foreignField: "_id",
          as: "doctor",
        },
      },
      { $unwind: "$doctor" },
      {
        $project: {
          uhid: 1,
          ipd_no: 1,
          admissionDate: "$date",
          admission_status: 1,
          final_bill_generated: 1,
          doctor: {
            name: 1,
          },
          patient: {
            address: {
              mobile: 1,
              address: 1,
            },
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            reg_date: 1,
            sponsor: {
              name: 1,
            },
          },
        },
      },
    ]);

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch IPD detail list");
  }
};

exports.getIndoorRegisterationAdmitToday = async (req, res) => {
  try {
    const today = getMidnightInIST();
   
    const date = today instanceof Date ? today : new Date(today);

    const data = await IndoorRegisterationModel.aggregate([
      {
        $match: {
          status: "active",
          admission_status: "admit",
          date: {
            $gte: date,
            $lte: new Date(date.getTime() + 86400000),
          },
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
        $sort: { createdAt: -1 },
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
          from: "doctors",
          localField: "consultant_detail.doctor",
          foreignField: "_id",
          as: "doctor",
        },
      },
      { $unwind: "$doctor" },
      {
        $project: {
          uhid: 1,
          ipd_no: 1,
          admissionDate: "$date",
          admission_status: 1,
          final_bill_generated: 1,
          doctor: {
            name: 1,
          },
          patient: {
            address: {
              mobile: 1,
              address: 1,
            },
            name_suffix: 1,
            first_name: 1,
            last_name: 1,
            reg_date: 1,
            sponsor: {
              name: 1,
            },
          },
        },
      },
    ]);

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch IPD detail list");
  }
};
exports.checkIndoorRegisterationUHID = async (req, res) => {
  try {
    const { uhid } = req.query;
    const existingIndoorRegisteration = await IndoorRegisterationModel.findOne({
      uhid,
      status: "active",
      admission_status:"admit",
    });
    res.status(200).json({
      success: true,
      data: { isPresent: !!existingIndoorRegisteration },
    });
  } catch (err) {
    console.log(err);
    res
      .status(400)
      .send("Failed to verify UHID check in indoor registerations");
  }
};

exports.getIndoorRegisterationStatus = async (req, res) => {
  const { name, patientName, page, pageSize } = req.query;
  
  // Default to all data if no pagination is provided
  const pageInt = page ? parseInt(page) : null;
  const pageSizeInt = pageSize ? parseInt(pageSize) : null;
  const skip = pageInt ? (pageInt - 1) * pageSizeInt : 0; // If pagination is provided, calculate skip
  
  try {
    const matchConditions = {};
    const matchStage = name
      ? { $match: { admission_status: name } }
      : { $match: {} };

      if (patientName) {
        const regex = { $regex: patientName, $options: "i" };
        matchConditions["$or"] = [{ uhid: regex }, 
          { ipd_no: regex },
          { 'patient.first_name': regex }
        ];
      }

    const aggregationPipeline = [
      matchStage, // Match by admission_status if provided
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
        $match: matchConditions, // Match by patient name if provided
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
          let: { ipd_no: "$ipd_no" },  // Passing the ipd_no to the lookup
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$ipd_no", "$$ipd_no"] }, // Matching the ipd_no
                status: "active"  // Filter out inactive services
              }
            }
          ],
          as: "indoor_services",
        },
      },
      {
        $sort: { createdAt: -1 }, // Sort by creation date
      },
    ];

    // Conditionally add pagination stages
    if (pageSizeInt) {
      aggregationPipeline.push({ $skip: skip });
      aggregationPipeline.push({ $limit: pageSizeInt });
    }

    // Add the projection stage
    aggregationPipeline.push({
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
        consultant_detail: {
          jr_res_doc: { name: 1 },
          doctor: { name: 1 },
          bed_no: 1,
          room: 1,
        },
        receipt_voucher: 1,
        refund_voucher: 1,
        indoor_services: 1,
        roomChargeTracker: 1,
        total_days: {
          $ceil: {
            $divide: [
              {
                $subtract: [
                  { $ifNull: ["$discharge_date", new Date()] },
                  "$date",
                ],
              },
              1000 * 60 * 60 * 24, // Convert to days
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
                  1000 * 60 * 60 * 24, // Convert to days
                ],
              },
            },
            "$consultant_detail.room.charge",
          ],
        },
      },
    });

    // Execute the aggregation
    const data = await IndoorRegisterationModel.aggregate(aggregationPipeline);

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch Indoor Registration Status");
  }
};


exports.getIndoorRegisterationBillingDetail = async (req, res) => {
  try {
    const indoorRegisterationData = await IndoorRegisterationModel.aggregate([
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
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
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
          from: "verticals",
          localField: "patient.vertical",
          foreignField: "_id",
          as: "patient.vertical",
        },
      },
      { $unwind: "$patient.vertical" },
      {
        $lookup: {
          from: "referralmasters",
          localField: "patient.ref_by",
          foreignField: "_id",
          as: "patient.ref_by",
        },
      },
      { $unwind: "$patient.ref_by" },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "indoorservices",
          let: { ipd_no: "$ipd_no" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$ipd_no", "$$ipd_no"] }, 
                status: "active"  
              }
            }
          ],
          as: "indoorService",
        },
      },
      {
        $lookup: {
          from: "receiptvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "receiptvouchers",
        },
      },
      {
        $lookup: {
          from: "paymentrefundvouchers",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "refundvoucher",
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
          from: "departments",
          localField: "consultant_detail.department",
          foreignField: "_id",
          as: "consultant_detail.department",
        },
      },
      { $unwind: "$consultant_detail.department" },
      {
        $lookup: {
          from: "patientdischarges",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "patientDischarge",
        },
      },
      {
        $unwind: {
          path: "$patientDischarge",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "finalbills",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "finalbilldetails",
        },
      },
      {
        $unwind: {
          path: "$finalbilldetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          uhid: 1,
          ipd_no: 1,
          finalbilldetails: 1,
          admission_status: 1,
          admissionDate: "$date",
          admissionTime: "$time",
          patientDischarge: {
            date: 1,
            time: 1,
          },
          indoorService: 1,
          receiptvouchers: 1,
          refundvoucher: 1,
          patient: {
            first_name: 1,
            last_name: 1,
            name_suffix: 1,
            guardian_name: 1,
            guardian_type: 1,
            dob: 1,
            gender: 1,
            address: {
              address: 1,
              mobile: 1,
              email: 1,
              country: 1,
              state: 1,
              city: 1,
              aadhar: 1,
            },
            consultant: {
              name: 1,
              _id: 1,
            },
            sponsor: 1,
            vertical: {
              verticalname: 1,
            },
            department: { department: 1 },
            ref_by: { refferal_name: "$patient.ref_by" },
          },
          consultant_detail: {
            bed_no: 1,
            room: {
              room_no: 1,
              charge: 1,
              ward: {
                name: 1,
              },
            },
            doctor: {
              name: 1,
              specialization: 1,
            },
            department: 1,
          },
        },
      },
    ]);

    if (indoorRegisterationData.length > 0) {
      indoorRegisterationData.forEach((data) => {
        const admissionDate = new Date(data.admissionDate);
        const roomCharge = data.consultant_detail.room.charge;
        const currentDate = new Date();
        const diffTime = currentDate - admissionDate;
        const admitted_days = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
        const totalRoomCharge = admitted_days * roomCharge;
        data.admitted_days = admitted_days;
        data.totalRoomCharge = totalRoomCharge;
      });

      return res.status(200).json({
        success: true,
        data: indoorRegisterationData,
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "No data found for the indoor registrations",
      });
    }
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch Indoor Registration Details");
  }
};

exports.getAllIndoorRegisterationAdmitPatient = async (req, res) => {
  const { name } = req.query;
  console.log(req.query);
  const condition = {};
  const cleanName = name ? name.replace(/^(Mr\.|Mrs\.|Miss|Dr\.)\s+/i, "") : "";
  if (cleanName) {
    condition["$or"] = [
      { "patient.first_name": { $regex: cleanName, $options: "i" } },
      { "uhid": { $regex: cleanName, $options: "i" } },
      { "ipd_no": { $regex: cleanName, $options: "i" } }
    ];
  }
  condition["admission_status"] = "admit";
  try {
    const data = await IndoorRegisterationModel.aggregate([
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
          from: "departments",
          localField: "consultant_detail.department",
          foreignField: "_id",
          as: "consultant_detail.department",
        },
      },
      { $unwind: "$consultant_detail.department" },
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
          from: "departmentunitmasters",
          localField: "consultant_detail.room.department_unit",
          foreignField: "_id",
          as: "consultant_detail.room.department_unit",
        },
      },
      { $unwind: "$consultant_detail.room.department_unit" },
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
        $sort: { createdAt: -1 },
      },
      {
        $match: condition,
      },
    ]);
    const result = data.map((indoorData) => ({
      ...indoorData,
      patient: {
        name: `${indoorData.patient.name_suffix} ${indoorData.patient.first_name} ${indoorData.patient.last_name}`,
        mobile: indoorData.patient.address.mobile,
        address: indoorData.patient.address.address,
        state: indoorData.patient.address.state,
        country: indoorData.patient.address.country,
        city: indoorData.patient.address.city,
        gender: indoorData?.patient?.gender,
        sponsor: indoorData?.patient?.sponsor,
        doctor: indoorData?.consultantDetail?.doctor?.name,
        dob: indoorData?.patient?.dob,
        address: indoorData?.patient?.address?.address,
      },
    }));

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to list all Indoor Registeration");
  }
};







exports.getIndoorRegisterationDetailListSummary = async (req, res) => {
  try {
    const { patientName } = req.query;
    // Build the match object dynamically based on provided filters
    const matchConditions = {};

    // Patient Name filter (case-insensitive regex)
    if (patientName) {
      const regex = { $regex: patientName, $options: "i" };
      matchConditions["$or"] = [
        { "patient.first_name": regex }, // Search for name in first_name
        { uhid: regex }, // Search for name in uhid
        { ipd_no: regex } // Search for name in ipd_no
      ];
    }

    const data = await IndoorRegisterationModel.aggregate([
      {
        $match: {
          status: "active",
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
        $match: matchConditions,
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $limit: 10,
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
        $project: {
          uhid: 1,
          ipd_no: 1,
          admissionDate: "$date",
          admission_status: 1,
          final_bill_generated: 1,
          patient: {
            address: {
              mobile: 1,
              address: 1,
            },
            first_name: 1,
            last_name: 1,
            reg_date: 1,
            sponsor: {
              name: 1,
            },
          },
        },
      },
    ]);

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch IPD detail list");
  }
};




exports.getLastInsertedIpdNo = async (req, res) => {
  try {
    const lastDoc = await IndoorRegisterationModel
      .findOne({})
      .sort({ createdAt: -1 })
      .select("ipd_no");

    if (!lastDoc) {
      return res.status(404).json({
        success: false,
        message: "No record found",
      });
    }

    res.status(200).json({
      success: true,
      ipd_no: lastDoc.ipd_no,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve last inserted IPD number",
    });
  }
};
