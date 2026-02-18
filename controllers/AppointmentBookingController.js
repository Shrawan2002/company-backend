const Appointment = require("../models/AppointmentBookingModel");
const PatientRegisteration = require("../models/PatientRegisterationModel");
const os = require("os");

exports.createAppointment = async (req, res) => {
  try {
    let app_no;
    const deviceName = os.hostname();
    const existingPatient = await Appointment.findOne({
      app_no: app_no,
    });
    if (existingPatient) {
      newAppNo = existingPatient.app_no;
    } else {
      const latestPatient = await Appointment.findOne({}, "app_no").sort({
        app_no: "desc",
      });
      newAppNo = latestPatient ? latestPatient.app_no + 1 : 1;
    }
    const data = await Appointment.create({
      ...req.body,
      app_no: newAppNo,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to created Appointment");
  }
};

exports.getAllAppointment = async (req, res) => {
  try {
    const { patient_registeration, name, limit, page } = req.query;
    let query = {};
    if (patient_registeration === "false") {
      query.patient_registeration = false;
    }
    if (name) {
      query.patient_name = { $regex: name, $options: "i" };
    }
    const pageSize = limit ? parseInt(limit) : 10;
    const currentPage = page ? parseInt(page) : 1; 
    const skip = (currentPage - 1) * pageSize;
    const data = await Appointment.find(query, "-__v")
      .populate("doctor")
      .sort({ createdAt: -1 })
      .skip(skip)  
      .limit(pageSize); 
    const totalRecords = await Appointment.countDocuments(query);
    const totalPages = Math.ceil(totalRecords / pageSize);
    res.status(200).json({
      success: true,
      data: data,
      currentPage: currentPage,
      totalPages: totalPages,
      totalRecords: totalRecords,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllAppointmentNotAuthorise = async (req, res) => {
  try {
    const data = await Appointment.find({ authorize: false,status: "active"}, "-__v").populate(
      "doctor"
    );

    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateAppoinment = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const referral = await Appointment.findByIdAndUpdate(
      id,
      {
        ...updateData,
        status: "active",
        updatedAt: new Date(),
        updatedByDevice,
      },
      { new: true }
    );
    res
      .status(200)
      .json({ success: true, data: { ...referral.toJSON(), ...req.body } });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const referral = await Appointment.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...referral.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Appointment");
  }
};

exports.deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const referral = await Appointment.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...referral.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Appointment");
  }
};

exports.authorizeAppointment = async (req, res) => {
  try {
    const { app_no } = req.params;
    console.log("Incoming app_no:", app_no);
    const appointment = await Appointment.findOne({ app_no });
    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }
    appointment.authorize = true;
    await appointment.save();
    res.status(200).json({
      success: true,
      data: appointment,
      message: "Appointment authorized successfully",
    });
  } catch (err) {
    console.error("Error authorizing appointment:", err.stack);
    res
      .status(500)
      .json({ success: false, message: "Failed to authorize appointment" });
  }
};


