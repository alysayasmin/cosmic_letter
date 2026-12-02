import type { Star } from "./types";

export const STARS: Star[] = [
  {
    id: "sirius",
    name: "Sirius",
    tagline: "The brightest star in Earth's night sky",
  },
  {
    id: "vega",
    name: "Vega",
    tagline: "A summer beacon in the Lyra constellation",
  },
  {
    id: "betelgeuse",
    name: "Betelgeuse",
    tagline: "A red giant near the end of its life",
  },
  {
    id: "polaris",
    name: "Polaris",
    tagline: "The North Star — a fixed guide",
  },
  {
    id: "andromeda",
    name: "Andromeda Galaxy",
    tagline: "A neighbor 2.5 million light-years away",
  },
  {
    id: "orion-nebula",
    name: "Orion Nebula",
    tagline: "A stellar nursery visible to the eye",
  },
];

export function getStarById(id: string): Star | undefined {
  return STARS.find((star) => star.id === id);
}

export function isKnownStarId(id: string): boolean {
  return Boolean(getStarById(id));
}
