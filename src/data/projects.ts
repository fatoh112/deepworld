export type Category =
  | "all" | "orphans" | "health" | "food" | "education" | "water" | "shelter";

export interface Project {
  id: number;
  title: string;
  category: Exclude<Category, "all">;
  summary: string;
  goal: number;
  raised: number;
  image: string;
  createdAt: string;
}

export const categories: { value: Category; label: string }[] = [
  { value: "all", label: "جميع المشاريع" },
  { value: "orphans", label: "كفالة يتيم" },
  { value: "health", label: "الصحة" },
  { value: "food", label: "الأمن الغذائي" },
  { value: "education", label: "التعليم" },
  { value: "water", label: "المياه" },
  { value: "shelter", label: "الإيواء" },
];

export const categoryLabel = (c: Project["category"]) =>
  categories.find((x) => x.value === c)?.label ?? "";

// Placeholder data, shown only with ?demo. Replace with real projects.
export const projects: Project[] = [
  { id: 1, title: "آبار مياه نظيفة", category: "water", summary: "حفر وإصلاح آبار لقرى لا تتوفر فيها مياه شرب آمنة.", goal: 50000, raised: 32000, image: "", createdAt: "2026-11-01" },
  { id: 2, title: "عيادة متنقلة", category: "health", summary: "وحدة متنقلة تقدم الفحص الأساسي والدواء في المناطق النائية.", goal: 80000, raised: 61000, image: "", createdAt: "2026-10-12" },
  { id: 3, title: "سلال غذائية للأسر", category: "food", summary: "طرود غذائية شهرية للأسر المحتاجة خلال فصل الشتاء.", goal: 30000, raised: 27500, image: "", createdAt: "2026-11-20" },
  { id: 4, title: "دروس مسائية", category: "education", summary: "تقوية دراسية للأطفال الذين تأخروا بسبب النزوح.", goal: 20000, raised: 4000, image: "", createdAt: "2026-11-25" },
  { id: 5, title: "حقائب إيواء الشتاء", category: "shelter", summary: "خيام وبطانيات ومواد عزل للأسر النازحة.", goal: 45000, raised: 18000, image: "", createdAt: "2026-09-30" },
  { id: 6, title: "كفالة يتيم", category: "orphans", summary: "دعم شهري يغطي التعليم والغذاء والرعاية الصحية ليتيم.", goal: 12000, raised: 9000, image: "", createdAt: "2026-08-15" },
];

// Illustration per category, expected at public/images/<category>.webp.
export const categoryImage = (c: Project["category"]) => `/images/${c}.webp`;

