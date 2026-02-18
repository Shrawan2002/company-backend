const DeficiencyChecklist = require("../models/DeficiencyCheckListMasterModel");

exports.createDeficiencyChecklist = async (req, res) => {
  try {
    const { deficiency_checklist } = req.body;

    const data = await DeficiencyChecklist.create({
        deficiency_checklist,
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

exports.getAllDeficiencyChecklist= async (req, res) => {
  try {
    const data = await DeficiencyChecklist.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.getDeficiencyChecklistDropdown = async (req, res) => {
  try {
    const data = await DeficiencyChecklist.find({ status: { $nin: ["inactive", "deleted"] } }, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.updateDeficiencyChecklist = async (req, res) => {
  try {
    const { id } = req.params;
    const {deficiency_checklist, status } = req.body;
    const updatedRecord = await DeficiencyChecklist.findByIdAndUpdate(id, {
      deficiency_checklist,
      status
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, deficiency_checklist, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelDeficiencyChecklist = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await DeficiencyChecklist.findByIdAndUpdate(id, {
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

exports.deleteDeficiencyChecklist = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await DeficiencyChecklist.findByIdAndUpdate(id, {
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
