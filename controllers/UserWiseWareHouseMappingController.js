const UserWiseWareHouseMappingModel = require("../models/UserWiseWareHouseMappingModel");

exports.createWarehouseMapping = async (req, res) => {
  try {
    const data = await UserWiseWareHouseMappingModel.create({
      ...req.body,
      status: "active",
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create User Wise Warehouse Mapping");
  }
};


exports.getWarehouseMappingList = async (req, res) => {
  try {
    const { name } = req.query;
    const condition = {};
    if (name) {
      condition["user"] = name;
    }
    const data = await UserWiseWareHouseMappingModel.find(condition)
      .populate("user", "_id first_name last_name")
      .populate("selectedWarehouse", "_id warehouse_name");
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch User List");
  }
};


exports.updateWarehouseMapping = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, user,selectedWarehouse } = req.body;
    const updatedRecord = await UserWiseWareHouseMappingModel.findByIdAndUpdate(id, {
      user,
      selectedWarehouse,
      status:'active',
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, user,selectedWarehouse, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.getWarehouseMappingDropdown = async (req, res) => {
  try {
    const data = await UserWiseWareHouseMappingModel.find()
      .populate("user", "_id first_name last_name") 
      .populate("selectedWarehouse", "_id name")  
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to fetch User List");
  }
};

exports.cancelWarehouseMapping = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await UserWiseWareHouseMappingModel.findByIdAndUpdate(id, {
      status: "inactive",
    });
    res.status(200).json({
      success: true,
      data: { ...cancelRecord, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.deleteWarehouseMapping = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await UserWiseWareHouseMappingModel.findByIdAndUpdate(id, {
      status: "deleted",
    });
    res.status(200).json({
      success: true,
      data: { ...deleteRecord, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};