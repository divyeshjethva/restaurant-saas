import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'orderqr_secret_key_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export class AuthController {
  /**
   * Hotel Owner / User Registration
   */
  public static async register(req: Request, res: Response): Promise<void> {
    try {
      const {
        name,
        email,
        password,
        phone,
        role = 'RESTAURANT_OWNER',
        restaurantName,
        cityName = 'Ahmedabad',
        cuisineTypes = 'Multi-Cuisine, Continental, Indian',
      } = req.body;

      if (!name || !email || !password) {
        res.status(400).json({ success: false, message: 'Name, email, and password are required' });
        return;
      }

      // Check existing user
      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() },
      });

      if (existingUser) {
        res.status(409).json({ success: false, message: 'Email is already registered' });
        return;
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 10);

      const user = await prisma.user.create({
        data: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          passwordHash,
          phone: phone ? phone.trim() : null,
          role: role || 'RESTAURANT_OWNER',
        },
      });

      // If restaurant owner provided restaurantName, create initial restaurant entry with categories & tables
      let restaurant: any = null;
      if (restaurantName && role === 'RESTAURANT_OWNER') {
        const cityRecord = await prisma.city.findFirst({
          where: { name: { equals: cityName } },
        });

        const slug =
          restaurantName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '') + `-${Date.now().toString().slice(-4)}`;

        restaurant = await prisma.restaurant.create({
          data: {
            name: restaurantName.trim(),
            slug,
            ownerId: user.id,
            cityName: cityName || 'Ahmedabad',
            cityId: cityRecord ? cityRecord.id : null,
            cuisineTypes: cuisineTypes || 'Multi-Cuisine',
            coverImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80',
            description: `Welcome to ${restaurantName.trim()}! Explore our freshly prepared delicacies and signature specialties.`,
          },
        });

        // Create default categories for this restaurant
        const catSpecial = await prisma.menuCategory.create({
          data: {
            restaurantId: restaurant.id,
            name: "Chef's Signature Specials",
            displayOrder: 1,
          },
        });

        const catMain = await prisma.menuCategory.create({
          data: {
            restaurantId: restaurant.id,
            name: 'Main Courses & Platters',
            displayOrder: 2,
          },
        });

        const catDiet = await prisma.menuCategory.create({
          data: {
            restaurantId: restaurant.id,
            name: 'Diet & Wellness Bites',
            displayOrder: 3,
          },
        });

        const catBeverages = await prisma.menuCategory.create({
          data: {
            restaurantId: restaurant.id,
            name: 'Refreshments & Beverages',
            displayOrder: 4,
          },
        });

        // Seed 3 starter demo items
        await prisma.menuItem.create({
          data: {
            restaurantId: restaurant.id,
            categoryId: catSpecial.id,
            name: 'Signature Special Platter',
            description: 'Chef crafted assortment of premium delicacies served with house-special dips.',
            price: 340,
            imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop',
            isVeg: true,
            isSpecial: true,
            isDiet: false,
            preparationTime: 15,
          },
        });

        await prisma.menuItem.create({
          data: {
            restaurantId: restaurant.id,
            categoryId: catDiet.id,
            name: 'Green Protein Bowl & Sprouts',
            description: 'High protein steamed legumes, avocado, bell peppers and virgin olive oil dressing.',
            price: 220,
            imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop',
            isVeg: true,
            isSpecial: false,
            isDiet: true,
            preparationTime: 10,
          },
        });

        // Seed initial tables with QR URLs
        const tablePromises = [1, 2, 3, 4, 5].map((tNum) =>
          prisma.restaurantTable.create({
            data: {
              restaurantId: restaurant.id,
              tableNumber: String(tNum),
              capacity: tNum === 5 ? 6 : 4,
              status: 'AVAILABLE',
              qrCodeUrl: `http://localhost:3000/hotel/${slug}?table=${tNum}`,
            },
          })
        );
        await Promise.all(tablePromises);
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN as any }
      );

      res.status(201).json({
        success: true,
        message: 'Registration successful',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
        },
        restaurant,
      });
    } catch (err: any) {
      console.error('Registration error:', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * User / Owner Login
   */
  public static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ success: false, message: 'Email and password are required' });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() },
        include: { restaurants: true },
      });

      if (!user) {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
        return;
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
        return;
      }

      // If user has no restaurant linked, link the first existing restaurant for demo access
      let userRestaurants = user.restaurants;
      if (userRestaurants.length === 0 && user.role === 'RESTAURANT_OWNER') {
        const demoRestaurant = await prisma.restaurant.findFirst();
        if (demoRestaurant) {
          userRestaurants = [demoRestaurant];
        }
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN as any }
      );

      res.json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          restaurants: userRestaurants,
        },
      });
    } catch (err: any) {
      console.error('Login error:', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get Current Profile
   */
  public static async getMe(req: Request, res: Response): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const token = authHeader.split(' ')[1];
      const decoded: any = jwt.verify(token, JWT_SECRET);

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          phone: true,
          createdAt: true,
          restaurants: true,
        },
      });

      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }

      res.json({ success: true, user });
    } catch (err: any) {
      res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
  }
}
