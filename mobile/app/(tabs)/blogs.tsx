// app/(tabs)/blogs.tsx
import { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
} from "react-native";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useBlogStore } from "@/store/blogStore"; 

export default function BlogsScreen() {
  const categories = ["All", "Tech", "Travel", "Lifestyle"];

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [refreshing, setRefreshing] = useState(false);

  const { blogs, fetchBlogs } = useBlogStore();

  // Pull to refresh handler
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchBlogs(); // refetch from API
    setRefreshing(false);
  }, [fetchBlogs]);

  const filteredBlogs =
    selectedCategory === "All"
      ? blogs
      : blogs.filter((blog) => blog.category.name === selectedCategory);

  return (
    <ScrollView
      className="flex-1 bg-slate-900 p-4"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Heading */}
      <Text className="text-3xl font-bold text-slate-100 mb-4 text-center">
        Latest Blogs
      </Text>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mb-6"
      >
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            className={`px-4 py-2 rounded-full mr-2 ${
              selectedCategory === cat ? "bg-slate-600" : "bg-slate-800"
            }`}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text
              className={`${
                selectedCategory === cat
                  ? "text-slate-100 font-semibold"
                  : "text-slate-400"
              }`}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Blog Cards */}
      {filteredBlogs.length === 0 && (
        <View className="bg-slate-800 p-4 rounded-lg shadow-md">
          <Text className="text-slate-300 text-center text-base">
            No related blogs found in the{" "}
            <Text className="text-pink-400 font-semibold">
              {selectedCategory}
            </Text>{" "}
            category. Check back later for updates!
          </Text>
        </View>
      )}

      {filteredBlogs.length > 0 &&
        filteredBlogs.map((blog) => (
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
              <Text className="text-slate-400 mt-1">{blog?.content}</Text>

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
                    <View className="flex-row items-center gap-1">
                      <Ionicons
                        name="time-outline"
                        size={14}
                        color="#94a3b8"
                      />
                      <Text className="text-slate-500 text-xs">
                        {blog.readTime} • {blog.category?.name}
                      </Text>
                    </View>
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
