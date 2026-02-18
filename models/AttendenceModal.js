const mongoose = require("mongoose");


const machineSchema = new mongoose.Schema({
  machineId: {
    type: String,
    required: true,
    unique: true,
  },
  machineName: {
    type: String,
    required: true,
  },
  machineType: {
    type: String,
    enum: ["Biometric", "RFID", "PIN", "Mobile", "Other"],
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  apiEndpoint: {
    type: String,
    default: "", // Optional field for API endpoint if using machine API
  },
  lastSync: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true
});

const employeedepartmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
  }

}, {
  timestamps: true
});



const employeeRoleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
  }

}, {
  timestamps: true
});



const shiftSchema = new mongoose.Schema({
  shiftName: {
    type: String,
    required: true,
    unique: true, // Ensure each shift name is unique
  },
  startTime: {
    type: Date,
    required: true,
  },
  endTime: {
    type: Date,
    required: true,
  },
  shiftType: {
    type: String,
    enum: ["Day", "Night", "Rotating", "Flexible", "Other"],
    default: "Day",
  },
  description: {
    type: String,
    default: "",
  },
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
  }
}, {
  timestamps: true
});






const employeeSchema = new mongoose.Schema({
  personalInfo: {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
    },
    dob: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },
    mobile: {
      type: String,
    },
    WhatsAppNumber: {
      type: String,
    },
    fatherName: {
      type: String,
    },
    email: {
      type: String,
      match: /[a-z0-9]+@[a-z]+\.[a-z]{2,3}/,
    },
    photo: {
      type: String,
    },
  },
  address: {
    addressLine1: {
      type: String,
      required: true,
    },
    addressLine2: {
      type: String,
    },
    city: {
      type: String,
    },
    state: {
      type: String,
    },
    country: {
      type: String,
    },
    postalCode: {
      type: String,
    },
  },
  documents: {
    aadharNumber: {
      type: String,
      required: true,
      unique: true,
    },
    proofOfIdentity: {
      type: String,
    },
    proofOfAddress: {
      type: String,
    },
  },
  workDetails: {
    employeeId: {
      type: String,
      required: true,
      unique: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employeedepartment',
      required: true,
    },
    role: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EmployeeRole',
      required: true,
    },
    assignedShift: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shift',
      required: true,
    },
    dateOfJoining: {
      type: Date,
      required: true,
    },
    currentStatus: {
      type: String,
      enum: ['Active', 'On Leave', 'Resigned', 'Terminated'],
      default: 'Active',
    },
  },
  previousWorkDetails: {
    companyName: {
      type: String,
    },
    role: {
      type: String,
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    description: {
      type: String,
    },
    reasonForLeaving: {
      type: String,
    },
  },
  salaryDetails: {
    salaryType: {
      type: String,
      enum: ['Permanent', 'Per Visit', 'Hourly', 'Commission', 'Per Visit + Commission', 'Contractual'],
      required: true,
    },
    isEligibleForOvertime: {
      type: Boolean,
      default: false,
    },
    baseSalary: {
      type: Number,
      default: 0,
    },
    daPercentage: {
      type: Number,
      default: 0,
    },
    taAmount: {
      type: Number,
      default: 0,
    },
    hraPercentage: {
      type: Number,
      default: 0,
    },
    pfPercentage: {
      type: Number,
      default: 12,
    },
    esiPercentage: {
      type: Number,
      default: 0.75,
    },
    perVisitRate: {
      type: Number,
      default: 0,
    },
    commissionPercentage: {
      type: Number,
      default: 0,
    },
    hourlyRate: {
      type: Number,
      default: 0,
    },
    contractSalary: {
      type: Number,
      default: 0,
    },
  },
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
  }
}, {
  timestamps: true
});


const attendanceSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Leave'],
    default: 'Absent',
  },
}, { timestamps: true });



// const attendanceSchema = new mongoose.Schema({
//   employee: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "Employee",
//     required: true,
//   },
//   date: {
//     type: Date,
//     required: true,
//   },
//   checkIn: {
//     type: Date, 
//   },
//   checkOut: {
//     type: Date, 
//   },
//   workHours: {
//     type: Number, 
//     default: 0,
//   },
//   status: {
//     type: String,
//     enum: ["P", "HFP", "HHFP", "HP", "H", "A", "L"],
//     default: "A", 
//   },
//   remarks: {
//     type: String,
//     default: "",
//   },
//   machine: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "Machine", 
//   },
//   checkInStatus: {
//     type: String,
//     enum: ["OnTime", "Late", "Early"],
//     default: "OnTime", 
//   },
//   checkOutStatus: {
//     type: String,
//     enum: ["OnTime", "Early"],
//     default: "OnTime", 
//   },
//   lateMinutes: {
//     type: Number,
//     default: 0, 
//   },
//   shift: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "Shift", 
//   },
//   machineData: {
//     type: mongoose.Schema.Types.Mixed, 
//   },
//   status: {
//     type: String,
//     enum: ["active", "default", "inactive", "deleted"],
//     default: "active",
//     required: true,
//   }
// },{
//   timestamps:true
// });




const holidaySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["Public", "Company", "Religious", "Regional", "Other"],
    required: true,
  },
  region: {
    type: String,
    default: "", // Can be used to store region-specific holiday information
  },
  isRecurring: {
    type: Boolean,
    default: false,
  },
  recurrence: {
    type: String,
    enum: ["Annual", "FirstMondayOfMonth", "LastFridayOfMonth", "Other"],
    default: "Annual",
  },
  status: {
    type: String,
    enum: ["Confirmed", "Tentative", "Cancelled"],
    default: "Confirmed",
  },
  customData: {
    type: mongoose.Schema.Types.Mixed, // Custom field for additional data specific to region/country
  },
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
  }
}, {
  timestamps: true
});


const leaveSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
  },
  leaveType: {
    type: String,
    required: true,
    enum: ["Sick", "Vacation", "Maternity", "Paternity", "Unpaid", "Other"],
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  totalDays: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending",
  },
  reason: {
    type: String,
    default: "",
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    default: null,
  },
  remarks: {
    type: String,
    default: "",
  },
  region: {
    type: String,
    default: "", // This allows for country-specific leave policies
  },
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
  }
}, {
  timestamps: true
});


const payrollSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
  },
  salaryMonth: {
    type: Date,
    required: true, // Date representing the month and year of the payroll
  },
  baseSalary: {
    type: Number,
    default: 0,
  },
  daAmount: {
    type: Number,
    default: 0, // Dearness Allowance (DA)
  },
  taAmount: {
    type: Number,
    default: 0, // Travel Allowance (TA)
  },
  hraAmount: {
    type: Number,
    default: 0, // House Rent Allowance (HRA)
  },
  pfAmount: {
    type: Number,
    default: 0, // Provident Fund (PF) deduction
  },
  esiAmount: {
    type: Number,
    default: 0, // Employee State Insurance (ESI) deduction
  },
  grossSalary: {
    type: Number,
    default: 0, // Calculated Gross Salary
  },
  deductions: {
    type: Number,
    default: 0, // Total deductions
  },
  netSalary: {
    type: Number,
    default: 0, // Net Salary after deductions
  },
  bonuses: {
    type: Number,
    default: 0, // Bonus
  },
  overtimeAmount: {
    type: Number,
    default: 0, // Overtime pay (if any)
  },
  isPaid: {
    type: Boolean,
    default: false, // Whether the payroll is paid or not
  },
  paidAmount:{
    type: Number,
    default : 0
  },
  dueAmount:{
    type:Number,
    default:0
  },
  status: {
    type: String,
    enum: ["active", "default", "inactive", "deleted"],
    default: "active",
    required: true,
  }
}, {
  timestamps: true,
});




attendanceSchema.methods.isOnTime = function () {
  if (!this.shift || !this.checkIn) return false;
  const shiftStart = this.shift.startTime;
  const checkInTime = new Date(this.checkIn);
  const shiftGracePeriod = 15;

  return checkInTime <= new Date(shiftStart.getTime() + shiftGracePeriod * 60000);
};

attendanceSchema.methods.updateWorkHours = function () {
  if (this.checkIn && this.checkOut) {
    const workDuration = new Date(this.checkOut) - new Date(this.checkIn);
    this.workHours = workDuration / 3600000;
  }
};

attendanceSchema.methods.calculateOvertime = function () {
  const employee = this.employee;

  if (!employee.salaryDetails.isEligibleForOvertime) {
    return 0; // If the employee is not eligible, no overtime pay
  }
  const shift = this.shift;
  const workHours = this.workHours;


  // Check if the employee has worked overtime
  const overtimeHours = workHours - (shift.endTime - shift.startTime) / 3600000; // Hours worked beyond shift time

  if (overtimeHours > 0) {
    // Assuming overtime rate is a percentage of base salary (or hourly rate)
    const overtimeRate = employee.salaryDetails.hourlyRate;
    return overtimeHours * overtimeRate;
  }

  return 0; // No overtime
};


// payrollSchema.methods.calculateSalary = function () {
//   const employee = this.employee;

//   const salaryDetails = employee.salaryDetails;

//   // Calculate allowances
//   const daAmount = (salaryDetails.daPercentage / 100) * salaryDetails.baseSalary;
//   const taAmount = salaryDetails.taAmount;
//   const hraAmount = (salaryDetails.hraPercentage / 100) * salaryDetails.baseSalary;

//   // Calculate deductions
//   const pfAmount = (salaryDetails.pfPercentage / 100) * salaryDetails.baseSalary;
//   const esiAmount = (salaryDetails.esiPercentage / 100) * salaryDetails.baseSalary;

//   // Overtime logic (can be calculated based on attendance records or hours worked)
//   const overtimeAmount = this.overtimeAmount || 0;

//   // Bonuses (can be a fixed amount or a percentage)
//   const bonuses = this.bonuses || 0;

//   // Gross Salary
//   const grossSalary = salaryDetails.baseSalary + daAmount + taAmount + hraAmount + bonuses + overtimeAmount;

//   // Deductions
//   const deductions = pfAmount + esiAmount;

//   // Net Salary
//   const netSalary = grossSalary - deductions;

//   // Assign calculated values to payroll
//   this.daAmount = daAmount;
//   this.taAmount = taAmount;
//   this.hraAmount = hraAmount;
//   this.pfAmount = pfAmount;
//   this.esiAmount = esiAmount;
//   this.grossSalary = grossSalary;
//   this.deductions = deductions;
//   this.netSalary = netSalary;
// };


employeeSchema.methods.calculateSalary = async function (attendanceRecords, year, month) {
  const employee = this;

  // Calculate Allowances
  if (employee.salaryDetails.salaryType === "Permanent") {
    const baseSalary = employee.salaryDetails.baseSalary
    const daAmount = (employee.salaryDetails.daPercentage / 100) * employee.salaryDetails.baseSalary;
    const taAmount = employee.salaryDetails.taAmount;
    const hraAmount = (employee.salaryDetails.hraPercentage / 100) * employee.salaryDetails.baseSalary;

    // Calculate Deductions
    const pfAmount = (employee.salaryDetails.pfPercentage / 100) * employee.salaryDetails.baseSalary;
    const esiAmount = (employee.salaryDetails.esiPercentage / 100) * employee.salaryDetails.baseSalary;

    // Calculate Gross Salary (monthly)
    const grossSalary = employee.salaryDetails.baseSalary + daAmount + taAmount + hraAmount;

    // Calculate Attendance Deductions
    const workingDaysInMonth = new Date(year, month, 0).getDate(); // Total days in month
    const presentDays = attendanceRecords.filter(record => record.status === 'Present').length;
    const absentDays = workingDaysInMonth - presentDays;
    const dailyRate = employee.salaryDetails.baseSalary / workingDaysInMonth;
    const attendanceDeductions = absentDays * dailyRate;

    // Final Monthly Salary Calculation
    const finalGrossSalary = grossSalary - attendanceDeductions;
    const deductions = pfAmount + esiAmount;
    let netSalary = finalGrossSalary - deductions;

    // Calculate Annual Gross Salary for Tax Calculation
    const annualGrossSalary = grossSalary * 12; // Assuming base salary is monthly, calculate annual gross salary

    // Apply Tax Based on Slabs for FY 2024-25
    let annualTax = 0;

    if (annualGrossSalary > 1500000) {
      annualTax = (annualGrossSalary - 1500000) * 0.30;
      annualTax += 50000; // ₹12 lakh to ₹15 lakh (20%)
      annualTax += 30000; // ₹10 lakh to ₹12 lakh (15%)
      annualTax += 20000; // ₹7 lakh to ₹10 lakh (10%)
      annualTax += 20000; // ₹3 lakh to ₹7 lakh (5%)
    } else if (annualGrossSalary > 1200000) {
      annualTax = (annualGrossSalary - 1200000) * 0.20;
      annualTax += 50000; // ₹10 lakh to ₹12 lakh (15%)
      annualTax += 30000; // ₹7 lakh to ₹10 lakh (10%)
      annualTax += 20000; // ₹3 lakh to ₹7 lakh (5%)
    } else if (annualGrossSalary > 1000000) {
      annualTax = (annualGrossSalary - 1000000) * 0.15;
      annualTax += 30000; // ₹7 lakh to ₹10 lakh (10%)
      annualTax += 20000; // ₹3 lakh to ₹7 lakh (5%)
    } else if (annualGrossSalary > 700000) {
      annualTax = (annualGrossSalary - 700000) * 0.10;
      annualTax += 20000; // ₹3 lakh to ₹7 lakh (5%)
    } else if (annualGrossSalary > 300000) {
      annualTax = (annualGrossSalary - 300000) * 0.05;
    }

    // Convert Annual Tax to Monthly Tax Deduction
    const monthlyTax = annualTax / 12;

    // Apply TDS Deduction Based on Taxable Income if Net Salary is > ₹50,000
    if (netSalary > 50000) {
      netSalary -= monthlyTax; // Deduct the tax from net salary
    }

    // Return Calculated Salary Details
    return {
      baseSalary,
      grossSalary: finalGrossSalary,
      netSalary,
      daAmount,
      taAmount,
      hraAmount,
      pfAmount,
      esiAmount,
      deductions,
      monthlyTax,
      annualTax,
      attendanceDeductions,
      presentDays,
      absentDays,
    };
  }

  if (employee.salaryDetails.salaryType === "Per Visit") {
    const perVisitRate = employee.salaryDetails.perVisitRate
    // Calculate Attendance Deductions
    const workingDaysInMonth = new Date(year, month, 0).getDate(); // Total days in month
    const presentDays = attendanceRecords.filter(record => record.status === 'Present').length;
    const absentDays = workingDaysInMonth - presentDays;


    // Calculate Gross Salary (monthly)
    const grossSalary = employee.salaryDetails.perVisitRate * presentDays ;

    // Final Monthly Salary Calculation
    let netSalary = grossSalary;

    
    return {
      perVisitRate,
      grossSalary,
      netSalary,
      presentDays,
      absentDays,
    };
  }
};




module.exports = {
  Employeedepartment: mongoose.model("Employeedepartment", employeedepartmentSchema),
  EmployeeRole: mongoose.model("EmployeeRole", employeeRoleSchema),
  Machine: mongoose.model("Machine", machineSchema),
  Shift: mongoose.model("Shift", shiftSchema),
  Employee: mongoose.model("Employee", employeeSchema),
  Attendance: mongoose.model("Attendance", attendanceSchema),
  Holiday: mongoose.model("Holiday", holidaySchema),
  Leave: mongoose.model("Leave", leaveSchema),
  Payroll: mongoose.model("Payroll", payrollSchema),
};
