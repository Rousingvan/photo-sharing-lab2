const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const models = require("../modelData/models");
const router = express.Router();
const multer = require("multer") // p3
const path = require("path"); //p3
const { request } = require("http");


const getPhotosOfUser = async (request, response) => {
    const { id } = request.params;
    if (!mongoose.isValidObjectId(id)) {
        return response.status(400).json({ message: "Invalid user id" });
    }
    try {
        if (mongoose.connection.readyState === 1) {
            const userE = await User.findById(id).select("_id");
            if (!userE) {
                return response.status(400).json({ message: `${id} not found` });
            }
            const photos = await Photo.find({ user_id: id }).select(
                "_id user_id comments file_name date_time"
            );
            const assemPhotos = await Promise.all(
                photos.map(async (photo) => {
                    const assemComments = await Promise.all(
                        (photo.comments || []).map(async (comment) => {
                            const commentUser = await User.findById(comment.user_id).select(
                                "_id first_name last_name"
                            );
                            return {
                                _id: comment._id,
                                comment: comment.comment,
                                date_time: comment.date_time,
                                user: commentUser
                                    ? {
                                        _id: commentUser._id,
                                        first_name: commentUser.first_name,
                                        last_name: commentUser.last_name,
                                    }
                                    : null,
                            };
                        })
                    );
                    return {
                        _id: photo._id,
                        user_id: photo.user_id,
                        file_name: photo.file_name,
                        date_time: photo.date_time,
                        comments: assemComments,
                    };
                })
            );
            return response.status(200).json(assemPhotos);
        }

        const fallbackUser = models.userModel(id);
        if (!fallbackUser) {
            return response.status(400).json({ message: `${id} not found` });
        }
        const fallbackPhotos = models.photoOfUserModel(id).map((photo) => ({
            _id: photo._id,
            user_id: photo.user_id,
            file_name: photo.file_name,
            date_time: photo.date_time,
            comments: (photo.comments || []).map((c) => ({
                _id: c._id,
                comment: c.comment,
                date_time: c.date_time,
                user: c.user
                    ? {
                        _id: c.user._id,
                        first_name: c.user.first_name,
                        last_name: c.user.last_name,
                    }
                    : null,
            })),
        }));
        return response.status(200).json(fallbackPhotos);
    } catch (error) {
        return response.status(400).json({ message: "Error fetching photos of user" });
    }
};

router.get("/photosOfUser/:id", getPhotosOfUser);
router.get("/:id", getPhotosOfUser);
router.post("/commentsOfPhoto/:photo_id", async (request, response) => {
    console.log("Body nhan duoc:", request.body)

    const { photo_id } = request.params
    if (!mongoose.isValidObjectId(photo_id)) {
        return response.status(400).json({ message: "loi gi day" })
    }
    const { comment } = request.body
    if (!comment || typeof comment !== "string" || comment.trim().length === 0) {
        return response.status(400).json({ message: "Comment cannot be empty" })
    }
    const photo = await Photo.findById(photo_id)
    if (!photo) {
        return response.status(400).json({ message: "khong thay anh" })
    }
    const newComment = {
        comment: comment.trim(),
        date_time: new Date(),
        user_id: request.session.user._id,
    }
    photo.comments.push(newComment)
    await photo.save()
    return response.status(200).json(newComment)
})

// p3
const storage = multer.diskStorage({
    destination: (req, res, cb) => {
        cb(null, path.join(__dirname, "../images"));
    },
    filename: (req, file, cb) => {
        // Tạo tên file duy nhất: thời gian + số ngẫu nhiên + đuôi ảnh gốc (.jpg, .png...)
        const uniqueName =
            Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
        cb(null, uniqueName);
    },
})
const upload = multer({ storage });
router.post("/photos/new", upload.single("photo"), async (request, response) => {
    if (!request.file) {
        return response.status(400).json({ message: "Chua chon file anh" });
    }
    try {
        const newPhoto = await Photo.create({
            file_name: request.file.filename,
            date_time: new Date(),
            user_id: request.session.user._id,
            comments: [],
        });
        return response.status(200).json(newPhoto);
    } catch (error) {
        console.log(error);
        return response.status(500).json({ message: "Loi khi luu anh" });
    }
});
module.exports = router;
