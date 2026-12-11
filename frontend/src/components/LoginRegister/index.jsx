
import React, { useState } from "react";
import { Button, TextField, Typography, Alert, Grid } from "@mui/material";
const BACKEND_URL =
    typeof window !== "undefined" && window.location.origin.includes("-3000.")
        ? window.location.origin.replace("-3000.", "-8081.")
        : "http://localhost:8081";

const initialReg = {
    login_name: "",
    password: "",
    confirmPassword: "",
    first_name: "",
    last_name: "",
    location: "",
    description: "",
    occupation: "",
};
export default function LoginRegister({ onLoginSuccess }) {
    const [loginName, setLoginName] = useState("");
    const [loginPassword, setLoginPassword] = useState("");
    const [err, setErr] = useState("");

    const [regForm, setRegForm] = useState(initialReg);
    const [regErr, setRegErr] = useState("");
    const [regSuccess, setRegSuccess] = useState("");

    const handlLogin = async (e) => {
        e.preventDefault()
        setErr("")
        try {
            const response = await fetch(`${BACKEND_URL}/admin/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({ login_name: loginName, password: loginPassword })
            })
            const data = await response.json()
            if (!response.ok) {
                setErr(data.message || "Dang Nhap that bai")
                return
            }
            onLoginSuccess(data)
        }
        catch (error) {
            setErr("Khong the ket noi")
        }
    }
    const handleRegChange = (field) => (e) => {
        setRegForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setRegErr("");
        setRegSuccess("");

        // Kiểm tra 2 mật khẩu khớp nhau ở Frontend trước
        if (regForm.password !== regForm.confirmPassword) {
            setRegErr("Hai mat khau nhap vao khong khop!");
            return;
        }

        try {
            const response = await fetch(`${BACKEND_URL}/user`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    login_name: regForm.login_name,
                    password: regForm.password,
                    first_name: regForm.first_name,
                    last_name: regForm.last_name,
                    location: regForm.location,
                    description: regForm.description,
                    occupation: regForm.occupation,
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                setRegErr(data.message || "Dang ky that bai");
                return;
            }
            setRegSuccess(`Dang ky thanh cong tai khoan "${data.login_name}"! Hay dang nhap o cot ben trai.`);
            setRegForm(initialReg); // Xóa trắng toàn bộ các ô đăng ký
        } catch (error) {
            setRegErr("Khong the ket noi server");
        }
    };
    return (
        <Grid container spacing={4} sx={{ p: 2 }}>
            {/* CỘT TRÁI: ĐĂNG NHẬP */}
            <Grid item xs={12} md={5}>
                <Typography variant="h6" gutterBottom>
                    Login
                </Typography>
                {err && <Alert severity="error" sx={{ mb: 1 }}>{err}</Alert>}
                <form onSubmit={handlLogin}>
                    <TextField
                        label="Login Name"
                        fullWidth
                        margin="dense"
                        value={loginName}
                        onChange={(e) => setLoginName(e.target.value)}
                    />
                    <TextField
                        label="Password"
                        type="password"
                        fullWidth
                        margin="dense"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                    />
                    <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>
                        Login
                    </Button>
                </form>
            </Grid>

            {/* CỘT PHẢI: ĐĂNG KÝ */}
            <Grid item xs={12} md={7}>
                <Typography variant="h6" gutterBottom>
                    Register
                </Typography>
                {regErr && <Alert severity="error" sx={{ mb: 1 }}>{regErr}</Alert>}
                {regSuccess && <Alert severity="success" sx={{ mb: 1 }}>{regSuccess}</Alert>}
                <form onSubmit={handleRegister}>
                    <TextField label="Login Name *" fullWidth margin="dense" value={regForm.login_name} onChange={handleRegChange("login_name")} />
                    <TextField label="Password *" type="password" fullWidth margin="dense" value={regForm.password} onChange={handleRegChange("password")} />
                    <TextField label="Confirm Password *" type="password" fullWidth margin="dense" value={regForm.confirmPassword} onChange={handleRegChange("confirmPassword")} />
                    <TextField label="First Name *" fullWidth margin="dense" value={regForm.first_name} onChange={handleRegChange("first_name")} />
                    <TextField label="Last Name *" fullWidth margin="dense" value={regForm.last_name} onChange={handleRegChange("last_name")} />
                    <TextField label="Location" fullWidth margin="dense" value={regForm.location} onChange={handleRegChange("location")} />
                    <TextField label="Occupation" fullWidth margin="dense" value={regForm.occupation} onChange={handleRegChange("occupation")} />
                    <TextField label="Description" fullWidth margin="dense" value={regForm.description} onChange={handleRegChange("description")} />
                    <Button type="submit" variant="contained" color="secondary" fullWidth sx={{ mt: 2 }}>
                        Register Me
                    </Button>
                </form>
            </Grid>
        </Grid>
    );
}