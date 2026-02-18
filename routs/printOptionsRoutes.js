// routes/printOptionsRoutes.js
const express = require('express');
const router = express.Router();
const printOptionsController = require('../controllers/PrintOptionsController');

// Route to create or update PrintOptions
router.post('/printOptions/', printOptionsController.createOrUpdatePrintOption);

// Route to get the PrintOption by ID (since there's only one document)
router.get('/printOptions/', printOptionsController.getPrintOptionById);

// Route to get all PrintOptions (not really needed, but for completeness)
router.get('/printOptions/', printOptionsController.getAllPrintOptions);

// Route to delete PrintOptions
router.delete('/printOptions/', printOptionsController.deletePrintOption);

module.exports = router;
