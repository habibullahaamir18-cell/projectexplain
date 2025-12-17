const mongoose = require('mongoose');

const healthLogSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        type: {
            type: String,
            enum: ['bp', 'sugar', 'both'],
            required: true,
        },
        bpSystolic: {
            type: Number,
        },
        bpDiastolic: {
            type: Number,
        },
        sugarLevel: {
            type: Number,
        },
        readingTime: {
            type: String, // e.g., "Morning", "Afternoon", "Evening", "Night"
            required: true,
        },
        date: {
            type: Date,
            required: true,
            default: Date.now
        }
    },
    {
        timestamps: true,
    }
);

const HealthLog = mongoose.model('HealthLog', healthLogSchema);

module.exports = HealthLog;
