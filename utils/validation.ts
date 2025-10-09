import { Language } from "../configs/localization";

/**
 * Validation result interface
 */
export interface ValidationResult {
  isValid: boolean;
  error?: string;
  sanitized?: string;
}

/**
 * Validates phone number format
 * Accepts formats: +996XXXXXXXXX, +7XXXXXXXXXX, etc.
 */
export const validatePhoneNumber = (
  phone: string,
  language: Language
): ValidationResult => {
  // Remove all spaces and dashes
  const cleaned = phone.replace(/[\s-]/g, "");

  // Check if it starts with +
  if (!cleaned.startsWith("+")) {
    return {
      isValid: false,
      error: getPhoneErrorMessage(language, "missing_plus"),
    };
  }

  // Check if it contains only digits after +
  const digits = cleaned.substring(1);
  if (!/^\d+$/.test(digits)) {
    return {
      isValid: false,
      error: getPhoneErrorMessage(language, "invalid_chars"),
    };
  }

  // Check length (should be between 11-15 digits including country code)
  if (digits.length < 11 || digits.length > 15) {
    return {
      isValid: false,
      error: getPhoneErrorMessage(language, "invalid_length"),
    };
  }

  return {
    isValid: true,
    sanitized: cleaned,
  };
};

/**
 * Validates text input with min/max length requirements
 */
export const validateTextInput = (
  text: string,
  minLength: number,
  maxLength: number,
  language: Language,
  fieldName: string
): ValidationResult => {
  // Trim whitespace
  const trimmed = text.trim();

  // Check if empty
  if (trimmed.length === 0) {
    return {
      isValid: false,
      error: getTextErrorMessage(language, "empty", fieldName),
    };
  }

  // Check minimum length
  if (trimmed.length < minLength) {
    return {
      isValid: false,
      error: getTextErrorMessage(language, "too_short", fieldName, minLength),
    };
  }

  // Check maximum length
  if (trimmed.length > maxLength) {
    return {
      isValid: false,
      error: getTextErrorMessage(language, "too_long", fieldName, maxLength),
    };
  }

  return {
    isValid: true,
    sanitized: trimmed,
  };
};

/**
 * Sanitizes text input to prevent injection attacks
 */
export const sanitizeInput = (text: string): string => {
  return text
    .trim()
    .replace(/[<>]/g, "") // Remove potential HTML tags
    .substring(0, 4000); // Limit to reasonable length
};

/**
 * Validates name input (letters, spaces, hyphens only)
 */
export const validateName = (
  name: string,
  language: Language
): ValidationResult => {
  const trimmed = name.trim();

  if (trimmed.length === 0) {
    return {
      isValid: false,
      error: getNameErrorMessage(language, "empty"),
    };
  }

  if (trimmed.length < 2) {
    return {
      isValid: false,
      error: getNameErrorMessage(language, "too_short"),
    };
  }

  if (trimmed.length > 100) {
    return {
      isValid: false,
      error: getNameErrorMessage(language, "too_long"),
    };
  }

  // Allow letters (any language), spaces, hyphens, apostrophes
  if (!/^[\p{L}\s'-]+$/u.test(trimmed)) {
    return {
      isValid: false,
      error: getNameErrorMessage(language, "invalid_chars"),
    };
  }

  return {
    isValid: true,
    sanitized: trimmed,
  };
};

/**
 * Get phone number error messages
 */
const getPhoneErrorMessage = (
  language: Language,
  errorType: string
): string => {
  const messages: Record<Language, Record<string, string>> = {
    russian: {
      missing_plus:
        "❌ Номер телефона должен начинаться с +\n\nПример: +996700123456",
      invalid_chars:
        "❌ Номер телефона должен содержать только цифры после +\n\nПример: +996700123456",
      invalid_length:
        "❌ Неверная длина номера телефона\n\nПример: +996700123456 (11-15 цифр)",
    },
    english: {
      missing_plus:
        "❌ Phone number must start with +\n\nExample: +996700123456",
      invalid_chars:
        "❌ Phone number must contain only digits after +\n\nExample: +996700123456",
      invalid_length:
        "❌ Invalid phone number length\n\nExample: +996700123456 (11-15 digits)",
    },
    kyrgyz: {
      missing_plus:
        "❌ Телефон номери + белгиси менен башталышы керек\n\nМисалы: +996700123456",
      invalid_chars:
        "❌ Телефон номери + белгисинен кийин сандарды гана камтышы керек\n\nМисалы: +996700123456",
      invalid_length:
        "❌ Телефон номеринин узундугу туура эмес\n\nМисалы: +996700123456 (11-15 сан)",
    },
  };

  return messages[language]?.[errorType] || messages.russian[errorType];
};

/**
 * Get text input error messages
 */
const getTextErrorMessage = (
  language: Language,
  errorType: string,
  fieldName: string,
  length?: number
): string => {
  const messages: Record<Language, Record<string, string>> = {
    russian: {
      empty: `❌ Поле "${fieldName}" не может быть пустым`,
      too_short: `❌ Слишком короткий текст. Минимум ${length} символов`,
      too_long: `❌ Слишком длинный текст. Максимум ${length} символов`,
    },
    english: {
      empty: `❌ Field "${fieldName}" cannot be empty`,
      too_short: `❌ Text too short. Minimum ${length} characters`,
      too_long: `❌ Text too long. Maximum ${length} characters`,
    },
    kyrgyz: {
      empty: `❌ "${fieldName}" талаасы бош болбошу керек`,
      too_short: `❌ Текст өтө кыска. Минимум ${length} символ`,
      too_long: `❌ Текст өтө узун. Максимум ${length} символ`,
    },
  };

  return messages[language]?.[errorType] || messages.russian[errorType];
};

/**
 * Get name validation error messages
 */
const getNameErrorMessage = (language: Language, errorType: string): string => {
  const messages: Record<Language, Record<string, string>> = {
    russian: {
      empty: "❌ Пожалуйста, введите ваше имя",
      too_short: "❌ Имя слишком короткое (минимум 2 символа)",
      too_long: "❌ Имя слишком длинное (максимум 100 символов)",
      invalid_chars: "❌ Имя может содержать только буквы, пробелы и дефисы",
    },
    english: {
      empty: "❌ Please enter your name",
      too_short: "❌ Name too short (minimum 2 characters)",
      too_long: "❌ Name too long (maximum 100 characters)",
      invalid_chars: "❌ Name can only contain letters, spaces, and hyphens",
    },
    kyrgyz: {
      empty: "❌ Атыңызды киргизиңиз",
      too_short: "❌ Ат өтө кыска (минимум 2 символ)",
      too_long: "❌ Ат өтө узун (максимум 100 символ)",
      invalid_chars:
        "❌ Ат тамгалар, боштуктар жана дефистерди гана камтый алат",
    },
  };

  return messages[language]?.[errorType] || messages.russian[errorType];
};
