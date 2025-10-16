// Middleware to parse 'sections' from string to array if needed
module.exports = (req, res, next) => {
  if (typeof req.body.sections === "string") {
    try {
      req.body.sections = JSON.parse(req.body.sections);
    } catch (e) {
      return res.status(400).json({ message: "Invalid sections format" });
    }
  }
  next();
};
