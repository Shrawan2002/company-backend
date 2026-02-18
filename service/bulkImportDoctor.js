const DoctorUnit = require('../models/DoctorUnitModel');
const Speciality = require('../models/SpecialityModel');
const Department = require('../models/DepartmentModel');
const Feegroup = require('../models/FeeGroupModel');
const excelToJson = require('convert-excel-to-json');

// Parse the uploaded Excel data
exports.parseExcelData = (file) => {
    return new Promise((resolve, reject) => {
        const result = excelToJson({
            source: file.buffer,
            header: { rows: 1 },
            columnToKey: {
                A: 'address_country',
                B: 'address_town',
                C: 'address_state',
                D: 'address_line',
                E: 'address_city',
                F: 'staff_type',
                G: 'code_alias',
                H: 'reg_no',
                I: 'type',
                J: 'gender',
                K: 'license_no',
                L: 'name',
                M: 'mobile_no',
                N: 'doctor_unit',
                O: 'qualification_1',
                P: 'qualification_2',
                Q: 'speciality',
                R: 'designation',
                S: 'department',
                T: 'job_exp',
                U: 'shift',
                V: 'opd_room',
                W: 'opd_floor',
                X: 'ot_doctor',
                Y: 'ot_booking_limit',
                Z: 'heading',
                AA: 'indoor_visit',
                AB: 'reference',
                AC: 'location',
                AD: 'feegroup',
                AE: 'doctype',
                AF: 'consultancy',
                AG: 'vaccination',
                AH: 'opd_allowed',
                AI: 're_visit_validity',
                AJ: 'free_revisits',
                AK: 'procedure',
                AL: 'status',
            },
        });

        if (result.Sheet1) {
            resolve(result.Sheet1);
        } else {
            reject('No data found in the Excel file');
        }
    });
};

// Find or create main_group and sub_group by name
exports.findOrCreate = async (doctorUnitName, specialityName, departmentName, feegroupName) => {
    try {
        // Ensure names are strings
        doctorUnitName = String(doctorUnitName);
        specialityName = String(specialityName);
        departmentName = String(departmentName);
        feegroupName = String(feegroupName);

        // Find or create doctor unit
        let doctorUnit = await DoctorUnit.findOneAndUpdate(
            { unit: doctorUnitName },
            { $setOnInsert: { status: 'active', createdAt: new Date() } },
            { upsert: true, new: true, runValidators: true }
        );

        // Find or create speciality
        let speciality = await Speciality.findOneAndUpdate(
            { speciality: specialityName },
            { $setOnInsert: { status: 'active', createdAt: new Date() } },
            { upsert: true, new: true, runValidators: true }
        );

        // Find or create department
        let department = await Department.findOneAndUpdate(
            { department: departmentName },
            { $setOnInsert: { status: 'active', createdAt: new Date() } },
            { upsert: true, new: true, runValidators: true }
        );

        // Find or create feegroup
        let feegroup = await Feegroup.findOneAndUpdate(
            { feegroup: feegroupName },
            { $setOnInsert: { status: 'active', createdAt: new Date() } },
            { upsert: true, new: true, runValidators: true }
        );

        return { doctorUnit, speciality, department, feegroup };
    } catch (error) {
        console.error('Error finding or creating doctor unit, speciality, department, or feegroup:', error);
        throw new Error('Error processing doctor unit, speciality, department, or feegroup');
    }
};



