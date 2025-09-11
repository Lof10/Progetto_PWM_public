// Parser di id anche sottoforma di campo _id o oid come risultato di chiamate api
function asId(v) {
  if (!v) return null;
  if (typeof v === 'string') return v;
  if (typeof v === 'object') {
    if (v._id) return String(v._id);
    // Mongoose ObjectId serializzato?
    if (v.$oid) return String(v.$oid);
  }
  try { return String(v); } catch { return null; }
}

//Funzione per estrarre i valori dei cookies
function getCookie(name) {
  const cookies = document.cookie.split(';');
  for (let cookie of cookies) {
    const index = cookie.indexOf('=');
    if (index === -1) continue;
    const cookieName = cookie.substring(0, index).trim();
    const cookieValue = cookie.substring(index + 1).trim();
    if (cookieName === name) return decodeURIComponent(cookieValue);
  }
  return null;
}

//Funzione booleana per verificare se l'utente ha un profilo
function isUserLoggedIn() { return getCookie('userId') !== null; }

//Funzione per ottenere l'Id dell'utente
function getUserId() { return isUserLoggedIn() ? getCookie('userId') : null; }

//Funzione per ottenere il tipo dell'utente
async function getUserType() {
  const userId = getUserId();
  if (!userId) return null;
  try {
    const res = await fetch(`/api/users/${encodeURIComponent(userId)}`);
    if (!res.ok) return null;
    const user = await res.json();
    return user?.type ?? null;
  } catch (e) {
    console.error('getUserType error:', e);
    return null;
  }
}

//Funzione per sapere se l'utente deve terminare il profilo
async function mustCompleteProfile() {
  const uid = getUserId();
  if (!uid) return false;

  const userType = await getUserType();
  try {
    if (userType === 'client') {
      const res = await fetch('/api/clients');
      if (!res.ok) return false;
      const clients = await res.json();
      const found = clients.some(c => asId(c.userId) === uid);
      return !found;
    } else if (userType === 'restaurant') {
      const res = await fetch('/api/restaurants');
      if (!res.ok) return true;
      const restaurants = await res.json();
      const found = restaurants.some(r => asId(r.userId) === uid);
      return !found;
    }
    return false;
  } catch (e) {
    console.error('mustCompleteProfile error:', e);
    return false;
  }
}

//Funzione per il redirect se non l'utente non è loggato
function redirectIfNotLogged() {
  if (!isUserLoggedIn()) {
    window.location.href = '/';
    return true;
  }
  return false;
}

//Funzione per reindirizzare l'utente alla pagina di completamento del profilo
async function redirectToCompleteProfile() {
  if (await mustCompleteProfile()) {
    const t = await getUserType();
    if (t === 'client') {
      window.location.href = '/FastFoodCompleteClientProfile.html';
      return true;
    } else if (t === 'restaurant') {
      window.location.href = '/FastFoodCompleteRestaurantProfile.html';
      return true;
    }
  }
  return false;
}

//Funzione per il redirect se l'utente è già loggato ed ha già completato il profilo
async function redirectIfLogged() {
  if (isUserLoggedIn() && !(await mustCompleteProfile())) {
    const t = await getUserType();
    if (t === 'client') {
      window.location.href = '/FastFoodClientHomePage.html';
      return true;
    } else if (t === 'restaurant') {
      window.location.href = '/FastFoodRestaurantHomePage.html';
      return true;
    }
  }
  return false;
}

//Funzione per il redirect generale al caricamento delle pagine prima della homepage,
// quindi se ho il ho il cookie utente non mi serve accedere/creare account utente,
// se ho il profilo cliente/ristorante vado già all'homepage, lo creo altrimenti
async function mainRedirectPreHome() {
  if (redirectIfNotLogged()) return;
  if (await redirectToCompleteProfile()) return;
  await redirectIfLogged();
}

//Redirect per le pagine di accesso e sign in
async function mainRedirectAccessSign() {
  if (await redirectToCompleteProfile()) return;
  await redirectIfLogged();
}

//Redirect per il completamento dei profili
async function mainRedirectCompleteProfile() {
  if (redirectIfNotLogged()) return;
  await redirectIfLogged();
}

//Funzione per il redirect generale al caricamento delle pagine post homepage,
//ha effetti solo se non abbiamo cookie utente o profili non finiti, altrimenti
//l'utente può viaggare liberamente nelle altre pagine
async function mainRedirectPostHome() {
  if (redirectIfNotLogged()) return;
  await redirectToCompleteProfile();
}

//Redirect specializzato per il controllo post home se un utente client sta andando in pagine
// restaurant o viceversa
async function mainRedirectPostHomeClient() {
  const t = await getUserType();
  if (t !== 'client') { window.location.href = 'FastFoodRestaurantHomePage.html'; return; }
  await mainRedirectPostHome();
}

async function mainRedirectPostHomeRestaurant() {
  const t = await getUserType();
  if (t !== 'restaurant') { window.location.href = 'FastFoodClientHomePage.html'; return; }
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
async function getClientId() {
  const uId = getUserId();
  if (!uId) return null;

  if ((await getUserType()) !== "client") return null;

  try {
    const response = await fetch("/api/clients");
    if (!response.ok) return null;

    const clients = await response.json();
    const client = clients.find(c => asId(c.userId) === uId);
    return client ? client._id : null;
  } catch (err) {
    console.error("Errore in getClientId:", err);
    return null;
  }
}

//Funzione per ricavare l'id del ristorante
async function getRestaurantId() {
  const uId = getUserId();
  if (!uId) return null;

  if ((await getUserType()) !== "restaurant") return null;

  try {
    const response = await fetch("/api/restaurants");
    if (!response.ok) return null;

    const restaurants = await response.json();
    const restaurant = restaurants.find(r => asId(r.userId) === uId);
    return restaurant ? restaurant._id : null;
  } catch (err) {
    console.error("Errore in getRestaurantId:", err);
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
    const clientOrders = orders.filter(o => asId(o.customerId) === asId(clientId)).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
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
  const resOrders = orders.filter(o => asId(o.restaurantId) === asId(resId)).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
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
    const response = await fetch("/api/orders");
    const orders = response.ok ? await response.json() : [];
    return (orders.filter(o => asId(o.restaurantId) === asId(resId))).length;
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
            const mealResponse = await fetch(`/api/meals/${asId(mealId)}`);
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
            const mealResponse = await fetch(`/api/meals/${asId(mealId)}`);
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