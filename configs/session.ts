import { Context } from "telegraf";
import { Language, defaultLanguage } from "./localization";

/**
 * Extended session data structure to support multi-step flows
 */
export interface SessionData {
  language: Language;
  awaitingInput?:
    | "team_name"
    | "team_contact"
    | "team_reason"
    | "team_position"
    | "team_experience"
    | "team_availability"
    | "complaint_custom"
    | "complaint_details"
    | "complaint_contact"
    | "complaint_date"
    | "complaint_location";

  // Team application data
  teamApplication?: {
    position?: string;
    name?: string;
    contact?: string;
    reason?: string;
    experience?: string;
    availability?: string;
    step?: number; // Track current step in the flow
  };

  // Complaint data
  complaint?: {
    category?: string; // Predefined category
    reason?: string; // Custom reason or details
    severity?: string; // 1-5 rating
    resolution?: string; // Preferred resolution
    contact?: string; // Contact for follow-up
    date?: string; // When the issue occurred
    location?: string; // Where the issue occurred
    step?: number; // Track current step in the flow
  };

  // Confirmation state
  awaitingConfirmation?: "complaint" | "team_application";

  // Last validation error (to show helpful messages)
  lastValidationError?: string;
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
