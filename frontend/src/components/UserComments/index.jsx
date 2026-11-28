import React, { useState, useEffect } from "react";
import {
    Card,
    CardActionArea,
    CardContent,
    CardMedia,
    Typography,
    Box,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserComments() {
    const { userId } = useParams();
    const [comments, setComments] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchModel(`/commentsOfUser/${userId}`).then((data) => {
            setComments(data || []);
        });
    }, [userId]);

    if (comments.length === 0) {
        return (
            <Typography variant="h6" sx={{ p: 2 }}>
                No comments found for this user.
            </Typography>
        );
    }

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, p: 1 }}>
            {comments.map((item) => (
                <Card key={item._id} variant="outlined">
                    {/* Bấm vào ảnh hoặc nội dung comment sẽ chuyển tới trang ảnh gốc */}
                    <CardActionArea
                        onClick={() => navigate(`/photos/${item.photo_owner_id}`)}
                        sx={{ display: "flex", justifyContent: "flex-start", p: 1.5, gap: 2 }}
                    >
                        {/* Ảnh thu nhỏ (Thumbnail) */}
                        <CardMedia
                            component="img"
                            image={`/images/${item.file_name}`}
                            alt="Thumbnail"
                            sx={{ width: 90, height: 90, objectFit: "cover", borderRadius: 1 }}
                        />
                        {/* Nội dung comment */}
                        <CardContent sx={{ p: 0 }}>
                            <Typography variant="caption" color="text.secondary">
                                {new Date(item.date_time).toLocaleString()}
                            </Typography>
                            <Typography variant="body1" sx={{ mt: 0.5 }}>
                                {item.comment}
                            </Typography>
                        </CardContent>
                    </CardActionArea>
                </Card>
            ))}
        </Box>
    );
}

export default UserComments;