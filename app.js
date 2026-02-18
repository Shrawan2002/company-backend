const express = require("express");
const app = express();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const axios = require("axios");
require("dotenv").config();
// Define your CORS options
const corsOptions = {
  origin: "*",
  // optionsSuccessStatus: 200 // some legacy browsers (IE11, various SmartTVs) choke on 204
};

app.use(express.json());
app.use("/uploads", cors(corsOptions), express.static("uploads"));
// Use CORS middleware with options
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// const CategoryMasterRoute = require("./routs/CategoryMasterRoute");
const TestMainGroupRoute = require("./routs/TestMainGroupRoute");
const OutSourceLabRoute = require("./routs/OutSourceLabRoute");
const DiscountMasterRoute = require("./routs/DiscountMasterRoute");
const SpecimenMasterRoute = require("./routs/SpecimenMasterRoute");
const DiscountAuthorityRoute = require("./routs/DiscountAuthorityRoute");
const GroupRoute = require("./routs/GroupRoute");
const OpdTypeRoute = require("./routs/OpdTypeRoute");
const AdminTypeRoute = require("./routs/AdminUserRoute");
const departmentRoute = require("./routs/DepartmentRoute");
// const demoCrudRoute = require("./routs/DemoCrudRoute");
const schemeRoute = require("./routs/SchemeRoute");
const ServiceRoute = require("./routs/ServiceRoute");
const PatientTypeRoute = require("./routs/PatientTypeRoute");
const SpecialityRoute = require("./routs/SpecialityRoute");
const VerticalRoute = require("./routs/VerticalRoute");
const FlutypeRoute = require("./routs/FlutypeRoute");
const OpdPatientRoute = require("./routs/OpdPatientRoute");
const SponsorRoute = require("./routs/SponsorRoute");
const ReferalRoute = require("./routs/ReferalRoute");
const ReasonMasterRoute = require("./routs/ReasonMasterRoute");
const RelationRoute = require("./routs/RelationRoute");
const SubGroupRoute = require("./routs/SubGroupRoute");
const RoomMasterRoute = require("./routs/RoomMasterRoute");
const WardRoute = require("./routs/WardMasterRoute");
const FloorMasterRoute = require("./routs/FloorMasterRoute");
const NursingStationRoute = require("./routs/NursingStationRoute");
const DepartmentUnitMasterRoute = require("./routs/DepartmentUnitMasterRoute");
const DepartmentUnitHeadRoute = require("./routs/DepartmentUnitHeadRoute");
const PaymentRoute = require("./routs/PaymentRoute");
const OpdBillingRoute = require("./routs/OpdBillingRoute");
const {
  getDoctorLedgerReportPrint,
  generateHtmlContent,
  getTodaysBillingTotal,
} = require("./report/getDoctorLedgerReport");

const DiscountRoute = require("./routs/DiscountRoute");
const LocationMasterRoute = require("./routs/LocationMasterRoute");
const FeeGroupMasterRoute = require("./routs/FeeGroupMasterRoute");
const DoctorUnitMasterRoute = require("./routs/DoctorUnitRoute");
const DoctorRoute = require("./routs/DoctorRoute");
const MedicalEmergencyRoute = require("./routs/MedicalEmergencyRoute");
const RankMasterRoute = require("./routs/RankMasterRoute");
const ControlUnitMasterRoute = require("./routs/ControlUnitMasterRoute");
const SchemeAllotmentRoute = require("./routs/SchemeAllotmentRoute");
const PatientRegisterationRoute = require("./routs/PatientRegisterationRoute");
const WardCategoryMasterRoute = require("./routs/WardCategoryMasterRoute");
const IndoorRegisterationRoute = require("./routs/IndoorRegisterationRoute");
const IndoorServiceRoute = require("./routs/IndoorServiceRoute");
const FinalBillRoute = require("./routs/FinalBillRoute");
const EmrMainGroupRoute = require("./routs/EmrMainGroupRoute");
const ReceiptVoucherRoute = require("./routs/ReceiptVoucherRoute");
const PaymentRefundVoucherRoute = require("./routs/PaymentRefundVoucherRoute");
const UserRoute = require("./routs/UserRoute");
const RoleMaster = require("./routs/RoleMasterRoute");
const DoctorFeeSetup = require("./routs/DoctorFeeSetupRoute");
const UserManagementRoute = require("./routs/UserManagementRoute");
const PrintRoute = require("./routs/PrintRoute");
const DiagnosisRoute = require("./routs/DiagnosisRoute");
const StateRoute = require("./routs/StateMasterRoute");
const CityRoute = require("./routs/CityMasterRoute");
const ConsultantTransfer = require("./routs/ConsultantTransferRoute");
const TestMainGroupMasterRoute = require("./routs/TestMainGroupMasterRoute");
const TesSubGroupMasterRoute = require("./routs/TestSubGroupMasterRoute");
const LisCategory = require("./routs/LisCategoryMasterRoute");
const LisReason = require("./routs/LisReasonMasterRoute");
const LisRemarks = require("./routs/LisRemarksRoute");
const cronJob = require("./utils/cronJob");
const LisMachineMasterRoute = require("./routs/LisMachineMasterRoute");
const LisSensitivityMasterRoute = require("./routs/LisSensitivityMasterRoute");
const LisAntimicrobials = require("./routs/LisAntimicrobialsRoute");
const LisDiscountMasterRoute = require("./routs/lisDiscountMasterRoute");
const LisReferral = require("./routs/LisReferralMasterRoute");
const LabAuthorityDoctorMaster = require("./routs/LabAuthorityDoctorMasterRoute");
const LisTestItemMaster = require("./routs/LisTestItemMasterRoute");
const LisTestMaster = require("./routs/LisTestMasterRoute");
const LisInvestigationBooking = require("./routs/lisInvestigationBookingRoute");
const LisSampleCollection = require("./routs/LisSampleCollectionRoute");
const PatientDischarge = require("./routs/PatientDischargeRoute");
const DischargeSummary = require("./routs/DischargeSummaryRoute");
const LisResultEntry = require("./routs/LisResultEntryRoute");
const PrintLayout = require("./routs/PrintLayoutRoute");
const OpdRequisition = require("./routs/OpdRequisitionRoute");
const PharmacyManufacturer = require("./routs/PharmacyManufacturerDetailsRoute");
const PharmacyProductCategory = require("./routs/PharmacyProductCategoryRoute");
const PharmacyGroupRoute = require("./routs/PharmacyGroupRoute");
const PharmacySubGroup = require("./routs/PharmacySubGroupRoute");
const PharmacyMarketedBy = require("./routs/PharmacyMarketedByRoute");
const PharmacyTheraPeutic = require("./routs/TherapeuticCifRoute");
const PharmacyProductStorage = require("./routs/PharmacyProductStorageRoute");
const PharmacyRouteDetails = require("./routs/PharmacyRouteDetails");
const UqcMaster = require("./routs/UqcMasterRoute");
const PurchaseUom = require("./routs/PurchaseUomRoute");
const Generic = require("./routs/GenericRoute");
const TaxCategory = require("./routs/TaxCategoryRoute");
const ProductMaster = require("./routs/PharmacyProductMasterRoute");
const Warehouse = require("./routs/PharmacyWarehouseRoute");
const ConsignmentReceipt = require("./routs/ConsignmentReceiptRoute");
const GRN = require("./routs/GoodReceiptNoteRoute");
const ConsignmentReturn = require("./routs/ConsignmentReturnRoute");
const PurchaseReturn = require("./routs/PurchaseReturnRoute");
const StockMaster = require("./routs/StockMasterRoute");
const RetailSalePOS = require("./routs/RetailSalePosRoute");
const RetailSaleReturn = require("./routs/RetailSaleReturnRoute");
const LisTemplateMaster = require("./routs/LisTemplateMasterRoute");
const FrequencyMaster = require("./routs/FrequencyMasterRoute");
const DoseMaster = require("./routs/DoseMasterRoute");
const AccountGroup = require("./routs/AccountGroupRoute");
const AccountLedger = require("./routs/AccountLedgerRoute");
const Appointment = require("./routs/AppointmentRoute");
const DiscountAuthority = require("./routs/LisDiscountAuthorityRoute");
const DischargeMode = require("./routs/DischargeModeRoute");
const RoomTransfer = require("./routs/RoomTransferRoute");
const AccountGroups = require("./routs/AccountGroupsRoute");
const PayTerms = require("./routs/PayTermsRoute");
const Indentrequisition = require("./routs/IndentRequisitionRoute");
const RadiologyTemplateMaster = require("./routs/RadiologyTemplateMasterRoute");
const RadiologyRoomMaster = require("./routs/RadiologyRoomMasterRoute");
const RadiologyAuhtorityDoctor = require("./routs/RadiologyAuthorityDoctorMasterRoute");
const RadiologyDiagnosismaster = require("./routs/RadiologyDiagnosisMasterRoute");
const RadiologyServiceAcknowledge = require("./routs/ServiceAcknowledgementRoute");
const RadiologyProcedureReport = require("./routs/RadiologyProcedureReportRoute");
const IndentMedicineIssue = require("./routs/IndentMedicineIssueRoute");
const IndoorMedicineReturn = require("./routs/IndoorMedicineReturnRoute");
const RoomCleaningStatus = require("./routs/RoomCleaningStatusRoute");
const TrayAssemble = require("./routs/TrayAssembleRpute");
const TrayRequest = require("./routs/CssdTrayRequestRoute");
const AnaesthesiaMaster = require("./routs/AnaesthesiaMasterRoute");
const EquipmentTypeMaster = require("./routs/EquimentTypeRoute");
const EquipmentMaster = require("./routs/EquipmentMasterRoute");
const OperationTheatre = require("./routs/OperationTheatreRoute");
const RegionMaster = require("./routs/RegionMasterRoute");
const OtNotes = require("./routs/OtnotesRoute");
const InvPatientReceiptVoucher = require("./routs/InvPatientReceiptVoucherRoute");
const OtSchedule = require("./routs/OtScheduleRoute");
const OtEntry = require("./routs/OtEntryRoute");
const DiagnosisGroup = require("./routs/DiagnosisGroupMasterRoute");
const DiagnosisSubGroup = require("./routs/DiagnosisSubGroupRoute");
const MrdDiagnosis = require("./routs/MrdDiagnosisMasterRoute");
const IcpGroupMaster = require("./routs/IcpGroupMasterRoute");
const IcpSubGroupMaster = require("./routs/IcpSubgroupMasterRoute");
const IcpDiagnosisMaster = require("./routs/ICPDiagnosisMasterRoute");
const ZoneMaster = require("./routs/ZoneMasterRoute");
const BinMaster = require("./routs/BinMasterRoute");
const MlcTypeMaster = require("./routs/MlcTypeRoute");
const JuniorResidentMaster = require("./routs/JuniorResidentMasterRoute");
const DeficiencyChecklistMaster = require("./routs/DeficiencyCheckListRoute");
const ComponentMaster = require("./routs/ComponentMasterRoute");
const UnitMaster = require("./routs/UnitMasterRoute");
const BloodBankGroup = require("./routs/BloodBankGroupRoute");
const BloodBankMaster = require("./routs/BloodBankMasterRoute");
const BloodTypeMaster = require("./routs/BloodBankTypeMasterRoute");
const DeficiencyChecklists = require("./routs/DeficiencyChecklistsRoute");
const StoreProductMaster = require("./routs/StoreProductMasterRoute");
const StoreGoodReceiptNotes = require("./routs/StoreGoodReceiptNoteRoute");
const StoreConsignmentReceipt = require("./routs/StoreConsignmentReceiptRoute");
const StoreStockMaster = require("./routs/StoreStockMasterRoute");
const LabPriceListMasterRoute = require("./routs/LabPriceListMasterRoute");
const StoreConsignmentReturn = require("./routs/StoreConsignmentReturnRoute");
const StorePurchaseReturn = require("./routs/StorePurchaseReturnRoute");
const WarehouseStockTransferRequest = require("./routs/WarehouseStockTransferRequest");
const VoucherSeriesSetUp = require("./routs/VoucherSeriesSetupRoute");
const PriceListMaster = require("./routs/PriceListMasterRoute");
const IpdRequisition = require("./routs/IpdRequisitionRoute");
const printOptionsRoutes = require("./routs/printOptionsRoutes");
const AppUserRoutes = require("./routs/AppUserRoutes");
const PurchaseOrder = require("./routs/PurchaseOrderRoute");
const PurchaseOrderTerms = require("./routs/PurchaseOrderTermsRoute");
const StockTransferVoucher = require("./routs/StockTransferVoucherRoute");
const DietManagement = require("./routs/DietManagementRoute");
const Attendance = require("./routs/AttendanceRoute");
const BloodBankIntake = require("./routs/BloodIntakeRoute");
const BloodRequest = require("./routs/BloodRequestRoute");
const DonorMaster = require("./routs/DonorMasterRoute");
const NurseBloodRequest = require("./routs/NurseBloodRequestRoute");
const IvfPatientHistory = require("./routs/IvfPatientHistoryRoute");
const IvfTreatement = require("./routs/IvfTreatementRoute");
const AdmissionTypeMaster = require("./routs/AdmissionTypeMasterRoute");
const StorePurchaseOrder = require("./routs/StorePurchaseOrderRoute");
const StoreManufacturerDetails = require("./routs/StoreManufacturerDetailsRoute");
const StoreProductCategory = require("./routs/StoreProductCategoryRoute");
const StoreProductGroup = require("./routs/StoreProductGroupRoute");
const StoreProductSubGroup = require("./routs/StoreProductSubGroupRoute");
const StoreMarketedBy = require("./routs/StoreMarketedByRoute");
const StorePurchaseUom = require("./routs/StorePurchaseUomRoute");
const StoreUqcMaster = require("./routs/StoreUqcRoute");
const StoreTaxCategory = require("./routs/StoreTaxCategoryRoute");
const LicenceRegistrationRoute = require("./routs/LicenceRegistrationRoute");
const ArtificialDepartmentServiceRoute = require("./routs/ArtificialDepartmentServiceRoute");
const RadiologyServiceBookingRoute = require("./routs/RadiologyServiceBookingRoute");
const DischargeSummaryTemplateMaster = require("./routs/DischargeSummaryTemplateMasterRoute");
const otPatientTransferRoute = require("./routs/OtPatientTransferRoute");
const userWiseDoctorMappingRoute = require("./routs/UserWiseDoctorMappingRoute");
const LabUserAuthorityMaster = require("./routs/LabUserAuthorityMasterRoute");
const UserWiseWarehouseMapping = require("./routs/UserWiseWarehouseMappingRoute");
const StockTransferVoucherAccept = require("./routs/StockTransferVoucherAcceptRoute");
const ExpenseHeadMaster = require("./routs/ExpenseHeadMasterRoute");
const EchsReferral = require("./routs/EchsReferralRoute");
const VisitTypeMaster = require("./routs/VisitTypeMasterRoute");
const StockAdjustment = require("./routs/StockAdjustmentRoute");
const PurchaseRequisition = require("./routs/PurchaseRequisitionRoute")
const UpdateBatchRate = require("./routs/UpdateBatchRateRoute")
const TpaClaimAmount = require("./routs/TpaClaimAmountRoute")
const StockStatusPrintRoute = require("./routs/StockStatusReportPrintRoute")
const GrnReportRoute = require("./routs/GrnReportRoute")
const ProductLedgerPrintRoute = require("./routs/ProductLedgerPrintRoute")
const DashboardRoute = require("./routs/DashboardRoute")
const CancelIpdIndentRoute = require("./routs/IpdIndentCancelRoute")
const PatientWiseConsumption = require("./routs/PatientWiseConsumptionRoute")
const ExpenseEntry = require("./routs/ExpenseEntryRoute")
const AuthorityMaster = require("./routs/AuthorityMasterRoute")
const PartialCancellation = require("./routs/PartialCancellationRoute")
const WardWiseConsultantVisitCharges = require("./routs/WardWiseConsultantVisitChargesRoute")
const ConsultantVisiting = require("./routs/ConsultantVisitingRoute")
const LisUnitRoutes = require("./routs/LisUnitRoutes");
const tubeTypeRoutes = require('./routs/LisTubeTypeRoutes');


app.use("/api/v1", VisitTypeMaster);
app.use("/api/v1", ExpenseHeadMaster);
app.use("/api/v1", LisUnitRoutes);
app.use('/api/v1', tubeTypeRoutes);
// app.use("/api/v1", demoCrudRoute);
// app.use("/api/v1", CategoryMasterRoute);
app.use("/api/v1", LicenceRegistrationRoute);
app.use("/api/v1", TestMainGroupRoute);
app.use("/api/v1", OutSourceLabRoute);
app.use("/api/v1", DiscountMasterRoute);
app.use("/api/v1", SpecimenMasterRoute);
app.use("/api/v1", DiscountAuthorityRoute);
app.use("/api/v1", GroupRoute);
app.use("/api/v1", OpdTypeRoute);
app.use("/api/v1/", AdminTypeRoute);
app.use("/api/v1", departmentRoute);
app.use("/api/v1", schemeRoute);
app.use("/api/v1", ServiceRoute);
app.use("/api/v1", PatientTypeRoute);
app.use("/api/v1", SpecialityRoute);
app.use("/api/v1", VerticalRoute);
app.use("/api/v1", FlutypeRoute);
app.use("/api/v1", OpdPatientRoute);
app.use("/api/v1", SponsorRoute);
app.use("/api/v1", ReferalRoute);
app.use("/api/v1", ReasonMasterRoute);
app.use("/api/v1", RelationRoute);
app.use("/api/v1", SubGroupRoute);
app.use("/api/v1", RoomMasterRoute);
app.use("/api/v1", WardRoute);
app.use("/api/v1", FloorMasterRoute);
app.use("/api/v1", NursingStationRoute);
app.use("/api/v1", DepartmentUnitMasterRoute);
app.use("/api/v1", DepartmentUnitHeadRoute);
app.use("/api/v1", PaymentRoute);
app.use("/api/v1", OpdBillingRoute);
app.use("/api/v1", DiscountRoute);
app.use("/api/v1", LocationMasterRoute);
app.use("/api/v1", FeeGroupMasterRoute);
app.use("/api/v1", DoctorUnitMasterRoute);
app.use("/api/v1", DoctorRoute);
app.use("/api/v1", MedicalEmergencyRoute);
app.use("/api/v1", RankMasterRoute);
app.use("/api/v1", ControlUnitMasterRoute);
app.use("/api/v1", SchemeAllotmentRoute);
app.use("/api/v1", PatientRegisterationRoute);
app.use("/api/v1", WardCategoryMasterRoute);
app.use("/api/v1", IndoorRegisterationRoute);
app.use("/api/v1", IndoorServiceRoute);
app.use("/api/v1", FinalBillRoute);
app.use("/api/v1", EmrMainGroupRoute);
app.use("/api/v1", ReceiptVoucherRoute);
app.use("/api/v1", PaymentRefundVoucherRoute);
app.use("/api/v1", RoleMaster);
app.use("/api/v1", UserRoute);
app.use("/api/v1", DoctorFeeSetup);
app.use("/api/v1", UserManagementRoute);
app.use("/api/v1", PrintRoute);
app.use("/api/v1", DiagnosisRoute);
app.use("/api/v1", StateRoute);
app.use("/api/v1", CityRoute);
app.use("/api/v1", ConsultantTransfer);
app.use("/api/v1", TestMainGroupMasterRoute);
app.use("/api/v1", TesSubGroupMasterRoute);
app.use("/api/v1", LisCategory);
app.use("/api/v1", LisReason);
app.use("/api/v1", LisRemarks);
app.use("/api/v1", LisMachineMasterRoute);
app.use("/api/v1", LisSensitivityMasterRoute);
app.use("/api/v1", LisAntimicrobials);
app.use("/api/v1", LisDiscountMasterRoute);
app.use("/api/v1", LisReferral);
app.use("/api/v1", LabAuthorityDoctorMaster);
app.use("/api/v1", LisTestItemMaster);
app.use("/api/v1", LisTestMaster);
app.use("/api/v1", LisInvestigationBooking);
app.use("/api/v1", LisSampleCollection);
app.use("/api/v1", PatientDischarge);
app.use("/api/v1", DischargeSummary);
app.use("/api/v1", LisResultEntry);
app.use("/api/v1", PrintLayout);
app.use("/api/v1", OpdRequisition);
app.use("/api/v1", PharmacyManufacturer);
app.use("/api/v1", PharmacyProductCategory);
app.use("/api/v1", PharmacyGroupRoute);
app.use("/api/v1", PharmacySubGroup);
app.use("/api/v1", PharmacyMarketedBy);
app.use("/api/v1", PharmacyTheraPeutic);
app.use("/api/v1", PharmacyProductStorage);
app.use("/api/v1", PharmacyRouteDetails);
app.use("/api/v1", UqcMaster);
app.use("/api/v1", PurchaseUom);
app.use("/api/v1", Generic);
app.use("/api/v1", TaxCategory);
app.use("/api/v1", ProductMaster);
app.use("/api/v1", Warehouse);
app.use("/api/v1", ConsignmentReceipt);
app.use("/api/v1", GRN);
app.use("/api/v1", ConsignmentReturn);
app.use("/api/v1", PurchaseReturn);
app.use("/api/v1", StockMaster);
app.use("/api/v1", RetailSalePOS);
app.use("/api/v1", RetailSaleReturn);
app.use("/api/v1", LisTemplateMaster);
app.use("/api/v1", FrequencyMaster);
app.use("/api/v1", DoseMaster);
app.use("/api/v1", AccountGroup);
app.use("/api/v1", AccountLedger);
app.use("/api/v1", Appointment);
app.use("/api/v1", DiscountAuthority);
app.use("/api/v1", DischargeMode);
app.use("/api/v1", RoomTransfer);
app.use("/api/v1", AccountGroups);
app.use("/api/v1", PayTerms);
app.use("/api/v1", Indentrequisition);
app.use("/api/v1", RadiologyTemplateMaster);
app.use("/api/v1", RadiologyRoomMaster);
app.use("/api/v1", RadiologyAuhtorityDoctor);
app.use("/api/v1", RadiologyDiagnosismaster);
app.use("/api/v1", RadiologyServiceAcknowledge);
app.use("/api/v1", RadiologyProcedureReport);
app.use("/api/v1", IndentMedicineIssue);
app.use("/api/v1", IndoorMedicineReturn);
app.use("/api/v1", RoomCleaningStatus);
app.use("/api/v1", TrayAssemble);
app.use("/api/v1", TrayRequest);
app.use("/api/v1", AnaesthesiaMaster);
app.use("/api/v1", EquipmentTypeMaster);
app.use("/api/v1", EquipmentMaster);
app.use("/api/v1", OperationTheatre);
app.use("/api/v1", RegionMaster);
app.use("/api/v1", OtNotes);
app.use("/api/v1", InvPatientReceiptVoucher);
app.use("/api/v1", OtSchedule);
app.use("/api/v1", OtEntry);
app.use("/api/v1", LabPriceListMasterRoute);
app.use("/api/v1", DiagnosisGroup);
app.use("/api/v1", DiagnosisSubGroup);
app.use("/api/v1", MrdDiagnosis);
app.use("/api/v1", IcpGroupMaster);
app.use("/api/v1", IcpSubGroupMaster);
app.use("/api/v1", IcpDiagnosisMaster);
app.use("/api/v1", ZoneMaster);
app.use("/api/v1", BinMaster);
app.use("/api/v1", MlcTypeMaster);
app.use("/api/v1", JuniorResidentMaster);
app.use("/api/v1", DeficiencyChecklistMaster);
app.use("/api/v1", ComponentMaster);
app.use("/api/v1", UnitMaster);
app.use("/api/v1", BloodBankGroup);
app.use("/api/v1", BloodBankMaster);
app.use("/api/v1", BloodTypeMaster);
app.use("/api/v1", DeficiencyChecklists);
app.use("/api/v1", StoreProductMaster);
app.use("/api/v1", StoreGoodReceiptNotes);
app.use("/api/v1", StoreConsignmentReceipt);
app.use("/api/v1", StoreStockMaster);
app.use("/api/v1", StoreConsignmentReturn);
app.use("/api/v1", StorePurchaseReturn);
app.use("/api/v1", WarehouseStockTransferRequest);
app.use("/api/v1", VoucherSeriesSetUp);
app.use("/api/v1", PriceListMaster);
app.use("/api/v1", IpdRequisition);
app.use("/api/v1", PurchaseOrder);
app.use("/api/v1", PurchaseOrderTerms);
app.use("/api/v1", StockTransferVoucher);
app.use("/api/v1", DietManagement);
app.use("/api/v1", Attendance);
app.use("/api/v1", BloodBankIntake);
app.use("/api/v1", BloodRequest);
app.use("/api/v1", DonorMaster);
app.use("/api/v1", NurseBloodRequest);
app.use("/api/v1", IvfPatientHistory);
app.use("/api/v1", IvfTreatement);
app.use("/api/v1", AdmissionTypeMaster);
app.use("/api/v1", StorePurchaseOrder);
app.use("/api/v1", StoreManufacturerDetails);
app.use("/api/v1", StoreProductCategory);
app.use("/api/v1", StoreProductGroup);
app.use("/api/v1", StoreProductSubGroup);
app.use("/api/v1", StoreMarketedBy);
app.use("/api/v1", StorePurchaseUom);
app.use("/api/v1", StoreUqcMaster);
app.use("/api/v1", StoreTaxCategory);
app.use("/api/v1", ArtificialDepartmentServiceRoute);
app.use("/api/v1", RadiologyServiceBookingRoute);
app.use("/api/v1", DischargeSummaryTemplateMaster);
app.use("/api/v1", otPatientTransferRoute);
app.use("/api/v1", userWiseDoctorMappingRoute);
app.use("/api/v1", LabUserAuthorityMaster);
app.use("/api/v1", UserWiseWarehouseMapping);
app.use("/api/v1", StockTransferVoucherAccept);
app.use("/api/v1", EchsReferral);
app.use("/api/v1", StockAdjustment);
app.use("/api/v1", PurchaseRequisition);
app.use("/api/v1", UpdateBatchRate);
app.use("/api/v1", TpaClaimAmount);
app.use("/api/v1", StockStatusPrintRoute);
app.use("/api/v1", GrnReportRoute);
app.use("/api/v1", ProductLedgerPrintRoute);
app.use("/api/v1", DashboardRoute);
app.use("/api/v1", CancelIpdIndentRoute);
app.use("/api/v1", PatientWiseConsumption);
app.use("/api/v1", ExpenseEntry);
app.use("/api/v1", AuthorityMaster);
app.use("/api/v1", PartialCancellation);
app.use("/api/v1", WardWiseConsultantVisitCharges);
app.use("/api/v1", ConsultantVisiting);

//app.use("/api/v1",SpecimenMasterRoute);
app.use("/api/v1", printOptionsRoutes);
// //-- Middleware for err

/// Mobile App Routes
app.use("/app/api/v1", AppUserRoutes);

function getMidnightInIST() {
  // Get the current date and time
  const now = new Date();

  // Set the time to midnight in the local time zone first
  now.setHours(0, 0, 0, 0);

  // Create a new Date object for IST (UTC +05:30)
  const istOffset = 5.5 * 60; // IST is UTC +5:30, so in minutes: 5 * 60 + 30 = 330 minutes

  // Adjust the time to IST (by adding the IST offset)
  now.setMinutes(now.getMinutes() + istOffset);

  return now;
}

app.get("/emailreport", async (req, res) => {
  try {
    // Get the start of today in IST
    const today = getMidnightInIST();
    console.log("Today's start time (midnight in IST):", today);

    // Assuming getDoctorLedgerReportPrint is defined and returns the report data
    const result = await getDoctorLedgerReportPrint(today);

    // Send the result back as a response (you can modify this to send the report in an email or another format)
    res.status(200).json(result);
  } catch (error) {
    console.error("Error generating doctor ledger report:", error);
    res.status(500).send("Internal Server Error");
  }
});

app.post("/api/v1/proxy/send", async (req, res) => {
  try {
    console.log(req.body.message);
    const response = await axios.post(
      `https://adrika.aknexus.in/api/send?number=91${req.body.number}&type=text&message=${req.body.message}&instance_id=68491B7FC62C4&access_token=680c7bfbd5c`
    );
    console.log(response.data);
    res.json({ success: true, data: response.data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//Correct
// app.post("/api/v1/proxy/send", async (req, res) => {
//   try {
//     console.log(req.body.message);
//     const response = await axios.post(
//       `https://adrika.aknexus.in/api/send?number=91${req.body.number}&type=text&message=${req.body.message}&instance_id=68491B7FC62C4&access_token=680c7bfbd5c44`
//     );
//     console.log(response.data);
//     res.json({ success: true, data: response.data });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });



// API Route
app.get("/api/v1/mac-address", (req, res) => {
  const macAddress = process.env.SALT_KEY;
  res.json({
    success: macAddress !== null,
    macAddress: macAddress || "MAC Address not found",
  });
});
const errMiddleware = require("./middleware/error");
app.use(errMiddleware);
module.exports = app;
