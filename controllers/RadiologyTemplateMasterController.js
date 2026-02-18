const RadiologyTemplateMaster = require("../models/RadiologyTemplatesModel");

exports.createRadiologyTemplate = async (req, res) => {
  try {
    const { description, service, editorContent } = req.body;

    const data = await RadiologyTemplateMaster.create({
      description,
      service,
      editorContent,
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

exports.getAllRadiologyTemplate = async (req, res) => {
  const { service, description } = req.query;
  try {
    const condition = {};
    if (description) {
      condition["description"] = { $regex: description, $options: "i" };
    }
    if (service) {
      condition["service"] = service;
    }
    let query = RadiologyTemplateMaster.find(condition);
    query = query.sort({ createdAt: -1 });
    if (!description) {
      query = query.limit(2);
    }
    const Templates = await query.populate("service", "-__v");
    res.status(200).json({
      success: true,
      data: Templates,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};


exports.getRadiologyTemplateDropdownDropdown = async (req, res) => {
  try {
    const data = await RadiologyTemplateMaster.find(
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

exports.updateRadiologyTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { description, service, editorContent } = req.body;
    const updatedRecord = await RadiologyTemplateMaster.findByIdAndUpdate(id, {
      service,
      description,
      editorContent,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: {
        ...updatedRecord,
        editorContent,
        service,
        description,
        status: "active",
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelRadiologyTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await RadiologyTemplateMaster.findByIdAndUpdate(id, {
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

exports.deleteRadiologyTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await RadiologyTemplateMaster.findByIdAndUpdate(id, {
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
