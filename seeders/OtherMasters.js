const OpdTypeModel = require("../models/OpdTypeModell");
const admissionTypeModel = require("../models/AdmissionTypeMasterModel")
const relationModel = require("../models/RelationModel")
const DepartmentModel = require("../models/DepartmentModel")
const LocationModel = require("../models/LocationMasterModel")
const FeeGroupModel = require("../models/FeeGroupModel")
const VerticalModel = require("../models/VerticalModel")
const GroupModel = require("../models/GroupModel")
const SubGroupModel = require("../models/SubGroupModel")
const DoctorUnitModel = require("../models/DoctorUnitModel")
const ReferralMasterModel = require("../models/ReferalModel")
const SponsorMasterModel = require("../models/SponsorModel")


exports.seedOpdTypes = async () => {
    try {
        const opdTypes = [
            {
                type: "General",
                status: "default",
                createdAt: new Date() 
            },
            {
                type: "Revisit",
                status: "active",
                createdAt: new Date() 
            },
            {
                type: "Emergency",
                status: "active",
                createdAt: new Date() 
            }
        ];
        await OpdTypeModel.insertMany(opdTypes)
    } catch (error) {
        console.error("Error seeding OPD Types: ", error);
    }
};

exports.seedAdmissionType = async () => {
    try {
        const admissionType = {
            type: "Normal",
            status: "default",
            createdAt: new Date()
        };
        await admissionTypeModel.create(admissionType);
        console.log("Admission Type seeded:", admissionType);
    } catch (error) {
        console.error("Error seeding Admission Type: ", error);
    }
};

exports.seedRelationMaster = async () => {
    try {
        const relationMaster = [
            {
                name: "S/o",
                title:"Mr.",
                Gender:"Male",
                status: "default",
                createdAt: new Date() 
            },
            {
                name: "W/o",
                title:"Mrs.",
                Gender:"Female",
                status: "active",
                createdAt: new Date() 
            },
            {
                name: "D/o",
                title:"Miss",
                Gender:"Female",
                status: "active",
                createdAt: new Date() 
            },
        ];
        await relationModel.insertMany(relationMaster)
    } catch (error) {
        console.error("Error seeding Relation Master: ", error);
    }
};


exports.seedDepartment = async () => {
    try {
        const Department = {
            type: "Medicine",
            status: "active",
            createdAt: new Date()
        };
        await DepartmentModel.create(Department);
        console.log("Department seeded:", Department);
    } catch (error) {
        console.error("Error seeding Department: ", error);
    }
};


exports.seedLocation = async () => {
    try {
        const Location = {
            type: "Hospital",
            status: "default",
            createdAt: new Date()
        };
        await LocationModel.create(Location);
        console.log("Location seeded:", Location);
    } catch (error) {
        console.error("Error seeding Location: ", error);
    }
};


exports.seedFeeGroup = async () => {
    try {
        const FeeGroup = {
            type: "General",
            status: "default",
            createdAt: new Date()
        };
        await FeeGroupModel.create(FeeGroup);
        console.log("Fee Group seeded:", FeeGroup);
    } catch (error) {
        console.error("Error seeding Fee Group: ", error);
    }
};


exports.seedVertical = async () => {
    try {
        const Vertical = {
            type: "Normal",
            status: "default",
            createdAt: new Date()
        };
        await VerticalModel.create(Vertical);
        console.log("Vertical seeded:", Vertical);
    } catch (error) {
        console.error("Error seeding Vertical: ", error);
    }
};

exports.seedGroup = async () => {
    try {
        const Group = {
            type: "Hospital",
            status: "default",
            createdAt: new Date()
        };
        await GroupModel.create(Group);
        console.log("Group seeded:", Group);
    } catch (error) {
        console.error("Error seeding Group: ", error);
    }
};

exports.seedSubGroup = async () => {
    try {
        const SubGroup = {
            type: "Hospital",
            status: "default",
            createdAt: new Date()
        };
        await SubGroupModel.create(SubGroup);
        console.log("Sub Group seeded:", SubGroup);
    } catch (error) {
        console.error("Error seeding Sub Group: ", error);
    }
};

exports.seedDoctorUnit = async () => {
    try {
        const DoctorUnit = {
            type: "Hospital",
            status: "default",
            createdAt: new Date()
        };
        await DoctorUnitModel.create(DoctorUnit);
        console.log("Doctor Unit seeded:", DoctorUnit);
    } catch (error) {
        console.error("Error seeding Doctor Unit: ", error);
    }
};

exports.seedReferral = async () => {
    try {
        const Referral = {
            type: "Self",
            status: "default",
            createdAt: new Date()
        };
        await ReferralMasterModel.create(Referral);
        console.log("Referral seeded:", Referral);
    } catch (error) {
        console.error("Error seeding Referral master: ", error);
    }
};

exports.seedSponsor = async () => {
    try {
        const Sponsor = {
            type: "General",
            status: "default",
            createdAt: new Date()
        };
        await SponsorMasterModel.create(Sponsor);
        console.log("Sponsor seeded:", Sponsor);
    } catch (error) {
        console.error("Error seeding Sponsor: ", error);
    }
};









