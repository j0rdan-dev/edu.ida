// Bump the directory version when replacing artwork so shared links get a new image URL.
export const SOCIAL_IMAGE_DIRECTORY = "/images/social/playful-v1";
export const SOCIAL_IMAGE_WIDTH = 1200;
export const SOCIAL_IMAGE_HEIGHT = 630;
export const SOCIAL_IMAGE_TYPE = "image/png";

export const socialImages = {
  home: `${SOCIAL_IMAGE_DIRECTORY}/home.png`,
  about: `${SOCIAL_IMAGE_DIRECTORY}/about.png`,
  quiz: `${SOCIAL_IMAGE_DIRECTORY}/quiz.png`,
  textbooks: `${SOCIAL_IMAGE_DIRECTORY}/textbooks.png`,
  results: `${SOCIAL_IMAGE_DIRECTORY}/results.png`,
  games: `${SOCIAL_IMAGE_DIRECTORY}/games.png`,
  default: `${SOCIAL_IMAGE_DIRECTORY}/default.png`,
} as const;

export const gameSocialImagePath = (game: { id: string }) => `${SOCIAL_IMAGE_DIRECTORY}/game-${game.id}.png`;
