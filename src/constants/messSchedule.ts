import { MealSessionKey } from '../types';

/** Confirmed PMIST daily mess schedule */
export const MESS_SCHEDULE: { key: MealSessionKey; label: string; time: string }[] = [
  { key: 'coffee', label: 'Coffee', time: '6:00 AM' },
  { key: 'breakfast', label: 'Breakfast', time: '7:00 AM' },
  { key: 'lunch', label: 'Lunch', time: '12:00 PM' },
  { key: 'snacks', label: 'Snacks', time: '5:30 PM' },
  { key: 'dinner', label: 'Dinner', time: '7:30 PM' },
];
