// District data for Bangladesh (64 districts).
// Population: BBS Population & Housing Census 2022 (enumerated figures, via Wikipedia).
// Area: km², BBS. "terrain", "knownFor" and "wonder" are curated descriptions.
// Grid position (q, r) is a hand-tuned hex cartogram: odd rows are shifted right by half a tile.

export type Terrain =
  | "urban"
  | "plains"
  | "barind"
  | "char"
  | "haor"
  | "tea"
  | "hills"
  | "coastal"
  | "mangrove";

export type Division =
  | "Dhaka"
  | "Chattogram"
  | "Rajshahi"
  | "Khulna"
  | "Barishal"
  | "Sylhet"
  | "Rangpur"
  | "Mymensingh";

export interface District {
  id: string;
  name: string;
  nameBn: string;
  division: Division;
  population: number;
  areaKm2: number;
  terrain: Terrain;
  knownFor: string;
  knownForBn: string;
  wonder?: { name: string; nameBn: string };
  q: number;
  r: number;
}

type Row = [
  string, // name
  string, // nameBn
  Division,
  number, // population
  number, // area
  Terrain,
  string, // knownFor
  string, // knownForBn
  number, // q
  number, // r
  [string, string]?, // wonder
];

const rows: Row[] = [
  // ---- Rangpur ----
  ["Panchagarh", "পঞ্চগড়", "Rangpur", 1179843, 1405, "plains", "Northernmost district; Kanchenjunga views from Tetulia, flat-land tea gardens", "সবচেয়ে উত্তরের জেলা; তেঁতুলিয়া থেকে কাঞ্চনজঙ্ঘা দেখা যায়, সমতলের চা বাগান", 1, 0],
  ["Thakurgaon", "ঠাকুরগাঁও", "Rangpur", 1533894, 1781, "plains", "Wheat, sugarcane and the Tangon river", "গম, আখ আর টাঙ্গন নদী", 0, 1],
  ["Nilphamari", "নীলফামারী", "Rangpur", 2092568, 1547, "plains", "Saidpur railway workshop and Uttara EPZ", "সৈয়দপুর রেলওয়ে কারখানা ও উত্তরা ইপিজেড", 1, 1],
  ["Lalmonirhat", "লালমনিরহাট", "Rangpur", 1428406, 1247, "char", "Teesta Barrage and the Tin Bigha corridor", "তিস্তা ব্যারেজ ও তিন বিঘা করিডোর", 2, 1],
  ["Dinajpur", "দিনাজপুর", "Rangpur", 3315238, 3444, "plains", "Litchis, fine rice and the terracotta Kantajew Temple", "লিচু, চিকন চাল আর পোড়ামাটির কান্তজিউ মন্দির", 1, 2, ["Kantajew Temple", "কান্তজিউ মন্দির"]],
  ["Rangpur", "রংপুর", "Rangpur", 3169615, 2401, "plains", "Tajhat Palace and Haribhanga mangoes", "তাজহাট জমিদারবাড়ি ও হাঁড়িভাঙ্গা আম", 2, 2],
  ["Kurigram", "কুড়িগ্রাম", "Rangpur", 2329161, 2245, "char", "Brahmaputra and Dharla river islands (chars)", "ব্রহ্মপুত্র ও ধরলার চরাঞ্চল", 3, 2],
  ["Joypurhat", "জয়পুরহাট", "Rajshahi", 956430, 1012, "barind", "Potatoes and the Joypurhat sugar mill", "আলু ও জয়পুরহাট চিনিকল", 1, 3],
  ["Gaibandha", "গাইবান্ধা", "Rangpur", 2562232, 2115, "char", "Char lands where the Teesta meets the Jamuna", "তিস্তা-যমুনার চরাঞ্চল", 2, 3],
  // ---- Mymensingh / Sylhet north ----
  ["Jamalpur", "জামালপুর", "Mymensingh", 2499737, 2115, "char", "Nakshi kantha embroidery along the Jamuna", "যমুনা পাড়ের নকশিকাঁথা", 3, 3],
  ["Sherpur", "শেরপুর", "Mymensingh", 1501853, 1365, "hills", "Garo Hills foothills and Gajni resort", "গারো পাহাড়ের পাদদেশ ও গজনী অবকাশ", 4, 3],
  ["Netrokona", "নেত্রকোনা", "Mymensingh", 2324856, 2794, "haor", "Birishiri's blue china-clay lakes and haor wetlands", "বিরিশিরির নীল চীনামাটির হ্রদ ও হাওর", 5, 3],
  ["Sunamganj", "সুনামগঞ্জ", "Sylhet", 2695495, 3747, "haor", "Tanguar Haor, a Ramsar wetland", "রামসার জলাভূমি টাঙ্গুয়ার হাওর", 6, 3, ["Tanguar Haor", "টাঙ্গুয়ার হাওর"]],
  ["Sylhet", "সিলেট", "Sylhet", 3857037, 3452, "tea", "Tea gardens, Jaflong and the Ratargul swamp forest", "চা বাগান, জাফলং ও রাতারগুল জলাবন", 7, 3, ["Ratargul Swamp Forest", "রাতারগুল জলাবন"]],
  // ---- Row 4 ----
  ["Chapai Nawabganj", "চাঁপাইনবাবগঞ্জ", "Rajshahi", 1835527, 1703, "barind", "Mango capital; the Choto Sona Mosque", "আমের রাজধানী; ছোট সোনা মসজিদ", 0, 4],
  ["Naogaon", "নওগাঁ", "Rajshahi", 2784598, 3436, "barind", "Rice granary and the Paharpur Buddhist Vihara", "ধানের ভান্ডার ও পাহাড়পুর বৌদ্ধবিহার", 1, 4, ["Paharpur Vihara", "পাহাড়পুর বৌদ্ধবিহার"]],
  ["Bogura", "বগুড়া", "Rajshahi", 3734300, 2899, "plains", "Mahasthangarh ruins and famous doi (yogurt)", "মহাস্থানগড় ও বগুড়ার দই", 2, 4, ["Mahasthangarh", "মহাস্থানগড়"]],
  ["Sirajganj", "সিরাজগঞ্জ", "Rajshahi", 3357708, 2402, "char", "Jamuna Bridge and handloom weaving", "যমুনা সেতু ও তাঁতশিল্প", 3, 4],
  ["Tangail", "টাঙ্গাইল", "Dhaka", 4037608, 3414, "plains", "Tangail saree, Porabari chomchom and Madhupur sal forest", "টাঙ্গাইল শাড়ি, পোড়াবাড়ির চমচম ও মধুপুর শালবন", 4, 4],
  ["Mymensingh", "ময়মনসিংহ", "Mymensingh", 5899052, 4395, "plains", "Agricultural University, Brahmaputra banks, Muktagacha monda", "কৃষি বিশ্ববিদ্যালয়, ব্রহ্মপুত্র তীর, মুক্তাগাছার মণ্ডা", 5, 4],
  ["Kishoreganj", "কিশোরগঞ্জ", "Dhaka", 3267630, 2689, "haor", "Haor wetlands and the Pagla Mosque", "হাওরাঞ্চল ও পাগলা মসজিদ", 6, 4],
  ["Habiganj", "হবিগঞ্জ", "Sylhet", 2358886, 2637, "tea", "Satchari National Park and gas fields", "সাতছড়ি জাতীয় উদ্যান ও গ্যাসক্ষেত্র", 7, 4],
  ["Moulvibazar", "মৌলভীবাজার", "Sylhet", 2123445, 2799, "tea", "Sreemangal tea capital, Lawachara forest, Madhabkunda falls", "চায়ের রাজধানী শ্রীমঙ্গল, লাউয়াছড়া, মাধবকুণ্ড জলপ্রপাত", 8, 4],
  // ---- Row 5 ----
  ["Rajshahi", "রাজশাহী", "Rajshahi", 2915013, 2425, "barind", "Silk, mangoes, Puthia temples on the Padma", "রেশম, আম, পুঠিয়ার মন্দির ও পদ্মা", 0, 5],
  ["Natore", "নাটোর", "Rajshahi", 1859921, 1900, "plains", "Chalan Beel wetland and kanchagolla sweets", "চলন বিল ও কাঁচাগোল্লা", 1, 5],
  ["Pabna", "পাবনা", "Rajshahi", 2909622, 2376, "plains", "Hardinge Bridge and the Rooppur nuclear power plant", "হার্ডিঞ্জ ব্রিজ ও রূপপুর পারমাণবিক বিদ্যুৎকেন্দ্র", 2, 5],
  ["Manikganj", "মানিকগঞ্জ", "Dhaka", 1558024, 1384, "plains", "Baliati Palace and Padma-Jamuna river ports", "বালিয়াটি জমিদারবাড়ি ও পদ্মা-যমুনার ঘাট", 3, 5],
  ["Gazipur", "গাজীপুর", "Dhaka", 5263474, 1806, "urban", "Garment factories and Bhawal National Park", "পোশাক কারখানা ও ভাওয়াল জাতীয় উদ্যান", 4, 5],
  ["Narsingdi", "নরসিংদী", "Dhaka", 2584452, 1150, "plains", "Textile hub and the ancient Wari-Bateshwar site", "বস্ত্রশিল্প ও প্রাচীন উয়ারী-বটেশ্বর", 5, 5],
  ["Brahmanbaria", "ব্রাহ্মণবাড়িয়া", "Chattogram", 3306559, 1881, "plains", "Titas gas field and chhanamukhi sweets", "তিতাস গ্যাসক্ষেত্র ও ছানামুখী", 6, 5],
  // ---- Row 6 ----
  ["Meherpur", "মেহেরপুর", "Khulna", 705356, 742, "plains", "Mujibnagar, seat of the 1971 provisional government", "মুজিবনগর, ১৯৭১-এর অস্থায়ী সরকারের স্থান", 0, 6],
  ["Kushtia", "কুষ্টিয়া", "Khulna", 2149692, 1609, "plains", "Lalon's shrine and Tagore's Shilaidaha Kuthibari", "লালনের আখড়া ও রবীন্দ্রনাথের শিলাইদহ কুঠিবাড়ি", 1, 6],
  ["Rajbari", "রাজবাড়ী", "Dhaka", 1189821, 1092, "char", "Goalundo ferry ghat where the Padma meets the Jamuna", "পদ্মা-যমুনার মিলনস্থল গোয়ালন্দ ঘাট", 2, 6],
  ["Faridpur", "ফরিদপুর", "Dhaka", 2162876, 2053, "plains", "Golden jute fields along the Padma", "পদ্মা পাড়ের সোনালি পাট", 3, 6],
  ["Dhaka", "ঢাকা", "Dhaka", 14734701, 1464, "urban", "The capital: Lalbagh Fort, Ahsan Manzil, Old Dhaka", "রাজধানী: লালবাগ কেল্লা, আহসান মঞ্জিল, পুরান ঢাকা", 4, 6, ["Lalbagh Fort", "লালবাগ কেল্লা"]],
  ["Narayanganj", "নারায়ণগঞ্জ", "Dhaka", 3909138, 684, "urban", "Knitwear industry, Jamdani weaving, ancient Sonargaon", "নিটওয়্যার, জামদানি ও প্রাচীন সোনারগাঁও", 5, 6],
  ["Cumilla", "কুমিল্লা", "Chattogram", 6212216, 3146, "plains", "Rasmalai, khadi cloth and the Mainamati ruins", "রসমালাই, খাদি আর ময়নামতি", 6, 6, ["Shalban Vihara", "শালবন বিহার"]],
  // ---- Row 7 ----
  ["Chuadanga", "চুয়াডাঙ্গা", "Khulna", 1234066, 1174, "plains", "Carew & Co. sugar and distillery at Darshana", "দর্শনার কেরু অ্যান্ড কোং", 0, 7],
  ["Jhenaidah", "ঝিনাইদহ", "Khulna", 1771304, 1965, "plains", "Farmland and the Naldanga temple complex", "কৃষিভূমি ও নলডাঙ্গা মন্দির", 1, 7],
  ["Magura", "মাগুরা", "Khulna", 1033115, 1039, "plains", "Raja Sitaram's palace ruins on the Madhumati", "মধুমতী তীরে রাজা সীতারামের প্রাসাদ", 2, 7],
  ["Madaripur", "মাদারীপুর", "Dhaka", 1293027, 1125, "plains", "Arial Khan river and the Padma Bridge approach", "আড়িয়াল খাঁ নদী ও পদ্মা সেতুর সংযোগ", 3, 7],
  ["Munshiganj", "মুন্সীগঞ্জ", "Dhaka", 1625418, 1004, "plains", "Potatoes, historic Bikrampur and the Padma Bridge (Mawa)", "আলু, ঐতিহাসিক বিক্রমপুর ও পদ্মা সেতু (মাওয়া)", 4, 7, ["Padma Bridge", "পদ্মা সেতু"]],
  ["Chandpur", "চাঁদপুর", "Chattogram", 2635748, 1645, "char", "Hilsa (ilish) capital at the Padma-Meghna confluence", "পদ্মা-মেঘনার মোহনায় ইলিশের বাড়ি", 5, 7],
  ["Feni", "ফেনী", "Chattogram", 1648896, 990, "plains", "Muhuri irrigation project and the Feni river", "মুহুরী সেচ প্রকল্প ও ফেনী নদী", 6, 7],
  ["Khagrachhari", "খাগড়াছড়ি", "Chattogram", 714119, 2749, "hills", "Alutila cave and hill-tribe culture", "আলুটিলা গুহা ও পাহাড়ি সংস্কৃতি", 7, 7],
  // ---- Row 8 ----
  ["Jashore", "যশোর", "Khulna", 3076849, 2607, "plains", "Godkhali flower fields, date molasses, Benapole land port", "গদখালীর ফুল, খেজুরের গুড়, বেনাপোল স্থলবন্দর", 1, 8],
  ["Narail", "নড়াইল", "Khulna", 788673, 968, "plains", "Chitra river and painter S. M. Sultan's home", "চিত্রা নদী ও শিল্পী এস এম সুলতানের বাড়ি", 2, 8],
  ["Gopalganj", "গোপালগঞ্জ", "Dhaka", 1295053, 1469, "haor", "Madhumati river and low-lying beel wetlands", "মধুমতী নদী ও বিলাঞ্চল", 3, 8],
  ["Shariatpur", "শরীয়তপুর", "Dhaka", 1294561, 1174, "char", "Padma riverbanks and the Jajira end of the Padma Bridge", "পদ্মার তীর ও পদ্মা সেতুর জাজিরা প্রান্ত", 4, 8],
  ["Lakshmipur", "লক্ষ্মীপুর", "Chattogram", 1938111, 1440, "coastal", "Soybean and coconut on the Meghna estuary", "মেঘনা মোহনায় সয়াবিন ও নারকেল", 5, 8],
  ["Noakhali", "নোয়াখালী", "Chattogram", 3625252, 3686, "coastal", "Nijhum Dwip deer island and the Gandhi Ashram", "নিঝুম দ্বীপের হরিণ ও গান্ধী আশ্রম", 6, 8],
  ["Chattogram", "চট্টগ্রাম", "Chattogram", 9169464, 5283, "coastal", "Main seaport, Patenga beach, Karnaphuli tunnel", "প্রধান সমুদ্রবন্দর, পতেঙ্গা সৈকত, কর্ণফুলী টানেল", 7, 8],
  ["Rangamati", "রাঙ্গামাটি", "Chattogram", 647587, 6116, "hills", "Kaptai Lake, the hanging bridge and Sajek Valley", "কাপ্তাই হ্রদ, ঝুলন্ত সেতু ও সাজেক ভ্যালি", 8, 8, ["Kaptai Lake", "কাপ্তাই হ্রদ"]],
  // ---- Row 9 ----
  ["Satkhira", "সাতক্ষীরা", "Khulna", 2196581, 3817, "mangrove", "Western Sundarbans, shrimp farms and sandesh", "পশ্চিম সুন্দরবন, চিংড়ি ঘের ও সন্দেশ", 1, 9],
  ["Khulna", "খুলনা", "Khulna", 2613385, 4394, "mangrove", "Gateway to the Sundarbans, home of the Royal Bengal tiger", "সুন্দরবনের প্রবেশদ্বার, রয়েল বেঙ্গল টাইগারের আবাস", 2, 9, ["Sundarbans", "সুন্দরবন"]],
  ["Bagerhat", "বাগেরহাট", "Khulna", 1613079, 3959, "mangrove", "Sixty Dome Mosque and Mongla port", "ষাট গম্বুজ মসজিদ ও মোংলা বন্দর", 3, 9, ["Sixty Dome Mosque", "ষাট গম্বুজ মসজিদ"]],
  ["Jhalokati", "ঝালকাঠি", "Barishal", 661161, 707, "plains", "Bhimruli floating guava market", "ভীমরুলীর ভাসমান পেয়ারা বাজার", 4, 9],
  ["Barishal", "বরিশাল", "Barishal", 2570450, 2785, "plains", "'Venice of Bengal': rivers, launches and Durga Sagar", "'বাংলার ভেনিস': নদী, লঞ্চ ও দুর্গাসাগর", 5, 9],
  ["Bhola", "ভোলা", "Barishal", 1932514, 3403, "coastal", "Bangladesh's largest island, with gas fields", "দেশের সবচেয়ে বড় দ্বীপ, গ্যাসক্ষেত্র", 6, 9],
  ["Bandarban", "বান্দরবান", "Chattogram", 481109, 4479, "hills", "Highest peaks: Keokradong, Nilgiri, Nafakhum falls", "সর্বোচ্চ চূড়া: কেওক্রাডং, নীলগিরি, নাফাখুম", 7, 9],
  // ---- Row 10 ----
  ["Pirojpur", "পিরোজপুর", "Barishal", 1198193, 1278, "plains", "Swarupkathi floating markets and coconut groves", "স্বরূপকাঠির ভাসমান বাজার ও নারকেল বাগান", 3, 10],
  ["Barguna", "বরগুনা", "Barishal", 1010530, 1831, "coastal", "Tengragiri forest and coastal fishing", "টেংরাগিরি বন ও উপকূলীয় মাছ ধরা", 4, 10],
  ["Patuakhali", "পটুয়াখালী", "Barishal", 1727254, 3221, "coastal", "Kuakata beach (sunrise and sunset) and Payra port", "কুয়াকাটা সৈকত (সূর্যোদয়-সূর্যাস্ত) ও পায়রা বন্দর", 5, 10, ["Kuakata Beach", "কুয়াকাটা সৈকত"]],
  ["Cox's Bazar", "কক্সবাজার", "Chattogram", 2823265, 2492, "coastal", "World's longest natural sea beach and Saint Martin's Island", "বিশ্বের দীর্ঘতম প্রাকৃতিক সমুদ্রসৈকত ও সেন্ট মার্টিন", 7, 10, ["Cox's Bazar Beach", "কক্সবাজার সৈকত"]],
];

export const districts: District[] = rows.map(
  ([name, nameBn, division, population, areaKm2, terrain, knownFor, knownForBn, q, r, wonder]) => ({
    id: name.toLowerCase().replace(/[^a-z]+/g, "-"),
    name,
    nameBn,
    division,
    population,
    areaKm2,
    terrain,
    knownFor,
    knownForBn,
    q,
    r,
    wonder: wonder ? { name: wonder[0], nameBn: wonder[1] } : undefined,
  }),
);

export const divisionsBn: Record<Division, string> = {
  Dhaka: "ঢাকা",
  Chattogram: "চট্টগ্রাম",
  Rajshahi: "রাজশাহী",
  Khulna: "খুলনা",
  Barishal: "বরিশাল",
  Sylhet: "সিলেট",
  Rangpur: "রংপুর",
  Mymensingh: "ময়মনসিংহ",
};

export const density = (d: District) => d.population / d.areaKm2;
