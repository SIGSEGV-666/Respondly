const ResidentTask = require("../../models/ResidentTask");
const { sendControllerError } = require("../utils/http");

const STATUSES = ["Pending", "In Progress", "Resolved"];

async function createResidentTask(req, res) {
  try {
    const residentTask = await ResidentTask.create({
      title: req.body.title,
      description: req.body.description,
      location: req.body.location,
      createdBy: req.user._id,
    });

    return res.status(201).json({ success: true, residentTask });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

async function getResidentTasks(req, res) {
  try {
    const filters = req.user.role === "Manager"
      ? {}
      : { createdBy: req.user._id };
    const residentTasks = await ResidentTask.find(filters)
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: residentTasks.length,
      residentTasks,
    });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

async function updateResidentTask(req, res) {
  if (!STATUSES.includes(req.body.status)) {
    return res.status(400).json({
      success: false,
      message: "Choose a valid request status.",
    });
  }

  try {
    const residentTask = await ResidentTask.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true },
    ).populate("createdBy", "name");

    if (!residentTask) {
      return res.status(404).json({
        success: false,
        message: "Resident help request not found.",
      });
    }

    return res.json({ success: true, residentTask });
  } catch (error) {
    return sendControllerError(res, error);
  }
}

module.exports = {
  createResidentTask,
  getResidentTasks,
  updateResidentTask,
};
