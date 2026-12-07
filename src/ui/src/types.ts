/**
 * Shared data shapes for the speedrun companion.
 * The shapes match the JSON served by the Python backend.
 */

export interface ActRoute {
  act: number;
  quest_order: string[];
  zones_to_skip: string[];
  swap_point: string;
  class_name: string;
}

export interface GemVendor {
  vendor_name: string;
  gems: string[];
}

export interface ClassNotes {
  class_name: string;
  route_notes: string[];
  key_gems: string[];
}

export interface RosterEntry {
  name: string;
  legacy: boolean;
}

export interface Catalog {
  acts: number[];
  classes: RosterEntry[];
  vendors: number;
}
