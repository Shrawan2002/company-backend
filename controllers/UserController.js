const User = require("../models/UserModel");
const Role = require("../models/RoleMasterModel");
const Admin = require("../models/AdminUserModel");
const TokenBlacklist = require("../models/TokenBlackListModel"); // Import the TokenBlacklist model
const PrintOptionModal = require("../models/PrintOptionModal");


const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");




const SALT_KEY = process.env.SALT_KEY;
// Register User
exports.register = async (req, res) => {
  const {
    first_name,
    last_name,
    emp_id,
    username,
    password,
    email,
    designation,
    roleId,
    mobile,
    SuperAdminId,
    // type,
    // status,
  } = req.body;

  try {
    // Check if username or emp_id already exists

    const saltRounds = 10;


    const generateSalt = async () => {
      return await bcrypt.genSalt(saltRounds);
    };


    const hashPassword = async (password) => {
      const salt = await generateSalt();
      return await bcrypt.hash(password + SALT_KEY, salt);
    };
    const hashedPassword = await hashPassword(password);
    const existingUser = await User.findOne({
      $or: [{ username }, { emp_id }],
    });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Username or Employee ID already exists." });
    }

    // Hash the password
    //const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new user
    const newUser = new User({
      first_name,
      last_name,
      emp_id,
      username,
      password: hashedPassword,
      email,
      designation,
      roleId,
      mobile,
      SuperAdminId,
      // type,
      // status,
    });

    // Save the user to the database
    await newUser.save();

    res.status(201).json({ message: "User registered successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Login User
exports.login = async (req, res) => {
  const { email, password } = req.body;
  const loginField = email;
  console.log(SALT_KEY);
  try {
    // Check if the subscription has expired
    const CheckActivation = await Admin.findOne();
    console.log(CheckActivation);
    const PrintOption = await PrintOptionModal.findOne();
    // Check if the user is a SuperAdmin
    const SuperAdmin = await Admin.findOne({
      $or: [
        { emailOfOrg: loginField },
        { phoneOfOrg: loginField },
        { emailOfAdmin: loginField },
        { phoneOfAdmin: loginField },
      ],
    });

    if (SuperAdmin) {
      const isMatch = await bcrypt.compare(password + SALT_KEY, SuperAdmin.password);

      if (!isMatch) {
        return res.status(200).json({ message: "Invalid credentials." });
      }

      const token = jwt.sign(
        { userId: SuperAdmin._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      return res.status(200).json({
        success: true,
        user: {
          nameOfOrg: SuperAdmin.nameOfOrg,
          name: SuperAdmin.nameOfOrg,
          email: SuperAdmin.emailOfOrg,
          superadmin: true,
          SuperAdminId: SuperAdmin._id,
          redirect: CheckActivation.typeOfOrg,
          token,
          printOption: PrintOption?.printOption,
          permissions: ["DatePermission"],
        },
        token: CheckActivation.token,
      });
    }

    // Check if the user is a regular user
    const user = await User.findOne({
      $or: [
        { email: loginField },
        { username: loginField },
        { emp_id: loginField },
      ],
    });

    if (!user) {
      return res.status(200).json({ message: "User Not Find" });
    }

    const isMatch = await bcrypt.compare(password + SALT_KEY, user.password);

    if (!isMatch) {
      return res.status(200).json({ message: "Invalid credentials." });
    }

    // Retrieve the user's role
    const role = await Role.findById(user.roleId);
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    if (!role) {
      return res.status(200).json({ message: "No role assigned." });
    }
    if (role.role === "Admin") {
      res.status(200).json({
        success: true,
        user: {
          nameOfOrg: CheckActivation.nameOfOrg,
          name: user.first_name + " " + user.last_name, // Combine first and last names if needed
          email: user.email,
          username: user.username,
          role: role.role, // Assuming role is the field name in the Role schema
          superadmin: true,
          permissions: role.permissions,
          token,
          printOption: PrintOption?.printOption,
          redirect: CheckActivation.typeOfOrg,
        },
        token: CheckActivation.token,
      });
    } else {
      res.status(200).json({
        success: true,
        user: {
          nameOfOrg: CheckActivation.nameOfOrg,
          name: user.first_name + " " + user.last_name, // Combine first and last names if needed
          email: user.email,
          role: role.role, // Assuming role is the field name in the Role schema
          superadmin: false,
          username: user.username,
          permissions: role.permissions,
          token,
          printOption: PrintOption?.printOption,
          redirect: CheckActivation.typeOfOrg,
        },
        token: CheckActivation.token,
      });
    }
  } catch (error) {
    console.error("Error logging in:", error);
    if (!res.headersSent) {
      // Check if headers are already sent before sending a response
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
};

exports.updateUser = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  try {
    if (updates.password) {
      const saltRounds = 10;


      const generateSalt = async () => {
        return await bcrypt.genSalt(saltRounds);
      };


      const hashPassword = async (password) => {
        const salt = await generateSalt();
        return await bcrypt.hash(password + SALT_KEY, salt);
      };
      const hashedPassword = await hashPassword(updates.password);
      updates.password = hashedPassword;
    }

    const updatedUser = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    res
      .status(200)
      .json({ message: "User updated successfully.", user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Failed to delete user" });
  }
};

// Get user by ID
exports.getUserById = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const roles = await Role.findById(user.roleId);
    const record = {
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      emp_id: user.emp_id,
      username: user.username,
      email: user.email,
      designation: user.designation,
      mobile: user.mobile,
      roleId: roles._id,
    };
    res.status(200).json(record);
  } catch (error) {
    console.error("Error getting user by ID:", error);
    res.status(500).json({ message: "Failed to get user" });
  }
};

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    console.error("Error getting users:", error);
    res.status(500).json({ message: "Failed to get users" });
  }
};
