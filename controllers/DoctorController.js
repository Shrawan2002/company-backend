const DoctorModel = require("../models/DoctorModel");
const { parseExcelData, findOrCreate } = require("../service/bulkImportDoctor");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await DoctorModel.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createDoctor = async (req, res) => {
  try {
    const {
      staff_type,
      type,
      gender,
      license_no,
      mobile_no,
      qualification_details,
      other_details,
      status,
      ...other
    } = req.body;
    if (
      !staff_type ||
      !type ||
      !gender ||
      !license_no ||
      !mobile_no ||
      !qualification_details?.qualification_1 ||
      !qualification_details?.department ||
      !other_details.shift ||
      !other_details.location ||
      !other_details.feegroup
    ) {
      throw new Error("Required field missing.");
    }

    if (status === "default") {
      await checkDefaultType();
    }
    const doctor = await DoctorModel.create({
      ...req.body,
      status,
      createdAt: new Date(),
    });
    return res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getAllDoctors = async (req, res) => {
  try {
    const { name } = req.query;
    const condition = {};
    if (name) {
      condition["name"] = { $regex: name, $options: "i" };
    }
    let query = DoctorModel.find(condition);
    query = query.sort({ createdAt: -1 });
    if (!name) {
      query = query.limit(10);
    }
    const doctors = await query
      .populate("qualification_details.department")
      .populate("doctor_unit")
      .populate("qualification_details.speciality")
      .populate("other_details.feegroup");
    res.status(200).json({ success: true, data: doctors });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updatedDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const doctor = await DoctorModel.findByIdAndUpdate(id, {
      ...req.body,
      status,
    });
    res
      .status(200)
      .json({ success: true, data: { ...doctor.toJSON(), ...req.body } });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const canceldoctor = await DoctorModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...canceldoctor.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Doctor master");
  }
};

exports.deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await DoctorModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...doctor.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Doctor master");
  }
};

exports.getDoctorsDropdown = async (req, res) => {
  try {
    const data = await DoctorModel.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load doctors dropdown");
  }
};


exports.getDoctorsurgeonDropdown = async (req, res) => {
  try {
    const data = await DoctorModel.find(
      { 
        status: { $nin: ["inactive", "deleted"] },
      },
      "-__v"
    )
    .populate("qualification_details.department")
    .populate("doctor_unit")
    .populate("qualification_details.speciality")
    .populate("other_details.feegroup");

    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load doctors dropdown");
  }
};


exports.bulkImport = async (req, res) => {
  try {
    const file = req.file; // Get the uploaded file
    if (!file) {
      return res.status(400).json({ message: "Please upload a file!" });
    }

    // Parse the Excel file to get the rows
    const doctors = await parseExcelData(file);

    // Loop through each row and find or create necessary references
    for (const doctor of doctors) {
      const {
        address_country,
        address_town,
        address_state,
        address_line,
        address_city,
        staff_type,
        code_alias,
        reg_no,
        type,
        gender,
        license_no,
        name,
        mobile_no,
        doctor_unit,
        qualification_1,
        qualification_2,
        speciality,
        designation,
        department,
        job_exp,
        shift,
        opd_room,
        opd_floor,
        ot_doctor,
        ot_booking_limit,
        heading,
        indoor_visit,
        reference,
        location,
        feegroup,
        doctype,
        consultancy,
        vaccination,
        opd_allowed,
        re_visit_validity,
        free_revisits,
        procedure,
        status,
      } = doctor;

      // Find or create references
      const {
        doctorUnit: foundDoctorUnit,
        speciality: foundSpeciality,
        department: foundDepartment,
        feegroup: foundFeegroup,
      } = await findOrCreate(doctor_unit, speciality, department, feegroup);

      // Create a new doctor record
      const newDoctor = new DoctorModel({
        address: {
          country: address_country,
          town: address_town,
          state: address_state,
          line: address_line ? address_line.split(",") : [],
          city: address_city,
        },
        staff_type,
        code_alias,
        reg_no,
        type,
        gender,
        license_no,
        name,
        mobile_no,
        doctor_unit: foundDoctorUnit._id,
        qualification_details: {
          qualification_1,
          qualification_2,
          speciality: foundSpeciality._id,
          designation,
          department: foundDepartment._id,
          job_exp,
        },
        other_details: {
          shift,
          opd_room,
          opd_floor,
          ot_doctor,
          ot_booking_limit,
          heading: heading ? heading.split(",") : [],
          indoor_visit,
          reference,
          location,
          feegroup: foundFeegroup._id,
          doctype,
          consultancy,
          vaccination,
          opd_allowed,
          re_visit_validity,
          free_revisits,
          procedure,
        },
        status,
      });

      // Save the doctor record to the database
      await newDoctor.save();
    }

    res.status(200).json({ message: "Bulk data imported successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to import data", error });
  }
};
