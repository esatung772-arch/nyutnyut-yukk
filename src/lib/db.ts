import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { SEED_ORDERS, SEED_PRODUCTS } from "@/data/seed";
import { DatabaseState } from "@/types/marketplace";

const IS_SERVERLESS = Boolean(
  process.env.VERCEL ||
    process.env.NETLIFY ||
    process.env.AWS_LAMBDA_FUNCTION_NAME
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "nyutnyut-yukk-data")
  : path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const CURRENT_SEED_VERSION = 5;

interface PersistedDb extends DatabaseState {
  seedVersion?: number;
}

let memoryFallback: PersistedDb | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function ensureDbFile(): Promise<DatabaseState> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw) as PersistedDb;
    if (
      parsed &&
      Array.isArray(parsed.products) &&
      Array.isArray(parsed.orders)
    ) {
      if ((parsed.seedVersion || 1) < CURRENT_SEED_VERSION) {
        const existingIds = new Set(parsed.products.map((p) => p.id));
        const missingSeeds = SEED_PRODUCTS.filter(
          (p) => !existingIds.has(p.id)
        );
        if (missingSeeds.length > 0) {
          parsed.products.push(...missingSeeds);
        }
        parsed.seedVersion = CURRENT_SEED_VERSION;
        try {
          await fs.writeFile(DB_FILE, JSON.stringify(parsed, null, 2), "utf-8");
        } catch {
          memoryFallback = parsed;
        }
      }
      return { products: parsed.products, orders: parsed.orders };
    }
  } catch {
    // Initialize fresh seed database
  }

  if (memoryFallback) {
    return {
      products: memoryFallback.products,
      orders: memoryFallback.orders,
    };
  }

  const initial: PersistedDb = {
    seedVersion: CURRENT_SEED_VERSION,
    products: [...SEED_PRODUCTS],
    orders: [...SEED_ORDERS],
  };

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
  } catch {
    memoryFallback = initial;
  }

  return { products: initial.products, orders: initial.orders };
}

export async function readDb(): Promise<DatabaseState> {
  return ensureDbFile();
}

export async function updateDb<T>(
  mutator: (db: DatabaseState) => T | Promise<T>
): Promise<T> {
  let result!: T;
  writeQueue = writeQueue.then(async () => {
    const db = await ensureDbFile();
    result = await mutator(db);
    const toPersist: PersistedDb = {
      seedVersion: CURRENT_SEED_VERSION,
      products: db.products,
      orders: db.orders,
    };
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DB_FILE, JSON.stringify(toPersist, null, 2), "utf-8");
    } catch {
      memoryFallback = toPersist;
    }
  });
  await writeQueue;
  return result;
}
