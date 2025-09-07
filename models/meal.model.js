const mongoose = require("mongoose");

const MealSchema = new mongoose.Schema({
    idMeal: { type: String, required: true, unique: true },
    strMeal: { type: String, required: true },
    strMealAlternate: { type: String, default: null },
    strCategory: { type: String },
    strArea: { type: String },
    strInstructions: { type: String },
    strMealThumb: { type: String },
    strTags: { type: String }, // contiene tag separati da virgola
    strYoutube: { type: String },
    strSource: { type: String, default: null },
    strImageSource: { type: String, default: null },
    strCreativeCommonsConfirmed: { type: String, default: null },
    dateModified: { type: Date, default: null },

  ingredients: [{ type: String }], // lista di ingredienti
  measures: [{ type: String }]     // lista di quantità
});

const Meal = mongoose.model("Meal", MealSchema);

module.exports = Meal;