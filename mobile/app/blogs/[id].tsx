import React from "react";
import { View, Text, Image, ScrollView, TouchableOpacity } from "react-native";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useBlogStore } from "@/store/blogStore";

export default function SingleBlog() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { blogs } = useBlogStore();

  const blog = blogs.find((b) => b._id === id);

  if (!blog) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-900">
        <Text className="text-white text-lg">Blog not found</Text>
      </View>
    );
  }

  // Related blogs: same category, excluding current
  const relatedBlogs = blogs.filter(
    (b) => b.category?._id === blog.category?._id && b._id !== blog._id
  );

  return (
    <ScrollView className="flex-1 bg-slate-900">
      {/* Back Button */}
      <View className="flex-row items-center p-4">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-white text-lg font-semibold ml-3">
          Back
        </Text>
      </View>

      {/* Blog Image */}
      <Image
        source={{ uri: blog.image }}
        className="w-full h-56"
        resizeMode="cover"
      />

      {/* Blog Content */}
      <View className="p-4">
        <Text className="text-2xl font-bold text-white mb-2">
          {blog.title}
        </Text>

        {/* Author Info */}
        <View className="flex-row items-center mb-4 justify-between">
          <View className="flex flex-row gap-2">
            <Image
              source={{ uri: blog.author?.profile }}
              className="w-10 h-10 rounded-full mr-3"
            />
            <View>
              <Text className="text-white">{blog.author?.name}</Text>
              <Text className="text-slate-400 text-sm">{blog.readTime} min read</Text>
            </View>
          </View>

          <Text className="bg-pink-500 px-3 py-1 rounded-md text-white font-semibold">
            {blog.category?.name}
          </Text>
        </View>

        <Text className="text-slate-300 leading-6">{blog.content}</Text>
      </View>

      {/* Related Blogs */}
      {relatedBlogs.length > 0 && (
        <View className="p-4">
          <Text className="text-lg font-bold text-white text-center bg-slate-800 py-3 px-4 rounded-lg mb-4 shadow-md">
            🌟 Related Blogs
          </Text>

          {relatedBlogs.map((relBlog) => (
            <Link
              key={relBlog._id}
              className="bg-slate-800 rounded-xl mb-6 overflow-hidden shadow-md"
              href={{
                pathname: "/blogs/[id]",
                params: { id: relBlog._id },
              }}
            >
              <Image
                source={{ uri: relBlog.image }}
                className="w-full h-48"
                resizeMode="cover"
              />
              <View className="p-4">
                <Text className="text-lg font-semibold text-slate-100">
                  {relBlog.title}
                </Text>
                <Text
                  className="text-slate-400 mt-1"
                  numberOfLines={2}
                >
                  {relBlog.content}
                </Text>

                {/* Author */}
                <View className="flex-row items-center mt-4 justify-between">
                  <View className="flex flex-row gap-2">
                    <Image
                      source={{ uri: relBlog.author?.profile }}
                      className="w-8 h-8 rounded-full mr-2"
                    />
                    <View>
                      <Text className="text-slate-300 text-sm">
                        {relBlog.author?.name}
                      </Text>
                      <Text className="text-slate-500 text-xs">
                        {relBlog.readTime} min • {relBlog.category?.name}
                      </Text>
                    </View>
                  </View>

                  <Text className="bg-pink-500 px-3 py-1 rounded-md text-white font-semibold">
                    {relBlog.category?.name}
                  </Text>
                </View>
              </View>
            </Link>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
