const express = require('express');
const mongoose = require('mongoose');
const { swaggerUi, specs } = require('./swagger');
const { MONGO_URI, PORT } = require("./config");


const userRoute = require('./routes/user.route.js');
const clientRoute = require('./routes/client.route.js');
const mealRoute = require('./routes/meal.route.js');
const restaurantRoute = require('./routes/restaurant.route.js');
const orderRoute = require('./routes/order.route.js');

const app = express();

//Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true}));

app.use(express.static('public'));

//Routes
//User routes
app.use("/api/users" , userRoute);
//Client routes
app.use("/api/clients" , clientRoute);
//Meal routes
app.use("/api/meals" , mealRoute);
//Restaurant routes
app.use("/api/restaurants" , restaurantRoute);
//Order routes 
app.use("/api/orders" , orderRoute);

//Swagger route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));


app.get('/', (req, res) => {
    res.redirect('/FastFoodAccessPage.html');
});

//Db connection and server start
mongoose.connect(MONGO_URI)
.then(() => {
  console.log("Connected to MongoDB!");
  app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}!`);
  });
})
.catch(() => {
  console.log("Connection to MongoDB failed!");
});