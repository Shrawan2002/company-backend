const RoomMasterModel = require("../models/RoomMasterModel");

const checkExistingRoomMaster = async ({ floor, room_no, ward }, id = null) => {
  const existingRoomMaster = await RoomMasterModel.findOne({
    floor,
    room_no,
    ward,
    ...(id && { _id: { $ne: id } }),
  });
  if (existingRoomMaster) throw new Error("Room master already present");
};

exports.createRoomMaster = async (req, res) => {
  try {
    const { floor, ward, room_no } = req.body;
    await checkExistingRoomMaster({ floor, ward, room_no });
    const data = await RoomMasterModel.create({
      ...req.body,
      status: "active",
      createdAt: new Date(),
    });
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to created Room Master");
  }
};

exports.updateRoomMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { floor, ward, room_no } = req.body;
    await checkExistingRoomMaster({ floor, ward, room_no }, id);
    const data = await RoomMasterModel.findByIdAndUpdate(id, {
      ...req.body,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...data.toJSON(), ...req.body, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Room Master");
  }
};

exports.cancelRoomMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await RoomMasterModel.findByIdAndUpdate(id, { status: "inactive" });
    res
      .status(200)
      .json({ success: true, data: { _id: id, status: "inactive" } });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to Cancel Room Master");
  }
};

exports.deleteRoomMaster = async (req, res) => {
  try {
    const { id } = req.params;
    await RoomMasterModel.findByIdAndUpdate(id, { status: "deleted" });
    res
      .status(200)
      .json({ success: true, data: { _id: id, status: "deleted" } });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Room Master");
  }
};

exports.getAllRoomMaster = async (req, res) => {
  try {
    const { name } = req.query;
    const condition = {};
    if (name) {
      condition["room_no"] = { $regex: name, $options: "i" };
    }
    let query =  RoomMasterModel.find(condition)
    query = query.sort({ createdAt: -1 });
    if (!name) {
      query = query;
    }
    const data = await query
      .populate("nurse_station")
      .populate("departmentunithead")
      .populate("ward")
      .populate("department_unit")
      .populate("floor");
    res.status(200).json({ success: true, data:data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get all Room Masters");
  }
};

exports.getRoomMasterDropdown = async (req, res) => {
  try {
    const data = await RoomMasterModel.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({ success: true, data });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to load Room Master dropdown");
  }
};



exports.getBedStatusPercentage= async (req, res) => {
  try {
    const data = await RoomMasterModel.aggregate([
      {
        $lookup: {
          from: "nursingstationmasters",
          localField: "nurse_station",
          foreignField: "_id",
          as: "nursingstation",
        },
      },
      {
        $unwind: {
          path: "$nursingstation",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "wardmasters",
          localField: "ward",
          foreignField: "_id",
          as: "wards",
        },
      },
      {
        $unwind: {
          path: "$wards",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "departmentunitmasters",
          localField: "department_unit",
          foreignField: "_id",
          as: "departmentunit",
        },
      },
      {
        $unwind: {
          path: "$departmentunit",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "floormasters",
          localField: "floor",
          foreignField: "_id",
          as: "floor",
        },
      },
      {
        $unwind: {
          path: "$floor",
          preserveNullAndEmptyArrays: true,
        },
      },
      // Adding logic to calculate percentage of "B" status for each bed
      {
        $addFields: {
          beds: {
            $map: {
              input: "$beds",
              as: "bed",
              in: {
                $mergeObjects: [
                  "$$bed",
                  {
                    percentageWithBStatus: {
                      $cond: {
                        if: { $eq: ["$$bed.occupy_status", "B"] },
                        then: 100,
                        else: 0,
                      },
                    },
                  },
                ],
              },
            },
          },
        },
      },
    ]);
    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to get Room Status Report");
  }
};

