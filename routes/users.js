var express = require("express");
var router = express.Router();
let User = require("../schemas/users");

// ============ GET OPERATIONS ============

// GET all users (not deleted)
router.get("/", async function (req, res, next) {
  try {
    const users = await User.find({ isDeleted: false }).populate("role");
    res.json({
      status: 200,
      message: "Get all users successfully",
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error getting users",
      error: error.message,
    });
  }
});

// GET user by ID
router.get("/:id", async function (req, res, next) {
  try {
    const user = await User.findById(req.params.id).populate("role");

    if (!user) {
      return res.status(404).json({
        status: 404,
        message: "User not found",
      });
    }

    if (user.isDeleted) {
      return res.status(404).json({
        status: 404,
        message: "User has been deleted",
      });
    }

    res.json({
      status: 200,
      message: "Get user successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error getting user",
      error: error.message,
    });
  }
});

// ============ CREATE OPERATION ============

// POST create new user
router.post("/", async function (req, res, next) {
  try {
    const { username, password, email, fullName, avatarUrl, role } = req.body;

    // Validate required fields
    if (!username || !password || !email) {
      return res.status(400).json({
        status: 400,
        message: "Username, password, and email are required",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      return res.status(409).json({
        status: 409,
        message: "Username or email already exists",
      });
    }

    const newUser = new User({
      username,
      password,
      email,
      fullName: fullName || "",
      avatarUrl: avatarUrl || "https://i.sstatic.net/l60Hf.png",
      role: role || null,
    });

    const savedUser = await newUser.save();

    res.status(201).json({
      status: 201,
      message: "User created successfully",
      data: savedUser,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error creating user",
      error: error.message,
    });
  }
});

// ============ UPDATE OPERATION ============

// PUT update user
router.put("/:id", async function (req, res, next) {
  try {
    const { username, password, email, fullName, avatarUrl, role } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 404,
        message: "User not found",
      });
    }

    if (user.isDeleted) {
      return res.status(404).json({
        status: 404,
        message: "User has been deleted",
      });
    }

    // Check if email or username is being changed to an existing one
    if (username && username !== user.username) {
      const existingUsername = await User.findOne({ username });
      if (existingUsername) {
        return res.status(409).json({
          status: 409,
          message: "Username already exists",
        });
      }
    }

    if (email && email !== user.email) {
      const existingEmail = await User.findOne({ email });
      if (existingEmail) {
        return res.status(409).json({
          status: 409,
          message: "Email already exists",
        });
      }
    }

    // Update fields
    if (username) user.username = username;
    if (password) user.password = password;
    if (email) user.email = email;
    if (fullName !== undefined) user.fullName = fullName;
    if (avatarUrl) user.avatarUrl = avatarUrl;
    if (role) user.role = role;

    const updatedUser = await user.save();

    res.json({
      status: 200,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error updating user",
      error: error.message,
    });
  }
});

// ============ DELETE OPERATION (Soft Delete) ============

// DELETE user (soft delete)
router.delete("/:id", async function (req, res, next) {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        status: 404,
        message: "User not found",
      });
    }

    if (user.isDeleted) {
      return res.status(404).json({
        status: 404,
        message: "User has already been deleted",
      });
    }

    user.isDeleted = true;
    await user.save();

    res.json({
      status: 200,
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error deleting user",
      error: error.message,
    });
  }
});

// ============ SPECIAL OPERATIONS ============

// POST enable user (activate account)
router.post("/enable", async function (req, res, next) {
  try {
    const { username, email } = req.body;

    if (!username || !email) {
      return res.status(400).json({
        status: 400,
        message: "Username and email are required",
      });
    }

    const user = await User.findOne({
      username,
      email,
    });

    if (!user) {
      return res.status(404).json({
        status: 404,
        message: "User with this username and email not found",
      });
    }

    if (user.isDeleted) {
      return res.status(400).json({
        status: 400,
        message: "This user has been deleted",
      });
    }

    user.status = true;
    await user.save();

    res.json({
      status: 200,
      message: "User enabled successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error enabling user",
      error: error.message,
    });
  }
});

// POST disable user (deactivate account)
router.post("/disable", async function (req, res, next) {
  try {
    const { username, email } = req.body;

    if (!username || !email) {
      return res.status(400).json({
        status: 400,
        message: "Username and email are required",
      });
    }

    const user = await User.findOne({
      username,
      email,
    });

    if (!user) {
      return res.status(404).json({
        status: 404,
        message: "User with this username and email not found",
      });
    }

    if (user.isDeleted) {
      return res.status(400).json({
        status: 400,
        message: "This user has been deleted",
      });
    }

    user.status = false;
    await user.save();

    res.json({
      status: 200,
      message: "User disabled successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error disabling user",
      error: error.message,
    });
  }
});

module.exports = router;
