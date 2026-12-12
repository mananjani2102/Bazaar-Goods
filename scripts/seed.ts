import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectToDatabase } from '../src/lib/mongodb';
import { Product, User } from '../src/models';
import type { ProductVariant } from '../src/types';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

interface RawSeedProduct {
  sourceId: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
}

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. Set it in .env.local before running npm run seed.`
    );
  }
  return value;
}

function readSeedProducts(): RawSeedProduct[] {
  const filePath = path.resolve(process.cwd(), 'data', 'product.json');
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed: unknown = JSON.parse(raw);

  if (!Array.isArray(parsed)) {
    throw new Error('data/product.json must contain a JSON array of products.');
  }

  return parsed as RawSeedProduct[];
}

async function seed(): Promise<void> {
  const adminName = getRequiredEnv('SEED_ADMIN_NAME');
  const adminEmail = getRequiredEnv('SEED_ADMIN_EMAIL').toLowerCase();
  const adminPassword = getRequiredEnv('SEED_ADMIN_PASSWORD');

  await connectToDatabase();

  const products = readSeedProducts();

  let insertedProducts = 0;
  let updatedProducts = 0;

  for (const item of products) {
    if (!item.sourceId) {
      throw new Error(`Product "${item.name}" is missing a sourceId.`);
    }

    const result = await Product.updateOne(
      { sourceId: item.sourceId },
      {
        $set: {
          sourceId: item.sourceId,
          name: item.name,
          description: item.description,
          price: item.price,
          category: item.category,
          subCategory: item.subCategory,
          brand: item.brand,
          images: Array.isArray(item.images) ? item.images : [],
          variants: Array.isArray(item.variants) ? item.variants : [],
        },
        $setOnInsert: {
          stock: item.stock,
          rating: 0,
          numReviews: 0,
          isActive: true,
        },
      },
      { upsert: true }
    );

    if (result.upsertedCount > 0) {
      insertedProducts += 1;
    } else if (result.modifiedCount > 0) {
      updatedProducts += 1;
    }
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  await User.updateOne(
    { email: adminEmail },
    {
      $set: {
        name: adminName,
        email: adminEmail,
        password: hashedPassword,
        role: 'ADMIN',
      },
    },
    { upsert: true }
  );

  const [totalProducts, totalAdmins] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments({ role: 'ADMIN' }),
  ]);

  process.stdout.write(
    `Seed complete: ${insertedProducts} products inserted, ${updatedProducts} products updated. Total products: ${totalProducts}. Total admins: ${totalAdmins}.\n`
  );
}

seed()
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Seed failed: ${message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });
