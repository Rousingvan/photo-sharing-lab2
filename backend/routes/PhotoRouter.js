const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const models = require("../modelData/models");
const router = express.Router();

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

const getCommentsOfUser = async (request, response) => {
    const { id } = request.params;
    if (!mongoose.isValidObjectId(id)) {
        return response.status(400).json({ message: "Invalid user id" });
    }

    try {
        if (mongoose.connection.readyState === 1) {
            const allPhotos = await Photo.find({}).select(
                "_id user_id comments file_name date_time"
            );
            const userComments = [];
            for (const photo of allPhotos) {
                for (const comment of photo.comments || []) {
                    if (String(comment.user_id) === String(id)) {
                        userComments.push({
                            _id: comment._id,
                            comment: comment.comment,
                            date_time: comment.date_time,
                            photo_id: photo._id,
                            file_name: photo.file_name,
                            photo_owner_id: photo.user_id,
                        });
                    }
                }
            }
            return response.status(200).json(userComments);
        }

        const userComments = [];
        for (const u of models.userListModel()) {
            const uPhotos = models.photoOfUserModel(u._id);
            for (const photo of uPhotos) {
                for (const comment of photo.comments || []) {
                    if (comment.user && String(comment.user._id) === String(id)) {
                        userComments.push({
                            _id: comment._id,
                            comment: comment.comment,
                            date_time: comment.date_time,
                            photo_id: photo._id,
                            file_name: photo.file_name,
                            photo_owner_id: photo.user_id,
                        });
                    }
                }
            }
        }
        return response.status(200).json(userComments);
    } catch (error) {
        return response.status(400).json({ message: "Error fetching comments of user" });
    }
};

router.get("/commentsOfUser/:id", getCommentsOfUser);
router.get("/photosOfUser/:id", getPhotosOfUser);
router.get("/:id", getPhotosOfUser);
module.exports = router;
