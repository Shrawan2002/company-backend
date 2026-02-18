const LisTemplateMaster = require("../models/LisTemplatesMasterModel");

exports.createLisTemplate = async (req, res) => {
  try {
    const { main_group, sub_group, test_name, description, editorContent } =
      req.body;

    const data = await LisTemplateMaster.create({
      sub_group,
      main_group,
      test_name,
      description,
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

exports.getAllTemplate = async (req, res) => {
  try {
    const { description } = req.query;
    console.log(req.query);
    const condition = {};
    if (description) {
      condition["description"] = { $regex: description, $options: "i" };
    }
    let query = LisTemplateMaster.find(condition);
    query = query.sort({ createdAt: -1 });
    if (!description) {
      query = query.limit(10);
    }
    const template = await query
      .populate("main_group", "-__v")
      .populate("test_name", "-__v")
      .populate("sub_group", "-__v");
    res.status(200).json({
      success: true,
      data: template,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};

exports.getTemplateMasterDropdown = async (req, res) => {
  try {
    const data = await LisTemplateMaster.find(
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

exports.updateLisTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { main_group, sub_group, test_name, description, editorContent } =
      req.body;
    const updatedRecord = await LisTemplateMaster.findByIdAndUpdate(id, {
      main_group,
      sub_group,
      test_name,
      description,
      editorContent,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: {
        ...updatedRecord,
        editorContent,
        main_group,
        sub_group,
        test_name,
        description,
        status: "active",
      },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelLisTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await LisTemplateMaster.findByIdAndUpdate(id, {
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

exports.deleteLisTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await LisTemplateMaster.findByIdAndUpdate(id, {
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
