// controllers/PrintOptionsController.js
const PrintOptions = require('../models/PrintOptionModal');

// Create or Update: Only one document will exist. If it exists, update; if not, create it.
exports.createOrUpdatePrintOption = async (req, res) => {
  try {
    // Check if the document exists
    const existingOption = await PrintOptions.findOne();
    if (existingOption) {
      // If document exists, update it
      existingOption.printOption = req.body.printOption || existingOption.printOption;
      await existingOption.save();
      return res.status(200).json({ success: true ,message: 'Updated PrintOptions', data: existingOption });
    } else {
      // If no document exists, create it
      const newPrintOption = new PrintOptions({
        printOption: req.body.printOption || 0,
      });
      await newPrintOption.save();
      return res.status(201).json({  success: true, message: 'Created default PrintOptions', data: newPrintOption });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server error', error });
  }
};

// Get the document by ID (since there will only be one, it's safe to get the first one)
exports.getPrintOptionById = async (req, res) => {
  try {
    const printOption = await PrintOptions.findOne(); // There's only one document
    if (!printOption) {
      return res.status(404).json({ message: 'PrintOptions not found' });
    }
    return res.status(200).json({  success: true, data: printOption });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error });
  }
};

// Get all PrintOptions (though this might not be necessary since there's only one)
exports.getAllPrintOptions = async (req, res) => {
  try {
    const printOptions = await PrintOptions.find();
    if (!printOptions.length) {
      return res.status(404).json({ message: 'No PrintOptions found' });
    }
    return res.status(200).json(printOptions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error });
  }
};

// Delete: (This is optional, but might be useful)
exports.deletePrintOption = async (req, res) => {
  try {
    const printOption = await PrintOptions.findOne();
    if (!printOption) {
      return res.status(404).json({ message: 'PrintOptions not found' });
    }
    await printOption.deleteOne();
    return res.status(200).json({ message: 'PrintOptions deleted' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error', error });
  }
};
