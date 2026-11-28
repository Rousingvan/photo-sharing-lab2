const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

const getPhotosOfUser = async (request, response) => {
    const { id } = request.params;
    if (!mongoose.isValidObjectId(id)) {
        return response.status(400).json({ message: "Invalid user id" })
    }
    try {
        const userE = await User.findById(id).select("_id")
        if (!userE) {
            return response.status(400).json({ message: `${id} not found` })
        }
        const photos = await Photo.find({ user_id: id }).select(
            "_id user_id comments file_name date_time"
        )
        Promise.all
        const assemPhotos = await Promise.all(
            photos.map(async (photo) => {
                const assemComments = await Promise.all(
                    (photo.comments || []).map(async (comment) => {
                        const commentUser = await
                            User.findById(comment.user_id).select(
                                "_id first_name last_name"
                            )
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
                        }
                    })
                )
                return {
                    _id: photo._id,
                    user_id: photo.user_id,
                    file_name: photo.file_name,
                    date_time: photo.date_time,
                    comments: assemComments,
                };
            })
        )
        return response.status(200).json(assemPhotos);
    } catch (error) {
        return response.status(400).json({ message: "Error fetching photos of user" });
    }
}
// router.post("/", async (request, response) => { });
// Lấy tất cả bình luận do user có _id = id đã viết
const getCommentsOfUser = async (request, response) => {
    const { id } = request.params;
    if (!mongoose.isValidObjectId(id)) {
        return response.status(400).json({ message: "Invalid user id" });
    }

    try {
        const allPhotos = await Photo.find({}).select(
            "_id user_id comments file_name date_time"
        );

        const userComments = [];

        // Duyệt qua tất cả các bức ảnh trong hệ thống
        for (const photo of allPhotos) {
            // Duyệt qua từng comment của bức ảnh đó
            for (const comment of photo.comments || []) {
                // Nếu người viết comment này chính là user đang tìm
                if (String(comment.user_id) === String(id)) {
                    userComments.push({
                        _id: comment._id,
                        comment: comment.comment,
                        date_time: comment.date_time,
                        photo_id: photo._id,
                        file_name: photo.file_name,
                        photo_owner_id: photo.user_id, // Để khi click sẽ chuyển tới /photos/:photo_owner_id
                    });
                }
            }
        }

        return response.status(200).json(userComments);
    } catch (error) {
        return response.status(400).json({ message: "Error fetching comments of user" });
    }
};

router.get("/commentsOfUser/:id", getCommentsOfUser);
// router.get("/", async (request, response) => { });
router.get("/photosOfUser/:id", getPhotosOfUser);
router.get("/:id", getPhotosOfUser);
module.exports = router;
