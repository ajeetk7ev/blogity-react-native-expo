import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
    Image,
    Modal,
    FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import { API_URL } from "@/constants/api";
import Category from "@/types";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "expo-router";

export default function CreateBlog() {
    const { token } = useAuthStore();
    const router = useRouter();
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [category, setCategory] = useState<string | null>("");
    const [imageFile, setImageFile] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);


    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permissionResult.granted) {
            Alert.alert("Permission Required", "We need access to your gallery to upload images");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 1,
        });

        if (!result.canceled) {
            setImageFile(result.assets[0]);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await axios.get(`${API_URL}/category`);
            setCategories(res.data.categories);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleCreate = async () => {
        if (!title || !content || !imageFile || !category) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }

        try {
            setIsLoading(true);

            const formData = new FormData();
            formData.append("title", title);
            formData.append("content", content);
            formData.append("readTime", "5");
            formData.append("category", category);
            formData.append("image", {
                uri: imageFile.uri,
                type: "image/jpeg",
                name: "blog-image.jpg",
            } as any);

            const res = await axios.post(`${API_URL}/blogs`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });

            console.log("CREATE BLOG RES ", res);

            if (res.status === 200) {
                Alert.alert("Success", "Blog created successfully");
                setTitle("");
                setContent("");
                setCategory("");
                setImageFile(null);
                router.push('/(tabs)/home')
            }


        } catch (error) {
            console.log(error);
            Alert.alert("Error", "Failed to create blog");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-gray-900">
            {/* Back Button */}
            <View className="flex-row items-center p-4 border-b border-gray-800">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="flex-row items-center"
                >
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                    <Text className="text-white ml-2 text-lg font-semibold">Back</Text>
                </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ padding: 16 }}>
                <Text className="text-2xl font-bold mb-6 text-white text-center">✍️ Write a New Blog</Text>

                {/* Title */}
                <Text className="font-semibold mb-1 text-gray-200">Title</Text>
                <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Enter blog title"
                    placeholderTextColor="#9ca3af"
                    className="border border-gray-700 rounded-lg px-4 py-2 mb-4 text-white"
                />

                {/* Content */}
                <Text className="font-semibold mb-1 text-gray-200">Content</Text>
                <TextInput
                    value={content}
                    onChangeText={setContent}
                    placeholder="Write your blog content..."
                    placeholderTextColor="#9ca3af"
                    multiline
                    numberOfLines={6}
                    textAlignVertical="top"
                    className="border border-gray-700 rounded-lg px-4 py-2 mb-4 text-white"
                />

                {/* Category Selector */}
                <Text className="font-semibold mb-1 text-gray-200">Category</Text>
                <TouchableOpacity
                    onPress={() => setIsCategoryModalVisible(true)}
                    className="border border-gray-700 rounded-lg px-4 py-3 mb-6 flex-row justify-between items-center"
                >
                    <Text className={category ? "text-white" : "text-gray-400"}>
                        {category || "Select a category"}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color="#9ca3af" />
                </TouchableOpacity>

                {/* Category Modal */}
                <Modal
                    visible={isCategoryModalVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setIsCategoryModalVisible(false)}
                >
                    <TouchableOpacity
                        className="flex-1 bg-black/40 justify-center items-center"
                        onPress={() => setIsCategoryModalVisible(false)}
                        activeOpacity={1}
                    >
                        <View className="bg-gray-800 rounded-lg w-4/5">
                            <FlatList
                                data={categories}
                                keyExtractor={(item) => item._id}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        onPress={() => {
                                            setCategory(item?._id);
                                            setIsCategoryModalVisible(false);
                                        }}
                                        className="p-4 border-b border-gray-700"
                                    >
                                        <Text className="text-white">{item.name}</Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </TouchableOpacity>
                </Modal>

                {/* Image Picker with Dashed Border */}
                <TouchableOpacity
                    onPress={pickImage}
                    className="border-2 border-dashed border-gray-600 rounded-lg p-5 items-center justify-center mb-5"
                >
                    {imageFile ? (
                        <Image
                            source={{ uri: imageFile.uri }}
                            className="w-full h-52 rounded-lg"
                            resizeMode="cover"
                        />
                    ) : (
                        <>
                            <Ionicons name="image-outline" size={40} color="#9ca3af" />
                            <Text className="text-gray-400 mt-2">Tap to select an image</Text>
                        </>
                    )}
                </TouchableOpacity>

                {/* Submit */}
                <TouchableOpacity
                    onPress={handleCreate}
                    disabled={isLoading}
                    className="bg-green-600 flex-row items-center justify-center py-3 rounded-full"
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Ionicons name="checkmark-circle-outline" size={20} color="white" />
                            <Text className="text-white ml-2 font-semibold">Publish Blog</Text>
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}
