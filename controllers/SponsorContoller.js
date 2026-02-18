const SponsorModel = require("../models/SponsorModel");
const { parseSponsorExcelData } = require("../service/BulkImportSponsor");

const checkDefaultType = async (recordId = null) => {
  const condition = { status: "default" };
  if (recordId) {
    condition._id = { $ne: recordId };
  }
  const defaultRecord = await SponsorModel.findOne(condition);
  if (defaultRecord) {
    throw new Error("Default record already present");
  }
};

exports.createSponsor = async (req, res) => {
  try {
    const { name, status } = req.body;
    if (!name) {
      throw new Error("Name of sponsor is required");
    }
    if (status === "default") {
      await checkDefaultType();
    }
    const sponsor = await SponsorModel.create({
      ...req.body,
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data: sponsor,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Sponsor");
  }
};

exports.getAllSponsors = async (req, res) => {
  try {
    const sponsors = await SponsorModel.find();
    res.status(200).json({
      success: true,
      data: sponsors,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load sponsor list");
  }
};

exports.updateSponsor = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (status === "default") {
      await checkDefaultType(id);
    }
    const sponsor = await SponsorModel.findByIdAndUpdate(id, req.body);
    res.status(200).json({
      success: true,
      data: { ...sponsor.toJSON(), ...req.body },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated sponsor");
  }
};

exports.cancelSponsor = async (req, res) => {
  try {
    const { id } = req.params;
    const sponsor = await SponsorModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...sponsor.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Sponsor");
  }
};

exports.deleteSponsor = async (req, res) => {
  try {
    const { id } = req.params;
    const sponsor = await SponsorModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...sponsor.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Sponsor");
  }
};

exports.getSponsorsDropdown = async (req, res) => {
  try {
    const sponsorsDropdown = await SponsorModel.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({ success: true, data: sponsorsDropdown });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch sponsors list");
  }
};

exports.bulkImportSponsors = async (req, res) => {
  try {
    const file = req.file; // Get the uploaded file
    if (!file) {
      return res.status(400).json({ message: "Please upload a file!" });
    }

    // Parse the Excel file to get the rows
    const sponsors = await parseSponsorExcelData(file);

    // Loop through each row and find or create necessary sponsor records
    for (const sponsor of sponsors) {
      const {
        apply_nabh_price,
        authority,
        boarding_dis,
        status,
        createdAt,
        discount,
        indent_company,
        ipd_bill_report,
        ipd_cover_note,
        ipd_disc,
        ipd_lab_dis,
        ipd_series,
        opd_rad_disc,
        ipd_rad_disc,
        medical_report,
        medicine_sale_on,
        name,
        opd_bill_report,
        opd_dis,
        opd_lab_dis,
        opd_note_rep,
        opd_proc,
        opd_series,
        payee,
        payment_mode,
        price_list,
        ref_form_req,
        reg_charge,
        require_card_category_reg,
        require_claim_id,
        show_advance,
        tag_category,
        type,
      } = sponsor;

      // Build the sponsor object, only including fields that are not empty or undefined
      const newSponsor = new SponsorModel({});

      if (apply_nabh_price)
        newSponsor.apply_nabh_price = Boolean(apply_nabh_price);
      if (authority) newSponsor.authority = authority;
      if (boarding_dis) newSponsor.boarding_dis = boarding_dis;
      if (status) newSponsor.status = status;
      if (createdAt) newSponsor.createdAt = new Date(createdAt);
      if (discount) newSponsor.discount = discount;
      if (indent_company) newSponsor.indent_company = indent_company;
      if (ipd_bill_report) newSponsor.ipd_bill_report = ipd_bill_report;
      if (ipd_cover_note) newSponsor.ipd_cover_note = ipd_cover_note;
      if (ipd_disc) newSponsor.ipd_disc = ipd_disc;
      if (ipd_lab_dis) newSponsor.ipd_lab_dis = ipd_lab_dis;
      if (ipd_series) newSponsor.ipd_series = ipd_series;

      // Handle nested medical field
      newSponsor.medical = {};
      if (opd_rad_disc) newSponsor.medical.opd_rad_disc = opd_rad_disc;
      if (ipd_rad_disc) newSponsor.medical.ipd_rad_disc = ipd_rad_disc;

      if (medical_report) newSponsor.medical_report = medical_report;
      if (medicine_sale_on) newSponsor.medicine_sale_on = medicine_sale_on;
      if (name) newSponsor.name = name;
      if (opd_bill_report) newSponsor.opd_bill_report = opd_bill_report;
      if (opd_dis) newSponsor.opd_dis = opd_dis;
      if (opd_lab_dis) newSponsor.opd_lab_dis = opd_lab_dis;
      if (opd_note_rep) newSponsor.opd_note_rep = opd_note_rep;
      if (opd_proc) newSponsor.opd_proc = opd_proc;
      if (opd_series) newSponsor.opd_series = opd_series;
      if (payee) newSponsor.payee = payee;
      if (payment_mode) newSponsor.payment_mode = payment_mode;
      if (price_list) newSponsor.price_list = price_list;
      if (ref_form_req) newSponsor.ref_form_req = ref_form_req;
      if (reg_charge) newSponsor.reg_charge = reg_charge;
      if (require_card_category_reg)
        newSponsor.require_card_category_reg = Boolean(
          require_card_category_reg
        );
      if (require_claim_id)
        newSponsor.require_claim_id = Boolean(require_claim_id);
      if (show_advance) newSponsor.show_advance = show_advance;
      if (tag_category) newSponsor.tag_category = tag_category;
      if (type) newSponsor.type = type;

      // Save the sponsor record to the database
      await newSponsor.save();
    }

    res.status(200).json({ message: "Bulk data imported successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to import data", error });
  }
};
