import { View, Text, ScrollView, Image, TouchableOpacity } from "react-native";
import { useState, useEffect } from "react";
import { Link, useRouter } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import { useBlogStore } from "@/store/blogStore";
import { Ionicons } from "@expo/vector-icons";
import useCategoryStore from "@/store/categoryStore";

export default function HomeScreen() {
  const router = useRouter();
  const { token } = useAuthStore();
  const { blogs, fetchBlogs } = useBlogStore();
  const {categories, fetchCategories} = useCategoryStore(); 
  const [selectedCategory, setSelectedCategory] = useState("All");
  

  useEffect(() => {
    fetchBlogs();
    fetchCategories();
  }, []);

  const filteredBlogs =
    selectedCategory === "All"
      ? blogs
      : blogs.filter((b) => b.category?.name === selectedCategory);

  return (
    <ScrollView className="flex-1 bg-slate-900 px-4 pt-6">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-6">
        <Text className="text-2xl font-bold text-slate-100">Blogify</Text>

        {token ? (
          <TouchableOpacity 
          onPress={()=> router.push('/blogs/createBlog')}
          className="flex-row items-center bg-pink-500 px-3 py-2 rounded-lg">
            <Ionicons name="create-outline" size={20} color="#fff" />
            <Text className="text-white ml-2 font-medium">Write Blog</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            className="bg-slate-700 px-4 py-2 rounded-lg"
            onPress={() => router.push("/(auth)/login")}
          >
            <Text className="text-slate-200 font-medium">Login</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat._id}
            className={`px-4 py-2 rounded-full mr-2 ${
              selectedCategory === cat.name ? "bg-slate-600" : "bg-slate-800"
            }`}
            onPress={() => setSelectedCategory(cat.name)}
          >
            <Text
              className={`${
                selectedCategory === cat.name ? "text-slate-100" : "text-slate-400"
              }`}
            >
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Blog Cards */}
      {filteredBlogs.length === 0 && (
        <View className="bg-slate-800 p-4 rounded-lg shadow-md">
          <Text className="text-slate-300 text-center text-base">
            No related blogs found in the{" "}
            <Text className="text-pink-400 font-semibold">{selectedCategory}</Text>{" "}
            category. Check back later for updates!
          </Text>
        </View>
      )}

      {filteredBlogs.map((blog) => (
        <Link
          key={blog._id}
          className="bg-slate-800 rounded-xl mb-6 overflow-hidden shadow-md"
          href={{
            pathname: "/blogs/[id]",
            params: { id: blog._id },
          }}
        >
          <Image
            source={{ uri: blog.image }}
            className="w-full h-48"
            resizeMode="cover"
          />
          <View className="p-4">
            <Text className="text-lg font-semibold text-slate-100">
              {blog.title}
            </Text>
            <Text className="text-slate-400 mt-1" numberOfLines={2}>
              {blog.content}
            </Text>

            {/* Author */}
            <View className="flex-row items-center mt-4 justify-between">
              <View className="flex flex-row gap-2">
                <Image
                  source={{ uri: blog.author?.profile }}
                  className="w-8 h-8 rounded-full mr-2"
                />
                <View>
                  <Text className="text-slate-300 text-sm">
                    {blog.author?.name}
                  </Text>
                  <Text className="text-slate-500 text-xs">
                    {blog.readTime} min • {blog.category?.name}
                  </Text>
                </View>
              </View>

              <Text className="bg-pink-500 px-3 py-1 rounded-md text-white font-semibold">
                {blog.category?.name}
              </Text>
            </View>
          </View>
        </Link>
      ))}
    </ScrollView>
  );
}
