import type { Base } from '../types.ts';

/** A station of a transit map, placed on a grid of your own units. */
export interface MetroStation {
  id: string;
  name?: string;
  x: number;
  y: number;
  /** Riders a day, or any figure: shown in the tooltip. */
  value?: number;
  /** Where its name is written: below by default. */
  side?: 'top' | 'bottom' | 'left' | 'right';
  /** Closed for works: drawn crossed. */
  closed?: boolean;
}
export interface MetroLine {
  name: string;
  color?: string;
  /** Ids of its stations, in order. */
  stations: string[];
}
/** Schematic transit map: lines through their stations, interchanges where they meet. */
export interface MetroSpec extends Base {
  type: 'metro';
  stations: MetroStation[];
  lines: MetroLine[];
  onItemClick?: (id: string) => void;
}

export interface Departure {
  /** '08:42'. */
  time: string;
  destination: string;
  /** Line, train or flight number. */
  line?: string;
  /** Platform, track or gate. */
  platform?: string;
  /** Minutes late: 0 on time. */
  delay?: number;
  cancelled?: boolean;
  /** Your own words instead of the delay: 'Boarding'. */
  status?: string;
  /** Colour of the line badge. */
  color?: string;
}
/** Departures board: times, destinations, platforms and delays. */
export interface DeparturesSpec extends Base {
  type: 'departures';
  data: Departure[];
  /** Name of the board: 'Departures' by default. */
  board?: string;
  /** Clock written at the top right: '08:31'. */
  now?: string;
  onItemClick?: (id: string) => void;
}

export interface ArenaSection {
  name: string;
  capacity: number;
  sold: number;
  /** 0: the lower ring (by default), 1: the upper ring. */
  tier?: number;
  price?: number;
}
/** Stadium or arena from above: its sections around the field, by share of seats sold. */
export interface ArenaSpec extends Base {
  type: 'arena';
  /** In order around the field, from the top, clockwise. */
  sections: ArenaSection[];
  field?: 'pitch' | 'court' | 'stage';
  onItemClick?: (name: string) => void;
}

export interface ParkingSpace {
  id?: string;
  taken?: boolean;
  kind?: 'ev' | 'accessible' | 'reserved';
}
/** Car park from above: spaces free and taken, by kind. */
export interface ParkingSpec extends Base {
  type: 'parking';
  /** Rows of spaces from the top; a lane runs after every second row. `null`: a pillar. */
  rows: { name: string; spaces: (ParkingSpace | null)[] }[];
  onItemClick?: (id: string) => void;
}

export interface Rack {
  name: string;
  /** Fill of each bin from 0 to 1: `levels[0]` is the floor, then each bay from the left. `null`: no bin. */
  levels: (number | null)[][];
}
/** Warehouse racks seen from the aisle: how full each bin is. */
export interface WarehouseSpec extends Base {
  type: 'warehouse';
  racks: Rack[];
  /** Called with `rack-level-bay`, from 1. */
  onItemClick?: (id: string) => void;
}

export interface RoomBooking {
  room: string;
  /** '09:30', or hours as a number: 9.5. */
  from: string | number;
  to: string | number;
  title?: string;
  /** People expected: compared with the seats of the room. */
  people?: number;
}
/** Meeting rooms over a day: bookings, free time and how much of the day each room is taken. */
export interface RoomsSpec extends Base {
  type: 'rooms';
  rooms: { name: string; seats?: number }[];
  bookings: RoomBooking[];
  /** First and last hour shown: 8 and 19 by default. */
  start?: number;
  end?: number;
  /** A line at this time. */
  now?: string | number;
  onItemClick?: (room: string) => void;
}

export interface Counter {
  name: string;
  /** People waiting. */
  waiting: number;
  /** False: closed. */
  open?: boolean;
  /** Minutes for one person: 2 by default. */
  minutes?: number;
}
/** Queues at counters, desks or checkouts: people waiting and the time it takes. */
export interface QueueSpec extends Base {
  type: 'queue';
  counters: Counter[];
  onItemClick?: (name: string) => void;
}

/** Lifts of a building: where each car is and how many trips go up and down from each floor. */
export interface LiftSpec extends Base {
  type: 'lift';
  /** From the top floor to the ground; `up` and `down`: trips started at that floor. */
  floors: { name: string; up?: number; down?: number }[];
  /** Each car, at the name of a floor. `load` from 0 to 1. */
  cars?: { name: string; floor: string; going?: 'up' | 'down'; load?: number }[];
  onItemClick?: (floor: string) => void;
}

/** Property card: price, area, rooms, and its price per m² against the places around. */
export interface PropertySpec extends Base {
  type: 'property';
  name: string;
  /** Town or street. */
  place?: string;
  price: number;
  /** Living area in m². */
  area: number;
  rooms?: number;
  bedrooms?: number;
  floor?: string;
  /** Energy class, A to G. */
  energy?: string;
  /** Prices per m² to compare with: the street, the district, the town. */
  compare?: { name: string; value: number }[];
}

export type AmenityIcon = 'school' | 'transport' | 'shop' | 'health' | 'park' | 'food' | 'sport' | 'culture';
export interface Amenity {
  name: string;
  /** From 0 to 10. */
  score: number;
  /** Minutes on foot to the nearest one. */
  minutes?: number;
  icon?: AmenityIcon;
  color?: string;
}
/** Score of a neighbourhood as a flower: one petal for each kind of place nearby. */
export interface AmenitiesSpec extends Base {
  type: 'amenities';
  data: Amenity[];
  /** Name of the place, written in the middle. */
  name?: string;
}

/** Values drawn as buildings of a skyline. */
export interface SkylineSpec extends Base {
  type: 'skyline';
  data: { name: string; value: number; roof?: 'flat' | 'spire' | 'dome' | 'gable' | 'stepped'; color?: string }[];
  /** Written after each value: ' m'. */
  unit?: string;
  onItemClick?: (name: string) => void;
}

export interface BusStop {
  name: string;
  /** Minutes from the first stop. */
  minutes?: number;
  /** People who get on and off. */
  on?: number;
  off?: number;
  /** Other lines that stop here. */
  connections?: string[];
}
/** One bus or tram line as a strip: its stops, the load on board between them, and where the vehicle is. */
export interface BusLineSpec extends Base {
  type: 'busline';
  /** Name of the line, in its badge. */
  line?: string;
  color?: string;
  stops: BusStop[];
  /** Where the vehicle is: 2.5 is halfway between the third and the fourth stop. */
  at?: number;
  onItemClick?: (name: string) => void;
}

export interface Stand {
  id: string;
  /** Corner and size in metres. */
  x: number;
  y: number;
  width: number;
  depth: number;
  /** free, sold, reserved, or your own words. */
  state: string;
  exhibitor?: string;
}
/** Exhibition hall: stands to scale, by state, with the doors. */
export interface ExpoSpec extends Base {
  type: 'expo';
  /** Size of the hall in metres. */
  width: number;
  depth: number;
  stands: Stand[];
  /** Doors: a wall and a distance along it in metres. */
  entrances?: { side: 'top' | 'bottom' | 'left' | 'right'; at: number; name?: string }[];
  colors?: Record<string, string>;
  onItemClick?: (id: string) => void;
}

export interface Berth {
  id?: string;
  /** Length of the berth, in metres. */
  length: number;
  /** Length of the boat moored there; none: the berth is free. */
  boat?: number;
  reserved?: boolean;
}
/** Marina from above: pontoons, berths, and the boats in them. */
export interface MarinaSpec extends Base {
  type: 'marina';
  /** From the left; berths alternate on the two sides of each pontoon. */
  pontoons: { name: string; berths: Berth[] }[];
  onItemClick?: (id: string) => void;
}

/** Energy label: classes A to G and the place of a home on them, with its greenhouse gas beside. */
export interface EnergySpec extends Base {
  type: 'energy';
  /** Energy used, in kWh per m² and per year. */
  value: number;
  /** Greenhouse gas, in kg CO₂ per m² and per year: a second scale, and the class is the worse of the two. */
  gas?: number;
  /** Upper bounds of classes A to F: the French ones by default (70, 110, 180, 250, 330, 420). */
  bounds?: number[];
  /** 6, 11, 30, 50, 70, 100 by default. */
  gasBounds?: number[];
}

/** Rings of travel time around a starting point, with the places reached. */
export interface IsochroneSpec extends Base {
  type: 'isochrone';
  origin: string;
  /** Minutes: 10, 20, 30 by default. */
  rings?: number[];
  /** `bearing` in degrees: 0 north, 90 east. */
  places: { name: string; minutes: number; bearing: number }[];
  mode?: 'walk' | 'bike' | 'car' | 'transit';
  onItemClick?: (name: string) => void;
}

export type Turn =
  | 'start'
  | 'straight'
  | 'left'
  | 'right'
  | 'slight-left'
  | 'slight-right'
  | 'back'
  | 'stairs-up'
  | 'stairs-down'
  | 'lift'
  | 'arrive';
export interface WayStep {
  turn: Turn;
  text: string;
  /** Metres. */
  distance?: number;
  /** What to look for: 'Gate B'. */
  landmark?: string;
}
/** Route steps indoors or on foot: a turn, a sentence and a distance each. */
export interface WayfindingSpec extends Base {
  type: 'wayfinding';
  steps: WayStep[];
  /** Index of the step the reader is at. */
  current?: number;
  /** Metres a minute, to tell times: 80 by default. */
  speed?: number;
  /** Called with the index of the step. */
  onItemClick?: (id: string) => void;
}

/** A train along its platform: how full each car is, and where to wait. */
export interface TrainSpec extends Base {
  type: 'train';
  /** From the front of the train. `load` from 0 to 1. */
  cars: { name?: string; load: number; tags?: ('first' | 'bike' | 'accessible' | 'quiet')[] }[];
  /** Platform sectors, written under the train: A, B, C… */
  sectors?: string[];
  /** Where the train goes: left by default. */
  direction?: 'left' | 'right';
  onItemClick?: (name: string) => void;
}

/** Train graph: stations down the side, time across, one line for each train. */
export interface MareySpec extends Base {
  type: 'marey';
  /** In order, with their distance from the first one in km. */
  stations: { name: string; km: number }[];
  /** Times at each station, in the order of `stations`: '07:42' or minutes from midnight; null: it does not stop. */
  trains: { name: string; times: (string | number | null)[]; kind?: string; color?: string }[];
  onItemClick?: (name: string) => void;
}

export type PlacesCharts =
  | MetroSpec
  | DeparturesSpec
  | ArenaSpec
  | ParkingSpec
  | WarehouseSpec
  | RoomsSpec
  | QueueSpec
  | LiftSpec
  | PropertySpec
  | AmenitiesSpec
  | SkylineSpec
  | BusLineSpec
  | ExpoSpec
  | MarinaSpec
  | EnergySpec
  | IsochroneSpec
  | WayfindingSpec
  | TrainSpec
  | MareySpec;
