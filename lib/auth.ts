import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from './types';
import { DatabaseService } from './database';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

export class AuthService {
  private static readonly JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
  private static readonly JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';
  private static readonly JWT_EXPIRES_IN = '1h';
  private static readonly JWT_REFRESH_EXPIRES_IN = '7d';

  // Hash password
  static async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  // Verify password
  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }

  // Generate JWT tokens
  static generateTokens(user: User): AuthTokens {
    const payload: JWTPayload = {
      userId: user.userId,
      email: user.email,
    };

    const accessToken = jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN,
    });

    const refreshToken = jwt.sign(payload, this.JWT_REFRESH_SECRET, {
      expiresIn: this.JWT_REFRESH_EXPIRES_IN,
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600, // 1 hour in seconds
    };
  }

  // Verify access token
  static verifyAccessToken(token: string): JWTPayload | null {
    try {
      return jwt.verify(token, this.JWT_SECRET) as JWTPayload;
    } catch (error) {
      return null;
    }
  }

  // Verify refresh token
  static verifyRefreshToken(token: string): JWTPayload | null {
    try {
      return jwt.verify(token, this.JWT_REFRESH_SECRET) as JWTPayload;
    } catch (error) {
      return null;
    }
  }

  // Refresh access token
  static refreshAccessToken(refreshToken: string): AuthTokens | null {
    const payload = this.verifyRefreshToken(refreshToken);
    if (!payload) return null;

    // Get user from database
    const user = DatabaseService.getUserById(payload.userId);
    if (!user) return null;

    return this.generateTokens(user as User);
  }

  // Authenticate user with email and password
  static async authenticateUser(email: string, password: string): Promise<User | null> {
    // In a real implementation, you would have a users table with hashed passwords
    // For now, we'll return a mock user
    if (email === 'demo@chronosync.ai' && password === 'demo123') {
      return {
        userId: 'demo-user',
        name: 'Demo User',
        email: 'demo@chronosync.ai',
        calendarIntegrationToken: undefined,
        personalRules: {
          focusTimeBlocks: [],
          travelTimeBlocks: [],
          meetingBuffers: [],
          weeklySchedule: {
            workDays: [1, 2, 3, 4, 5], // Monday to Friday
            workStartTime: '09:00',
            workEndTime: '17:00',
            timezone: 'America/New_York',
          },
          maxMeetingsPerDay: 8,
          preferredMeetingDuration: 60,
        },
        timezone: 'America/New_York',
        subscriptionTier: 'pro',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    return null;
  }

  // Create new user
  static async createUser(userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<User> {
    const hashedPassword = await this.hashPassword(userData.password);

    // In a real implementation, you would store the hashed password
    // For now, we'll create a user without password storage
    const user: User = {
      userId: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: userData.name,
      email: userData.email,
      calendarIntegrationToken: undefined,
      personalRules: {
        focusTimeBlocks: [],
        travelTimeBlocks: [],
        meetingBuffers: [],
        weeklySchedule: {
          workDays: [1, 2, 3, 4, 5],
          workStartTime: '09:00',
          workEndTime: '17:00',
          timezone: 'America/New_York',
        },
        maxMeetingsPerDay: 8,
        preferredMeetingDuration: 60,
      },
      timezone: 'America/New_York',
      subscriptionTier: 'free',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return await DatabaseService.createUser(user);
  }

  // Get current user from request
  static async getCurrentUser(token: string): Promise<User | null> {
    const payload = this.verifyAccessToken(token);
    if (!payload) return null;

    return await DatabaseService.getUserById(payload.userId);
  }

  // Middleware helper for API routes
  static async requireAuth(request: Request): Promise<User> {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('Authentication required');
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    const user = await this.getCurrentUser(token);

    if (!user) {
      throw new Error('Invalid or expired token');
    }

    return user;
  }
}

// OAuth integration helpers
export class OAuthService {
  // Google OAuth
  static getGoogleAuthUrl(): string {
    const baseUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID || '',
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`,
      response_type: 'code',
      scope: 'https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/calendar.events',
      access_type: 'offline',
      prompt: 'consent',
    });

    return `${baseUrl}?${params}`;
  }

  // Microsoft OAuth
  static getMicrosoftAuthUrl(): string {
    const baseUrl = 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize';
    const params = new URLSearchParams({
      client_id: process.env.MICROSOFT_CLIENT_ID || '',
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/microsoft/callback`,
      response_type: 'code',
      scope: 'Calendars.Read Calendars.ReadWrite offline_access',
      response_mode: 'query',
    });

    return `${baseUrl}?${params}`;
  }
}

