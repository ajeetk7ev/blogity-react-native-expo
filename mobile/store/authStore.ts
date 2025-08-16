import { create } from "zustand";
import axios from "axios";
import { API_URL } from "@/constants/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";



interface User {
  id: string;
  name: string;
  email: string;
  bio: string;
  profile: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  authIsLoading: boolean;
  register: (
    firstname: string,
    lastname: string,
    email: string,
    password: string
  ) => Promise<any>;
  login: (email: string, password: string) => Promise<any>;
  loadUser: () => Promise<void>;
  logout: () => void;
}



export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  authIsLoading: false,

  register: async (firstname, lastname, email, password) => {
    set({ authIsLoading: true });
    try {
      const res = await axios.post(`${API_URL}/auth/signup`, {
        firstname,
        lastname,
        email,
        password,
      });

      if (res.status === 200 && res.data.success) {
        return { success: true, message: res.data.message || "Registered successfully" };
      }

      // If API returns success: false, return proper object
      return { success: false, error: res.data.message || "Registration failed" };

    } catch (error: any) {
      console.error("Signup error:", error.response?.data || error.message);
      return { success: false, error: error.response?.data?.message || error.message };
    } finally {
      set({ authIsLoading: false });
    }
  },

  login: async (email, password) => {
    set({ authIsLoading: true });
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });

      if (res.status === 200 && res.data.success) {
        const { token, user, message } = res.data;
        await AsyncStorage.setItem("user", JSON.stringify(user));
        await AsyncStorage.setItem("token", token);

        set({ token, user });
        return { success: true, message };
      } else {
        return { success: false, error: res.data.message || "Invalid credentials" };
      }

    } catch (error: any) {
      console.error("Login error:", error.response?.data || error.message);
      return { success: false, error: error.response?.data.message || error.message };
    } finally {
      set({ authIsLoading: false });
    }
  },


  loadUser: async () => {

    try {
      const storedUser = await AsyncStorage.getItem("user");
      const storedToken = await AsyncStorage.getItem("token");
      if (storedUser && storedToken) {
        set({
          user: JSON.parse(storedUser),
          token: storedToken
        });
      }
    } catch (error) {
      console.error("Error loading user from storage:", error);
    } 
  },


  logout:async () => {
      await AsyncStorage.removeItem("user");
      await AsyncStorage.removeItem("token");
      set({ user: null, token: null });
      router.replace('/(tabs)/home');
  },
}));
