const DonorMaster = require("../models/DonorMasterModel");
const os = require("os");

exports.createDonor = async (req, res) => {
  try {
    const deviceName = os.hostname();
    const data = await DonorMaster.create({
      ...req.body,
      status: "active",
      CreatedByDevice: deviceName,
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Donor Master");
  }
};

exports.getAllDonor = async (req, res) => {
  try {
    const { name } = req.query;
    const condition = {};
    if (name) {
      condition["patient_name"] = { $regex: name, $options: "i" };
    }
    let query = DonorMaster.find(condition);
    query = query.sort({ createdAt: -1 });
    if (!name) {
      query = query.limit(10);
    }
    const data = await query.populate("blood_type");
    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};

exports.getDonorDropdown = async (req, res) => {
  try {
    const data = await DonorMaster.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateDonor = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, organisation, CreatedByDevice, ...updateData } =
      req.body;
    const referral = await DonorMaster.findByIdAndUpdate(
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

exports.cancelDonor = async (req, res) => {
  try {
    const { id } = req.params;
    const referral = await DonorMaster.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...referral.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Donor Master");
  }
};

exports.deleteDonor = async (req, res) => {
  try {
    const { id } = req.params;
    const referral = await DonorMaster.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...referral.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Donor Master");
  }
};

exports.calculateTotalCredit = async (req, res) => {
  try {
    const { name } = req.query;
    const condition = {};
    if (name) {
      const regex = { $regex: name, $options: "i" };
      condition["$or"] = [
        { patient_name: regex },
        { mobile_no: regex },
      ];
    }
    let query = DonorMaster.find(condition);
    query = query.sort({ createdAt: -1 }).limit(10);
    const donors = await query.populate("blood_type");
    const allDonorDetails = donors.map((donor) => {
      const totalDonationQuantity = donor.donation_list.reduce(
        (sum, donation) => {
          return sum + donation.quantity;
        },
        0
      );
      const totalReferralQuantity = donor.referral_list.reduce(
        (sum, referral) => {
          return sum + referral.quantity;
        },
        0
      );
      const totalCredit = totalDonationQuantity - totalReferralQuantity;
      const patientDetails = {
        patientName: donor.patient_name,
        bloodType: donor.blood_type,
        dateOfBirth: donor.dob,
        gender: donor.gender,
        country: donor.country,
        state: donor.state,
        city: donor.city,
        address: donor.address,
        occupation: donor.occupation,
        mobileNo: donor.mobile_no,
        email: donor.email,
        weight: donor.weight,
        pulse: donor.pulse,
        hb: donor.hb,
        bp: donor.bp,
        temp: donor.temp,
        lastDonated: donor.last_donated,
        donationHistory: {
          totalDonationQuantity,
          totalReferralQuantity,
          totalCredit,
        },
        _id: donor._id
      };
      return patientDetails;
    });
    res.status(200).json({
      success: true,
      message: "Donor details and total credits fetched successfully",
      data: allDonorDetails,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
