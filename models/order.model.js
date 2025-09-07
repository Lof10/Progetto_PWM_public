const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    customerId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Client', 
        required: true 
    },
    restaurantId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Restaurant', 
        required: true 
    },
    items: [{
        meal: { type: mongoose.Schema.Types.ObjectId, ref: 'Meal', required: true },
        quantity: { type: Number, required: true, default: 1 },
        price: { type: Number, required: true } // prezzo al momento dell’ordine (quindi è già il prezzo della quantità >=1)
    }],
    totalPrice: { type: Number, required: true },//prezzo totale dell'ordine
    waitTime: { type: Number, required: true }, // minuti stimati totali di attesa (non considerando gli ordini precedenti)
    status: { 
        type: String, 
        enum: ["pending", "preparing", "ready", "delivered", "cancelled"], 
        default: "pending" 
    }
}, {
    timestamps: true  // Aggiunge createdAt e updatedAt automaticamente
});

const Order = mongoose.model('Order', OrderSchema);

module.exports = Order;