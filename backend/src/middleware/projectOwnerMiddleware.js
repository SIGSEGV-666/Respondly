const isProjectOwner = require("../utils/isProjectOwner");

function projectOwnerMiddleware(req, res, next) {
  if (!isProjectOwner(req.user)) {
    return res.status(403).json({
      success: false,
      message: "Only the configured project owner can manage accounts.",
    });
  }
  next();
}

module.exports = projectOwnerMiddleware;
