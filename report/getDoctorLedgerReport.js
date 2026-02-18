const PatientRegisterationModel = require("../models/PatientRegisterationModel");
const OpdBillingModel = require("../models/OpdBillingModel");
const IndoorService = require("../models/IndoorServiceModel");
const Admin = require("../models/AdminUserModel");

exports.generateHtmlContent = (data) => {
  const htmlContent = `
  <html>
      <head>
          <style>
              body {
                  font-family: Arial, sans-serif;
                  margin: 0;
                  padding: 0;
                  background-color: #f8f8f8;
                  color: #333;
              }
              table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-bottom: 20px;
              }
              th, td {
                  padding: 12px;
                  border: 1px solid #ddd;
                  text-align: left;
              }
              th {
                  background-color: #4CAF50;
                  color: white;
              }
              h1, h2 {
                  color: #333;
              }
              .section-title {
                  background-color: #4CAF50;
                  color: white;
                  padding: 10px;
                  text-align: center;
                  font-size: 1.5em;
                  width: 100%;
                  box-sizing: border-box;
              }
              .summary-section {
                  background-color: #f1f1f1;
                  padding: 10px;
                  font-size: 1.2em;
              }
              .contact-info {
                  padding: 10px;
                  background-color: #333;
                  color: white;
                  text-align: center;
                  font-size: 0.9em;
              }
          </style>
      </head>
      <body>
          <div style="background-color: #ffffff; padding: 20px;">
              <h1 style="text-align: center; color: #4CAF50;">Daily Hospital Business Report Summary</h1>
              <p style="text-align: center;">For Date: <strong>${data.date}</strong></p>
              
              <!-- Patient Registration Section -->
              <div class="section-title">1. Patient Registration</div>
              <table>
                  <tr>
                      <th>Doctor Name</th>
                      <th>Total Amount</th>
                  </tr>
                  ${data.opdData.doctorWiseBreakdown.map(item => `
                      <tr>
                          <td>${item.doctorName}</td>
                          <td>₹${item.totalAmount}</td>
                      </tr>
                  `).join('')}
              </table>
              <div class="summary-section">
                  <strong>Total Registration Amount:</strong><br>
                  ₹${data.opdData.totalRegistrationAmount}
              </div>
              
              <!-- OPD Billing Section -->
              <div class="section-title">2. OPD Billing</div>
              <table>
                  <tr>
                      <th>Doctor Name</th>
                      <th>Total Amount</th>
                      <th>Received Amount</th>
                      <th>Balance Amount</th>
                  </tr>
                  ${data.opdBillingData.breakdownByDoctor.map(item => `
                      <tr>
                          <td>${item.doctorName}</td>
                          <td>₹${item.totalAmount}</td>
                          <td>₹${item.totalRecpt}</td>
                          <td>₹${item.totalBalanceAmt}</td>
                      </tr>
                  `).join('')}
              </table>
              <div class="summary-section">
                  <strong>OPD Total Summary:</strong><br>
                  Total Amount: ₹${data.opdBillingData.totalForToday.totalAmt}<br>
                  Total Received Amount: ₹${data.opdBillingData.totalForToday.totalRecpt}<br>
                  Total Balance Amount: ₹${data.opdBillingData.totalForToday.totalBalanceAmt}<br>
                  Total Net Amount: ₹${data.opdBillingData.totalForToday.totalNetAmt}
              </div>
              
              <!-- IPD Billing Section -->
              <div class="section-title">3. IPD Billing</div>
              <table>
                  <tr>
                      <th>Doctor Name</th>
                      <th>Total Amount</th>
                      <th>Received Amount</th>
                      <th>Balance Amount</th>
                  </tr>
                  ${data.ipdBillingData.breakdownByDoctor.map(item => `
                      <tr>
                          <td>${item.doctorName}</td>
                          <td>₹${item.totalAmount}</td>
                          <td>₹${item.totalRecpt}</td>
                          <td>₹${item.totalBalanceAmt}</td>
                      </tr>
                  `).join('')}
              </table>
              <div class="summary-section">
                  <strong>IPD Total Summary:</strong><br>
                  Total Amount: ₹${data.ipdBillingData.totalForToday.totalAmt}<br>
                  Total Received Amount: ₹${data.ipdBillingData.totalForToday.totalRecpt}<br>
                  Total Balance Amount: ₹${data.ipdBillingData.totalForToday.totalBalanceAmt}<br>
                  Total Net Amount: ₹${data.ipdBillingData.totalForToday.totalNetAmt}
              </div>
              
              <!-- Overall Summary -->
              <div class="summary-section">
                  <strong>Overall Summary for the Day:</strong><br>
                  Total OPD Revenue: ₹${data.opdBillingData.totalForToday.totalAmt}<br>
                  Total IPD Revenue: ₹${data.ipdBillingData.totalForToday.totalAmt}<br>
                  Total Revenue for the Day: ₹${data.opdBillingData.totalForToday.totalAmt + data.ipdBillingData.totalForToday.totalAmt}<br>
              </div>
              
              <!-- Contact Info -->
              <div class="contact-info">
                  <p><strong>${data.hospitalName}</strong></p>
                  <p>${data.hospitalAddress}</p>
                  <p>Contact: ${data.phoneNumber}</p>
                  <p>Email: ${data.email}</p>
              </div>
          </div>
      </body>
  </html>
  `;
  return htmlContent;
};









// const fetchPatientRegistrationData = async () => {
//     const todayStart = new Date();
//     todayStart.setHours(0, 0, 0, 0); // Start of today (00:00:00)

//     const todayEnd = new Date();
//     todayEnd.setHours(23, 59, 59, 999); // End of today (23:59:59)

//     const patientRegistrationData = await PatientRegisterationModel.aggregate([
//         {
//             $match: {
//                 status: "active",
//                 date: { $gte: todayStart, $lte: todayEnd } // Filter data for today
//             }
//         },
//         {
//             $lookup: {
//                 from: "doctors",
//                 localField: "consultant",
//                 foreignField: "_id",
//                 as: "consultant",
//             },
//         },
//         { $unwind: "$consultant" },
//         {
//             $lookup: {
//                 from: "sponsors",
//                 localField: "sponsor",
//                 foreignField: "_id",
//                 as: "sponsor",
//             },
//         },
//         { $unwind: "$sponsor" },
//         {
//             $project: {
//                 date: 1,
//                 createdAt: 1,
//                 address: 1,
//                 createdBy: 1,
//                 op_no: 1,
//                 first_name: 1,
//                 last_name: 1,
//                 name_suffix: 1,
//                 uhid: 1,
//                 adm_no_date: 1,
//                 payment_mode: 1,
//                 chq_card_no: 1,
//                 consultant: { name: 1, _id: 1 },
//                 sponsor: { name: 1 },
//                 reg: 1,
//                 disc: 1,
//                 recd: 1,
//                 bal: 1,
//             },
//         },
//     ]);

//     const opdData = {
//         data: patientRegistrationData,
//         stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
//     };

//     opdData.data.forEach(({ reg, disc, recd, bal }) => {
//         opdData.stats.bill_amt += reg;
//         opdData.stats.bal_amt += bal;
//         opdData.stats.disc_amt += disc;
//         opdData.stats.recd_amt += recd;
//     });

//     return opdData;
// };

// const fetchOpdBillingData = async () => {
//     const todayStart = new Date();
//     todayStart.setHours(0, 0, 0, 0); // Start of today (00:00:00)

//     const todayEnd = new Date();
//     todayEnd.setHours(23, 59, 59, 999); // End of today (23:59:59)

//     const opdBilling = await OpdBillingModel.aggregate([
//         // {
//         //     $match: {
//         //         date: { $gte: todayStart, $lte: todayEnd } // Filter data for today
//         //     }
//         // },
//         {
//             $addFields: {
//                 total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },
//             },
//         },
//         {
//             $lookup: {
//                 from: "patientregisterations",
//                 localField: "uhid",
//                 foreignField: "uhid",
//                 as: "patient",
//             },
//         },
//         { $unwind: "$patient" },
//         {
//             $lookup: {
//                 from: "doctors",
//                 localField: "patient.consultant",
//                 foreignField: "_id",
//                 as: "patient.consultant",
//             },
//         },
//         { $unwind: "$patient.consultant" },
//         {
//             $lookup: {
//                 from: "sponsors",
//                 localField: "patient.sponsor",
//                 foreignField: "_id",
//                 as: "patient.sponsor",
//             },
//         },
//         { $unwind: "$patient.sponsor" },
//         {
//             $lookup: {
//                 from: "servicemasters",
//                 localField: "service_items.service",
//                 foreignField: "_id",
//                 as: "service_details",
//             },
//         },
//         {
//             $lookup: {
//                 from: "listestmasters",
//                 localField: "service_items.service",
//                 foreignField: "_id",
//                 as: "listestmaster_details",
//             },
//         },
//         {
//             $unwind: "$service_items", // Unwind service items to create a separate entry for each service item
//         },
//         {
//             $addFields: {
//                 serviceDetail: {
//                     $let: {
//                         vars: {
//                             serviceDetail: {
//                                 $arrayElemAt: [
//                                     {
//                                         $filter: {
//                                             input: "$service_details",
//                                             as: "service",
//                                             cond: { $eq: ["$$service._id", "$service_items.service"] },
//                                         },
//                                     },
//                                     0,
//                                 ],
//                             },
//                             listestmasterDetail: {
//                                 $arrayElemAt: [
//                                     {
//                                         $filter: {
//                                             input: "$listestmaster_details",
//                                             as: "list",
//                                             cond: { $eq: ["$$list._id", "$service_items.service"] },
//                                         },
//                                     },
//                                     0,
//                                 ],
//                             },
//                         },
//                         in: {
//                             $cond: {
//                                 if: { $ifNull: ["$$serviceDetail.service_name", false] },
//                                 then: {
//                                     service_name: "$$serviceDetail.service_name",
//                                     type: "$$serviceDetail.type",
//                                     _id: "$$serviceDetail._id",
//                                 },
//                                 else: {
//                                     service_name: "$$listestmasterDetail.test_name",
//                                     type: "$$listestmasterDetail.type",
//                                     _id: "$$listestmasterDetail._id",
//                                 },
//                             },
//                         },
//                     },
//                 },
//             },
//         },
//         {
//             $project: {
//                 date: 1,
//                 createdAt: 1,
//                 createdBy: 1,
//                 uhid: 1,
//                 pay_mode: 1,
//                 cheque_no: 1,
//                 balance_amt: 1,
//                 total_recd: 1,
//                 disc_amt: 1,
//                 total_amt: 1,
//                 service_items: 1,
//                 patient: {
//                     name_suffix: 1,
//                     first_name: 1,
//                     adm_no_date: 1,
//                     last_name: 1,
//                     address: 1,
//                     consultant: { name: 1, _id: 1 },
//                     sponsor: { name: 1 },
//                 },
//                 serviceDetail: 1,
//             },
//         },
//     ]);

//     const opdBillingData = {
//         data: opdBilling,
//         stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
//     };

//     opdBilling.forEach((data) => {
//         opdBillingData.stats.bal_amt += data.balance_amt;
//         opdBillingData.stats.disc_amt += data.disc_amt;
//         opdBillingData.stats.bill_amt += data.total_amt;
//         opdBillingData.stats.recd_amt += data.total_recd;
//     });

//     return opdBillingData;
// };

// const fetchIpdBillingData = async () => {
//     const todayStart = new Date();
//     todayStart.setHours(0, 0, 0, 0); // Start of today (00:00:00)

//     const todayEnd = new Date();
//     todayEnd.setHours(23, 59, 59, 999); // End of today (23:59:59)

//     const ipdBilling = await IndoorService.aggregate([
//         {
//             $match: {
//                 date: { $gte: todayStart, $lte: todayEnd } // Filter data for today
//             }
//         },
//         {
//             $addFields: {
//                 total_recd: { $sum: ["$rec_amt_1", "$rec_amt_2"] },  // Calculate total received amount
//             },
//         },
//         // Lookup patient details from "indoorregisterations" based on "ipd_no"
//         {
//             $lookup: {
//                 from: "indoorregisterations",
//                 localField: "ipd_no",
//                 foreignField: "ipd_no",
//                 as: "ipdpatient",
//             },
//         },
//         { $unwind: "$ipdpatient" }, // Unwind the patient data

//         // Lookup patient details from "patientregisterations" based on "uhid"
//         {
//             $lookup: {
//                 from: "patientregisterations",
//                 localField: "ipdpatient.uhid",
//                 foreignField: "uhid",
//                 as: "patient",
//             },
//         },
//         { $unwind: "$patient" }, // Unwind the patient data

//         // Lookup doctor details based on the consultant ID (doctor's _id)
//         {
//             $lookup: {
//                 from: "doctors",
//                 localField: "patient.consultant",
//                 foreignField: "_id",
//                 as: "patient.consultant",
//             },
//         },
//         { $unwind: "$patient.consultant" }, // Unwind the consultant (doctor) details

//         // Lookup sponsor details based on sponsor ID
//         {
//             $lookup: {
//                 from: "sponsors",
//                 localField: "patient.sponsor",
//                 foreignField: "_id",
//                 as: "patient.sponsor",
//             },
//         },
//         { $unwind: "$patient.sponsor" }, // Unwind the sponsor details

//         // Lookup service details from "servicemasters" based on the service ID
//         {
//             $lookup: {
//                 from: "servicemasters",
//                 localField: "service_items.service",
//                 foreignField: "_id",
//                 as: "service_details",
//             },
//         },

//         // Lookup service details from "listestmasters" based on the service ID
//         {
//             $lookup: {
//                 from: "listestmasters",
//                 localField: "service_items.service",
//                 foreignField: "_id",
//                 as: "listestmaster_details",
//             },
//         },

//         {
//             $unwind: "$service_items", // Unwind service items to create a separate entry for each service item
//         },

//         {
//             $addFields: {
//                 serviceDetail: {
//                     $let: {
//                         vars: {
//                             serviceDetail: {
//                                 $arrayElemAt: [
//                                     {
//                                         $filter: {
//                                             input: "$service_details",
//                                             as: "service",
//                                             cond: { $eq: ["$$service._id", "$service_items.service"] },
//                                         },
//                                     },
//                                     0,
//                                 ],
//                             },
//                             listestmasterDetail: {
//                                 $arrayElemAt: [
//                                     {
//                                         $filter: {
//                                             input: "$listestmaster_details",
//                                             as: "list",
//                                             cond: { $eq: ["$$list._id", "$service_items.service"] },
//                                         },
//                                     },
//                                     0,
//                                 ],
//                             },
//                         },
//                         in: {
//                             $cond: {
//                                 if: { $ifNull: ["$$serviceDetail.service_name", false] },
//                                 then: {
//                                     service_name: "$$serviceDetail.service_name",
//                                     type: "$$serviceDetail.type",
//                                     _id: "$$serviceDetail._id",
//                                 },
//                                 else: {
//                                     service_name: "$$listestmasterDetail.test_name",
//                                     type: "$$listestmasterDetail.type",
//                                     _id: "$$listestmasterDetail._id",
//                                 },
//                             },
//                         },
//                     },
//                 },
//             },
//         },

//         {
//             $project: {
//                 ipd_no: 1,
//                 date: 1,
//                 createdAt: 1,
//                 createdBy: 1,
//                 uhid: 1,
//                 pay_mode: 1,
//                 cheque_no: 1,
//                 balance_amt: 1,
//                 total_recd: 1,
//                 disc_amt: 1,
//                 total_amt: 1,
//                 service_items: 1,
//                 patient: {
//                     uhid: 1,
//                     name_suffix: 1,
//                     address: 1,
//                     first_name: 1,
//                     adm_no_date: 1,
//                     last_name: 1,
//                     consultant: { name: 1, _id: 1 },
//                     sponsor: { name: 1 },
//                 },
//                 serviceDetail: 1,
//             },
//         },
//     ]);

//     // Initialize IPD Billing Data with statistics
//     const ipdBillingData = {
//         data: ipdBilling,
//         stats: { bill_amt: 0, disc_amt: 0, recd_amt: 0, bal_amt: 0 },
//     };

//     // Loop through each IPD billing entry and calculate total amounts
//     ipdBilling.forEach((data) => {
//         ipdBillingData.stats.bal_amt += data.balance_amt;
//         ipdBillingData.stats.disc_amt += data.disc_amt;
//         ipdBillingData.stats.bill_amt += data.total_amt;
//         ipdBillingData.stats.recd_amt += data.total_recd;
//     });

//     return ipdBillingData;
// };


exports.getDoctorLedgerReportPrint = async (today) => {
  try {
   const CheckActivation = await Admin.findOne();
    console.log(CheckActivation);
    const opdData = await getDoctorWiseTotalRegistration(today);
    const opdBillingData = await getTodaysBillingTotal(today);
    const ipdBillingData = await getTodaysIpdBillingTotal(today);


    return {
      success: true, data: {
        date: new Date(),
        hospitalName: CheckActivation?.nameOfOrg,
        hospitalAddress: CheckActivation?.addressOfOrg,
        phoneNumber: CheckActivation?.phoneOfAdmin,
        email: CheckActivation?.emailOfAdmin,
        opdData,
        opdBillingData,
        ipdBillingData
      }
    };
  } catch (err) {
    console.log(err);

    return { success: false, message: "Failed to get Doctor Ledger Report Print Details" };
  }
};


const getTodaysBillingTotal = async (today) => {
  try {
    const date = today instanceof Date ? today : new Date(today);
    console.log(date);

    // First aggregate the data based on the `uhid`
    const result = await OpdBillingModel.aggregate([
      {
        $match: {
          date: {
            $gte: date,
            $lt: new Date(date.getTime() + 86400000)  // Until the start of the next day (24 hours later)
          }
        }
      },
      // Lookup patient details based on `uhid`
      {
        $lookup: {
          from: "patientregisterations",
          localField: "uhid",
          foreignField: "uhid",
          as: "patient",
        },
      },
      { $unwind: "$patient" }, // Unwind the patient details

      // Lookup doctor details from `doctors` collection based on the consultant (doctor ID)
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant",
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" }, // Unwind the doctor details

      // Lookup sponsor details from `sponsors` collection
      {
        $lookup: {
          from: "sponsors",
          localField: "patient.sponsor",
          foreignField: "_id",
          as: "patient.sponsor",
        },
      },
      { $unwind: "$patient.sponsor" }, // Unwind the sponsor details

      // Lookup service details from `servicemasters` collection
      {
        $lookup: {
          from: "servicemasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "service_details",
        },
      },
      // Lookup list details from `listestmasters` collection
      {
        $lookup: {
          from: "listestmasters",
          localField: "service_items.service",
          foreignField: "_id",
          as: "listestmaster_details",
        },
      },
      // Unwind service items to handle each item individually
      {
        $unwind: "$service_items",
      },
      // Group by doctor and aggregate totals
      {
        $group: {
          _id: "$patient.consultant._id",  // Group by doctor (consultant ID)
          totalAmount: { $sum: "$service_items.net_amt" },
          totalQuantity: { $sum: "$service_items.quantity" },
          totalBalanceAmt: { $sum: "$balance_amt" },
          totalDiscAmt: { $sum: "$disc_amt" },
          totalNetAmt: { $sum: "$net_amt" },
          totalRecAmt1: { $sum: "$rec_amt_1" },
          totalRecAmt2: { $sum: "$rec_amt_2" },
          totalServiceDisc: { $sum: "$service_disc" },
          totalAmt: { $sum: "$total_amt" },
          totalQty: { $sum: "$total_qty" },
          totalRecpt: { $sum: "$total_recpt" },
          doctorName: { $first: "$patient.consultant.name" }, // Include the d
        },
      },
      // Project the final result
      {
        $project: {
          doctorId: "$_id",  // Project the doctor's ID
          name: "$patient.consultant.name",
          totalAmount: 1,
          totalQuantity: 1,
          totalBalanceAmt: 1,
          totalDiscAmt: 1,
          totalNetAmt: 1,
          totalRecAmt1: 1,
          totalRecAmt2: 1,
          totalServiceDisc: 1,
          totalAmt: 1,
          totalQty: 1,
          totalRecpt: 1,
          doctorName: 1,
          _id: 0,
        },
      },
    ]);

    // Aggregation to sum up the totals across all doctors combined for today
    const totals = await OpdBillingModel.aggregate([
      {
        $match: {
          date: {
            $gte: date,  // Match records from today
            $lt: new Date(date.getTime() + 86400000)  // Until midnight of the next day
          }
        }
      },
      {
        $unwind: "$service_items"
      },
      {
        // Sum up the totals across all fields
        $group: {
          _id: null,
          totalAmount: { $sum: "$service_items.net_amt" },
          totalQuantity: { $sum: "$service_items.quantity" },
          totalBalanceAmt: { $sum: "$balance_amt" },
          totalDiscAmt: { $sum: "$disc_amt" },
          totalNetAmt: { $sum: "$net_amt" },
          totalRecAmt1: { $sum: "$rec_amt_1" },
          totalRecAmt2: { $sum: "$rec_amt_2" },
          totalServiceDisc: { $sum: "$service_disc" },
          totalAmt: { $sum: "$total_amt" },
          totalQty: { $sum: "$total_qty" },
          totalRecpt: { $sum: "$total_recpt" }
        }
      }
    ]);

    // Return total for today and breakdown by doctor
    return {
      totalForToday: totals[0] || {},  // Ensure default empty object if no result
      breakdownByDoctor: result
    };
  } catch (error) {
    console.error("Error getting today's billing total:", error);
  }
};

const getTodaysIpdBillingTotal = async (today) => {
  try {
    const date = today instanceof Date ? today : new Date(today);

    // Aggregation to get the doctor-wise breakdown for IPD billing
    const result = await IndoorService.aggregate([
      {
        $match: {
          date: {
            $gte: date,
            $lt: new Date(date.getTime() + 86400000),  // Until the start of the next day (24 hours later)
          },
        },
      },
      // Lookup patient details based on ipd_no
      {
        $lookup: {
          from: "indoorregisterations",
          localField: "ipd_no",
          foreignField: "ipd_no",
          as: "patient",
        },
      },
      { $unwind: "$patient" },  // Unwind the patient details

      // Lookup doctor details based on the consultant
      {
        $lookup: {
          from: "doctors",
          localField: "patient.consultant_detail.doctor",  // Using the consultant ID
          foreignField: "_id",
          as: "patient.consultant",
        },
      },
      { $unwind: "$patient.consultant" },
      {
        $unwind: "$service_items",
      },

      {
        $group: {
          _id: "$patient.consultant._id",
          totalAmount: { $sum: "$service_items.net_amt" },
          totalQuantity: { $sum: "$service_items.quantity" },
          totalBalanceAmt: { $sum: "$balance_amt" },
          totalDiscAmt: { $sum: "$disc_amt" },
          totalNetAmt: { $sum: "$net_amt" },
          totalRecAmt1: { $sum: "$rec_amt_1" },
          totalRecAmt2: { $sum: "$rec_amt_2" },
          totalServiceDisc: { $sum: "$service_disc" },
          totalAmt: { $sum: "$total_amt" },
          totalQty: { $sum: "$total_qty" },
          totalRecpt: { $sum: "$total_recpt" },
          doctorName: { $first: "$patient.consultant.name" }, // Include the doctor's name
        },
      },

      {
        $project: {
          doctorId: "$_id",
          doctorName: 1,
          totalAmount: 1,
          totalQuantity: 1,
          totalBalanceAmt: 1,
          totalDiscAmt: 1,
          totalNetAmt: 1,
          totalRecAmt1: 1,
          totalRecAmt2: 1,
          totalServiceDisc: 1,
          totalAmt: 1,
          totalQty: 1,
          totalRecpt: 1,
          _id: 0,
        },
      },
    ]);

    // Aggregation to sum up the totals for IPD billing across all doctors
    const totals = await IndoorService.aggregate([
      {
        $match: {
          date: {
            $gte: date,
            $lt: new Date(date.getTime() + 86400000),
          },
        },
      },
      { $unwind: "$service_items" },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$service_items.net_amt" },
          totalQuantity: { $sum: "$service_items.quantity" },
          totalBalanceAmt: { $sum: "$balance_amt" },
          totalDiscAmt: { $sum: "$disc_amt" },
          totalNetAmt: { $sum: "$net_amt" },
          totalRecAmt1: { $sum: "$rec_amt_1" },
          totalRecAmt2: { $sum: "$rec_amt_2" },
          totalServiceDisc: { $sum: "$service_disc" },
          totalAmt: { $sum: "$total_amt" },
          totalQty: { $sum: "$total_qty" },
          totalRecpt: { $sum: "$total_recpt" },
        },
      },
    ]);

    // Return the result
    return {
      totalForToday: totals[0] || {},
      breakdownByDoctor: result,
    };
  } catch (error) {
    console.error("Error getting today's IPD billing total:", error);
  }
};



const getDoctorWiseTotalRegistration = async (today) => {
  const date = today instanceof Date ? today : new Date(today);
 

  try {
    const result = await PatientRegisterationModel.aggregate([
      {
        $match: {
          date: {
            $gte: date,
            $lt: new Date(date.getTime() + 86400000),  // Until the start of the next day (24 hours later)
          },
        },
      },
      // Group the registration data by consultant (doctor)
      {
        $group: {
          _id: "$consultant",  // Group by consultant ID (doctor)
          totalAmount: { $sum: "$total" }, // Sum of 'total' for each doctor
        },
      },
      // Lookup to get the doctor's name/details based on the consultant ID
      {
        $lookup: {
          from: "doctors",  // Assuming doctors collection name is 'doctors'
          localField: "_id", // The consultant ID
          foreignField: "_id",
          as: "doctorDetails",
        },
      },
      { $unwind: "$doctorDetails" },  // Unwind the doctor details

      // Project the desired fields (doctor name, total amount)
      {
        $project: {
          doctorName: "$doctorDetails.name",  // Assuming doctor has 'name' field
          totalAmount: 1,
        },
      },
      // Group everything together to calculate the total sum of all doctor amounts
      {
        $facet: {
          doctorWiseBreakdown: [
            { $project: { doctorName: 1, totalAmount: 1 } }  // Project the doctor name and total for the breakdown
          ],
          totalSum: [
            { $group: { _id: null, totalRegistrationAmount: { $sum: "$totalAmount" } } }  // Sum the total amount
          ],
        },
      },
    ]);

    // Extract the results
    const doctorWiseBreakdown = result[0].doctorWiseBreakdown || [];
    const totalRegistrationAmount = result[0].totalSum.length > 0 ? result[0].totalSum[0].totalRegistrationAmount : 0;

    // Return both the breakdown and the total sum
    return {
      doctorWiseBreakdown,
      totalRegistrationAmount,
    };
  } catch (error) {
    console.error("Error getting doctor-wise total registration:", error);
    throw error;  // Re-throw the error to be handled by the caller
  }
};




