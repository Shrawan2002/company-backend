const express = require('express');
const router = express.Router();
const ResultEntryController = require('../controllers/LisResultEntryController');

router.get('/results/bystatus', ResultEntryController.getTestsByStatus);
router.get('/results/initialize/:bookingId', ResultEntryController.initializeResultEntry);
router.get('/results/:id', ResultEntryController.getResultById);
router.put('/results/update/:resultId/service/:serviceId', ResultEntryController.updateTestResult);
router.post('/results/verify/:resultId/service/:serviceId', ResultEntryController.verifyResults);
router.post('/results/release/:resultId', ResultEntryController.releaseResults);
router.get('/results/barcode/:barcode', ResultEntryController.getResultByBarcode);
router.post('/results/calculate/:resultId/service/:serviceId', ResultEntryController.calculateDerivedResults);
router.post('/result-entry/calculate-frontend', ResultEntryController.calculateOnFrontend);

module.exports = router;