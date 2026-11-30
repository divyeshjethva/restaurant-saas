import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export class PublicController {
  /**
   * 1. Get all cities with hotel counts
   * Supported: Ahmedabad, Pune, Delhi, Bangalore, Rajkot, Surat
   */
  public static async getCities(req: Request, res: Response): Promise<void> {
    try {
      const cities = await prisma.city.findMany({
        where: { isActive: true },
        include: {
          _count: {
            select: {
              restaurants: {
                where: { isPubliclyListed: true, status: 'ACTIVE' },
              },
            },
          },
        },
        orderBy: { name: 'asc' },
      });

      res.json({
        success: true,
        cities: cities.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          state: c.state,
          image: c.image,
          hotelCount: c._count.restaurants,
        })),
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 2. Get registered hotels/restaurants with city and search filters
   */
  public static async getRestaurants(req: Request, res: Response): Promise<void> {
    try {
      const { city, search } = req.query;

      const whereClause: any = {
        status: 'ACTIVE',
        isPubliclyListed: true,
      };

      if (city && city !== 'all') {
        whereClause.OR = [
          { cityName: { equals: String(city) } },
          { city: { slug: { equals: String(city).toLowerCase() } } },
        ];
      }

      if (search) {
        whereClause.AND = [
          {
            OR: [
              { name: { contains: String(search) } },
              { description: { contains: String(search) } },
              { cuisineTypes: { contains: String(search) } },
            ],
          },
        ];
      }

      const restaurants = await prisma.restaurant.findMany({
        where: whereClause,
        include: {
          city: true,
          _count: {
            select: { menuItems: true },
          },
        },
        orderBy: { rating: 'desc' },
      });

      res.json({
        success: true,
        count: restaurants.length,
        restaurants,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 3. Get Full Hotel Menu with Special Food, Diet Food, Veg/Non-Veg & Addons
   */
  public static async getRestaurantMenu(req: Request, res: Response): Promise<void> {
    try {
      const { slug } = req.params;
      const { filter, category, search, table } = req.query;

      const restaurant = await prisma.restaurant.findUnique({
        where: { slug },
        include: {
          city: true,
          categories: {
            where: { isActive: true },
            orderBy: { displayOrder: 'asc' },
            include: {
              items: {
                where: { isAvailable: true },
                orderBy: { displayOrder: 'asc' },
                include: {
                  variants: { where: { isAvailable: true } },
                  addons: { where: { isAvailable: true } },
                },
              },
            },
          },
          tables: {
            select: { id: true, tableNumber: true, status: true },
          },
        },
      });

      if (!restaurant) {
        res.status(404).json({ success: false, message: 'Hotel not found' });
        return;
      }

      // Filter categories and menu items based on query params
      const processedCategories = restaurant.categories
        .map((cat) => {
          if (category && category !== 'ALL' && cat.id !== category) {
            return null;
          }

          let items = cat.items;

          // Special Food filter
          if (filter === 'special') {
            items = items.filter((i) => i.isSpecial);
          }
          // Diet Food filter
          else if (filter === 'diet') {
            items = items.filter((i) => i.isDiet);
          }
          // Veg filter
          else if (filter === 'veg') {
            items = items.filter((i) => i.isVeg);
          }
          // Non-Veg filter
          else if (filter === 'non-veg') {
            items = items.filter((i) => !i.isVeg);
          }

          // Search term filter
          if (search) {
            const q = String(search).toLowerCase();
            items = items.filter(
              (i) => i.name.toLowerCase().includes(q) || i.description?.toLowerCase().includes(q)
            );
          }

          return {
            ...cat,
            items,
          };
        })
        .filter(Boolean);

      // Total count across all filtered items
      const totalFilteredItems = processedCategories.reduce(
        (sum, cat: any) => sum + (cat?.items?.length || 0),
        0
      );

      // Identify table
      let tableInfo: any = null;
      if (table) {
        const found = restaurant.tables.find(
          (t) => t.tableNumber.toLowerCase() === String(table).toLowerCase()
        );
        tableInfo = found || { tableNumber: String(table) };
      }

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
          cityName: restaurant.cityName,
          city: restaurant.city,
          rating: restaurant.rating,
          reviewCount: restaurant.reviewCount,
          cuisineTypes: restaurant.cuisineTypes,
          currency: restaurant.currency,
          taxRate: restaurant.taxRate,
          serviceChargeRate: restaurant.serviceChargeRate,
          isOpen: restaurant.isOpen,
          openingHours: restaurant.openingHours,
          categories: processedCategories,
          totalItems: totalFilteredItems,
        },
        table: tableInfo,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 4. Place customer order with addons and variants
   */
  public static async placeOrder(req: Request, res: Response): Promise<void> {
    try {
      const {
        restaurantSlug,
        tableNumber = '1',
        customerName = 'Guest Customer',
        customerPhone = '',
        specialInstructions = '',
        paymentMethod = 'CASH',
        items = [],
      } = req.body;

      if (!items || items.length === 0) {
        res.status(400).json({ success: false, message: 'Cart cannot be empty' });
        return;
      }

      const restaurant = await prisma.restaurant.findUnique({
        where: { slug: restaurantSlug },
        include: { tables: true },
      });

      if (!restaurant) {
        res.status(404).json({ success: false, message: 'Hotel not found' });
        return;
      }

      // Link table
      let tableRecord = restaurant.tables.find((t) => t.tableNumber === String(tableNumber));
      if (!tableRecord) {
        tableRecord = await prisma.restaurantTable.create({
          data: {
            restaurantId: restaurant.id,
            tableNumber: String(tableNumber),
            capacity: 4,
            status: 'OCCUPIED',
          },
        });
      }

      let subtotal = 0;
      let maxPrep = 15;
      const orderItemsData = [];

      for (const item of items) {
        const menuItem = await prisma.menuItem.findUnique({
          where: { id: item.menuItemId },
          include: { variants: true, addons: true },
        });

        if (!menuItem) continue;

        let unitPrice = menuItem.price;
        let variantName = null;

        if (item.variantId) {
          const v = menuItem.variants.find((x) => x.id === item.variantId);
          if (v) {
            unitPrice = v.price;
            variantName = v.name;
          }
        }

        let addonsPrice = 0;
        const validatedAddons = [];
        if (item.addons && Array.isArray(item.addons)) {
          for (const a of item.addons) {
            addonsPrice += Number(a.price || 0);
            validatedAddons.push({
              addonId: a.addonId || null,
              addonName: a.addonName,
              price: Number(a.price || 0),
            });
          }
        }

        const itemTotal = (unitPrice + addonsPrice) * Number(item.quantity || 1);
        subtotal += itemTotal;
        if (menuItem.preparationTime > maxPrep) maxPrep = menuItem.preparationTime;

        orderItemsData.push({
          menuItemId: menuItem.id,
          variantId: item.variantId || null,
          variantName,
          quantity: Number(item.quantity || 1),
          unitPrice: unitPrice + addonsPrice,
          totalPrice: itemTotal,
          itemNotes: item.itemNotes || null,
          addons: {
            create: validatedAddons,
          },
        });
      }

      const taxAmount = Math.round(((subtotal * restaurant.taxRate) / 100) * 100) / 100;
      const totalAmount = Math.round((subtotal + taxAmount) * 100) / 100;

      const count = await prisma.order.count({ where: { restaurantId: restaurant.id } });
      const orderNumber = `ORD-${1000 + count + 1}`;

      const newOrder = await prisma.order.create({
        data: {
          orderNumber,
          restaurantId: restaurant.id,
          tableId: tableRecord.id,
          customerName,
          customerPhone,
          status: 'ACCEPTED',
          subtotal,
          taxAmount,
          serviceChargeAmount: 0.0,
          discountAmount: 0.0,
          totalAmount,
          paymentStatus: paymentMethod === 'CASH' ? 'PENDING' : 'PAID',
          paymentMethod,
          specialInstructions,
          estimatedTime: maxPrep,
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: {
            include: {
              menuItem: true,
              addons: true,
            },
          },
        },
      });

      res.status(201).json({
        success: true,
        message: 'Order placed successfully!',
        order: newOrder,
      });
    } catch (err: any) {
      console.error('Order error:', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * 5. Get Order Status Live
   */
  public static async getOrderStatus(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;

      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          restaurant: { select: { name: true, slug: true, phone: true, cityName: true } },
          table: true,
          items: {
            include: {
              menuItem: true,
              addons: true,
            },
          },
        },
      });

      if (!order) {
        res.status(404).json({ success: false, message: 'Order not found' });
        return;
      }

      res.json({ success: true, order });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}
