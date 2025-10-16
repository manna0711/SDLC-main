const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require("path"); 
const errorHandler = require('./app/middlewares/errorHandler');
const dbCon = require('./app/config/dbcon');

// Load env vars
dotenv.config();

// DB connection
dbCon();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // ✅ serve static files
app.use(express.static(path.join(__dirname, 'public')));

// EJS setup
app.set('view engine','ejs');
app.set('views','views')

// Root route renders admin login page
app.get('/', (req, res) => {
    res.render('login');
});
//ejs
const adminejsRoutes = require('./app/routes/admin/adminRoutes');
app.use('/admin', adminejsRoutes);


// Routes
const authRoutes = require('./app/routes/api/authRoutes');
app.use('/api/auth', authRoutes);

const adminRoutes = require('./app/routes/admin/adminRoutes');
app.use('/admin', adminRoutes);

const instructorRoutes = require("./app/routes/api/instructorRoutes");
app.use("/api/instructor", instructorRoutes);

const categoryRoutes = require('./app/routes/api/categoryRoutes');
app.use('/api/categories', categoryRoutes);

const courseRoutes = require('./app/routes/api/courseRoutes');
app.use('/api/courses', courseRoutes);

const paymentRoutes = require('./app/routes/api/paymentRoutes');
app.use('/api/payments', paymentRoutes);

const contactRoutes = require('./app/routes/api/contactRoutes');
app.use('/api/contact', contactRoutes);

const enrollmentRoutes = require('./app/routes/api/enrollmentRoutes');
app.use('/api/enrollments', enrollmentRoutes);

//Global Error Handler
app.use(errorHandler);

// Server
const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
});
