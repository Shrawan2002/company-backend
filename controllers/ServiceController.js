const Service = require("../models/ServiceModel");
const LisTestMasterModel = require("../models/LisTestMasterModel");
const Sponsor = require("../models/SponsorModel");
const PriceListMaster = require("../models/PriceListMasterModel");
const {
  parseExcelData,
  findOrCreateGroupSubGroup,
} = require("../service/bulkImportService");

exports.createService = async (req, res) => {
  console.log(req.body, "HELLO REQ BDY");
  try {
    const { service_name, opd_charges, ipd_charges, status } = req.body;
    if (!service_name || !opd_charges || !ipd_charges) {
      throw new Error("Required field(s) missing.");
    }

    // Create the service
    const service = await Service.create({
      ...req.body,
      status,
      createdAt: new Date(),
    });

    if (service) {
      // Fetch sponsor
      const sponsor = await Sponsor.findOne({ status: "default" });

      if (sponsor) {
        // Ensure you are setting the input values correctly for the price list
        const newPriceList = await PriceListMaster.create({
          price_list_name: sponsor._id,
          inputValues: [
            {
              service: service._id,
              "OPD Charge": opd_charges,
              "Ipd Charge": ipd_charges,
              Description: service_name,
              "Def Disc": 0, // or any other value you want
              Dis_App: "Yes",
              Editable: "Yes",
              Status: "Active",
            },
          ],
          createdAt: new Date(),
        });

        return res.status(200).json({
          success: true,
          data: service,
        });
      } else {
        return res.status(404).json({
          success: false,
          message: "No default sponsor found.",
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: "Failed to create service.",
      });
    }
  } catch (err) {
    console.log(err);
    return res.status(400).send(err.message);
  }
};

exports.getAllService = async (req, res) => {
  try {
    const { service_name, type, page = 1, limit = 8 } = req.query;
    const condition = {};
    if (service_name) {
      condition["service_name"] = { $regex: service_name, $options: "i" }; 
    }
    if (type) {
      condition["type"] = { $regex: type, $options: "i" }; 
    }
    const skip = (page - 1) * limit;
    let query = Service.find(condition)
      .populate("service_items.service")
      .populate("lab_items.service")
      .skip(skip) // Skip the first (page - 1) * limit records
      .limit(Number(limit))
      .sort({ createdAt: -1 });
    const service = await query;
    const totalCount = await Service.countDocuments(condition);
    res.status(200).json({
      success: true,
      data: service,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / limit),
        totalCount: totalCount,
        limit: Number(limit),
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.getAllServicebySubGroup = async (req, res) => {
  try {
    let { service_name, sub_group, type, page = 1 } = req.query;
    const limit = 10;
    const skip = (page - 1) * limit;

    const condition = {};
    
    if (service_name) {
      condition["service_name"] = { $regex: service_name, $options: "i" };
    }
    if (type) {
      condition["type"] = { $regex: type, $options: "i" };
    }
    if (sub_group) {
      if (typeof sub_group === "string" && sub_group.includes(",")) {
        sub_group = sub_group.split(",").map(sg => sg.trim());
      } else if (typeof sub_group === "string") {
        sub_group = [sub_group];
      }
      condition["sub_group"] = { $in: sub_group };
    }

    const query = Service.find(condition)
      .populate("service_items.service")
      .populate("lab_items.service")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const service = await query;

    res.status(200).json({
      success: true,
      page: Number(page),
      limit,
      data: service,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};



exports.getServiceDropdown = async (req, res) => {
  try {
    const services = await Service.find(
        { status: { $nin: ["inactive", "deleted"] } },
      "_id service_name type opd_charges ipd_charges main_group sub_group"
    ); // Limit the number of records to 50

    res.status(200).json({
      success: true,
      data: services,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch services dropdown");
  }
};

exports.updatedService = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await Service.findByIdAndUpdate(id, {
      ...req.body,
      status: "active",
    });
    res
      .status(200)
      .json({ success: true, data: { ...service.toJSON(), ...req.body } });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelService = async (req, res) => {
  try {
    const { id } = req.params;
    const serviceCancel = await Service.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...serviceCancel.toJSON(), status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel Service master");
  }
};

exports.deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await Service.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...service.toJSON(), status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Service master");
  }
};

exports.bulkImport = async (req, res) => {
  try {
    const file = req.file; // Get the uploaded file
    if (!file) {
      return res.status(400).json({ message: "Please upload a file!" });
    }

    // Parse the Excel file to get the rows
    const services = await parseExcelData(file);

    // Loop through each row and find main_group and sub_group
    for (const service of services) {
      const {
        service_name,
        type,
        service_code,
        main_group_name,
        sub_group_name,
        status,
      } = service;

      // Find or create the main_group and sub_group
      const { main_group, sub_group } = await findOrCreateGroupSubGroup(
        main_group_name,
        sub_group_name
      );

      // Create a new service record
      const newService = new Service({
        service_name,
        type,
        service_code,
        main_group: main_group._id,
        sub_group: sub_group._id,
        status,
      });

      // Save the service record to the database
      await newService.save();
    }

    res.status(200).json({ message: "Bulk data imported successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to import data", error });
  }
};
