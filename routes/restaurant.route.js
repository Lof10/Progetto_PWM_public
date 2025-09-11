const express = require('express');
const router = express.Router();
const User = require('../models/user.model.js');
const Meal = require('../models/meal.model.js');
const Restaurant = require('../models/restaurant.model.js');
const Order = require('../models/order.model.js');

/**
 * @swagger
 * tags:
 *   name: Restaurants
 *   description: Gestione dei ristoranti
 */

//Api to show the restaurants
/**
 * @swagger
 * /api/restaurants:
 *   get:
 *     summary: Restituisce tutti i ristoranti
 *     tags: [Restaurants]
 *     responses:
 *       200:
 *         description: Lista ristoranti restituita correttamente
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
    const restaurants = await Restaurant.find({}).populate('menu.meal').populate('userId');
    res.status(200).json(restaurants);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

//Api to insert restaurants in the collection
/**
 * @swagger
 * /api/restaurants:
 *   post:
 *     summary: Crea un nuovo ristorante
 *     tags: [Restaurants]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               name:
 *                 type: string
 *               menu:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     meal:
 *                       type: string
 *                     price:
 *                       type: number
 *     responses:
 *       200:
 *         description: Ristorante creato correttamente
 *       400:
 *         description: Utente non valido o pasto non valido
 *       500:
 *         description: Errore interno del server
 */
router.post('/', async (req, res) => {
    try {
    const tempUser = await User.findById(req.body.userId);
    if (!tempUser) {
    return res.status(400).json({ message: 'User not found' });
    }
    if (tempUser.type !== 'restaurant') {
    return res.status(400).json({ message: 'User type must be restaurant' });
    }
    for(let i=0; i<req.body.menu.length; i++){
        tempMeal = await Meal.findById(req.body.menu[i].meal);
        if(!tempMeal){
            return res.status(400).json({ message: 'Meal with id '+ req.body.menu[i].meal + ' does not exist'});
        }  
    }
    const restaurant = await Restaurant.create(req.body);
    res.status(200).json(restaurant);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

//Api to show a restaurant by id
/**
 * @swagger
 * /api/restaurants/{id}:
 *   get:
 *     summary: Mostra un ristorante specifico per ID
 *     tags: [Restaurants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del ristorante
 *     responses:
 *       200:
 *         description: Ristorante trovato
 *       404:
 *         description: Ristorante non trovato
 *       500:
 *         description: Errore interno del server
 */
router.get('/:id', async (req, res) => { 
    try {
    const {id} = req.params;
    const restaurant = await Restaurant.findById(id).populate('menu.meal').populate('userId');
    if (!restaurant) {  
        return res.status(404).json({ message: 'Restaurant not found' });
    }   
    res.status(200).json(restaurant);
    } catch (error) {   
        res.status(500).json({ message: error.message });
    }  
});

//Api to update a restaurant
/**
 * @swagger
 * /api/restaurants/{id}:
 *   put:
 *     summary: Modifica un ristorante specifico
 *     tags: [Restaurants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del ristorante
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               name:
 *                 type: string
 *               menu:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     meal:
 *                       type: string
 *                     price:
 *                       type: number
 *     responses:
 *       200:
 *         description: Ristorante aggiornato correttamente
 *       400:
 *         description: Utente non valido o pasto non valido
 *       404:
 *         description: Ristorante non trovato
 *       500:
 *         description: Errore interno del server
 */
router.put('/:id', async (req, res) => {
    try{
    const {id} = req.params;
    tempUser = await User.findById(req.body.userId);
    if(tempUser.type != 'restaurant'){
        return res.status(400).json({ message: 'User type must be restaurant'});
    }
    if(req.body.menu.length == 0){
        return res.status(400).json({message:"The menù must contain at least one plate"});
    }
    for(let i=0; i<req.body.menu.length; i++){
        tempMeal = await Meal.findById(req.body.menu[i].meal);
        if(!tempMeal){
            return res.status(400).json({ message: 'Meal with id '+ req.body.menu[i].meal + ' does not exist'});
        }  
    }
    const restaurant = await Restaurant.findByIdAndUpdate(id, req.body, { new: true });
    if(!restaurant){
        return res.status(404).json({message: 'Restaurant not found'});
    }
    const updatedRestaurant = await Restaurant.findById(id);
    res.status(200).json(updatedRestaurant);
    } catch (error) {
    console.error("PUT /api/restaurants/:id error:", error);
    res.status(500).json({ message: error.message });
    }
});

//Api to delete a single restaurant
/**
 * @swagger
 * /api/restaurants/{id}:
 *   delete:
 *     summary: Elimina un ristorante specifico
 *     tags: [Restaurants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del ristorante
 *     responses:
 *       200:
 *         description: Ristorante eliminato correttamente
 *       404:
 *         description: Ristorante non trovato
 *       500:
 *         description: Errore interno del server
 */
router.delete('/:id', async (req, res) => {
    try {
    const {id} = req.params;
        
    const restaurant = await Restaurant.findByIdAndDelete(id);
    if(!restaurant){
        return res.status(404).json({message: 'Restaurant not found'});
    }

    //Logic to delete orders associated with the restaurant 
    const deletedOrders = await Order.deleteMany({restaurantId: restaurant._id});
    console.log(`Deleted ${deletedOrders.deletedCount} orders associated with the restaurant.`);
    
    res.status(200).json(restaurant);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

module.exports = router;