import { type User, type InsertUser, type AppVersion, INITIAL_VERSIONS } from "@shared/schema";
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private versions: Map<string, AppVersion>;

  constructor() {
    this.users = new Map();
    this.versions = new Map();
    for (const v of INITIAL_VERSIONS) {
      this.versions.set(v.id, { ...v });
    }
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

  async getVersions(): Promise<AppVersion[]> {
    return Array.from(this.versions.values());
  }

  async getVersion(id: string): Promise<AppVersion | undefined> {
    return this.versions.get(id);
  }

  async createVersion(version: AppVersion): Promise<AppVersion> {
    this.versions.set(version.id, { ...version });
    return version;
  }

  async updateVersion(id: string, updates: Partial<AppVersion>): Promise<AppVersion | undefined> {
    const existing = this.versions.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.versions.set(id, updated);
    return updated;
  }

  async resetVersions(): Promise<AppVersion[]> {
    this.versions.clear();
    for (const v of INITIAL_VERSIONS) {
      this.versions.set(v.id, { ...v });
    }
    return Array.from(this.versions.values());
  }
}

export const storage = new MemStorage();
