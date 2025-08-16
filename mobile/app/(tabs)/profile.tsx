import React, { useEffect, useState } from "react";
import { View, Text, Image, FlatList, TouchableOpacity, Modal, ActivityIndicator, TextInput, ScrollView, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { useBlogStore } from "@/store/blogStore";
import { useAuthStore } from "@/store/authStore";
import Blog from "@/types";
import axios from "axios";
import { API_URL } from "@/constants/api";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ProfileScreen() {
  const { user, logout, token, loadUser } = useAuthStore();
  const router = useRouter();
  const { blogs, fetchBlogs } = useBlogStore();

  const myBlogs = blogs.filter((blog) => blog.author?._id === user?.id);

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState<null | Blog>(null);
  const [deleteBlogLoading, setDeleteBlogLoading] = useState(false);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editBlogLoading, setEditBlogLoading] = useState(false);
  const [blogToEdit, setBlogToEdit] = useState<Blog | null>(null);

  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [profileImage, setProfileImage] = useState(user?.profile || "");
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profileEmail, setProfileEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [profileBio, setProfileBio] = useState(user?.bio || "");
  const [editProfileLoading, setEditProfileLoading] = useState(false);


  // Pick image from gallery
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert("Permission Required", "You need to allow gallery access.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled && result.assets.length > 0) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleDeletePress = (blog: Blog) => {
    setSelectedBlog(blog);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    try {
      setDeleteBlogLoading(true);
      const res = await axios.delete(`${API_URL}/blogs/${selectedBlog?._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 200) {
        setDeleteModalVisible(false);
        setSelectedBlog(null);
        fetchBlogs();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setDeleteBlogLoading(false);
    }
  };

  const handleEdit = (blog: Blog) => {
    setBlogToEdit(blog);
    setEditTitle(blog.title);
    setEditContent(blog.content);
    setEditModalVisible(true);
  };

  const confirmEdit = async () => {
    if (!blogToEdit) return;
    setEditBlogLoading(true);
    try {
      await axios.put(`${API_URL}/blogs/${blogToEdit._id}`, {
        title: editTitle,
        content: editContent,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEditModalVisible(false);
      setBlogToEdit(null);
      fetchBlogs();
    } catch (err) {
      console.error(err);
    } finally {
      setEditBlogLoading(false);
    }
  };

  // Save Profile Changes
 const confirmProfileEdit = async () => {
  const formData = new FormData();
  formData.append("name", profileName);
  formData.append("email", profileEmail);
  formData.append("bio", profileBio);
  formData.append("password", password);

  if (profileImage) {
    formData.append("profile", {
      uri: profileImage,
      type: "image/jpeg",
      name: "user-image.jpg",
    } as any);
  }

  setEditProfileLoading(true);
  try {
    const res = await axios.put(`${API_URL}/users/profile`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },


    });

    const {user} = res.data;
    await AsyncStorage.setItem("user", JSON.stringify(user));
    await loadUser();
    setPassword("");
    setEditProfileVisible(false);
  } catch (err:any) {
    console.error("PROFILE UPDATE ERROR:", err.response?.data.message || err.message);
    Alert.alert("Error",err.response?.data.message || err.message || "Failed to update profile");
  } finally {
    setEditProfileLoading(false);
  }
};


  useEffect(() => {
    fetchBlogs();
  }, []);

  return (
    <View className="flex-1 bg-slate-900 px-4 py-6">
      {/* User Info */}
      <View className="items-center">
        <Image
          source={{ uri: profileImage }}
          className="w-28 h-28 rounded-full border-4 border-slate-700"
        />
        <Text className="text-2xl font-bold text-white mt-4">{profileName}</Text>
        <Text className="text-slate-400 text-sm">{profileEmail}</Text>
        <Text className="text-slate-300 mt-2 text-center">{profileBio}</Text>
      </View>

      {/* Actions */}
      <View className="mt-6 flex-row justify-center">
        <TouchableOpacity
          onPress={() => setEditProfileVisible(true)}
          className="bg-slate-800 px-6 py-3 rounded-full flex-row items-center mx-2"
        >
          <Ionicons name="create-outline" size={20} color="white" />
          <Text className="text-white ml-2">Edit Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={logout}
          className="bg-red-600 px-6 py-3 rounded-full flex-row items-center"
        >
          <Ionicons name="log-out-outline" size={20} color="white" />
          <Text className="text-white ml-2 font-semibold">Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Create Blog Button */}
      <View className="mt-6 items-center">
        <TouchableOpacity
          onPress={() => router.push("/blogs/createBlog")}
          activeOpacity={0.8}
          className="bg-green-500 w-[70%] px-5 py-3 rounded-full flex-row items-center justify-center shadow-lg shadow-green-800/40"
        >
          <Ionicons name="add-circle-outline" size={22} color="white" />
          <Text className="text-white ml-2 text-lg font-bold tracking-wide">
            Write Blog
          </Text>
        </TouchableOpacity>
      </View>

      {/* Blog List */}
      <Text className="text-2xl text-center font-extrabold text-white mt-8 mb-4 border-b-2 border-slate-500 pb-2 tracking-wide">
        ✍️ My Blogs
      </Text>

      {myBlogs.length === 0 ? (
        <Text className="text-slate-400 text-center mt-4">
          You haven’t posted any blogs yet.
        </Text>
      ) : (
        <FlatList
          data={myBlogs}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View className="bg-slate-800 rounded-xl mb-6 overflow-hidden shadow-md">
              <Link
                href={{
                  pathname: "/blogs/[id]",
                  params: { id: item._id },
                }}
              >
                <Image
                  source={{ uri: item.image }}
                  className="w-full h-48"
                  resizeMode="cover"
                />
              </Link>

              <View className="p-4">
                <Text className="text-lg font-semibold text-slate-100">{item.title}</Text>
                <Text className="text-slate-400 mt-1" numberOfLines={2}>
                  {item.content}
                </Text>

                <View className="flex-row items-center mt-4 justify-between">
                  <View className="flex flex-row gap-2">
                    <Image
                      source={{ uri: item.author.profile }}
                      className="w-8 h-8 rounded-full mr-2"
                    />
                    <View>
                      <Text className="text-slate-300 text-sm">{item.author.name}</Text>
                      <Text className="text-slate-500 text-xs">
                        {item.readTime} min • {item.category.name}
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row items-center gap-3">
                    <TouchableOpacity onPress={() => handleEdit(item)}>
                      <Ionicons name="create-outline" size={22} color="#4ade80" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeletePress(item)}>
                      <Ionicons name="trash-outline" size={22} color="#f87171" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          )}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        transparent
        animationType="fade"
        visible={deleteModalVisible}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center">
          <View className="bg-slate-800 p-6 rounded-xl w-80">
            <Text className="text-lg text-white font-semibold">Confirm Delete</Text>
            <Text className="text-slate-400 mt-2">
              Are you sure you want to delete "{selectedBlog?.title}"?
            </Text>

            <View className="flex-row justify-end mt-4 gap-6">
              <TouchableOpacity onPress={() => setDeleteModalVisible(false)}>
                <Text className="text-slate-300">Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={confirmDelete}
                className="flex-row items-center justify-center"
                disabled={deleteBlogLoading} // disable button while deleting
              >
                {deleteBlogLoading ? (
                  <ActivityIndicator size="small" color="#f87171" /> // red spinner
                ) : (
                  <Text className="text-red-500 font-semibold">Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Blog Modal */}
      <Modal
        transparent
        animationType="fade"
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-4">
          <View className="bg-slate-800 p-6 rounded-xl w-[90%] h-fit">
            <Text className="text-2xl text-white font-bold mb-4 border-b border-slate-600 pb-2 text-center">
              ✏️ Edit Blog
            </Text>

            {/* Scrollable content */}
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Title */}
              <Text className="text-slate-300 mb-1">Title</Text>
              <TextInput
                className="bg-slate-700 text-white rounded-lg px-4 py-2 mb-4"
                placeholder="Enter blog title"
                placeholderTextColor="#94a3b8"
                value={editTitle}
                onChangeText={setEditTitle}
              />

              {/* Content */}
              <Text className="text-slate-300 mb-1">Content</Text>
              <TextInput
                className="bg-slate-700 text-white rounded-lg px-4 py-2 mb-4"
                placeholder="Enter blog content"
                placeholderTextColor="#94a3b8"
                value={editContent}
                onChangeText={setEditContent}
                multiline
                numberOfLines={6}
                style={{ textAlignVertical: "top" }}
              />

            </ScrollView>

            {/* Actions */}
            <View className="flex-row justify-end items-center  mt-2 gap-4 border-t border-slate-600 pt-4">
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Text className="text-slate-300">Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={confirmEdit}
                className="flex-row items-center justify-center bg-green-500 px-6 py-2 rounded-md "
                disabled={editBlogLoading}
              >
                {editBlogLoading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-white font-semibold">Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal
        transparent
        animationType="fade"
        visible={editProfileVisible}
        onRequestClose={() => setEditProfileVisible(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-4">
          <View className="bg-slate-800 p-6 rounded-xl w-[90%]">
            <Text className="text-2xl text-white font-bold mb-4 border-b border-slate-600 pb-2 text-center">
              👤 Edit Profile
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="items-center mb-4">
                <TouchableOpacity onPress={pickImage}>
                  <Image
                    source={{ uri: profileImage }}
                    className="w-28 h-28 rounded-full border-4 border-slate-700"
                  />
                  <Text className="text-green-400 mt-2 text-sm">Tap to change photo</Text>
                </TouchableOpacity>
              </View>

              <Text className="text-slate-300 mb-1">Name</Text>
              <TextInput
                className="bg-slate-700 text-white rounded-lg px-4 py-2 mb-4"
                value={profileName}
                onChangeText={setProfileName}
              />

              <Text className="text-slate-300 mb-1">Email</Text>
              <TextInput
                className="bg-slate-700 text-white rounded-lg px-4 py-2 mb-4"
                value={profileEmail}
                onChangeText={setProfileEmail}
              />

              <Text className="text-slate-300 mb-1">Bio</Text>
              <TextInput
                className="bg-slate-700 text-white rounded-lg px-4 py-2 mb-4"
                value={profileBio}
                onChangeText={setProfileBio}
                multiline
              />

              <View className="mb-4">
                {/* Label */}
                <Text className="text-slate-300 mb-1 font-semibold">Password</Text>

                {/* Input container */}
                <View className="bg-slate-700 rounded-lg flex-row items-center px-4">
                  <TextInput
                    className="flex-1 text-white py-2"
                    placeholder="Enter your password"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                  />

                  {/* Toggle visibility */}
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons
                      name={showPassword ? "eye-off" : "eye"}
                      size={20}
                      color="#94a3b8"
                    />
                  </TouchableOpacity>
                </View>
              </View>


            </ScrollView>

            <View className="flex-row justify-end items-center mt-4 gap-4 border-t border-slate-600 pt-4">
              <TouchableOpacity onPress={() => setEditProfileVisible(false)}>
                <Text className="text-slate-300">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={confirmProfileEdit}
                className="bg-green-500 px-6 py-2 rounded-md"
                disabled={editProfileLoading}
              >
                {editProfileLoading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-white font-semibold">Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
