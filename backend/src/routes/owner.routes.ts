import { Router } from 'express';
import { OwnerController } from '../controllers/owner.controller';

const router = Router();

router.get('/dashboard', OwnerController.getDashboard);
router.post('/menu-items', OwnerController.addMenuItem);
router.patch('/menu-items/:id/toggle', OwnerController.toggleItemAvailability);
router.delete('/menu-items/:id', OwnerController.deleteMenuItem);
router.post('/tables', OwnerController.addTable);
router.patch('/restaurant/visibility', OwnerController.toggleVisibility);
router.put('/restaurant', OwnerController.updateRestaurant);

// Subscription & Plan management
router.get('/plans', OwnerController.getPlans);
router.post('/subscribe', OwnerController.subscribePlan);

// Smart Analytics Dashboard
router.get('/analytics/:restaurantId', OwnerController.getSmartAnalytics);

// Hotel Profile & Documentation / KYC Verification
router.get('/profile', OwnerController.getProfile);
router.put('/profile', OwnerController.updateProfile);
router.post('/profile/kyc', OwnerController.submitKycVerification);

export default router;
