const BloodRequestModel = require("../models/BloodRequestModel");
const NurseBloodRequest = require("../models/NurseBloodRequestModel");
const bloodIntakeModel = require("../models/BloodIntakeModel");
const DonorModel = require("../models/DonorMasterModel");
const os = require("os");

exports.createBloodRequest = async (req, res) => {
  try {
    const requestBody = req.body;
    const { requested_no, ...billDetails } = req.body;
    console.log(req.body);
    const deviceName = os.hostname();
    let request_no;
    const latestbloodRequest = await BloodRequestModel.findOne(
      {},
      "request_no"
    ).sort({
      createdAt: "desc",
    });
    if (latestbloodRequest) {
      request_no = latestbloodRequest.request_no + 1;
    } else {
      request_no = 1;
    }
    const findNurseBloodRequest = await NurseBloodRequest.findOne({
      requested_no,
    });

    if (findNurseBloodRequest) {
      findNurseBloodRequest.blood_request_status = "accepted";
      await findNurseBloodRequest.save();
    } else {
      console.log("Blood request not found.");
    }
    let isGood = true;
    for (const item of requestBody.blood_items) {
      // Find the blood intake document by matching component, serial_no, and batch_no
      const bloodIntake = await bloodIntakeModel.findOne({
        "blood_items.component": item.component,
        "blood_items.serial_no": item.serial_no,
        "blood_items.batch_no": item.batch_no,
      });

      if (!bloodIntake) {
        isGood = false; // Set isGood to false if any item doesn't match
        res.status(404).json({
          success: false,
          message: "Batch/Serial No. is Wrong",
        });
        break; // Break the loop once an item is not found
      }
    }

    if (isGood) {
      const bloodRequest = await BloodRequestModel.create({
        ...billDetails,
        status: "active",
        request_no,
        CreatedByDevice: deviceName,
        createdAt: new Date(),
      });

      for (const item of requestBody.blood_items) {
        // Find the blood intake document by matching component, serial_no, and batch_no
        const bloodIntake = await bloodIntakeModel.findOne({
          "blood_items.component": item.component,
          "blood_items.serial_no": item.serial_no,
          "blood_items.batch_no": item.batch_no,
        });

        if (bloodIntake) {
          // Find the specific blood item index in the intake
          const bloodItemIndex = bloodIntake.blood_items.findIndex(
            (b) =>
              b.component.toString() === item.component &&
              b.serial_no === item.serial_no &&
              b.batch_no === item.batch_no
          );

          if (bloodItemIndex !== -1) {
            // Get the blood item
            const bloodItem = bloodIntake.blood_items[bloodItemIndex];
            // Update the sold_details: Decrease the quantity in sold_details
            if (bloodItem.sold_details.quantity >= item.quantity) {
              bloodItem.sold_details.quantity -= item.quantity; // Decrease sold quantity
              // Prepare the sold item details to be assigned to sold_items_details object
              const soldItemDetails = {
                date: new Date(requestBody.date + " " + requestBody.time), // Combine date and time
                quantity: item.quantity,
                rate: item.rate,
                amount: item.amount,
                donor_disc: item.donor_disc,
              };
              // Assign the soldItemDetails directly to the sold_items_details object
              bloodItem.sold_details.sold_items_details.push(soldItemDetails);
            } else {
              console.error("Not enough sold quantity to reduce");
              continue;
            }

            // Save the updated blood intake document
            await bloodIntake.save();
          }
        }

        if (item.donorId) {
          const donationObj = {
            component: item.component,
            blood_group: item.blood_group,
            batch_no: item.batch_no,
            exp_date: item.exp_date,
            serial_no: item.serial_no,
            quantity: item.quantity,
            rate: item.rate,
            donor_disc: item.donor_disc,
            amount: item.amount,
          };
          const Donor = await DonorModel.findById(item.donorId);

          Donor.referral_list.push(donationObj);
          await Donor.save();
        }
      }

      res.status(200).json({
        success: true,
        data: bloodRequest,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Blood Request");
  }
};

exports.getAllBloodRequest = async (req, res) => {
  const { name, limit } = req.query;
  const condition = {};
  if (name) {
    const isNumber = !isNaN(name);
    if (isNumber) {
      condition["request_no"] = parseInt(name);
    } else {
      condition["request_no"] = { $regex: name, $options: "i" };
    }
  }
  try {
    const pageLimit = limit ? parseInt(limit) : 0;
    const data = await BloodRequestModel.aggregate([
      {
        $match: condition,
      },
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorregisterations",
        },
      },
      {
        $unwind: {
          path: "$indoorregisterations",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "roommasters",
          localField: "indoorregisterations.consultant_detail.room",
          foreignField: "_id",
          as: "roomDetails",
        },
      },
      {
        $unwind: {
          path: "$roomDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $set: {
          "indoorregisterations.consultant_detail.roomDetails": "$roomDetails",
        },
      },
      {
        $unwind: "$blood_items",
      },
      {
        $lookup: {
          from: "components",
          localField: "blood_items.component",
          foreignField: "_id",
          as: "blood_items.component_info",
        },
      },
      {
        $unwind: {
          path: "$blood_items.component_info",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "bloodbankgroups",
          localField: "blood_items.blood_group",
          foreignField: "_id",
          as: "blood_items.blood_group_info",
        },
      },
      {
        $unwind: {
          path: "$blood_items.blood_group_info",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: "$_id",
          uhid: { $first: "$uhid" },
          ipd_no: { $first: "$ipd_no" },
          request_no: { $first: "$request_no" },
          status: { $first: "$status" },
          blood_items: {
            $push: {
              component_name: "$blood_items.component_info.component",
              component: "$blood_items.component_info._id",
              blood_group_name: "$blood_items.blood_group_info.group",
              blood_group: "$blood_items.blood_group_info._id",
              quantity: "$blood_items.quantity",
              exp_date: "$blood_items.exp_date",
              batch_no: "$blood_items.batch_no",
              serial_no: "$blood_items.serial_no",
              rate: "$blood_items.rate",
              amount: "$blood_items.amount",
            },
          },
          patient: { $first: "$patient" },
          indoorregisterations: { $first: "$indoorregisterations" },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      ...(pageLimit > 0 ? [{ $limit: pageLimit }] : []),
    ]);

    const result = data.map((bloodRequest) => ({
      ...bloodRequest,
      patient: {
        name: `${bloodRequest.patient.name_suffix} ${bloodRequest.patient.first_name} ${bloodRequest.patient.last_name}`,
        mobile: bloodRequest.patient.address.mobile,
        address: bloodRequest.patient.address.address,
        state: bloodRequest.patient.address.state,
        country: bloodRequest.patient.address.country,
        city: bloodRequest.patient.address.city,
        gender: bloodRequest?.patient?.gender,
        sponsor: bloodRequest?.patient?.sponsor,
        doctor: bloodRequest?.consultantDetail?.doctor?.name,
        dob: bloodRequest?.patient?.dob,
        _id: bloodRequest?.patient?._id,
      },
      indoorregisterations: bloodRequest.indoorregisterations || {},
    }));

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to list all Blood Requests");
  }
};

exports.getAllBloodRequested = async (req, res) => {
  try {
    const { name } = req.query;
    const data = await BloodRequestModel.aggregate([
      {
        $match: {
          blood_request_status: name,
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
      { $unwind: "$patient" },
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "indoorregisterations",
        },
      },
      {
        $unwind: {
          path: "$indoorregisterations",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "roommasters",
          localField: "indoorregisterations.consultant_detail.room",
          foreignField: "_id",
          as: "roomDetails",
        },
      },
      {
        $unwind: {
          path: "$roomDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $set: {
          "indoorregisterations.consultant_detail.roomDetails": "$roomDetails",
        },
      },
      {
        $unwind: "$blood_items",
      },
      {
        $lookup: {
          from: "components",
          localField: "blood_items.component",
          foreignField: "_id",
          as: "blood_items.component_info",
        },
      },
      {
        $unwind: {
          path: "$blood_items.component_info",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "bloodbankgroups",
          localField: "blood_items.blood_group",
          foreignField: "_id",
          as: "blood_items.blood_group_info",
        },
      },
      {
        $unwind: {
          path: "$blood_items.blood_group_info",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: "$_id",
          uhid: { $first: "$uhid" },
          ipd_no: { $first: "$ipd_no" },
          request_no: { $first: "$request_no" },
          status: { $first: "$status" },
          blood_items: {
            $push: {
              component_name: "$blood_items.component_info.component",
              component: "$blood_items.component_info._id",
              blood_group_name: "$blood_items.blood_group_info.group",
              blood_group: "$blood_items.blood_group_info._id",
              quantity: "$blood_items.quantity",
            },
          },
          patient: { $first: "$patient" },
          indoorregisterations: { $first: "$indoorregisterations" },
        },
      },
    ]);

    const result = data.map((bloodRequest) => ({
      ...bloodRequest,
      patient: {
        name: `${bloodRequest.patient.name_suffix} ${bloodRequest.patient.first_name} ${bloodRequest.patient.last_name}`,
        mobile: bloodRequest.patient.address.mobile,
        address: bloodRequest.patient.address.address,
        state: bloodRequest.patient.address.state,
        country: bloodRequest.patient.address.country,
        city: bloodRequest.patient.address.city,
        gender: bloodRequest?.patient?.gender,
        sponsor: bloodRequest?.patient?.sponsor,
        doctor: bloodRequest?.consultantDetail?.doctor?.name,
        dob: bloodRequest?.patient?.dob,
        _id: bloodRequest?.patient?._id,
      },
      indoorregisterations: bloodRequest.indoorregisterations || {},
    }));

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to list all Blood Requests");
  }
};

exports.cancelBloodRequest = async (req, res) => {
  try {
    const { id } = req.params;
    await BloodRequestModel.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Blood Request");
  }
};

exports.cancelBloodRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    await BloodRequestModel.findByIdAndUpdate(id, {
      blood_request_status: "cancelled",
    });
    res.status(200).json({
      success: true,
      message: "Blood request status updated to cancelled",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Blood Request");
  }
};

exports.BloodRequestCrossMatch = async (req, res) => {
  try {
    const { id } = req.params;
    await BloodRequestModel.findByIdAndUpdate(id, {
      blood_request_status: "crossmatch",
    });
    res.status(200).json({
      success: true,
      message: "Blood request status updated to crossmatch",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Blood Request");
  }
};

exports.BloodRequestDonor = async (req, res) => {
  try {
    const { id } = req.params;
    await BloodRequestModel.findByIdAndUpdate(id, {
      blood_request_status: "donor",
    });
    res.status(200).json({
      success: true,
      message: "Blood request status updated to donor",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Blood Request");
  }
};

exports.BloodRequestIssue = async (req, res) => {
  try {
    const { id } = req.params;
    await BloodRequestModel.findByIdAndUpdate(id, {
      blood_request_status: "issue",
    });
    res.status(200).json({
      success: true,
      message: "Blood request status updated to issue",
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to update Blood Request");
  }
};

exports.deleteBloodRequest = async (req, res) => {
  try {
    const { id } = req.params;
    await BloodRequestModel.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Blood Request");
  }
};

exports.updateBloodRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, oraganisation, ...updateData } = req.body;
    const bloodIntake = await BloodRequestModel.findByIdAndUpdate(id, {
      ...updateData,
      status: "active",
      updatedAt: new Date(),
      updatedByDevice,
    });
    res.status(200).json({
      success: true,
      data: { bloodIntake, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Blood Request");
  }
};
