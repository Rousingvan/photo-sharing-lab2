const express = require("express")
const User = require("../db/userModel")
const router = express.Router()

router.post("/login", async (req, res) => {
    const { login_name, password } = req.body
    if (!login_name || !password) {
        return res.status(400).json({ message: "Missing login name va password" })
    }
    try {
        const user = await User.findOne({ login_name })
        if (!user || user.password !== password) {
            return res.status(400).json({ message: "Invalid user" })
        }
        const userSession = {
            _id: user._id,
            first_name: user.first_name,
            last_name: user.last_name,
            login_name: user.login_name,
        }
        req.session.user = userSession
        return res.status(200).json(userSession)
    } catch (e) {
        res.status(500).json({ message: "Internal server error" })
    }
})

router.post("/logout", (req, res) => {
    if (!req.session || !req.session.user) {
        return res.status(400).json({ message: "No user is logged in" })
    }
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ message: "Logout failed" })
        }
        res.clearCookie("connect.sid")
        return res.status(200).json({ message: "Logged on successfully" })
    })
})
module.exports = router