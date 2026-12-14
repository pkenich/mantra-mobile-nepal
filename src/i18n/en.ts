/** English strings. ne.ts must have exactly the same shape (enforced by the Dict type). */
const en = {
  meta: {
    siteName: "Mantra Mobile Nepal",
    tagline: "Flagship phones, kept like rare objects. Sealed, IMEI registered, delivered across Nepal.",
  },
  a11y: {
    skipToContent: "Skip to content",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    previous: "Previous",
    next: "Next",
    language: "Language",
  },
  nav: {
    iphone: "iPhone",
    samsung: "Samsung",
    pixel: "Pixel",
    other: "Other",
    trueSize: "True size",
    findMyPhone: "Find my phone",
    cart: "Cart",
    track: "Track an order",
    returns: "Returns",
    warranty: "Warranty",
    payingConnectIps: "Paying with connectIPS",
    gift: "Gift mode",
  },
  lang: { en: "English", ne: "नेपाली", short: { en: "EN", ne: "नेपाली" } },
  cta: {
    explore: "Explore",
    findMyPhone: "Find my phone",
    enterRoom: "Enter the room",
    addToBag: "Add to bag",
    buyConnectIps: "Buy with connectIPS",
    reserve: "Reserve now, pay later",
    whatsapp: "WhatsApp",
  },
  price: {
    from: "From",
    inclVat: "incl. VAT",
    vatNote: "Prices in NPR include 13% VAT.",
  },
  label: {
    room: "Room",
    onView: "On view",
    inStock: "In stock",
    lowStock: "Only {n} left",
    outOfStock: "Out of stock",
    sealed: "Sealed",
    imeiRegistered: "IMEI registered",
    placeholder: "Placeholder art",
  },
  legal: {
    independent: "Independent retailer. Not affiliated with or endorsed by Apple, Samsung or Google.",
  },
  footer: {
    shop: "Shop",
    help: "Help",
    summitTitle: "Namaste from",
    summitAccent: "the summit.",
    whatsappLine: "Questions before you buy? A person answers on WhatsApp, 9:00 to 20:00 NPT, in English or Nepali.",
  },
};

export default en;

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };
export type Dict = Widen<typeof en>;
