const mongoose = require("mongoose");
const excelToJson = require("convert-excel-to-json");
const PatientRegistration = require("../models/PatientRegisterationModel");
const OPDType = require("../models/OpdTypeModel");
const Department = require("../models/DepartmentModel");
const ReferralMaster = require("../models/ReferalModel");
const Doctor = require("../models/DoctorModel");
const Vertical = require("../models/VerticalModel");
const Sponsor = require("../models/SponsorModel");
const FluType = require("../models/FluTypeModel");
const DoctorUnit = require("../models/DoctorUnitModel");
const RelationMaster = require("../models/RelationModel");
const RankMaster = require("../models/RankMasterModel");
const State = require("../models/StateMasterModel");
const City = require("../models/CityMasterModel");


async function findOrCreateState(stateName) {
  let state = await State.findOne({ state: stateName });
  if (!state) {
    state = new State({ state: stateName });
    await state.save();
  }
  return state._id;
}


async function findOrCreateCity(stateName) {
  let state = await City.findOne({ city: stateName });
  if (!state) {
    state = new City({ city: stateName });
    await state.save();
  }
  return state._id;
}
// Parse Excel file and map data to schema fields
exports.importExcelData = async (file) => {
  const excelData = excelToJson({
    source: file.buffer,
    header: { rows: 1 },
    columnToKey: {
      A: "reg_no",
      B: "date",
      C: "time",
      D: "receipt_mode",
      E: "address_country",
      F: "address",
      G: "state",
      H: "district",
      I: "city",
      J: "mobile",
      K: "opd_type",
      L: "department",
      M: "ref_by",
      N: "reg_loc",
      O: "consultant",
      P: "vertical",
      Q: "gender",
      R: "nationality",
      S: "sponsor",
      T: "blood_group",
      U: "religion",
      V: "first_name",
      W: "dob",
      X: "name_suffix",
      Y: "consult",
      Z: "reg",
      AA: "cons",
      AB: "disc",
      AC: "total",
      AD: "recd",
      AE: "bal",
      AF: "op_no",
      AG: "consult_unit",
      AH: "uhid",
      AI: "visit_no",
      AJ: "last_name",
      AK: "guardian_type",
      AL: "guardian_name",
      AM: "payment_mode",
      AN: "status",
      AO: "createdAt",
    },
  });

  for (let row of excelData.Sheet1) {
    try {
      // Check if references are found, if not, skip the row
      const opdType = await OPDType.findOne({ type: row.opd_type });
      if (!opdType) {
        console.log(`OPDType not found for ${row.opd_type}, skipping row.`);
        continue;
      }

      const department = await Department.findOne({
        department: row.department,
      });
      if (!department) {
        console.log(
          `Department not found for ${row.department}, skipping row.`
        );
        continue;
      }

      const refBy = await ReferralMaster.findOne({ referral_name: row.ref_by });
      if (!refBy) {
        console.log(
          `ReferralMaster not found for ${row.ref_by}, skipping row.`
        );
        continue;
      }

      const consultant = await Doctor.findOne({ name: row.consultant });
      if (!consultant) {
        console.log(`Doctor not found for ${row.consultant}, skipping row.`);
        continue;
      }

      const vertical = await Vertical.findOne({ verticalname: row.vertical });
      if (!vertical) {
        console.log(`Vertical not found for ${row.vertical}, skipping row.`);
        continue;
      }

      const sponsor = await Sponsor.findOne({ name: row.sponsor });
      if (!sponsor) {
        console.log(`Sponsor not found for ${row.sponsor}, skipping row.`);
        continue;
      }

      const consultUnit = await DoctorUnit.findOne({ unit: row.consult_unit });
      if (!consultUnit) {
        console.log(
          `DoctorUnit not found for ${row.consult_unit}, skipping row.`
        );
        continue;
      }

      const guardianType = await RelationMaster.findOne({
        name: row.guardian_type,
      });
      if (!guardianType) {
        console.log(
          `RelationMaster not found for ${row.guardian_type}, skipping row.`
        );
        continue;
      }

      // Create new PatientRegistration record
      const newPatient = new PatientRegistration({
        reg_no: row.reg_no,
        date: row.date,
        time: row.time,
        receipt_mode: row.receipt_mode,
        address: {
          country: row.address_country,
          address: row.address,
          pincode: row.pincode,
          id_type: row.id_type,
          id_no: row.id_no,
          area:  row.area,
          state: findOrCreateState(row.state)?._id,
          email: row.email,
          aadhar: row.aadhar,
          district: row.district,
          city: findOrCreateCity( row.city)?._id,
          mobile: row.mobile,
          alt_mobile: row.alt_mobile,
          employee_id: row.employee_id,
        },
        opd_type: opdType._id,
        department: department._id,
        ref_by: refBy._id,
        reg_loc: row.reg_loc,
        consultant: consultant._id,
        vertical: vertical._id,
        gender: row.gender,
        nationality: row.nationality,
        sponsor: sponsor._id,
        blood_group: row.blood_group,
        religion: row.religion,
        first_name: row.first_name,
        dob: row.dob,
        name_suffix: row.name_suffix,
        consult: row.consult,
        reg: row.reg,
        cons: row.cons,
        disc: row.disc,
        total: row.total,
        recd: row.recd,
        bal: row.bal,
        app_no_date: row.app_no_date,
        op_no: row.op_no,
        mother_name: row.mother_name,
        consult_unit: consultUnit._id,
        uhid: row.uhid,
        token_no: row.token_no,
        visit_no: row.visit_no,
        last_name: row.last_name,
        guardian_type: guardianType._id,
        guardian_name: row.guardian_name,
        payment_mode: row.payment_mode,
        remarks: row.remarks,
        chq_card_no: row.chq_card_no,
        status: row.status || "active",
        createdAt:  new Date(),
      });

      // Save to MongoDB
      await newPatient.save();
    } catch (err) {
      console.error(`Error processing row: ${err}`);
    }
  }
};
