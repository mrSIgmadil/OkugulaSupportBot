import { Context } from 'telegraf';
import { Language, defaultLanguage } from './localization';

export interface SessionData {
  language: Language;
  awaitingInput?: 'team_name' | 'team_contact' | 'team_reason' | 'complaint_custom';
  teamApplication?: {
    name?: string;
    contact?: string;
    reason?: string;
  };
  complaint?: {
    reason?: string;
  };
}

export interface BotContext extends Context {
  session: SessionData;
}

// Simple in-memory session storage
const sessions = new Map<number, SessionData>();

export const getSession = (userId: number): SessionData => {
  if (!sessions.has(userId)) {
    sessions.set(userId, {
      language: defaultLanguage,
    });
  }
  return sessions.get(userId)!;
};

export const updateSession = (userId: number, data: Partial<SessionData>) => {
  const session = getSession(userId);
  sessions.set(userId, { ...session, ...data });
};

export const clearSessionInput = (userId: number) => {
  const session = getSession(userId);
  delete session.awaitingInput;
  delete session.teamApplication;
  delete session.complaint;
  sessions.set(userId, session);
};

