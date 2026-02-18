// const express = require("express");
// const multer = require('multer');
// const {
//   createtestitem,
//   getlistestitem,
//   updatelistestitem,
//   deletelistestitem,
//   cancellistestitem,
//   getlistestitemdropdown,
//   bulkImportLisTestItemMaster,

// } = require("../controllers/LisTestItemMasterController");
// const router = express.Router();
// const upload = multer();
// router.post("/lis-test/create", createtestitem);
// router.post("/lis-test/addItemBulk", upload.single('file'), bulkImportLisTestItemMaster);
// router.get("/lis-test/list", getlistestitem);
// router.put("/lis-test/update/:id", updatelistestitem);
// router.delete("/lis-test/cancel/:id", cancellistestitem);
// router.delete("/lis-test/delete/:id", deletelistestitem);
// router.get("/lis-test/dropdown/", getlistestitemdropdown);
// module.exports = router;



const express = require('express');
const router = express.Router();
const {
  createLabTest,
  getAllLabTests,
  getLabTest,
  updateLabTest,
  deleteLabTest,
  calculateTestResults,
  calculateParameter,
  getTestsByCategory,
  validateFormula,testFormulas
} = require('../controllers/LisTestItemMasterController');

// Lab Test Routes
router.post('/lis-test/create', createLabTest);
router.get('/lis-test/list', getAllLabTests);
router.get('/lis-test/category/:categoryId', getTestsByCategory);
router.get('/lis-test/list/:id', getLabTest);
router.put('/lis-test/update/:id', updateLabTest);
router.delete('/lis-test/delete/:id', deleteLabTest);
router.get("/lis-test/dropdown/", getAllLabTests);

// Calculation Routes
router.post('/lis-test/:id/calculate', calculateTestResults);
router.post('/lis-test/:id/calculate-parameter', calculateParameter);
router.post('/lis-test/validate-formula', validateFormula);
router.post('/lis-test/test-formulas', testFormulas); // Add this route

module.exports = router;
