export type Attend = "Yes" | "No" | "Maybe" | null;

export type Rsvp = {
  attend: Attend;
  /** the quick "+1" toggle */
  plusOne: boolean;
  /** additional guests from the stepper */
  extra: number;
  names: string[];
  sent: boolean;
};

export const DEFAULT_RSVP: Rsvp = {
  attend: null,
  plusOne: true,
  extra: 2,
  names: [],
  sent: false,
};
