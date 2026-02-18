const excelToJson = require('convert-excel-to-json');
const Specimen = require('../models/SpecimenMasterModel');
const Category = require("../models/LisCategoryMasterModel")


exports.parseExcelData = (file) => {
    return new Promise((resolve, reject) => {
        const result = excelToJson({
            source: file.buffer,
            header: { rows: 1 },
            columnToKey: {
                A: 'test_item_name',
                B: 'unit_name',
                C: 'test_for',
                D: 'method_name',
                E: 'default_value',
                F: 'font_type',
                G: 'is_numeric_res',
                H: 'sms_name',
                I: 'specimen_name', 
                J: 'decimal_place',
                K: 'image_status',
                L: 'general_from',
                M: 'general_to',
                N: 'male_from',
                O: 'male_to',
                P: 'female_from',
                Q: 'female_to',
                R: 'child_from',
                S: 'child_to',
                T: 'cric_general_from',
                U: 'cric_general_to',
                V: 'cric_male_from',
                W: 'cric_male_to',
                X: 'cric_female_from',
                Y: 'cric_female_to',
                Z: 'cric_child_from',
                AA: 'cric_child_to',
                AB: 'linear_from',
                AC: 'linear_to',
                AD: 'ref_range_in_text',
                AE: 'status',
                AF: 'category', 
            },
        });

        if (result.Sheet1) {
            resolve(result.Sheet1);
        } else {
            reject('No data found in the Excel file');
        }
    });
};

exports.findOrCreateSpecimen = async (specimenName) => {
    try {
        let specimen = await Specimen.findOneAndUpdate(
            { specimen_name: specimenName }, // Adjust the field based on your specimen schema
            { $setOnInsert: { name: specimenName, createdAt: new Date() } },
            { upsert: true, new: true, runValidators: true }
        );

        return specimen;
    } catch (error) {
        console.error('Error finding or creating specimen:', error);
        throw new Error('Error processing specimen');
    }
}

exports.findOrCreatecategory = async (categoryName) => {
    try {
        let CategoryName = await  Category.findOneAndUpdate(
            { category_name: categoryName }, // Adjust the field based on your specimen schema
            { $setOnInsert: { name: categoryName, createdAt: new Date() } },
            { upsert: true, new: true, runValidators: true }
        );

        return CategoryName;
    } catch (error) {
        console.error('Error finding or creating CategoryName:', error);
        throw new Error('Error processing CategoryName');
    }
}