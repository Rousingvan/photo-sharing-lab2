import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AppBar, Button, Toolbar, Typography, Box } from "@mui/material";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";
const BACKEND_URL =
  typeof window !== "undefined" && window.location.origin.includes("-3000.")
    ? window.location.origin.replace("-3000.", "-8081.")
    : "http://localhost:8081";
function TopBar({ currentUser, onLogout, onPhotoAdded }) {
  const location = useLocation();
  const pathname = location.pathname;
  const [rightTitle, setRightTitle] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      setRightTitle("")
      return
    }
    if (pathname.startsWith("/users/") || pathname.startsWith("/photos/")) {
      const userId = pathname.split("/")[2];
      fetchModel(`/user/${userId}`).then((user) => {
        if (user) {
          const fullName = `${user.first_name} ${user.last_name}`;
          if (pathname.startsWith("/photos/")) {
            setRightTitle(`Photos of ${fullName}`);
          } else {
            setRightTitle(fullName);
          }
        }
      });
    } else {
      setRightTitle("");
    }
  }, [pathname, currentUser]);
  const handleLogout = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/admin/logout`, {
        method: "POST",
        credentials: "include"
      })
      if (response.ok) {
        onLogout()
      }
    } catch (error) {
      console.error("Logout error:", error)
    }
  }
  const handleUploadPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("photo", file); // tên "photo" khớp với upload.single("photo")

    try {
      const response = await fetch(`${BACKEND_URL}/photos/new`, {
        method: "POST",
        credentials: "include", // KHÔNG đặt headers Content-Type!
        body: formData,
      });

      if (!response.ok) {
        alert("Tai anh len that bai");
        return;
      }

      // Reset input file để lần sau chọn lại cùng 1 file vẫn kích hoạt onChange
      e.target.value = "";
      if (onPhotoAdded) onPhotoAdded();
      navigate(`/photos/${currentUser._id}`);
    } catch (error) {
      alert("Khong the ket noi server");
    }
  };
  return (
    <AppBar position="absolute">
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="h6">Lương Hải Vân - B23DCAT332</Typography>
        {currentUser ? (<Box>
          {rightTitle && <Typography>
            {rightTitle}
          </Typography>}
          {rightTitle && <Typography>
            {currentUser.first_name}
          </Typography>}
          <Button variant="contained" color="secondary" component="label" sx={{ mx: 1 }}>
            Add Photo
            <input type="file" accept="image/*" hidden onChange={handleUploadPhoto} />
          </Button>
          <Button onClick={handleLogout}
            color="inherit">Log out</Button>
        </Box>) : (
          <Typography> Please Login</Typography>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
