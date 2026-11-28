const express = require("express");
const User = require("../db/userModel");
const mongoose = require("mongoose");
const router = express.Router();

router.post("/", async (request, response) => {

});

router.get("/list", async (request, response) => {
    try {
        const users = await User.find({}).select("_id first_name last_name")
        return response.status(200).json(users)
    } catch (error) {
        return response.status(500).json({ message: "loi internet" })
    }
});

router.get("/:id", async (request, response) => {
    const { id } = request.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return response.status(400).json({ message: `Invalid user id: ${id}` });
    }
    try {
        const user = await User.findById(id).select(
            "_id first_name last_name location description occupation"
        )
        if (!user) {
            return response.status(400).json({ message: `${id} not found` })
        }
        return response.status(200).json(user)
    } catch (error) {
        return response.status(400).json({ message: "loi fetching" })
    }
});

module.exports = router;