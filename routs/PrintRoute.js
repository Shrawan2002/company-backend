const express = require("express");
const {
  getOPDBillingPrint,
  getIPDBillingPrint,
  getPatientRegisterationPrint,
  getPatientRegisterationInvoicePrint,
  getIndoorRegisterationPrint,
  getCollectionSummaryPrint,
  getConsultantWiseOpdReportPrint,
  getRegistrationRegisterPrint,
  getDepartmentWiseOpdReportPrint,
  getSponsorWiseOpdReportPrint,
  getOpdPatientLedgerPrint,
  getDuePaymentRegisterReportPrint,
  getIndoorbillmanagementPrint,
  getPatientDischargePrint,
  getDischargeSummaryPrint,
  getLisResultEntryPrint,
  getRecieptVoucherPrint,
  getRefundVoucherPrint,
  getFinalBillPrint,
  getOpdRequisitionPrint,
  getOpdRequisitionProgressReportPrint,
  getRetailSalePosPrint,
  getSchemeAllotmentPrint,
  getDailyInvestigationPrint,
  getIpdActivePatientPrint,
  getAppointmentRegisterPrint,
  getBalanceRegisterReportPrint,
  getBillRegisterReportPrint,
  getCollectionAnalysisPrint,
  getCreditRegisterReportPrint,
  getDiscountRegisterReportPrint,
  getRefundRegisterReportPrint,
  getServiceMasterReportPrint,
  getDoctorMasterReportPrint,
  getSampleCollectionReportPrint,
  getDoctorWiseOpdProcedureReportPrint,
  getServicePackageReportPrint,
  getServiceRegisterReportPrint,
  getConsultantRevenueAnalysisReportPrint,
  getConsultantRevenueAnalysisPrint,
  getGstReportPdfPrint,
  getUserWiseCollectionSummaryPrint,

  expiredStocksinventoryPdfPrint,
  availbleStocksinventoryPdfPrint,
  getProductWiseSaleReport,
  getAllGRNs,
  getAllInvestigationBookings,
  getRadiologyStatusReportPrint,
  getIndoorRegisterationPrint1,
  getIndoorRegisterationLabelPrint,
  getIpdRequisitionProgressReportPrint,
  getIpdRequisitionPrint,
  getIpdAdmissionRegisterPrint,
  getIpdPatientDischargePrint,
  getIndoorCollectionReportPrint,
  getRoomStatusReportPrint,
  getPurchaseOrderPrint,
  getIndentMedicineIssuePrint,
  nearbyexpiringStocksinventoryPdfPrint,
  getAllOpdRequisition,
  getAllDietManagement,
  getAllOtEntryRegister,
  getAllOtScheduleRegister,
  getAllBloodRequestStatus,
  getAllBloodDonorMaster,
  getAllIntakeBlood,
  getDoctorLedgerReportPrint,
  getDoctorLedgerSummaryReportPrint,
  getInvestigationBookingPrint,
  getSponsorWiseIpdReportPrint,
  getRedioServiceAcknowledgementPrint,
  getInvCollectionSummaryPrint,
  getAllPurchaseRequisition,
  getAllPurchaseReturn,
  zeroStockProductPdfPrint,
  getCreditReportPrint,
  getAllStockAdjustmentPrint,
  getProductMasterPrint,
  getProductLedgerPrint,

  
} = require("../controllers/PrintController");
const{getEmployeePayroll} = require("../controllers/AttendenceController")

const router = express.Router();
router.get(
  "/print/hospital/outpatient-management/opd-billing",
  getOPDBillingPrint
);
router.get("/print/hospital/health-checkup/opd-billing", getOPDBillingPrint); 
router.get(
  "/print/hospital/inpatient-management/indoor-service",
  getIPDBillingPrint
);
router.get("/print/hospital/patient-admission", getPatientRegisterationPrint);
router.get(
  "/print/hospital/outpatient-management/patient-registeration",
  getPatientRegisterationPrint
);
router.get(
  "/print/hospital/patient-admission/invoice-print",
  getPatientRegisterationInvoicePrint
);
router.get(
  "/print/hospital/patient-admission/emergency-print",
  getPatientRegisterationInvoicePrint
);
router.get(
  "/print/hospital/outpatient-management/patient-registeration/emergency-print",
  getPatientRegisterationInvoicePrint
);

router.get(
  "/print/hospital/outpatient-management/patient-registeration/invoice-print",
  getPatientRegisterationInvoicePrint
);
router.get(
  "/print/hospital/inpatient-management/indoor-registeration",
  getIndoorRegisterationPrint
);

router.get(
  "/print/hospital/inpatient-management/indoor-registeration/print1",
  getIndoorRegisterationPrint1
);

router.get(
  "/print/hospital/inpatient-management/indoor-registeration/label",
  getIndoorRegisterationLabelPrint
);

router.get(
  "/print/hospital/outpatient-management/collection-summary",
  getCollectionSummaryPrint
);
router.get(
  "/print/hospital/outpatient-management/collection-summary/ref-by-collection",
  getCollectionSummaryPrint
);
router.get(
  "/print/hospital/outpatient-management/collection-summary/user-wise",
  getUserWiseCollectionSummaryPrint
);
router.get(
  "/print/hospital/patient-admission/collection-summary",
  getCollectionSummaryPrint
);

router.get(
  "/print/hospital/patient-admission/collection-summary/ref-by-collection",
  getCollectionSummaryPrint
);


router.get(
  "/print/hospital/outpatient-management/consultant-wise-opd",
  getConsultantWiseOpdReportPrint
);

router.get(
  "/print/hospital/outpatient-management/department-wise-opd",
  getDepartmentWiseOpdReportPrint
);

router.get(
  "/print/hospital/outpatient-management/sponsor-wise-opd",
  getSponsorWiseOpdReportPrint
);

router.get(
  "/print/hospital/outpatient-management/registration-register",
  getRegistrationRegisterPrint
);
router.get(
  "/print/hospital/outpatient-management/opd-patient-ledger",
  getOpdPatientLedgerPrint
);
router.get(
  "/print/hospital/outpatient-management/due-payment-register",
  getDuePaymentRegisterReportPrint
);

router.get(
  "/print/hospital/inpatient-management/indoor-billing-management/detail",
  getIndoorbillmanagementPrint
);

router.get(
  "/print/hospital/inpatient-management/indoor-billing-management/detail1",
  getIndoorbillmanagementPrint
);


router.get(
  "/print/hospital/inpatient-management/indoor-billing-management/summary",
  getIndoorbillmanagementPrint
);

router.get(
  "/print/hospital/inpatient-management/indoor-billing-management/summary1",
  getIndoorbillmanagementPrint
);

router.get(
  "/print/hospital/inpatient-management/indoor-billing-management/summary2",
  getIndoorbillmanagementPrint
);


router.get(
  "/print/hospital/inpatient-management/patient-discharge",
  getPatientDischargePrint
);

router.get(
  "/print/hospital/inpatient-management/discharge-summary",
  getDischargeSummaryPrint
);

router.get(
  "/print/hospital/doctor-management/discharge-summary",
  getDischargeSummaryPrint
);

router.get("/print/hospital/laboratory/result-entry", getLisResultEntryPrint);
router.get(
  "/print/hospital/laboratory/result-entry/print1",
  getLisResultEntryPrint
);

router.get(
  "/print/hospital/inpatient-management/receipt-voucher",
  getRecieptVoucherPrint
);

router.get(
  "/print/hospital/inpatient-management/payment-refund-voucher",
  getRefundVoucherPrint
);

router.get(
  "/print/hospital/doctor-management/opd-requisition",
  getOpdRequisitionPrint
);

router.get(
  "/print/hospital/doctor-management/ipd-requisition",
  getIpdRequisitionPrint
);

router.get(
  "/print/hospital/doctor-management/ipd-requisition/ProgressReport",
  getIpdRequisitionProgressReportPrint
);

router.get(
  "/print/hospital/opd-clinical-management/opd-requisition",
  getOpdRequisitionPrint
);

router.get("/print/hospital/emr/opd-requisition", getOpdRequisitionPrint);

router.get(
  "/print/hospital/emr/opd-requisition/ProgressReport",
  getOpdRequisitionProgressReportPrint
);

router.get("/print/hospital/inventory/retail-sale-pos", getRetailSalePosPrint);

router.get(
  "/print/hospital/outpatient-management/scheme-allotment",
  getSchemeAllotmentPrint
);

router.get(
  "/print/hospital/laboratory/daily-investigation-report",
  getDailyInvestigationPrint
);

router.get(
  "/print/hospital/inpatient-management/active-patient-reports",
  getIpdActivePatientPrint
);

router.get(
  "/print/hospital/inpatient-management/ipd-admission-register-reports",
  getIpdAdmissionRegisterPrint
);

router.get(
  "/print/hospital/outpatient-management/appointment-register-report",
  getAppointmentRegisterPrint
);

router.get(
  "/print/hospital/inpatient-management/balance-register-report",
  getBalanceRegisterReportPrint
);

router.get(
  "/print/hospital/inpatient-management/bill-register-report",
  getBillRegisterReportPrint
);

router.get(
  "/print/hospital/inpatient-management/collection-analysis-report",
  getCollectionAnalysisPrint
);

router.get(
  "/print/hospital/inpatient-management/credit-register-report",
  getCreditRegisterReportPrint
);

router.get(
  "/print/hospital/inpatient-management/discount-register-report",
  getDiscountRegisterReportPrint
);

router.get(
  "/print/hospital/outpatient-management/service-master-report",
  getServiceMasterReportPrint
);

router.get(
  "/print/hospital/outpatient-management/doctor-master-report",
  getDoctorMasterReportPrint
);

router.get(
  "/print/hospital/laboratory/sample-collection-report",
  getSampleCollectionReportPrint
);

router.get(
  "/print/hospital/outpatient-management/doctor-wise-opd-procedure-reports",
  getDoctorWiseOpdProcedureReportPrint
);

router.get(
  "/print/hospital/outpatient-management/service-package-report",
  getServicePackageReportPrint
);

router.get(
  "/print/hospital/inpatient-management/service-register-report",
  getServiceRegisterReportPrint
);

router.get(
  "/print/hospital/inpatient-management/consultant-revenue-analysis-report",
  getConsultantRevenueAnalysisPrint
);

router.get("/print/hospital/tally/gst-report", getGstReportPdfPrint);
router.get("/print/hospital/inventory/gst-report", getGstReportPdfPrint);

router.get(
  "/print/hospital/patient-admission/collection-summary/user-wise",
  getUserWiseCollectionSummaryPrint
);

router.get(
  "/print/hospital/inpatient-management/collection-summary",
  getCollectionSummaryPrint
);

router.get(
  "/print/hospital/inpatient-management/collection-summary/user-wise",
  getUserWiseCollectionSummaryPrint
);

router.get(
  "/print/hospital/inventory/batch-wise-expired-item",
  expiredStocksinventoryPdfPrint
);
router.get(
  "/print/hospital/inventory/batch-wise-near-expiring-item",
  nearbyexpiringStocksinventoryPdfPrint
);
// router.get(
//   "/print/hospital/inventory/stock-status",
//   availbleStocksinventoryPdfPrint
// );

router.get(
  "/print/hospital/inventory/item-wise-sale-reort-register",
  getProductWiseSaleReport
);

// router.get("/print/hospital/inventory/grn-report", getAllGRNs);
router.get(
  "/print/hospital/laboratory/Uhid-IPD-No-Wise-report",
  getAllInvestigationBookings
);

router.get("/print/hospital/inventory/product-master-report", getProductMasterPrint);
router.get("/print/hospital/inventory/product-master-report-excel", getProductMasterPrint);
// router.get("/print/hospital/inventory/product-ledger", getProductLedgerPrint);
router.get("/print/hospital/inventory/product-tracking-report", getAllGRNs);
router.get("/print/hospital/inventory/purchase-requisition-report", getAllPurchaseRequisition);
router.get("/print/hospital/inventory/purchase-order-report", getAllGRNs);
router.get("/print/hospital/inventory/purchase-summary", getAllGRNs);
router.get("/print/hospital/inventory/purchase-return-report", getAllPurchaseReturn);
router.get(
  "/print/hospital/inventory/stock-transfer-request-report",
  getAllGRNs
);
router.get("/print/hospital/inventory/stock-transfer-report", getAllGRNs);
router.get(
  "/print/hospital/inventory/stock-transfer-accept-report",
  getAllGRNs
);
router.get("/print/hospital/inventory/stock-transfer-form", getAllGRNs);
router.get("/print/hospital/inventory/stock-adjutment-report", getAllStockAdjustmentPrint);
router.get("/print/hospital/inventory/warehouse-report", getAllGRNs);
router.get("/print/hospital/inventory/batch-wise-item-transaction", getAllGRNs);
router.get("/print/hospital/inventory/location-wise-stock-summary", getAllGRNs);
router.get(
  "/print/hospital/inventory/monthly-stock-movement-analysis",
  getAllGRNs
);
router.get("/print/hospital/inventory/update-batch-no", getAllGRNs);
router.get(
  "/print/hospital/radiology/radiology-status-report",
  getRadiologyStatusReportPrint
);

router.get(
  "/print/hospital/inpatient-management/refund-register",
  getRefundRegisterReportPrint
);

router.get(
  "/print/hospital/inpatient-management/ipd-discharge-register",
  getIpdPatientDischargePrint
);

router.get(
  "/print/hospital/inpatient-management/sponsor-wise-ipd-report",
  getSponsorWiseIpdReportPrint
);

router.get(
  "/print/hospital/inpatient-management/indoor-collection-register",
  getIndoorCollectionReportPrint
);

router.get(
  "/print/hospital/nurse-module/room-status-report",
  getRoomStatusReportPrint
);
router.get("/print/hospital/inventory/purchase-order", getPurchaseOrderPrint);

router.get(
  "/print/hospital/inventory/indent-medicine-issue",
  getIndentMedicineIssuePrint
);

router.get(
  "/print/hospital/outpatient-management/opd-vital-report",
  getAllOpdRequisition
);

router.get(
  "/print/hospital/diet-management/diet-report",
  getAllDietManagement
);

router.get(
  "/print/hospital/hr-management/generate-salary-slip",
  getEmployeePayroll
);

router.get(
  "/print/hospital/ot/ot-schedule-register",
  getAllOtScheduleRegister
);

router.get(
  "/print/hospital/ot/ot-entry-register",
  getAllOtEntryRegister
);

router.get(
  "/print/hospital/blood-bank/blood-request-status-report",
  getAllBloodRequestStatus
);

router.get(
  "/print/hospital/blood-bank/donor-master-report",
  getAllBloodDonorMaster
);

router.get(
  "/print/hospital/blood-bank/intake-blood-report",
  getAllIntakeBlood
);

router.get(
  "/print/hospital/inpatient-management/doctor-ledger",
  getDoctorLedgerReportPrint
);
router.get(
  "/print/hospital/inpatient-management/doctor-ledger/summary",
  getDoctorLedgerSummaryReportPrint
);

router.get(
  "/print/hospital/mis-report/collection-summary",
  getCollectionSummaryPrint
);
router.get(
  "/print/hospital/mis-report/consultant-revenue-analysis-report",
  getConsultantRevenueAnalysisPrint
);
router.get(
  "/print/hospital/mis-report/service-register-report",
  getServiceRegisterReportPrint
);
router.get(
  "/print/hospital/mis-report/refund-register",
  getRefundRegisterReportPrint
);
router.get(
  "/print/hospital/mis-report/credit-register-report",
  getCreditRegisterReportPrint
);
router.get(
  "/print/hospital/mis-report/balance-register-report",
  getBalanceRegisterReportPrint
);
router.get(
  "/print/hospital/mis-report/discount-register-report",
  getDiscountRegisterReportPrint
);
router.get(
  "/print/hospital/mis-report/collection-analysis-report",
  getCollectionAnalysisPrint
);
router.get(
  "/print/hospital/mis-report/doctor-ledger",
  getDoctorLedgerReportPrint
);
router.get(
  "/print/hospital/mis-report/indoor-collection-register",
  getIndoorCollectionReportPrint
);

router.get(
  "/print/hospital/doctor-management/doctor-ledger-report",
  getDoctorLedgerReportPrint
);
router.get(
  "/print/hospital/outpatient-management/doctor-ledger-report",
  getDoctorLedgerReportPrint
);
router.get(
  "/print/hospital/mis-report/collection-summary/user-wise",
  getUserWiseCollectionSummaryPrint
);

router.get(
  "/print/hospital/laboratory/investigation-booking",
  getInvestigationBookingPrint
);
router.get(
  "/print/hospital/radiology/radiology-service-acknowledgement",
  getRedioServiceAcknowledgementPrint
);

router.get(
  "/print/hospital/inventory/collection-summary",
  getInvCollectionSummaryPrint
);

router.get(
  "/print/hospital/inventory/zero-stock-report",
  zeroStockProductPdfPrint
);

router.get(
  "/print/hospital/inventory/credit-report",
  getCreditReportPrint
);

module.exports = router;
