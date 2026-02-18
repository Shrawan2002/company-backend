const BloodRequestModel = require("../models/NurseBloodRequestModel");
const os = require("os");

exports.createBloodRequest = async (req, res) => {
  try {
    const {  ...billDetails } = req.body;
    const deviceName = os.hostname();
    let requested_no;
    const latestbloodRequest = await BloodRequestModel.findOne(
      {},
      "requested_no"
    ).sort({
      createdAt: "desc",
    });
    if (latestbloodRequest) {
      requested_no = latestbloodRequest.requested_no + 1;
    } else {
      requested_no = 1;
    }
    const bloodRequest = await BloodRequestModel.create({
      ...billDetails,
      status: "active",
      requested_no,
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data: bloodRequest,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Blood Request");
  }
};

exports.getAllBloodRequest = async (req, res) => {
  const { name, limit } = req.query;
  console.log(name);
  const condition = {};
  if (name) {
      condition["patient.first_name"] = { $regex: name, $options: "i" };
  }
  try {
    const pageLimit = limit ? parseInt(limit) : 0;  
    const data = await BloodRequestModel.aggregate([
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
        $match: condition, 
      },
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
          requested_no: { $first: "$requested_no" },
          status: { $first: "$status" },
          blood_items: {
            $push: {
              component_name: "$blood_items.component_info.component", 
              component: "$blood_items.component_info._id", 
              blood_group_name: "$blood_items.blood_group_info.group", 
              blood_group: "$blood_items.blood_group_info._id", 
              quantity: "$blood_items.quantity",
              rate: "$blood_items.rate",
              amount:"$blood_items.amount",
              _id:"$blood_items._id",
            },
          },
          patient: { $first: "$patient" },
          indoorregisterations: { $first: "$indoorregisterations" }, 
        },
      },
      {
        $sort:{createdAt:-1}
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
  const { name, limit } = req.query;
  console.log(name);
  const condition = {};
  if (name) {
      condition["patient.first_name"] = { $regex: name, $options: "i" };
  }
  try {
    const pageLimit = limit ? parseInt(limit) : 0;  
    const data = await BloodRequestModel.aggregate([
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
        $match: {...condition,blood_request_status: "requested"},
      },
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
          requested_no: { $first: "$requested_no" },
          status: { $first: "$status" },
          blood_items: {
            $push: {
              component_name: "$blood_items.component_info.component", 
              component: "$blood_items.component_info._id", 
              blood_group_name: "$blood_items.blood_group_info.group", 
              blood_group: "$blood_items.blood_group_info._id",  
              quantity: "$blood_items.quantity",
              rate: "$blood_items.rate",
              amount:"$blood_items.amount",
              exp_date:"$blood_items.exp_date",
               serial_no: "$blood_items.serial_no",
               batch_no: "$blood_items.batch_no",
              _id:"$blood_items._id"
            },
          },
          patient: { $first: "$patient" },
          indoorregisterations: { $first: "$indoorregisterations" }, 
        },
      },
      {
        $sort:{createdAt:-1}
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
    await BloodRequestModel.findByIdAndUpdate(
      id, 
      { blood_request_status: "cancelled" }
    );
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
    await BloodRequestModel.findByIdAndUpdate(
      id, 
      { blood_request_status: "crossmatch" }
    );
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
    await BloodRequestModel.findByIdAndUpdate(
      id, 
      { blood_request_status: "donor" }
    );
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
    await BloodRequestModel.findByIdAndUpdate(
      id, 
      { blood_request_status: "issue" }
    );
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
