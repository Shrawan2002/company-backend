const IvfTreatement = require("../models/IvfTreatementModel");
const mongoose = require('mongoose')
const os = require("os");

exports.createIvfTreatement = async (req, res) => {
  try {
    const { uhid, ...otherDetails } = req.body;
    if (!uhid) {
      throw new Error("UHID Not found");
    }
    const deviceName = os.hostname();
    const ivfhistory = await IvfTreatement.create({
      uhid,
      ...otherDetails,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data: ivfhistory,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Ivf Treatement");
  }
};



exports.getAllIvfTreatement = async (req, res) => {
  try {
    const { name, page = 1, pageSize = 10 } = req.query;
    const matchConditions = {};
    if (name) {
      matchConditions["patient.first_name"] = {
        $regex: name,
        $options: "i",
      };
    }
    const skip = (page - 1) * pageSize;
    const IvfTreatements = await IvfTreatement.aggregate([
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
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: "$patient.department" },
      {
        $lookup: {
          from: "servicemasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "servicemasters_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "listestmasters_details",
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "prescription_items.medicine_name",
          foreignField: "_id",
          as: "medicineDetails",
        },
      },
      {
        $lookup: {
          from: "frequencies",
          localField: "prescription_items.frequency_name",
          foreignField: "_id",
          as: "frequencyDetails",
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $skip: skip, 
      },
      {
        $limit: parseInt(pageSize), 
      },
      {
        $project: {
          _id: 1,
          uhid: 1,
          date:1,
          time:1,
          status:1,
          patient_history:1,
          menustral_history:1,
          infertility_details:1,
          obsteric_details:1,
          medical_history:1,
          infertility_treatement:1,
          personal_history:1,
          surgical_history:1,
          family_history: 1,
          ovulation_study:1,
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
            department: { department: 1 },
          },
        },
      },
    ]);

    if (IvfTreatements && IvfTreatements.length > 0) {
      return res.status(200).json({
        success: true,
        data: IvfTreatements
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "No data found for this UHID",
      });
    }
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to fetch Ivf History Details");
  }
};



exports.updateIvfTreatement = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, oraganisation, ...updateData } = req.body;
    const data = await IvfTreatement.findByIdAndUpdate(id, {
      ...updateData,
      status: "active",
      updatedAt: new Date(),
      updatedByDevice,
    });
    res.status(200).json({
      success: true,
      data: data, 
    });
  } catch (err) {
    console.log(err); 
    res.status(400).send("Failed to update IVF Treatement");
  }
};




exports.cancelIvfTreatement = async (req, res) => {
  try {
    const { id } = req.params;
    await IvfTreatement.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel IVF Treatement");
  }
};

exports.deleteIvfTreatement = async (req, res) => {
  try {
    const { id } = req.params;
    await IvfTreatement.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete IVF Treatement");
  }
};

exports.getIvfTreatmentSinglePrint = async (req, res) => {
  try {
    const { refId } = req.query; 
    if (!refId) {
      return res.status(400).json({
        success: false,
        message: "refId is required",
      });
    }
    if (!mongoose.Types.ObjectId.isValid(refId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid refId format",
      });
    }
    const matchConditions = { _id: new mongoose.Types.ObjectId(refId) }; 
    const IvfTreatements = await IvfTreatement.aggregate([
      {
        $match: matchConditions, 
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
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: { path: "$patient.consultant", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: { path: "$patient.sponsor", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "departments",
          localField: "patient.department",
          foreignField: "_id",
          as: "patient.department",
        },
      },
      { $unwind: { path: "$patient.department", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "servicemasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "servicemasters_details",
        },
      },
      {
        $lookup: {
          from: "listestmasters",
          localField: "investigation_items.service",
          foreignField: "_id",
          as: "listestmasters_details",
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "prescription_items.medicine_name",
          foreignField: "_id",
          as: "medicineDetails",
        },
      },
      {
        $lookup: {
          from: "frequencies",
          localField: "prescription_items.frequency_name",
          foreignField: "_id",
          as: "frequencyDetails",
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $limit: 1, 
      },
      {
        $project: {
          _id: 1,
          uhid: 1,
          date: 1,
          time: 1,
          status: 1,
          patient_history: 1,
          menustral_history: 1,
          infertility_details: 1,
          obsteric_details: 1,
          medical_history: 1,
          infertility_treatement: 1,
          personal_history: 1,
          surgical_history: 1,
          family_history: 1,
          ovulation_study: 1,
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
            department: { department: 1 },
          },
        },
      },
    ]);

    if (IvfTreatements && IvfTreatements.length > 0) {
      return res.status(200).json({
        success: true,
        data: IvfTreatements[0], 
      });
    } else {
      return res.status(404).json({
        success: false,
        message: "No data found for this refId",
      });
    }
  } catch (err) {
    console.error("Error fetching IVF treatment data:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch IVF History Details",
    });
  }
};


