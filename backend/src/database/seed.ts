import "dotenv/config"
import bcrypt from "bcryptjs"
import { prisma } from "../lib/prisma.js"

const categories = [
    { key: "appetizers", label: "Appetizers" },
    { key: "salads", label: "Salads" },
    { key: "lunch-favorites", label: "Lunch favorites" },
];

const foods = [
    {
        name: "Finger food",
        price: 12.99,
        description: "Fluffy pancakes stacked with fruits, cream, syrup, and powdered sugar.",
        image: "/images/sunshine-1.png",
        category: "appetizers",
    },
    {
        name: "Cranberry Brie Bites",
        price: 12.99,
        description: "Fluffy pancakes stacked with fruits, cream, syrup, and powdered sugar.",
        image: "/images/sunshine-2.png",
        category: "appetizers",
    },
    {
        name: "Sunshine Stackers",
        price: 12.99,
        description: "Fluffy pancakes stacked with fruits, cream, syrup, and powdered sugar.",
        image: "/images/sunshine-3.png",
        category: "appetizers",
    },
    {
        name: "Brie Crostini Appetizer",
        price: 12.99,
        description: "Fluffy pancakes stacked with fruits, cream, syrup, and powdered sugar.",
        image: "/images/sunshine-2.png",
        category: "appetizers",
    },
    {
        name: "Grilled chicken",
        price: 12.99,
        description: "Fluffy pancakes stacked with fruits, cream, syrup, and powdered sugar.",
        image: "/images/sunshine-3.png",
        category: "appetizers",
    },
    {
        name: "Grilled Chicken cobb salad",
        price: 12.99,
        description: "Fluffy pancakes stacked with fruits, cream, syrup, and powdered sugar.",
        image: "/images/sunshine-1.png",
        category: "salads",
    },
    {
        name: "Burrata Caprese",
        price: 12.99,
        description: "Fluffy pancakes stacked with fruits, cream, syrup, and powdered sugar.",
        image: "/images/sunshine-2.png",
        category: "salads",
    },
    {
        name: "Beetroot and orange salad",
        price: 12.99,
        description: "Fluffy pancakes stacked with fruits, cream, syrup, and powdered sugar.",
        image: "/images/sunshine-3.png",
        category: "salads",
    },
    {
        name: "Sunshine Stackers",
        price: 12.99,
        description: "Fluffy pancakes stacked with fruits, cream, syrup, and powdered sugar.",
        image: "/images/sunshine-1.png",
        category: "lunch-favorites",
    },
    {
        name: "Family Combo",
        price: 22.99,
        description: "A hearty platter of mixed favourites.",
        image: "/images/sunshine-2.png",
        category: "lunch-favorites",
    },
];

async function seed() {
    for (const category of categories) {
        await prisma.category.upsert({
            where: { key: category.key },
            update: category,
            create: category,
        });
    }
    console.log(`Seeded ${categories.length} categories`);

    await prisma.food.deleteMany({});
    await prisma.food.createMany({ data: foods });
    console.log(`Seeded ${foods.length} foods`);

    const adminEmail = "admin@nomnom.com";
    const adminPassword = "Admin1234!";
    const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!existingAdmin) {
        const passwordHash = await bcrypt.hash(adminPassword, 10);
        await prisma.user.create({
            data: {
                name: "NomNom Admin",
                email: adminEmail,
                passwordHash,
                role: "admin",
            },
        });
        console.log(`Seeded admin user: ${adminEmail} / ${adminPassword}`);
    } else {
        console.log(`Admin user already exists: ${adminEmail}`);
    }
}

seed()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
