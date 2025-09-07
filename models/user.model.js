const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name : {type: String, required: true },
    email : {type: String, required: true},
    password : {type: String, required: true},
    type : {type: String, required: true, enum: ['client', 'restaurant'] }
});

const User = mongoose.model('User', UserSchema);

module.exports = User;