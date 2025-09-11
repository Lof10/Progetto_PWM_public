const express = require('express');
const router = express.Router();
const Client = require('../models/client.model.js');
const Restaurant = require('../models/restaurant.model.js');
const Meal = require('../models/meal.model.js');
const Order = require('../models/order.model.js');

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Gestione degli ordini
 */

//Api to show all orders
/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Restituisce tutti gli ordini
 *     tags:
 *       - Orders
 *     responses:
 *       200:
 *         description: Lista ordini restituita correttamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *       500:
 *         description: Errore interno del server
 */
router.get('/', async (req, res) => {
    try {
    const orders = await Order.find({}).populate('customerId').populate('restaurantId').populate('items.meal');
    res.status(200).json(orders);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

//Api to insert an order in the collection
/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Crea un nuovo ordine
 *     tags:
 *       - Orders
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               customerId:
 *                 type: string
 *               restaurantId:
 *                 type: string
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     meal:
 *                       type: string
 *                     quantity:
 *                       type: number
 *     responses:
 *       200:
 *         description: Ordine creato correttamente
 *       400:
 *         description: Cliente, ristorante o pasto non valido
 *       500:
 *         description: Errore interno del server
 */
router.post('/', async (req, res) => {
    try {
    tempClient = await Client.findById(req.body.customerId);
    if(!tempClient){
        return res.status(400).json({ message: 'Client with id '+ req.body.customerId + ' does not exist'});
    }
    tempRestaurant = await Restaurant.findById(req.body.restaurantId);
    if(!tempRestaurant){
        return res.status(400).json({ message: 'Restaurant with id '+ req.body.restaurantId + ' does not exist'});
    }
    for(let i=0; i<req.body.items.length; i++){
        tempMeal = await Meal.findById(req.body.items[i].meal);
        if(!tempMeal){
            return res.status(400).json({ message: 'Meal with id '+ req.body.items[i].meal + ' does not exist'});
        } 
    
        //check if the meal is in the restaurant menu
        let mealFound = false;
        for(let j=0; j<tempRestaurant.menu.length; j++){
            if(tempRestaurant.menu[j].meal.toString() === req.body.items[i].meal){
                mealFound = true;
                break;
            }
        }
        if(!mealFound){
            return res.status(400).json({ message: 'Meal with id '+ req.body.items[i].meal + ' is not in the restaurant menu'});
        }
    }
    const order = await Order.create(req.body);
    res.status(200).json(order);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

//Api to show an order by id
/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Mostra un ordine specifico per ID
 *     tags:
 *       - Orders
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID dell'ordine
 *     responses:
 *       200:
 *         description: Ordine trovato
 *       404:
 *         description: Ordine non trovato
 *       500:
 *         description: Errore interno del server
 */
router.get('/:id', async (req, res) => {
    try {
    const {id} = req.params;
    const order = await Order.findById(id).populate('customerId').populate('restaurantId').populate('items.meal');
    if (!order) {  
        return res.status(404).json({ message: 'Order not found' });
    }   
    res.status(200).json(order);
    } catch (error) {   
        res.status(500).json({ message: error.message });
    }
});

//Api to update an order
/**
 * @swagger
 * /api/orders/{id}:
 *   put:
 *     summary: Modifica un ordine specifico
 *     tags:
 *       - Orders
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID dell'ordine
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               customerId:
 *                 type: string
 *               restaurantId:
 *                 type: string
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     meal:
 *                       type: string
 *                     quantity:
 *                       type: number
 *     responses:
 *       200:
 *         description: Ordine aggiornato correttamente
 *       400:
 *         description: Cliente, ristorante o pasto non valido
 *       404:
 *         description: Ordine non trovato
 *       500:
 *         description: Errore interno del server
 */
router.put('/:id', async (req, res) => {
    try{
    const {id} = req.params;
    tempClient = await Client.findById(req.body.customerId);
    if(!tempClient){
        return res.status(400).json({ message: 'Client with id '+ req.body.customerId + ' does not exist'});
    }
    tempRestaurant = await Restaurant.findById(req.body.restaurantId);
    if(!tempRestaurant){
        return res.status(400).json({ message: 'Restaurant with id '+ req.body.restaurantId + ' does not exist'});
    }
    for(let i=0; i<req.body.items.length; i++){
        tempMeal = await Meal.findById(req.body.items[i].meal);
        if(!tempMeal){
            return res.status(400).json({ message: 'Meal with id '+ req.body.items[i].meal + ' does not exist'});
        } 
    
        //check if the meal is in the restaurant menu
        let mealFound = false;
        for(let j=0; j<tempRestaurant.menu.length; j++){
            if(tempRestaurant.menu[j].meal.toString() === req.body.items[i].meal){
                mealFound = true;
                break;
            }
        }
        if(!mealFound){
            return res.status(400).json({ message: 'Meal with id '+ req.body.items[i].meal + ' is not in the restaurant menu'});
        }
    }
    const order = await Order.findByIdAndUpdate(id, req.body, { new: true });
    if (!order) {  
        return res.status(404).json({ message: 'Order not found' });
    }   
    res.status(200).json(order);
    } catch (error) {   
        res.status(500).json({ message: error.message });
    }
});

//Api to delete a single order
/**
 * @swagger
 * /api/orders/{id}:
 *   delete:
 *     summary: Elimina un ordine specifico
 *     tags:
 *       - Orders
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID dell'ordine
 *     responses:
 *       200:
 *         description: Ordine eliminato correttamente
 *       404:
 *         description: Ordine non trovato
 *       500:
 *         description: Errore interno del server
 */
router.delete('/:id', async (req, res) => {
    try {
    const {id} = req.params;
    const order = await Order.findByIdAndDelete(id);
    if (!order) {  
        return res.status(404).json({ message: 'Order not found' });
    }   
    res.status(200).json({ message: 'Order deleted successfully' });
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

module.exports = router;

/**
 * @swagger
 * /api/orders/{id}/status:
 *   patch:
 *     summary: Aggiorna solo lo stato di un ordine
 *     tags:
 *       - Orders
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID dell'ordine
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, preparing, ready, delivered, cancelled]
 *     responses:
 *       200:
 *         description: Stato ordine aggiornato correttamente
 *       400:
 *         description: Stato non valido
 *       404:
 *         description: Ordine non trovato
 *       500:
 *         description: Errore interno del server
 */
router.patch('/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const validStatuses = ["pending", "preparing", "ready", "delivered", "cancelled"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status value' });
        }
        const order = await Order.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        )
        .populate('customerId')
        .populate('items.meal');
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        res.status(200).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});