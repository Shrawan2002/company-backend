const BloodIntakeModel = require("../models/BloodIntakeModel");
const DonorModel = require("../models/DonorMasterModel");
const os = require("os");
const mongoose = require('mongoose')

exports.createBloodIntake = async (req, res) => {
  try {
    const { donor, associate_blood_bank, ...billDetails } = req.body;
    const deviceName = os.hostname();
    let blood_intake_no;
    const cleanedDonor = donor === "" ? null : donor;
    const cleanedAssociatedBloodBank = associate_blood_bank === "" ? null : associate_blood_bank;
    const latestbloodIntake = await BloodIntakeModel.findOne(
      {},
      "blood_intake_no"
    ).sort({
      createdAt: "desc",
    });

    if (latestbloodIntake) {
      blood_intake_no = latestbloodIntake.blood_intake_no + 1;
    } else {
      blood_intake_no = 1;
    }


    if(donor){
      const donationObj = {
         component:billDetails.blood_items[0].component,
          blood_group:billDetails.blood_items[0].blood_group,
          batch_no : billDetails.blood_items[0].batch_no,
          exp_date:billDetails.blood_items[0].exp_date,
          serial_no:billDetails.blood_items[0].serial_no,
          quantity: billDetails.blood_items[0].purchase_details.quantity
      }
      console.log(billDetails,"BILLL DETAILS")
      console.log(donationObj,"DONATION OBJ")
      const Donor =  await DonorModel.findById(donor);
      console.log(Donor,"DONOR")
      Donor.donation_list.push(donationObj);
      await Donor.save();
    }
    const bloodIntake = await BloodIntakeModel.create({
      ...billDetails,
      status: "active",
      blood_intake_no,
      CreatedByDevice: deviceName,
      createdAt: new Date(),
      donor: cleanedDonor, 
      associate_blood_bank: cleanedAssociatedBloodBank,
    });


    res.status(200).json({
      success: true,
      data: bloodIntake,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to create Blood Intake ");
  }
};


exports.getAllBloodIntake = async (req, res) => {
  try {
    const { name, limit } = req.query;
    console.log(limit);
    const condition = {};
    if (name) {
      const parsedName = Number(name);
      if (!isNaN(parsedName)) {
        condition["blood_intake_no"] = parsedName;
      } else {
        return res.status(400).json({ success: false, message: "Invalid blood intake number format." });
      }
    }
    let query = BloodIntakeModel.find(condition)
      .populate("associate_blood_bank")
      .populate('donor', 'patient_name _id')
      .populate("blood_items.component")
      .populate("blood_items.blood_group");
    query = query.sort({ createdAt: -1 });
    if (limit) {
      const parsedLimit = Number(limit);
      if (!isNaN(parsedLimit) && parsedLimit > 0) {
        query = query.limit(parsedLimit);
      } else {
        return res.status(400).json({ success: false, message: "Invalid limit value." });
      }
    } 
    const bloodIntake = await query;
    res.status(200).json({ success: true, data: bloodIntake });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


// exports.getAllBloodIntakeComponentDetails = async (req, res) => {
//   try {
//     const { componentId, bloodGroupId } = req.query; 
//     const bloodIntakeEntries = await BloodIntakeModel.find()
//       .populate("associate_blood_bank")
//       .populate('donor')
//       .populate("blood_type")
//       .populate("blood_items.component")
//       .populate("blood_items.blood_group");
//     let totalQuantity = 0;
//     bloodIntakeEntries.forEach(bloodIntake => {
//       bloodIntake.blood_items.forEach(item => {
//         if (
//           item.component && 
//           item.blood_group && 
//           item.component._id.toString() === componentId && 
//           item.blood_group._id.toString() === bloodGroupId
//         ) {
//           totalQuantity += item.quantity;
//         }
//       });
//     });
//     res.status(200).json({ success: true, totalQuantity }); 
//   } catch (err) {
//     console.log(err);
//     res.status(400).send(err.message); 
//   }
// };

exports.getAllBloodIntakeComponentDetails = async (req, res) => {
  try {
    // Fetch all blood intake records from the database
    const result = await BloodIntakeModel.find();

    if (result.length > 0) {
      // Initialize an object to store the total quantities for each blood group and component combination
      const totalQuantities = {};

      // Loop through each record and blood item
      result.forEach(record => {
        record.blood_items.forEach(item => {
          const bloodGroup = item.blood_group;
          const component = item.component;
          const quantity = item.purchase_details.quantity;

          // Create a key combining blood group and component
          const key = `${bloodGroup}-${component}`;

          // Add the quantity to the corresponding blood group and component combination
          if (totalQuantities[key]) {
            totalQuantities[key] += quantity;
          } else {
            totalQuantities[key] = quantity;
          }
        });
      });

      // Convert the totalQuantities object to an array of results
      const data = Object.entries(totalQuantities).map(([key, totalQuantity]) => {
        const [bloodGroup, component] = key.split('-');
        return {
          bloodGroup,
          component,
          totalQuantity
        };
      });

      // Respond with the data
      if (data.length > 0) {
        res.status(200).json({ success: true, data });
      } else {
        res.status(200).json({ success: true, totalQuantity: 0, rate: 0 });
      }
    } else {
      res.status(200).json({ success: true, totalQuantity: 0, rate: 0 });
    }
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};






exports.getBloodExpiryDateAndPrice = async (req, res) => {
  try {
    const { batchNo, serialNo, component, bloodgroup } = req.query;

    // Convert string-based parameters to proper ObjectId if needed (for fields like component, blood_group)
    const componentObjectId = new  mongoose.Types.ObjectId(component);
    const bloodgroupObjectId = new mongoose.Types.ObjectId(bloodgroup);

    const result = await BloodIntakeModel.findOne({
      blood_items: {
        $elemMatch: {
          batch_no: batchNo,
          serial_no: serialNo,
          component: componentObjectId, // Compare as ObjectId if necessary
          blood_group: bloodgroupObjectId, // Compare as ObjectId if necessary
        },
      },
    });

    if (result) {
      // Filter the blood_items to return only the matching item
      const matchingBloodItem = result.blood_items.filter(item => 
        item.batch_no === batchNo &&
        item.serial_no === serialNo &&
        item.component.toString() === componentObjectId.toString() && // Ensure ObjectId comparison
        item.blood_group.toString() === bloodgroupObjectId.toString() // Ensure ObjectId comparison
      );

      // If a matching item is found, send it in the response
      if (matchingBloodItem.length > 0) {
        res.status(200).json({
          success: true,
          data: matchingBloodItem[0], // Send only the matching blood item
        });
      } else {
        res.status(404).json({
          success: false,
          message: "Matching blood item not found",
        });
      }
    } else {
      res.status(404).json({
        success: false,
        message: "Data not found",
      });
    }
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};



exports.cancelBloodIntake = async (req, res) => {
  try {
    const { id } = req.params;
    await BloodIntakeModel.findByIdAndUpdate(id, { status: "inactive" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "inactive" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to cancel Blood Bank Intake");
  }
};

exports.deleteBloodIntake = async (req, res) => {
  try {
    const { id } = req.params;
    await BloodIntakeModel.findByIdAndUpdate(id, { status: "deleted" });
    res.status(200).json({
      success: true,
      data: { _id: id, status: "deleted" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to delete Blood Bank Intake");
  }
};

exports.updateBloodIntake = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedByDevice = os.hostname();
    const { createdBy, oraganisation, ...updateData } = req.body;
    const bloodIntake = await BloodIntakeModel.findByIdAndUpdate(id, {
      ...updateData,
      status: "active",
      updatedAt: new Date(),
      updatedByDevice,
    });
    res.status(200).json({
      success: true,
      data: { bloodIntake, status: "active" },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send("Failed to updated Blood Bank Intake");
  }
};
