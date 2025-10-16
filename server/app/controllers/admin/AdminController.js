const Instructor = require('../../models/Instructor');
const User = require('../../models/User');

class AdminController {

  async login(req, res, next) {
  try {
    const { email, password } = req.body;
    // Validate user/admin credentials, compare password etc.

    // On success, redirect to admin dashboard:
    res.redirect('/admin/dashboard');

    // On failure, re-render login with error message:
    // res.render('login', { error: "Invalid credentials" });
  } catch (err) {
    next(err);
  }
}

 async dashboard(req, res, next) {
    try {
      const totalUsers = await User.countDocuments();
      const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);

      res.render('admin/dashboard', {
        stats: { totalUsers },
        recentUsers,
        user: req.user
      });
    } catch (error) {
      next(error);
    }
  }


  // Get all users
  async getAllUsers(req, res, next) {
    try {
      const users = await User.find().select('-password');
      res.json(users);
    } catch (error) {
      next(error);
    }
  }

  // Block a user
  async blockUser(req, res, next) {
    try {
      const { id } = req.params;
      let user = await User.findById(id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      user.isBlocked = true;
      await user.save();
      res.json({ message: 'User blocked successfully', user });
    } catch (error) {
      next(error);
    }
  }

  // Unblock a user
  async unblockUser(req, res, next) {
    try {
      const { id } = req.params;
      let user = await User.findById(id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      user.isBlocked = false;
      await user.save();
      res.json({ message: 'User unblocked successfully', user });
    } catch (error) {
      next(error);
    }
  }

  // Get all instructors (admin dashboard)
  async getAllInstructors(req, res, next) {
    try {
      const instructors = await Instructor.find().populate("user", "-password");
      res.json(instructors);
    } catch (error) {
      next(error);
    }
  }

  // Approve instructor application
  async approveInstructor(req, res, next) {
    try {
      const { id } = req.params;
      const instructor = await Instructor.findById(id).populate("user");
      if (!instructor) {
        return res.status(404).json({ message: "Instructor not found" });
      }
      instructor.isApproved = true;
      instructor.applicationStatus = 'approved';
      await instructor.save();
      // Update user role to "Instructor"
      const user = await User.findById(instructor.user._id);
      user.role = "Instructor";
      await user.save();
      res.json({ message: "Instructor approved successfully", instructor });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminController();