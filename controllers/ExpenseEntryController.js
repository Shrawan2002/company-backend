const ExpenseEntryMaster = require("../models/ExpenseEntryModel");

exports.createExpenseEntry = async (req, res) => {
  try {
        const latestRecord = await  ExpenseEntryMaster.findOne({})
          .sort({ createdAt: -1 }) 
          .select('voucher_no') 
          .lean();
        let nextNumber = 1;
        if (latestRecord && latestRecord.voucher_no) {
          const lastNo = parseInt(latestRecord.voucher_no.replace('VN-', '')) || 0;
          nextNumber = lastNo + 1;
        }
        const newVoucherNo = `VN-${nextNumber}`;
    const data = await ExpenseEntryMaster.create({
      ...req.body,
      voucher_no: newVoucherNo,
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

exports.getAllExpenseEntryMaster = async (req, res) => {
  try {
    const { name } = req.query;
    const filter = { status: { $ne: "deleted" } }; 
    if (name) {
      filter.voucher_no = { $regex: name, $options: 'i' }; 
    }
    const data = await ExpenseEntryMaster.find(filter, "-__v")
      .populate('expense_head')
      .populate('account');
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};


exports.updateExpenseEntryMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedRecord = await ExpenseEntryMaster.findByIdAndUpdate(id, {
      ...req.body,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord,status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelExpenseHeadMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await ExpenseEntryMaster.findByIdAndUpdate(id, {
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

exports.deleteExpenseEntryMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await ExpenseEntryMaster.findByIdAndUpdate(id, {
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
