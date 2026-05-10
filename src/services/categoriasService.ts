import { Category, CategoryType } from "../types/finance";

export const defaultCategories: Category[] = [
  { id: "education", name: "Educação", color: "#5C6BC0", icon: "GraduationCap" },
  { id: "food", name: "Alimentação", color: "#EF5350", icon: "Utensils" },
  { id: "health", name: "Saúde", color: "#42A5F5", icon: "Heart" },
  { id: "transport", name: "Transporte", color: "#7E57C2", icon: "Car" },
  { id: "leisure", name: "Lazer", color: "#FF7043", icon: "Music" },
  { id: "investment", name: "Investimentos", color: "#66BB6A", icon: "TrendingUp" },
  { id: "pets", name: "Pets", color: "#FFA726", icon: "DogIcon" },
  { id: "other", name: "Outros", color: "#78909C", icon: "Tag" },
];

export const getCategoryById = (categoryId: CategoryType): Category | undefined =>
  defaultCategories.find((c) => c.id === categoryId);
