import { COUNTRY_MAP } from "../constants/countries.js";

export const getCountryCode = (input: string): string | null => {
  const cleanInput = input.trim().toLowerCase()
  if (COUNTRY_MAP[cleanInput]) {
    return COUNTRY_MAP[cleanInput].code
  }
  return null
};