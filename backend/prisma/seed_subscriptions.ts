import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Subscription Plans...');

  const plans = [
    {
      name: 'Basic Plan',
      slug: 'basic',
      price: 149,
      billingCycle: 'MONTHLY',
      maxTables: 10,
      hasAnalytics: false,
      isPopular: false,
      description: 'Ideal for small cafes and eateries starting with digital QR ordering.',
      features: 'Up to 10 QR Tables,Digital QR Menu,Menu & Category Management,Table QR Generation,Basic Order Tracking,Standard Support',
    },
    {
      name: 'Plus Plan',
      slug: 'plus',
      price: 269,
      billingCycle: 'MONTHLY',
      maxTables: 30,
      hasAnalytics: false,
      isPopular: true,
      description: 'Perfect for growing restaurants needing expanded capacity and addons.',
      features: 'Up to 30 QR Tables,Digital QR Menu,Food Addons & Portion Variants,Chef Specials & Diet Badges,Table QR Code Download & Print,Priority Support',
    },
    {
      name: 'Pro Plan',
      slug: 'pro',
      price: 439,
      billingCycle: 'MONTHLY',
      maxTables: null, // Unlimited tables!
      hasAnalytics: true, // Smart Analytics Dashboard!
      isPopular: false,
      description: 'Complete enterprise dining suite with unlimited tables & AI-powered smart analytics.',
      features: 'Unlimited QR Tables,Smart Analytics Dashboard,Monthly Profit & Revenue Insights,Best-Selling Dishes Ranking,Unlimited Menu Items & Categories,Custom Table Layouts,24/7 Dedicated Support',
    },
  ];

  for (const p of plans) {
    await prisma.plan.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
    console.log(`Plan upserted: ${p.name} (₹${p.price})`);
  }

  // Assign demo subscriptions and generate realistic monthly analytics data
  const restaurants = await prisma.restaurant.findMany({
    include: {
      menuItems: true,
      tables: true,
      subscriptions: true,
    },
  });

  // Clear old demo orders to re-seed realistic varied monthly numbers
  await prisma.orderItemAddon.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.order.deleteMany();

  const proPlan = await prisma.plan.findUnique({ where: { slug: 'pro' } });
  const plusPlan = await prisma.plan.findUnique({ where: { slug: 'plus' } });

  if (proPlan && plusPlan) {
    for (const r of restaurants) {
      if (r.subscriptions.length === 0) {
        if (r.slug.includes('grand-thakar') || r.slug.includes('vaishali')) {
          await prisma.subscription.create({
            data: {
              restaurantId: r.id,
              planId: proPlan.id,
              status: 'ACTIVE',
              amount: proPlan.price,
              startDate: new Date(),
              endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              paymentMethod: 'SIMULATED',
              paymentId: `SIM_PRO_${Date.now()}`,
            },
          });
          console.log(`Assigned Pro Plan to ${r.name}`);
        }
      }

      if (r.menuItems.length > 0) {
        console.log(`Generating varied monthly orders for ${r.name}...`);
        // Months with distinct realistic order counts & values for graph peaks and valleys!
        const monthsConfig = [
          { monthOffset: 4, name: 'July', repeatCount: 14, multiplier: 1.0 },
          { monthOffset: 3, name: 'August', repeatCount: 22, multiplier: 1.2 },
          { monthOffset: 2, name: 'September', repeatCount: 18, multiplier: 1.1 },
          { monthOffset: 1, name: 'October', repeatCount: 30, multiplier: 1.5 }, // Festive Diwali peak!
          { monthOffset: 0, name: 'November', repeatCount: 38, multiplier: 1.8 }, // All-time Highest Profit Month!
        ];

        for (const m of monthsConfig) {
          const targetDate = new Date();
          targetDate.setMonth(targetDate.getMonth() - m.monthOffset);

          for (let i = 1; i <= m.repeatCount; i++) {
            const orderDate = new Date(targetDate);
            orderDate.setDate(Math.min(28, (i * 2) % 28 + 1));
            orderDate.setHours(11 + (i % 11), (i * 9) % 60);

            // Bias sales towards popular dishes
            const item1 = r.menuItems[0]; // Most popular signature dish
            const item2 = r.menuItems[i % r.menuItems.length];
            const qty1 = 1 + (i % 3);
            const qty2 = 1 + (i % 2);

            const subtotal = Math.round((item1.price * qty1 + (item2 ? item2.price * qty2 : 0)) * m.multiplier * 0.85);
            const tax = Math.round(subtotal * 0.05);
            const total = subtotal + tax;

            await prisma.order.create({
              data: {
                orderNumber: `ORD-${m.name.slice(0, 3).toUpperCase()}-${1000 + i}`,
                restaurantId: r.id,
                customerName: `Dining Guest #${i}`,
                status: 'COMPLETED',
                paymentStatus: 'PAID',
                paymentMethod: i % 2 === 0 ? 'ONLINE_RAZORPAY' : 'CASH',
                subtotal,
                taxAmount: tax,
                totalAmount: total,
                createdAt: orderDate,
                updatedAt: orderDate,
                items: {
                  create: [
                    {
                      menuItemId: item1.id,
                      quantity: qty1,
                      unitPrice: item1.price,
                      totalPrice: item1.price * qty1,
                    },
                    ...(item2 && item2.id !== item1.id
                      ? [
                          {
                            menuItemId: item2.id,
                            quantity: qty2,
                            unitPrice: item2.price,
                            totalPrice: item2.price * qty2,
                          },
                        ]
                      : []),
                  ],
                },
              },
            });
          }
        }
      }
    }
  }

  console.log('Subscription plans & monthly order analytics data seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
