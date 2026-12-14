import type { Dict } from "./en";

/**
 * Nepali strings. Drafted for layout and must be reviewed by a native speaker before launch.
 * Brand and model names stay in Latin script. Prices stay "Rs 2,49,999" in both languages.
 */
const ne: Dict = {
  meta: {
    siteName: "मन्त्र मोबाइल नेपाल",
    tagline: "दुर्लभ वस्तुझैँ सजाइएका फ्ल्यागसिप फोनहरू। सिल गरिएको, IMEI दर्ता भएको, नेपालभर डेलिभरी।",
  },
  a11y: {
    skipToContent: "मुख्य सामग्रीमा जानुहोस्",
    openMenu: "मेनु खोल्नुहोस्",
    closeMenu: "मेनु बन्द गर्नुहोस्",
    previous: "अघिल्लो",
    next: "अर्को",
    language: "भाषा",
  },
  nav: {
    iphone: "iPhone",
    samsung: "Samsung",
    pixel: "Pixel",
    other: "अन्य",
    trueSize: "वास्तविक आकार",
    findMyPhone: "मेरो फोन खोज्नुहोस्",
    cart: "कार्ट",
    track: "अर्डर ट्र्याक गर्नुहोस्",
    returns: "फिर्ता",
    warranty: "वारेन्टी",
    payingConnectIps: "connectIPS बाट भुक्तानी",
    gift: "उपहार मोड",
  },
  lang: { en: "English", ne: "नेपाली", short: { en: "EN", ne: "नेपाली" } },
  cta: {
    explore: "हेर्नुहोस्",
    findMyPhone: "मेरो फोन खोज्नुहोस्",
    enterRoom: "कोठाभित्र जानुहोस्",
    addToBag: "झोलामा राख्नुहोस्",
    buyConnectIps: "connectIPS बाट किन्नुहोस्",
    reserve: "अहिले आरक्षण, पछि भुक्तानी",
    whatsapp: "WhatsApp",
  },
  price: {
    from: "देखि",
    inclVat: "भ्याटसहित",
    vatNote: "सबै मूल्य नेपाली रुपैयाँमा, १३% भ्याटसहित।",
  },
  label: {
    room: "कोठा",
    onView: "प्रदर्शनमा",
    inStock: "स्टकमा छ",
    lowStock: "{n} वटा मात्र बाँकी",
    outOfStock: "स्टकमा छैन",
    sealed: "सिल गरिएको",
    imeiRegistered: "IMEI दर्ता भएको",
    placeholder: "नमुना चित्र",
  },
  legal: {
    independent: "स्वतन्त्र विक्रेता। Apple, Samsung वा Google सँग आबद्ध वा उनीहरूद्वारा समर्थित छैन।",
  },
  footer: {
    shop: "किनमेल",
    help: "सहायता",
    summitTitle: "शिखरबाट",
    summitAccent: "नमस्ते।",
    whatsappLine: "किन्नुअघि केही सोध्नु छ? WhatsApp मा बिहान ९ देखि बेलुका ८ बजेसम्म अङ्ग्रेजी वा नेपालीमा जवाफ पाउनुहुन्छ।",
  },
};

export default ne;
