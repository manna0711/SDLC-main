const mongoose = require('mongoose');
const slugify = require('slugify');
const Schema = mongoose.Schema;


// Schema for individual lecture
const lectureSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    videoUrl: {
        type: String,
        required: true
    },
    duration: {
        type: String, // e.g., "5:12"
        required: true
    },
    isPreview: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    }
});

// Schema for section containing lectures
const sectionSchema = new Schema({
    sectionTitle: {
        type: String,
        required: true
    },
    lectures: [lectureSchema]
});


// Main course schema
const courseSchema = new Schema({
    title: {
        type: String,
        required: [true, 'Course title is required'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Course description is required']
    },
    price: {
        type: Number,
        required: [true, 'Course price is required']
    },
    thumbnail: {
        type: String,
        required: true
    },
    category: {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },
    instructor: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sections: [sectionSchema], // sections with lectures
    enrolledStudents: [
        {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    ],
    rating: {
        average: { type: Number, default: 0 },
        count: { type: Number, default: 0 }
    },
    ratings: [
        {
            user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
            value: { type: Number, min: 1, max: 5, required: true },
            review: { type: String, trim: true }
        }
    ],

    status: {
        type: String,
        enum: ['draft', 'published'],
        default: 'draft'
    },
}, { timestamps: true });


const CourseModel = mongoose.model('Course', courseSchema);

module.exports = CourseModel;
