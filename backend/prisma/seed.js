"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    const cityCount = await prisma.city.count();
    if (cityCount > 0) {
        console.log('✅ Database already contains data. Skipping seed wipe to preserve existing records.');
        return;
    }
    console.log('🌱 Seeding Cities, Hotels, and Menus with Diet/Special Food...');
    // Wipe previous data
    await prisma.orderItemAddon.deleteMany({});
    await prisma.orderItem.deleteMany({});
    await prisma.payment.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.restaurantTable.deleteMany({});
    await prisma.menuItemAddon.deleteMany({});
    await prisma.menuItemVariant.deleteMany({});
    await prisma.menuItem.deleteMany({});
    await prisma.menuCategory.deleteMany({});
    await prisma.restaurant.deleteMany({});
    await prisma.city.deleteMany({});
    await prisma.user.deleteMany({});
    // 1. Create Default Users (Super Admin and Owner)
    const salt = await bcryptjs_1.default.genSalt(10);
    const passwordHash = await bcryptjs_1.default.hash('Admin@123456', salt);
    const admin = await prisma.user.create({
        data: {
            name: 'System Admin',
            email: 'admin@restaurantsaas.com',
            passwordHash,
            role: 'SUPER_ADMIN',
        },
    });
    const owner = await prisma.user.create({
        data: {
            name: 'Master Hotelier',
            email: 'owner@restaurantsaas.com',
            passwordHash,
            role: 'RESTAURANT_OWNER',
        },
    });
    // 2. Create Required Cities: Ahmedabad, Pune, Delhi, Bangalore, Rajkot, Surat
    const cityData = [
        {
            name: 'Ahmedabad',
            slug: 'ahmedabad',
            state: 'Gujarat',
            image: 'https://images.unsplash.com/photo-1609137144822-263f350c384a?w=400&h=300&fit=crop',
        },
        {
            name: 'Pune',
            slug: 'pune',
            state: 'Maharashtra',
            image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=400&h=300&fit=crop',
        },
        {
            name: 'Delhi',
            slug: 'delhi',
            state: 'Delhi NCR',
            image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400&h=300&fit=crop',
        },
        {
            name: 'Bangalore',
            slug: 'bangalore',
            state: 'Karnataka',
            image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=400&h=300&fit=crop',
        },
        {
            name: 'Rajkot',
            slug: 'rajkot',
            state: 'Gujarat',
            image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop',
        },
        {
            name: 'Surat',
            slug: 'surat',
            state: 'Gujarat',
            image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop',
        },
    ];
    const createdCities = {};
    for (const c of cityData) {
        const city = await prisma.city.create({ data: c });
        createdCities[c.name] = city;
        console.log(`📍 Created City: ${city.name}`);
    }
    // 3. Create Hotels in each City
    // HOTEL 1: The Grand Thakar (Ahmedabad)
    const h1 = await prisma.restaurant.create({
        data: {
            name: 'The Grand Thakar',
            slug: 'grand-thakar-ahmedabad',
            description: 'Legendary Gujarati Dining, Royal Thalis, Kathiyawadi Specialties, and Healthy Diet Salads.',
            logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&h=200&fit=crop',
            coverImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&h=400&fit=crop',
            phone: '+91 79 2658 1234',
            email: 'grandthakar@ahmedabad.com',
            address: 'Near Ashram Road, Navrangpura, Ahmedabad, Gujarat 380009',
            cityId: createdCities['Ahmedabad'].id,
            cityName: 'Ahmedabad',
            rating: 4.8,
            reviewCount: 340,
            cuisineTypes: 'Gujarati, Kathiyawadi, North Indian, Healthy Bowls',
            taxRate: 5.0,
            serviceChargeRate: 0.0,
            isOpen: true,
            ownerId: owner.id,
        },
    });
    const cat1_thali = await prisma.menuCategory.create({
        data: { restaurantId: h1.id, name: 'Royal Gujarati Thali', displayOrder: 1 },
    });
    const cat1_special = await prisma.menuCategory.create({
        data: { restaurantId: h1.id, name: 'Chef Special Curries', displayOrder: 2 },
    });
    const cat1_diet = await prisma.menuCategory.create({
        data: { restaurantId: h1.id, name: 'Diet & Healthy Food', displayOrder: 3 },
    });
    const cat1_drinks = await prisma.menuCategory.create({
        data: { restaurantId: h1.id, name: 'Beverages & Chaas', displayOrder: 4 },
    });
    // Food Items for Grand Thakar
    await prisma.menuItem.create({
        data: {
            restaurantId: h1.id,
            categoryId: cat1_thali.id,
            name: 'Grand Maharaja Gujarati Thali',
            description: 'Authentic 24-item royal thali featuring sweet kadhi, shaak, farsan, rotli, puran poli, dal & basundi.',
            price: 380.0,
            imageUrl: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: true, // Special Food!
            isDiet: false,
            preparationTime: 10,
            displayOrder: 1,
            variants: {
                create: [
                    { name: 'Standard Thali', price: 380.0 },
                    { name: 'VIP Unlimited Deluxe', price: 460.0 },
                ],
            },
            addons: {
                create: [
                    { name: 'Extra Pure Ghee Puran Poli (2 Pcs)', price: 60.0 },
                    { name: 'Extra Kesar Basundi Bowl', price: 50.0 },
                    { name: 'Roasted Masala Papad Basket', price: 30.0 },
                ],
            },
        },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h1.id,
            categoryId: cat1_special.id,
            name: 'Special Ringan No Olo with Bajra Rotla',
            description: 'Charcoal roasted spiced eggplant bharta served with clay-baked organic pearl millet bread and jaggery butter.',
            price: 290.0,
            imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: true, // Special Food!
            isDiet: false,
            preparationTime: 15,
            displayOrder: 1,
            addons: {
                create: [
                    { name: 'Desi Makhan (White Butter Dollop)', price: 25.0 },
                    { name: 'Garlic Lasan Chutney Cup', price: 20.0 },
                ],
            },
        },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h1.id,
            categoryId: cat1_diet.id,
            name: 'Sprouted Moong & Quinoa High-Protein Salad',
            description: 'Zero-oil organic steamed sprouted beans, tossed with crisp bell peppers, pomegranate pearls, cold-pressed lemon and roasted flaxseeds.',
            price: 220.0,
            imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: false,
            isDiet: true, // Diet Food!
            preparationTime: 10,
            displayOrder: 1,
            addons: {
                create: [
                    { name: 'Chia Seed & Almond Crunch Topping', price: 35.0 },
                    { name: 'Grilled Herb Tofu Cubes (100g)', price: 50.0 },
                ],
            },
        },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h1.id,
            categoryId: cat1_diet.id,
            name: 'Keto Avocado & Steamed Paneer Bowl',
            description: 'Fresh Haas avocado slices, gently steamed organic cottage cheese, baby spinach, pink Himalayan salt and olive oil dressing (under 280 calories).',
            price: 260.0,
            imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: false,
            isDiet: true, // Diet Food!
            preparationTime: 12,
            displayOrder: 2,
        },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h1.id,
            categoryId: cat1_drinks.id,
            name: 'Mint Masala Buttermilk (Chaas)',
            description: 'Traditional churned spiced probiotic yogurt drink infused with fresh mint and roasted cumin.',
            price: 45.0,
            imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: false,
            isDiet: true, // Probiotic Diet friendly
            preparationTime: 5,
            displayOrder: 1,
        },
    });
    // HOTEL 2: Vaishali Cafe & Diner (Pune)
    const h2 = await prisma.restaurant.create({
        data: {
            name: 'Vaishali Cafe & Diner',
            slug: 'vaishali-cafe-pune',
            description: 'Iconic Pune landmark famous for crisp Special Butter Masala Dosa, Sev Batata Puri and Filter Coffee.',
            logo: 'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=200&h=200&fit=crop',
            coverImage: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1000&h=400&fit=crop',
            phone: '+91 20 2553 4567',
            email: 'vaishali@pune.com',
            address: 'FC Road, Deccan Gymkhana, Pune, Maharashtra 411004',
            cityId: createdCities['Pune'].id,
            cityName: 'Pune',
            rating: 4.9,
            reviewCount: 520,
            cuisineTypes: 'South Indian, Street Food, Filter Coffee, Healthy Oats',
            taxRate: 5.0,
            serviceChargeRate: 0.0,
            isOpen: true,
            ownerId: owner.id,
        },
    });
    const cat2_dosa = await prisma.menuCategory.create({
        data: { restaurantId: h2.id, name: 'Legendary Dosas & Uttapam', displayOrder: 1 },
    });
    const cat2_diet = await prisma.menuCategory.create({
        data: { restaurantId: h2.id, name: 'Healthy Diet Bites', displayOrder: 2 },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h2.id,
            categoryId: cat2_dosa.id,
            name: 'Special Mysore Cheese Butter Dosa',
            description: 'Crisp golden crepe smeared with spicy red Mysore chutney, loaded with grated Amul cheese and served with unlimited sambar.',
            price: 195.0,
            imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: true, // Special Food!
            isDiet: false,
            preparationTime: 10,
            displayOrder: 1,
            addons: {
                create: [
                    { name: 'Extra Cheddar Cheese Burst', price: 40.0 },
                    { name: 'Extra Coconut & Tomato Chutney Duo', price: 20.0 },
                ],
            },
        },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h2.id,
            categoryId: cat2_diet.id,
            name: 'Steamed Ragi Oats Idli with Sambar',
            description: 'Fiber-rich finger millet (Ragi) and rolled oats batter steamed to fluffy cakes with zero oil. High fiber & diabetic friendly.',
            price: 130.0,
            imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: false,
            isDiet: true, // Diet Food!
            preparationTime: 8,
            displayOrder: 1,
        },
    });
    // HOTEL 3: Karim's Royal Dining (Delhi)
    const h3 = await prisma.restaurant.create({
        data: {
            name: "Karim's Royal Dining",
            slug: 'karims-delhi',
            description: 'Centuries of royal Mughlai heritage, tender mutton seekh kebabs, rich butter chicken and fragrant dum biryani.',
            logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&h=200&fit=crop',
            coverImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&h=400&fit=crop',
            phone: '+91 11 2326 9876',
            email: 'karims@delhi.com',
            address: 'Gali Kababian, Jama Masjid, Old Delhi, Delhi 110006',
            cityId: createdCities['Delhi'].id,
            cityName: 'Delhi',
            rating: 4.7,
            reviewCount: 480,
            cuisineTypes: 'Mughlai, North Indian, Kebabs, Biryani',
            taxRate: 5.0,
            serviceChargeRate: 0.0,
            isOpen: true,
            ownerId: owner.id,
        },
    });
    const cat3_kebabs = await prisma.menuCategory.create({
        data: { restaurantId: h3.id, name: 'Royal Tandoor & Kebabs', displayOrder: 1 },
    });
    const cat3_mains = await prisma.menuCategory.create({
        data: { restaurantId: h3.id, name: 'Mughlai Curries', displayOrder: 2 },
    });
    const cat3_diet = await prisma.menuCategory.create({
        data: { restaurantId: h3.id, name: 'High Protein Diet Grills', displayOrder: 3 },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h3.id,
            categoryId: cat3_kebabs.id,
            name: 'Mutton Seekh Kebab Shahi',
            description: 'Finely minced spiced lamb skewered on iron rods and flame roasted in charcoal pit. Juicy and aromatic.',
            price: 360.0,
            imageUrl: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=600&h=400&fit=crop',
            isVeg: false,
            isAvailable: true,
            isSpecial: true, // Special Food!
            isDiet: false,
            preparationTime: 18,
            displayOrder: 1,
            variants: {
                create: [
                    { name: 'Half (2 Skewers)', price: 360.0 },
                    { name: 'Full Platter (4 Skewers)', price: 650.0 },
                ],
            },
            addons: {
                create: [
                    { name: 'Rumali Roti (2 Pcs)', price: 40.0 },
                    { name: 'Mint Yogurt Dip Bowl', price: 25.0 },
                ],
            },
        },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h3.id,
            categoryId: cat3_diet.id,
            name: 'Charcoal Grilled Lemon Herb Chicken Breast',
            description: 'Skinless boneless chicken breast marinated in crushed black pepper, fresh oregano, and olive oil with zero butter. 38g protein.',
            price: 310.0,
            imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=400&fit=crop',
            isVeg: false,
            isAvailable: true,
            isSpecial: false,
            isDiet: true, // Diet Food!
            preparationTime: 15,
            displayOrder: 1,
        },
    });
    // HOTEL 4: Spice Symphony Bistro (Bangalore)
    const h4 = await prisma.restaurant.create({
        data: {
            name: 'Spice Symphony Bistro',
            slug: 'spice-symphony-bangalore',
            description: 'Trendy culinary destination with artisan hand-tossed breads, Awadhi biryanis, gourmet burgers & detox smoothies.',
            logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&h=200&fit=crop',
            coverImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&h=400&fit=crop',
            phone: '+91 80 4123 7890',
            email: 'contact@spicesymphony.com',
            address: 'Indiranagar 100ft Road, Bengaluru, Karnataka 560038',
            cityId: createdCities['Bangalore'].id,
            cityName: 'Bangalore',
            rating: 4.8,
            reviewCount: 390,
            cuisineTypes: 'Modern Indian, Continental, Biryani, Healthy Bowls',
            taxRate: 5.0,
            serviceChargeRate: 0.0,
            isOpen: true,
            ownerId: owner.id,
        },
    });
    const cat4_special = await prisma.menuCategory.create({
        data: { restaurantId: h4.id, name: 'Chef Signature Specials', displayOrder: 1 },
    });
    const cat4_diet = await prisma.menuCategory.create({
        data: { restaurantId: h4.id, name: 'Wellness & Diet Salads', displayOrder: 2 },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h4.id,
            categoryId: cat4_special.id,
            name: 'Awadhi Dum Murgh Biryani',
            description: 'Long-grain aged basmati rice cooked on slow flame (dum) with tender marinated chicken and saffron potli broth.',
            price: 395.0,
            imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&h=400&fit=crop',
            isVeg: false,
            isAvailable: true,
            isSpecial: true, // Special Food!
            isDiet: false,
            preparationTime: 20,
            displayOrder: 1,
            variants: {
                create: [
                    { name: 'Regular Pot', price: 395.0 },
                    { name: 'Family Handi', price: 740.0 },
                ],
            },
            addons: {
                create: [
                    { name: 'Boondi Raita Bowl', price: 40.0 },
                    { name: 'Mirchi Ka Salan', price: 45.0 },
                ],
            },
        },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h4.id,
            categoryId: cat4_diet.id,
            name: 'Greek Feta & Roasted Walnut Bowl',
            description: 'Organic baby arugula, cucumber ribbons, kalamata olives, Greek feta cheese and honey balsamic vinaigrette (Keto compliant).',
            price: 280.0,
            imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: false,
            isDiet: true, // Diet Food!
            preparationTime: 10,
            displayOrder: 1,
        },
    });
    // HOTEL 5: Kathiyawadi Rasthal (Rajkot)
    const h5 = await prisma.restaurant.create({
        data: {
            name: 'Kathiyawadi Rasthal',
            slug: 'kathiyawadi-rasthal-rajkot',
            description: 'Authentic Saurashtra Kathiyawadi dining with Lasaniya Bataka, Sev Tameta, Bajra No Rotlo, and pure desi ghee khichdi.',
            logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&h=200&fit=crop',
            coverImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&h=400&fit=crop',
            phone: '+91 281 245 8899',
            email: 'rasthal@rajkot.com',
            address: 'Kalawad Road, Near KKV Hall, Rajkot, Gujarat 360005',
            cityId: createdCities['Rajkot'].id,
            cityName: 'Rajkot',
            rating: 4.9,
            reviewCount: 310,
            cuisineTypes: 'Kathiyawadi, Gujarati Thali, Healthy Millet Meals',
            taxRate: 5.0,
            serviceChargeRate: 0.0,
            isOpen: true,
            ownerId: owner.id,
        },
    });
    const cat5_mains = await prisma.menuCategory.create({
        data: { restaurantId: h5.id, name: 'Kathiyawadi Special Shaak', displayOrder: 1 },
    });
    const cat5_diet = await prisma.menuCategory.create({
        data: { restaurantId: h5.id, name: 'Wholesome Millet Diet', displayOrder: 2 },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h5.id,
            categoryId: cat5_mains.id,
            name: 'Lasaniya Bataka with Kadhi Khichdi',
            description: 'Fiery garlic baby potatoes stewed in red chilli gravy, served alongside melt-in-mouth moong dal khichdi.',
            price: 240.0,
            imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: true, // Special Food!
            isDiet: false,
            preparationTime: 12,
            displayOrder: 1,
            addons: {
                create: [
                    { name: 'Kubo (Garlic Chutney Dip)', price: 20.0 },
                    { name: 'Gor & Ghee (Jaggery Butter Bowl)', price: 30.0 },
                ],
            },
        },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h5.id,
            categoryId: cat5_diet.id,
            name: 'Organic Jowar Roti with Steamed Methi Shaak',
            description: 'Sorghum flatbread kneaded without oil, served with bitter-sweet fresh fenugreek greens cooked in mild steamed spices (Gluten-free diet).',
            price: 180.0,
            imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: false,
            isDiet: true, // Diet Food!
            preparationTime: 10,
            displayOrder: 1,
        },
    });
    // HOTEL 6: Sasumaa Gujarati Thali (Surat)
    const h6 = await prisma.restaurant.create({
        data: {
            name: 'Sasumaa Gujarati Thali',
            slug: 'sasumaa-surat',
            description: 'Famous Surti dining experience: Surti Undhiyu, Locho, Khaman, fresh seasonal fruit shrikhand & healthy detox chaas.',
            logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&h=200&fit=crop',
            coverImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&h=400&fit=crop',
            phone: '+91 261 247 1122',
            email: 'sasumaa@surat.com',
            address: 'Ring Road, Near Majura Gate, Surat, Gujarat 395002',
            cityId: createdCities['Surat'].id,
            cityName: 'Surat',
            rating: 4.8,
            reviewCount: 420,
            cuisineTypes: 'Surti Gujarati, Farsan, Special Thali, Low-Calorie Bowls',
            taxRate: 5.0,
            serviceChargeRate: 0.0,
            isOpen: true,
            ownerId: owner.id,
        },
    });
    const cat6_thali = await prisma.menuCategory.create({
        data: { restaurantId: h6.id, name: 'Surti Specialties', displayOrder: 1 },
    });
    const cat6_diet = await prisma.menuCategory.create({
        data: { restaurantId: h6.id, name: 'Diet & Detox Meals', displayOrder: 2 },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h6.id,
            categoryId: cat6_thali.id,
            name: 'Authentic Surti Undhiyu Platter',
            description: 'Slow-simmered winter delicacy with muthia, baby brinjals, purple yam, and surti papdi beans with jalebi.',
            price: 320.0,
            imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: true, // Special Food!
            isDiet: false,
            preparationTime: 12,
            displayOrder: 1,
            addons: {
                create: [
                    { name: 'Extra Surti Farsan Locho Plate', price: 45.0 },
                    { name: 'Crispy Puri Basket (4 Pcs)', price: 30.0 },
                ],
            },
        },
    });
    await prisma.menuItem.create({
        data: {
            restaurantId: h6.id,
            categoryId: cat6_diet.id,
            name: 'Steamed Protein Khaman Dhokla (Zero Oil)',
            description: 'Gram flour batter naturally fermented and steam cooked, tempered with fresh coriander and green chillies without sugar syrup.',
            price: 120.0,
            imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&h=400&fit=crop',
            isVeg: true,
            isAvailable: true,
            isSpecial: false,
            isDiet: true, // Diet Food!
            preparationTime: 8,
            displayOrder: 1,
        },
    });
    // Create tables for all 6 hotels
    const allHotels = [h1, h2, h3, h4, h5, h6];
    for (const h of allHotels) {
        for (let t = 1; t <= 5; t++) {
            await prisma.restaurantTable.create({
                data: {
                    restaurantId: h.id,
                    tableNumber: `${t}`,
                    capacity: 4,
                    status: 'AVAILABLE',
                    qrCodeUrl: `http://localhost:3000/hotel/${h.slug}?table=${t}`,
                },
            });
        }
    }
    console.log('✅ Seeding completed with 6 Cities, 6 Hotels, and Menus with Diet/Special Food!');
}
main()
    .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
