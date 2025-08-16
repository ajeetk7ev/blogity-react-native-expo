// store/blogStore.ts
import { create } from "zustand";
import axios from "axios";
import { API_URL } from "@/constants/api";
import Blog from "@/types";


interface BlogState {
  blogs: Blog[];
  blogIsLoading: boolean;
  fetchBlogs: () => Promise<void>;
  addBlog: (newBlog: any) => Promise<void>;
}

export const useBlogStore = create<BlogState>((set) => ({
  blogs: [],
  blogIsLoading: false,

  fetchBlogs: async () => {
    try {
      set({ blogIsLoading: true });
      const res = await axios.get(`${API_URL}/blogs`);
      set({ blogs: res.data.blogs });
    } catch (err: any) {
    }finally{
        set({blogIsLoading:false});
    }
  },

  addBlog: async (newBlog) => {
    try {
      set({ blogIsLoading: true});
      const res = await axios.post("http://192.168.150.220:3000/api/blogs", newBlog);
      set((state) => ({
        blogs: [res.data.blog, ...state.blogs],
        isLoading: false
      }));
    } catch (err: any) {
      set({ blogIsLoading: false });
    }
  }
}));
