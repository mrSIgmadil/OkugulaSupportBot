/**
 * Helper utilities for the bot
 */

type Language = "russian" | "english" | "kyrgyz";

/**
 * Generates a unique ticket/reference number
 * Format: OK-YYYYMMDD-XXXXX (e.g., OK-20251009-12345)
 */
export const generateTicketNumber = (): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const random = Math.floor(Math.random() * 90000) + 10000; // 5-digit random number

  return `OK-${year}${month}${day}-${random}`;
};

/**
 * Formats a date for display
 */
export const formatDate = (date: Date, language: string): string => {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };

  const locales: Record<string, string> = {
    russian: "ru-RU",
    english: "en-US",
    kyrgyz: "ky-KG",
  };

  return date.toLocaleDateString(locales[language] || "ru-RU", options);
};

/**
 * Calculates expected response time
 * Returns a formatted string with business hours consideration
 */
export const getExpectedResponseTime = (language: string): string => {
  const now = new Date();
  const hour = now.getHours();
  const day = now.getDay();

  // Check if it's weekend
  const isWeekend = day === 0 || day === 6;

  // Check if it's business hours (9 AM - 6 PM)
  const isBusinessHours = hour >= 9 && hour < 18;

  const messages: Record<
    string,
    { immediate: string; nextDay: string; weekend: string }
  > = {
    russian: {
      immediate: "в течение 2-4 часов (в рабочее время)",
      nextDay: "на следующий рабочий день",
      weekend: "в понедельник утром",
    },
    english: {
      immediate: "within 2-4 hours (during business hours)",
      nextDay: "next business day",
      weekend: "Monday morning",
    },
    kyrgyz: {
      immediate: "2-4 саат ичинде (иш убактысында)",
      nextDay: "кийинки иш күнү",
      weekend: "дүйшөмбү эртең менен",
    },
  };

  const lang = messages[language] || messages.russian;

  if (isWeekend) {
    return lang.weekend;
  } else if (isBusinessHours) {
    return lang.immediate;
  } else {
    return lang.nextDay;
  }
};

/**
 * Truncates text to a maximum length with ellipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - 3) + "...";
};

/**
 * Escapes markdown special characters
 */
export const escapeMarkdown = (text: string): string => {
  return text.replace(/[_*[\]()~`>#+=|{}.!-]/g, "\\$&");
};

/**
 * Formats a phone number for display
 */
export const formatPhoneNumber = (phone: string): string => {
  // Remove all non-digit characters except +
  const cleaned = phone.replace(/[^\d+]/g, "");

  // Format as +XXX XXX XXX XXX
  if (cleaned.startsWith("+996")) {
    // Kyrgyz format: +996 XXX XXX XXX
    return cleaned.replace(/(\+996)(\d{3})(\d{3})(\d{3})/, "$1 $2 $3 $4");
  } else if (cleaned.startsWith("+7")) {
    // Russian/Kazakh format: +7 XXX XXX XX XX
    return cleaned.replace(
      /(\+7)(\d{3})(\d{3})(\d{2})(\d{2})/,
      "$1 $2 $3 $4 $5"
    );
  }

  return cleaned;
};

/**
 * Gets business hours text
 */
export const getBusinessHours = (language: string): string => {
  const messages: Record<string, string> = {
    russian: "🕐 Рабочие часы: Пн-Пт 9:00-18:00",
    english: "🕐 Business hours: Mon-Fri 9:00-18:00",
    kyrgyz: "🕐 Иш убактысы: Дш-Жм 9:00-18:00",
  };

  return messages[language] || messages.russian;
};

/**
 * Creates a progress indicator
 */
export const createProgressIndicator = (
  current: number,
  total: number,
  language: string
): string => {
  const messages: Record<string, string> = {
    russian: `📊 Шаг ${current} из ${total}`,
    english: `📊 Step ${current} of ${total}`,
    kyrgyz: `📊 ${total}дан ${current}-кадам`,
  };

  return messages[language] || messages.russian;
};

/**
 * Generates a summary of complaint details
 */
export const generateComplaintSummary = (
  complaintData: any,
  language: string
): string => {
  const headers: Record<
    string,
    {
      title: string;
      category: string;
      details: string;
      severity: string;
      resolution: string;
      contact: string;
    }
  > = {
    russian: {
      title: "📋 Подтвердите вашу жалобу:",
      category: "📂 Категория",
      details: "📝 Детали",
      severity: "⚠️ Важность",
      resolution: "🎯 Желаемое решение",
      contact: "📞 Контакт",
    },
    english: {
      title: "📋 Confirm your complaint:",
      category: "📂 Category",
      details: "📝 Details",
      severity: "⚠️ Severity",
      resolution: "🎯 Preferred resolution",
      contact: "📞 Contact",
    },
    kyrgyz: {
      title: "📋 Даттануңузду ырастаңыз:",
      category: "📂 Категория",
      details: "📝 Деталдар",
      severity: "⚠️ Маанилүүлүгү",
      resolution: "🎯 Каалаган чечим",
      contact: "📞 Байланыш",
    },
  };

  const h = headers[language] || headers.russian;

  let summary = `${h.title}\n\n`;
  summary += `${h.category}: ${complaintData.category}\n`;
  if (complaintData.details)
    summary += `${h.details}: ${truncateText(complaintData.details, 100)}\n`;
  if (complaintData.severity)
    summary += `${h.severity}: ${complaintData.severity}\n`;
  if (complaintData.resolution)
    summary += `${h.resolution}: ${complaintData.resolution}\n`;
  if (complaintData.contact)
    summary += `${h.contact}: ${formatPhoneNumber(complaintData.contact)}\n`;

  return summary;
};

/**
 * Generates a summary of team application
 */
export const generateTeamApplicationSummary = (
  applicationData: any,
  language: string
): string => {
  const headers: Record<
    string,
    {
      title: string;
      position: string;
      name: string;
      contact: string;
      reason: string;
    }
  > = {
    russian: {
      title: "📋 Подтвердите вашу заявку:",
      position: "💼 Должность",
      name: "👤 Имя",
      contact: "📞 Контакт",
      reason: "💭 Причина",
    },
    english: {
      title: "📋 Confirm your application:",
      position: "💼 Position",
      name: "👤 Name",
      contact: "📞 Contact",
      reason: "💭 Reason",
    },
    kyrgyz: {
      title: "📋 Арызыңызды ырастаңыз:",
      position: "💼 Кызмат",
      name: "👤 Аты",
      contact: "📞 Байланыш",
      reason: "💭 Себеби",
    },
  };

  const h = headers[language] || headers.russian;

  let summary = `${h.title}\n\n`;
  if (applicationData.position)
    summary += `${h.position}: ${applicationData.position}\n`;
  summary += `${h.name}: ${applicationData.name}\n`;
  summary += `${h.contact}: ${formatPhoneNumber(applicationData.contact)}\n`;
  if (applicationData.reason)
    summary += `${h.reason}: ${truncateText(applicationData.reason, 100)}\n`;

  return summary;
};
