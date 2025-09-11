const express = require('express');
const router = express.Router();
const Client = require('../models/client.model.js');
const User = require('../models/user.model.js');
const Order = require('../models/order.model.js');

/**
 * @swagger
 * tags:
 *   name: Clients
 *   description: Gestione dei clienti
 */

//Api to show the clients

/**
 * @swagger
 * /api/clients:
 *   get:
 *     summary: Restituisce la lista di tutti i clienti
 *     tags:
 *       - Clients
 *     responses:
 *       200:
 *         description: Lista clienti restituita correttamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   userId:
 *                     type: string
 *                   name:
 *                     type: string
 *                   email:
 *                     type: string
 *       500:
 *         description: Errore interno del server
 */
router.get('/', async (req, res) => {
    try {
    const clients = await Client.find({});
    res.status(200).json(clients);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

//Api to insert clients in the collection
/**
 * @swagger
 * /api/clients:
 *   post:
 *     summary: Crea un nuovo cliente
 *     tags:
 *       - Clients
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
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Cliente creato correttamente
 *       400:
 *         description: User type must be client
 *       500:
 *         description: Errore interno del server
 */
router.post('/', async (req, res) => {
    try {
        const tempUser = await User.findById(req.body.userId);
        if (!tempUser || tempUser.type !== 'client') {
            return res.status(400).json({ message: 'User type must be client'});
        }
        const client = await Client.create(req.body);
        res.status(200).json(client);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

//Api to show a client by id
/**
 * @swagger
 * /api/clients/{id}:
 *   get:
 *     summary: Mostra un cliente specifico per ID
 *     tags:
 *       - Clients
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del cliente
 *     responses:
 *       200:
 *         description: Cliente trovato
 *       404:
 *         description: Cliente non trovato
 *       500:
 *         description: Errore interno del server
 */
router.get('/:id', async (req, res) => { 
    try {
    const {id} = req.params;
    const client = await Client.findById(id);
    if (!client) {  
        return res.status(404).json({ message: 'Client not found' });
    }   
    res.status(200).json(client);
    } catch (error) {   
        res.status(500).json({ message: error.message });
    }  
});

//Api to update a client
/**
 * @swagger
 * /api/clients/{id}:
 *   put:
 *     summary: Modifica un cliente specifico
 *     tags:
 *       - Clients
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del cliente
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
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Cliente aggiornato correttamente
 *       400:
 *         description: User type must be client
 *       404:
 *         description: Cliente non trovato
 *       500:
 *         description: Errore interno del server
 */
router.put('/:id', async (req, res) => {
    try{
    const {id} = req.params;
    const tempUser = await User.findById(req.body.userId);
    if(tempUser.type != 'client'){
        return res.status(400).json({ message: 'User type must be client'});
    }
    const client = await Client.findByIdAndUpdate(id, req.body);
    if(!client){
        return res.status(404).json({message: 'Client not found'});
    }
    const updatedClient = await Client.findById(id);
    res.status(200).json(updatedClient);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

//Api to delete a single client
/**
 * @swagger
 * /api/clients/{id}:
 *   delete:
 *     summary: Elimina un cliente specifico
 *     tags:
 *       - Clients
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del cliente
 *     responses:
 *       200:
 *         description: Cliente eliminato correttamente
 *       404:
 *         description: Cliente non trovato
 *       500:
 *         description: Errore interno del server
 */
router.delete('/:id', async (req, res) => { 
    try {
    const {id} = req.params;

    //Logic to delete orders associated with the client 
    const deletedOrders = await Order.deleteMany({customerId: id});
    console.log(`Deleted ${deletedOrders.deletedCount} orders associated with the client.`);

    const client = await Client.findByIdAndDelete(id);
    if(!client){
        return res.status(404).json({message: 'Client not found'});
    }
    res.status(200).json(client);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

module.exports = router;