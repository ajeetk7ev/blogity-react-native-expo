import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from "react-native";
import { Link } from "expo-router";
import React, { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "expo-router";

export default function SignUp() {
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { authIsLoading, register } = useAuthStore();
  const router = useRouter();

  const handleSignUp = async () => {
    const result = await register(firstname, lastname, email, password);
    console.log("RESULT IS", result);

    // Check for exact success
    if (result.success) {
      // Clear fields
      setFirstname("");
      setLastname("");
      setEmail("");
      setPassword("");


      router.push("/(auth)/login");

    } else {
      Alert.alert("Error", result?.error || "Signup failed");
    }
  };



  return (
    <ScrollView
      className="flex-1 bg-slate-900 px-6 py-12"
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <View className="flex-1 justify-center ">
        {/* Header */}
        <Text className="text-3xl font-bold text-slate-100 mb-2 text-center">Create Account</Text>
        <Text className="text-slate-400 mb-8 text-center">
          Sign up to start exploring amazing blogs.
        </Text>

        {/* First Name */}
        <TextInput
          className="bg-slate-800 text-slate-100 px-4 py-3 rounded-lg mb-4"
          placeholder="First Name"
          placeholderTextColor="#94a3b8"
          value={firstname}
          onChangeText={setFirstname}
        />
        {/* Last  Name */}
        <TextInput
          className="bg-slate-800 text-slate-100 px-4 py-3 rounded-lg mb-4"
          placeholder="Last Name"
          placeholderTextColor="#94a3b8"
          value={lastname}
          onChangeText={setLastname}
        />



        {/* Email */}
        <TextInput
          className="bg-slate-800 text-slate-100 px-4 py-3 rounded-lg mb-4"
          placeholder="Email"
          placeholderTextColor="#94a3b8"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        {/* Password */}
        <TextInput
          className="bg-slate-800 text-slate-100 px-4 py-3 rounded-lg mb-6"
          placeholder="Password"
          placeholderTextColor="#94a3b8"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          className="bg-slate-700 py-3 rounded-lg mb-6"
          onPress={handleSignUp}
          disabled={authIsLoading}
        >
          {authIsLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text className="text-center text-slate-100 font-semibold">Sign Up</Text>
          )}
        </TouchableOpacity>

        {/* Navigation to Login */}
        <View className="flex-row justify-center">
          <Text className="text-slate-400">Already have an account? </Text>
          <Link href="/login" asChild>
            <TouchableOpacity>
              <Text className="text-slate-200 font-semibold">Login</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}
