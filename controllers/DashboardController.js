const mongoose = require('mongoose');
const StockMaster = require("../models/StockMasterModel");
const GoodReceiptNote = require("../models/GoodReceiptNoteModel");
const RetailSalePos = require("../models/RetailSalePosModel");
const StockMasterModel = require("../models/StockMasterModel")

exports.getExpiredItemsStock = async (req, res) => {
  try {
    const today = new Date();

    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $match: {
          "productDetails.exp_date": { $lt: today },
        },
      },
      {
        $group: {
          _id: null,
          totalExpiredQty: { $sum: "$productDetails.inQty" },
        },
      },
      {
        $project: {
          _id: 0,
          totalExpiredQty: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      totalExpiredItems: result.length > 0 ? result[0].totalExpiredQty : 0,
    });
  } catch (err) {
    console.error("Error in getExpiredItemsStock:", err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message,
    });
  }
};




exports.getInventoryStatus = async (req, res) => {
  try {
    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $addFields: {
          purAmountNumeric: {
            $cond: {
              if: { $eq: [{ $type: "$productDetails.purAmount" }, "string"] },
              then: { $toDouble: "$productDetails.purAmount" },
              else: "$productDetails.purAmount",
            },
          },
        },
      },
      {
        $group: {
          _id: null,
          totalPurAmount: { $sum: "$purAmountNumeric" },
        },
      },
      {
        $project: {
          _id: 0,
          totalPurAmount: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      totalPurAmount: result.length > 0 ? result[0].totalPurAmount : 0,
    });
  } catch (err) {
    console.error("Error in getInventoryStatus:", err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message,
    });
  }
};


exports.getTotalRevenue = async (req, res) => {
  try {
    const result = await StockMaster.aggregate([
      { $unwind: "$productDetails" },
      {
        $match: {
          "productDetails.type": { $in: ["Retail Sale", "Retail Return"] }
        }
      },
      {
        $addFields: {
          "productDetails.saleAmount": {
            $cond: {
              if: { $eq: [{ $type: "$productDetails.saleAmount" }, "string"] },
              then: { $toDouble: "$productDetails.saleAmount" },
              else: "$productDetails.saleAmount"
            }
          }
        }
      },
      {
        $group: {
          _id: "$productDetails.type",
          totalAmount: { $sum: "$productDetails.saleAmount" }
        }
      }
    ]);
    let retailSale = 0;
    let retailReturn = 0;
    for (const item of result) {
      if (item._id === "Retail Sale") {
        retailSale = item.totalAmount;
      } else if (item._id === "Retail Return") {
        retailReturn = item.totalAmount;
      }
    }
    const totalRevenue = retailSale - retailReturn;
    return res.status(200).json({
      success: true,
      totalRevenue
    });

  } catch (err) {
    console.error("Error in getTotalRevenue:", err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message
    });
  }
};


const monthNames = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const IST_OFFSET = 5.5 * 60 * 60 * 1000;

exports.getTotalPurchase = async (req, res) => {
  try {
    const nowUTC = new Date();

    // Helper: get IST date object from UTC date by adding IST offset
    function toIST(date) {
      return new Date(date.getTime() + IST_OFFSET);
    }
    // Helper: get UTC date from IST date by subtracting IST offset
    function toUTC(date) {
      return new Date(date.getTime() - IST_OFFSET);
    }

    // Get current IST date midnight
    const istNow = toIST(nowUTC);
    istNow.setHours(0, 0, 0, 0);

    // DAILY: last 7 days including today in IST
    const startOfDailyRangeIST = new Date(istNow);
    startOfDailyRangeIST.setDate(istNow.getDate() - 6);

    // WEEKLY: last 4 weeks including current partial week
    // Find Monday of current week in IST
    const dayOfWeek = istNow.getDay() === 0 ? 7 : istNow.getDay(); // Sunday=7
    const startOfCurrentWeekIST = new Date(istNow);
    startOfCurrentWeekIST.setDate(istNow.getDate() - (dayOfWeek - 1));
    startOfCurrentWeekIST.setHours(0, 0, 0, 0);

    const startOfWeekRangeIST = new Date(startOfCurrentWeekIST);
    startOfWeekRangeIST.setDate(startOfCurrentWeekIST.getDate() - 7 * 3); // 3 weeks ago + current week = 4 weeks

    const endOfWeekRangeIST = new Date(startOfCurrentWeekIST);
    endOfWeekRangeIST.setDate(endOfWeekRangeIST.getDate() + 7); // next Monday

    // MONTHLY: last 6 months including current partial month
    const startOfMonthRangeIST = new Date(istNow.getFullYear(), istNow.getMonth() - 5, 1);
    const endOfMonthRangeIST = new Date(istNow.getFullYear(), istNow.getMonth() + 1, 1);

    // Convert all IST ranges back to UTC for querying MongoDB
    const startOfDailyRange = toUTC(startOfDailyRangeIST);
    const endOfDailyRange = toUTC(new Date(istNow.getTime() + 24 * 60 * 60 * 1000)); // end of today IST

    const startOfWeekRange = toUTC(startOfWeekRangeIST);
    const endOfWeekRange = toUTC(endOfWeekRangeIST);

    const startOfMonthRange = toUTC(startOfMonthRangeIST);
    const endOfMonthRange = toUTC(endOfMonthRangeIST);

    // Aggregate query
    const results = await GoodReceiptNote.aggregate([
      {
        $match: {
          grn_date: { $ne: null }
        }
      },
      {
        $addFields: {
          day: {
            $dateToString: { format: "%Y-%m-%d", date: "$grn_date", timezone: "Asia/Kolkata" }
          },
          weekYear: {
            $isoWeekYear: { date: "$grn_date", timezone: "Asia/Kolkata" }
          },
          week: {
            $isoWeek: { date: "$grn_date", timezone: "Asia/Kolkata" }
          },
          year: {
            $year: { date: "$grn_date", timezone: "Asia/Kolkata" }
          },
          month: {
            $month: { date: "$grn_date", timezone: "Asia/Kolkata" }
          }
        }
      },
      {
        $facet: {
          daily: [
            {
              $match: {
                grn_date: {
                  $gte: startOfDailyRange,
                  $lt: endOfDailyRange
                }
              }
            },
            {
              $group: {
                _id: "$day",
                totalNetAmount: { $sum: "$net_amt" }
              }
            },
            { $sort: { _id: 1 } }
          ],
          weekly: [
            {
              $match: {
                grn_date: {
                  $gte: startOfWeekRange,
                  $lt: endOfWeekRange
                }
              }
            },
            {
              $group: {
                _id: { week: "$week", year: "$weekYear" },
                totalNetAmount: { $sum: "$net_amt" }
              }
            },
            { $sort: { "_id.year": 1, "_id.week": 1 } }
          ],
          monthly: [
            {
              $match: {
                grn_date: {
                  $gte: startOfMonthRange,
                  $lt: endOfMonthRange
                }
              }
            },
            {
              $group: {
                _id: { year: "$year", month: "$month" },
                totalNetAmount: { $sum: "$net_amt" }
              }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
          ]
        }
      }
    ]);

    const dailyRaw = results[0].daily;
    const weeklyRaw = results[0].weekly;
    const monthlyRaw = results[0].monthly;

    // Prepare daily - last 7 days array flat in IST
    const dailyData = [];
    for (let i = 0; i < 7; i++) {
      const dateIST = new Date(startOfDailyRangeIST);
      dateIST.setDate(startOfDailyRangeIST.getDate() + i);
      const dateStr = dateIST.toISOString().slice(0, 10);
      const dayName = dayNames[dateIST.getDay()];
      const found = dailyRaw.find(d => d._id === dateStr);
      dailyData.push({
        date: dateStr,
        dayName,
        totalNetAmount: found ? found.totalNetAmount : 0
      });
    }

    // Prepare weekly - last 4 weeks including current partial week
    const weeklyData = [];
    for (let i = 0; i < 4; i++) {
      const weekStartIST = new Date(startOfWeekRangeIST);
      weekStartIST.setDate(startOfWeekRangeIST.getDate() + i * 7);
      const currYear = getISOWeekYear(weekStartIST);
      const currWeek = getISOWeekNumber(weekStartIST);
      const found = weeklyRaw.find(w => w._id.week === currWeek && w._id.year === currYear);
      weeklyData.push({
        week: currWeek,
        year: currYear,
        label: `Week ${currWeek}`,
        totalNetAmount: found ? found.totalNetAmount : 0
      });
    }

    // Prepare monthly - last 6 months including current partial month
    const monthlyData = [];
    for (let i = 0; i < 6; i++) {
      const date = new Date(istNow.getFullYear(), istNow.getMonth() - 5 + i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthName = monthNames[month - 1];
      const found = monthlyRaw.find(m => m._id.year === year && m._id.month === month);
      monthlyData.push({
        year,
        month,
        label: monthName,
        totalNetAmount: found ? found.totalNetAmount : 0
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        daily: dailyData,
        weekly: weeklyData,
        monthly: monthlyData
      }
    });

  } catch (err) {
    console.error("Error in getTotalPurchase:", err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message
    });
  }
};



exports.getTotalSales = async (req, res) => {
  try {
    const nowUTC = new Date();

    // Helper: get IST date object from UTC date by adding IST offset
    function toIST(date) {
      return new Date(date.getTime() + IST_OFFSET);
    }
    // Helper: get UTC date from IST date by subtracting IST offset
    function toUTC(date) {
      return new Date(date.getTime() - IST_OFFSET);
    }

    // Get current IST date midnight
    const istNow = toIST(nowUTC);
    istNow.setHours(0, 0, 0, 0);

    // DAILY: last 7 days including today in IST
    const startOfDailyRangeIST = new Date(istNow);
    startOfDailyRangeIST.setDate(istNow.getDate() - 6);

    // WEEKLY: last 4 weeks including current partial week
    // Find Monday of current week in IST
    const dayOfWeek = istNow.getDay() === 0 ? 7 : istNow.getDay(); // Sunday=7
    const startOfCurrentWeekIST = new Date(istNow);
    startOfCurrentWeekIST.setDate(istNow.getDate() - (dayOfWeek - 1));
    startOfCurrentWeekIST.setHours(0, 0, 0, 0);

    const startOfWeekRangeIST = new Date(startOfCurrentWeekIST);
    startOfWeekRangeIST.setDate(startOfCurrentWeekIST.getDate() - 7 * 3); // 3 weeks ago + current week = 4 weeks

    const endOfWeekRangeIST = new Date(startOfCurrentWeekIST);
    endOfWeekRangeIST.setDate(endOfWeekRangeIST.getDate() + 7); // next Monday

    // MONTHLY: last 6 months including current partial month
    const startOfMonthRangeIST = new Date(istNow.getFullYear(), istNow.getMonth() - 5, 1);
    const endOfMonthRangeIST = new Date(istNow.getFullYear(), istNow.getMonth() + 1, 1);

    // Convert all IST ranges back to UTC for querying MongoDB
    const startOfDailyRange = toUTC(startOfDailyRangeIST);
    const endOfDailyRange = toUTC(new Date(istNow.getTime() + 24 * 60 * 60 * 1000)); // end of today IST

    const startOfWeekRange = toUTC(startOfWeekRangeIST);
    const endOfWeekRange = toUTC(endOfWeekRangeIST);

    const startOfMonthRange = toUTC(startOfMonthRangeIST);
    const endOfMonthRange = toUTC(endOfMonthRangeIST);

    // Aggregate query
    const results = await RetailSalePos.aggregate([
      {
        $match: {
        date: { $ne: null }
        }
      },
      {
        $addFields: {
          day: {
            $dateToString: { format: "%Y-%m-%d", date: "$date", timezone: "Asia/Kolkata" }
          },
          weekYear: {
            $isoWeekYear: { date: "$date", timezone: "Asia/Kolkata" }
          },
          week: {
            $isoWeek: { date: "$date", timezone: "Asia/Kolkata" }
          },
          year: {
            $year: { date: "$date", timezone: "Asia/Kolkata" }
          },
          month: {
            $month: { date: "$date", timezone: "Asia/Kolkata" }
          }
        }
      },
      {
        $facet: {
          daily: [
            {
              $match: {
                date: {
                  $gte: startOfDailyRange,
                  $lt: endOfDailyRange
                }
              }
            },
            {
              $group: {
                _id: "$day",
                totalNetAmount: { $sum: "$bill_amount" }
              }
            },
            { $sort: { _id: 1 } }
          ],
          weekly: [
            {
              $match: {
                date: {
                  $gte: startOfWeekRange,
                  $lt: endOfWeekRange
                }
              }
            },
            {
              $group: {
                _id: { week: "$week", year: "$weekYear" },
                totalNetAmount: { $sum: "$bill_amount" }
              }
            },
            { $sort: { "_id.year": 1, "_id.week": 1 } }
          ],
          monthly: [
            {
              $match: {
                date: {
                  $gte: startOfMonthRange,
                  $lt: endOfMonthRange
                }
              }
            },
            {
              $group: {
                _id: { year: "$year", month: "$month" },
                totalNetAmount: { $sum: "$bill_amount" }
              }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
          ]
        }
      }
    ]);

    const dailyRaw = results[0].daily;
    const weeklyRaw = results[0].weekly;
    const monthlyRaw = results[0].monthly;

    // Prepare daily - last 7 days array flat in IST
    const dailyData = [];
    for (let i = 0; i < 7; i++) {
      const dateIST = new Date(startOfDailyRangeIST);
      dateIST.setDate(startOfDailyRangeIST.getDate() + i);
      const dateStr = dateIST.toISOString().slice(0, 10);
      const dayName = dayNames[dateIST.getDay()];
      const found = dailyRaw.find(d => d._id === dateStr);
      dailyData.push({
        date: dateStr,
        dayName,
        totalNetAmount: found ? found.totalNetAmount : 0
      });
    }

    // Prepare weekly - last 4 weeks including current partial week
    const weeklyData = [];
    for (let i = 0; i < 4; i++) {
      const weekStartIST = new Date(startOfWeekRangeIST);
      weekStartIST.setDate(startOfWeekRangeIST.getDate() + i * 7);
      const currYear = getISOWeekYear(weekStartIST);
      const currWeek = getISOWeekNumber(weekStartIST);
      const found = weeklyRaw.find(w => w._id.week === currWeek && w._id.year === currYear);
      weeklyData.push({
        week: currWeek,
        year: currYear,
        label: `Week ${currWeek}`,
        totalNetAmount: found ? found.totalNetAmount : 0
      });
    }

    // Prepare monthly - last 6 months including current partial month
    const monthlyData = [];
    for (let i = 0; i < 6; i++) {
      const date = new Date(istNow.getFullYear(), istNow.getMonth() - 5 + i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthName = monthNames[month - 1];
      const found = monthlyRaw.find(m => m._id.year === year && m._id.month === month);
      monthlyData.push({
        year,
        month,
        label: monthName,
        totalNetAmount: found ? found.totalNetAmount : 0
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        daily: dailyData,
        weekly: weeklyData,
        monthly: monthlyData
      }
    });

  } catch (err) {
    console.error("Error in getTotalPurchase:", err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message
    });
  }
};



exports.getTotalSalesPayMode = async (req, res) => {
  try {
    const IST_OFFSET = 5.5 * 60 * 60 * 1000;
    const nowUTC = new Date();

    function toIST(date) {
      return new Date(date.getTime() + IST_OFFSET);
    }

    function toUTC(date) {
      return new Date(date.getTime() - IST_OFFSET);
    }

    function getISOWeekNumber(date) {
      const d = new Date(date.getTime());
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + 4 - (d.getDay() || 7));
      const yearStart = new Date(d.getFullYear(), 0, 1);
      return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    }

    function getISOWeekYear(date) {
      const d = new Date(date.getTime());
      d.setDate(d.getDate() + 4 - (d.getDay() || 7));
      return d.getFullYear();
    }

    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const istNow = toIST(nowUTC);
    istNow.setHours(0, 0, 0, 0);

    const startOfDailyRangeIST = new Date(istNow);
    startOfDailyRangeIST.setDate(istNow.getDate() - 6);

    const dayOfWeek = istNow.getDay() === 0 ? 7 : istNow.getDay();
    const startOfCurrentWeekIST = new Date(istNow);
    startOfCurrentWeekIST.setDate(istNow.getDate() - (dayOfWeek - 1));
    startOfCurrentWeekIST.setHours(0, 0, 0, 0);

    const startOfWeekRangeIST = new Date(startOfCurrentWeekIST);
    startOfWeekRangeIST.setDate(startOfCurrentWeekIST.getDate() - 21);

    const endOfWeekRangeIST = new Date(startOfCurrentWeekIST);
    endOfWeekRangeIST.setDate(endOfWeekRangeIST.getDate() + 7);

    const startOfMonthRangeIST = new Date(istNow.getFullYear(), istNow.getMonth() - 5, 1);
    const endOfMonthRangeIST = new Date(istNow.getFullYear(), istNow.getMonth() + 1, 1);

    const startOfDailyRange = toUTC(startOfDailyRangeIST);
    const endOfDailyRange = toUTC(new Date(istNow.getTime() + 24 * 60 * 60 * 1000));

    const startOfWeekRange = toUTC(startOfWeekRangeIST);
    const endOfWeekRange = toUTC(endOfWeekRangeIST);

    const startOfMonthRange = toUTC(startOfMonthRangeIST);
    const endOfMonthRange = toUTC(endOfMonthRangeIST);

    const results = await RetailSalePos.aggregate([
      {
        $match: {
          date: { $ne: null }
        }
      },
      {
        $addFields: {
          day: {
            $dateToString: { format: "%Y-%m-%d", date: "$date", timezone: "Asia/Kolkata" }
          },
          weekYear: {
            $isoWeekYear: { date: "$date", timezone: "Asia/Kolkata" }
          },
          week: {
            $isoWeek: { date: "$date", timezone: "Asia/Kolkata" }
          },
          year: {
            $year: { date: "$date", timezone: "Asia/Kolkata" }
          },
          month: {
            $month: { date: "$date", timezone: "Asia/Kolkata" }
          }
        }
      },
      {
        $facet: {
          daily: [
            { $match: { date: { $gte: startOfDailyRange, $lt: endOfDailyRange } } },
            {
              $group: {
                _id: { day: "$day", pay_mode: "$pay_mode" },
                totalNetAmount: { $sum: "$bill_amount" }
              }
            }
          ],
          weekly: [
            { $match: { date: { $gte: startOfWeekRange, $lt: endOfWeekRange } } },
            {
              $group: {
                _id: { week: "$week", year: "$weekYear", pay_mode: "$pay_mode" },
                totalNetAmount: { $sum: "$bill_amount" }
              }
            }
          ],
          monthly: [
            { $match: { date: { $gte: startOfMonthRange, $lt: endOfMonthRange } } },
            {
              $group: {
                _id: { year: "$year", month: "$month", pay_mode: "$pay_mode" },
                totalNetAmount: { $sum: "$bill_amount" }
              }
            }
          ]
        }
      }
    ]);

    const dailyRaw = results[0].daily;
    const weeklyRaw = results[0].weekly;
    const monthlyRaw = results[0].monthly;

    // Format daily data
    const dailyData = [];
    for (let i = 0; i < 7; i++) {
      const dateIST = new Date(startOfDailyRangeIST);
      dateIST.setDate(startOfDailyRangeIST.getDate() + i);
      const dateStr = dateIST.toISOString().slice(0, 10);
      const dayName = dayNames[dateIST.getDay()];

      const entry = { date: dateStr, dayName, CASH: 0, Credit: 0, Bank: 0 };
      dailyRaw.forEach(d => {
        if (d._id.day === dateStr) {
          entry[d._id.pay_mode] = d.totalNetAmount;
        }
      });
      dailyData.push(entry);
    }

    // Format weekly data
    const weeklyData = [];
    for (let i = 0; i < 4; i++) {
      const weekStartIST = new Date(startOfWeekRangeIST);
      weekStartIST.setDate(startOfWeekRangeIST.getDate() + i * 7);
      const currYear = getISOWeekYear(weekStartIST);
      const currWeek = getISOWeekNumber(weekStartIST);
      const entry = { week: currWeek, year: currYear, label: `Week ${currWeek}`, CASH: 0, Credit: 0, Bank: 0 };

      weeklyRaw.forEach(w => {
        if (w._id.week === currWeek && w._id.year === currYear) {
          entry[w._id.pay_mode] = w.totalNetAmount;
        }
      });
      weeklyData.push(entry);
    }

    // Format monthly data
    const monthlyData = [];
    for (let i = 0; i < 6; i++) {
      const date = new Date(istNow.getFullYear(), istNow.getMonth() - 5 + i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthName = monthNames[month - 1];
      const entry = { year, month, label: monthName, CASH: 0, Credit: 0, Bank: 0 };

      monthlyRaw.forEach(m => {
        if (m._id.year === year && m._id.month === month) {
          entry[m._id.pay_mode] = m.totalNetAmount;
        }
      });
      monthlyData.push(entry);
    }

    return res.status(200).json({
      success: true,
      data: {
        daily: dailyData,
        weekly: weeklyData,
        monthly: monthlyData
      }
    });

  } catch (err) {
    console.error("Error in getTotalSales:", err);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: err.message
    });
  }
};


// Helpers to get ISO week number and year (based on IST date)
function getISOWeekNumber(date) {
  const tmpDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tmpDate.getUTCDay() || 7;
  tmpDate.setUTCDate(tmpDate.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmpDate.getUTCFullYear(), 0, 1));
  return Math.ceil((((tmpDate - yearStart) / 86400000) + 1) / 7);
}

function getISOWeekYear(date) {
  const tmpDate = new Date(date.valueOf());
  tmpDate.setDate(tmpDate.getDate() - ((date.getDay() + 6) % 7) + 3);
  return tmpDate.getFullYear();
}



exports.expiredProducts = async (req, res) => {
  try {
    const expiredStocks = await StockMasterModel.aggregate([
      {
        $unwind: "$productDetails",
      },
      {
        $addFields: {
          "productDetails.total_qty": {
            $subtract: ["$productDetails.inQty", "$productDetails.outQty"],
          },
        },
      },
      {
        $match: {
          "productDetails.exp_date": { $lt: new Date() },
        },
      },
      // Calculate how many days the product has been expired
      {
        $addFields: {
          "productDetails.days_expired": {
            $dateDiff: {
              startDate: "$productDetails.exp_date",
              endDate: new Date(),
              unit: "day",
            },
          },
        },
      },
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "productDetails.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      {
        $unwind: "$productInfo",
      },
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "productDetails.location",
          foreignField: "_id",
          as: "locationInfo",
        },
      },
      {
        $unwind: "$locationInfo",
      },
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
          },
          product_name: { $first: "$productInfo.main.name" },
          location_name: { $first: "$locationInfo.warehouse_name" },
          total_qty: { $sum: "$productDetails.total_qty" },
          cnt: { $first: "$productDetails.cnt" },
          hsn_code: { $first: "$productDetails.hsn_code" },
          mrp: { $first: "$productDetails.mrp" },
          conversion: { $first: "$productDetails.conversion" },
          supplier: { $first: "$productDetails.supplier" },
          location: { $first: "$productDetails.location" },
          unit: { $first: "$productDetails.unit" },
          bill_qty: { $first: "$productDetails.bill_qty" },
          packing: { $first: "$productDetails.packing" },
          free_qty: { $first: "$productDetails.free_qty" },
          rate: { $first: "$productDetails.rate" },
          gst: { $first: "$productDetails.gst" },
          dis_amt: { $first: "$productDetails.dis_amt" },
          dis_percent: { $first: "$productDetails.dis_percent" },
          mfg_date: { $first: "$productDetails.mfg_date" },
          exp_date: { $first: "$productDetails.exp_date" },
          days_expired: { $first: "$productDetails.days_expired" }, 
          createdBy: { $first: "$createdBy" },
          organisation: { $first: "$organisation" },
          CreatedByDevice: { $first: "$CreatedByDevice" },
          createdAt: { $first: "$createdAt" },
        },
      },
      {
        $project: {
          product: "$_id.product",
          product_name: 1,
          batch_no: "$_id.batch_no",
          total_qty: 1,
          cnt: 1,
          hsn_code: 1,
          mrp: 1,
          conversion: 1,
          supplier: 1,
          location_name: 1,
          unit: 1,
          bill_qty: 1,
          packing: 1,
          free_qty: 1,
          rate: 1,
          gst: 1,
          dis_amt: 1,
          dis_percent: 1,
          mfg_date: 1,
          exp_date: 1,
          days_expired: 1,  // <-- include in response
          createdBy: 1,
          organisation: 1,
          CreatedByDevice: 1,
          createdAt: 1,
        },
      },
    ]);

    if (!expiredStocks || expiredStocks.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }

    res.status(200).json({ success: true, data: expiredStocks });
  } catch (error) {
    console.error("Error fetching expired stocks:", error);
    res.status(500).json({
      message: "Error fetching expired stocks.",
      error: error.message,
    });
  }
};


exports.topSellingProducts = async (req, res) => {
  try {
    const topSellingProducts = await StockMasterModel.aggregate([
      // Unwind productDetails to get individual product records
      { $unwind: "$productDetails" },

      // Group by product and batch_no, sum the total outQty (sales) and inQty (stock);
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
          },
          total_sold_qty: { $sum: "$productDetails.outQty" },
          total_in_qty: { $sum: "$productDetails.inQty" },
          productDetails: { $first: "$productDetails" },
          createdBy: { $first: "$createdBy" },
          organisation: { $first: "$organisation" },
          CreatedByDevice: { $first: "$CreatedByDevice" },
          createdAt: { $first: "$createdAt" },
        },
      },

      // Filter out products where no sales (outQty = 0)
      {
        $match: {
          total_sold_qty: { $gt: 0 },
        },
      },

      // Sort by total_sold_qty descending to get top selling
      { $sort: { total_sold_qty: -1 } },

      // Limit to top 100
      { $limit: 100 },

      // Lookup product details from pharmacyproductmasters
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },

      // Lookup location info from pharmacywarehouses
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "productDetails.location",
          foreignField: "_id",
          as: "locationInfo",
        },
      },
      { $unwind: "$locationInfo" },

      // Project required fields in output with totalStock = total_in_qty - total_sold_qty
      {
        $project: {
          product: "$_id.product",
          batch_no: "$_id.batch_no",
          product_name: "$productInfo.main.name",
          total_sold_qty: 1,
          total_in_qty: 1,
          totalStock: { $subtract: ["$total_in_qty", "$total_sold_qty"] }, // <-- new field
          location_name: "$locationInfo.warehouse_name",
          hsn_code: "$productDetails.hsn_code",
          mrp: "$productDetails.mrp",
          conversion: "$productDetails.conversion",
          supplier: "$productDetails.supplier",
          unit: "$productDetails.unit",
          bill_qty: "$productDetails.bill_qty",
          packing: "$productDetails.packing",
          free_qty: "$productDetails.free_qty",
          rate: "$productDetails.rate",
          gst: "$productDetails.gst",
          dis_amt: "$productDetails.dis_amt",
          dis_percent: "$productDetails.dis_percent",
          mfg_date: "$productDetails.mfg_date",
          exp_date: "$productDetails.exp_date",
          createdBy: 1,
          organisation: 1,
          CreatedByDevice: 1,
          createdAt: 1,
        },
      },
    ]);

    if (!topSellingProducts || topSellingProducts.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }
    res.status(200).json({ success: true, data: topSellingProducts });
  } catch (error) {
    console.error("Error fetching top selling products:", error);
    res.status(500).json({
      message: "Error fetching top selling products.",
      error: error.message,
    });
  }
};


exports.leastSellingProducts = async (req, res) => {
  try {
    const leastSellingProducts = await StockMasterModel.aggregate([
      // Unwind productDetails to get individual product records
      { $unwind: "$productDetails" },

      // Group by product and batch_no, sum the total outQty (sales) and inQty (stock)
      {
        $group: {
          _id: {
            product: "$productDetails.product",
            batch_no: "$productDetails.batch_no",
          },
          total_sold_qty: { $sum: "$productDetails.outQty" },
          total_in_qty: { $sum: "$productDetails.inQty" },
          productDetails: { $first: "$productDetails" },
          createdBy: { $first: "$createdBy" },
          organisation: { $first: "$organisation" },
          CreatedByDevice: { $first: "$CreatedByDevice" },
          createdAt: { $first: "$createdAt" },
        },
      },

      // Filter out products where no sales (outQty = 0)
      {
        $match: {
          total_sold_qty: { $gt: 0 },
        },
      },

      // Sort by total_sold_qty ascending to get least selling products
      { $sort: { total_sold_qty: 1 } },

      // Limit to top 100 least selling
      { $limit: 100 },

      // Lookup product details from pharmacyproductmasters
      {
        $lookup: {
          from: "pharmacyproductmasters",
          localField: "_id.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },

      // Lookup location info from pharmacywarehouses
      {
        $lookup: {
          from: "pharmacywarehouses",
          localField: "productDetails.location",
          foreignField: "_id",
          as: "locationInfo",
        },
      },
      { $unwind: "$locationInfo" },

      // Project required fields in output with totalStock = total_in_qty - total_sold_qty
      {
        $project: {
          product: "$_id.product",
          batch_no: "$_id.batch_no",
          product_name: "$productInfo.main.name",
          total_sold_qty: 1,
          total_in_qty: 1,
          totalStock: { $subtract: ["$total_in_qty", "$total_sold_qty"] },
          location_name: "$locationInfo.warehouse_name",
          hsn_code: "$productDetails.hsn_code",
          mrp: "$productDetails.mrp",
          conversion: "$productDetails.conversion",
          supplier: "$productDetails.supplier",
          unit: "$productDetails.unit",
          bill_qty: "$productDetails.bill_qty",
          packing: "$productDetails.packing",
          free_qty: "$productDetails.free_qty",
          rate: "$productDetails.rate",
          gst: "$productDetails.gst",
          dis_amt: "$productDetails.dis_amt",
          dis_percent: "$productDetails.dis_percent",
          mfg_date: "$productDetails.mfg_date",
          exp_date: "$productDetails.exp_date",
          createdBy: 1,
          organisation: 1,
          CreatedByDevice: 1,
          createdAt: 1,
        },
      },
    ]);

    if (!leastSellingProducts || leastSellingProducts.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }

    res.status(200).json({ success: true, data: leastSellingProducts });
  } catch (error) {
    console.error("Error fetching least selling products:", error);
    res.status(500).json({
      message: "Error fetching least selling products.",
      error: error.message,
    });
  }
};
