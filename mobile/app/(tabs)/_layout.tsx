import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Alert, useColorScheme } from "react-native";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "expo-router";


export default function HomeLayout() {
  const colorScheme = useColorScheme();
  const { token } = useAuthStore();
  const router = useRouter();

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: {
          backgroundColor: colorScheme === "dark" ? "#1e293b" : "#f1f5f9",
          borderTopWidth: 1,
          borderTopColor: colorScheme === "dark" ? "#334155" : "#cbd5e1",
          height: 60,
        },
        tabBarActiveTintColor: colorScheme === "dark" ? "#38bdf8" : "#0284c7",
        tabBarInactiveTintColor: colorScheme === "dark" ? "#94a3b8" : "#64748b",

        tabBarIcon: ({ color, size, focused }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === "home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "blogs") {
            iconName = focused ? "book" : "book-outline";
          } else {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="home" options={{ title: "Home" }} />
      <Tabs.Screen name="blogs" options={{ title: "Explore" }} />
      <Tabs.Screen
        name="profile"
        options={{ title: "Profile" }}
        listeners={{
          tabPress: (e) => {
            if (!token) {
              // Prevent default behavior (navigation)
              e.preventDefault();

              // Show alert
              Alert.alert(
                "Login Required",
                "Please log in to access this tab",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Login",
                    onPress: () => router.push("/(auth)/login"),
                  },
                ]
              );
            }
          },
        }}

      />
    </Tabs>
  );
}
