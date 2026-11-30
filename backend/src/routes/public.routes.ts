import { Router } from 'express';
import { PublicController } from '../controllers/public.controller';

const router = Router();

// Cities
router.get('/cities', PublicController.getCities);

// Hotels / Restaurants list with city & search filters
router.get('/restaurants', PublicController.getRestaurants);

// Hotel detail & Full menu with Special Food, Diet Food, Veg/Non-Veg & Addons filters
router.get('/restaurants/:slug', PublicController.getRestaurantMenu);

// Order placement & live tracking
router.post('/orders', PublicController.placeOrder);
router.get('/orders/:orderId', PublicController.getOrderStatus);

export default router;
