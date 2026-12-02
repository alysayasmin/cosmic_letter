export type {
  CosmicLetter,
  CreateLetterInput,
  CreateLetterPayload,
  Star,
  Step,
  ValidationResult,
} from "./types";

export { STARS, getStarById, isKnownStarId } from "./stars";

export {
  MAX_LETTER_LENGTH,
  createLetter,
  validateCreatePayload,
  validateLetter,
} from "./letters";
