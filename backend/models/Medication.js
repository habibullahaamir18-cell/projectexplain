const mongoose = require('mongoose');

const medicationSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    name: {
        type: String,
        required: true,
    },
    dosage: {
        type: String, // e.g., "500mg"
        required: true,
    },
    frequency: {
        type: String, // e.g., "Twice a day"
        required: true,
    },
    times: [{
        type: String // e.g., ["08:00", "20:00"]
    }],
    active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
});

module.exports = mongoose.model('Medication', medicationSchema);
