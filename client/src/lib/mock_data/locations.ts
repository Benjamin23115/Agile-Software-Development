//Contains the mock locations
import { Location, Restaurant, Gym, CoWorking } from "$lib/classes/location"
import { Category } from "$lib/enums/loc_category";

export const mock_locations: Location[] = [
  new Restaurant(new Location(undefined, 0, Category.Restaurant, "La Tavola", "Hauptplatz 1", 8010, "Graz", 
    "https://www.latavola.com", "info@latavola.com", "+436606065505", 
    "A charming bistro serving traditional dishes with a modern twist in a cozy ambiance.", "Quiet", "Street", 
    "24. Jul", 3.4), "Bistro", "Asian", "Gluten-Free", "€", false, false, false),
  new Restaurant(new Location(undefined, 1, Category.Restaurant, "Wok & Roll", "Herrengasse 16", 8010, "Graz", 
    "https://www.wokandroll.com", "info@wokandroll.com", "+436774743558", 
    "Fast, fun, and full of flavor â€“ Asian fusion street food done right.", "Modern", "Street", "Open now", 4),
    "Fast Food", "Italian", "Vegetarian, Gluten-Free", "€€", true, false, true),
  new Gym(new Location(undefined, 2, Category.Gym, "FitFactory Graz", "Mariahilferstraße 19", 8020, "Graz", 
    "https://www.fitfactorygraz.com", "contact@fitfactorygraz.com", "+436640428566", 
    "A modern training facility offering personalized fitness programs in a sleek environment.", "Trendy", "Underground",
    "Closed", 4.1), true, "CrossFit, Yoga", false, false, true, "Standard", false, false),
  new Gym(new Location(undefined, 3, Category.Gym, "PowerZone", "Volksgartenstraße 6", 8020, "Graz", 
    "https://www.powerzone.com", "contact@powerzone.com", "+436773625882",
    "Family-friendly gym with top-tier equipment and engaging group classes.", "Family-friendly", "Underground",
    "Closed", 2.1), true, "Zumba, Strength Training", true, false, true, "Standard", true, true),
  new CoWorking(new Location(undefined, 4, Category.CoWorking, "WorkNest Graz", "Annenstraße 19", 8020, "Graz",
   "https://www.worknest-graz.com", "contact@worknest-graz.com", "+436761474034", 
   "A modern coworking hub with a strong focus and calm atmosphere.", "Focused", "None", "24/7 Access", 4.4), 
    "100 Mbps", "3", "Shared kitchen", "Flexible Seating", "Startup Pitches"),
  new CoWorking(new Location(undefined, 5, Category.CoWorking, "The Hive", "Dietrichsteinplatz 15", 8010, "Graz", 
    "https://www.the-hive.com", "contact@the-hive.com", "+436760086370", 
    "A vibrant community space with gigabit-speed internet and pet-friendly zones.", "Focused", "None",
    "Flexible", 3.7), "1 Gbps", "None", "Yes", "Sleek and structured, perfect for growing teams and remote professionals.", 
    "Networking Events"),

  // --- Arabic dummy locations ---
  new Restaurant(
    new Location(
      undefined, 100, Category.Restaurant, "قهوة الأندلس", "شارع النخيل 10", 12345, "الرياض",
      "https://www.andalus-cafe.com", "info@andalus-cafe.com", "+966500000000",
      "مقهى عربي تقليدي يقدم القهوة العربية والحلويات في أجواء تراثية.", "heritage", "event_venue", "Open now", 4.7
    ),
    "مقهى", "عربي", "حلويات", "رخيص", false, false, false
  ),
  new CoWorking(
    new Location(
      undefined, 101, Category.CoWorking, "مكتب الهدوء", "طريق الملك فهد 22", 54321, "جدة",
      "https://www.hodoo-office.com", "contact@hodoo-office.com", "+966511111111",
      "مساحة عمل هادئة ومريحة مع أجواء فاخرة.", "luxury", "private_riding_club", "24/7 Access", 4.9
    ),
    "200 Mbps", "5", "مطبخ مشترك", "مقاعد مرنة", "فعاليات أعمال"
  ),
  new Gym(
    new Location(
      undefined, 102, Category.Gym, "نادي الفروسية", "شارع الخيل 5", 67890, "الدمام",
      "https://www.horses-gym.com", "info@horses-gym.com", "+966522222222",
      "تجربة رياضية فريدة مع الخيول العربية الأصيلة.", "pride", "event_venue", "Open now", 4.5
    ),
    true, "ركوب الخيل", false, false, true, "قياسي", false, false
  ),
  new Restaurant(
    new Location(
      undefined, 110, Category.Restaurant, "مزرعة السعادة", "طريق الواحة 15", 11223, "الرياض",
      "https://www.happiness-farm.com", "info@happiness-farm.com", "+966530000001",
      "مزرعة تقدم تجربة ركوب الخيل مع جلسات قهوة عربية.", "calm", "riding_farm", "Open now", 4.5
    ),
    "مزرعة", "عربي", "قهوة عربية", "متوسط", false, false, false
  ),
  new Restaurant(
    new Location(
      undefined, 111, Category.Restaurant, "قاعة الفروسية", "شارع الملك سعود 20", 11456, "الرياض",
      "https://www.equine-hall.com", "info@equine-hall.com", "+966540000002",
      "مكان فعاليات مميز لعروض الخيول العربية.", "pride", "event_venue", "Open now", 4.7
    ),
    "قاعة", "عربي", "فعاليات", "فاخر", false, false, false
  ),
  new Gym(
    new Location(
      undefined, 112, Category.Gym, "مغامرة الصحراء", "صحراء النفود", 11567, "العلا",
      "https://www.desert-adventure.com", "info@desert-adventure.com", "+966550000003",
      "جولات ركوب الخيل في صحراء العلا وقت الغروب.", "heritage", "outdoor_desert_ride", "Open now", 4.6
    ),
    true, "ركوب الخيل", false, false, true, "قياسي", false, false
  ),
  new CoWorking(
    new Location(
      undefined, 113, Category.CoWorking, "نادي النخبة الخاص", "حي العليا 8", 11678, "جدة",
      "https://www.elite-club.com", "info@elite-club.com", "+966560000004",
      "نادي ركوب خاص بتجربة فاخرة وخدمات مميزة.", "luxury", "private_riding_club", "Open now", 4.9
    ),
    "1 Gbps", "20", "خدمات ضيافة", "مقاعد مرنة", "فعاليات خاصة"
  ),
  new Restaurant(
    new Location(
      undefined, 114, Category.Restaurant, "مزرعة العائلة", "طريق الأسرة 22", 11789, "جدة",
      "https://www.family-farm.com", "info@family-farm.com", "+966570000005",
      "مزرعة نشاطات ممتعة للعائلات والأطفال.", "family", "activity_farm", "Open now", 4.3
    ),
    "مزرعة", "عربي", "أنشطة عائلية", "مبتدئ", false, false, false
  )
];