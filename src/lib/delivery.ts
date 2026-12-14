/**
 * Delivery zones. PLACEHOLDER times and fees: confirm with the courier before launch.
 * Map coordinates are in the 830 × 490 viewBox of the Nepal outline (see NEPAL_OUTLINE).
 */
import { toPaisa } from "./format";

export type DeliveryZone = {
  id: string;
  name: string;
  nameNe: string;
  x: number;
  y: number;
  days: number;
  time: string;
  timeNe: string;
  note: string;
  noteNe: string;
  feePaisa: number;
};

export const zones: DeliveryZone[] = [
  { id: "ktm", name: "Kathmandu Valley", nameNe: "काठमाडौँ उपत्यका", x: 532, y: 328, days: 0, time: "Same day", timeNe: "उही दिन", note: "Order by 14:00 NPT for delivery this evening in Kathmandu, Lalitpur and Bhaktapur.", noteNe: "काठमाडौँ, ललितपुर र भक्तपुरमा आजै बेलुका डेलिभरीको लागि दिउँसो २ बजेअघि अर्डर गर्नुहोस्।", feePaisa: 0 },
  { id: "pkr", name: "Pokhara", nameNe: "पोखरा", x: 399, y: 270, days: 1, time: "Next day", timeNe: "भोलिपल्ट", note: "Order by 14:00 NPT and it arrives tomorrow.", noteNe: "दिउँसो २ बजेअघि अर्डर गरे भोलि आइपुग्छ।", feePaisa: toPaisa(250) },
  { id: "btp", name: "Chitwan", nameNe: "चितवन", x: 443, y: 330, days: 1, time: "Next day", timeNe: "भोलिपल्ट", note: "Bharatpur and around. Order by 14:00 NPT.", noteNe: "भरतपुर र वरपर। दिउँसो २ बजेअघि अर्डर गर्नुहोस्।", feePaisa: toPaisa(250) },
  { id: "btw", name: "Butwal", nameNe: "बुटवल", x: 345, y: 328, days: 2, time: "2 days", timeNe: "२ दिन", note: "Butwal, Bhairahawa and around.", noteNe: "बुटवल, भैरहवा र वरपर।", feePaisa: toPaisa(300) },
  { id: "jnk", name: "Janakpur", nameNe: "जनकपुर", x: 592, y: 437, days: 2, time: "2 days", timeNe: "२ दिन", note: "Janakpur and the Madhesh corridor.", noteNe: "जनकपुर र मधेश क्षेत्र।", feePaisa: toPaisa(300) },
  { id: "brt", name: "Biratnagar", nameNe: "विराटनगर", x: 727, y: 462, days: 2, time: "2 days", timeNe: "२ दिन", note: "Biratnagar, Itahari and Dharan.", noteNe: "विराटनगर, इटहरी र धरान।", feePaisa: toPaisa(300) },
  { id: "npj", name: "Nepalgunj", nameNe: "नेपालगन्ज", x: 162, y: 288, days: 3, time: "3 days", timeNe: "३ दिन", note: "Nepalgunj and Banke.", noteNe: "नेपालगन्ज र बाँके।", feePaisa: toPaisa(400) },
  { id: "dhn", name: "Dhangadhi", nameNe: "धनगढी", x: 59, y: 216, days: 4, time: "3 to 4 days", timeNe: "३ देखि ४ दिन", note: "Dhangadhi and the far west.", noteNe: "धनगढी र सुदूरपश्चिम।", feePaisa: toPaisa(400) },
  { id: "rest", name: "Rest of Nepal", nameNe: "बाँकी नेपाल", x: -1, y: -1, days: 5, time: "3 to 5 days", timeNe: "३ देखि ५ दिन", note: "Anywhere our courier reaches. We call to confirm the address.", noteNe: "हाम्रो कुरियर पुग्ने जुनसुकै ठाउँ। ठेगाना पुष्टि गर्न हामी फोन गर्छौँ।", feePaisa: toPaisa(500) },
];

export const getZone = (id: string) => zones.find((z) => z.id === id);

/** Simplified outline of Nepal, hand-traced. Stylised, not for navigation. */
export const NEPAL_OUTLINE =
  "6,203 50,158 100,45 150,20 210,57 300,136 360,158 420,215 500,226 540,260 600,283 670,283 720,311 800,305 820,362 810,441 730,475 650,452 580,452 500,418 430,362 340,356 270,350 180,305 120,249 50,226";
