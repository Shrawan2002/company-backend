const { json } = require('express');
const { Machine, Shift, Employee, Attendance, Holiday, Payroll, Leave, Employeedepartment, EmployeeRole } = require('../models/AttendenceModal');

const mongoose = require('mongoose');

// --- Machine CRUD ---
exports.createMachine = async (req, res) => {
  try {
    const newMachine = new Machine(req.body);
    await newMachine.save();
    res.status(201).json(newMachine);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getAllMachines = async (req, res) => {
  try {
    const machines = await Machine.find();
    res.status(200).json(machines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMachineById = async (req, res) => {
  try {
    const machine = await Machine.findById(req.params.id);
    if (!machine) {
      return res.status(404).json({ message: 'Machine not found' });
    }
    res.status(200).json(machine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateMachine = async (req, res) => {
  try {
    const updatedMachine = await Machine.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedMachine) {
      return res.status(404).json({ message: 'Machine not found' });
    }
    res.status(200).json(updatedMachine);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteMachine = async (req, res) => {
  try {
    const machine = await Machine.findByIdAndDelete(req.params.id);
    if (!machine) {
      return res.status(404).json({ message: 'Machine not found' });
    }
    res.status(200).json({ message: 'Machine deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// --- Shift CRUD ---
const timeToDate = (timeString) => {
  const [hours, minutes] = timeString.split(':');
  const date = new Date();
  date.setHours(hours);
  date.setMinutes(minutes);
  date.setSeconds(0);  // Ensure seconds are set to 0 for precision
  return date;
};

exports.createShift = async (req, res) => {
  try {
    const { shiftName, startTime, endTime, shiftType, description } = req.body;

    // Convert 'HH:mm' time strings to Date objects
    const startDate = timeToDate(startTime);
    const endDate = timeToDate(endTime);

    // Create a new shift with the modified startTime and endTime as Date objects
    const newShift = new Shift({
      shiftName,
      startTime: startDate,
      endTime: endDate,
      shiftType,
      description,
    });

    // Save the new shift to the database
    await newShift.save();

    // Respond with the created shift
    res.status(201).json({ success: true, data: newShift });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getAllShifts = async (req, res) => {
  try {
    const data = await Shift.find({ status: { $nin: ["inactive", "deleted"] } },
      "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getShiftDropdown = async (req, res) => {
  try {
    const data = await Shift.find(
      { status: { $nin: ["inactive", "deleted"] } },
      "-__v"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send({ success: false, message: err.message });
  }
};

exports.getShiftById = async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id);
    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }
    res.status(200).json(shift);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateShift = async (req, res) => {
  try {
    const { startTime, endTime } = req.body;

    // If startTime or endTime exists in the request body, convert them to Date objects
    if (startTime) {
      req.body.startTime = timeToDate(startTime);
    }

    if (endTime) {
      req.body.endTime = timeToDate(endTime);
    }

    // Find the shift by ID and update it
    const updatedShift = await Shift.findByIdAndUpdate(req.params.id, req.body, { new: true });

    // If the shift is not found, return a 404 error
    if (!updatedShift) {
      return res.status(404).json({ message: 'Shift not found' });
    }

    // Respond with the updated shift
    res.status(200).json({
      success: true,
      data: updatedShift,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

exports.deleteShift = async (req, res) => {
  try {
    const shift = await Shift.findByIdAndDelete(req.params.id);
    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }
    res.status(200).json({ success: true, message: 'Shift deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --- Employee CRUD ---
// Assuming your Employee model has 'proofOfIdentity' and 'photo' fields as Strings to store file paths
// exports.createEmployee = async (req, res) => {
//   console.log(req.files);  // Access the uploaded files from req.files

//   try {
//     // Check if the necessary files are present in the request
//     if (!req.files || !req.files['documents.proofOfIdentity'] || !req.files['personalInfo.photo']) {
//       return res.status(400).json({ success: false, message: "Both files are required." });
//     }

//     // Get file paths for saving in the database
//     const proofOfIdentityPath = req.files['documents.proofOfIdentity'][0].filename;  // Assuming you're saving file paths
//     const photoPath = req.files['personalInfo.photo'][0].filename;  // Assuming you're saving file paths

//     // Create a new employee document with the file paths and other fields from the request body
//     const newEmployee = new Employee({
//       ...req.body,
//       proofOfIdentity: proofOfIdentityPath,  // Save file path for proof of identity
//       photo: photoPath,  // Save file path for photo
//     });

//     // Save the new employee to the database
//     await newEmployee.save();

//     res.status(201).json({ success: true, data: newEmployee });
//   } catch (err) {
//     console.log(err);
//     res.status(400).json({ success: false, message: err.message });
//   }
// };



exports.createEmployee = async (req, res) => {
  try {
    // Check if all required fields are present in the flat structure
    const {
      firstName,
      lastName,
      dob,
      gender,
      mobile,
      WhatsAppNumber,
      fatherName,
      email,
      addressLine1,
      addressLine2,
      city,
      state,
      country,
      postalCode,
      aadharNumber,
      employeeId,
      department,
      role,
      assignedShift,
      dateOfJoining,
      currentStatus,
      companyName,
      prevRole,
      prevStartDate,
      prevEndDate,
      prevDescription,
      reasonForLeaving,
      salaryType,
      isEligibleForOvertime,
      baseSalary,
      daPercentage,
      taAmount,
      hraPercentage,
      pfPercentage,
      esiPercentage,
      perVisitRate,
      commissionPercentage,
      hourlyRate,
      contractSalary,
      salaryStatus,
      tdsPercentage
    } = req.body;

    const newEmployeeData = {
      personalInfo: {
        firstName: firstName || undefined,
        lastName: lastName || undefined,
        dob: dob || undefined,
        gender: gender || undefined,
        mobile: mobile || undefined,
        WhatsAppNumber: WhatsAppNumber || undefined,
        fatherName: fatherName || undefined,
        email: email || undefined,
        photo: req.files['photo'] ? req.files['photo'][0].filename : undefined,
      },
      address: {
        addressLine1: addressLine1 || undefined,
        addressLine2: addressLine2 || undefined,
        city: city || undefined,
        state: state || undefined,
        country: country || undefined,
        postalCode: postalCode || undefined,
      },
      documents: {
        aadharNumber: aadharNumber || undefined,
        proofOfIdentity: req.files['proofOfIdentity'] ? req.files['proofOfIdentity'][0].filename : undefined,
        proofOfAddress: req.files['aadharCard'] ? req.files['aadharCard'][0].filename : undefined,
      },
      workDetails: {
        employeeId: employeeId || undefined,
        department: department || undefined,
        role: role || undefined,
        assignedShift: assignedShift || undefined,
        dateOfJoining: dateOfJoining || undefined,
        currentStatus: currentStatus || undefined,
      },
      previousWorkDetails: {
        companyName: companyName || undefined,
        role: prevRole || undefined,
        startDate: prevStartDate || undefined,
        endDate: prevEndDate || undefined,
        description: prevDescription || undefined,
        reasonForLeaving: reasonForLeaving || undefined,
      },
      salaryDetails: {
        salaryType: salaryType || undefined,
        isEligibleForOvertime: isEligibleForOvertime || undefined,
        baseSalary: baseSalary || undefined,
        daPercentage: daPercentage || undefined,
        taAmount: taAmount || undefined,
        hraPercentage: hraPercentage || undefined,
        pfPercentage: pfPercentage || undefined,
        esiPercentage: esiPercentage || undefined,
        perVisitRate: perVisitRate || undefined,
        commissionPercentage: commissionPercentage || undefined,
        hourlyRate: hourlyRate || undefined,
        contractSalary: contractSalary || undefined,
        tdsPercentage: tdsPercentage || undefined,
        status: salaryStatus || undefined,
      }
    };

    // Remove any fields that are still undefined
    for (let section in newEmployeeData) {
      for (let field in newEmployeeData[section]) {
        if (newEmployeeData[section][field] === undefined) {
          delete newEmployeeData[section][field];
        }
      }
    }

    // Create the new employee
    const newEmployee = new Employee(newEmployeeData);

    // Save the new employee to the database
    await newEmployee.save();

    // Respond with the newly created employee
    res.status(201).json({
      success: true,
      message: 'Employee created successfully.',
      data: newEmployee
    });
  } catch (err) {
    console.log(err);
    // Handle any errors during the employee creation process
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};



exports.getAllEmployees = async (req, res) => {
  try {
    const { name } = req.query;
    const condition = {};
    if (name) {
      const regex = { $regex: name, $options: "i" };
      condition["$or"] = [
        { 'personalInfo.mobile': regex },
        { 'personalInfo.firstName': regex }
      ];
    }
    let query = Employee.find(condition);
    query = query.sort({ createdAt: -1 });
    if (!name) {
      query = query.limit(10);
    }
    const employees = await query
      .populate('workDetails.assignedShift')
      .populate('workDetails.department')
      .populate('workDetails.role')
    res.status(200).json({ success: true, data: employees });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('assignedShift');
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.status(200).json({ success: true, data: employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateEmployee = async (req, res) => {
  try {
    console.log(req.body.firstName);


    const employeeId = new mongoose.Types.ObjectId(req.params.employeeId);
    console.log(employeeId);
    let employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.'
      });
    }

    const {
      aadharNumber,
      firstName,
      lastName,
      dob,
      gender,
      mobile,
      WhatsAppNumber,
      fatherName,
      email,
      addressLine1,
      addressLine2,
      city,
      state,
      country,
      postalCode,
      department,
      role,
      assignedShift,
      dateOfJoining,
      currentStatus,
      companyName,
      prevRole,
      prevStartDate,
      prevEndDate,
      prevDescription,
      reasonForLeaving,
      salaryType,
      isEligibleForOvertime,
      baseSalary,
      daPercentage,
      taAmount,
      hraPercentage,
      pfPercentage,
      esiPercentage,
      perVisitRate,
      commissionPercentage,
      hourlyRate,
      contractSalary,
      salaryStatus,
      tdsPercentage
    } = req.body;

    // If the aadharNumber is being updated, check for duplicates
    if (aadharNumber !== employee.documents.aadharNumber) {
      const existingEmployee = await Employee.findOne({ "documents.aadharNumber": aadharNumber });
      if (existingEmployee) {
        return res.status(400).json({
          success: false,
          message: 'Aadhar Number already exists for another employee.'
        });
      }
      employee.documents.aadharNumber = aadharNumber; // update aadharNumber if it's changed
    }

    // Update fields if they exist
    if (firstName) employee.personalInfo.firstName = firstName;
    if (lastName) employee.personalInfo.lastName = lastName;
    if (dob) employee.personalInfo.dob = dob;
    if (gender) employee.personalInfo.gender = gender;
    if (mobile) employee.personalInfo.mobile = mobile;
    if (WhatsAppNumber) employee.personalInfo.WhatsAppNumber = WhatsAppNumber;
    if (fatherName) employee.personalInfo.fatherName = fatherName;
    if (email) employee.personalInfo.email = email;
    if (req.files['photo']) {
      employee.personalInfo.photo = req.files['photo'][0].filename;
    }

    // Update address fields
    if (addressLine1) employee.address.addressLine1 = addressLine1;
    if (addressLine2) employee.address.addressLine2 = addressLine2;
    if (city) employee.address.city = city;
    if (state) employee.address.state = state;
    if (country) employee.address.country = country;
    if (postalCode) employee.address.postalCode = postalCode;

    // Update documents if files are provided
    if (req.files['proofOfIdentity']) {
      employee.documents.proofOfIdentity = req.files['proofOfIdentity'][0].filename;
    }
    if (req.files['aadharCard']) {
      employee.documents.proofOfAddress = req.files['aadharCard'][0].filename;
    }

    // Update work details
    if (department) employee.workDetails.department = department;
    if (role) employee.workDetails.role = role;
    if (assignedShift) employee.workDetails.assignedShift = assignedShift;
    if (dateOfJoining) employee.workDetails.dateOfJoining = dateOfJoining;
    if (currentStatus) employee.workDetails.currentStatus = currentStatus;

    // Update previous work details
    if (companyName) employee.previousWorkDetails.companyName = companyName;
    if (prevRole) employee.previousWorkDetails.role = prevRole;
    if (prevStartDate) employee.previousWorkDetails.startDate = prevStartDate;
    if (prevEndDate) employee.previousWorkDetails.endDate = prevEndDate;
    if (prevDescription) employee.previousWorkDetails.description = prevDescription;
    if (reasonForLeaving) employee.previousWorkDetails.reasonForLeaving = reasonForLeaving;

    // Update salary details
    if (salaryType) employee.salaryDetails.salaryType = salaryType;
    if (isEligibleForOvertime !== undefined) employee.salaryDetails.isEligibleForOvertime = isEligibleForOvertime;
    if (baseSalary) employee.salaryDetails.baseSalary = baseSalary;
    if (daPercentage) employee.salaryDetails.daPercentage = daPercentage;
    if (taAmount) employee.salaryDetails.taAmount = taAmount;
    if (hraPercentage) employee.salaryDetails.hraPercentage = hraPercentage;
    if (pfPercentage) employee.salaryDetails.pfPercentage = pfPercentage;
    if (esiPercentage) employee.salaryDetails.esiPercentage = esiPercentage;
    if (perVisitRate) employee.salaryDetails.perVisitRate = perVisitRate;
    if (commissionPercentage) employee.salaryDetails.commissionPercentage = commissionPercentage;
    if (tdsPercentage) employee.salaryDetails.tdsPercentage = tdsPercentage;
    if (hourlyRate) employee.salaryDetails.hourlyRate = hourlyRate;
    if (contractSalary) employee.salaryDetails.contractSalary = contractSalary;
    if (salaryStatus) employee.salaryDetails.status = salaryStatus;

    // Save the updated employee
    await employee.save();

    res.status(200).json({
      success: true,
      message: 'Employee updated successfully.',
      data: employee
    });

  } catch (err) {
    console.log(err);
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};


exports.cancelEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Employee.findByIdAndUpdate(id, {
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



exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, {
      status: "deleted"
    });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.status(200).json({ success: true, message: 'Employee deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --- Attendance CRUD ---
// exports.createAttendance = async (req, res) => {
//   try {
//     const newAttendance = new Attendance(req.body);
//     await newAttendance.save();
//     res.status(201).json(newAttendance);
//   } catch (err) {
//     res.status(400).json({ message: err.message });
//   }
// };

// exports.getAllAttendances = async (req, res) => {
//   try {
//     const attendances = await Attendance.find().populate('employee').populate('machine');
//     res.status(200).json(attendances);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

// exports.getAttendanceById = async (req, res) => {
//   try {
//     const attendance = await Attendance.findById(req.params.id).populate('employee').populate('machine');
//     if (!attendance) {
//       return res.status(404).json({ message: 'Attendance record not found' });
//     }
//     res.status(200).json(attendance);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

// exports.updateAttendance = async (req, res) => {
//   try {
//     const updatedAttendance = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     if (!updatedAttendance) {
//       return res.status(404).json({ message: 'Attendance record not found' });
//     }
//     res.status(200).json(updatedAttendance);
//   } catch (err) {
//     res.status(400).json({ message: err.message });
//   }
// };

// exports.deleteAttendance = async (req, res) => {
//   try {
//     const attendance = await Attendance.findByIdAndDelete(req.params.id);
//     if (!attendance) {
//       return res.status(404).json({ message: 'Attendance record not found' });
//     }
//     res.status(200).json({ message: 'Attendance deleted successfully' });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };



exports.getAttendance = async (req, res) => {
  const { employeeId, year, month } = req.params;

  // Parse the month and ensure it's zero-indexed (January = 0, February = 1, etc.)
  const monthNumber = parseInt(month) - 1; // Adjust to zero-indexed month

  // Ensure the year is a number (parseInt ensures that)
  const yearNumber = parseInt(year);

  // Calculate the start and end date for the month
  const startDate = new Date(yearNumber, monthNumber, 1); // First day of the given month
  const endDate = new Date(yearNumber, monthNumber + 1, 1); // First day of the next month

  try {
    // Fetch the attendance data for the employee in the specified month and year
    const attendances = await Attendance.find({
      employeeId,
      date: { $gte: startDate, $lt: endDate }, // Date between start of month and start of next month
    });

    // Return the found attendance data
    res.status(200).json(attendances);
  } catch (error) {
    // Error handling
    res.status(400).json({ message: 'Error fetching attendance', error });
  }
};


// Update Attendance for a Specific Employee
exports.updateAttendance = async (req, res) => {
  const { employeeId, date } = req.params;
  const { status } = req.body;

  try {
    const attendance = await Attendance.findOneAndUpdate(
      { employeeId, date },
      { status },
      { new: true, upsert: true }
    );
    res.status(200).json({ message: 'Attendance updated', attendance });
  } catch (error) {
    res.status(400).json({ message: 'Error updating attendance', error });
  }
};

// Bulk Update Attendance for All Employees for a Specific Date
exports.bulkUpdateAttendance = async (req, res) => {
  const { date } = req.params;  // 'date' passed as a string in 'YYYY-MM-DD' format
  const { status } = req.body;  // 'status' is either 'present' or 'absent'

  try {
    // Convert 'date' to a Date object (if it's a string like 'YYYY-MM-DD')
    const formattedDate = new Date(date);

    if (isNaN(formattedDate)) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    // Fetch all employees
    const employees = await Employee.find();

    // Prepare the bulk update array
    const bulkUpdate = employees.map((employee) => {
      // Ensure the employee._id is properly used as an ObjectId
      if (!(employee._id instanceof mongoose.Types.ObjectId)) {
        console.error("Invalid employee._id:", employee._id);  // Log the invalid _id
        throw new Error("Invalid employee._id");
      }

      return {
        updateOne: {
          filter: {
            employeeId: employee._id,  // Ensure this is an ObjectId
            date: formattedDate,        // The date should be a valid Date object
          },
          update: { $set: { status } },  // Update the attendance status
          upsert: true,                  // Insert a new record if it doesn't exist
        },
      };
    });

    // Perform the bulk update
    await Attendance.bulkWrite(bulkUpdate);

    // Send a success response
    res.status(200).json({ message: 'Bulk attendance updated for all employees' });
  } catch (error) {
    console.error("Error in bulkUpdateAttendance:", error); // Log the full error
    res.status(400).json({ message: 'Error updating bulk attendance', error: error.message });
  }
};





// Controller function to calculate salary
exports.calculateSalary = async (req, res) => {
  try {
    const { employeeId, month, year } = req.params;
    // const {  } = req.body; // Get month and year from the request body

    // Find the employee by their ID
    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Fetch attendance records for the employee for the specified month and year
    const attendanceRecords = await Attendance.find({
      employeeId: employeeId,
      date: {
        $gte: new Date(year, month - 1, 1),  // Start of the month
        $lt: new Date(year, month, 1),  // Start of the next month
      },
    });

    // Calculate the salary based on the attendance records and salary details
    const salaryDetails = await employee.calculateSalary(attendanceRecords, year, month);

    // Respond with the calculated salary details
    return res.status(200).json({
      message: 'Salary calculated successfully',
      data: salaryDetails,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error calculating salary', error: error.message });
  }
};























// --- Holiday CRUD ---
exports.createHoliday = async (req, res) => {
  try {
    const newHoliday = new Holiday(req.body);
    await newHoliday.save();
    res.status(201).json(newHoliday);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getAllHolidays = async (req, res) => {
  try {
    const holidays = await Holiday.find();
    res.status(200).json(holidays);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getHolidayById = async (req, res) => {
  try {
    const holiday = await Holiday.findById(req.params.id);
    if (!holiday) {
      return res.status(404).json({ message: 'Holiday not found' });
    }
    res.status(200).json(holiday);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateHoliday = async (req, res) => {
  try {
    const updatedHoliday = await Holiday.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedHoliday) {
      return res.status(404).json({ message: 'Holiday not found' });
    }
    res.status(200).json(updatedHoliday);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.findByIdAndDelete(req.params.id);
    if (!holiday) {
      return res.status(404).json({ message: 'Holiday not found' });
    }
    res.status(200).json({ message: 'Holiday deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// --- Leave CRUD ---
exports.createLeave = async (req, res) => {
  try {
    const newLeave = new Leave(req.body);
    await newLeave.save();
    res.status(201).json(newLeave);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getAllLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find().populate('employee');
    res.status(200).json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getLeaveById = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id).populate('employee');
    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }
    res.status(200).json(leave);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateLeave = async (req, res) => {
  try {
    const updatedLeave = await Leave.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedLeave) {
      return res.status(404).json({ message: 'Leave not found' });
    }
    res.status(200).json(updatedLeave);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteLeave = async (req, res) => {
  try {
    const leave = await Leave.findByIdAndDelete(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }
    res.status(200).json({ message: 'Leave deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Department Crud 
exports.createEmployeeDepartment = async (req, res) => {
  try {
    const newDepartment = new Employeedepartment(req.body);
    await newDepartment.save();
    res.status(200).json({ success: true, data: newDepartment });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getDepartmentDropdown = async (req, res) => {
  try {
    const data = await Employeedepartment.find(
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

exports.getAllDepartment = async (req, res) => {
  try {
    const data = await Employeedepartment.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, status } = req.body;
    const updatedRecord = await Employeedepartment.findByIdAndUpdate(id, {
      name,
      status,
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, name, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await Employeedepartment.findByIdAndUpdate(id, {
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

exports.deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await Employeedepartment.findByIdAndUpdate(id, {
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

//Role Master CRUD

exports.createRole = async (req, res) => {
  try {
    const newRole = new EmployeeRole(req.body);
    await newRole.save();
    res.status(200).json({ success: true, data: newRole });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getRoleDropdown = async (req, res) => {
  try {
    const data = await EmployeeRole.find(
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

exports.getAllRole = async (req, res) => {
  try {
    const data = await EmployeeRole.find({}, "-__v");
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};


exports.updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, status } = req.body;
    const updatedRecord = await EmployeeRole.findByIdAndUpdate(id, {
      name,
      status: "active",
    });
    res.status(200).json({
      success: true,
      data: { ...updatedRecord, name, status },
    });
  } catch (err) {
    console.log(err);
    res.status(400).send(err.message);
  }
};

exports.cancelRole = async (req, res) => {
  try {
    const { id } = req.params;
    const cancelRecord = await EmployeeRole.findByIdAndUpdate(id, {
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

exports.deleteRole = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteRecord = await EmployeeRole.findByIdAndUpdate(id, {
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





// Create Payroll
exports.createPayroll = async (req, res) => {
  const { employeeId, year, month } = req.params;
  const salaryMonth = new Date(year, month - 1);  // month - 1 because months are 0-indexed

  const { gross_salary = 0, net_salary = 0, basic = 0, deductions = 0, da = 0, ta = 0, hra = 0, pf = 0, esi = 0, bonuses = 0, overtimeAmount = 0 } = req.body;

  try {
    const existingPayroll = await Payroll.findOne({ employee: employeeId, salaryMonth: salaryMonth });

    if (existingPayroll) {
      return res.status(400).json({ success: false, message: 'Payroll already exists for this employee and month' });
    }
    const newPayroll = new Payroll({
      employee: employeeId,
      salaryMonth: salaryMonth,
      baseSalary: basic,
      daAmount: da,
      taAmount: ta,
      hraAmount: hra,
      pfAmount: pf,
      esiAmount: esi,
      grossSalary: gross_salary,
      deductions: deductions,
      netSalary: net_salary,
      bonuses: bonuses,
      dueAmount: net_salary,
      overtimeAmount: overtimeAmount,
      isPaid: false,
      status: 'active',
    });

    await newPayroll.save();
    res.status(201).json({success: true, data:newPayroll});
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error creating payroll', error });
  }
};

// Get Payroll (Read)
exports.getEmployeePayroll = async (req, res) => {
  const {refId} = req.query;
  const { employeeId} = JSON.parse( refId);
  try {
    const payroll = await Payroll.findById(employeeId)
    .populate({
      path: 'employee',
      populate: [
        { path: 'workDetails.role' },   // Populating the role field from the workDetails
        { path: 'workDetails.department' }  // Populating the department field from the workDetails
      ]
    });

    if (!payroll) {
      return res.status(404).json({success: false, message: 'Payroll not found for this employee and month' });
    }

    res.status(200).json({success: true,data:payroll});
  } catch (error) {
    res.status(500).json({success: false, message: 'Error fetching payroll', error });
  }
};

// controllers/payrollController.js

exports.getAllPayrollsForMonth = async (req, res) => {
  const { year, month } = req.params;
  const salaryMonth = new Date(year, month);  // Adjust month to 0-indexed

  try {
    // Find all payroll entries for the specified month and year, and populate employee, role, and department
    const payrolls = await Payroll.find({ salaryMonth: salaryMonth })
      .populate({
        path: 'employee',
        populate: [
          { path: 'workDetails.role' },   // Populating the role field from the workDetails
          { path: 'workDetails.department' }  // Populating the department field from the workDetails
        ]
      });

    if (payrolls.length === 0) {
      return res.status(404).json({ success: false, message: 'No payrolls found for this month' });
    }

    // Return all payroll entries for that month
    res.status(200).json({ success: true, data: payrolls });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching payrolls for the month', error });
  }
};



// Update Payroll (Custom update)
exports.updatePayroll = async (req, res) => {
  const { employeeId, year, month } = req.params;
  const salaryMonth = new Date(year, month - 1);
  const updates = req.body;

  try {
    const payroll = await Payroll.findOne({ employee: employeeId, salaryMonth: salaryMonth });

    if (!payroll) {
      return res.status(404).json({ success: false, message: 'Payroll not found for this employee and month' });
    }

    Object.keys(updates).forEach(key => {
      if (payroll[key] !== undefined) {
        payroll[key] = updates[key];
      }
    });

    // Recalculate the grossSalary, deductions, and netSalary if necessary
    if (updates.baseSalary || updates.daAmount || updates.taAmount || updates.hraAmount || updates.bonuses || updates.overtimeAmount) {
      const grossSalary = payroll.baseSalary + payroll.daAmount + payroll.taAmount + payroll.hraAmount + payroll.bonuses + payroll.overtimeAmount;
      const deductions = payroll.pfAmount + payroll.esiAmount;
      const netSalary = grossSalary - deductions;

      payroll.grossSalary = grossSalary;
      payroll.deductions = deductions;
      payroll.netSalary = netSalary;
    }

    await payroll.save();
    res.status(200).json({success: true, data:payroll});
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating payroll', error });
  }
};

// Mark Payroll as Paid
exports.markPayrollAsPaid = async (req, res) => {
  const { employeeId, year, month } = req.params;
  const salaryMonth = new Date(year, month - 1);

  try {
    const payroll = await Payroll.findOneAndUpdate(
      { employee: employeeId, salaryMonth: salaryMonth },
      { isPaid: true },
      { new: true }
    );

    if (!payroll) {
      return res.status(404).json({ success: false, message: 'Payroll not found for this employee and month' });
    }

    res.status(200).json({success: true,data:payroll});
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error marking payroll as paid', error });
  }
};

// Delete Payroll (Soft delete by status change)
exports.deletePayroll = async (req, res) => {
  const { employeeId, year, month } = req.params;
  const salaryMonth = new Date(year, month - 1);

  try {
    const payroll = await Payroll.findOneAndUpdate(
      { employee: employeeId, salaryMonth: salaryMonth },
      { status: 'deleted' },
      { new: true }
    );

    if (!payroll) {
      return res.status(404).json({ success: false,message: 'Payroll not found for this employee and month' });
    }

    res.status(200).json({success: true, message: 'Payroll deleted successfully', payroll });
  } catch (error) {
    res.status(500).json({success: false, message: 'Error deleting payroll', error });
  }
};
