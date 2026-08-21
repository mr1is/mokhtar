import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, portfolioSettings, users } from "../drizzle/schema";
import { defaultPortfolioContent, type PortfolioContent } from "../shared/portfolioContent";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getPortfolioContent(): Promise<PortfolioContent | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(portfolioSettings).where(eq(portfolioSettings.id, 1)).limit(1);
  if (!result[0]) return undefined;
  const saved = JSON.parse(result[0].content) as Partial<PortfolioContent>;
  return {
    ...defaultPortfolioContent,
    ...saved,
    profile: { ...defaultPortfolioContent.profile, ...saved.profile },
    about: { ...defaultPortfolioContent.about, ...saved.about },
    project: { ...defaultPortfolioContent.project, ...saved.project },
    skills: { ...defaultPortfolioContent.skills, ...saved.skills },
    contact: { ...defaultPortfolioContent.contact, ...saved.contact },
    links: { ...defaultPortfolioContent.links, ...saved.links },
    certificates: saved.certificates ?? defaultPortfolioContent.certificates,
    resume: saved.resume ?? defaultPortfolioContent.resume,
    customFields: saved.customFields ?? defaultPortfolioContent.customFields,
  };
}

export async function savePortfolioContent(content: PortfolioContent): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حالياً.");
  await db.insert(portfolioSettings).values({ id: 1, content: JSON.stringify(content) }).onDuplicateKeyUpdate({ set: { content: JSON.stringify(content), updatedAt: new Date() } });
}
