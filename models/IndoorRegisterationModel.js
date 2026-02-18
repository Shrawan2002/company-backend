const mongoose = require("mongoose");

const roomChargeTrackerSchema = new mongoose.Schema(
  {
    room_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RoomMaster",
      required: true,
    },
    room_no: String,

    ward_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WardMaster",
      required: true,
    },
    ward_name: String,
    bed_no: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    disc_amt: {
      type: Number,
      required: true,
      default: 0,
    },
    net_amt: {
      type: Number,
      required: true,
      default: function () {
        return this.charge;
      },
    },
    charge: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

const indoorRegisterationSchema = new mongoose.Schema(
  {
    uhid: {
      type: String,
      required: true,
    },
    date: Date,
    adm_type: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "admissiontypes",
    },
    time: String,
    ipd_no: {
      type: String,
      unique: true,
      required: true,
    },
    op_no: {
      type: String,
      required: true,
    },
    ref_no: String,
    id_type: String,
    id_no: String,
    surgery_treatment: String,
    mlc: String,
    mlc_no: String,
    marital: String,
    dom: Date,
    tpa: {
      accidental: String,
      approval_limit: String,
      auth_no: String,
      basic_salary: Number,
      echs_reg_no: String,
      employee_name: String,
      esm: String,
      medical_legal_case: Boolean,
      patient_category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "sponsor",
      },
      patient_detail: Boolean,
      pharmacy_hospital_credit: Boolean,
      rank: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "RankMaster",
      },
      referral_date: Date,
      referral_no: String,
      relation: String,
      stf_code: String,
      service_no: String,
      tpa: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "RankMaster",
      },
      tpa_no: String,
    },
    care_taker: {
      address: String,
      mobile_1: String,
      mobile_2: String,
      name_1: String,
      name_2: String,
      relation_1: String,
      relation_2: String,
    },
    consultant_detail: {
      bed_no: String,
      room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "roomMaster",
      },
      department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
      },
      doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Doctor",
      },
      doctor_unit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DoctorUnit",
      },
      jr_res_doc: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Doctor",
      },
      mother_ipd: String,
      mother_name: String,
      pro_diagnosis: String,
      referred_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ReferralMaster",
      },
      referred_type: String,
      remarks: String,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "deleted"],
      required: true,
    },
    admission_status: {
      type: String,
      enum: ["admit", "discharged", "requested_discharge"],
      default: "admit",
    },
    discharge_date: {
      type: Date,
      default: null,
    },
    final_bill_generated: {
      type: Boolean,
      default: false,
    },
    createdBy: String,
    updatedBy: String,
    organisation: String,
    CreatedByDevice: String,
    updatedByDevice: String,
    roomChargeTracker: [roomChargeTrackerSchema],
    updatedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "indoorRegisteration",
  indoorRegisterationSchema
);
