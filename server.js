const { dbConnect } = require("./config/Db");
const IndoorRegisterationModel = require("./models/IndoorRegisterationModel");
const RoomMasterModel = require("./models/RoomMasterModel");
const WardMasterModel = require("./models/WardMasterModel");
const morgan = require("morgan");
const { send } = require('./utils/mailer');
const { getDoctorLedgerReportPrint, generateHtmlContent, getTodaysBillingTotal } = require('./report/getDoctorLedgerReport');
const moment = require("moment-timezone");

const app = require("./app");
const cron = require("node-cron");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");

const DB_NAME = "hms";
const BACKUP_DIR = path.join(__dirname, "..", "databasebackup");
const MONGO_HOST = "127.0.0.1";
const MONGO_PORT = 27017;


dbConnect();
// app.use(morgan('combined'));

PORT = process.env.PORT || 9000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});

function createBackup() {
  const date = new Date().toISOString().replace(/:/g, "-");
  const backupPath = path.join(BACKUP_DIR, `${DB_NAME}-${date}`);


  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }


  const dumpCommand = `mongodump --db ${DB_NAME} --out "${backupPath}"`;
  exec(dumpCommand, (error, stdout, stderr) => {
    if (error) {
      console.log(error);
      return;
    }
    if (stderr) {
      return;
    }
  });
}

function deleteOldBackups() {
  fs.readdir(BACKUP_DIR, (err, files) => {
    if (err) {
      console.error("Error reading backup directory:", err);
      return;
    }

    // Filter only valid backup directories (match names like hms-YYYY-MM-DD...)
    const backupDirs = files
      .map((file) => ({
        name: file,
        time: fs.statSync(path.join(BACKUP_DIR, file)).mtime.getTime(), // Get last modified time
      }))
      .sort((a, b) => b.time - a.time); // Sort newest to oldest

    // Keep only the latest 10 backups
    if (backupDirs.length > 10) {
      const oldBackups = backupDirs.slice(10); // Select backups to delete

      oldBackups.forEach(({ name }) => {
        const filePath = path.join(BACKUP_DIR, name);
        fs.rmSync(filePath, { recursive: true, force: true });
      });
    }
  });
}


async function addRoomChargeForMissedDays() {
  try {
    const today = moment().tz("Asia/Kolkata").startOf("day");
    const patients = await IndoorRegisterationModel.find({
      status: "active",
      admission_status: { $in: ["admit", "discharged"] },
      date: { $lte: today.toDate() },
    });

    for (const patient of patients) {
      const {
        consultant_detail,
        date,
        discharge_date,
        final_bill_generated,
        admission_status,
        ipd_no
      } = patient;

      if (final_bill_generated) {
        console.log(`Skipping ${ipd_no} (final bill generated)`);
        continue;
      }

      if (!consultant_detail || !consultant_detail.room) {
        console.log(`Skipping ${ipd_no} (missing consultant room info)`);
        continue;
      }

      // Ensure roomChargeTracker is an array
      if (!Array.isArray(patient.roomChargeTracker)) {
        patient.roomChargeTracker = [];
      }

      const room = await RoomMasterModel.findById(consultant_detail.room);
      if (!room) {
        console.warn(`Room not found for patient ${ipd_no}`);
        continue;
      }

      const ward = await WardMasterModel.findById(room.ward);
      const ward_name = ward ? ward.name : "";

      // Determine start date
      let lastTrackedDate = moment(date).startOf("day");

      if (patient.roomChargeTracker.length > 0) {
        const latest = patient.roomChargeTracker.reduce((max, item) => {
          const d = moment(item.date);
          return d.isAfter(max) ? d : max;
        }, lastTrackedDate);
        lastTrackedDate = latest.add(1, "day"); // Start from the next missing day
      }

      let endDate = (admission_status === "discharged" && discharge_date)
        ? moment(discharge_date).tz("Asia/Kolkata").startOf("day")
        : today.clone();

      let currentDate = lastTrackedDate.clone();

      while (currentDate.isSameOrBefore(endDate, "day")) {
        const alreadyExists = patient.roomChargeTracker.some(charge =>
          moment(charge.date).isSame(currentDate, "day")
        );

        if (!alreadyExists) {
          const newCharge = {
            room_id: consultant_detail.room,
            room_no: room.room_no,
            ward_id: room.ward,
            ward_name,
            bed_no: consultant_detail.bed_no,
            date: currentDate.toDate(),
            charge: room.charge,
            net_amt: room.charge,
            disc_amt: 0,
          };
          patient.roomChargeTracker.push(newCharge);
          console.log(`Added charge for ${ipd_no} on ${currentDate.format("YYYY-MM-DD")}`);
        }
        currentDate.add(1, "day");
      }

      await patient.save();
      console.log(`Saved room charges for ${ipd_no}`);
    }
  } catch (err) {
    console.error("Error while adding room charges:", err);
  }
}


function getMidnightInIST() {
  // Get the current date and time
  const now = new Date();

  // Set the time to midnight in the local time zone first
  now.setHours(0, 0, 0, 0);

  // Create a new Date object for IST (UTC +05:30)
  const istOffset = 5.5 * 60; // IST is UTC +5:30, so in minutes: 5 * 60 + 30 = 330 minutes

  // Adjust the time to IST (by adding the IST offset)
  now.setMinutes(now.getMinutes() + istOffset);

  return now;
}

cron.schedule("*/1 * * * *", () => {
  createBackup();
  deleteOldBackups();
});


cron.schedule("0 0,6,12,18 * * *", () => {
  addRoomChargeForMissedDays();
});

cron.schedule('0 20 * * *', async () => {
  const today = getMidnightInIST();
  const result = await getDoctorLedgerReportPrint(today);
  if (result.success) {
    const to = result?.data?.email;
    const subject = "Daily Hospital Business Report Summary";
    const htmlContent = generateHtmlContent(result.data);
    send(to, subject, htmlContent);
  }
});

cron.schedule('59 17 * * *', async () => {
  const today = getMidnightInIST();
  const result = await getDoctorLedgerReportPrint(today);
  if (result.success) {
    const to = result?.data?.email;
    const subject = "Daily Hospital Business Report Summary";
    const htmlContent = generateHtmlContent(result.data);
    send(to, subject, htmlContent);
  }
});

