const OtPatientTransferModel = require("../models/OtPatientTransferModel");
const OtScheduleModel = require("../models/OTScheduleModel");
const os = require('os'); 

exports.createOTPatientTransfer = async (req, res) => {
  try {
    const { uhid, ipd_no, check_in_time, ...details } = req.body;
    const deviceName = os.hostname();
    const otSchedule = await OtScheduleModel.findOne({ uhid, ipd_no });
    console.log(otSchedule,"HELLLO OT SCHEDULE");
    let optheatre = req.body.optheatre;
    if (otSchedule) {
      otSchedule.optheatre = optheatre
      await otSchedule.save();
    }
    const existingPatientTransfer = await OtPatientTransferModel.findOne({ uhid, ipd_no });
    if (existingPatientTransfer) {
      const updateData = {
        ...details,
        optheatre,  
        status: 'active',
        CreatedByDevice: deviceName,
        updatedAt: new Date(),
      };
      if (existingPatientTransfer.check_in_time) {
        updateData.check_in_time = existingPatientTransfer.check_in_time; 
      } 
      const updatedPatientTransfer = await OtPatientTransferModel.findOneAndUpdate(
        { uhid, ipd_no },
        updateData,
        { new: true } 
      );
      return res.status(200).json({
        success: true,
        data: updatedPatientTransfer,
      });
    } else {
      const otPatientTransfer = await OtPatientTransferModel.create({
        uhid,
        ipd_no,
        check_in_time,
        optheatre,  
        ...details,
        status: 'active',
        CreatedByDevice: deviceName,
        createdAt: new Date(),
      });

      return res.status(200).json({
        success: true,
        data: otPatientTransfer,
      });
    }
  } catch (err) {
    console.log(err);
    return res.status(400).send('Failed to create or update OT Patient Transfer');
  }
};
