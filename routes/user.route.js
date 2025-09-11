const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const User = require('../models/user.model.js');
const Restaurant = require('../models/restaurant.model.js');
const Client = require('../models/client.model.js');
const Order = require('../models/order.model.js');

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Gestione utenti
 */

//Api to show the users
/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Lista utenti
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Lista utenti
 */
router.get('/', async (req, res) => {
    try {
    const users = await User.find({});
    res.status(200).json(users);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

//Api to insert users in the collection
/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Crea un nuovo utente
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [client, restaurant]
 *     responses:
 *       200:
 *         description: Utente creato correttamente
 *       500:
 *         description: Errore interno del server
 */
router.post('/', async (req, res) => {
    try {
    req.body.password = crypto.createHash('sha256').update(req.body.password).digest('hex');
    const user = await User.create(req.body);
    res.status(200).json(user);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

//Api to show a user by id
/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Mostra un utente specifico
 *     tags:
 *       - Users
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID dell'utente
 *     responses:
 *       200:
 *         description: Utente trovato
 *       404:
 *         description: Utente non trovato
 *       500:
 *         description: Messaggio di errore
 */
router.get('/:id', async (req, res) => { 
    try {
    const {id} = req.params;
    const user = await User.findById(id);
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(user);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

//Api to update a user
/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Modifica un utente specifico
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID dell'utente
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [client, restaurant]
 *     responses:
 *       200:
 *         description: Utente aggiornato correttamente
 *       404:
 *         description: Utente non trovato
 *       500:
 *         description: Errore interno del server
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Hash della password se presente
        if (req.body.password) {
            req.body.password = crypto.createHash('sha256').update(req.body.password).digest('hex');
        }

        // Trovo l'utente attuale
        const tempUser = await User.findById(id);
        if (!tempUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Se il tipo dell'utente cambia, elimino il record associato
        if (tempUser.type !== req.body.type) {
            if (req.body.type === 'restaurant') {
                // Utente diventa ristorante → elimino il client associato
                const tempClient = await Client.findOne({ userId: id });
                if (tempClient) {
                    await Client.findByIdAndDelete(tempClient._id);
                    console.log("Associated client deleted");
                }
            } else {
                // Utente diventa client → elimino il ristorante associato
                const tempRestaurant = await Restaurant.findOne({ userId: id });
                if (tempRestaurant) {
                    await Restaurant.findByIdAndDelete(tempRestaurant._id);
                    console.log("Associated restaurant deleted");
                }
            }
        }

        // Aggiorno l'utente
        const updatedUser = await User.findByIdAndUpdate(id, req.body, { new: true });
        res.status(200).json(updatedUser);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

//Api to delete a single user
/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Elimina un utente specifico
 *     tags:
 *       - Users
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID dell'utente
 *     responses:
 *       200:
 *         description: Utente eliminato correttamente
 *       404:
 *         description: Utente non trovato
 *       500:
 *         description: Messaggio di errore
 */
router.delete('/:id', async (req, res) => {
    try {
    const {id} = req.params;

    //Logic to delete associated client/restaurant and orders
    const tempuser = await User.findById(id);
    if (!tempuser) {
      return res.status(404).json({ message: 'User not found' });
    }
    if(tempuser.type == 'restaurant'){
        const tempRestaurant = await Restaurant.findOne({userId: tempuser._id});
        if(tempRestaurant){
            const deleteOrders = await Order.deleteMany({restaurantId: tempRestaurant._id});
            console.log("Associated orders deleted");
            const deleteRestaurant = await Restaurant.findByIdAndDelete(tempRestaurant._id);
            console.log("Associated restaurant deleted");
        }
    }else{
        const tempClient = await Client.findOne({userId: tempuser._id});
        if(tempClient){
            const deleteOrders = await Order.deleteMany({customerId: tempClient._id});
            console.log("Associated orders deleted");
            const deleteClient = await Client.findByIdAndDelete(tempClient._id);
            console.log("Associated client deleted");
        }
    }

    const user = await User.findByIdAndDelete(id);
    if(!user){
        return res.status(404).json({message: 'User not found'});
    }
    res.status(200).json(user);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});


module.exports = router;