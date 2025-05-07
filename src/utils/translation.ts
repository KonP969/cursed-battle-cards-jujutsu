
import { translations } from "../translations/pl";

export function formatMessage(key: keyof typeof translations, ...params: string[]): string {
  let message = translations[key] || key;
  
  // Replace parameters in format {0}, {1}, etc.
  params.forEach((param, index) => {
    message = message.replace(`{${index}}`, param);
  });
  
  return message;
}

export const t = (key: keyof typeof translations): string => {
  return translations[key] || key;
};
