var express = require("express");
var router = express.Router();
let Role = require("../schemas/roles");

// ============ GET OPERATIONS ============

// GET all roles (not deleted)
router.get("/", async function (req, res, next) {
  try {
    const roles = await Role.find({ isDeleted: false });
    res.json({
      status: 200,
      message: "Get all roles successfully",
      data: roles,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error getting roles",
      error: error.message,
    });
  }
});

// GET role by ID
router.get("/:id", async function (req, res, next) {
  try {
    const role = await Role.findById(req.params.id);

    if (!role) {
      return res.status(404).json({
        status: 404,
        message: "Role not found",
      });
    }

    if (role.isDeleted) {
      return res.status(404).json({
        status: 404,
        message: "Role has been deleted",
      });
    }

    res.json({
      status: 200,
      message: "Get role successfully",
      data: role,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error getting role",
      error: error.message,
    });
  }
});

// ============ CREATE OPERATION ============

// POST create new role
router.post("/", async function (req, res, next) {
  try {
    const { name, description } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({
        status: 400,
        message: "Role name is required",
      });
    }

    // Check if role already exists
    const existingRole = await Role.findOne({ name });

    if (existingRole) {
      return res.status(409).json({
        status: 409,
        message: "Role name already exists",
      });
    }

    const newRole = new Role({
      name,
      description: description || "",
    });

    const savedRole = await newRole.save();

    res.status(201).json({
      status: 201,
      message: "Role created successfully",
      data: savedRole,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error creating role",
      error: error.message,
    });
  }
});

// ============ UPDATE OPERATION ============

// PUT update role
router.put("/:id", async function (req, res, next) {
  try {
    const { name, description } = req.body;

    const role = await Role.findById(req.params.id);

    if (!role) {
      return res.status(404).json({
        status: 404,
        message: "Role not found",
      });
    }

    if (role.isDeleted) {
      return res.status(404).json({
        status: 404,
        message: "Role has been deleted",
      });
    }

    // Check if name is being changed to an existing one
    if (name && name !== role.name) {
      const existingRole = await Role.findOne({ name });
      if (existingRole) {
        return res.status(409).json({
          status: 409,
          message: "Role name already exists",
        });
      }
    }

    // Update fields
    if (name) role.name = name;
    if (description !== undefined) role.description = description;

    const updatedRole = await role.save();

    res.json({
      status: 200,
      message: "Role updated successfully",
      data: updatedRole,
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error updating role",
      error: error.message,
    });
  }
});

// ============ DELETE OPERATION (Soft Delete) ============

// DELETE role (soft delete)
router.delete("/:id", async function (req, res, next) {
  try {
    const role = await Role.findById(req.params.id);

    if (!role) {
      return res.status(404).json({
        status: 404,
        message: "Role not found",
      });
    }

    if (role.isDeleted) {
      return res.status(404).json({
        status: 404,
        message: "Role has already been deleted",
      });
    }

    role.isDeleted = true;
    await role.save();

    res.json({
      status: 200,
      message: "Role deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Error deleting role",
      error: error.message,
    });
  }
});

module.exports = router;
