//Funzione per estrarre i valori dei cookies
function getCookie(name) {
  const cookies = document.cookie.split(';');
  for (let cookie of cookies) {
      const index = cookie.indexOf('=');
      if (index === -1) continue; // cookie senza valore

      const cookieName = cookie.substring(0, index).trim();
      const cookieValue = cookie.substring(index + 1).trim();

      if (cookieName === name) {
          return cookieValue;
      }
  }
  return null; // non trovato
}

//Funzione booleana per verificare se l'utente ha un profilo
function isUserLoggedIn() {
  return getCookie('userId') !== null;
}

//Funzione per ottenere l'Id dell'utente
function getUserId() {
  if (!isUserLoggedIn()) {
    return null; // Non loggato
  }
  return getCookie('userId');
} 

//Funzione per ottenere il tipo dell'utente
async function getUserType() {
  const userId = getUserId();
  if (!userId) {
    return null; // Non loggato
  }
  try{
    const res = await fetch(`/api/users/${userId}`);
    const user = await res.json();
    if(!user){
      return null;
    } else{
      return user.type;
    }
  }catch(e){
    console.error(e);
    return null;
  }
}

//Funzione per sapere se l'utente deve terminare il profilo
async function mustCompleteProfile() {
  tempUserId = getUserId();
  if(!tempUserId){
    return false; //Non loggato
  }
  userType = await getUserType();
  if (userType === 'client') {
    const res = await fetch('api/clients/');
    const clients = await res.json();
    const clientProfile = clients.find(client => client.userId === tempUserId);
    return clientProfile === undefined; // Deve completare il profilo cliente se non esiste
  } else if (userType === 'restaurant') {
    const res = await fetch('api/clients/');
    const restaurants = await res.json();
      const restaurantProfile = restaurants.find(restaurant => restaurant.userId === tempuUser.id);
      return restaurantProfile === undefined; // Deve completare il profilo del ristorante se non esiste
  }

  return false;
}

//Funzione per reindirizzare l'utente alla pagina di completamento del profilo
async function redirectToCompleteProfile() {
    if (await mustCompleteProfile()) {
        userType = await getUserType();
        if (userType === 'client') {
            window.location.href = '/FastFoodCompleteClientProfile.html';
        } else if (userType === 'restaurant') {
            window.location.href = '/FastFoodCompleteRestaurantProfile.html';
        }
    }
}

//Funzione per il redirect se l'utente è già loggato ed ha già completato il profilo
async function redirectIfLogged(){
  if(isUserLoggedIn() && !(await mustCompleteProfile())){
    tType = await getUserType();
    if(tType === 'client'){
      window.location.href = '/FastFoodClientHomePage.html';
    } else if(tType === 'restaurant'){
      window.location.href = '/FastFoodRestaurantHomePage.html';
    }
  }
}

//Funzione per il redirect se non l'utente non è loggato
function redirectIfNotLogged(){
  if(!isUserLoggedIn()){
    window.location.href = '/';
  }
}

//Funzione per il redirect generale al caricamento delle pagine prima della homepage,
// quindi se ho il ho il cookie utente non mi serve accedere/creare account utente,
// se ho il profilo cliente/ristorante vado già all'homepage, lo creo altrimenti
async function mainRedirectPreHome(){
  redirectIfNotLogged();
  await redirectToCompleteProfile();
  await redirectIfLogged();
}

//Funzione per il redirect generale al caricamento delle pagine post homepage,
//ha effetti solo se non abbiamo cookie utente o profili non finiti, altrimenti
//l'utente può viaggare liberamente nelle altre pagine
async function mainRedirectPostHome(){
  redirectIfNotLogged();
  await redirectToCompleteProfile();
}

//Redirect specializzato per il controllo post home se un utente client sta andando in pagine
// restaurant o viceversa
async function mainRedirectPostHomeClient(){
  if ((await getUserType()) !== "client"){
    window.location.href="FastFoodRestaurantHomePage.html";
  } 
  await mainRedirectPostHome();
}

async function mainRedirectPostHomeRestaurant(){
  if ((await getUserType()) !== "restaurant"){
    window.location.href="FastFoodClientHomePage.html";
  } 
  await mainRedirectPostHome();
}

//Funzione per l'eliminazione del cookie
function deleteCookie() {
  document.cookie = "userId=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}

//Funzioni per le fetch possibili dei piatti
//Fetch di tutti i piatti
async function fetchMeals() {
  try {
    const response = await fetch('/api/meals');
    const meals = await response.json();
    return meals;
  } catch (error) {
    console.error('Errore nel recupero dei pasti:', error);
    return null;
  }
}

//Fetch del singolo piatto per id
async function fetchMealById(mealId) {
  try {
    const response = await fetch(`/api/meals/${mealId}`);
    const meal = await response.json();
    return meal;
  } catch (error) {
    console.error('Errore nel recupero del pasto:', error);
    return null;
  }
}

//Fetch dei piatti per nome
async function fetchMealsByName(name) {
  try {
    const response = await fetch(`/api/meals`);
    const meals = await response.json();
    const filteredMeals = meals.filter(meal => meal.name.toLowerCase().includes(name.toLowerCase()));
    return filteredMeals;
  } catch (error) {
    console.error('Errore nel recupero dei pasti per nome:', error);
    return null;
  }
}

//Fetch dei piatti per categoria
async function fetchMealsByCategory(category) {
  try {
    const response = await fetch(`/api/meals`);
    const meals = await response.json();
    const filteredMeals = meals.filter(meal => meal.strCategory && meal.strCategory.toLowerCase() === category.toLowerCase());
    return filteredMeals;
  } catch (error) {
    console.error('Errore nel recupero dei pasti per categoria:', error);
    return null;
  }
}

//Fetch dei piatti per tag
async function fetchMealsByTags(tag) {
  try {
    const response = await fetch(`/api/meals`);
    const meals = await response.json();
    const filteredMeals = meals.filter(meal => meal.strTags && meal.strTags.toLowerCase().includes(tag.toLowerCase()));
    return filteredMeals;
  } catch (error) {
    console.error('Errore nel recupero dei pasti per tag:', error);
    return null;
  }
}

//Fetch di tutte le categorie possibili
async function getAllCategories(){
  try{
    const response = await fetch(`/api/meals`);
    const meals = await response.json();
    const categoriesSet = new Set();
    meals.forEach(meal => {
        if (meal.strCategory && meal.strCategory.trim() !== "") {
            categoriesSet.add(meal.strCategory.trim());
        }
    });
    return Array.from(categoriesSet).sort();
  }catch(error){
    console.error('Errore nel recupero delle categorie dei piatti: ', error);
    return null;
  }
}

//Fetch di tutti i tag possibili
async function getAllTags(){
  try {
    const response = await fetch(`/api/meals`);
    const meals = await response.json();
    const tagSet = new Set();
    meals.forEach(meal => {
        if (meal.strTags && meal.strTags.trim() !== "") {
            meal.strTags.split(",").forEach(tag => {
                const trimmed = tag.trim();
                if (trimmed) tagSet.add(trimmed);
            });
        }
    });
    return Array.from(tagSet).sort();
  } catch (error) {
    console.error('Errore nel recupero dei tag dei piatti: ', error);
    return null;
  }
}

//Funzioni per ricavare dati partendo dall'user id
//Funzione per ricavare l'id del cliente
async function getClientId(){
  const uId = getUserId();
  if(uId){
    if((await getUserType()) != "client"){
      return null
    } else {
      const response = await fetch("/api/clients");
      const clients = await response.json();
      const client = clients.find(c => c.userId === uId);
      return client ? client._id : null;
    }
  } else{
    return null;
  }
}

//Funzione per ricavare l'id del ristorante
async function getRestaurantId(){
  const uId = getUserId();
  if(uId){
    if((await getUserType()) != "restaurant"){
      return null
    } else {
      const response = await fetch("/api/restaurants");
      const restaurants = await response.json();
      const restaurant = restaurants.find(r => r.userId === uId);
      return restaurant ? restaurant._id : null;
    }
  } else{
    return null;
  }
}

//Funzione per ricavare gli ordini partendo dall'id del cliente
async function getClientOrders(){
  const clientId = await getClientId();
  if (!clientId) return null;
  try{
    const response = await fetch("/api/orders");
    const orders = await response.json();
    if(!orders) return null;
    const clientOrders = orders.filter(o => o.customerId === clientId).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return clientOrders;
  }catch(err){
    console.error("Errore fetch ordini client:", err);
    return null;
  }
};

//Funzione per ricavare gli ordini partendo dall'id del ristorante
async function getAllRestaurantOrders(){
  const resId = await getRestaurantId();
  if(!resId) return null;
  try{
  const response = await fetch("/api/orders");
  const orders = await response.json();
  if(!orders) return null;
  const resOrders = orders.filter(o => o.restaurantId === resId).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  return resOrders;
  }catch(err){
    console.error("Errore fetch ordini ristorante:", err);
    return null;
  }
};

//Funzione per ricavare gli ordini attivi partendo dall'id del ristorante (pending, preparing, ready)
async function getActiveRestaurantOrders(){
  const allOr = await getAllRestaurantOrders();
  return allOr ? allOr.filter(or => or.status !== "delivered" && or.status !== "cancelled").sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)) : null;
};

//Funzione per ricavare gli ordini inattivi partendo dall'id del ristorante (delivered o cancelled)
async function getInactiveRestaurantOrders(){
  const allOr = await getAllRestaurantOrders();
  return allOr ? allOr.filter(or => or.status === "delivered" || or.status === "cancelled").sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)) : null;
};

//Funzione per ricavare il numero di ordini di un ristorante
async function getRestaurantOrdersNumber(resId){
  try{
    const response = fetch("/api/orders");
    const orders = response.ok ? await response.json() : [];
    return (orders.filter(o => o.restaurantId === resId)).length;
  }catch(err){
    console.error("Errore fetch numero di ordini del ristorante:", err);
    return null;
  }
}

//Funzioni per ricavare dei tag e delle categorie dai menù di un ristorante
//Funzione per le categorie del menù di un ristorante
async function getRestaurantMenuCategories(restaurantId) {
    try {
        const resResponse = await fetch(`/api/restaurants/${restaurantId}`);
        if (!resResponse.ok) throw new Error("Errore fetch ristorante");
        const restaurant = await resResponse.json();
        if (!restaurant || !restaurant.menu || restaurant.menu.length === 0) return [];
        const categorySet = new Set();
        for (const item of restaurant.menu) {
            const mealId = item.meal;
            if (!mealId) continue;
            const mealResponse = await fetch(`/api/meals/${mealId}`);
            if (!mealResponse.ok) continue;
            const meal = await mealResponse.json();
            if (meal.strCategory) {
                categorySet.add(meal.strCategory.trim());
            }
        }
        return Array.from(categorySet).sort();
    } catch (err) {
        console.error("Errore nel recupero delle categorie del menu:", err);
        return [];
    }
}


//Funzione per i tag del menù di un ristorante
async function getRestaurantMenuTags(restaurantId) {
    try {
        const resResponse = await fetch(`/api/restaurants/${restaurantId}`);
        if (!resResponse.ok) throw new Error("Errore fetch ristorante");
        const restaurant = await resResponse.json();
        if (!restaurant || !restaurant.menu || restaurant.menu.length === 0) return [];
        const tagSet = new Set();
        // Per ogni piatto nel menu, recupero i dettagli
        for (const item of restaurant.menu) {
            const mealId = item.meal;
            if (!mealId) continue;
            const mealResponse = await fetch(`/api/meals/${mealId}`);
            if (!mealResponse.ok) continue;
            const meal = await mealResponse.json();
            if (meal.strTags) {
                meal.strTags.split(",").forEach(tag => {
                    const trimmed = tag.trim();
                    if (trimmed) tagSet.add(trimmed);
                });
            }
        }
        return Array.from(tagSet).sort();
    } catch (err) {
        console.error("Errore nel recupero dei tag del menu:", err);
        return [];
    }
}

//Funzione di hashing spostata esternamente
async function sha256(str) {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}