import { 
  type User, type InsertUser,
  type BotConfig, type InsertBotConfig,
  type TelegramUser, type InsertTelegramUser,
  type Channel, type InsertChannel,
  type MediaFile, type InsertMediaFile,
  type Message, type InsertMessage,
  type Automation, type InsertAutomation,
  type ActivityLog, type InsertActivityLog
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Bot Config
  getBotConfig(): Promise<BotConfig | undefined>;
  createBotConfig(config: InsertBotConfig): Promise<BotConfig>;
  updateBotConfig(id: string, config: Partial<BotConfig>): Promise<BotConfig | undefined>;

  // Telegram Users
  getTelegramUsers(): Promise<TelegramUser[]>;
  getTelegramUser(id: string): Promise<TelegramUser | undefined>;
  getTelegramUserByTelegramId(telegramId: string): Promise<TelegramUser | undefined>;
  createTelegramUser(user: InsertTelegramUser): Promise<TelegramUser>;
  updateTelegramUser(id: string, user: Partial<TelegramUser>): Promise<TelegramUser | undefined>;

  // Channels
  getChannels(): Promise<Channel[]>;
  getChannel(id: string): Promise<Channel | undefined>;
  createChannel(channel: InsertChannel): Promise<Channel>;

  // Media Files
  getMediaFiles(): Promise<MediaFile[]>;
  getMediaFile(id: string): Promise<MediaFile | undefined>;
  createMediaFile(file: InsertMediaFile): Promise<MediaFile>;
  deleteMediaFile(id: string): Promise<boolean>;

  // Messages
  getMessages(): Promise<Message[]>;
  getMessage(id: string): Promise<Message | undefined>;
  createMessage(message: InsertMessage): Promise<Message>;
  updateMessage(id: string, message: Partial<Message>): Promise<Message | undefined>;

  // Automations
  getAutomations(): Promise<Automation[]>;
  getAutomation(id: string): Promise<Automation | undefined>;
  createAutomation(automation: InsertAutomation): Promise<Automation>;
  updateAutomation(id: string, automation: Partial<Automation>): Promise<Automation | undefined>;
  deleteAutomation(id: string): Promise<boolean>;

  // Activity Logs
  getActivityLogs(): Promise<ActivityLog[]>;
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;

  // Stats
  getStats(): Promise<{
    activeUsers: number;
    channels: number;
    messagesSent: number;
    automations: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private botConfigs: Map<string, BotConfig> = new Map();
  private telegramUsers: Map<string, TelegramUser> = new Map();
  private channels: Map<string, Channel> = new Map();
  private mediaFiles: Map<string, MediaFile> = new Map();
  private messages: Map<string, Message> = new Map();
  private automations: Map<string, Automation> = new Map();
  private activityLogs: Map<string, ActivityLog> = new Map();

  constructor() {
    // Initialize with default admin user
    const adminId = randomUUID();
    const admin: User = {
      id: adminId,
      username: "Shadow69",
      password: "Shadow69"
    };
    this.users.set(adminId, admin);
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Bot Config
  async getBotConfig(): Promise<BotConfig | undefined> {
    return Array.from(this.botConfigs.values())[0];
  }

  async createBotConfig(insertConfig: InsertBotConfig): Promise<BotConfig> {
    // Clear any existing bot configs (only one active config allowed)
    this.botConfigs.clear();
    
    const id = randomUUID();
    const config: BotConfig = { 
      ...insertConfig, 
      id, 
      isConnected: true, // Set to true since validation happens before this call
      settings: insertConfig.settings || {}
    };
    this.botConfigs.set(id, config);
    return config;
  }

  async updateBotConfig(id: string, updateConfig: Partial<BotConfig>): Promise<BotConfig | undefined> {
    const config = this.botConfigs.get(id);
    if (!config) return undefined;
    
    const updated = { ...config, ...updateConfig };
    this.botConfigs.set(id, updated);
    return updated;
  }

  // Telegram Users
  async getTelegramUsers(): Promise<TelegramUser[]> {
    return Array.from(this.telegramUsers.values());
  }

  async getTelegramUser(id: string): Promise<TelegramUser | undefined> {
    return this.telegramUsers.get(id);
  }

  async getTelegramUserByTelegramId(telegramId: string): Promise<TelegramUser | undefined> {
    return Array.from(this.telegramUsers.values()).find(user => user.telegramId === telegramId);
  }

  async createTelegramUser(insertUser: InsertTelegramUser): Promise<TelegramUser> {
    const id = randomUUID();
    const user: TelegramUser = { 
      ...insertUser, 
      id, 
      status: insertUser.status || "active",
      permissions: insertUser.permissions || "user",
      lastActive: new Date()
    };
    this.telegramUsers.set(id, user);
    return user;
  }

  async updateTelegramUser(id: string, updateUser: Partial<TelegramUser>): Promise<TelegramUser | undefined> {
    const user = this.telegramUsers.get(id);
    if (!user) return undefined;
    
    const updated = { ...user, ...updateUser };
    this.telegramUsers.set(id, updated);
    return updated;
  }

  // Channels
  async getChannels(): Promise<Channel[]> {
    return Array.from(this.channels.values());
  }

  async getChannel(id: string): Promise<Channel | undefined> {
    return this.channels.get(id);
  }

  async createChannel(insertChannel: InsertChannel): Promise<Channel> {
    const id = randomUUID();
    const channel: Channel = { 
      ...insertChannel, 
      id,
      memberCount: insertChannel.memberCount || 0
    };
    this.channels.set(id, channel);
    return channel;
  }

  // Media Files
  async getMediaFiles(): Promise<MediaFile[]> {
    return Array.from(this.mediaFiles.values());
  }

  async getMediaFile(id: string): Promise<MediaFile | undefined> {
    return this.mediaFiles.get(id);
  }

  async createMediaFile(insertFile: InsertMediaFile): Promise<MediaFile> {
    const id = randomUUID();
    const file: MediaFile = { ...insertFile, id };
    this.mediaFiles.set(id, file);
    return file;
  }

  async deleteMediaFile(id: string): Promise<boolean> {
    return this.mediaFiles.delete(id);
  }

  // Messages
  async getMessages(): Promise<Message[]> {
    return Array.from(this.messages.values());
  }

  async getMessage(id: string): Promise<Message | undefined> {
    return this.messages.get(id);
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = { 
      ...insertMessage, 
      id,
      status: insertMessage.status || "draft",
      options: insertMessage.options || {}
    };
    this.messages.set(id, message);
    return message;
  }

  async updateMessage(id: string, updateMessage: Partial<Message>): Promise<Message | undefined> {
    const message = this.messages.get(id);
    if (!message) return undefined;
    
    const updated = { ...message, ...updateMessage };
    this.messages.set(id, updated);
    return updated;
  }

  // Automations
  async getAutomations(): Promise<Automation[]> {
    return Array.from(this.automations.values());
  }

  async getAutomation(id: string): Promise<Automation | undefined> {
    return this.automations.get(id);
  }

  async createAutomation(insertAutomation: InsertAutomation): Promise<Automation> {
    const id = randomUUID();
    const automation: Automation = { 
      ...insertAutomation, 
      id,
      isActive: true,
      conditions: insertAutomation.conditions || {}
    };
    this.automations.set(id, automation);
    return automation;
  }

  async updateAutomation(id: string, updateAutomation: Partial<Automation>): Promise<Automation | undefined> {
    const automation = this.automations.get(id);
    if (!automation) return undefined;
    
    const updated = { ...automation, ...updateAutomation };
    this.automations.set(id, updated);
    return updated;
  }

  async deleteAutomation(id: string): Promise<boolean> {
    return this.automations.delete(id);
  }

  // Activity Logs
  async getActivityLogs(): Promise<ActivityLog[]> {
    return Array.from(this.activityLogs.values()).sort((a, b) => 
      new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime()
    );
  }

  async createActivityLog(insertLog: InsertActivityLog): Promise<ActivityLog> {
    const id = randomUUID();
    const log: ActivityLog = { 
      ...insertLog, 
      id,
      timestamp: new Date(),
      metadata: insertLog.metadata || {}
    };
    this.activityLogs.set(id, log);
    return log;
  }

  // Stats
  async getStats(): Promise<{
    activeUsers: number;
    channels: number;
    messagesSent: number;
    automations: number;
  }> {
    const activeUsers = Array.from(this.telegramUsers.values()).filter(u => u.status === "active").length;
    const channels = this.channels.size;
    const messagesSent = Array.from(this.messages.values()).filter(m => m.status === "sent").length;
    const automations = Array.from(this.automations.values()).filter(a => a.isActive).length;

    return {
      activeUsers,
      channels,
      messagesSent,
      automations
    };
  }
}

export const storage = new MemStorage();
