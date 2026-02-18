const Warehouse = require("../models/PharmacyWarehouseModel");

const checkDefaultType = async (recordId = null) => {
    const condition = { status: "default" };
    if (recordId) {
        condition._id = { $ne: recordId };
    }
    const defaultRecord = await Warehouse.findOne(condition);
    if (defaultRecord) {
        throw new Error("Default record already present");
    }
};

exports.createWarehouse = async (req, res) => {
    try {
        const { warehouse_type, warehouse_name, status } = req.body;
        if (status === "default") {
            await checkDefaultType();
        }
        const data = await Warehouse.create({
            warehouse_type,
            warehouse_name,
            status,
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

exports.getAllWarehouse = async (req, res) => {
    try {
        const data = await Warehouse.find({}, "-__v")
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.getWarehouseDropdown = async (req, res) => {
    try {
        const data = await Warehouse.find(
            { status: { $nin: ["inactive", "deleted"] } },
            "-__v"
          );
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.updateWarehouse = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, warehouse_type, warehouse_name } = req.body;
        if (status === "default") {
            await checkDefaultType(id);
        }
        const updatedRecord = await Warehouse.findByIdAndUpdate(id, {
            warehouse_type,
            warehouse_name,
            status
        });
        res.status(200).json({
            success: true,
            data: { ...updatedRecord, warehouse_name, warehouse_type, status },
        });
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

exports.cancelWarehouse = async (req, res) => {
    try {
        const { id } = req.params;
        const cancelRecord = await Warehouse.findByIdAndUpdate(id, {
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

exports.deleteWarehouse = async (req, res) => {
    try {
        const { id } = req.params;
        const deleteRecord = await Warehouse.findByIdAndUpdate(id, {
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
