const DietManagement = require("../models/DietManagementModel");
const os = require("os");

exports.createDietManagement = async (req, res) => {
  try {
    const deviceName = os.hostname();
    const data = await DietManagement.create({
      ...req.body,
      CreatedByDevice: deviceName,
      status: "active",
      createdAt: new Date(),
    });
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getDietManagementDetail = async (req, res) => {
    try {
      const { ipd_no } = req.params;
      const DietManagementData = await DietManagement.aggregate([
        {
          $match: {
            ipd_no: ipd_no,
            status: "active",
          },
        },
        {
          $lookup: {
            from: "patientregisterations",
            localField: "uhid",
            foreignField: "uhid",
            as: "patient",
          },
        },
        {
          $project: {
            _id: 1,
            patient: {
              name_suffix: 1,
              first_name: 1,
              last_name: 1,
            },
            uhid: 1,
            ipd_no: 1,
            qty: 1,
            diet_type: 1,
            date: 1,
            time: 1,
            diet_detail: 1,
          },
        },
      ]);
  
      if (DietManagementData.length > 0) {
        return res.status(200).json({
          success: true,
          data: DietManagementData,
        });
      } else {
        return res.status(404).json({
          success: false,
          message: "No data found for this IPD number",
        });
      }
    } catch (err) {
      console.error(err);
      res.status(400).send("Failed to fetch Indoor Registration Details");
    }
  };
  
