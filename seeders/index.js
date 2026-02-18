const { default: mongoose } = require("mongoose");
const { createOpdBillingVoucher, createIpdBillingVoucher, createInvestingationVoucher, createRetailSalePosVoucher, createPatientReceiptVoucher, createReceiptVoucher, createRefundVoucher, createConsignmentReceiptVoucher, createGoodReceiptNoteVoucher, createIndentRequisitionFormVoucher, createIndoorBillManagementVoucher } = require("./VoucherSeries");
const {seedOpdTypes,seedAdmissionType,seedRelationMaster,seedDepartment,seedLocation,seedFeeGroup,seedVertical,seedGroup,seedSubGroup,seedDoctorUnit,seedReferral,seedSponsor} = require('./OtherMasters')

const runSeeder = async () => {
  try {
    await createOpdBillingVoucher();
    await createIpdBillingVoucher();
    await createInvestingationVoucher();
    await createRetailSalePosVoucher();
    await createPatientReceiptVoucher();
    await createReceiptVoucher();
    await createRefundVoucher();
    await createConsignmentReceiptVoucher();
    await createGoodReceiptNoteVoucher();
    await createIndentRequisitionFormVoucher();
    await createIndoorBillManagementVoucher();
    await seedOpdTypes();
    await seedAdmissionType();
    await seedRelationMaster();
    await seedDepartment();
    await seedLocation();
    await seedFeeGroup();
    await seedVertical();
    await seedGroup();
    await seedSubGroup();
    await seedDoctorUnit();
    await seedReferral();
    await seedSponsor();
    console.log("***SUCCESSFULLY CREATED SUPER-USER****");
  } catch (err) {
    console.log("***FAILED TO RUN SUPER-USER SEEDER***");
    console.log(err);
  }
};

mongoose
  .connect("mongodb://localhost:27017/hms", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then((data) => {
    console.log(`Db connect ${data.connection.host}`);
    runSeeder().finally(() => mongoose.connection.close());
  });
