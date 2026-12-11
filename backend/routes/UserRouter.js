const express = require("express");
const User = require("../db/userModel");
const mongoose = require("mongoose");
const models = require("../modelData/models");
const router = express.Router();

router.post("/", async (request, response) => {
    const {
        login_name,
        password,
        first_name,
        last_name,
        location,
        description,
        occupation,
    } = request.body
    if (!login_name || !login_name.trim()) {
        return response.status(400).json({ message: "Ten dang nhap khong duoc de trong" })
    }
    if (!password || !password.trim()) {
        return response.status(400).json({ message: "Mat khau khong duoc de trong" })
    }
    if (!first_name || !first_name.trim()) {
        return response.status(400).json({ message: "First name khong duoc de trong" });
    }
    if (!last_name || !last_name.trim()) {
        return response.status(400).json({ message: "Last name khong duoc de trong" });
    }
    try {
        // 2. Kiểm tra trùng login_name
        const existingUser = await User.findOne({ login_name: login_name.trim() });
        if (existingUser) {
            return response.status(400).json({ message: "Ten dang nhap da ton tai" });
        }

        // 3. Tạo user mới
        const newUser = await User.create({
            login_name: login_name.trim(),
            password: password,
            first_name: first_name.trim(),
            last_name: last_name.trim(),
            location: location || "",
            description: description || "",
            occupation: occupation || "",
        });

        // Response bắt buộc phải có login_name theo yêu cầu chấm test
        return response.status(200).json({
            _id: newUser._id,
            login_name: newUser.login_name,
            first_name: newUser.first_name,
            last_name: newUser.last_name,
        });
    } catch (error) {
        console.log(error);
        return response.status(400).json({ message: "Loi khi dang ky tai khoan" });
    }
});

router.get("/list", async (request, response) => {
    try {
        if (mongoose.connection.readyState === 1) {
            const users = await User.find({}).select("_id first_name last_name");
            return response.status(200).json(users);
        }
        const fallbackUsers = models.userListModel().map((u) => ({
            _id: u._id,
            first_name: u.first_name,
            last_name: u.last_name,
        }));
        return response.status(200).json(fallbackUsers);
    } catch (error) {
        return response.status(500).json({ message: "Internal server error" });
    }
});

router.get("/:id", async (request, response) => {
    const { id } = request.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return response.status(400).json({ message: `Invalid user id: ${id}` });
    }
    try {
        if (mongoose.connection.readyState === 1) {
            const user = await User.findById(id).select(
                "_id first_name last_name location description occupation"
            );
            if (!user) {
                return response.status(400).json({ message: `${id} not found` });
            }
            return response.status(200).json(user);
        }
        const fallbackUser = models.userModel(id);
        if (!fallbackUser) {
            return response.status(400).json({ message: `${id} not found` });
        }
        return response.status(200).json({
            _id: fallbackUser._id,
            first_name: fallbackUser.first_name,
            last_name: fallbackUser.last_name,
            location: fallbackUser.location,
            description: fallbackUser.description,
            occupation: fallbackUser.occupation,
        });
    } catch (error) {
        return response.status(400).json({ message: "Error fetching user" });
    }
});

module.exports = router;
