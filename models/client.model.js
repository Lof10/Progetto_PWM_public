const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema({
    name : {type: String, required: true },
    surname : {type: String, required: true },
    paymentMethod : {type: String, required: true, enum: ['credit_card', 'cash', 'paypal'] },
    userId : {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true}
});

const Client = mongoose.model('Client', ClientSchema);

module.exports = Client;