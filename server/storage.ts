import { type User, type InsertUser, type AppVersion, appVersions, INITIAL_VERSIONS } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getVersions(): Promise<AppVersion[]>;
  getVersion(id: string): Promise<AppVersion | undefined>;
  createVersion(version: AppVersion): Promise<AppVersion>;
  updateVersion(id: string, updates: Partial<AppVersion>): Promise<AppVersion | undefined>;
  resetVersions(): Promise<AppVersion[]>;
}

export class DbStorage implements IStorage {
  private users: Map<string, User>;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  private rowToAppVersion(row: typeof appVersions.$inferSelect): AppVersion {
    return {
      id: row.id,
      number: row.number,
      status: row.status as AppVersion["status"],
      isCurrentBaseline: row.isCurrentBaseline,
      createdDate: row.createdDate,
      lastUpdatedDate: row.lastUpdatedDate,
      description: row.description,
      implementationNote: row.implementationNote,
      changes: row.changes,
      developmentRelevance: row.developmentRelevance,
      archived: row.archived,
    };
  }

  async getVersions(): Promise<AppVersion[]> {
    const rows = await db.select().from(appVersions);
    if (rows.length === 0) {
      await this.seedInitialVersions();
      const seeded = await db.select().from(appVersions);
      return seeded.map((r) => this.rowToAppVersion(r));
    }
    return rows.map((r) => this.rowToAppVersion(r));
  }

  async getVersion(id: string): Promise<AppVersion | undefined> {
    const rows = await db.select().from(appVersions).where(eq(appVersions.id, id));
    return rows[0] ? this.rowToAppVersion(rows[0]) : undefined;
  }

  async createVersion(version: AppVersion): Promise<AppVersion> {
    await db.insert(appVersions).values({
      id: version.id,
      number: version.number,
      status: version.status,
      isCurrentBaseline: version.isCurrentBaseline,
      createdDate: version.createdDate,
      lastUpdatedDate: version.lastUpdatedDate,
      description: version.description,
      implementationNote: version.implementationNote,
      changes: version.changes,
      developmentRelevance: version.developmentRelevance,
      archived: version.archived,
    });
    return version;
  }

  async updateVersion(id: string, updates: Partial<AppVersion>): Promise<AppVersion | undefined> {
    const existing = await this.getVersion(id);
    if (!existing) return undefined;
    const merged = { ...existing, ...updates };
    await db.update(appVersions).set({
      number: merged.number,
      status: merged.status,
      isCurrentBaseline: merged.isCurrentBaseline,
      createdDate: merged.createdDate,
      lastUpdatedDate: merged.lastUpdatedDate,
      description: merged.description,
      implementationNote: merged.implementationNote,
      changes: merged.changes,
      developmentRelevance: merged.developmentRelevance,
      archived: merged.archived,
    }).where(eq(appVersions.id, id));
    return merged;
  }

  async resetVersions(): Promise<AppVersion[]> {
    await db.delete(appVersions);
    await this.seedInitialVersions();
    const rows = await db.select().from(appVersions);
    return rows.map((r) => this.rowToAppVersion(r));
  }

  private async seedInitialVersions(): Promise<void> {
    await db.insert(appVersions).values(
      INITIAL_VERSIONS.map((v) => ({
        id: v.id,
        number: v.number,
        status: v.status,
        isCurrentBaseline: v.isCurrentBaseline,
        createdDate: v.createdDate,
        lastUpdatedDate: v.lastUpdatedDate,
        description: v.description,
        implementationNote: v.implementationNote,
        changes: v.changes,
        developmentRelevance: v.developmentRelevance,
        archived: v.archived,
      }))
    );
  }
}

export const storage = new DbStorage();
