import { create } from "zustand";
import axios from "axios";
import { API_URL } from "@/constants/api";

// Category type
export interface Category {
  _id: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

// Store type
interface CategoryStore {
  categories: Category[];
  categoryLoading: boolean;
  fetchCategories: () => Promise<void>;
}

const useCategoryStore = create<CategoryStore>((set) => ({
  categories: [],
  categoryLoading: false,

  fetchCategories: async () => {
    try {
      set({ categoryLoading: true });
      const res = await axios.get<{ categories: Category[] }>(`${API_URL}/category`);
      set({ categories: res.data.categories || [] });
    } catch (err) {
      console.error("Error fetching categories:", err);
    } finally {
      set({ categoryLoading: false });
    }
  },
}));

export default useCategoryStore;
