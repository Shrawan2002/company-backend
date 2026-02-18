const mongoose = require('mongoose');

const allLabTests = [
    
    {
        test_name: "Hemoglobin",
        shortName: "Hb",
        lonicCode: "LP15196-9",
        code: "HEMO001",
        category: "68e355c2a895ac1e1d02e74e", // Haematology
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        sampleVolume: { amount: 2, unit: "ml" },
        additionalTubes: [],
        collectionInstructions: [
            {
                instruction: "Mix tube gently by inverting 8-10 times immediately after collection",
                type: "during_collection",
                critical: true
            }
        ],
        fastingRequired: false,
        specialPreparation: "No special preparation required",
        optimalCollectionTime: "Anytime",
        stability: {
            roomTemp: 48,
            refrigerated: 72,
            frozen: 30
        },
        cannotCollectWith: [],
        turnaroundTime: {
            routine: 2,
            stat: 1,
            unit: "hours"
        },
        storagetype: "Refrigerated",
        price: 150,
        testType: "single_parameter",
        parameters: [{
            name: "hemoglobin",
            label: "Hemoglobin",
            unit: "g/dL",
            inputType: "numeric",
            referenceRangeText: "Male: 13.0-17.0 g/dL, Female: 12.0-15.0 g/dL",
            referenceRanges: [
                {
                    gender: "male",
                    age_from: 18,
                    age_to: 60,
                    range_from: 13.0,
                    range_to: 17.0
                },
                {
                    gender: "female",
                    age_from: 18,
                    age_to: 60,
                    range_from: 12.0,
                    range_to: 15.0
                }
            ],
            helpDescriptions: "Hemoglobin carries oxygen in blood. Low levels indicate anemia.",
            decimalPlaces: 1
        }],
        method: "Automated hematology analyzer - Cyanmethemoglobin method",
        instrument: "Sysmex XN-1000",
        interpretation: "Normal: No anemia\nLow: Possible anemia\nHigh: Polycythemia",
        notes: "Stable at room temperature for 48 hours",
        comments: "Critical value: <7.0 g/dL or >20.0 g/dL",
        status: "active"
    },

    {
        test_name: "Total Leukocyte Count",
        shortName: "TLC",
        lonicCode: "LP15198-5",
        code: "TLC002",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        sampleVolume: { amount: 2, unit: "ml" },
        additionalTubes: [],
        collectionInstructions: [
            {
                instruction: "Mix EDTA tube thoroughly immediately after collection",
                type: "during_collection",
                critical: true
            }
        ],
        fastingRequired: false,
        optimalCollectionTime: "Anytime",
        stability: {
            roomTemp: 24,
            refrigerated: 48,
            frozen: 720
        },
        turnaroundTime: {
            routine: 2,
            stat: 1,
            unit: "hours"
        },
        storagetype: "Room Temperature",
        price: 200,
        testType: "single_parameter",
        parameters: [{
            name: "tlc",
            label: "Total Leukocyte Count",
            unit: "×10³/μL",
            inputType: "numeric",
            referenceRangeText: "4.0-11.0 ×10³/μL",
            referenceRanges: [
                {
                    gender: "all",
                    age_from: 18,
                    age_to: 60,
                    range_from: 4.0,
                    range_to: 11.0
                }
            ],
            helpDescriptions: "Total white blood cell count. Elevated in infections.",
            decimalPlaces: 2
        }],
        method: "Automated hematology analyzer - Impedance method",
        instrument: "Sysmex XN-1000",
        interpretation: "Normal: No infection/inflammation\nHigh: Infection, inflammation, leukemia\nLow: Bone marrow suppression",
        status: "active"
    },

    {
        test_name: "Differential Leucocyte Count",
        shortName: "DLC",
        lonicCode: "LP15200-9",
        code: "DLC003",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        sampleVolume: { amount: 2, unit: "ml" },
        collectionInstructions: [
            {
                instruction: "Prepare blood smear within 2 hours of collection",
                type: "post_collection",
                critical: false
            }
        ],
        fastingRequired: false,
        turnaroundTime: {
            routine: 3,
            stat: 2,
            unit: "hours"
        },
        storagetype: "Room Temperature",
        price: 300,
        testType: "multi_parameter",
        parameters: [
            {
                name: "neutrophils",
                label: "Neutrophils",
                unit: "%",
                inputType: "numeric",
                referenceRangeText: "40-75%",
                decimalPlaces: 1
            },
            {
                name: "lymphocytes",
                label: "Lymphocytes",
                unit: "%",
                inputType: "numeric",
                referenceRangeText: "20-45%",
                decimalPlaces: 1
            },
            {
                name: "monocytes",
                label: "Monocytes",
                unit: "%",
                inputType: "numeric",
                referenceRangeText: "2-10%",
                decimalPlaces: 1
            },
            {
                name: "eosinophils",
                label: "Eosinophils",
                unit: "%",
                inputType: "numeric",
                referenceRangeText: "1-6%",
                decimalPlaces: 1
            },
            {
                name: "basophils",
                label: "Basophils",
                unit: "%",
                inputType: "numeric",
                referenceRangeText: "0-2%",
                decimalPlaces: 1
            }
        ],
        method: "Manual microscopy / Automated analyzer",
        instrument: "Sysmex XN-1000",
        interpretation: "Neutrophilia: Bacterial infection\nLymphocytosis: Viral infection\nEosinophilia: Allergy, parasites",
        status: "active"
    },

    {
        test_name: "Differential Leukocyte Count (Absolute count)",
        shortName: "DLC Absolute",
        lonicCode: "LP15201-7",
        code: "DLCA004",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        sampleVolume: { amount: 2, unit: "ml" },
        testType: "multi_parameter",
        parameters: [
            {
                name: "abs_neutrophils",
                label: "Neutrophils (Absolute)",
                unit: "×10³/μL",
                inputType: "numeric",
                referenceRangeText: "2.0-7.5 ×10³/μL",
                decimalPlaces: 2
            },
            {
                name: "abs_lymphocytes",
                label: "Lymphocytes (Absolute)",
                unit: "×10³/μL",
                inputType: "numeric",
                referenceRangeText: "1.0-4.0 ×10³/μL",
                decimalPlaces: 2
            },
            {
                name: "abs_monocytes",
                label: "Monocytes (Absolute)",
                unit: "×10³/μL",
                inputType: "numeric",
                referenceRangeText: "0.2-1.0 ×10³/μL",
                decimalPlaces: 2
            },
            {
                name: "abs_eosinophils",
                label: "Eosinophils (Absolute)",
                unit: "×10³/μL",
                inputType: "numeric",
                referenceRangeText: "0.04-0.4 ×10³/μL",
                decimalPlaces: 2
            },
            {
                name: "abs_basophils",
                label: "Basophils (Absolute)",
                unit: "×10³/μL",
                inputType: "numeric",
                referenceRangeText: "0.01-0.1 ×10³/μL",
                decimalPlaces: 2
            }
        ],
        method: "Calculated from DLC and TLC",
        price: 350,
        status: "active"
    },

    {
        test_name: "Erythrocyte sedimentation rate (Westergren)",
        shortName: "ESR (Westergren)",
        lonicCode: "LP15203-3",
        code: "ESRW005",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434cd", // Black top
        sampleType: "blood",
        sampleVolume: { amount: 2, unit: "ml" },
        collectionInstructions: [
            {
                instruction: "Fill exactly to the mark on ESR tube",
                type: "during_collection",
                critical: true
            },
            {
                instruction: "Mix thoroughly with anticoagulant",
                type: "during_collection",
                critical: true
            }
        ],
        turnaroundTime: {
            routine: 24,
            stat: 2,
            unit: "hours"
        },
        storagetype: "Room Temperature",
        price: 180,
        testType: "single_parameter",
        parameters: [{
            name: "esr_westergren",
            label: "ESR (Westergren)",
            unit: "mm/hr",
            inputType: "numeric",
            referenceRangeText: "Male: 0-15 mm/hr, Female: 0-20 mm/hr",
            referenceRanges: [
                {
                    gender: "male",
                    age_from: 18,
                    age_to: 50,
                    range_from: 0,
                    range_to: 15
                },
                {
                    gender: "female",
                    age_from: 18,
                    age_to: 50,
                    range_from: 0,
                    range_to: 20
                }
            ],
            decimalPlaces: 0
        }],
        method: "Westergren method",
        interpretation: "Elevated in inflammation, infection, autoimmune diseases",
        status: "active"
    },

    {
        test_name: "Erythrocyte Sedimentation Rate (Wintrobe)",
        shortName: "ESR (Wintrobe)",
        lonicCode: "LP15204-1",
        code: "ESRWI006",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "esr_wintrobe",
            label: "ESR (Wintrobe)",
            unit: "mm/hr",
            inputType: "numeric",
            referenceRangeText: "Male: 0-9 mm/hr, Female: 0-20 mm/hr",
            decimalPlaces: 0
        }],
        method: "Wintrobe method",
        price: 180,
        status: "active"
    },

    {
        test_name: "Platelet Count",
        shortName: "Platelet Count",
        lonicCode: "LP15205-8",
        code: "PLT007",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "platelet_count",
            label: "Platelet Count",
            unit: "×10³/μL",
            inputType: "numeric",
            referenceRangeText: "150-450 ×10³/μL",
            referenceRanges: [
                {
                    gender: "all",
                    age_from: 18,
                    age_to: 60,
                    range_from: 150,
                    range_to: 450
                }
            ],
            helpDescriptions: "Platelets help in blood clotting",
            decimalPlaces: 0
        }],
        method: "Automated hematology analyzer",
        interpretation: "Low: Bleeding risk\nHigh: Thrombosis risk",
        price: 200,
        status: "active"
    },

    {
        test_name: "Absolute Eosinophil Count",
        shortName: "AEC",
        lonicCode: "LP15206-6",
        code: "AEC008",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "aec",
            label: "Absolute Eosinophil Count",
            unit: "cells/μL",
            inputType: "numeric",
            referenceRangeText: "40-400 cells/μL",
            decimalPlaces: 0
        }],
        method: "Manual counting chamber / Automated",
        interpretation: "Elevated in allergies, parasitic infections",
        price: 250,
        status: "active"
    },

    {
        test_name: "Blood Group & Rh.",
        shortName: "Blood Group",
        lonicCode: "LP15207-4",
        code: "BGRP009",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "multi_parameter",
        parameters: [
            {
                name: "blood_group",
                label: "Blood Group",
                inputType: "text",
                defaultResult: "",
                referenceRangeText: "A, B, AB, O"
            },
            {
                name: "rh_factor",
                label: "Rh Factor",
                inputType: "text",
                defaultResult: "",
                referenceRangeText: "Positive, Negative"
            }
        ],
        method: "Slide agglutination / Tube method",
        interpretation: "Determines blood compatibility for transfusion",
        price: 300,
        status: "active"
    },

    {
        test_name: "Bleeding Time",
        shortName: "BT",
        lonicCode: "LP15208-2",
        code: "BT010",
        category: "68e355c2a895ac1e1d02e74e",
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "bleeding_time",
            label: "Bleeding Time",
            unit: "minutes",
            inputType: "numeric",
            referenceRangeText: "2-9 minutes",
            decimalPlaces: 1
        }],
        method: "Ivy method",
        interpretation: "Prolonged in platelet disorders, von Willebrand disease",
        price: 350,
        status: "active"
    },

    // ========== BIOCHEMISTRY TESTS ==========
    {
        test_name: "Serum Creatinine",
        shortName: "Creatinine",
        lonicCode: "LP15209-0",
        code: "CREAT011",
        category: "68e355cca895ac1e1d02e750", // Biochemistry
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        sampleVolume: { amount: 3, unit: "ml" },
        collectionInstructions: [
            {
                instruction: "Allow blood to clot for 30 minutes at room temperature",
                type: "post_collection",
                critical: false
            },
            {
                instruction: "Centrifuge at 3000 rpm for 10 minutes",
                type: "post_collection",
                critical: true
            }
        ],
        fastingRequired: false,
        turnaroundTime: {
            routine: 4,
            stat: 2,
            unit: "hours"
        },
        storagetype: "Refrigerated",
        price: 200,
        testType: "single_parameter",
        parameters: [{
            name: "creatinine",
            label: "Serum Creatinine",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "Male: 0.7-1.3 mg/dL, Female: 0.6-1.1 mg/dL",
            referenceRanges: [
                {
                    gender: "male",
                    age_from: 18,
                    age_to: 60,
                    range_from: 0.7,
                    range_to: 1.3
                },
                {
                    gender: "female",
                    age_from: 18,
                    age_to: 60,
                    range_from: 0.6,
                    range_to: 1.1
                }
            ],
            helpDescriptions: "Waste product from muscle metabolism. Indicator of kidney function.",
            decimalPlaces: 2
        }],
        method: "Jaffe method / Enzymatic method",
        instrument: "Architect ci4100",
        interpretation: "Elevated in renal impairment, muscle diseases",
        notes: "Avoid hemolyzed samples",
        comments: "Critical value: >4.0 mg/dL",
        status: "active"
    },

    {
        test_name: "Serum Urea",
        shortName: "Urea",
        lonicCode: "LP15210-8",
        code: "UREA012",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "urea",
            label: "Serum Urea",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "15-45 mg/dL",
            decimalPlaces: 1
        }],
        method: "Urease-Berthelot method",
        price: 180,
        status: "active"
    },

    {
        test_name: "Fasting Blood Sugar",
        shortName: "FBS",
        lonicCode: "LP15211-6",
        code: "FBS013",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c9", // Gray FL
        sampleType: "blood",
        sampleVolume: { amount: 2, unit: "ml" },
        collectionInstructions: [
            {
                instruction: "Patient must fast for 8-12 hours before collection",
                type: "preparation",
                critical: true
            },
            {
                instruction: "Water is allowed during fasting period",
                type: "preparation",
                critical: false
            }
        ],
        fastingRequired: true,
        fastingHours: 8,
        specialPreparation: "No food or beverages (except water) for 8 hours",
        optimalCollectionTime: "Morning",
        stability: {
            roomTemp: 4,
            refrigerated: 24,
            frozen: 30
        },
        turnaroundTime: {
            routine: 3,
            stat: 1,
            unit: "hours"
        },
        storagetype: "Refrigerated",
        price: 150,
        testType: "single_parameter",
        parameters: [{
            name: "fbs",
            label: "Fasting Blood Sugar",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "70-100 mg/dL",
            referenceRanges: [
                {
                    gender: "all",
                    age_from: 18,
                    age_to: 60,
                    range_from: 70,
                    range_to: 100
                }
            ],
            helpDescriptions: "Measures blood glucose after fasting. Screening for diabetes.",
            decimalPlaces: 0
        }],
        method: "Hexokinase / Glucose oxidase method",
        instrument: "Architect ci4100",
        interpretation: "Normal: <100 mg/dL\nPrediabetes: 100-125 mg/dL\nDiabetes: ≥126 mg/dL",
        notes: "Process within 4 hours if not in fluoride tube",
        comments: "Critical value: <50 mg/dL or >400 mg/dL",
        status: "active"
    },

    {
        test_name: "Blood Sugar PP",
        shortName: "PPBS",
        lonicCode: "LP15212-4",
        code: "PPBS014",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c9", // Gray FL
        sampleType: "blood",
        collectionInstructions: [
            {
                instruction: "Collect exactly 2 hours after start of meal",
                type: "during_collection",
                critical: true
            }
        ],
        turnaroundTime: {
            routine: 3,
            stat: 1,
            unit: "hours"
        },
        price: 150,
        testType: "single_parameter",
        parameters: [{
            name: "ppbs",
            label: "Post Prandial Blood Sugar",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "<140 mg/dL",
            decimalPlaces: 0
        }],
        method: "Hexokinase method",
        interpretation: "Normal: <140 mg/dL\nPrediabetes: 140-199 mg/dL\nDiabetes: ≥200 mg/dL",
        status: "active"
    },

    {
        test_name: "Serum Bilirubin (Total)",
        shortName: "Total Bilirubin",
        lonicCode: "LP15213-2",
        code: "TBIL015",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "total_bilirubin",
            label: "Total Bilirubin",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "0.2-1.2 mg/dL",
            decimalPlaces: 2
        }],
        method: "Diazo method",
        price: 200,
        status: "active"
    },

    {
        test_name: "Serum Bilirubin (Direct)",
        shortName: "Direct Bilirubin",
        lonicCode: "LP15214-0",
        code: "DBIL016",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "direct_bilirubin",
            label: "Direct Bilirubin",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "0.0-0.3 mg/dL",
            decimalPlaces: 2
        }],
        method: "Diazo method",
        price: 200,
        status: "active"
    },

    {
        test_name: "Serum Bilirubin (Indirect)",
        shortName: "Indirect Bilirubin",
        lonicCode: "LP15215-7",
        code: "IBIL017",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "indirect_bilirubin",
            label: "Indirect Bilirubin",
            unit: "mg/dL",
            inputType: "calculated",
            formula: "total_bilirubin - direct_bilirubin",
            isCalculated: true,
            dependsOn: ["total_bilirubin", "direct_bilirubin"],
            referenceRangeText: "0.2-0.9 mg/dL",
            decimalPlaces: 2
        }],
        method: "Calculated",
        price: 100,
        status: "active"
    },



    {
        test_name: "Serum Uric Acid",
        shortName: "Uric Acid",
        lonicCode: "LP15217-3",
        code: "URIC019",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        sampleVolume: { amount: 3, unit: "ml" },
        collectionInstructions: [
            {
                instruction: "Avoid strenuous exercise before test",
                type: "preparation",
                critical: false
            }
        ],
        fastingRequired: false,
        turnaroundTime: {
            routine: 4,
            stat: 2,
            unit: "hours"
        },
        storagetype: "Refrigerated",
        price: 220,
        testType: "single_parameter",
        parameters: [{
            name: "uric_acid",
            label: "Serum Uric Acid",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "Male: 3.4-7.0 mg/dL, Female: 2.4-6.0 mg/dL",
            referenceRanges: [
                {
                    gender: "male",
                    age_from: 18,
                    age_to: 60,
                    range_from: 3.4,
                    range_to: 7.0
                },
                {
                    gender: "female",
                    age_from: 18,
                    age_to: 60,
                    range_from: 2.4,
                    range_to: 6.0
                }
            ],
            helpDescriptions: "Waste product from purine metabolism. Elevated in gout.",
            decimalPlaces: 1
        }],
        method: "Uricase-PAP method",
        instrument: "Architect ci4100",
        interpretation: "Elevated: Gout, kidney disease, metabolic syndrome",
        status: "active"
    },

    {
        test_name: "SGPT (ALT)",
        shortName: "SGPT",
        lonicCode: "LP15218-1",
        code: "ALT020",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "alt",
            label: "SGPT (ALT)",
            unit: "U/L",
            inputType: "numeric",
            referenceRangeText: "7-56 U/L",
            decimalPlaces: 0
        }],
        method: "IFCC method",
        price: 200,
        status: "active"
    },

    {
        test_name: "SGOT (AST)",
        shortName: "SGOT",
        lonicCode: "LP15219-9",
        code: "AST021",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ast",
            label: "SGOT (AST)",
            unit: "U/L",
            inputType: "numeric",
            referenceRangeText: "10-40 U/L",
            decimalPlaces: 0
        }],
        method: "IFCC method",
        price: 200,
        status: "active"
    },

    {
        test_name: "Serum Protein",
        shortName: "Total Protein",
        lonicCode: "LP15220-7",
        code: "TP022",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "total_protein",
            label: "Serum Protein",
            unit: "g/dL",
            inputType: "numeric",
            referenceRangeText: "6.0-8.3 g/dL",
            decimalPlaces: 1
        }],
        method: "Biuret method",
        price: 180,
        status: "active"
    },

    {
        test_name: "Serum Albumin",
        shortName: "Albumin",
        lonicCode: "LP15221-5",
        code: "ALB023",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "albumin",
            label: "Serum Albumin",
            unit: "g/dL",
            inputType: "numeric",
            referenceRangeText: "3.5-5.2 g/dL",
            decimalPlaces: 1
        }],
        method: "BCG method",
        price: 180,
        status: "active"
    },

    {
        test_name: "Serum Alkaline Phosphatase",
        shortName: "ALP",
        lonicCode: "LP15222-3",
        code: "ALP024",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "alp",
            label: "Alkaline Phosphatase",
            unit: "U/L",
            inputType: "numeric",
            referenceRangeText: "44-147 U/L",
            decimalPlaces: 0
        }],
        method: "AMP buffer method",
        price: 200,
        status: "active"
    },

    {
        test_name: "Total Cholesterol",
        shortName: "Cholesterol",
        lonicCode: "LP15223-1",
        code: "CHOL025",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        fastingRequired: true,
        fastingHours: 12,
        testType: "single_parameter",
        parameters: [{
            name: "total_chol",
            label: "Total Cholesterol",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "<200 mg/dL",
            decimalPlaces: 0
        }],
        method: "CHOD-PAP method",
        price: 180,
        status: "active"
    },

    {
        test_name: "Triglycerides",
        shortName: "TG",
        lonicCode: "LP15224-9",
        code: "TG026",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        fastingRequired: true,
        fastingHours: 12,
        testType: "single_parameter",
        parameters: [{
            name: "triglycerides",
            label: "Triglycerides",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "<150 mg/dL",
            decimalPlaces: 0
        }],
        method: "GPO-PAP method",
        price: 200,
        status: "active"
    },

    {
        test_name: "HDL Cholesterol",
        shortName: "HDL Cholesterol",
        lonicCode: "LP15225-6",
        code: "HDL027",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        fastingRequired: true,
        fastingHours: 12,
        testType: "single_parameter",
        parameters: [{
            name: "hdl",
            label: "HDL Cholesterol",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: ">40 mg/dL",
            decimalPlaces: 0
        }],
        method: "Homogeneous enzymatic",
        price: 250,
        status: "active"
    },

    {
        test_name: "LDL Cholesterol",
        shortName: "LDL Cholesterol",
        lonicCode: "LP15226-4",
        code: "LDL028",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        fastingRequired: true,
        fastingHours: 12,
        testType: "calculated",
        parameters: [{
            name: "ldl",
            label: "LDL Cholesterol",
            unit: "mg/dL",
            inputType: "calculated",
            formula: "total_chol - hdl - (triglycerides / 5)",
            isCalculated: true,
            dependsOn: ["total_chol", "hdl", "triglycerides"],
            referenceRangeText: "<100 mg/dL",
            decimalPlaces: 0
        }],
        method: "Friedewald calculation",
        price: 150,
        status: "active"
    },

    {
        test_name: "VLDL Cholesterol",
        shortName: "VLDL Cholesterol",
        lonicCode: "LP15227-2",
        code: "VLDL029",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "vldl",
            label: "VLDL Cholesterol",
            unit: "mg/dL",
            inputType: "calculated",
            formula: "triglycerides / 5",
            isCalculated: true,
            dependsOn: ["triglycerides"],
            referenceRangeText: "<30 mg/dL",
            decimalPlaces: 0
        }],
        method: "Calculated",
        price: 100,
        status: "active"
    },

    {
        test_name: "LDL / HDL",
        shortName: "LDL/HDL Ratio",
        lonicCode: "LP15228-0",
        code: "LDLHDL030",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "ldl_hdl_ratio",
            label: "LDL/HDL Ratio",
            unit: "ratio",
            inputType: "calculated",
            formula: "ldl / hdl",
            isCalculated: true,
            dependsOn: ["ldl", "hdl"],
            referenceRangeText: "<3.5",
            decimalPlaces: 2
        }],
        method: "Calculated",
        price: 80,
        status: "active"
    },

    {
        test_name: "Total Cholesterol / HDL",
        shortName: "Chol/HDL Ratio",
        lonicCode: "LP15229-8",
        code: "CHOLHDL031",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "chol_hdl_ratio",
            label: "Total Cholesterol/HDL Ratio",
            unit: "ratio",
            inputType: "calculated",
            formula: "total_chol / hdl",
            isCalculated: true,
            dependsOn: ["total_chol", "hdl"],
            referenceRangeText: "<5.0",
            decimalPlaces: 2
        }],
        method: "Calculated",
        price: 80,
        status: "active"
    },

    {
        test_name: "TG / HDL",
        shortName: "TG/HDL Ratio",
        lonicCode: "LP15230-6",
        code: "TGHDL032",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "tg_hdl_ratio",
            label: "TG/HDL Ratio",
            unit: "ratio",
            inputType: "calculated",
            formula: "triglycerides / hdl",
            isCalculated: true,
            dependsOn: ["triglycerides", "hdl"],
            referenceRangeText: "<3.0",
            decimalPlaces: 2
        }],
        method: "Calculated",
        price: 80,
        status: "active"
    },

    {
        test_name: "Total Lipid",
        shortName: "Total Lipid",
        lonicCode: "LP15231-4",
        code: "TLIPID033",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "total_lipid",
            label: "Total Lipid",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "400-850 mg/dL",
            decimalPlaces: 0
        }],
        method: "Sulfo-phospho-vanillin method",
        price: 300,
        status: "active"
    },

    {
        test_name: "Serum Sodium",
        shortName: "Sodium",
        lonicCode: "LP15232-2",
        code: "NA034",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "sodium",
            label: "Serum Sodium",
            unit: "mmol/L",
            inputType: "numeric",
            referenceRangeText: "136-145 mmol/L",
            decimalPlaces: 0
        }],
        method: "Ion Selective Electrode",
        price: 180,
        status: "active"
    },

    {
        test_name: "BUN",
        shortName: "BUN",
        lonicCode: "LP15233-0",
        code: "BUN035",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "bun",
            label: "Blood Urea Nitrogen",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "7-20 mg/dL",
            decimalPlaces: 0
        }],
        method: "Urease-Berthelot method",
        price: 180,
        status: "active"
    },

    {
        test_name: "BUN / Creatinine Ratio",
        shortName: "BUN/Creat Ratio",
        lonicCode: "LP15234-8",
        code: "BUNCREAT036",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "bun_creat_ratio",
            label: "BUN/Creatinine Ratio",
            unit: "ratio",
            inputType: "calculated",
            formula: "bun / creatinine",
            isCalculated: true,
            dependsOn: ["bun", "creatinine"],
            referenceRangeText: "10:1 to 20:1",
            decimalPlaces: 1
        }],
        method: "Calculated",
        price: 80,
        status: "active"
    },

    {
        test_name: "Urea / Creatinine Ratio",
        shortName: "Urea/Creat Ratio",
        lonicCode: "LP15235-5",
        code: "UREACREAT037",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "urea_creat_ratio",
            label: "Urea/Creatinine Ratio",
            unit: "ratio",
            inputType: "calculated",
            formula: "urea / creatinine",
            isCalculated: true,
            dependsOn: ["urea", "creatinine"],
            referenceRangeText: "40-100",
            decimalPlaces: 0
        }],
        method: "Calculated",
        price: 80,
        status: "active"
    },

    {
        test_name: "Serum Potassium",
        shortName: "Potassium",
        lonicCode: "LP15236-3",
        code: "K038",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        collectionInstructions: [
            {
                instruction: "Avoid hemolysis during collection",
                type: "during_collection",
                critical: true
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "potassium",
            label: "Serum Potassium",
            unit: "mmol/L",
            inputType: "numeric",
            referenceRangeText: "3.5-5.1 mmol/L",
            decimalPlaces: 1
        }],
        method: "Ion Selective Electrode",
        price: 180,
        status: "active"
    },

    {
        test_name: "iCalcium",
        shortName: "Ionized Calcium",
        lonicCode: "LP15237-1",
        code: "ICAL039",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ionized_calcium",
            label: "Ionized Calcium",
            unit: "mmol/L",
            inputType: "numeric",
            referenceRangeText: "1.12-1.32 mmol/L",
            decimalPlaces: 2
        }],
        method: "Ion Selective Electrode",
        price: 250,
        status: "active"
    },

    {
        test_name: "Serum Calcium",
        shortName: "Calcium",
        lonicCode: "LP15238-9",
        code: "CA040",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "calcium",
            label: "Serum Calcium",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "8.6-10.2 mg/dL",
            decimalPlaces: 1
        }],
        method: "Arsenazo III method",
        price: 200,
        status: "active"
    },

    {
        test_name: "Total Calcium",
        shortName: "Total Calcium",
        lonicCode: "LP15239-7",
        code: "TCAL041",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "total_calcium",
            label: "Total Calcium",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "8.6-10.2 mg/dL",
            decimalPlaces: 1
        }],
        method: "Arsenazo III method",
        price: 200,
        status: "active"
    },

    {
        test_name: "Glucose Tolerance Test",
        shortName: "GTT",
        lonicCode: "LP15240-5",
        code: "GTT042",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c9", // Gray FL
        sampleType: "blood",
        additionalTubes: ["68e3afe7ce34187e352434c9", "68e3afe7ce34187e352434c9", "68e3afe7ce34187e352434c9"],
        collectionInstructions: [
            {
                instruction: "Patient must fast for 8-12 hours before test",
                type: "preparation",
                critical: true
            },
            {
                instruction: "Administer 75g glucose load after fasting sample",
                type: "during_collection",
                critical: true
            },
            {
                instruction: "Collect samples at 0, 30, 60, 90, 120 minutes",
                type: "during_collection",
                critical: true
            }
        ],
        fastingRequired: true,
        fastingHours: 8,
        specialPreparation: "High carbohydrate diet for 3 days before test",
        testType: "multi_parameter",
        parameters: [
            {
                name: "gtt_fasting",
                label: "Fasting Glucose",
                unit: "mg/dL",
                inputType: "numeric",
                referenceRangeText: "<100 mg/dL",
                decimalPlaces: 0
            },
            {
                name: "gtt_30min",
                label: "30 min Glucose",
                unit: "mg/dL",
                inputType: "numeric",
                decimalPlaces: 0
            },
            {
                name: "gtt_60min",
                label: "60 min Glucose",
                unit: "mg/dL",
                inputType: "numeric",
                referenceRangeText: "<180 mg/dL",
                decimalPlaces: 0
            },
            {
                name: "gtt_90min",
                label: "90 min Glucose",
                unit: "mg/dL",
                inputType: "numeric",
                decimalPlaces: 0
            },
            {
                name: "gtt_120min",
                label: "120 min Glucose",
                unit: "mg/dL",
                inputType: "numeric",
                referenceRangeText: "<140 mg/dL",
                decimalPlaces: 0
            }
        ],
        method: "Glucose oxidase method",
        price: 800,
        status: "active"
    },

    {
        test_name: "Random Blood Sugar",
        shortName: "RBS",
        lonicCode: "LP15241-3",
        code: "RBS043",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c9", // Gray FL
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "rbs",
            label: "Random Blood Sugar",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "<140 mg/dL",
            decimalPlaces: 0
        }],
        method: "Glucose oxidase method",
        price: 150,
        status: "active"
    },

    {
        test_name: "Serum Chloride",
        shortName: "Chloride",
        lonicCode: "LP15242-1",
        code: "CL044",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "chloride",
            label: "Serum Chloride",
            unit: "mmol/L",
            inputType: "numeric",
            referenceRangeText: "98-107 mmol/L",
            decimalPlaces: 0
        }],
        method: "Ion Selective Electrode",
        price: 180,
        status: "active"
    },

    {
        test_name: "Serum Amylase",
        shortName: "Amylase",
        lonicCode: "LP15243-9",
        code: "AMYL045",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "amylase",
            label: "Serum Amylase",
            unit: "U/L",
            inputType: "numeric",
            referenceRangeText: "28-100 U/L",
            decimalPlaces: 0
        }],
        method: "CNP-G3 method",
        price: 250,
        status: "active"
    },

    {
        test_name: "HbA1c (Glycosylated Hemoglobin)",
        shortName: "HbA1c",
        lonicCode: "LP15244-7",
        code: "HBA1C046",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        collectionInstructions: [
            {
                instruction: "Mix EDTA tube thoroughly after collection",
                type: "during_collection",
                critical: true
            }
        ],
        fastingRequired: false,
        turnaroundTime: {
            routine: 24,
            stat: 6,
            unit: "hours"
        },
        price: 600,
        testType: "single_parameter",
        parameters: [{
            name: "hba1c",
            label: "HbA1c",
            unit: "%",
            inputType: "numeric",
            referenceRangeText: "<5.7%",
            referenceRanges: [
                {
                    gender: "all",
                    age_from: 18,
                    age_to: 60,
                    range_from: 4.0,
                    range_to: 5.6
                }
            ],
            helpDescriptions: "Average blood glucose over 2-3 months",
            decimalPlaces: 1
        }],
        method: "HPLC",
        instrument: "Bio-Rad D-10",
        interpretation: "Normal: <5.7%\nPrediabetes: 5.7-6.4%\nDiabetes: ≥6.5%",
        status: "active"
    },

    {
        test_name: "A/G Ratio",
        shortName: "A/G Ratio",
        lonicCode: "LP15245-4",
        code: "AGR047",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "ag_ratio",
            label: "A/G Ratio",
            unit: "ratio",
            inputType: "calculated",
            formula: "albumin / (total_protein - albumin)",
            isCalculated: true,
            dependsOn: ["albumin", "total_protein"],
            referenceRangeText: "1.0-2.0",
            decimalPlaces: 2
        }],
        method: "Calculated",
        price: 80,
        status: "active"
    },

    {
        test_name: "Globulin",
        shortName: "Globulin",
        lonicCode: "LP15246-2",
        code: "GLOB048",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "globulin",
            label: "Globulin",
            unit: "g/dL",
            inputType: "calculated",
            formula: "total_protein - albumin",
            isCalculated: true,
            dependsOn: ["total_protein", "albumin"],
            referenceRangeText: "2.0-3.5 g/dL",
            decimalPlaces: 1
        }],
        method: "Calculated",
        price: 80,
        status: "active"
    },

    {
        test_name: "Lipase",
        shortName: "Lipase",
        lonicCode: "LP15247-0",
        code: "LIP049",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "lipase",
            label: "Lipase",
            unit: "U/L",
            inputType: "numeric",
            referenceRangeText: "13-60 U/L",
            decimalPlaces: 0
        }],
        method: "Colorimetric",
        price: 300,
        status: "active"
    },

    {
        test_name: "Ferritin",
        shortName: "Ferritin",
        lonicCode: "LP15248-8",
        code: "FERR050",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ferritin",
            label: "Ferritin",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "Male: 30-400 ng/mL, Female: 15-150 ng/mL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 600,
        status: "active"
    },


    // ========== URINE TESTS ==========
    {
        test_name: "Microalbumin Creatinine Ratio",
        shortName: "Urine Random",
        lonicCode: "LP15249-6",
        code: "MACR051",
        category: "68e355cca895ac1e1d02e750",
        sampleType: "urine",
        collectionInstructions: [
            {
                instruction: "Collect random urine sample",
                type: "during_collection",
                critical: false
            },
            {
                instruction: "Mid-stream clean catch preferred",
                type: "during_collection",
                critical: false
            }
        ],
        testType: "multi_parameter",
        parameters: [
            {
                name: "urine_albumin",
                label: "Urine Albumin",
                unit: "mg/L",
                inputType: "numeric",
                decimalPlaces: 1
            },
            {
                name: "urine_creatinine",
                label: "Urine Creatinine",
                unit: "mg/dL",
                inputType: "numeric",
                decimalPlaces: 1
            },
            {
                name: "acr_ratio",
                label: "Albumin/Creatinine Ratio",
                unit: "mg/g",
                inputType: "calculated",
                formula: "(urine_albumin / urine_creatinine) * 100",
                isCalculated: true,
                dependsOn: ["urine_albumin", "urine_creatinine"],
                referenceRangeText: "<30 mg/g",
                decimalPlaces: 0
            }
        ],
        method: "Immunoturbidimetry / Jaffe method",
        price: 500,
        status: "active"
    },
    {
        test_name: "CPK-MB",
        shortName: "CPK-MB",
        lonicCode: "LP15250-4",
        code: "CPKMB052",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ck_mb",
            label: "CPK-MB",
            unit: "U/L",
            inputType: "numeric",
            referenceRangeText: "<25 U/L",
            decimalPlaces: 0
        }],
        method: "Immunoinhibition",
        price: 400,
        status: "active"
    },
    // ========== IMMUNOLOGY TESTS ==========
    {
        test_name: "HIV (Card Test)",
        shortName: "HIV",
        lonicCode: "LP15251-2",
        code: "HIV053",
        category: "68e355d7a895ac1e1d02e752", // Serology & Immunology
        tubeid: "68e3afe7ce34187e352434c5", // Red top
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "hiv",
            label: "HIV Antibody",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Rapid immunochromatography",
        interpretation: "Reactive: Requires confirmatory testing\nNon-reactive: Negative",
        price: 300,
        status: "active"
    },

    {
        test_name: "Hepatitis C Virus",
        shortName: "HCV",
        lonicCode: "LP15252-0",
        code: "HCV054",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "hcv",
            label: "HCV Antibody",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        price: 400,
        status: "active"
    },


    {
        test_name: "HBsAg",
        shortName: "HBsAg",
        lonicCode: "LP15253-8",
        code: "HBSAG055",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "hbsag",
            label: "HBsAg",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA / CLIA",
        price: 350,
        status: "active"
    },
    // ========== ENDOCRINOLOGY TESTS ==========
    {
        test_name: "Serum Triiodothyronine",
        shortName: "T3",
        lonicCode: "LP15254-6",
        code: "T3056",
        category: "68e35611a895ac1e1d02e75a", // Endocrinology
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "t3",
            label: "T3",
            unit: "ng/dL",
            inputType: "numeric",
            referenceRangeText: "80-200 ng/dL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 400,
        status: "active"
    },

    {
        test_name: "Thyroid-Stimulating Hormone",
        shortName: "TSH",
        lonicCode: "LP15255-3",
        code: "TSH057",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "tsh",
            label: "TSH",
            unit: "μIU/mL",
            inputType: "numeric",
            referenceRangeText: "0.4-4.0 μIU/mL",
            decimalPlaces: 2
        }],
        method: "Chemiluminescence",
        price: 400,
        status: "active"
    }, {
        test_name: "Total RBC Count",
        shortName: "RBC Count",
        lonicCode: "LP15256-1",
        code: "RBC058",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "rbc",
            label: "Total RBC Count",
            unit: "×10⁶/μL",
            inputType: "numeric",
            referenceRangeText: "Male: 4.5-5.9, Female: 4.0-5.2 ×10⁶/μL",
            referenceRanges: [
                {
                    gender: "male",
                    age_from: 18,
                    age_to: 60,
                    range_from: 4.5,
                    range_to: 5.9
                },
                {
                    gender: "female",
                    age_from: 18,
                    age_to: 60,
                    range_from: 4.0,
                    range_to: 5.2
                }
            ],
            decimalPlaces: 2
        }],
        method: "Automated hematology analyzer",
        price: 180,
        status: "active"
    },

    {
        test_name: "Hematocrit Value",
        shortName: "Hct",
        lonicCode: "LP15257-9",
        code: "HCT059",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "hct",
            label: "Hematocrit",
            unit: "%",
            inputType: "numeric",
            referenceRangeText: "Male: 40-50%, Female: 36-46%",
            decimalPlaces: 1
        }],
        method: "Automated hematology analyzer",
        price: 180,
        status: "active"
    },

    {
        test_name: "Mean Corpuscular Volume",
        shortName: "MCV",
        lonicCode: "LP15258-7",
        code: "MCV060",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "mcv",
            label: "MCV",
            unit: "fL",
            inputType: "calculated",
            formula: "(hct / rbc) * 10",
            isCalculated: true,
            dependsOn: ["hct", "rbc"],
            referenceRangeText: "80-100 fL",
            decimalPlaces: 1
        }],
        method: "Calculated",
        price: 100,
        status: "active"
    },

    {
        test_name: "Mean Cell Haemoglobin",
        shortName: "MCH",
        lonicCode: "LP15259-5",
        code: "MCH061",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "mch",
            label: "MCH",
            unit: "pg",
            inputType: "calculated",
            formula: "(hemoglobin / rbc) * 10",
            isCalculated: true,
            dependsOn: ["hemoglobin", "rbc"],
            referenceRangeText: "27-32 pg",
            decimalPlaces: 1
        }],
        method: "Calculated",
        price: 100,
        status: "active"
    },

    {
        test_name: "Mean Cell Haemoglobin CON",
        shortName: "MCHC",
        lonicCode: "LP15260-3",
        code: "MCHC062",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "mchc",
            label: "MCHC",
            unit: "g/dL",
            inputType: "calculated",
            formula: "(hemoglobin / hct) * 100",
            isCalculated: true,
            dependsOn: ["hemoglobin", "hct"],
            referenceRangeText: "32-36 g/dL",
            decimalPlaces: 1
        }],
        method: "Calculated",
        price: 100,
        status: "active"
    },

    {
        test_name: "Mean Platelet Volume",
        shortName: "MPV",
        lonicCode: "LP15261-1",
        code: "MPV063",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "mpv",
            label: "MPV",
            unit: "fL",
            inputType: "numeric",
            referenceRangeText: "7.5-11.5 fL",
            decimalPlaces: 1
        }],
        method: "Automated hematology analyzer",
        price: 150,
        status: "active"
    },

    {
        test_name: "Reticulocyte Count",
        shortName: "Retic Count",
        lonicCode: "LP15262-9",
        code: "RETIC064",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "reticulocyte",
            label: "Reticulocyte Count",
            unit: "%",
            inputType: "numeric",
            referenceRangeText: "0.5-1.5%",
            decimalPlaces: 1
        }],
        method: "Manual microscopy with supravital staining",
        price: 350,
        status: "active"
    },

    {
        test_name: "Glucose-6-phosphate dehydrogenase",
        shortName: "G6PD",
        lonicCode: "LP15263-7",
        code: "G6PD065",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "g6pd",
            label: "G6PD",
            unit: "U/g Hb",
            inputType: "numeric",
            referenceRangeText: "4.6-13.5 U/g Hb",
            decimalPlaces: 1
        }],
        method: "Fluorescent spot test / Quantitative assay",
        price: 600,
        status: "active"
    },

    {
        test_name: "Prothrombin time",
        shortName: "PT/INR",
        lonicCode: "LP15264-5",
        code: "PT066",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c6", // Light Blue Citrate
        sampleType: "blood",
        sampleVolume: { amount: 2.7, unit: "ml" },
        collectionInstructions: [
            {
                instruction: "Fill tube exactly to the mark",
                type: "during_collection",
                critical: true
            },
            {
                instruction: "Mix gently by inverting 3-4 times immediately",
                type: "during_collection",
                critical: true
            }
        ],
        testType: "multi_parameter",
        parameters: [
            {
                name: "pt",
                label: "Prothrombin Time",
                unit: "seconds",
                inputType: "numeric",
                referenceRangeText: "11-13.5 seconds",
                decimalPlaces: 1
            },
            {
                name: "inr",
                label: "INR",
                unit: "ratio",
                inputType: "numeric",
                referenceRangeText: "0.8-1.2",
                decimalPlaces: 2
            }
        ],
        method: "Coagulation analyzer",
        price: 300,
        status: "active"
    },

    {
        test_name: "Activated partial thromboplastin time",
        shortName: "APTT",
        lonicCode: "LP15265-2",
        code: "APTT067",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c6", // Light Blue Citrate
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "aptt",
            label: "APTT",
            unit: "seconds",
            inputType: "numeric",
            referenceRangeText: "25-35 seconds",
            decimalPlaces: 1
        }],
        method: "Coagulation analyzer",
        price: 300,
        status: "active"
    },

    {
        test_name: "WBC Count",
        shortName: "WBC",
        lonicCode: "LP15266-0",
        code: "WBC068",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "wbc_count",
            label: "WBC Count",
            unit: "×10³/μL",
            inputType: "numeric",
            referenceRangeText: "4.0-11.0 ×10³/μL",
            decimalPlaces: 2
        }],
        method: "Automated hematology analyzer",
        price: 180,
        status: "active"
    },

    {
        test_name: "P-LCR",
        shortName: "P-LCR",
        lonicCode: "LP15267-8",
        code: "PLCR069",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "plcr",
            label: "P-LCR",
            unit: "%",
            inputType: "numeric",
            referenceRangeText: "13-43%",
            decimalPlaces: 1
        }],
        method: "Automated hematology analyzer",
        price: 150,
        status: "active"
    },

    {
        test_name: "R.D.W. - CV",
        shortName: "RDW-CV",
        lonicCode: "LP15268-6",
        code: "RDWCV070",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "rdw_cv",
            label: "RDW-CV",
            unit: "%",
            inputType: "numeric",
            referenceRangeText: "11.5-14.5%",
            decimalPlaces: 1
        }],
        method: "Automated hematology analyzer",
        price: 150,
        status: "active"
    },

    {
        test_name: "P.D.W.",
        shortName: "PDW",
        lonicCode: "LP15269-4",
        code: "PDW071",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "pdw",
            label: "PDW",
            unit: "fL",
            inputType: "numeric",
            referenceRangeText: "9-14 fL",
            decimalPlaces: 1
        }],
        method: "Automated hematology analyzer",
        price: 150,
        status: "active"
    },

    {
        test_name: "R.D.W. - SD",
        shortName: "RDW-SD",
        lonicCode: "LP15270-2",
        code: "RDWSD072",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "rdw_sd",
            label: "RDW-SD",
            unit: "fL",
            inputType: "numeric",
            referenceRangeText: "39-46 fL",
            decimalPlaces: 1
        }],
        method: "Automated hematology analyzer",
        price: 150,
        status: "active"
    },

    {
        test_name: "Neutrophil Lymphocyte Ratio",
        shortName: "NLR",
        lonicCode: "LP15271-0",
        code: "NLR073",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "nlr",
            label: "Neutrophil Lymphocyte Ratio",
            unit: "ratio",
            inputType: "calculated",
            formula: "abs_neutrophils / abs_lymphocytes",
            isCalculated: true,
            dependsOn: ["abs_neutrophils", "abs_lymphocytes"],
            referenceRangeText: "1.0-3.0",
            decimalPlaces: 2
        }],
        method: "Calculated",
        price: 80,
        status: "active"
    },

    {
        test_name: "Lupus Anticoagulant (DRVVT)",
        shortName: "LA Screen",
        lonicCode: "LP15272-8",
        code: "LA074",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c6", // Light Blue Citrate
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "lupus_anticoagulant",
            label: "Lupus Anticoagulant",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Dilute Russell's viper venom time",
        price: 1200,
        status: "active"
    },

    // ========== CONTINUING BIOCHEMISTRY TESTS ==========
    {
        test_name: "Serum Phosphorus",
        shortName: "Phosphorus",
        lonicCode: "LP15273-6",
        code: "PHOS075",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "phosphorus",
            label: "Serum Phosphorus",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "2.5-4.5 mg/dL",
            decimalPlaces: 1
        }],
        method: "Ammonium molybdate method",
        price: 220,
        status: "active"
    },

    {
        test_name: "Gamma Glutamyl Transferase",
        shortName: "GGT",
        lonicCode: "LP15274-4",
        code: "GGT076",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ggt",
            label: "Gamma Glutamyl Transferase",
            unit: "U/L",
            inputType: "numeric",
            referenceRangeText: "Male: 9-48 U/L, Female: 9-32 U/L",
            decimalPlaces: 0
        }],
        method: "Szasz method",
        price: 250,
        status: "active"
    },

    {
        test_name: "Serum Amylase",
        shortName: "Amylase",
        lonicCode: "LP15275-1",
        code: "AMYL077",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "amylase",
            label: "Serum Amylase",
            unit: "U/L",
            inputType: "numeric",
            referenceRangeText: "28-100 U/L",
            decimalPlaces: 0
        }],
        method: "CNP-G3 method",
        price: 250,
        status: "active"
    },

    {
        test_name: "Iron",
        shortName: "Iron",
        lonicCode: "LP15276-9",
        code: "IRON078",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        collectionInstructions: [
            {
                instruction: "Collect in morning due to diurnal variation",
                type: "during_collection",
                critical: false
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "iron",
            label: "Serum Iron",
            unit: "μg/dL",
            inputType: "numeric",
            referenceRangeText: "Male: 65-175, Female: 50-170 μg/dL",
            decimalPlaces: 0
        }],
        method: "Ferrozine method",
        price: 300,
        status: "active"
    },

    {
        test_name: "Total Iron Binding Capacity (TIBC)",
        shortName: "TIBC",
        lonicCode: "LP15277-7",
        code: "TIBC079",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "tibc",
            label: "TIBC",
            unit: "μg/dL",
            inputType: "numeric",
            referenceRangeText: "250-400 μg/dL",
            decimalPlaces: 0
        }],
        method: "Ferrozine method",
        price: 300,
        status: "active"
    },

    {
        test_name: "Transferrin Saturation",
        shortName: "Transferrin Sat",
        lonicCode: "LP15278-5",
        code: "TRANSAT080",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "transferrin_sat",
            label: "Transferrin Saturation",
            unit: "%",
            inputType: "calculated",
            formula: "(iron / tibc) * 100",
            isCalculated: true,
            dependsOn: ["iron", "tibc"],
            referenceRangeText: "20-50%",
            decimalPlaces: 1
        }],
        method: "Calculated",
        price: 100,
        status: "active"
    },

    {
        test_name: "Non-HDL cholesterol",
        shortName: "Non-HDL",
        lonicCode: "LP15279-3",
        code: "NONHDL081",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "non_hdl",
            label: "Non-HDL Cholesterol",
            unit: "mg/dL",
            inputType: "calculated",
            formula: "total_chol - hdl",
            isCalculated: true,
            dependsOn: ["total_chol", "hdl"],
            referenceRangeText: "<130 mg/dL",
            decimalPlaces: 0
        }],
        method: "Calculated",
        price: 80,
        status: "active"
    },

    {
        test_name: "UIBC",
        shortName: "UIBC",
        lonicCode: "LP15280-1",
        code: "UIBC082",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "uibc",
            label: "UIBC",
            unit: "μg/dL",
            inputType: "calculated",
            formula: "tibc - iron",
            isCalculated: true,
            dependsOn: ["tibc", "iron"],
            referenceRangeText: "150-250 μg/dL",
            decimalPlaces: 0
        }],
        method: "Calculated",
        price: 100,
        status: "active"
    },

    {
        test_name: "eGFR",
        shortName: "eGFR",
        lonicCode: "LP15281-9",
        code: "EGFR083",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "egfr",
            label: "eGFR",
            unit: "mL/min/1.73m²",
            inputType: "calculated",
            formula: "186 * Math.pow(creatinine, -1.154) * Math.pow(age, -0.203)",
            isCalculated: true,
            dependsOn: ["creatinine"],
            referenceRangeText: ">90 mL/min/1.73m²",
            decimalPlaces: 0
        }],
        method: "CKD-EPI formula",
        price: 100,
        status: "active"
    },

    {
        test_name: "eGFR Category",
        shortName: "eGFR Category",
        lonicCode: "LP15282-7",
        code: "EGFRCAT084",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "calculated",
        parameters: [{
            name: "egfr_category",
            label: "eGFR Category",
            inputType: "calculated",
            formula: "egfr >= 90 ? 'Stage 1' : egfr >= 60 ? 'Stage 2' : egfr >= 45 ? 'Stage 3a' : egfr >= 30 ? 'Stage 3b' : egfr >= 15 ? 'Stage 4' : 'Stage 5'",
            isCalculated: true,
            dependsOn: ["egfr"],
            referenceRangeText: "Stage 1-2",
            decimalPlaces: 0
        }],
        method: "Calculated",
        price: 50,
        status: "active"
    },

    {
        test_name: "Ammonia",
        shortName: "Ammonia",
        lonicCode: "LP15283-5",
        code: "AMMON085",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c9", // Gray FL
        sampleType: "blood",
        collectionInstructions: [
            {
                instruction: "Place sample on ice immediately after collection",
                type: "post_collection",
                critical: true
            },
            {
                instruction: "Process within 30 minutes of collection",
                type: "post_collection",
                critical: true
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "ammonia",
            label: "Ammonia",
            unit: "μg/dL",
            inputType: "numeric",
            referenceRangeText: "15-45 μg/dL",
            decimalPlaces: 0
        }],
        method: "Enzymatic",
        price: 400,
        status: "active"
    },

    {
        test_name: "Magnesium",
        shortName: "Magnesium",
        lonicCode: "LP15284-3",
        code: "MAG086",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "magnesium",
            label: "Magnesium",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "1.8-2.4 mg/dL",
            decimalPlaces: 1
        }],
        method: "Xylidyl blue method",
        price: 250,
        status: "active"
    },

    // ========== IMMUNOLOGY & SEROLOGY TESTS ==========
    {
        test_name: "Serum IgE",
        shortName: "IgE",
        lonicCode: "LP15285-0",
        code: "IGE087",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ige",
            label: "Serum IgE",
            unit: "IU/mL",
            inputType: "numeric",
            referenceRangeText: "<100 IU/mL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 600,
        status: "active"
    },

    {
        test_name: "Serum IgG",
        shortName: "IgG",
        lonicCode: "LP15286-8",
        code: "IGG088",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "igg",
            label: "Serum IgG",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "700-1600 mg/dL",
            decimalPlaces: 0
        }],
        method: "Nephelometry",
        price: 500,
        status: "active"
    },

    {
        test_name: "Serum IgM",
        shortName: "IgM",
        lonicCode: "LP15287-6",
        code: "IGM089",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "igm",
            label: "Serum IgM",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "40-230 mg/dL",
            decimalPlaces: 0
        }],
        method: "Nephelometry",
        price: 500,
        status: "active"
    },

    {
        test_name: "Serum IgA",
        shortName: "IgA",
        lonicCode: "LP15288-4",
        code: "IGA090",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "iga",
            label: "Serum IgA",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "70-400 mg/dL",
            decimalPlaces: 0
        }],
        method: "Nephelometry",
        price: 500,
        status: "active"
    },

    {
        test_name: "HSV-1/2 IgG",
        shortName: "HSV IgG",
        lonicCode: "LP15289-2",
        code: "HSVIGG091",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "hsv_igg",
            label: "HSV-1/2 IgG",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        price: 800,
        status: "active"
    },

    {
        test_name: "HSV-1/2 IgM",
        shortName: "HSV IgM",
        lonicCode: "LP15290-0",
        code: "HSVIGM092",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "hsv_igm",
            label: "HSV-1/2 IgM",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        price: 800,
        status: "active"
    },

    {
        test_name: "HSV-2 IgG",
        shortName: "HSV-2 IgG",
        lonicCode: "LP15291-8",
        code: "HSV2IGG093",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "hsv2_igg",
            label: "HSV-2 IgG",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        price: 800,
        status: "active"
    },

    {
        test_name: "CMV IgG",
        shortName: "CMV IgG",
        lonicCode: "LP15292-6",
        code: "CMVIGG094",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "cmv_igg",
            label: "CMV IgG",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        price: 800,
        status: "active"
    },

    {
        test_name: "CMV IgM",
        shortName: "CMV IgM",
        lonicCode: "LP15293-4",
        code: "CMVIGM095",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "cmv_igm",
            label: "CMV IgM",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        price: 800,
        status: "active"
    },

    {
        test_name: "Rubella IgG",
        shortName: "Rubella IgG",
        lonicCode: "LP15294-2",
        code: "RUBIGG096",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "rubella_igg",
            label: "Rubella IgG",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        interpretation: "Positive indicates immunity",
        price: 700,
        status: "active"
    },

    {
        test_name: "Rubella IgM",
        shortName: "Rubella IgM",
        lonicCode: "LP15295-9",
        code: "RUBIGM097",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "rubella_igm",
            label: "Rubella IgM",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        interpretation: "Positive indicates recent infection",
        price: 700,
        status: "active"
    },

    {
        test_name: "Anti TPO",
        shortName: "Anti-TPO",
        lonicCode: "LP15296-7",
        code: "TPO098",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "anti_tpo",
            label: "Anti-TPO",
            unit: "IU/mL",
            inputType: "numeric",
            referenceRangeText: "<34 IU/mL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 900,
        status: "active"
    },

    {
        test_name: "Thyroglobulin (TG)",
        shortName: "Thyroglobulin",
        lonicCode: "LP15297-5",
        code: "TG099",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "thyroglobulin",
            label: "Thyroglobulin",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "1.4-29.2 ng/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 1000,
        status: "active"
    },

    {
        test_name: "Thyroglobulin Antibody (TgAb)",
        shortName: "TgAb",
        lonicCode: "LP15298-3",
        code: "TGAB100",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "tg_ab",
            label: "Thyroglobulin Antibody",
            unit: "IU/mL",
            inputType: "numeric",
            referenceRangeText: "<4.0 IU/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 900,
        status: "active"
    },

    {
        test_name: "Toxo IgG",
        shortName: "Toxo IgG",
        lonicCode: "LP15299-1",
        code: "TOXOIGG101",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "toxo_igg",
            label: "Toxoplasma IgG",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        price: 800,
        status: "active"
    },

    {
        test_name: "Toxo IgM",
        shortName: "Toxo IgM",
        lonicCode: "LP15300-7",
        code: "TOXOIGM102",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "toxo_igm",
            label: "Toxoplasma IgM",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        price: 800,
        status: "active"
    },

    {
        test_name: "VDRL",
        shortName: "VDRL",
        lonicCode: "LP15301-5",
        code: "VDRL103",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "vdrl",
            label: "VDRL",
            inputType: "text",
            defaultResult: "Non-reactive",
            referenceRangeText: "Non-reactive"
        }],
        method: "Flocculation test",
        price: 300,
        status: "active"
    },

    {
        test_name: "Antistreptolysin O",
        shortName: "ASO Titer",
        lonicCode: "LP15302-3",
        code: "ASO104",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "aso",
            label: "ASO Titer",
            unit: "IU/mL",
            inputType: "numeric",
            referenceRangeText: "<200 IU/mL",
            decimalPlaces: 0
        }],
        method: "Latex agglutination",
        price: 400,
        status: "active"
    },

    {
        test_name: "Rheumatoid Factor",
        shortName: "RA (Quantitative)",
        lonicCode: "LP15303-1",
        code: "RF105",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "rf_quant",
            label: "Rheumatoid Factor",
            unit: "IU/mL",
            inputType: "numeric",
            referenceRangeText: "<14 IU/mL",
            decimalPlaces: 0
        }],
        method: "Nephelometry",
        price: 500,
        status: "active"
    },

    {
        test_name: "Rheumatoid Factor",
        shortName: "RA (Qualitative)",
        lonicCode: "LP15304-9",
        code: "RFQUAL106",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "rf_qual",
            label: "Rheumatoid Factor",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Latex agglutination",
        price: 300,
        status: "active"
    },

    {
        test_name: "C-Reactive Protein",
        shortName: "CRP (Quantitative)",
        lonicCode: "LP15305-6",
        code: "CRP107",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "crp_quant",
            label: "C-Reactive Protein",
            unit: "mg/L",
            inputType: "numeric",
            referenceRangeText: "<5.0 mg/L",
            decimalPlaces: 1
        }],
        method: "Nephelometry",
        price: 400,
        status: "active"
    },

    {
        test_name: "C-Reactive Protein",
        shortName: "CRP (Qualitative)",
        lonicCode: "LP15306-4",
        code: "CRPQUAL108",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "crp_qual",
            label: "C-Reactive Protein",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Latex agglutination",
        price: 250,
        status: "active"
    },

    {
        test_name: "High-Sensitivity C-Reactive Protein",
        shortName: "HsCRP",
        lonicCode: "LP15307-2",
        code: "HSCRP109",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "hscrp",
            label: "Hs-CRP",
            unit: "mg/L",
            inputType: "numeric",
            referenceRangeText: "<3.0 mg/L",
            decimalPlaces: 2
        }],
        method: "Nephelometry",
        price: 600,
        status: "active"
    },

    {
        test_name: "C3 Complement",
        shortName: "C3",
        lonicCode: "LP15308-0",
        code: "C3110",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "c3",
            label: "C3 Complement",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "90-180 mg/dL",
            decimalPlaces: 0
        }],
        method: "Nephelometry",
        price: 500,
        status: "active"
    },

    {
        test_name: "Anti Nuclear Antibody (ANA) by ELISA",
        shortName: "ANA",
        lonicCode: "LP15309-8",
        code: "ANA111",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ana",
            label: "ANA",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        price: 800,
        status: "active"
    },

    {
        test_name: "Anti cyclic-citrullinated-peptide",
        shortName: "CCP",
        lonicCode: "LP15310-6",
        code: "CCP112",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ccp",
            label: "Anti-CCP",
            unit: "U/mL",
            inputType: "numeric",
            referenceRangeText: "<20 U/mL",
            decimalPlaces: 0
        }],
        method: "ELISA",
        price: 900,
        status: "active"
    },

    // ========== ENDOCRINOLOGY TESTS ==========
    {
        test_name: "Estradiol",
        shortName: "Estradiol",
        lonicCode: "LP15311-4",
        code: "E2113",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "estradiol",
            label: "Estradiol",
            unit: "pg/mL",
            inputType: "numeric",
            referenceRangeText: "Follicular: 20-150, Midcycle: 100-500, Luteal: 30-450 pg/mL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 700,
        status: "active"
    },

    {
        test_name: "DHEA",
        shortName: "DHEA",
        lonicCode: "LP15312-2",
        code: "DHEA114",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "dhea",
            label: "DHEA",
            unit: "μg/dL",
            inputType: "numeric",
            referenceRangeText: "Male: 180-1250, Female: 130-980 μg/dL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 800,
        status: "active"
    },

    {
        test_name: "Troponin I",
        shortName: "Troponin I",
        lonicCode: "LP15313-0",
        code: "TNI115",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "troponin_i",
            label: "Troponin I",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "<0.04 ng/mL",
            decimalPlaces: 2
        }],
        method: "Chemiluminescence",
        price: 600,
        status: "active"
    },

    {
        test_name: "Creatine Kinase",
        shortName: "CPK-Total",
        lonicCode: "LP15314-8",
        code: "CK116",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ck_total",
            label: "Creatine Kinase Total",
            unit: "U/L",
            inputType: "numeric",
            referenceRangeText: "Male: 39-308, Female: 26-192 U/L",
            decimalPlaces: 0
        }],
        method: "NAC activated",
        price: 350,
        status: "active"
    },

    {
        test_name: "CK-MB",
        shortName: "CK-MB",
        lonicCode: "LP15315-5",
        code: "CKMB117",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ck_mb",
            label: "CK-MB",
            unit: "U/L",
            inputType: "numeric",
            referenceRangeText: "<25 U/L",
            decimalPlaces: 0
        }],
        method: "Immunoinhibition",
        price: 400,
        status: "active"
    },

    {
        test_name: "D-Dimer",
        shortName: "D-Dimer",
        lonicCode: "LP15316-3",
        code: "DDIMER118",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c6", // Light Blue Citrate
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "d_dimer",
            label: "D-Dimer",
            unit: "μg/mL",
            inputType: "numeric",
            referenceRangeText: "<0.5 μg/mL",
            decimalPlaces: 2
        }],
        method: "Immunoturbidimetry",
        price: 800,
        status: "active"
    },

    {
        test_name: "Calcitonin",
        shortName: "Calcitonin",
        lonicCode: "LP15317-1",
        code: "CALCIT119",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "calcitonin",
            label: "Calcitonin",
            unit: "pg/mL",
            inputType: "numeric",
            referenceRangeText: "Male: <8.4, Female: <5.0 pg/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 1200,
        status: "active"
    },

    {
        test_name: "Prolactin",
        shortName: "PRL",
        lonicCode: "LP15318-9",
        code: "PRL120",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        collectionInstructions: [
            {
                instruction: "Collect 3-4 hours after waking",
                type: "during_collection",
                critical: false
            },
            {
                instruction: "Avoid stress and breast stimulation before test",
                type: "preparation",
                critical: false
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "prolactin",
            label: "Prolactin",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "Male: 2-18, Female: 2-29 ng/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 600,
        status: "active"
    },
    {
        test_name: "Luteinising Hormone",
        shortName: "LH",
        lonicCode: "LP15319-7",
        code: "LH121",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "lh",
            label: "Luteinising Hormone",
            unit: "mIU/mL",
            inputType: "numeric",
            referenceRangeText: "Follicular: 1.9-12.5, Midcycle: 8.7-76.3, Luteal: 0.5-16.9 mIU/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 600,
        status: "active"
    },

    {
        test_name: "Follicle Stimulating Hormone",
        shortName: "FSH",
        lonicCode: "LP15320-5",
        code: "FSH122",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "fsh",
            label: "Follicle Stimulating Hormone",
            unit: "mIU/mL",
            inputType: "numeric",
            referenceRangeText: "Follicular: 2.5-10.2, Midcycle: 3.4-33.4, Luteal: 1.5-9.1 mIU/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 600,
        status: "active"
    },

    {
        test_name: "Free Triiodothyronine l",
        shortName: "FT3",
        lonicCode: "LP15321-3",
        code: "FT3123",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ft3",
            label: "Free T3",
            unit: "pg/mL",
            inputType: "numeric",
            referenceRangeText: "2.3-4.2 pg/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 500,
        status: "active"
    },

    {
        test_name: "Free Thyroxine",
        shortName: "FT4",
        lonicCode: "LP15322-1",
        code: "FT4124",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ft4",
            label: "Free T4",
            unit: "ng/dL",
            inputType: "numeric",
            referenceRangeText: "0.8-1.8 ng/dL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 500,
        status: "active"
    },

    {
        test_name: "Testosterone Free",
        shortName: "Free Testosterone",
        lonicCode: "LP15323-9",
        code: "FTES125",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        collectionInstructions: [
            {
                instruction: "Collect between 7-10 AM due to diurnal variation",
                type: "during_collection",
                critical: false
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "free_testosterone",
            label: "Free Testosterone",
            unit: "pg/mL",
            inputType: "numeric",
            referenceRangeText: "Male: 47-244, Female: 0.6-6.8 pg/mL",
            decimalPlaces: 1
        }],
        method: "Equilibrium dialysis / Calculated",
        price: 900,
        status: "active"
    },

    {
        test_name: "Testosterone Total",
        shortName: "Total Testosterone",
        lonicCode: "LP15324-7",
        code: "TTES126",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "total_testosterone",
            label: "Total Testosterone",
            unit: "ng/dL",
            inputType: "numeric",
            referenceRangeText: "Male: 249-836, Female: 8-60 ng/dL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 700,
        status: "active"
    },

    {
        test_name: "Progesterone",
        shortName: "Progesterone",
        lonicCode: "LP15325-4",
        code: "PROG127",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "progesterone",
            label: "Progesterone",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "Follicular: 0.1-0.7, Luteal: 2.0-25.0 ng/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 700,
        status: "active"
    },

    {
        test_name: "Insulin Random",
        shortName: "Insulin",
        lonicCode: "LP15326-2",
        code: "INS128",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "insulin",
            label: "Insulin",
            unit: "μIU/mL",
            inputType: "numeric",
            referenceRangeText: "2.6-24.9 μIU/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 800,
        status: "active"
    },

    {
        test_name: "ANTI MULLERIAN HORMONE",
        shortName: "AMH",
        lonicCode: "LP15327-0",
        code: "AMH129",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "amh",
            label: "Anti-Mullerian Hormone",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "Reproductive age: 1.0-4.0 ng/mL",
            decimalPlaces: 2
        }],
        method: "ELISA",
        price: 1500,
        status: "active"
    },

    // ========== TUMOR MARKERS ==========
    {
        test_name: "Alfa Fetoprotein",
        shortName: "AFP",
        lonicCode: "LP15328-8",
        code: "AFP130",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "afp",
            label: "Alpha-Fetoprotein",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "<7.0 ng/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 800,
        status: "active"
    },

    {
        test_name: "CA 125",
        shortName: "CA-125",
        lonicCode: "LP15329-6",
        code: "CA125131",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ca125",
            label: "CA-125",
            unit: "U/mL",
            inputType: "numeric",
            referenceRangeText: "<35 U/mL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 1000,
        status: "active"
    },

    {
        test_name: "CA 15-3",
        shortName: "CA-15-3",
        lonicCode: "LP15330-4",
        code: "CA15132132",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ca15_3",
            label: "CA 15-3",
            unit: "U/mL",
            inputType: "numeric",
            referenceRangeText: "<30 U/mL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 1000,
        status: "active"
    },

    {
        test_name: "CA 19-9",
        shortName: "CA-19-9",
        lonicCode: "LP15331-2",
        code: "CA19133133",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ca19_9",
            label: "CA 19-9",
            unit: "U/mL",
            inputType: "numeric",
            referenceRangeText: "<37 U/mL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 1000,
        status: "active"
    },

    {
        test_name: "CA 50",
        shortName: "CA-50",
        lonicCode: "LP15332-0",
        code: "CA50134",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ca50",
            label: "CA 50",
            unit: "U/mL",
            inputType: "numeric",
            referenceRangeText: "<20 U/mL",
            decimalPlaces: 0
        }],
        method: "RIA",
        price: 1200,
        status: "active"
    },

    {
        test_name: "CA 242",
        shortName: "CA-242",
        lonicCode: "LP15333-8",
        code: "CA242135",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ca242",
            label: "CA 242",
            unit: "U/mL",
            inputType: "numeric",
            referenceRangeText: "<20 U/mL",
            decimalPlaces: 0
        }],
        method: "ELISA",
        price: 1200,
        status: "active"
    },

    {
        test_name: "CA 72-4",
        shortName: "CA-72-4",
        lonicCode: "LP15334-6",
        code: "CA724136",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "ca72_4",
            label: "CA 72-4",
            unit: "U/mL",
            inputType: "numeric",
            referenceRangeText: "<6.9 U/mL",
            decimalPlaces: 1
        }],
        method: "ELISA",
        price: 1200,
        status: "active"
    },

    {
        test_name: "H-ALB",
        shortName: "H-ALB",
        lonicCode: "LP15335-3",
        code: "HALB137",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "halb",
            label: "H-ALB",
            unit: "μg/mL",
            inputType: "numeric",
            referenceRangeText: "<20 μg/mL",
            decimalPlaces: 1
        }],
        method: "ELISA",
        price: 1000,
        status: "active"
    },

    {
        test_name: "Free PSA",
        shortName: "Free PSA",
        lonicCode: "LP15336-1",
        code: "FPSA138",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "free_psa",
            label: "Free PSA",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "0.1-1.3 ng/mL",
            decimalPlaces: 2
        }],
        method: "Chemiluminescence",
        price: 900,
        status: "active"
    },

    {
        test_name: "Total PSA",
        shortName: "Total PSA",
        lonicCode: "LP15337-9",
        code: "TPSA139",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "total_psa",
            label: "Total PSA",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "<4.0 ng/mL",
            decimalPlaces: 2
        }],
        method: "Chemiluminescence",
        price: 800,
        status: "active"
    },

    {
        test_name: "Beta Human Chorionic Gonodotropin (HCG)",
        shortName: "Beta hCG",
        lonicCode: "LP15338-7",
        code: "BHCG140",
        category: "68e35611a895ac1e1d02e75a",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "bhcg",
            label: "Beta hCG",
            unit: "mIU/mL",
            inputType: "numeric",
            referenceRangeText: "Non-pregnant: <5 mIU/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 600,
        status: "active"
    },

    // ========== SPECIALIZED IMMUNOLOGY TESTS ==========
    {
        test_name: "Myoglobin",
        shortName: "Myoglobin",
        lonicCode: "LP15339-5",
        code: "MYO141",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "myoglobin",
            label: "Myoglobin",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "<110 ng/mL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 700,
        status: "active"
    },

    {
        test_name: "Beta 2 Glycoprotein 1",
        shortName: "Beta 2 GP1 IgG",
        lonicCode: "LP15340-3",
        code: "B2GPI142",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "b2gp1_igg",
            label: "Beta 2 Glycoprotein 1 IgG",
            unit: "U/mL",
            inputType: "numeric",
            referenceRangeText: "<20 U/mL",
            decimalPlaces: 0
        }],
        method: "ELISA",
        price: 1200,
        status: "active"
    },

    {
        test_name: "Beta 2 Glycoprotein 1",
        shortName: "Beta 2 GP1 IgM",
        lonicCode: "LP15341-1",
        code: "B2GPIIGM143",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "b2gp1_igm",
            label: "Beta 2 Glycoprotein 1 IgM",
            unit: "U/mL",
            inputType: "numeric",
            referenceRangeText: "<20 U/mL",
            decimalPlaces: 0
        }],
        method: "ELISA",
        price: 1200,
        status: "active"
    },

    {
        test_name: "Anti Phospholipid IgG",
        shortName: "APL IgG",
        lonicCode: "LP15342-9",
        code: "APLIGG144",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "apl_igg",
            label: "Anti-Phospholipid IgG",
            unit: "GPL U/mL",
            inputType: "numeric",
            referenceRangeText: "<15 GPL U/mL",
            decimalPlaces: 0
        }],
        method: "ELISA",
        price: 1200,
        status: "active"
    },

    {
        test_name: "Anti Phospholipid IgM",
        shortName: "APL IgM",
        lonicCode: "LP15343-7",
        code: "APLIGM145",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "apl_igm",
            label: "Anti-Phospholipid IgM",
            unit: "MPL U/mL",
            inputType: "numeric",
            referenceRangeText: "<15 MPL U/mL",
            decimalPlaces: 0
        }],
        method: "ELISA",
        price: 1200,
        status: "active"
    },

    {
        test_name: "Anti Cardiolipin IgG",
        shortName: "ACL IgG",
        lonicCode: "LP15344-5",
        code: "ACLIGG146",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "acl_igg",
            label: "Anti-Cardiolipin IgG",
            unit: "GPL U/mL",
            inputType: "numeric",
            referenceRangeText: "<15 GPL U/mL",
            decimalPlaces: 0
        }],
        method: "ELISA",
        price: 1200,
        status: "active"
    },

    {
        test_name: "Anti Cardiolipin IgM",
        shortName: "ACL IgM",
        lonicCode: "LP15345-2",
        code: "ACLIGM147",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "acl_igm",
            label: "Anti-Cardiolipin IgM",
            unit: "MPL U/mL",
            inputType: "numeric",
            referenceRangeText: "<15 MPL U/mL",
            decimalPlaces: 0
        }],
        method: "ELISA",
        price: 1200,
        status: "active"
    },

    // ========== HEPATITIS SEROLOGY ==========
    {
        test_name: "Anti-HBc",
        shortName: "Anti-HBc",
        lonicCode: "LP15346-0",
        code: "AHBC148",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "anti_hbc",
            label: "Anti-HBc",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        interpretation: "Positive indicates past or current HBV infection",
        price: 500,
        status: "active"
    },

    {
        test_name: "Anti-HBs",
        shortName: "Anti-HBs",
        lonicCode: "LP15347-8",
        code: "AHBS149",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "anti_hbs",
            label: "Anti-HBs",
            unit: "mIU/mL",
            inputType: "numeric",
            referenceRangeText: ">10 mIU/mL (protective)",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 500,
        status: "active"
    },

    {
        test_name: "Anti-HBe",
        shortName: "Anti-HBe",
        lonicCode: "LP15348-6",
        code: "AHBE150",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "anti_hbe",
            label: "Anti-HBe",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        interpretation: "Positive indicates resolution of HBV infection",
        price: 500,
        status: "active"
    },

    {
        test_name: "HBeAg",
        shortName: "HBeAg",
        lonicCode: "LP15349-4",
        code: "HBEAG151",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "hbeag",
            label: "HBeAg",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        interpretation: "Positive indicates high HBV replication",
        price: 600,
        status: "active"
    },

    {
        test_name: "Anti-HAV",
        shortName: "Anti-HAV",
        lonicCode: "LP15350-2",
        code: "AHAV152",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "anti_hav",
            label: "Anti-HAV Total",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        interpretation: "Positive indicates past infection or vaccination",
        price: 500,
        status: "active"
    },

    {
        test_name: "HAV IgM",
        shortName: "HAV IgM",
        lonicCode: "LP15351-0",
        code: "HAVIGM153",
        category: "68e355d7a895ac1e1d02e752",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "hav_igm",
            label: "HAV IgM",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        interpretation: "Positive indicates acute HAV infection",
        price: 600,
        status: "active"
    },

    // ========== MICROBIOLOGY TESTS ==========
    {
        test_name: "Malaria Parasite (Card Test)",
        shortName: "MP (Card Test)",
        lonicCode: "LP15352-8",
        code: "MPCARD154",
        category: "68e35607a895ac1e1d02e758", // Microbiology
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "mp_card",
            label: "Malaria Parasite",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Rapid diagnostic test",
        turnaroundTime: {
            routine: 2,
            stat: 1,
            unit: "hours"
        },
        price: 400,
        status: "active"
    },

    {
        test_name: "Malaria Parasite (Microscopic)",
        shortName: "MP (Microscopic)",
        lonicCode: "LP15353-6",
        code: "MPMIC155",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "mp_micro",
            label: "Malaria Parasite",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Microscopy - Giemsa stain",
        turnaroundTime: {
            routine: 4,
            stat: 2,
            unit: "hours"
        },
        price: 300,
        status: "active"
    },

    {
        test_name: "Malaria Antigen",
        shortName: "Malaria Antigen",
        lonicCode: "LP15354-4",
        code: "MPAG156",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "malaria_antigen",
            label: "Malaria Antigen",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Immunochromatography",
        price: 500,
        status: "active"
    },

    {
        test_name: "Filarial Parasite (Card Test)",
        shortName: "MF",
        lonicCode: "LP15355-1",
        code: "MF157",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        collectionInstructions: [
            {
                instruction: "Collect between 10 PM - 2 AM for highest sensitivity",
                type: "during_collection",
                critical: true
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "mf",
            label: "Filarial Parasite",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Nocturnal blood smear / Antigen test",
        price: 400,
        status: "active"
    },

    {
        test_name: "Widal (Tube Method)",
        shortName: "Widal Tube",
        lonicCode: "LP15356-9",
        code: "WIDALT158",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "multi_parameter",
        parameters: [
            {
                name: "widal_to",
                label: "Widal TO Titer",
                inputType: "text",
                referenceRangeText: "<1:80"
            },
            {
                name: "widal_th",
                label: "Widal TH Titer",
                inputType: "text",
                referenceRangeText: "<1:80"
            },
            {
                name: "widal_ao",
                label: "Widal AO Titer",
                inputType: "text",
                referenceRangeText: "<1:80"
            },
            {
                name: "widal_ah",
                label: "Widal AH Titer",
                inputType: "text",
                referenceRangeText: "<1:80"
            },
            {
                name: "widal_bh",
                label: "Widal BH Titer",
                inputType: "text",
                referenceRangeText: "<1:80"
            }
        ],
        method: "Tube agglutination",
        price: 500,
        status: "active"
    },

    {
        test_name: "Widal (Slide Method)",
        shortName: "Widal Slide",
        lonicCode: "LP15357-7",
        code: "WIDALS159",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "widal_slide",
            label: "Widal Test",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Slide agglutination",
        price: 300,
        status: "active"
    },

    {
        test_name: "Widal Test (Slide Method)",
        shortName: "Widal Test",
        lonicCode: "LP15358-5",
        code: "WIDAL160",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "widal_test",
            label: "Widal Test",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Slide agglutination",
        price: 300,
        status: "active"
    },

    {
        test_name: "Typhidot Antibodies",
        shortName: "Typhidot",
        lonicCode: "LP15359-3",
        code: "TYPHI161",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "multi_parameter",
        parameters: [
            {
                name: "typhidot_igm",
                label: "Typhidot IgM",
                inputType: "text",
                defaultResult: "Negative",
                referenceRangeText: "Negative"
            },
            {
                name: "typhidot_igg",
                label: "Typhidot IgG",
                inputType: "text",
                defaultResult: "Negative",
                referenceRangeText: "Negative"
            }
        ],
        method: "Dot ELISA",
        price: 800,
        status: "active"
    },

    {
        test_name: "Dengue NS1 Antigen",
        shortName: "Dengue NS1",
        lonicCode: "LP15360-1",
        code: "DENGNS1162",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "dengue_ns1",
            label: "Dengue NS1 Antigen",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA / Rapid test",
        price: 700,
        status: "active"
    },

    {
        test_name: "Dengue (Card Method)",
        shortName: "Dengue Card",
        lonicCode: "LP15361-9",
        code: "DENGC163",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "dengue_card",
            label: "Dengue Test",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Rapid immunochromatography",
        price: 500,
        status: "active"
    },

    {
        test_name: "Dengue IgG",
        shortName: "Dengue IgG",
        lonicCode: "LP15362-7",
        code: "DENGIGG164",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "dengue_igg",
            label: "Dengue IgG",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        interpretation: "Positive indicates past infection",
        price: 600,
        status: "active"
    },

    {
        test_name: "Dengue IgM",
        shortName: "Dengue IgM",
        lonicCode: "LP15363-5",
        code: "DENGIGM165",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "dengue_igm",
            label: "Dengue IgM",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        interpretation: "Positive indicates recent infection",
        price: 600,
        status: "active"
    },

    {
        test_name: "Dengue IgG & IgM",
        shortName: "Dengue Serology",
        lonicCode: "LP15364-3",
        code: "DENGSER166",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "multi_parameter",
        parameters: [
            {
                name: "dengue_igg_combo",
                label: "Dengue IgG",
                inputType: "text",
                defaultResult: "Negative",
                referenceRangeText: "Negative"
            },
            {
                name: "dengue_igm_combo",
                label: "Dengue IgM",
                inputType: "text",
                defaultResult: "Negative",
                referenceRangeText: "Negative"
            }
        ],
        method: "ELISA",
        price: 1000,
        status: "active"
    },

    {
        test_name: "Chikungunya",
        shortName: "Chikungunya",
        lonicCode: "LP15365-0",
        code: "CHIK167",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "chikungunya",
            label: "Chikungunya IgM",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        price: 800,
        status: "active"
    },

    {
        test_name: "Chikungunya IgM & IgG",
        shortName: "Chikungunya Serology",
        lonicCode: "LP15366-8",
        code: "CHIKSER168",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "multi_parameter",
        parameters: [
            {
                name: "chik_igg",
                label: "Chikungunya IgG",
                inputType: "text",
                defaultResult: "Negative",
                referenceRangeText: "Negative"
            },
            {
                name: "chik_igm",
                label: "Chikungunya IgM",
                inputType: "text",
                defaultResult: "Negative",
                referenceRangeText: "Negative"
            }
        ],
        method: "ELISA",
        price: 1200,
        status: "active"
    },

    {
        test_name: "Rubella",
        shortName: "Rubella",
        lonicCode: "LP15367-6",
        code: "RUB169",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "rubella_screen",
            label: "Rubella IgG",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        interpretation: "Positive indicates immunity",
        price: 600,
        status: "active"
    },

    {
        test_name: "WEIL FELIX TEST",
        shortName: "SERUM",
        lonicCode: "LP15368-4",
        code: "WEIL170",
        category: "68e35607a895ac1e1d02e758",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "multi_parameter",
        parameters: [
            {
                name: "weil_ox2",
                label: "OX-2 Titer",
                inputType: "text",
                referenceRangeText: "<1:80"
            },
            {
                name: "weil_ox19",
                label: "OX-19 Titer",
                inputType: "text",
                referenceRangeText: "<1:80"
            },
            {
                name: "weil_oxk",
                label: "OX-K Titer",
                inputType: "text",
                referenceRangeText: "<1:80"
            }
        ],
        method: "Agglutination test",
        price: 500,
        status: "active"
    },

    // ========== URINE TESTS ==========
    {
        test_name: "Urine for creatinine",
        shortName: "Urine Creatinine",
        lonicCode: "LP15369-2",
        code: "UCREAT171",
        category: "68e355e6a895ac1e1d02e754", // Clinical Pathology
        sampleType: "urine",
        collectionInstructions: [
            {
                instruction: "Collect random urine sample",
                type: "during_collection",
                critical: false
            },
            {
                instruction: "Mid-stream clean catch preferred",
                type: "during_collection",
                critical: false
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "urine_creatinine",
            label: "Urine Creatinine",
            unit: "mg/dL",
            inputType: "numeric",
            referenceRangeText: "40-260 mg/dL",
            decimalPlaces: 1
        }],
        method: "Jaffe method",
        price: 200,
        status: "active"
    },

    {
        test_name: "Urine for ELISA (Pregnancy)",
        shortName: "Urine ELISA",
        lonicCode: "LP15370-0",
        code: "UELISA172",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "urine_pregnancy",
            label: "Urine Pregnancy Test",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ELISA",
        price: 300,
        status: "active"
    },

    {
        test_name: "Urine for Fungal",
        shortName: "Urine Fungal",
        lonicCode: "LP15371-8",
        code: "UFUNG173",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "urine_fungal",
            label: "Fungal Elements",
            inputType: "text",
            defaultResult: "Not seen",
            referenceRangeText: "Not seen"
        }],
        method: "Microscopy - KOH mount",
        price: 350,
        status: "active"
    },

    {
        test_name: "Urine for Ketone",
        shortName: "Urine Ketone",
        lonicCode: "LP15372-6",
        code: "UKET174",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "urine_ketone",
            label: "Urine Ketone",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Dipstick / Rothera's test",
        price: 100,
        status: "active"
    },

    {
        test_name: "Urine for Microalbumin",
        shortName: "Urine Microalbumin",
        lonicCode: "LP15373-4",
        code: "UMALB175",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "urine_microalbumin",
            label: "Urine Microalbumin",
            unit: "mg/L",
            inputType: "numeric",
            referenceRangeText: "<30 mg/L",
            decimalPlaces: 1
        }],
        method: "Immunoturbidimetry",
        price: 500,
        status: "active"
    },

    {
        test_name: "Urine for Protein",
        shortName: "Urine Protein",
        lonicCode: "LP15374-2",
        code: "UPROT176",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "urine_protein",
            label: "Urine Protein",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Dipstick / Sulfosalicylic acid test",
        price: 100,
        status: "active"
    },

    {
        test_name: "Urine Pregnancy Test",
        shortName: "UPT",
        lonicCode: "LP15375-9",
        code: "UPT177",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "upt",
            label: "Urine Pregnancy Test",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Immunochromatography",
        turnaroundTime: {
            routine: 1,
            stat: 0.5,
            unit: "hours"
        },
        price: 200,
        status: "active"
    },

    {
        test_name: "Urine for AFB 24 hours",
        shortName: "Urine AFB",
        lonicCode: "LP15376-7",
        code: "UAFB178",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        collectionInstructions: [
            {
                instruction: "Collect early morning urine for 3 consecutive days",
                type: "during_collection",
                critical: true
            },
            {
                instruction: "Pool 24-hour urine sample",
                type: "during_collection",
                critical: true
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "urine_afb",
            label: "AFB in Urine",
            inputType: "text",
            defaultResult: "Not seen",
            referenceRangeText: "Not seen"
        }],
        method: "ZN staining / Fluorescence microscopy",
        price: 400,
        status: "active"
    },

    {
        test_name: "Urine for Chyle",
        shortName: "Urine Chyle",
        lonicCode: "LP15377-5",
        code: "UCHYLE179",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "urine_chyle",
            label: "Chyle in Urine",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Ether extraction test",
        price: 300,
        status: "active"
    },

    {
        test_name: "Urine Sugar Fasting",
        shortName: "Urine Sugar F",
        lonicCode: "LP15378-3",
        code: "USF180",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "urine_sugar_f",
            label: "Fasting Urine Sugar",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Dipstick / Benedict's test",
        price: 100,
        status: "active"
    },

    {
        test_name: "Urine Sugar PP",
        shortName: "Urine Sugar PP",
        lonicCode: "LP15379-1",
        code: "USPP181",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "urine_sugar_pp",
            label: "Post Prandial Urine Sugar",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Dipstick / Benedict's test",
        price: 100,
        status: "active"
    },

    {
        test_name: "Urine Sugar Random",
        shortName: "Urine Sugar R",
        lonicCode: "LP15380-9",
        code: "USR182",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "urine_sugar_r",
            label: "Random Urine Sugar",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Dipstick / Benedict's test",
        price: 100,
        status: "active"
    },

    {
        test_name: "Urine Routine Examination",
        shortName: "Urine R/E",
        lonicCode: "LP15381-7",
        code: "URE183",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "multi_parameter",
        parameters: [
            { name: "color", label: "Color", inputType: "text" },
            { name: "appearance", label: "Appearance", inputType: "text" },
            { name: "specific_gravity", label: "Specific Gravity", inputType: "numeric", decimalPlaces: 3 },
            { name: "ph", label: "pH", inputType: "numeric", decimalPlaces: 1 },
            { name: "protein", label: "Protein", inputType: "text" },
            { name: "glucose", label: "Glucose", inputType: "text" },
            { name: "ketones", label: "Ketones", inputType: "text" },
            { name: "blood", label: "Blood", inputType: "text" },
            { name: "bilirubin", label: "Bilirubin", inputType: "text" },
            { name: "urobilinogen", label: "Urobilinogen", inputType: "text" },
            { name: "nitrite", label: "Nitrite", inputType: "text" },
            { name: "leukocyte_esterase", label: "Leukocyte Esterase", inputType: "text" }
        ],
        method: "Dipstick / Microscopy",
        price: 250,
        status: "active"
    },

    {
        test_name: "Urine Cotinine",
        shortName: "UCT",
        lonicCode: "LP15382-5",
        code: "UCT184",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "urine_cotinine",
            label: "Urine Cotinine",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "<10 ng/mL (non-smoker)",
            decimalPlaces: 1
        }],
        method: "ELISA",
        price: 800,
        status: "active"
    },

    {
        test_name: "Urine Cortisol",
        shortName: "Urine Cortisol",
        lonicCode: "LP15383-3",
        code: "UCORT185",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        collectionInstructions: [
            {
                instruction: "Collect 24-hour urine with preservative",
                type: "during_collection",
                critical: true
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "urine_cortisol",
            label: "Urine Free Cortisol",
            unit: "μg/24h",
            inputType: "numeric",
            referenceRangeText: "20-90 μg/24h",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 900,
        status: "active"
    },

    {
        test_name: "IgA (Urine)",
        shortName: "Urine IgA",
        lonicCode: "LP15384-1",
        code: "UIGA186",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "urine",
        testType: "single_parameter",
        parameters: [{
            name: "urine_iga",
            label: "Urine IgA",
            unit: "mg/L",
            inputType: "numeric",
            referenceRangeText: "<10 mg/L",
            decimalPlaces: 1
        }],
        method: "Nephelometry",
        price: 600,
        status: "active"
    },

    // ========== STOOL TESTS ==========
    {
        test_name: "Stool reducing substances",
        shortName: "Stool Reducing",
        lonicCode: "LP15385-8",
        code: "SRED187",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "stool",
        collectionInstructions: [
            {
                instruction: "Collect fresh stool sample in clean container",
                type: "during_collection",
                critical: true
            },
            {
                instruction: "Process within 1 hour of collection",
                type: "post_collection",
                critical: true
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "stool_reducing",
            label: "Reducing Substances",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Benedict's test / Clinitest",
        price: 200,
        status: "active"
    },

    {
        test_name: "Occult Blood",
        shortName: "Stool",
        lonicCode: "LP15386-6",
        code: "SOB188",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "stool",
        testType: "single_parameter",
        parameters: [{
            name: "stool_occult_blood",
            label: "Occult Blood",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Guaiac test / Immunochemical",
        price: 300,
        status: "active"
    },

    {
        test_name: "Stool Routine Examination",
        shortName: "Stool R/E",
        lonicCode: "LP15387-4",
        code: "SRE189",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "stool",
        testType: "multi_parameter",
        parameters: [
            { name: "consistency", label: "Consistency", inputType: "text" },
            { name: "color", label: "Color", inputType: "text" },
            { name: "mucus", label: "Mucus", inputType: "text" },
            { name: "blood", label: "Blood", inputType: "text" },
            { name: "pus_cells", label: "Pus Cells", unit: "/hpf", inputType: "numeric" },
            { name: "rbcs", label: "RBCs", unit: "/hpf", inputType: "numeric" },
            { name: "ova_cysts", label: "Ova/Cysts", inputType: "text" },
            { name: "fat_globules", label: "Fat Globules", inputType: "text" },
            { name: "starch_granules", label: "Starch Granules", inputType: "text" },
            { name: "vegetable_cells", label: "Vegetable Cells", inputType: "text" }
        ],
        method: "Macroscopy / Microscopy",
        price: 300,
        status: "active"
    },

    // ========== BODY FLUID & SPECIAL TESTS ==========
    {
        test_name: "Fluid Examination",
        shortName: "Fluid Exam",
        lonicCode: "LP15388-2",
        code: "FLUID190",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "other",
        testType: "multi_parameter",
        parameters: [
            { name: "appearance", label: "Appearance", inputType: "text" },
            { name: "color", label: "Color", inputType: "text" },
            { name: "total_cell_count", label: "Total Cell Count", unit: "cells/μL", inputType: "numeric" },
            { name: "differential_count", label: "Differential Count", inputType: "text" },
            { name: "protein", label: "Protein", unit: "g/dL", inputType: "numeric", decimalPlaces: 1 },
            { name: "glucose", label: "Glucose", unit: "mg/dL", inputType: "numeric", decimalPlaces: 0 },
            { name: "ldh", label: "LDH", unit: "U/L", inputType: "numeric", decimalPlaces: 0 },
            { name: "culture", label: "Culture", inputType: "text" }
        ],
        method: "Microscopy / Biochemistry",
        price: 600,
        status: "active"
    },

    {
        test_name: "Semen Examination",
        shortName: "Semen Analysis",
        lonicCode: "LP15389-0",
        code: "SEMEN191",
        category: "68e355e6a895ac1e1d02e754",
        sampleType: "other",
        collectionInstructions: [
            {
                instruction: "Abstain from sexual activity for 2-5 days before collection",
                type: "preparation",
                critical: true
            },
            {
                instruction: "Collect by masturbation into sterile container",
                type: "during_collection",
                critical: true
            },
            {
                instruction: "Deliver to lab within 1 hour of collection",
                type: "post_collection",
                critical: true
            }
        ],
        testType: "multi_parameter",
        parameters: [
            { name: "volume", label: "Volume", unit: "mL", inputType: "numeric", decimalPlaces: 1 },
            { name: "liquefaction", label: "Liquefaction", unit: "minutes", inputType: "numeric" },
            { name: "ph", label: "pH", inputType: "numeric", decimalPlaces: 1 },
            { name: "sperm_count", label: "Sperm Count", unit: "million/mL", inputType: "numeric", decimalPlaces: 0 },
            { name: "motility", label: "Motility", unit: "%", inputType: "numeric", decimalPlaces: 1 },
            { name: "morphology", label: "Normal Morphology", unit: "%", inputType: "numeric", decimalPlaces: 1 },
            { name: "wbc_count", label: "WBC Count", unit: "million/mL", inputType: "numeric", decimalPlaces: 0 }
        ],
        method: "Macroscopy / Microscopy",
        price: 800,
        status: "active"
    },

    {
        test_name: "Arterial Blood Gas",
        shortName: "ABG",
        lonicCode: "LP15390-8",
        code: "ABG192",
        category: "68e355cca895ac1e1d02e750",
        sampleType: "blood",
        collectionInstructions: [
            {
                instruction: "Collect in heparinized syringe, avoid air bubbles",
                type: "during_collection",
                critical: true
            },
            {
                instruction: "Place on ice and process immediately",
                type: "post_collection",
                critical: true
            }
        ],
        testType: "multi_parameter",
        parameters: [
            { name: "ph", label: "pH", inputType: "numeric", decimalPlaces: 2 },
            { name: "pco2", label: "pCO2", unit: "mmHg", inputType: "numeric", decimalPlaces: 0 },
            { name: "po2", label: "pO2", unit: "mmHg", inputType: "numeric", decimalPlaces: 0 },
            { name: "hco3", label: "HCO3", unit: "mmol/L", inputType: "numeric", decimalPlaces: 1 },
            { name: "base_excess", label: "Base Excess", unit: "mmol/L", inputType: "numeric", decimalPlaces: 1 },
            { name: "o2_saturation", label: "O2 Saturation", unit: "%", inputType: "numeric", decimalPlaces: 1 }
        ],
        method: "Blood gas analyzer",
        price: 500,
        status: "active"
    },

    {
        test_name: "Indirect Coomb's Test",
        shortName: "Indirect Coomb's",
        lonicCode: "LP15391-6",
        code: "ICT193",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "indirect_coombs",
            label: "Indirect Coomb's Test",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Indirect antiglobulin test",
        price: 400,
        status: "active"
    },

    {
        test_name: "Direct Coomb's Test",
        shortName: "Direct Coomb's",
        lonicCode: "LP15392-4",
        code: "DCT194",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "direct_coombs",
            label: "Direct Coomb's Test",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Direct antiglobulin test",
        price: 400,
        status: "active"
    },

    {
        test_name: "Peripheral Blood Smear",
        shortName: "PBS / GBP",
        lonicCode: "LP15393-2",
        code: "PBS195",
        category: "68e355c2a895ac1e1d02e74e",
        tubeid: "68e3afe7ce34187e352434c7", // EDTA
        sampleType: "blood",
        testType: "document",
        parameters: [{
            name: "pbs_report",
            label: "Peripheral Blood Smear Report",
            inputType: "paragraph",
            defaultResult: ""
        }],
        method: "Microscopy - Giemsa stain",
        interpretation: "Evaluation of RBC morphology, WBC differential, platelet estimate",
        price: 350,
        status: "active"
    },

    // ========== MICROBIOLOGY SMEARS & CULTURES ==========
    {
        test_name: "Gram's Stain",
        shortName: "Gram's Stain",
        lonicCode: "LP15394-0",
        code: "GRAM196",
        category: "68e35607a895ac1e1d02e758",
        sampleType: "other",
        testType: "single_parameter",
        parameters: [{
            name: "gram_stain",
            label: "Gram's Stain",
            inputType: "paragraph",
            defaultResult: ""
        }],
        method: "Gram staining",
        price: 200,
        status: "active"
    },

    {
        test_name: "Acid - Fast Bacilli",
        shortName: "AFB",
        lonicCode: "LP15395-7",
        code: "AFB197",
        category: "68e35607a895ac1e1d02e758",
        sampleType: "sputum",
        collectionInstructions: [
            {
                instruction: "Collect early morning sputum for 3 consecutive days",
                type: "during_collection",
                critical: true
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "afb_smear",
            label: "AFB Smear",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ZN staining / Fluorescence microscopy",
        price: 300,
        status: "active"
    },

    {
        test_name: "Skin smear for AFB",
        shortName: "Skin AFB",
        lonicCode: "LP15396-5",
        code: "SKINAFB198",
        category: "68e35607a895ac1e1d02e758",
        sampleType: "tissue",
        testType: "single_parameter",
        parameters: [{
            name: "skin_afb",
            label: "Skin AFB",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "ZN staining",
        price: 400,
        status: "active"
    },

    {
        test_name: "Fungal scraping smear",
        shortName: "Fungal Smear",
        lonicCode: "LP15397-3",
        code: "FUNGAL199",
        category: "68e35607a895ac1e1d02e758",
        sampleType: "tissue",
        testType: "single_parameter",
        parameters: [{
            name: "fungal_smear",
            label: "Fungal Elements",
            inputType: "text",
            defaultResult: "Not seen",
            referenceRangeText: "Not seen"
        }],
        method: "KOH mount / Gram stain",
        price: 300,
        status: "active"
    },

    {
        test_name: "Culture and Sensitivity",
        shortName: "C&S",
        lonicCode: "LP15398-1",
        code: "CS200",
        category: "68e35607a895ac1e1d02e758",
        sampleType: "other",
        testType: "document",
        parameters: [{
            name: "culture_report",
            label: "Culture and Sensitivity Report",
            inputType: "paragraph",
            defaultResult: ""
        }],
        method: "Agar culture / Antibiotic susceptibility testing",
        turnaroundTime: {
            routine: 72,
            stat: 48,
            unit: "hours"
        },
        price: 600,
        status: "active"
    },

    // ========== SPECIAL PROCEDURES ==========
    {
        test_name: "FNAC (Fine Needle Aspiration)",
        shortName: "FNAC",
        lonicCode: "LP15399-9",
        code: "FNAC201",
        category: "68e355f0a895ac1e1d02e756", // Cytology
        sampleType: "tissue",
        testType: "document",
        parameters: [{
            name: "fnac_report",
            label: "FNAC Report",
            inputType: "paragraph",
            defaultResult: ""
        }],
        method: "Fine needle aspiration cytology",
        turnaroundTime: {
            routine: 48,
            stat: 24,
            unit: "hours"
        },
        price: 1200,
        status: "active"
    },

    {
        test_name: "PAP Smear",
        shortName: "PAP Smear",
        lonicCode: "LP15400-5",
        code: "PAP202",
        category: "68e355f0a895ac1e1d02e756",
        sampleType: "tissue",
        testType: "document",
        parameters: [{
            name: "pap_smear",
            label: "PAP Smear Report",
            inputType: "paragraph",
            defaultResult: ""
        }],
        method: "Papanicolaou staining",
        interpretation: "Bethesda system reporting",
        price: 800,
        status: "active"
    },

    {
        test_name: "Skin test for Leprosy",
        shortName: "Leprosy Test",
        lonicCode: "LP15401-3",
        code: "LEP203",
        category: "68e35607a895ac1e1d02e758",
        sampleType: "skin",
        testType: "single_parameter",
        parameters: [{
            name: "leprosy_test",
            label: "Leprosy Skin Test",
            inputType: "text",
            defaultResult: "Negative",
            referenceRangeText: "Negative"
        }],
        method: "Skin smear / Biopsy",
        price: 500,
        status: "active"
    },


    {
        test_name: "Mantoux test",
        shortName: "Mantoux",
        lonicCode: "LP15402-1",
        code: "MANTOUX204",
        category: "68e35607a895ac1e1d02e758",
        sampleType: "skin",
        collectionInstructions: [
            {
                instruction: "Read induration at 48-72 hours after injection",
                type: "post_collection",
                critical: true
            }
        ],
        testType: "single_parameter",
        parameters: [{
            name: "mantoux",
            label: "Mantoux Test",
            unit: "mm",
            inputType: "numeric",
            referenceRangeText: "<5 mm (Negative), 5-9 mm (Doubtful), ≥10 mm (Positive)",
            decimalPlaces: 0
        }],
        method: "Intradermal PPD injection",
        price: 200,
        status: "active"
    },

    // ========== VITAMIN & NUTRITION TESTS ==========
    {
        test_name: "25 Hydroxy (OH) Vitamin D",
        shortName: "Vitamin D3",
        lonicCode: "LP15403-9",
        code: "VITD205",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "vitamin_d",
            label: "25-OH Vitamin D",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: "Sufficient: >30 ng/mL, Insufficient: 20-30 ng/mL, Deficient: <20 ng/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 1200,
        status: "active"
    },

    {
        test_name: "Vitamin B12",
        shortName: "Vitamin B12",
        lonicCode: "LP15404-7",
        code: "B12206",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "vitamin_b12",
            label: "Vitamin B12",
            unit: "pg/mL",
            inputType: "numeric",
            referenceRangeText: "200-900 pg/mL",
            decimalPlaces: 0
        }],
        method: "Chemiluminescence",
        price: 800,
        status: "active"
    },

    {
        test_name: "Folic Acid",
        shortName: "Folic Acid",
        lonicCode: "LP15405-4",
        code: "FOLATE207",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c4", // SST
        sampleType: "blood",
        testType: "single_parameter",
        parameters: [{
            name: "folic_acid",
            label: "Folic Acid",
            unit: "ng/mL",
            inputType: "numeric",
            referenceRangeText: ">3.0 ng/mL",
            decimalPlaces: 1
        }],
        method: "Chemiluminescence",
        price: 800,
        status: "active"
    },

    // ========== FINAL TEST ==========
    {
        test_name: "Glucose Tolerance Test",
        shortName: "GTT (Pregnancy)",
        lonicCode: "LP15406-2",
        code: "GTT208",
        category: "68e355cca895ac1e1d02e750",
        tubeid: "68e3afe7ce34187e352434c9", // Gray FL
        sampleType: "blood",
        additionalTubes: ["68e3afe7ce34187e352434c9", "68e3afe7ce34187e352434c9", "68e3afe7ce34187e352434c9"],
        collectionInstructions: [
            {
                instruction: "Pregnant patient - 100g glucose load",
                type: "during_collection",
                critical: true
            },
            {
                instruction: "Collect samples at 0, 1, 2, 3 hours",
                type: "during_collection",
                critical: true
            }
        ],
        fastingRequired: true,
        fastingHours: 8,
        testType: "multi_parameter",
        parameters: [
            {
                name: "gtt_preg_fasting",
                label: "Fasting Glucose",
                unit: "mg/dL",
                inputType: "numeric",
                referenceRangeText: "<95 mg/dL",
                decimalPlaces: 0
            },
            {
                name: "gtt_preg_1hr",
                label: "1 hour Glucose",
                unit: "mg/dL",
                inputType: "numeric",
                referenceRangeText: "<180 mg/dL",
                decimalPlaces: 0
            },
            {
                name: "gtt_preg_2hr",
                label: "2 hour Glucose",
                unit: "mg/dL",
                inputType: "numeric",
                referenceRangeText: "<155 mg/dL",
                decimalPlaces: 0
            },
            {
                name: "gtt_preg_3hr",
                label: "3 hour Glucose",
                unit: "mg/dL",
                inputType: "numeric",
                referenceRangeText: "<140 mg/dL",
                decimalPlaces: 0
            }
        ],
        method: "Glucose oxidase method",
        interpretation: "Gestational diabetes diagnosis criteria",
        price: 1000,
        status: "active"
    },{
    test_name: "Complete Blood Count (CBC)",
    shortName: "CBC",
    lonicCode: "LP15407-0",
    code: "CBCPANEL",
    category: "68e355c2a895ac1e1d02e74e",
    tubeid: "68e3afe7ce34187e352434c7", // EDTA
    sampleType: "blood",
    sampleVolume: { amount: 3, unit: "ml" },
    collectionInstructions: [
      {
        instruction: "Mix EDTA tube thoroughly immediately after collection",
        type: "during_collection",
        critical: true
      }
    ],
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "hemoglobin",
        label: "Hemoglobin",
        unit: "g/dL",
        inputType: "numeric",
        referenceRangeText: "M: 13.0-17.0, F: 12.0-15.0 g/dL",
        decimalPlaces: 1,
        groupBy: "RBC Parameters"
      },
      {
        name: "rbc",
        label: "RBC Count",
        unit: "×10⁶/μL",
        inputType: "numeric",
        referenceRangeText: "M: 4.5-5.9, F: 4.0-5.2 ×10⁶/μL",
        decimalPlaces: 2,
        groupBy: "RBC Parameters"
      },
      {
        name: "hct",
        label: "Hematocrit",
        unit: "%",
        inputType: "numeric",
        referenceRangeText: "M: 40-50%, F: 36-46%",
        decimalPlaces: 1,
        groupBy: "RBC Parameters"
      },
      {
        name: "mcv",
        label: "MCV",
        unit: "fL",
        inputType: "calculated",
        formula: "(hct / rbc) * 10",
        isCalculated: true,
        dependsOn: ["hct", "rbc"],
        referenceRangeText: "80-100 fL",
        decimalPlaces: 1,
        groupBy: "RBC Indices"
      },
      {
        name: "mch",
        label: "MCH",
        unit: "pg",
        inputType: "calculated",
        formula: "(hemoglobin / rbc) * 10",
        isCalculated: true,
        dependsOn: ["hemoglobin", "rbc"],
        referenceRangeText: "27-32 pg",
        decimalPlaces: 1,
        groupBy: "RBC Indices"
      },
      {
        name: "mchc",
        label: "MCHC",
        unit: "g/dL",
        inputType: "calculated",
        formula: "(hemoglobin / hct) * 100",
        isCalculated: true,
        dependsOn: ["hemoglobin", "hct"],
        referenceRangeText: "32-36 g/dL",
        decimalPlaces: 1,
        groupBy: "RBC Indices"
      },
      {
        name: "rdw_cv",
        label: "RDW-CV",
        unit: "%",
        inputType: "numeric",
        referenceRangeText: "11.5-14.5%",
        decimalPlaces: 1,
        groupBy: "RBC Indices"
      },
      {
        name: "wbc",
        label: "Total WBC Count",
        unit: "×10³/μL",
        inputType: "numeric",
        referenceRangeText: "4.0-11.0 ×10³/μL",
        decimalPlaces: 2,
        groupBy: "WBC Parameters"
      },
      {
        name: "neutrophils",
        label: "Neutrophils",
        unit: "%",
        inputType: "numeric",
        referenceRangeText: "40-75%",
        decimalPlaces: 1,
        groupBy: "Differential Count"
      },
      {
        name: "lymphocytes",
        label: "Lymphocytes",
        unit: "%",
        inputType: "numeric",
        referenceRangeText: "20-45%",
        decimalPlaces: 1,
        groupBy: "Differential Count"
      },
      {
        name: "monocytes",
        label: "Monocytes",
        unit: "%",
        inputType: "numeric",
        referenceRangeText: "2-10%",
        decimalPlaces: 1,
        groupBy: "Differential Count"
      },
      {
        name: "eosinophils",
        label: "Eosinophils",
        unit: "%",
        inputType: "numeric",
        referenceRangeText: "1-6%",
        decimalPlaces: 1,
        groupBy: "Differential Count"
      },
      {
        name: "basophils",
        label: "Basophils",
        unit: "%",
        inputType: "numeric",
        referenceRangeText: "0-2%",
        decimalPlaces: 1,
        groupBy: "Differential Count"
      },
      {
        name: "platelet_count",
        label: "Platelet Count",
        unit: "×10³/μL",
        inputType: "numeric",
        referenceRangeText: "150-450 ×10³/μL",
        decimalPlaces: 0,
        groupBy: "Platelet Parameters"
      },
      {
        name: "mpv",
        label: "MPV",
        unit: "fL",
        inputType: "numeric",
        referenceRangeText: "7.5-11.5 fL",
        decimalPlaces: 1,
        groupBy: "Platelet Parameters"
      }
    ],
    method: "Automated hematology analyzer",
    instrument: "Sysmex XN-1000",
    interpretation: "Complete evaluation of blood cells for anemia, infection, bleeding disorders",
    price: 500,
    status: "active"
  },

  {
    test_name: "Complete Haemogram with ESR",
    shortName: "Haemogram with ESR",
    lonicCode: "LP15408-8",
    code: "HEMOESR",
    category: "68e355c2a895ac1e1d02e74e",
    tubeid: "68e3afe7ce34187e352434c7", // EDTA
    additionalTubes: ["68e3afe7ce34187e352434cd"], // Black top for ESR
    sampleType: "blood",
    sampleVolume: { amount: 4, unit: "ml" },
    testType: "multi_parameter_nested",
    parameters: [
      // Include all CBC parameters
      {
        name: "hemoglobin",
        label: "Hemoglobin",
        unit: "g/dL",
        inputType: "numeric",
        referenceRangeText: "M: 13.0-17.0, F: 12.0-15.0 g/dL",
        decimalPlaces: 1,
        groupBy: "CBC Parameters"
      },
      {
        name: "wbc",
        label: "Total WBC Count",
        unit: "×10³/μL",
        inputType: "numeric",
        referenceRangeText: "4.0-11.0 ×10³/μL",
        decimalPlaces: 2,
        groupBy: "CBC Parameters"
      },
      {
        name: "platelet_count",
        label: "Platelet Count",
        unit: "×10³/μL",
        inputType: "numeric",
        referenceRangeText: "150-450 ×10³/μL",
        decimalPlaces: 0,
        groupBy: "CBC Parameters"
      },
      {
        name: "esr",
        label: "ESR (Westergren)",
        unit: "mm/hr",
        inputType: "numeric",
        referenceRangeText: "M: 0-15, F: 0-20 mm/hr",
        decimalPlaces: 0,
        groupBy: "Inflammation Marker"
      }
    ],
    method: "Automated analyzer + Westergren method",
    price: 600,
    status: "active"
  },

  {
    test_name: "Coagulation Profile",
    shortName: "Coagulation Panel",
    lonicCode: "LP15409-6",
    code: "COAGPANEL",
    category: "68e355c2a895ac1e1d02e74e",
    tubeid: "68e3afe7ce34187e352434c6", // Light Blue Citrate
    sampleType: "blood",
    sampleVolume: { amount: 2.7, unit: "ml" },
    collectionInstructions: [
      {
        instruction: "Fill citrate tube exactly to the mark",
        type: "during_collection",
        critical: true
      }
    ],
    testType: "multi_parameter",
    parameters: [
      {
        name: "pt",
        label: "Prothrombin Time",
        unit: "seconds",
        inputType: "numeric",
        referenceRangeText: "11-13.5 seconds",
        decimalPlaces: 1
      },
      {
        name: "inr",
        label: "INR",
        unit: "ratio",
        inputType: "numeric",
        referenceRangeText: "0.8-1.2",
        decimalPlaces: 2
      },
      {
        name: "aptt",
        label: "APTT",
        unit: "seconds",
        inputType: "numeric",
        referenceRangeText: "25-35 seconds",
        decimalPlaces: 1
      }
    ],
    method: "Coagulation analyzer",
    interpretation: "Evaluation of intrinsic and extrinsic coagulation pathways",
    price: 800,
    status: "active"
  },

  // ========== BIOCHEMISTRY PANELS ==========
  {
    test_name: "Liver Function Test (LFT)",
    shortName: "LFT",
    lonicCode: "LP15410-4",
    code: "LFTPANEL",
    category: "68e355cca895ac1e1d02e750",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    sampleType: "blood",
    sampleVolume: { amount: 4, unit: "ml" },
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "total_bilirubin",
        label: "Total Bilirubin",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "0.2-1.2 mg/dL",
        decimalPlaces: 2,
        groupBy: "Bilirubin"
      },
      {
        name: "direct_bilirubin",
        label: "Direct Bilirubin",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "0.0-0.3 mg/dL",
        decimalPlaces: 2,
        groupBy: "Bilirubin"
      },
      {
        name: "indirect_bilirubin",
        label: "Indirect Bilirubin",
        unit: "mg/dL",
        inputType: "calculated",
        formula: "total_bilirubin - direct_bilirubin",
        isCalculated: true,
        dependsOn: ["total_bilirubin", "direct_bilirubin"],
        referenceRangeText: "0.2-0.9 mg/dL",
        decimalPlaces: 2,
        groupBy: "Bilirubin"
      },
      {
        name: "alt",
        label: "SGPT (ALT)",
        unit: "U/L",
        inputType: "numeric",
        referenceRangeText: "7-56 U/L",
        decimalPlaces: 0,
        groupBy: "Liver Enzymes"
      },
      {
        name: "ast",
        label: "SGOT (AST)",
        unit: "U/L",
        inputType: "numeric",
        referenceRangeText: "10-40 U/L",
        decimalPlaces: 0,
        groupBy: "Liver Enzymes"
      },
      {
        name: "alp",
        label: "Alkaline Phosphatase",
        unit: "U/L",
        inputType: "numeric",
        referenceRangeText: "44-147 U/L",
        decimalPlaces: 0,
        groupBy: "Liver Enzymes"
      },
      {
        name: "ggt",
        label: "Gamma GT",
        unit: "U/L",
        inputType: "numeric",
        referenceRangeText: "M: 9-48, F: 9-32 U/L",
        decimalPlaces: 0,
        groupBy: "Liver Enzymes"
      },
      {
        name: "total_protein",
        label: "Total Protein",
        unit: "g/dL",
        inputType: "numeric",
        referenceRangeText: "6.0-8.3 g/dL",
        decimalPlaces: 1,
        groupBy: "Protein"
      },
      {
        name: "albumin",
        label: "Albumin",
        unit: "g/dL",
        inputType: "numeric",
        referenceRangeText: "3.5-5.2 g/dL",
        decimalPlaces: 1,
        groupBy: "Protein"
      },
      {
        name: "globulin",
        label: "Globulin",
        unit: "g/dL",
        inputType: "calculated",
        formula: "total_protein - albumin",
        isCalculated: true,
        dependsOn: ["total_protein", "albumin"],
        referenceRangeText: "2.0-3.5 g/dL",
        decimalPlaces: 1,
        groupBy: "Protein"
      },
      {
        name: "ag_ratio",
        label: "A/G Ratio",
        unit: "ratio",
        inputType: "calculated",
        formula: "albumin / globulin",
        isCalculated: true,
        dependsOn: ["albumin", "globulin"],
        referenceRangeText: "1.0-2.0",
        decimalPlaces: 2,
        groupBy: "Protein"
      }
    ],
    method: "Automated biochemistry analyzer",
    instrument: "Architect ci4100",
    interpretation: "Evaluation of liver synthetic function, hepatocellular damage, and cholestasis",
    price: 900,
    status: "active"
  },

  {
    test_name: "Kidney Function Test (KFT)",
    shortName: "KFT",
    lonicCode: "LP15411-2",
    code: "KFTPANEL",
    category: "68e355cca895ac1e1d02e750",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    sampleType: "blood",
    sampleVolume: { amount: 3, unit: "ml" },
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "urea",
        label: "Blood Urea",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "15-45 mg/dL",
        decimalPlaces: 1,
        groupBy: "Renal Parameters"
      },
      {
        name: "creatinine",
        label: "Serum Creatinine",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "M: 0.7-1.3, F: 0.6-1.1 mg/dL",
        decimalPlaces: 2,
        groupBy: "Renal Parameters"
      },
      {
        name: "uric_acid",
        label: "Uric Acid",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "M: 3.4-7.0, F: 2.4-6.0 mg/dL",
        decimalPlaces: 1,
        groupBy: "Renal Parameters"
      },
      {
        name: "sodium",
        label: "Sodium",
        unit: "mmol/L",
        inputType: "numeric",
        referenceRangeText: "136-145 mmol/L",
        decimalPlaces: 0,
        groupBy: "Electrolytes"
      },
      {
        name: "potassium",
        label: "Potassium",
        unit: "mmol/L",
        inputType: "numeric",
        referenceRangeText: "3.5-5.1 mmol/L",
        decimalPlaces: 1,
        groupBy: "Electrolytes"
      },
      {
        name: "chloride",
        label: "Chloride",
        unit: "mmol/L",
        inputType: "numeric",
        referenceRangeText: "98-107 mmol/L",
        decimalPlaces: 0,
        groupBy: "Electrolytes"
      },
      {
        name: "bun_creat_ratio",
        label: "BUN/Creatinine Ratio",
        unit: "ratio",
        inputType: "calculated",
        formula: "(urea / 2.14) / creatinine",
        isCalculated: true,
        dependsOn: ["urea", "creatinine"],
        referenceRangeText: "10:1 to 20:1",
        decimalPlaces: 1,
        groupBy: "Calculated Parameters"
      },
      {
        name: "egfr",
        label: "eGFR",
        unit: "mL/min/1.73m²",
        inputType: "calculated",
        formula: "186 * Math.pow(creatinine, -1.154) * Math.pow(age, -0.203)",
        isCalculated: true,
        dependsOn: ["creatinine"],
        referenceRangeText: ">90 mL/min/1.73m²",
        decimalPlaces: 0,
        groupBy: "Calculated Parameters"
      }
    ],
    method: "Automated biochemistry analyzer",
    interpretation: "Evaluation of renal function, electrolyte balance, and glomerular filtration rate",
    price: 800,
    status: "active"
  },

  {
    test_name: "Lipid Profile",
    shortName: "Lipid Profile",
    lonicCode: "LP15412-0",
    code: "LIPIDPANEL",
    category: "68e355cca895ac1e1d02e750",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    sampleType: "blood",
    sampleVolume: { amount: 3, unit: "ml" },
    fastingRequired: true,
    fastingHours: 12,
    collectionInstructions: [
      {
        instruction: "Patient must fast for 12 hours before collection",
        type: "preparation",
        critical: true
      }
    ],
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "total_chol",
        label: "Total Cholesterol",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "<200 mg/dL",
        decimalPlaces: 0,
        groupBy: "Lipid Parameters"
      },
      {
        name: "triglycerides",
        label: "Triglycerides",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "<150 mg/dL",
        decimalPlaces: 0,
        groupBy: "Lipid Parameters"
      },
      {
        name: "hdl",
        label: "HDL Cholesterol",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: ">40 mg/dL",
        decimalPlaces: 0,
        groupBy: "Lipid Parameters"
      },
      {
        name: "ldl",
        label: "LDL Cholesterol",
        unit: "mg/dL",
        inputType: "calculated",
        formula: "total_chol - hdl - (triglycerides / 5)",
        isCalculated: true,
        dependsOn: ["total_chol", "hdl", "triglycerides"],
        referenceRangeText: "<100 mg/dL",
        decimalPlaces: 0,
        groupBy: "Calculated Parameters"
      },
      {
        name: "vldl",
        label: "VLDL Cholesterol",
        unit: "mg/dL",
        inputType: "calculated",
        formula: "triglycerides / 5",
        isCalculated: true,
        dependsOn: ["triglycerides"],
        referenceRangeText: "<30 mg/dL",
        decimalPlaces: 0,
        groupBy: "Calculated Parameters"
      },
      {
        name: "non_hdl",
        label: "Non-HDL Cholesterol",
        unit: "mg/dL",
        inputType: "calculated",
        formula: "total_chol - hdl",
        isCalculated: true,
        dependsOn: ["total_chol", "hdl"],
        referenceRangeText: "<130 mg/dL",
        decimalPlaces: 0,
        groupBy: "Calculated Parameters"
      },
      {
        name: "chol_hdl_ratio",
        label: "Total/HDL Ratio",
        unit: "ratio",
        inputType: "calculated",
        formula: "total_chol / hdl",
        isCalculated: true,
        dependsOn: ["total_chol", "hdl"],
        referenceRangeText: "<5.0",
        decimalPlaces: 2,
        groupBy: "Risk Ratios"
      },
      {
        name: "ldl_hdl_ratio",
        label: "LDL/HDL Ratio",
        unit: "ratio",
        inputType: "calculated",
        formula: "ldl / hdl",
        isCalculated: true,
        dependsOn: ["ldl", "hdl"],
        referenceRangeText: "<3.5",
        decimalPlaces: 2,
        groupBy: "Risk Ratios"
      }
    ],
    method: "Enzymatic colorimetric",
    interpretation: "Comprehensive assessment of cardiovascular risk factors and lipid metabolism",
    price: 600,
    status: "active"
  },

  {
    test_name: "Diabetes Panel",
    shortName: "Diabetes Panel",
    lonicCode: "LP15413-8",
    code: "DIABPANEL",
    category: "68e355cca895ac1e1d02e750",
    tubeid: "68e3afe7ce34187e352434c9", // Gray FL
    additionalTubes: ["68e3afe7ce34187e352434c7"], // EDTA for HbA1c
    sampleType: "blood",
    sampleVolume: { amount: 5, unit: "ml" },
    fastingRequired: true,
    fastingHours: 8,
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "fbs",
        label: "Fasting Blood Sugar",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "70-100 mg/dL",
        decimalPlaces: 0,
        groupBy: "Glucose Parameters"
      },
      {
        name: "ppbs",
        label: "Post Prandial Blood Sugar",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "<140 mg/dL",
        decimalPlaces: 0,
        groupBy: "Glucose Parameters"
      },
      {
        name: "hba1c",
        label: "HbA1c",
        unit: "%",
        inputType: "numeric",
        referenceRangeText: "<5.7%",
        decimalPlaces: 1,
        groupBy: "Long-term Control"
      },
      {
        name: "urine_sugar",
        label: "Urine Sugar",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Urine Analysis"
      },
      {
        name: "urine_microalbumin",
        label: "Urine Microalbumin",
        unit: "mg/L",
        inputType: "numeric",
        referenceRangeText: "<30 mg/L",
        decimalPlaces: 1,
        groupBy: "Renal Complication"
      }
    ],
    method: "Glucose oxidase + HPLC",
    interpretation: "Comprehensive diabetes screening and monitoring including glycemic control and complications",
    price: 1200,
    status: "active"
  },

  {
    test_name: "Electrolyte Panel",
    shortName: "Electrolytes",
    lonicCode: "LP15414-6",
    code: "ELECTPANEL",
    category: "68e355cca895ac1e1d02e750",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    sampleType: "blood",
    testType: "multi_parameter",
    parameters: [
      {
        name: "sodium",
        label: "Sodium",
        unit: "mmol/L",
        inputType: "numeric",
        referenceRangeText: "136-145 mmol/L",
        decimalPlaces: 0
      },
      {
        name: "potassium",
        label: "Potassium",
        unit: "mmol/L",
        inputType: "numeric",
        referenceRangeText: "3.5-5.1 mmol/L",
        decimalPlaces: 1
      },
      {
        name: "chloride",
        label: "Chloride",
        unit: "mmol/L",
        inputType: "numeric",
        referenceRangeText: "98-107 mmol/L",
        decimalPlaces: 0
      },
      {
        name: "bicarbonate",
        label: "Bicarbonate",
        unit: "mmol/L",
        inputType: "numeric",
        referenceRangeText: "22-29 mmol/L",
        decimalPlaces: 0
      }
    ],
    method: "Ion Selective Electrode",
    price: 500,
    status: "active"
  },

  {
    test_name: "Cardiac Risk Panel",
    shortName: "Cardiac Risk",
    lonicCode: "LP15415-3",
    code: "CARDIACPANEL",
    category: "68e355cca895ac1e1d02e750",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    sampleType: "blood",
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "total_chol",
        label: "Total Cholesterol",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "<200 mg/dL",
        decimalPlaces: 0,
        groupBy: "Lipid Profile"
      },
      {
        name: "hdl",
        label: "HDL Cholesterol",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: ">40 mg/dL",
        decimalPlaces: 0,
        groupBy: "Lipid Profile"
      },
      {
        name: "ldl",
        label: "LDL Cholesterol",
        unit: "mg/dL",
        inputType: "calculated",
        formula: "total_chol - hdl - (triglycerides / 5)",
        isCalculated: true,
        dependsOn: ["total_chol", "hdl", "triglycerides"],
        referenceRangeText: "<100 mg/dL",
        decimalPlaces: 0,
        groupBy: "Lipid Profile"
      },
      {
        name: "triglycerides",
        label: "Triglycerides",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "<150 mg/dL",
        decimalPlaces: 0,
        groupBy: "Lipid Profile"
      },
      {
        name: "hscrp",
        label: "Hs-CRP",
        unit: "mg/L",
        inputType: "numeric",
        referenceRangeText: "<3.0 mg/L",
        decimalPlaces: 2,
        groupBy: "Inflammation Markers"
      },
      {
        name: "homocysteine",
        label: "Homocysteine",
        unit: "μmol/L",
        inputType: "numeric",
        referenceRangeText: "5-15 μmol/L",
        decimalPlaces: 1,
        groupBy: "Additional Risk Factors"
      }
    ],
    method: "Enzymatic + Immunoassay",
    interpretation: "Comprehensive assessment of cardiovascular risk including lipids and inflammation markers",
    price: 1500,
    status: "active"
  },

  // ========== THYROID PANELS ==========
  {
    test_name: "Thyroid Function Test (TFT)",
    shortName: "TFT",
    lonicCode: "LP15416-1",
    code: "TFTPANEL",
    category: "68e35611a895ac1e1d02e75a",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    sampleType: "blood",
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "tsh",
        label: "TSH",
        unit: "μIU/mL",
        inputType: "numeric",
        referenceRangeText: "0.4-4.0 μIU/mL",
        decimalPlaces: 2,
        groupBy: "Thyroid Function"
      },
      {
        name: "t3",
        label: "Total T3",
        unit: "ng/dL",
        inputType: "numeric",
        referenceRangeText: "80-200 ng/dL",
        decimalPlaces: 0,
        groupBy: "Thyroid Hormones"
      },
      {
        name: "t4",
        label: "Total T4",
        unit: "μg/dL",
        inputType: "numeric",
        referenceRangeText: "4.5-12.0 μg/dL",
        decimalPlaces: 1,
        groupBy: "Thyroid Hormones"
      },
      {
        name: "ft3",
        label: "Free T3",
        unit: "pg/mL",
        inputType: "numeric",
        referenceRangeText: "2.3-4.2 pg/mL",
        decimalPlaces: 1,
        groupBy: "Free Hormones"
      },
      {
        name: "ft4",
        label: "Free T4",
        unit: "ng/dL",
        inputType: "numeric",
        referenceRangeText: "0.8-1.8 ng/dL",
        decimalPlaces: 1,
        groupBy: "Free Hormones"
      }
    ],
    method: "Chemiluminescence",
    interpretation: "Comprehensive evaluation of thyroid function and hormone status",
    price: 1200,
    status: "active"
  },

  {
    test_name: "Thyroid Profile with Antibodies",
    shortName: "Thyroid Profile",
    lonicCode: "LP15417-9",
    code: "THYROIDPANEL",
    category: "68e35611a895ac1e1d02e75a",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    sampleType: "blood",
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "tsh",
        label: "TSH",
        unit: "μIU/mL",
        inputType: "numeric",
        referenceRangeText: "0.4-4.0 μIU/mL",
        decimalPlaces: 2,
        groupBy: "Thyroid Function"
      },
      {
        name: "ft3",
        label: "Free T3",
        unit: "pg/mL",
        inputType: "numeric",
        referenceRangeText: "2.3-4.2 pg/mL",
        decimalPlaces: 1,
        groupBy: "Thyroid Hormones"
      },
      {
        name: "ft4",
        label: "Free T4",
        unit: "ng/dL",
        inputType: "numeric",
        referenceRangeText: "0.8-1.8 ng/dL",
        decimalPlaces: 1,
        groupBy: "Thyroid Hormones"
      },
      {
        name: "anti_tpo",
        label: "Anti-TPO",
        unit: "IU/mL",
        inputType: "numeric",
        referenceRangeText: "<34 IU/mL",
        decimalPlaces: 0,
        groupBy: "Thyroid Antibodies"
      },
      {
        name: "tg_ab",
        label: "Thyroglobulin Antibody",
        unit: "IU/mL",
        inputType: "numeric",
        referenceRangeText: "<4.0 IU/mL",
        decimalPlaces: 1,
        groupBy: "Thyroid Antibodies"
      }
    ],
    method: "Chemiluminescence",
    interpretation: "Complete thyroid evaluation including autoimmune markers",
    price: 1800,
    status: "active"
  },

  // ========== ARTHRITIS PANELS ==========
  {
    test_name: "Arthritis Profile",
    shortName: "Arthritis Panel",
    lonicCode: "LP15418-7",
    code: "ARTHRITISPANEL",
    category: "68e355d7a895ac1e1d02e752",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    sampleType: "blood",
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "rf_quant",
        label: "Rheumatoid Factor",
        unit: "IU/mL",
        inputType: "numeric",
        referenceRangeText: "<14 IU/mL",
        decimalPlaces: 0,
        groupBy: "Autoimmune Markers"
      },
      {
        name: "ccp",
        label: "Anti-CCP",
        unit: "U/mL",
        inputType: "numeric",
        referenceRangeText: "<20 U/mL",
        decimalPlaces: 0,
        groupBy: "Autoimmune Markers"
      },
      {
        name: "ana",
        label: "ANA",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Autoimmune Markers"
      },
      {
        name: "crp_quant",
        label: "C-Reactive Protein",
        unit: "mg/L",
        inputType: "numeric",
        referenceRangeText: "<5.0 mg/L",
        decimalPlaces: 1,
        groupBy: "Inflammation Markers"
      },
      {
        name: "esr",
        label: "ESR",
        unit: "mm/hr",
        inputType: "numeric",
        referenceRangeText: "M: 0-15, F: 0-20 mm/hr",
        decimalPlaces: 0,
        groupBy: "Inflammation Markers"
      },
      {
        name: "uric_acid",
        label: "Uric Acid",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "M: 3.4-7.0, F: 2.4-6.0 mg/dL",
        decimalPlaces: 1,
        groupBy: "Gout Marker"
      }
    ],
    method: "Nephelometry + ELISA",
    interpretation: "Comprehensive evaluation for inflammatory arthritis and autoimmune disorders",
    price: 2000,
    status: "active"
  },

  // ========== INFECTIOUS DISEASE PANELS ==========
  {
    test_name: "Fever Panel",
    shortName: "Fever Panel",
    lonicCode: "LP15419-5",
    code: "FEVERPANEL",
    category: "68e35607a895ac1e1d02e758",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    additionalTubes: ["68e3afe7ce34187e352434c7"], // EDTA for MP
    sampleType: "blood",
    sampleVolume: { amount: 6, unit: "ml" },
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "wbc",
        label: "Total WBC Count",
        unit: "×10³/μL",
        inputType: "numeric",
        referenceRangeText: "4.0-11.0 ×10³/μL",
        decimalPlaces: 2,
        groupBy: "Basic Parameters"
      },
      {
        name: "crp_quant",
        label: "C-Reactive Protein",
        unit: "mg/L",
        inputType: "numeric",
        referenceRangeText: "<5.0 mg/L",
        decimalPlaces: 1,
        groupBy: "Inflammation Markers"
      },
      {
        name: "malaria_antigen",
        label: "Malaria Antigen",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Malaria"
      },
      {
        name: "dengue_ns1",
        label: "Dengue NS1 Antigen",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Dengue"
      },
      {
        name: "typhidot_igm",
        label: "Typhidot IgM",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Typhoid"
      },
      {
        name: "widal_test",
        label: "Widal Test",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Typhoid"
      },
      {
        name: "urine_culture",
        label: "Urine Culture",
        inputType: "text",
        defaultResult: "No growth",
        referenceRangeText: "No growth",
        groupBy: "Urine Infection"
      }
    ],
    method: "Multiple methods",
    interpretation: "Comprehensive fever workup for common infectious causes",
    price: 1800,
    status: "active"
  },

  {
    test_name: "Hepatitis Panel",
    shortName: "Hepatitis Panel",
    lonicCode: "LP15420-3",
    code: "HEPPANEL",
    category: "68e355d7a895ac1e1d02e752",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    sampleType: "blood",
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "hbsag",
        label: "HBsAg",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Hepatitis B"
      },
      {
        name: "anti_hbs",
        label: "Anti-HBs",
        unit: "mIU/mL",
        inputType: "numeric",
        referenceRangeText: ">10 mIU/mL (protective)",
        decimalPlaces: 0,
        groupBy: "Hepatitis B"
      },
      {
        name: "anti_hbc",
        label: "Anti-HBc",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Hepatitis B"
      },
      {
        name: "hcv",
        label: "HCV Antibody",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Hepatitis C"
      },
      {
        name: "anti_hav",
        label: "Anti-HAV Total",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Hepatitis A"
      },
      {
        name: "alt",
        label: "SGPT (ALT)",
        unit: "U/L",
        inputType: "numeric",
        referenceRangeText: "7-56 U/L",
        decimalPlaces: 0,
        groupBy: "Liver Function"
      },
      {
        name: "ast",
        label: "SGOT (AST)",
        unit: "U/L",
        inputType: "numeric",
        referenceRangeText: "10-40 U/L",
        decimalPlaces: 0,
        groupBy: "Liver Function"
      }
    ],
    method: "ELISA + Chemiluminescence",
    interpretation: "Comprehensive hepatitis screening including A, B, and C viruses",
    price: 2200,
    status: "active"
  },

  // ========== PREGNANCY PANELS ==========
  {
    test_name: "Pregnancy Panel",
    shortName: "Pregnancy Panel",
    lonicCode: "LP15421-1",
    code: "PREGPANEL",
    category: "68e35611a895ac1e1d02e75a",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    sampleType: "blood",
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "bhcg",
        label: "Beta hCG",
        unit: "mIU/mL",
        inputType: "numeric",
        referenceRangeText: "Non-pregnant: <5 mIU/mL",
        decimalPlaces: 1,
        groupBy: "Pregnancy Confirmation"
      },
      {
        name: "blood_group",
        label: "Blood Group",
        inputType: "text",
        groupBy: "Blood Parameters"
      },
      {
        name: "rh_factor",
        label: "Rh Factor",
        inputType: "text",
        groupBy: "Blood Parameters"
      },
      {
        name: "hemoglobin",
        label: "Hemoglobin",
        unit: "g/dL",
        inputType: "numeric",
        referenceRangeText: ">11.0 g/dL in pregnancy",
        decimalPlaces: 1,
        groupBy: "Anemia Screening"
      },
      {
        name: "tsh",
        label: "TSH",
        unit: "μIU/mL",
        inputType: "numeric",
        referenceRangeText: "1st trimester: 0.1-2.5 μIU/mL",
        decimalPlaces: 2,
        groupBy: "Thyroid Function"
      },
      {
        name: "rbs",
        label: "Random Blood Sugar",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "<140 mg/dL",
        decimalPlaces: 0,
        groupBy: "Diabetes Screening"
      },
      {
        name: "hbsag",
        label: "HBsAg",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Infection Screening"
      },
      {
        name: "hiv",
        label: "HIV",
        inputType: "text",
        defaultResult: "Negative",
        referenceRangeText: "Negative",
        groupBy: "Infection Screening"
      },
      {
        name: "vdrl",
        label: "VDRL",
        inputType: "text",
        defaultResult: "Non-reactive",
        referenceRangeText: "Non-reactive",
        groupBy: "Infection Screening"
      }
    ],
    method: "Multiple methods",
    interpretation: "Comprehensive first trimester pregnancy screening",
    price: 2500,
    status: "active"
  },

  // ========== ANEMIA PANELS ==========
  {
    test_name: "Anemia Profile",
    shortName: "Anemia Profile",
    lonicCode: "LP15422-9",
    code: "ANEMIAPANEL",
    category: "68e355c2a895ac1e1d02e74e",
    tubeid: "68e3afe7ce34187e352434c7", // EDTA
    additionalTubes: ["68e3afe7ce34187e352434c4"], // SST for iron studies
    sampleType: "blood",
    sampleVolume: { amount: 7, unit: "ml" },
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "hemoglobin",
        label: "Hemoglobin",
        unit: "g/dL",
        inputType: "numeric",
        referenceRangeText: "M: 13.0-17.0, F: 12.0-15.0 g/dL",
        decimalPlaces: 1,
        groupBy: "Complete Blood Count"
      },
      {
        name: "rbc",
        label: "RBC Count",
        unit: "×10⁶/μL",
        inputType: "numeric",
        referenceRangeText: "M: 4.5-5.9, F: 4.0-5.2 ×10⁶/μL",
        decimalPlaces: 2,
        groupBy: "Complete Blood Count"
      },
      {
        name: "mcv",
        label: "MCV",
        unit: "fL",
        inputType: "numeric",
        referenceRangeText: "80-100 fL",
        decimalPlaces: 1,
        groupBy: "Complete Blood Count"
      },
      {
        name: "mch",
        label: "MCH",
        unit: "pg",
        inputType: "numeric",
        referenceRangeText: "27-32 pg",
        decimalPlaces: 1,
        groupBy: "Complete Blood Count"
      },
      {
        name: "rdw_cv",
        label: "RDW-CV",
        unit: "%",
        inputType: "numeric",
        referenceRangeText: "11.5-14.5%",
        decimalPlaces: 1,
        groupBy: "Complete Blood Count"
      },
      {
        name: "iron",
        label: "Serum Iron",
        unit: "μg/dL",
        inputType: "numeric",
        referenceRangeText: "M: 65-175, F: 50-170 μg/dL",
        decimalPlaces: 0,
        groupBy: "Iron Studies"
      },
      {
        name: "tibc",
        label: "TIBC",
        unit: "μg/dL",
        inputType: "numeric",
        referenceRangeText: "250-400 μg/dL",
        decimalPlaces: 0,
        groupBy: "Iron Studies"
      },
      {
        name: "transferrin_sat",
        label: "Transferrin Saturation",
        unit: "%",
        inputType: "calculated",
        formula: "(iron / tibc) * 100",
        isCalculated: true,
        dependsOn: ["iron", "tibc"],
        referenceRangeText: "20-50%",
        decimalPlaces: 1,
        groupBy: "Iron Studies"
      },
      {
        name: "ferritin",
        label: "Ferritin",
        unit: "ng/mL",
        inputType: "numeric",
        referenceRangeText: "M: 30-400, F: 15-150 ng/mL",
        decimalPlaces: 0,
        groupBy: "Iron Studies"
      },
      {
        name: "vitamin_b12",
        label: "Vitamin B12",
        unit: "pg/mL",
        inputType: "numeric",
        referenceRangeText: "200-900 pg/mL",
        decimalPlaces: 0,
        groupBy: "Vitamin Levels"
      },
      {
        name: "folic_acid",
        label: "Folic Acid",
        unit: "ng/mL",
        inputType: "numeric",
        referenceRangeText: ">3.0 ng/mL",
        decimalPlaces: 1,
        groupBy: "Vitamin Levels"
      }
    ],
    method: "Automated analyzer + Chemiluminescence",
    interpretation: "Comprehensive anemia evaluation including iron deficiency, B12/folate deficiency, and hemolytic anemia workup",
    price: 2800,
    status: "active"
  },

  // ========== CRITICAL CARE PANELS ==========
  {
    test_name: "Critical Care Panel",
    shortName: "Critical Care",
    lonicCode: "LP15423-7",
    code: "CRITICALPANEL",
    category: "68e355cca895ac1e1d02e750",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    additionalTubes: ["68e3afe7ce34187e352434c6", "68e3afe7ce34187e352434c9"], // Citrate + FL
    sampleType: "blood",
    sampleVolume: { amount: 8, unit: "ml" },
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "sodium",
        label: "Sodium",
        unit: "mmol/L",
        inputType: "numeric",
        referenceRangeText: "136-145 mmol/L",
        decimalPlaces: 0,
        groupBy: "Electrolytes"
      },
      {
        name: "potassium",
        label: "Potassium",
        unit: "mmol/L",
        inputType: "numeric",
        referenceRangeText: "3.5-5.1 mmol/L",
        decimalPlaces: 1,
        groupBy: "Electrolytes"
      },
      {
        name: "chloride",
        label: "Chloride",
        unit: "mmol/L",
        inputType: "numeric",
        referenceRangeText: "98-107 mmol/L",
        decimalPlaces: 0,
        groupBy: "Electrolytes"
      },
      {
        name: "bicarbonate",
        label: "Bicarbonate",
        unit: "mmol/L",
        inputType: "numeric",
        referenceRangeText: "22-29 mmol/L",
        decimalPlaces: 0,
        groupBy: "Electrolytes"
      },
      {
        name: "urea",
        label: "Blood Urea",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "15-45 mg/dL",
        decimalPlaces: 1,
        groupBy: "Renal Function"
      },
      {
        name: "creatinine",
        label: "Creatinine",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "M: 0.7-1.3, F: 0.6-1.1 mg/dL",
        decimalPlaces: 2,
        groupBy: "Renal Function"
      },
      {
        name: "glucose",
        label: "Random Glucose",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "<140 mg/dL",
        decimalPlaces: 0,
        groupBy: "Metabolic"
      },
      {
        name: "calcium",
        label: "Calcium",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "8.6-10.2 mg/dL",
        decimalPlaces: 1,
        groupBy: "Metabolic"
      },
      {
        name: "magnesium",
        label: "Magnesium",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "1.8-2.4 mg/dL",
        decimalPlaces: 1,
        groupBy: "Metabolic"
      },
      {
        name: "crp_quant",
        label: "CRP",
        unit: "mg/L",
        inputType: "numeric",
        referenceRangeText: "<5.0 mg/L",
        decimalPlaces: 1,
        groupBy: "Inflammation"
      },
      {
        name: "pt_inr",
        label: "PT/INR",
        unit: "ratio",
        inputType: "numeric",
        referenceRangeText: "0.8-1.2",
        decimalPlaces: 2,
        groupBy: "Coagulation"
      }
    ],
    method: "Multiple automated methods",
    interpretation: "Comprehensive critical care monitoring including electrolytes, renal function, and coagulation",
    price: 2200,
    status: "active"
  },

  // ========== EXECUTIVE HEALTH CHECKUP ==========
  {
    test_name: "Executive Health Panel",
    shortName: "Executive Panel",
    lonicCode: "LP15424-5",
    code: "EXECPANEL",
    category: "68e355cca895ac1e1d02e750",
    tubeid: "68e3afe7ce34187e352434c4", // SST
    additionalTubes: ["68e3afe7ce34187e352434c7", "68e3afe7ce34187e352434c9"], // EDTA + FL
    sampleType: "blood",
    sampleVolume: { amount: 12, unit: "ml" },
    fastingRequired: true,
    fastingHours: 10,
    testType: "multi_parameter_nested",
    parameters: [
      {
        name: "hemoglobin",
        label: "Hemoglobin",
        unit: "g/dL",
        inputType: "numeric",
        referenceRangeText: "M: 13.0-17.0, F: 12.0-15.0 g/dL",
        decimalPlaces: 1,
        groupBy: "Complete Blood Count"
      },
      {
        name: "wbc",
        label: "Total WBC Count",
        unit: "×10³/μL",
        inputType: "numeric",
        referenceRangeText: "4.0-11.0 ×10³/μL",
        decimalPlaces: 2,
        groupBy: "Complete Blood Count"
      },
      {
        name: "platelet_count",
        label: "Platelet Count",
        unit: "×10³/μL",
        inputType: "numeric",
        referenceRangeText: "150-450 ×10³/μL",
        decimalPlaces: 0,
        groupBy: "Complete Blood Count"
      },
      {
        name: "fbs",
        label: "Fasting Blood Sugar",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "70-100 mg/dL",
        decimalPlaces: 0,
        groupBy: "Diabetes Screening"
      },
      {
        name: "hba1c",
        label: "HbA1c",
        unit: "%",
        inputType: "numeric",
        referenceRangeText: "<5.7%",
        decimalPlaces: 1,
        groupBy: "Diabetes Screening"
      },
      {
        name: "total_chol",
        label: "Total Cholesterol",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "<200 mg/dL",
        decimalPlaces: 0,
        groupBy: "Lipid Profile"
      },
      {
        name: "hdl",
        label: "HDL Cholesterol",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: ">40 mg/dL",
        decimalPlaces: 0,
        groupBy: "Lipid Profile"
      },
      {
        name: "ldl",
        label: "LDL Cholesterol",
        unit: "mg/dL",
        inputType: "calculated",
        formula: "total_chol - hdl - (triglycerides / 5)",
        isCalculated: true,
        dependsOn: ["total_chol", "hdl", "triglycerides"],
        referenceRangeText: "<100 mg/dL",
        decimalPlaces: 0,
        groupBy: "Lipid Profile"
      },
      {
        name: "triglycerides",
        label: "Triglycerides",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "<150 mg/dL",
        decimalPlaces: 0,
        groupBy: "Lipid Profile"
      },
      {
        name: "alt",
        label: "SGPT (ALT)",
        unit: "U/L",
        inputType: "numeric",
        referenceRangeText: "7-56 U/L",
        decimalPlaces: 0,
        groupBy: "Liver Function"
      },
      {
        name: "ast",
        label: "SGOT (AST)",
        unit: "U/L",
        inputType: "numeric",
        referenceRangeText: "10-40 U/L",
        decimalPlaces: 0,
        groupBy: "Liver Function"
      },
      {
        name: "urea",
        label: "Blood Urea",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "15-45 mg/dL",
        decimalPlaces: 1,
        groupBy: "Renal Function"
      },
      {
        name: "creatinine",
        label: "Creatinine",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "M: 0.7-1.3, F: 0.6-1.1 mg/dL",
        decimalPlaces: 2,
        groupBy: "Renal Function"
      },
      {
        name: "tsh",
        label: "TSH",
        unit: "μIU/mL",
        inputType: "numeric",
        referenceRangeText: "0.4-4.0 μIU/mL",
        decimalPlaces: 2,
        groupBy: "Thyroid Function"
      },
      {
        name: "uric_acid",
        label: "Uric Acid",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "M: 3.4-7.0, F: 2.4-6.0 mg/dL",
        decimalPlaces: 1,
        groupBy: "Additional Parameters"
      },
      {
        name: "calcium",
        label: "Calcium",
        unit: "mg/dL",
        inputType: "numeric",
        referenceRangeText: "8.6-10.2 mg/dL",
        decimalPlaces: 1,
        groupBy: "Additional Parameters"
      },
      {
        name: "urine_re",
        label: "Urine Routine",
        inputType: "text",
        groupBy: "Urine Analysis"
      }
    ],
    method: "Multiple automated methods",
    interpretation: "Comprehensive executive health screening covering all major organ systems",
    price: 3500,
    status: "active"
  }

];

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/hms');
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};


const LabTest = require("../models/LisTestItemMasterModel")
const Sponsor = require("../models/SponsorModel")
const LabPriceListMaster = require("../models/LabPriceListMaster")

// Function to get or create default sponsor
const getDefaultSponsor = async () => {
  try {
    let sponsor = await Sponsor.findOne({ status: "default" });
    
    if (!sponsor) {
      console.log('⚠️ No default sponsor found. Creating one...');
      sponsor = new Sponsor({
        name: "Default Hospital Sponsor",
        status: "default",
        createdAt: new Date()
      });
      await sponsor.save();
      console.log('✅ Created default sponsor');
    } else {
      console.log('✅ Found existing default sponsor');
    }
    
    return sponsor;
  } catch (error) {
    console.error('❌ Error handling sponsor:', error);
    throw error;
  }
};

// Batch processing for price lists
const createPriceListEntriesBatch = async (tests, sponsor) => {
  const priceListEntries = [];
  let successCount = 0;
  
  console.log(`💰 Preparing price list entries for ${tests.length} tests...`);
  
  for (const test of tests) {
    priceListEntries.push({
      price_list_name: sponsor._id,
      inputValues: [
        {
          test: test._id,
          "OPD Charge": test.price || 0,
          "Ipd Charge": test.price || 0,
          "Description": test.test_name || test.label || "Lab Test",
          "Def Disc": 0,
          "NABH Ipd Char": test.price || 0,
          "NABH Opd Char": test.price || 0,
          "Dis_App": "Yes",
          "Editable": "Yes",
          "Status": "Active",
        },
      ],
      createdAt: new Date(),
    });
  }
  
  // Insert in batches to avoid timeout
  const batchSize = 50;
  console.log(`📦 Processing ${priceListEntries.length} price list entries in batches of ${batchSize}...`);
  
  for (let i = 0; i < priceListEntries.length; i += batchSize) {
    const batch = priceListEntries.slice(i, i + batchSize);
    try {
      await LabPriceListMaster.insertMany(batch, { ordered: false });
      successCount += batch.length;
      const progress = ((i + batch.length) / priceListEntries.length * 100).toFixed(1);
      console.log(`💰 Price list progress: ${progress}% (${i + batch.length}/${priceListEntries.length})`);
    } catch (batchError) {
      console.error(`❌ Price list batch ${Math.floor(i/batchSize) + 1} failed:`, batchError.message);
      // Continue with next batch
    }
    
    // Small delay to prevent overwhelming the database
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return successCount;
};

// Function to insert tests in batches
const insertTestsInBatches = async (tests, type) => {
  const batchSize = 25;
  let allInsertedTests = [];
  let totalProcessed = 0;
  
  console.log(`\n📥 Inserting ${tests.length} ${type} in batches of ${batchSize}...`);
  
  for (let i = 0; i < tests.length; i += batchSize) {
    const batch = tests.slice(i, i + batchSize);
    try {
      const insertedBatch = await LabTest.insertMany(batch, { ordered: false });
      allInsertedTests = allInsertedTests.concat(insertedBatch);
      totalProcessed += insertedBatch.length;
      
      const progress = (totalProcessed / tests.length * 100).toFixed(1);
      console.log(`📊 ${type} progress: ${progress}% (${totalProcessed}/${tests.length})`);
      
      // Small delay between batches
      await new Promise(resolve => setTimeout(resolve, 50));
      
    } catch (batchError) {
      console.error(`❌ ${type} batch ${Math.floor(i/batchSize) + 1} failed:`, batchError.message);
      // Continue with next batch
    }
  }
  
  console.log(`✅ Successfully inserted ${allInsertedTests.length} ${type}`);
  return allInsertedTests;
};

// Main insertion function
const insertAllDataWithPriceLists = async () => {
  try {
    // Connect to database
    await connectDB();
    
    console.log('🚀 Starting comprehensive lab test database setup...\n');
    
    // Get or create default sponsor
    const sponsor = await getDefaultSponsor();
    console.log(`🏢 Using sponsor: ${sponsor.name} (${sponsor._id})\n`);
    
    // Clear existing data (optional - uncomment if needed)
    /*
    console.log('🧹 Clearing existing data...');
    await LabTest.deleteMany({});
    await LabPriceListMaster.deleteMany({ price_list_name: sponsor._id });
    console.log('✅ Existing data cleared\n');
    */
    
    let results = {
      individualTests: { inserted: 0, priceLists: 0 },
      panels: { inserted: 0, priceLists: 0 }
    };
    
    // Insert individual tests
    const insertedIndividualTests = await insertTestsInBatches(allLabTests, 'individual tests');
    results.individualTests.inserted = insertedIndividualTests.length;
    
    // Create price lists for individual tests
    if (insertedIndividualTests.length > 0) {
      results.individualTests.priceLists = await createPriceListEntriesBatch(insertedIndividualTests, sponsor);
    }
    
    // Calculate totals
    const totalTests = results.individualTests.inserted ;
    const totalPriceLists = results.individualTests.priceLists ;
    
    // Final summary
    console.log('\n🎉 DATABASE SETUP COMPLETED SUCCESSFULLY!');
    console.log('============================================');
    console.log('📊 INDIVIDUAL TESTS:');
    console.log(`   🔬 Tests Inserted: ${results.individualTests.inserted}`);
    console.log(`   💰 Price Lists Created: ${results.individualTests.priceLists}`);
    console.log('📊 TEST PANELS:');
    console.log('--------------------------------------------');
    console.log(`📈 TOTAL TESTS: ${totalTests}`);
    console.log(`💰 TOTAL PRICE LISTS: ${totalPriceLists}`);
    
    if (totalTests === totalPriceLists) {
      console.log('✅ Perfect! Every test has a price list entry.');
    } else {
      console.log('⚠️  Warning: Some price list entries may be missing.');
    }
    
    console.log('============================================\n');
    
    // Close connection
    await mongoose.connection.close();
    console.log('📀 MongoDB connection closed');
    
  } catch (error) {
    console.error('💥 Database setup failed:', error);
    process.exit(1);
  }
};

// Run the script
insertAllDataWithPriceLists();

// Handle process termination
process.on('SIGINT', async () => {
  console.log('\n⚠️ Process interrupted by user');
  await mongoose.connection.close();
  process.exit(0);
});