import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertBotConfigSchema,
  updateBotConfigSchema,
  insertTelegramUserSchema, 
  insertChannelSchema,
  insertMediaFileSchema,
  insertMessageSchema,
  insertAutomationSchema,
  insertActivityLogSchema
} from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      const user = await storage.getUserByUsername(username);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // In a real app, you'd use proper session management
      res.json({ success: true, user: { id: user.id, username: user.username } });
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Bot Configuration
  app.get("/api/bot-config", async (req, res) => {
    try {
      const config = await storage.getBotConfig();
      if (config) {
        // Remove sensitive token data from response
        const { token, ...publicConfig } = config;
        res.json(publicConfig);
      } else {
        res.json(null);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get bot configuration" });
    }
  });

  app.post("/api/bot-config", async (req, res) => {
    try {
      const { token } = req.body;
      
      if (!token || typeof token !== 'string') {
        return res.status(400).json({ message: "Bot token is required" });
      }

      // Validate token with Telegram Bot API (with timeout)
      let botInfo;
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        
        const response = await fetch(`https://api.telegram.org/bot${token}/getMe`, {
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          return res.status(400).json({ 
            message: "Invalid bot token. Please check your token and try again." 
          });
        }
        
        const data = await response.json();
        
        if (!data.ok || !data.result) {
          return res.status(400).json({ 
            message: "Invalid bot token. Please check your token and try again." 
          });
        }
        
        botInfo = data.result;
      } catch (error) {
        if (error.name === 'AbortError') {
          return res.status(408).json({ 
            message: "Bot token validation timed out. Please try again." 
          });
        }
        return res.status(400).json({ 
          message: "Failed to validate bot token. Please check your internet connection and try again." 
        });
      }

      // Create bot config with validated information
      const configData = {
        token,
        name: botInfo.first_name,
        username: botInfo.username,
        settings: {}
      };

      const config = await storage.createBotConfig(configData);
      
      // Log activity
      await storage.createActivityLog({
        type: "bot_config_created",
        description: `Bot token configured for ${config.name || config.username}`,
        metadata: { configId: config.id, botId: botInfo.id }
      });

      // Return config without token
      const { token: _, ...publicConfig } = config;
      res.json(publicConfig);
    } catch (error) {
      console.error('Bot config creation error:', error);
      res.status(500).json({ message: "Failed to configure bot. Please try again." });
    }
  });

  app.patch("/api/bot-config/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Validate request body with safe update schema (excludes token and other sensitive fields)
      const validatedData = updateBotConfigSchema.parse(req.body);
      
      const config = await storage.updateBotConfig(id, validatedData);
      
      if (!config) {
        return res.status(404).json({ message: "Bot configuration not found" });
      }

      // Log activity
      await storage.createActivityLog({
        type: "bot_config_updated",
        description: `Bot configuration updated`,
        metadata: { configId: config.id, changes: Object.keys(validatedData) }
      });

      // Remove sensitive token data from response
      const { token, ...publicConfig } = config;
      res.json(publicConfig);
    } catch (error) {
      if (error.name === "ZodError") {
        return res.status(400).json({ 
          message: "Invalid update data", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to update bot configuration" });
    }
  });

  // Dashboard Stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to get stats" });
    }
  });

  // Telegram Users
  app.get("/api/telegram-users", async (req, res) => {
    try {
      const users = await storage.getTelegramUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Failed to get telegram users" });
    }
  });

  app.post("/api/telegram-users", async (req, res) => {
    try {
      const validatedData = insertTelegramUserSchema.parse(req.body);
      const user = await storage.createTelegramUser(validatedData);

      // Log activity
      await storage.createActivityLog({
        type: "user_joined",
        description: `New user @${user.username || user.telegramId} joined`,
        userId: user.telegramId,
        metadata: { userId: user.id }
      });

      res.json(user);
    } catch (error) {
      res.status(400).json({ message: "Invalid telegram user data" });
    }
  });

  app.patch("/api/telegram-users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const user = await storage.updateTelegramUser(id, req.body);
      
      if (!user) {
        return res.status(404).json({ message: "Telegram user not found" });
      }

      // Log activity
      await storage.createActivityLog({
        type: "user_updated",
        description: `User @${user.username || user.telegramId} permissions updated`,
        userId: user.telegramId,
        metadata: { userId: user.id, changes: req.body }
      });

      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to update telegram user" });
    }
  });

  // Channels
  app.get("/api/channels", async (req, res) => {
    try {
      const channels = await storage.getChannels();
      res.json(channels);
    } catch (error) {
      res.status(500).json({ message: "Failed to get channels" });
    }
  });

  app.post("/api/channels", async (req, res) => {
    try {
      const validatedData = insertChannelSchema.parse(req.body);
      const channel = await storage.createChannel(validatedData);

      // Log activity
      await storage.createActivityLog({
        type: "channel_added",
        description: `Bot added to channel ${channel.title || channel.username}`,
        metadata: { channelId: channel.id }
      });

      res.json(channel);
    } catch (error) {
      res.status(400).json({ message: "Invalid channel data" });
    }
  });

  // Media Files
  app.get("/api/media", async (req, res) => {
    try {
      const files = await storage.getMediaFiles();
      res.json(files);
    } catch (error) {
      res.status(500).json({ message: "Failed to get media files" });
    }
  });

  app.post("/api/media/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const file = req.file;
      const fileType = file.mimetype.startsWith("image/") ? "image" :
                      file.mimetype.startsWith("video/") ? "video" :
                      file.mimetype.startsWith("audio/") ? "audio" : "document";

      const mediaFile = await storage.createMediaFile({
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        path: file.path,
        type: fileType
      });

      // Log activity
      await storage.createActivityLog({
        type: "media_uploaded",
        description: `Media file ${file.originalname} uploaded`,
        metadata: { fileId: mediaFile.id, type: fileType }
      });

      res.json(mediaFile);
    } catch (error) {
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  app.delete("/api/media/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const file = await storage.getMediaFile(id);
      
      if (!file) {
        return res.status(404).json({ message: "Media file not found" });
      }

      // Delete file from filesystem
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      const deleted = await storage.deleteMediaFile(id);
      if (!deleted) {
        return res.status(404).json({ message: "Media file not found" });
      }

      // Log activity
      await storage.createActivityLog({
        type: "media_deleted",
        description: `Media file ${file.originalName} deleted`,
        metadata: { fileId: id }
      });

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete media file" });
    }
  });

  // Messages
  app.get("/api/messages", async (req, res) => {
    try {
      const messages = await storage.getMessages();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to get messages" });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      const validatedData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(validatedData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ message: "Invalid message data" });
    }
  });

  app.post("/api/messages/:id/send", async (req, res) => {
    try {
      const { id } = req.params;
      const message = await storage.getMessage(id);
      
      if (!message) {
        return res.status(404).json({ message: "Message not found" });
      }

      // In a real implementation, this would send via Telegram Bot API
      const updatedMessage = await storage.updateMessage(id, {
        status: "sent",
        sentAt: new Date()
      });

      // Log activity
      await storage.createActivityLog({
        type: "message_sent",
        description: `Message sent to ${message.recipient}`,
        metadata: { messageId: id, recipient: message.recipient }
      });

      res.json(updatedMessage);
    } catch (error) {
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Automations
  app.get("/api/automations", async (req, res) => {
    try {
      const automations = await storage.getAutomations();
      res.json(automations);
    } catch (error) {
      res.status(500).json({ message: "Failed to get automations" });
    }
  });

  app.post("/api/automations", async (req, res) => {
    try {
      const validatedData = insertAutomationSchema.parse(req.body);
      const automation = await storage.createAutomation(validatedData);

      // Log activity
      await storage.createActivityLog({
        type: "automation_created",
        description: `Automation "${automation.name}" created`,
        metadata: { automationId: automation.id }
      });

      res.json(automation);
    } catch (error) {
      res.status(400).json({ message: "Invalid automation data" });
    }
  });

  app.patch("/api/automations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const automation = await storage.updateAutomation(id, req.body);
      
      if (!automation) {
        return res.status(404).json({ message: "Automation not found" });
      }

      res.json(automation);
    } catch (error) {
      res.status(500).json({ message: "Failed to update automation" });
    }
  });

  app.delete("/api/automations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteAutomation(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Automation not found" });
      }

      // Log activity
      await storage.createActivityLog({
        type: "automation_deleted",
        description: `Automation deleted`,
        metadata: { automationId: id }
      });

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete automation" });
    }
  });

  // Activity Logs
  app.get("/api/activity-logs", async (req, res) => {
    try {
      const logs = await storage.getActivityLogs();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to get activity logs" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
