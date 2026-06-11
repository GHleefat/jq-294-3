import {
  Pet,
  PetSpecies,
  PetTemperament,
  ServiceType,
  SPECIES_DATA,
  TEMPERAMENT_DATA,
  SERVICE_DATA,
  PET_NAMES,
  Equipment,
  Booking,
  TIME_SLOTS,
} from "./petData";

const ALL_SPECIES: PetSpecies[] = [
  "orange_cat",
  "british_shorthair",
  "ragdoll",
  "siamese",
  "maine_coon",
  "corgi",
  "golden_retriever",
  "shiba",
  "poodle",
  "husky",
];

const TEMPERAMENTS: PetTemperament[] = ["calm", "normal", "impatient"];
const TEMPERAMENT_WEIGHTS = [0.3, 0.45, 0.25];

let petCounter = 0;

function weightedRandom(
  items: PetTemperament[],
  weights: number[],
): PetTemperament {
  const total = weights.reduce((s, w) => s + w, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function generateRandomPet(): Pet {
  petCounter++;
  const species = ALL_SPECIES[Math.floor(Math.random() * ALL_SPECIES.length)];
  const temperament = weightedRandom(TEMPERAMENTS, TEMPERAMENT_WEIGHTS);
  const speciesInfo = SPECIES_DATA[species];
  const names = PET_NAMES[species];
  const name = names[Math.floor(Math.random() * names.length)];
  const patienceBase = 60000 + Math.random() * 30000;
  const dirtyLevel = Math.floor(Math.random() * 3) + 1;

  return {
    id: `pet_${Date.now()}_${petCounter}`,
    species,
    name: `${name}`,
    emoji: speciesInfo.emoji,
    temperament,
    patienceMax: patienceBase,
    patienceCurrent: patienceBase,
    dirtyLevel,
    arrivedAt: Date.now(),
  };
}

export function calculateSatisfaction(patienceRatio: number): {
  satisfaction: "very_satisfied" | "satisfied" | "unsatisfied";
  reputationChange: number;
  label: string;
  emoji: string;
} {
  if (patienceRatio > 0.6) {
    return {
      satisfaction: "very_satisfied",
      reputationChange: 3,
      label: "非常满意",
      emoji: "😍",
    };
  }
  if (patienceRatio > 0.3) {
    return {
      satisfaction: "satisfied",
      reputationChange: 1,
      label: "满意",
      emoji: "😊",
    };
  }
  return {
    satisfaction: "unsatisfied",
    reputationChange: -2,
    label: "不满意",
    emoji: "😡",
  };
}

export function calculateServiceTime(
  serviceType: ServiceType,
  equipments: Equipment[],
): number {
  const base = SERVICE_DATA[serviceType].duration;
  let speedMultiplier = 1;

  for (const eq of equipments) {
    if (!eq.purchased) continue;
    if (eq.effectType === `speed_${serviceType}`) {
      speedMultiplier *= 0.7;
    }
  }

  return base * speedMultiplier;
}

export function calculateServicePrice(serviceType: ServiceType): number {
  return SERVICE_DATA[serviceType].price;
}

export function getSpeciesInfo(species: PetSpecies) {
  return SPECIES_DATA[species];
}

export function getTemperamentMultiplier(temperament: PetTemperament): number {
  return TEMPERAMENT_DATA[temperament].multiplier;
}

export function getPatienceDecayRate(temperament: PetTemperament): number {
  return TEMPERAMENT_DATA[temperament].multiplier;
}

export function getAvailableTimeSlots(
  bookings: Booking[],
  day: "today" | "tomorrow",
  stationsCount: number,
): number[] {
  const dayBookings = bookings.filter((b) => b.day === day && !b.isCheckedIn);
  const slotCounts: Record<number, number> = {};
  for (const slot of TIME_SLOTS) {
    slotCounts[slot.id] = 0;
  }
  for (const booking of dayBookings) {
    slotCounts[booking.timeSlot] = (slotCounts[booking.timeSlot] || 0) + 1;
  }
  return TIME_SLOTS.filter((slot) => slotCounts[slot.id] < stationsCount).map(
    (s) => s.id,
  );
}

let bookingCounter = 0;

export function generateRandomBooking(
  day: "today" | "tomorrow",
  preferredSlot?: number,
): Booking {
  bookingCounter++;
  const pet = generateRandomPet();
  const premiumServices: ServiceType[] = ["show_styling", "medicated_bath"];
  const allServices: ServiceType[] = [
    "bath",
    "styling",
    "spa",
    "show_styling",
    "medicated_bath",
  ];
  const isPremium = Math.random() < 0.3;
  const serviceType = isPremium
    ? premiumServices[Math.floor(Math.random() * premiumServices.length)]
    : allServices[Math.floor(Math.random() * allServices.length)];

  const timeSlot =
    preferredSlot !== undefined
      ? preferredSlot
      : Math.floor(Math.random() * TIME_SLOTS.length);

  return {
    id: `booking_${Date.now()}_${bookingCounter}`,
    pet,
    serviceType,
    timeSlot,
    day,
    isCheckedIn: false,
  };
}

export function getPremiumServices(): ServiceType[] {
  return (Object.keys(SERVICE_DATA) as ServiceType[]).filter(
    (type) => SERVICE_DATA[type].tier === "premium",
  );
}

export function getBasicServices(): ServiceType[] {
  return (Object.keys(SERVICE_DATA) as ServiceType[]).filter(
    (type) => SERVICE_DATA[type].tier === "basic",
  );
}
