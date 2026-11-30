import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'orderqr_secret_key_2026';

function getUserIdFromToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    const token = authHeader.split(' ')[1];
    const decoded: any = jwt.verify(token, JWT_SECRET);
    return decoded.userId || null;
  } catch {
    return null;
  }
}

export function calculateProfileCompletion(restaurant: any) {
  const checklist = [
    {
      id: 'basic_info',
      label: 'Hotel Name & Description',
      done: Boolean(restaurant.name && restaurant.description),
      required: true,
    },
    {
      id: 'address',
      label: 'Full Address, Landmark & Postal Code',
      done: Boolean(restaurant.address && restaurant.postalCode),
      required: true,
    },
    {
      id: 'contact',
      label: 'Contact Phone & Official Email',
      done: Boolean(restaurant.phone && restaurant.email),
      required: true,
    },
    {
      id: 'dining_operations',
      label: 'Dining Type, Cuisines & Seating Capacity',
      done: Boolean(restaurant.diningType && restaurant.cuisineTypes && restaurant.seatingCapacity > 0),
      required: true,
    },
    {
      id: 'branding',
      label: 'Hotel Logo & Showcase Banner',
      done: Boolean(restaurant.logo || restaurant.coverImage),
      required: false,
    },
    {
      id: 'opening_hours',
      label: 'Operating Hours & Timings',
      done: Boolean(restaurant.openingHours),
      required: true,
    },
    {
      id: 'legal_entity',
      label: 'Registered Legal Business Name',
      done: Boolean(restaurant.legalEntityName),
      required: true,
    },
    {
      id: 'fssai_license',
      label: 'FSSAI 14-Digit Food Safety License',
      done: Boolean(restaurant.fssaiNumber && restaurant.fssaiNumber.replace(/\D/g, '').length === 14),
      required: true,
    },
    {
      id: 'tax_pan',
      label: 'Business PAN or GSTIN Registration',
      done: Boolean(restaurant.panNumber || restaurant.gstNumber),
      required: true,
    },
    {
      id: 'bank_payout',
      label: 'Bank Account or UPI ID for Payout Settlements',
      done: Boolean((restaurant.bankAccountNumber && restaurant.bankIfscCode) || restaurant.upiId),
      required: true,
    },
  ];

  const totalPoints = checklist.length;
  const completedPoints = checklist.filter((item) => item.done).length;
  const percentage = Math.round((completedPoints / totalPoints) * 100);

  const missingFields = checklist.filter((item) => !item.done).map((item) => item.label);

  return {
    percentage,
    completedCount: completedPoints,
    totalCount: totalPoints,
    isComplete: percentage === 100,
    checklist,
    missingFields,
  };
}

export class OwnerController {
  /**
   * 1. Get Hotel Owner's Dashboard & Restaurant Details
   */
  public static async getDashboard(req: Request, res: Response): Promise<void> {
    try {
      const userId = getUserIdFromToken(req);
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized. Please login.' });
        return;
      }

      // Find restaurant owned by this user
      let restaurant = await prisma.restaurant.findFirst({
        where: { ownerId: userId },
        include: {
          city: true,
          categories: {
            orderBy: { displayOrder: 'asc' },
            include: {
              items: {
                orderBy: { createdAt: 'desc' },
                include: { variants: true, addons: true },
              },
            },
          },
          tables: {
            orderBy: { tableNumber: 'asc' },
          },
        },
      });

      // Fallback: If no restaurant is owned by this user (e.g. demo login), assign the first restaurant
      if (!restaurant) {
        restaurant = await prisma.restaurant.findFirst({
          include: {
            city: true,
            categories: {
              orderBy: { displayOrder: 'asc' },
              include: {
                items: {
                  orderBy: { createdAt: 'desc' },
                  include: { variants: true, addons: true },
                },
              },
            },
            tables: {
              orderBy: { tableNumber: 'asc' },
            },
          },
        });
      }

      if (!restaurant) {
        res.status(404).json({ success: false, message: 'No restaurant found for this owner.' });
        return;
      }

      // Flatten items
      const allItems = restaurant.categories.flatMap((c) => c.items);
      const specialCount = allItems.filter((i) => i.isSpecial).length;
      const dietCount = allItems.filter((i) => i.isDiet).length;
      const vegCount = allItems.filter((i) => i.isVeg).length;
      const nonVegCount = allItems.filter((i) => !i.isVeg).length;

      // Find active subscription for this restaurant
      const activeSubscription = await prisma.subscription.findFirst({
        where: {
          restaurantId: restaurant.id,
          status: 'ACTIVE',
          endDate: { gte: new Date() },
        },
        include: { plan: true },
        orderBy: { createdAt: 'desc' },
      });

      const maxTables = activeSubscription?.plan?.maxTables ?? null;
      const isTableLimitReached =
        maxTables !== null ? restaurant.tables.length >= maxTables : false;

      const profileCompletion = calculateProfileCompletion(restaurant);

      res.json({
        success: true,
        restaurant: {
          id: restaurant.id,
          name: restaurant.name,
          slug: restaurant.slug,
          description: restaurant.description,
          logo: restaurant.logo,
          coverImage: restaurant.coverImage,
          phone: restaurant.phone,
          email: restaurant.email,
          address: restaurant.address,
          landmark: restaurant.landmark,
          cityName: restaurant.cityName,
          postalCode: restaurant.postalCode,
          city: restaurant.city,
          cuisineTypes: restaurant.cuisineTypes,
          diningType: restaurant.diningType,
          seatingCapacity: restaurant.seatingCapacity,
          openingHours: restaurant.openingHours,
          rating: restaurant.rating,
          isOpen: restaurant.isOpen,
          isPubliclyListed: restaurant.isPubliclyListed,
          legalEntityName: restaurant.legalEntityName,
          fssaiNumber: restaurant.fssaiNumber,
          fssaiDocUrl: restaurant.fssaiDocUrl,
          gstNumber: restaurant.gstNumber,
          gstDocUrl: restaurant.gstDocUrl,
          panNumber: restaurant.panNumber,
          panDocUrl: restaurant.panDocUrl,
          kycStatus: restaurant.kycStatus,
          isKycVerified: restaurant.isKycVerified,
          kycSubmittedAt: restaurant.kycSubmittedAt,
          bankName: restaurant.bankName,
          bankAccountName: restaurant.bankAccountName,
          bankAccountNumber: restaurant.bankAccountNumber,
          bankIfscCode: restaurant.bankIfscCode,
          upiId: restaurant.upiId,
          categories: restaurant.categories,
          tables: restaurant.tables,
        },
        profileCompletion,
        subscription: activeSubscription
          ? {
              id: activeSubscription.id,
              status: activeSubscription.status,
              plan: activeSubscription.plan,
              startDate: activeSubscription.startDate,
              endDate: activeSubscription.endDate,
              amount: activeSubscription.amount,
            }
          : null,
        hasActiveSubscription: Boolean(activeSubscription),
        tableUsage: {
          current: restaurant.tables.length,
          max: maxTables,
          isLimitReached: isTableLimitReached,
          remaining: maxTables !== null ? Math.max(0, maxTables - restaurant.tables.length) : null,
        },
        hasAnalyticsAccess: activeSubscription?.plan?.hasAnalytics ?? false,
        stats: {
          totalDishes: allItems.length,
          specialDishes: specialCount,
          dietDishes: dietCount,
          vegDishes: vegCount,
          nonVegDishes: nonVegCount,
          totalTables: restaurant.tables.length,
          estimatedScans: 148,
        },
        items: allItems,
      });
    } catch (err: any) {
      console.error('Owner dashboard error:', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 2. Add a New Menu Item / Dish
   */
  public static async addMenuItem(req: Request, res: Response): Promise<void> {
    try {
      const userId = getUserIdFromToken(req);
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const {
        restaurantId,
        categoryId,
        name,
        description,
        price,
        imageUrl,
        isVeg = true,
        isSpecial = false,
        isDiet = false,
        preparationTime = 15,
      } = req.body;

      if (!name || !price || !categoryId || !restaurantId) {
        res.status(400).json({
          success: false,
          message: 'Dish name, price, category, and restaurant are required',
        });
        return;
      }

      const newItem = await prisma.menuItem.create({
        data: {
          restaurantId,
          categoryId,
          name: name.trim(),
          description: description?.trim() || null,
          price: Number(price),
          imageUrl:
            imageUrl ||
            'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop',
          isVeg: Boolean(isVeg),
          isSpecial: Boolean(isSpecial),
          isDiet: Boolean(isDiet),
          preparationTime: Number(preparationTime) || 15,
          isAvailable: true,
        },
        include: {
          category: true,
          variants: true,
          addons: true,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Dish added to menu successfully!',
        item: newItem,
      });
    } catch (err: any) {
      console.error('Add item error:', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 3. Toggle Item Availability (In Stock / Out of Stock)
   */
  public static async toggleItemAvailability(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const item = await prisma.menuItem.findUnique({ where: { id } });

      if (!item) {
        res.status(404).json({ success: false, message: 'Dish not found' });
        return;
      }

      const updated = await prisma.menuItem.update({
        where: { id },
        data: { isAvailable: !item.isAvailable },
      });

      res.json({
        success: true,
        message: `Dish marked ${updated.isAvailable ? 'In Stock' : 'Out of Stock'}`,
        item: updated,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 4. Delete Menu Item
   */
  public static async deleteMenuItem(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await prisma.menuItem.delete({ where: { id } });
      res.json({ success: true, message: 'Dish deleted successfully' });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 5. Add a New Table with QR Code URL & Subscription Limit Check
   */
  public static async addTable(req: Request, res: Response): Promise<void> {
    try {
      const { restaurantId, tableNumber, capacity = 4 } = req.body;

      if (!restaurantId || !tableNumber) {
        res.status(400).json({ success: false, message: 'Restaurant and table number required' });
        return;
      }

      const restaurant = await prisma.restaurant.findUnique({
        where: { id: restaurantId },
        include: {
          tables: true,
          subscriptions: {
            where: {
              status: 'ACTIVE',
              endDate: { gte: new Date() },
            },
            include: { plan: true },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      });

      if (!restaurant) {
        res.status(404).json({ success: false, message: 'Restaurant not found' });
        return;
      }

      // Check active subscription
      const activeSub = restaurant.subscriptions[0];
      if (!activeSub) {
        res.status(403).json({
          success: false,
          code: 'SUBSCRIPTION_REQUIRED',
          message:
            'Active subscription required to add tables. Please choose a subscription plan to continue.',
        });
        return;
      }

      // Check table limit based on plan
      const maxTables = activeSub.plan.maxTables;
      const currentTableCount = restaurant.tables.length;

      if (maxTables !== null && currentTableCount >= maxTables) {
        res.status(403).json({
          success: false,
          code: 'TABLE_LIMIT_REACHED',
          message: `Table limit reached (${currentTableCount}/${maxTables} tables on ${activeSub.plan.name}). Please upgrade your plan for more tables.`,
          currentCount: currentTableCount,
          maxAllowed: maxTables,
          planName: activeSub.plan.name,
        });
        return;
      }

      const qrCodeUrl = `http://localhost:3000/hotel/${restaurant.slug}?table=${encodeURIComponent(
        tableNumber
      )}`;

      const newTable = await prisma.restaurantTable.create({
        data: {
          restaurantId,
          tableNumber: String(tableNumber),
          capacity: Number(capacity) || 4,
          status: 'AVAILABLE',
          qrCodeUrl,
        },
      });

      res.status(201).json({
        success: true,
        message: 'Table & QR code generated successfully!',
        table: newTable,
        tableUsage: {
          current: currentTableCount + 1,
          max: maxTables,
          remaining: maxTables !== null ? Math.max(0, maxTables - (currentTableCount + 1)) : null,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 6. Update Restaurant Profile Information
   */
  public static async updateRestaurant(req: Request, res: Response): Promise<void> {
    try {
      const { id, name, description, phone, address, cityName, cuisineTypes, isOpen, isPubliclyListed } = req.body;

      if (!id) {
        res.status(400).json({ success: false, message: 'Restaurant ID required' });
        return;
      }

      const updated = await prisma.restaurant.update({
        where: { id },
        data: {
          name: name ? name.trim() : undefined,
          description: description !== undefined ? description : undefined,
          phone: phone !== undefined ? phone : undefined,
          address: address !== undefined ? address : undefined,
          cityName: cityName || undefined,
          cuisineTypes: cuisineTypes || undefined,
          isOpen: isOpen !== undefined ? Boolean(isOpen) : undefined,
          isPubliclyListed: isPubliclyListed !== undefined ? Boolean(isPubliclyListed) : undefined,
        },
      });

      res.json({
        success: true,
        message: 'Restaurant profile updated successfully',
        restaurant: updated,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 7. Toggle Public Listing Visibility on Website Directory
   */
  public static async toggleVisibility(req: Request, res: Response): Promise<void> {
    try {
      const userId = getUserIdFromToken(req);
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const { isPubliclyListed, restaurantId } = req.body;

      let restaurant = null;
      if (restaurantId) {
        restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
      } else {
        restaurant = await prisma.restaurant.findFirst({ where: { ownerId: userId } });
      }

      if (!restaurant) {
        restaurant = await prisma.restaurant.findFirst();
      }

      if (!restaurant) {
        res.status(404).json({ success: false, message: 'Restaurant not found' });
        return;
      }

      const nextState =
        isPubliclyListed !== undefined ? Boolean(isPubliclyListed) : !restaurant.isPubliclyListed;

      const updated = await prisma.restaurant.update({
        where: { id: restaurant.id },
        data: {
          isPubliclyListed: nextState,
        },
      });

      res.json({
        success: true,
        message: updated.isPubliclyListed
          ? 'Hotel is now publicly visible on the website directory'
          : 'Hotel is now hidden from the public website directory',
        isPubliclyListed: updated.isPubliclyListed,
        restaurant: updated,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 8. Get Available SaaS Subscription Plans
   */
  public static async getPlans(req: Request, res: Response): Promise<void> {
    try {
      const plans = await prisma.plan.findMany({
        where: { isActive: true },
        orderBy: { price: 'asc' },
      });

      res.json({
        success: true,
        plans,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 9. Subscribe / Upgrade to a Plan (Simulated / Razorpay Ready)
   */
  public static async subscribePlan(req: Request, res: Response): Promise<void> {
    try {
      const userId = getUserIdFromToken(req);
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const { restaurantId, planSlug, paymentMethod = 'SIMULATED' } = req.body;

      if (!restaurantId || !planSlug) {
        res.status(400).json({ success: false, message: 'Restaurant and plan are required' });
        return;
      }

      const plan = await prisma.plan.findUnique({ where: { slug: planSlug } });
      if (!plan) {
        res.status(404).json({ success: false, message: 'Selected plan not found' });
        return;
      }

      // Mark old active subscriptions as UPGRADED
      await prisma.subscription.updateMany({
        where: { restaurantId, status: 'ACTIVE' },
        data: { status: 'UPGRADED' },
      });

      // Create new active subscription (+30 days)
      const startDate = new Date();
      const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

      const subscription = await prisma.subscription.create({
        data: {
          restaurantId,
          planId: plan.id,
          status: 'ACTIVE',
          startDate,
          endDate,
          amount: plan.price,
          paymentMethod,
          paymentId: `PAY_SUB_${Date.now()}`,
        },
        include: { plan: true },
      });

      res.status(201).json({
        success: true,
        message: `Successfully subscribed to ${plan.name} (₹${plan.price}/month)!`,
        subscription,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 10. Smart Analytics Dashboard (Monthly Profit & Top-Selling Dishes)
   */
  public static async getSmartAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { restaurantId } = req.params;

      if (!restaurantId) {
        res.status(400).json({ success: false, message: 'Restaurant ID required' });
        return;
      }

      const restaurant = await prisma.restaurant.findUnique({
        where: { id: restaurantId },
        include: {
          subscriptions: {
            where: { status: 'ACTIVE', endDate: { gte: new Date() } },
            include: { plan: true },
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!restaurant) {
        res.status(404).json({ success: false, message: 'Restaurant not found' });
        return;
      }

      const activeSub = restaurant.subscriptions[0];
      const hasAnalyticsAccess = activeSub?.plan?.hasAnalytics ?? false;

      // Fetch all completed orders for this restaurant
      const orders = await prisma.order.findMany({
        where: {
          restaurantId,
          status: 'COMPLETED',
        },
        include: {
          items: {
            include: { menuItem: { include: { category: true } } },
          },
        },
        orderBy: { createdAt: 'asc' },
      });

      // 1. Monthly Revenue & Profit Breakdown
      const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];

      const monthlyMap: Record<string, {
        month: string;
        year: number;
        revenue: number;
        cost: number;
        profit: number;
        ordersCount: number;
        margin: number;
      }> = {};

      orders.forEach((o) => {
        const d = new Date(o.createdAt);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const monthLabel = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;

        if (!monthlyMap[key]) {
          monthlyMap[key] = {
            month: monthLabel,
            year: d.getFullYear(),
            revenue: 0,
            cost: 0,
            profit: 0,
            ordersCount: 0,
            margin: 0,
          };
        }

        const rev = o.totalAmount;
        const estimatedCost = Math.round(rev * 0.38);
        const netProfit = rev - estimatedCost - o.taxAmount;

        monthlyMap[key].revenue += rev;
        monthlyMap[key].cost += estimatedCost;
        monthlyMap[key].profit += netProfit;
        monthlyMap[key].ordersCount += 1;
      });

      const monthlyBreakdown = Object.values(monthlyMap).map((m) => ({
        ...m,
        revenue: Math.round(m.revenue),
        cost: Math.round(m.cost),
        profit: Math.round(m.profit),
        margin: m.revenue > 0 ? Math.round((m.profit / m.revenue) * 100) : 0,
      }));

      // Find best profit month
      let bestProfitMonth = null;
      if (monthlyBreakdown.length > 0) {
        bestProfitMonth = monthlyBreakdown.reduce((prev, curr) =>
          curr.profit > prev.profit ? curr : prev
        );
      }

      // 2. Top-Selling Dishes Ranking
      const itemSalesMap: Record<string, {
        menuItemId: string;
        name: string;
        categoryName: string;
        imageUrl: string | null;
        isVeg: boolean;
        isSpecial: boolean;
        isDiet: boolean;
        price: number;
        quantitySold: number;
        totalRevenue: number;
      }> = {};

      orders.forEach((o) => {
        o.items.forEach((item) => {
          const mId = item.menuItemId;
          if (!itemSalesMap[mId]) {
            itemSalesMap[mId] = {
              menuItemId: mId,
              name: item.menuItem.name,
              categoryName: item.menuItem.category?.name || 'General',
              imageUrl: item.menuItem.imageUrl,
              isVeg: item.menuItem.isVeg,
              isSpecial: item.menuItem.isSpecial,
              isDiet: item.menuItem.isDiet,
              price: item.menuItem.price,
              quantitySold: 0,
              totalRevenue: 0,
            };
          }
          itemSalesMap[mId].quantitySold += item.quantity;
          itemSalesMap[mId].totalRevenue += item.totalPrice;
        });
      });

      const topDishes = Object.values(itemSalesMap)
        .sort((a, b) => b.quantitySold - a.quantitySold)
        .slice(0, 10);

      const totalRevenue = monthlyBreakdown.reduce((sum, m) => sum + m.revenue, 0);
      const totalProfit = monthlyBreakdown.reduce((sum, m) => sum + m.profit, 0);
      const totalOrders = orders.length;

      res.json({
        success: true,
        hasAnalyticsAccess,
        requiredPlan: 'pro',
        activePlan: activeSub?.plan?.name || 'None',
        summary: {
          totalRevenue,
          totalProfit,
          totalOrders,
          averageOrderValue: totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0,
          bestProfitMonth,
          topSellingDish: topDishes.length > 0 ? topDishes[0] : null,
        },
        monthlyBreakdown,
        topDishes,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 10. Get Hotel Owner Profile & Full Restaurant Information with Completion Score
   */
  public static async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = getUserIdFromToken(req);
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized. Please login.' });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
      });

      let restaurant = await prisma.restaurant.findFirst({
        where: { ownerId: userId },
        include: { city: true },
      });

      if (!restaurant) {
        restaurant = await prisma.restaurant.findFirst({ include: { city: true } });
      }

      if (!restaurant) {
        res.status(404).json({ success: false, message: 'No restaurant found for this profile.' });
        return;
      }

      const completion = calculateProfileCompletion(restaurant);

      res.json({
        success: true,
        user,
        restaurant,
        completion,
      });
    } catch (err: any) {
      console.error('getProfile error:', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 11. Update Owner & Hotel Profile Details
   */
  public static async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      const userId = getUserIdFromToken(req);
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const {
        restaurantId,
        // Basic Hotel Info
        name,
        description,
        phone,
        email,
        address,
        landmark,
        cityName,
        postalCode,
        cuisineTypes,
        diningType,
        seatingCapacity,
        openingHours,
        logo,
        coverImage,
        isOpen,
        isPubliclyListed,
        // Bank Payout Details
        bankName,
        bankAccountName,
        bankAccountNumber,
        bankIfscCode,
        upiId,
        // Legal & KYC
        legalEntityName,
        fssaiNumber,
        fssaiDocUrl,
        gstNumber,
        gstDocUrl,
        panNumber,
        panDocUrl,
        // Owner personal details
        ownerName,
        ownerPhone,
      } = req.body;

      let restaurant = null;
      if (restaurantId) {
        restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
      } else {
        restaurant = await prisma.restaurant.findFirst({ where: { ownerId: userId } });
      }

      if (!restaurant) {
        restaurant = await prisma.restaurant.findFirst();
      }

      if (!restaurant) {
        res.status(404).json({ success: false, message: 'Restaurant not found' });
        return;
      }

      // Update owner user if requested
      if (ownerName || ownerPhone) {
        await prisma.user.update({
          where: { id: userId },
          data: {
            name: ownerName ? ownerName.trim() : undefined,
            phone: ownerPhone ? ownerPhone.trim() : undefined,
          },
        });
      }

      // Clean FSSAI / PAN / GST numbers if provided
      const cleanFssai = fssaiNumber !== undefined ? (fssaiNumber ? fssaiNumber.trim() : null) : undefined;
      const cleanPan = panNumber !== undefined ? (panNumber ? panNumber.trim().toUpperCase() : null) : undefined;
      const cleanGst = gstNumber !== undefined ? (gstNumber ? gstNumber.trim().toUpperCase() : null) : undefined;
      const cleanIfsc = bankIfscCode !== undefined ? (bankIfscCode ? bankIfscCode.trim().toUpperCase() : null) : undefined;

      const updated = await prisma.restaurant.update({
        where: { id: restaurant.id },
        data: {
          name: name ? name.trim() : undefined,
          description: description !== undefined ? description : undefined,
          phone: phone !== undefined ? phone : undefined,
          email: email !== undefined ? email : undefined,
          address: address !== undefined ? address : undefined,
          landmark: landmark !== undefined ? landmark : undefined,
          cityName: cityName || undefined,
          postalCode: postalCode !== undefined ? postalCode : undefined,
          cuisineTypes: cuisineTypes || undefined,
          diningType: diningType !== undefined ? diningType : undefined,
          seatingCapacity: seatingCapacity !== undefined ? Number(seatingCapacity) : undefined,
          openingHours: openingHours !== undefined ? openingHours : undefined,
          logo: logo !== undefined ? logo : undefined,
          coverImage: coverImage !== undefined ? coverImage : undefined,
          isOpen: isOpen !== undefined ? Boolean(isOpen) : undefined,
          isPubliclyListed: isPubliclyListed !== undefined ? Boolean(isPubliclyListed) : undefined,
          bankName: bankName !== undefined ? bankName : undefined,
          bankAccountName: bankAccountName !== undefined ? bankAccountName : undefined,
          bankAccountNumber: bankAccountNumber !== undefined ? bankAccountNumber : undefined,
          bankIfscCode: cleanIfsc,
          upiId: upiId !== undefined ? upiId : undefined,
          legalEntityName: legalEntityName !== undefined ? legalEntityName : undefined,
          fssaiNumber: cleanFssai,
          fssaiDocUrl: fssaiDocUrl !== undefined ? fssaiDocUrl : undefined,
          gstNumber: cleanGst,
          gstDocUrl: gstDocUrl !== undefined ? gstDocUrl : undefined,
          panNumber: cleanPan,
          panDocUrl: panDocUrl !== undefined ? panDocUrl : undefined,
        },
        include: { city: true },
      });

      const completion = calculateProfileCompletion(updated);

      res.json({
        success: true,
        message: 'Hotel profile updated successfully',
        restaurant: updated,
        completion,
      });
    } catch (err: any) {
      console.error('updateProfile error:', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 12. Submit KYC Verification Documents
   */
  public static async submitKycVerification(req: Request, res: Response): Promise<void> {
    try {
      const userId = getUserIdFromToken(req);
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const {
        restaurantId,
        legalEntityName,
        fssaiNumber,
        fssaiDocUrl,
        panNumber,
        panDocUrl,
        gstNumber,
        gstDocUrl,
      } = req.body;

      if (!legalEntityName || !legalEntityName.trim()) {
        res.status(400).json({ success: false, message: 'Legal business entity name is required.' });
        return;
      }

      if (!fssaiNumber || fssaiNumber.replace(/\D/g, '').length !== 14) {
        res.status(400).json({
          success: false,
          message: 'Valid 14-digit FSSAI Food License number is required.',
        });
        return;
      }

      const cleanPan = panNumber?.trim().toUpperCase();
      if (!cleanPan || cleanPan.length !== 10) {
        res.status(400).json({
          success: false,
          message: 'Valid 10-character Permanent Account Number (PAN) is required.',
        });
        return;
      }

      let restaurant = null;
      if (restaurantId) {
        restaurant = await prisma.restaurant.findUnique({ where: { id: restaurantId } });
      } else {
        restaurant = await prisma.restaurant.findFirst({ where: { ownerId: userId } });
      }

      if (!restaurant) {
        restaurant = await prisma.restaurant.findFirst();
      }

      if (!restaurant) {
        res.status(404).json({ success: false, message: 'Restaurant not found' });
        return;
      }

      // Automatically verify when valid FSSAI & PAN are submitted
      const verifiedRestaurant = await prisma.restaurant.update({
        where: { id: restaurant.id },
        data: {
          legalEntityName: legalEntityName.trim(),
          fssaiNumber: fssaiNumber.trim(),
          fssaiDocUrl: fssaiDocUrl || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=80',
          panNumber: cleanPan,
          panDocUrl: panDocUrl || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=80',
          gstNumber: gstNumber ? gstNumber.trim().toUpperCase() : null,
          gstDocUrl: gstDocUrl || null,
          kycStatus: 'VERIFIED',
          isKycVerified: true,
          kycSubmittedAt: new Date(),
        },
        include: { city: true },
      });

      const completion = calculateProfileCompletion(verifiedRestaurant);

      res.json({
        success: true,
        message: 'Documentation verified successfully! Your restaurant now displays the Official Verified Partner Badge.',
        restaurant: verifiedRestaurant,
        completion,
      });
    } catch (err: any) {
      console.error('submitKycVerification error:', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
