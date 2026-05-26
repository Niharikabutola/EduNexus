const mongoose = require('mongoose');

const adminPerformanceSchema = new mongoose.Schema(
    {
        generatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        summary: {
            totalUsers: { type: Number, default: 0 },
            studentCount: { type: Number, default: 0 },
            teacherCount: { type: Number, default: 0 },
            adminCount: { type: Number, default: 0 },
            totalCourses: { type: Number, default: 0 },
            avgCompletionRate: { type: Number, default: 0 }
        },
        teacherSnapshot: [
            {
                _id: false,
                id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
                name: { type: String, default: '' },
                email: { type: String, default: '' }
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('AdminPerformance', adminPerformanceSchema);
