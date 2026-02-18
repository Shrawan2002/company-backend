const Bill = require("../models/FinalBillModel");
const IndoorServiceModel = require("../models/IndoorServiceModel");
const IndoorRegisterationModel = require("../models/IndoorRegisterationModel");
const mongoose = require("mongoose");
const os = require("os");
const voucherSeries = require("../models/VoucherSeriesSetupModel");
const FinalBillModel = require("../models/FinalBillModel");

exports.createFinalBill = async (req, res) => {
  try {
    const deviceName = os.hostname();
    const { ipd_no, uhid, date, time, net_amt, balance_amt, createdBy, tpa } =
      req.body;
    if (!uhid || !ipd_no) {
      return res.status(400).json({
        success: false,
        message: "uhid and ipd_no are required.",
      });
    }

    // Step 1: Check if the IPD number exists in the IndoorRegisterationModel
    const indoorRegistration = await IndoorRegisterationModel.findOne({
      ipd_no,
    });
    if (!indoorRegistration) {
      return res.status(404).json({
        success: false,
        message: "Indoor registration not found for this IPD number.",
      });
    }

    // Step 2: Update the final_bill_generated field to true
    await IndoorRegisterationModel.updateOne(
      { ipd_no },
      { $set: { final_bill_generated: true } }
    );
    console.log("Updated final_bill_generated to true for IPD number:", ipd_no);

    // Step 3: Check if the bill already exists for the IPD number
    const existingBill = await Bill.findOne({ ipd_no });
    if (existingBill) {
      console.log("Bill already exists for IPD number:", ipd_no);
      return res.status(400).json({
        success: false,
        message: "Bill already exists for this IPD number",
      });
    }

    // Step 4: Determine the next bill number
    let bill_no;
    const VoucherSeries = await voucherSeries.findOne({
      voucher_type: "INDOOR BILL MANAGEMENT",
    });
    if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
      const { prefix, next_transaction_no, suffix } =
        VoucherSeries.add_details[0];
      if (
        prefix !== undefined &&
        next_transaction_no !== undefined &&
        suffix !== undefined
      ) {
        bill_no = `${prefix}${next_transaction_no}${suffix}`;
      } else {
        console.log(
          "Required fields (prefix, next_transaction_no, suffix) are missing"
        );
      }
    } else {
      console.log("VoucherSeries.add_details is not properly structured");
    }

    // Step 5: Create the final bill
    const data = await Bill.create({
      ipd_no,
      uhid,
      bill_no,
      date,
      tpa,
      time,
      net_amt,
      balance_amt,
      createdBy,
      createdAt: new Date(),
      CreatedByDevice: deviceName,
    });
    if (data) {
      if (VoucherSeries.add_details && VoucherSeries.add_details[0]) {
        const nextTransactionNo = "next_transaction_no";
        if (VoucherSeries.add_details[0][nextTransactionNo] !== undefined) {
          const nextTransactionNumber = Number(
            VoucherSeries.add_details[0][nextTransactionNo]
          );
          VoucherSeries.add_details[0][nextTransactionNo] =
            nextTransactionNumber + 1;
          await VoucherSeries.save();
        } else {
          console.log("next_transaction_no not found in add_details[0]");
        }
      } else {
        console.log("VoucherSeries.add_details is not properly structured");
      }
    }

    // Step 6: Send response with the created bill
    res.status(201).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.updateServiceinFinalBill = async (req, res) => {
  const { ipd_no } = req.query;
  const { uhid } = req.query;
  const { serviceItems } = req.body;
  const { roomItems } = req.body;
 
  let serviceItemsUpdated = false;
  let roomItemsUpdated = false;

  if (Array.isArray(serviceItems) && serviceItems.length > 0) {
    try {
            let currentBillNo = null;
            let totalNetAmt = 0;
            let totalAmount = 0;
    
            for (let i = 0; i < serviceItems.length; i++) {
              const { bill_no, service, rate, amount, disc_amt, gst_amt, net_amt } =
                serviceItems[i];
    
              // If the bill_no changes, update the previous bill's totals and reset for the new bill_no
              if (currentBillNo !== bill_no) {
                if (currentBillNo !== null) {
                  // Update the parent-level fields for the previous bill_no
                  const updatedIndoorService =
                    await IndoorServiceModel.findOneAndUpdate(
                      { ipd_no: ipd_no, bill_no: currentBillNo },
                      {
                        $set: {
                          net_amt: totalNetAmt,
                          total_amt: totalAmount,
                        },
                      },
                      { new: true }
                    );
    
                  if (!updatedIndoorService) {
                    return res.status(404).json({
                      message: "Unable to update the parent indoor service",
                    });
                  }
                }
    
                // Reset totals for the new bill_no
                totalNetAmt = net_amt;
                totalAmount = amount;
                currentBillNo = bill_no; // Update currentBillNo to the new one
              } else {
                // If the bill_no is the same, accumulate totals
                totalNetAmt += net_amt;
                totalAmount += amount;
              }
    
              const indoorService = await IndoorServiceModel.findOneAndUpdate(
                {
                  ipd_no: ipd_no,
                  bill_no: bill_no,
                  "service_items.service": new mongoose.Types.ObjectId(service),
                },
                {
                  $set: {
                    "service_items.$.rate": rate,
                    "service_items.$.amount": amount,
                    "service_items.$.disc_amt": disc_amt,
                    "service_items.$.gst_amt": gst_amt,
                    "service_items.$.net_amt": net_amt,
                  },
                },
                { new: true }
              );
    
              // If no indoor service is found
              if (!indoorService) {
                return res.status(404).json({
                  message: "Service item not found for the provided criteria",
                });
              }
            }
    
            // After the last iteration, update the last bill_no
            const updatedIndoorService = await IndoorServiceModel.findOneAndUpdate(
              { ipd_no: ipd_no, bill_no: currentBillNo },
              {
                $set: {
                  net_amt: totalNetAmt,
                  total_amt: totalAmount,
                },
              },
              { new: true }
            );
    
            if (!updatedIndoorService) {
              return res
                .status(404)
                .json({ message: "Unable to update the parent indoor service" });
            }
            serviceItemsUpdated = true;
          } catch (error) {
            console.error("Error updating service items:", error);
            return res.status(500).json({
              message: "Error updating service items",
              error: error.message,
            });
          }
  }

  if (Array.isArray(roomItems) && roomItems.length > 0) {
    try {
      let allUpdatesSuccessful = true;

      for (let i = 0; i < roomItems.length; i++) {
        const { _id, disc_amt, net_amt } = roomItems[i];
        const roomChargeTrackerId = new mongoose.Types.ObjectId(_id);

        console.log(
          `Updating disc_amt for roomChargeTrackerId: ${roomChargeTrackerId}`
        );

        const updatedRecord = await IndoorRegisterationModel.findOneAndUpdate(
          {
            "roomChargeTracker._id": roomChargeTrackerId,
          },
          {
            $set: {
              "roomChargeTracker.$.disc_amt": disc_amt,
              "roomChargeTracker.$.net_amt": net_amt,
            },
          },
          { new: true }
        );

        if (!updatedRecord) {
          console.log(
            `Room charge tracker with ID ${roomChargeTrackerId} not found.`
          );
          allUpdatesSuccessful = false;
        }
      }

      if (allUpdatesSuccessful) {
        roomItemsUpdated = true;
      } else {
        return res
          .status(500)
          .json({ message: "Some room items were not found or updated" });
      }
    } catch (err) {
      console.error("Error updating disc_amt:", err);
      return res
        .status(500)
        .json({ message: "Error updating room charge trackers" });
    }
  }

  if (serviceItemsUpdated && roomItemsUpdated) {
    return res.status(200).json({
      message: "Both service items and room charge items updated successfully",
    });
  } else if (serviceItemsUpdated) {
    return res
      .status(200)
      .json({ message: "Service items updated successfully" });
  } else if (roomItemsUpdated) {
    return res
      .status(200)
      .json({ message: "Room charge items updated successfully" });
  } else {
    return res
      .status(400)
      .json({ message: "No valid data provided for update" });
  }
};



exports.updateAuthStatusFInalBill = async (req, res) => {
  try {
    const { id } = req.params; 
    
    const data = await FinalBillModel.findOneAndUpdate(
      { bill_no: id },
      {
        ...req.body,
        authorised: "Yes"
      },
      { new: true } 
    );
    if (!data) {
      return res.status(404).json({ success: false, message: "Final bill not found" });
    }
    res.status(200).json({
      success: true,
      data: data,
    });
  } catch (err) {
    console.error(err);
    res.status(400).send("Failed to update Final Bill");
  }
};
