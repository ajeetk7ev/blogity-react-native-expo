import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { authIsLoading, login } = useAuthStore();

  const handleLogin = async () => {
    const result = await login(email, password);
    if (result.success) {
      setEmail('');
      setPassword('');
      router.push('/(tabs)/home');
    } else {
      Alert.alert("Error", result.error);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-slate-900 px-6 py-12 ">
      <View className="flex-1 justify-center ">
        {/* Back Button */}
        <TouchableOpacity
          className="mb-6"
          onPress={() => router.push('/(tabs)/home')}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        {/* Header */}
        <View className="justify-center">
          <Text className="text-3xl font-bold text-slate-100 mb-6 text-center">Welcome Back</Text>
          <Text className="text-slate-400 text-center mb-8">Log in to continue reading blogs</Text>

          {/* Email Input */}
          <TextInput
            className="bg-slate-800 text-slate-200 rounded-lg px-4 py-3 mb-4"
            placeholder="Email"
            placeholderTextColor="#94a3b8"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          {/* Password Input */}
          <TextInput
            className="bg-slate-800 text-slate-200 rounded-lg px-4 py-3 mb-2"
            placeholder="Password"
            placeholderTextColor="#94a3b8"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {/* Forgot Password */}
          <TouchableOpacity className="mb-6" onPress={() => console.log("Forgot Password")}>
            <Text className="text-slate-400 text-sm text-right">Forgot Password?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity
            className="bg-slate-700 py-3 rounded-lg mb-6"
            onPress={handleLogin}
            disabled={authIsLoading}
          >
            {authIsLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text className="text-center text-slate-100 font-semibold">Log In</Text>
            )}
          </TouchableOpacity>

          {/* Navigate to Signup */}
          <View className="flex-row justify-center">
            <Text className="text-slate-400">Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push("/signup")}>
              <Text className="text-slate-100 font-medium">Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
