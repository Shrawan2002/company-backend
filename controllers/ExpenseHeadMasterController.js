const ExpenseHeadMaster = require("../models/ExpenseHeadMasterModel");

exports.createExpenseHeadMaster = async (req, res) => {
  try {
    const { expense_head } = req.body;
    const data = await ExpenseHeadMaster.create({
      expense_head,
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

exports.getAllExpenseHeadMaster = async (req, res) => {
  try {
    const data = await ExpenseHeadMaster.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getExpenseHeadMasterDropdown = async (req, res) => {
  try {
    const data = await ExpenseHeadMaster.find(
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

exports.updateExpenseHeadMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { expense_head } = req.body;
    const updatedRecord = await ExpenseHeadMaster.findByIdAndUpdate(id, {
      expense_head,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, expense_head, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelExpenseHeadMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await ExpenseHeadMaster.findByIdAndUpdate(id, {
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

exports.deleteExpenseHeadMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await ExpenseHeadMaster.findByIdAndUpdate(id, {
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
