import React, { useState, useEffect } from "react";
import {
  Card,
  CardMedia,
  CardContent,
  Box,
  Typography,
  Divider,
  TextField,
  Button,
} from "@mui/material";

import "./styles.css";
import { Link, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

const BACKEND_URL =
  typeof window !== "undefined" && window.location.origin.includes("-3000.")
    ? window.location.origin.replace("-3000.", "-8081.")
    : "http://localhost:8081";
function UserPhotos({ photoRefresh }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [commentTexts, setCommentTexts] = useState({})


  useEffect(() => {
    fetchModel(`/photosOfUser/${userId}`).then((data) => {
      if (data) {
        setPhotos(data);
      } else {
        setPhotos([]);
      }
    });
  }, [userId, photoRefresh]);

  const handleAddComment = async (photoID) => {
    try {
      const response = await
        fetch(`${BACKEND_URL}/commentsOfPhoto/${photoID}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({
            comment: commentTexts[photoID] ||
              ""
          })
        })
      const data = await response.json()
      if (!response.ok) {
        alert(data.message || "Khong the gui binh luan")
        return
      }
      setCommentTexts((prev) => ({ ...prev, [photoID]: "" }))
      const updatedPhotos = await fetchModel(`/photosOfUser/${userId}`)
      if (updatedPhotos) {
        setPhotos(updatedPhotos)
      }
    } catch (error) {
      alert("Khong the ket noi server")
    }
  }
  const formatDateTime = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    return date.toLocaleString();
  };

  if (!photos || photos.length === 0) {
    return (
      <Typography variant="h6" sx={{ p: 2 }}>
        No photos found for this user.
      </Typography>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* VÒNG LẶP 1: Duyệt qua từng bức ảnh của user */}
      {photos.map((photo) => (
        <Card key={photo._id} sx={{ p: 2 }}>
          {/* Ngày đăng ảnh */}
          <Typography variant="caption" color="text.secondary" gutterBottom>
            Posted on: {formatDateTime(photo.date_time)}
          </Typography>

          {/* Hiển thị ảnh */}
          <CardMedia
            component="img"
            image={`${BACKEND_URL}/images/${photo.file_name}`}
            alt="User photo"
            sx={{ mt: 1, mb: 2, maxHeight: 400, objectFit: "contain" }}
          />

          <Divider />

          {/* Phần bình luận */}
          <CardContent sx={{ px: 0 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: "bold", mb: 1 }}>
              Comments:
            </Typography>

            {/* VÒNG LẶP 2: Duyệt qua từng bình luận của bức ảnh này */}
            {photo.comments && photo.comments.length > 0 ? (
              photo.comments.map((c) => (
                <Box key={c._id} sx={{ mb: 1.5, p: 1, bgcolor: "#f5f5f5", borderRadius: 1 }}>
                  {c.user && (
                    <Typography
                      component={Link}
                      to={`/users/${c.user._id}`}
                      sx={{ fontWeight: "bold", color: "#1976d2", textDecoration: "none" }}
                    >
                      {c.user.first_name} {c.user.last_name}
                    </Typography>
                  )}

                  {/* Ngày giờ comment */}
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    {formatDateTime(c.date_time)}
                  </Typography>

                  {/* Nội dung comment */}
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {c.comment}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No comments yet.
              </Typography>
            )}
          </CardContent>
          <Box>
            <TextField
              size="small"
              fullWidth
              placeholder="Viet binh luan..."
              value={commentTexts[photo._id] || ""}
              onChange={(e) => setCommentTexts((prev) => ({
                ...prev,
                [photo._id]: e.target.value,
              }))
              }
            />
            <Button
              variant="contained"
              onClick={() => handleAddComment(photo._id)}>
              Gui
            </Button>
          </Box>
        </Card>
      ))}
    </Box>
  );
}

export default UserPhotos;
