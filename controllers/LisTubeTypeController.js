const TubeType = require('../models/LisTubeTypeModal');
const { validationResult } = require('express-validator');

// Create new tube type
exports.createTubeType = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { tube_code, description, color, additive, typical_volume_ml, draw_order, status } = req.body;

    // Check if tube code already exists
    const existingTubeType = await TubeType.findOne({ 
      tube_code: tube_code.toUpperCase().trim() 
    });
    
    if (existingTubeType) {
      return res.status(400).json({
        success: false,
        message: 'Tube code already exists'
      });
    }

    const tubeType = new TubeType({
      tube_code: tube_code.toUpperCase().trim(),
      description,
      color,
      additive,
      typical_volume_ml,
      draw_order,
      status: status || 'active'
    });

    const savedTubeType = await tubeType.save();

    res.status(201).json({
      success: true,
      message: 'Tube type created successfully',
      data: savedTubeType
    });
  } catch (error) {
    console.error('Create tube type error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all tube types
exports.getTubeTypes = async (req, res) => {
  try {
    const { search, page = 1, limit = 10, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { tube_code: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { color: { $regex: search, $options: 'i' } },
        { additive: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Filter by status
    if (status) {
      query.status = status;
    }

    const tubeTypes = await TubeType.find(query)
      .sort({ draw_order: 1, tube_code: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const totalCount = await TubeType.countDocuments(query);

    res.json({
      success: true,
      message: 'Tube types fetched successfully',
      data: tubeTypes,
      total: totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / limit)
    });
  } catch (error) {
    console.error('Get tube types error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get tube type by ID
exports.getTubeTypeById = async (req, res) => {
  try { 
    const { id } = req.params;

    const tubeType = await TubeType.findById(id);
    
    if (!tubeType) {
      return res.status(404).json({
        success: false,
        message: 'Tube type not found'
      });
    }

    res.json({
      success: true,
      message: 'Tube type fetched successfully',
      data: tubeType
    });
  } catch (error) {
    console.error('Get tube type by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update tube type
exports.updateTubeType = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { tube_code, description, color, additive, typical_volume_ml, draw_order, status } = req.body;

    // Check if tube type exists
    const existingTubeType = await TubeType.findById(id);
    if (!existingTubeType) {
      return res.status(404).json({
        success: false,
        message: 'Tube type not found'
      });
    }

    // Check if tube code already exists (excluding current record)
    if (tube_code && tube_code !== existingTubeType.tube_code) {
      const duplicateTubeType = await TubeType.findOne({ 
        tube_code: tube_code.toUpperCase().trim(),
        _id: { $ne: id }
      });
      
      if (duplicateTubeType) {
        return res.status(400).json({
          success: false,
          message: 'Tube code already exists'
        });
      }
    }

    const updateData = {
      ...(tube_code && { tube_code: tube_code.toUpperCase().trim() }),
      ...(description && { description }),
      ...(color && { color }),
      ...(additive && { additive }),
      ...(typical_volume_ml && { typical_volume_ml }),
      ...(draw_order && { draw_order }),
      ...(status && { status })
    };

    const updatedTubeType = await TubeType.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Tube type updated successfully',
      data: updatedTubeType
    });
  } catch (error) {
    console.error('Update tube type error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete tube type
exports.deleteTubeType = async (req, res) => {
  try {
    const { id } = req.params;

    const tubeType = await TubeType.findById(id);
    if (!tubeType) {
      return res.status(404).json({
        success: false,
        message: 'Tube type not found'
      });
    }

    // Check if tube type is set as default (prevent deletion of default types)
    if (tubeType.status === 'default') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete default tube type'
      });
    }

    await TubeType.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Tube type deleted successfully'
    });
  } catch (error) {
    console.error('Delete tube type error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Cancel/Deactivate tube type
exports.cancelTubeType = async (req, res) => {
  try {
    const { id } = req.params;

    const tubeType = await TubeType.findById(id);
    if (!tubeType) {
      return res.status(404).json({
        success: false,
        message: 'Tube type not found'
      });
    }

    // Set status to inactive instead of deleting
    const updatedTubeType = await TubeType.findByIdAndUpdate(
      id,
      { status: 'inactive' },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Tube type cancelled successfully',
      data: updatedTubeType
    });
  } catch (error) {
    console.error('Cancel tube type error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get tube types for dropdown
exports.getTubeTypesDropdown = async (req, res) => {
  try {
    const tubeTypes = await TubeType.find({ status: { $in: ['active', 'default'] } })
      .select('tube_code description color additive typical_volume_ml draw_order status')
      .sort({ draw_order: 1, tube_code: 1 });

    res.json({
      success: true,
      message: 'Tube types dropdown fetched successfully',
      data: tubeTypes
    });
  } catch (error) {
    console.error('Get tube types dropdown error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};