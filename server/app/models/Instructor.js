const mongoose = require('mongoose');
const Schema = mongoose.Schema;

function arrayLimit(val) {
    return val.length > 0;
}

const instructorSchema = new Schema({
    slug: {
        type: String,
        required: true,
        unique: true
    },

    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    bio: {
        type: String,
        required: true
    },
    expertise: {
        type: [String],
        required: true,
        validate: [arrayLimit, 'At least one expertise is required']
    },
    id: {
        type: String,
        required: true
    },
    socialLinks: {
        type: [
            {
                platform: { type: String },
                url: { type: String }
            }
        ],
        default: []
    },
    applicationStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    isApproved: {
        type: Boolean,
        default: false
    },
}, { timestamps: true });

const InstructorModel = mongoose.model('Instructor', instructorSchema);

module.exports = InstructorModel;