import "dotenv/config";
import { newId, query, queryOne } from "./db";

const seedProducts = [
  {
    name: "Fresh Tomatoes",
    price: 45,
    unit: "kg",
    location: "Punjab, India",
    image:
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&h=300&fit=crop",
    farmerName: "Rajesh Kumar",
  },
  {
    name: "Organic Wheat",
    price: 32,
    unit: "kg",
    location: "Haryana, India",
    image:
      "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&h=300&fit=crop",
    farmerName: "Sunita Devi",
  },
  {
    name: "Fresh Mangoes",
    price: 120,
    unit: "kg",
    location: "Maharashtra, India",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&h=300&fit=crop",
    farmerName: "Amit Patel",
  },
  {
    name: "Green Vegetables Mix",
    price: 60,
    unit: "kg",
    location: "Karnataka, India",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop",
    farmerName: "Lakshmi Nair",
  },
  {
    name: "Basmati Rice",
    price: 85,
    unit: "kg",
    location: "Uttar Pradesh, India",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=300&fit=crop",
    farmerName: "Vikram Singh",
  },
  {
    name: "Fresh Strawberries",
    price: 150,
    unit: "kg",
    location: "Himachal Pradesh, India",
    image:
      "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&h=300&fit=crop",
    farmerName: "Priya Sharma",
  },
];

async function seed() {
  try {
    const result = await queryOne<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM products`
    );

    const count = Number(result?.count ?? 0);

    if (count > 0) {
      console.log(
        `Database already has ${count} products — skipping seed.`
      );
      return;
    }

    for (const p of seedProducts) {
      await query(
        `INSERT INTO products
          (
            "id",
            "name",
            "price",
            "unit",
            "location",
            "image",
            "farmerName"
          )
         VALUES
          ($1, $2, $3, $4, $5, $6, $7)`,
        [
          newId(),
          p.name,
          p.price,
          p.unit,
          p.location,
          p.image,
          p.farmerName,
        ]
      );
    }

    console.log(
      `Seeded ${seedProducts.length} products.`
    );
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
}

seed();