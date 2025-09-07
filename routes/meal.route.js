const express = require('express');
const router = express.Router();
const Meal = require('../models/meal.model.js');

//This model cannot be modified, only read, the meals are given in the assignment
//No POST, PUT, DELETE methods

/**
 * @swagger
 * tags:
 *   name: Meals
 *   description: Gestione dei pasti (solo lettura)
 */

//Api to show the meals
/**
 * @swagger
 * /api/meals:
 *   get:
 *     summary: Restituisce la lista di tutti i pasti
 *     tags:
 *       - Meals
 *     responses:
 *       200:
 *         description: Lista pasti restituita correttamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   description:
 *                     type: string
 *                   price:
 *                     type: number
 *       500:
 *         description: Errore interno del server
 */
router.get('/', async (req, res) => { 
    try {
    const meals = await Meal.find({});
    res.status(200).json(meals);
    } catch (error) {
    res.status(500).json({ message: error.message });
    }
});

//Api to show a meal by id
/**
 * @swagger
 * /api/meals/{id}:
 *   get:
 *     summary: Mostra un pasto specifico per ID
 *     tags:
 *       - Meals
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del pasto
 *     responses:
 *       200:
 *         description: Pasto trovato
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 price:
 *                   type: number
 *       404:
 *         description: Pasto non trovato
 *       500:
 *         description: Errore interno del server
 */
router.get('/:id', async (req, res) => { 
    try {
    const {id} = req.params;
    const meal = await Meal.findById(id);
    if (!meal) {  
        return res.status(404).json({ message: 'Meal not found' });
    }   
    res.status(200).json(meal);
    } catch (error) {   
        res.status(500).json({ message: error.message });
    }  
});

module.exports = router;