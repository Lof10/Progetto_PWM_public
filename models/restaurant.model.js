const mongoose = require('mongoose');

const RestaurantSchema = new mongoose.Schema({
    name : {type: String, required: true },
    address : {type: String, required: true},
    phone : {type: String, required: true},
    p_iva : {type: String, required: true, unique: true},
    //lista di piatti con prezzo e tempo di preparazione
    menu: [{
        meal: { type: mongoose.Schema.Types.ObjectId, ref: 'Meal', required: true },
        price: { type: Number, required: true },
        prepTime: { type: Number, required: true }//tempo di preparazione in minuti 
    }],
    userId : {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true}
});

const Restaurant = mongoose.model('Restaurant', RestaurantSchema);

module.exports = Restaurant;