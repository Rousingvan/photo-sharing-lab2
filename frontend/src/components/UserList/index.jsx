import React, { useState, useEffect } from "react";
import {
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  Chip,
  Box,
} from "@mui/material";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";
import { Link, useNavigate } from "react-router-dom";

function UserList() {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({}); // Lưu { [userId]: { photos: 0, comments: 0 } }
  const navigate = useNavigate();

  useEffect(() => {
    fetchModel("/user/list").then(async (userList) => {
      if (!userList) return;
      setUsers(userList);

      // Lấy số lượng ảnh và số lượng comment cho từng user
      const countMap = {};
      for (const u of userList) {
        const photos = await fetchModel(`/photosOfUser/${u._id}`);
        const comments = await fetchModel(`/commentsOfUser/${u._id}`);
        countMap[u._id] = {
          photos: photos ? photos.length : 0,
          comments: comments ? comments.length : 0,
        };
      }
      setCounts(countMap);
    });
  }, []);

  return (
    <div>
      <Typography variant="h6" sx={{ p: 2, color: "#1976d2", fontWeight: "bold" }}>
        Users
      </Typography>
      <Divider />
      <List component="nav">
        {users.map((item) => {
          const userCount = counts[item._id] || { photos: 0, comments: 0 };
          return (
            <React.Fragment key={item._id}>
              <ListItem
                disablePadding
                secondaryAction={
                  <Box sx={{ display: "flex", gap: 0.5 }}>
                    {/* Bong bóng XANH: Số lượng ảnh */}
                    <Chip
                      label={userCount.photos}
                      color="success"
                      size="small"
                      sx={{ fontWeight: "bold" }}
                    />
                    {/* Bong bóng ĐỎ: Số lượng comment (Click vào sẽ mở trang comments của user) */}
                    <Chip
                      label={userCount.comments}
                      color="error"
                      size="small"
                      clickable
                      onClick={() => navigate(`/comments/${item._id}`)}
                      sx={{ fontWeight: "bold" }}
                    />
                  </Box>
                }
              >
                <ListItemButton component={Link} to={`/users/${item._id}`} sx={{ pr: 11 }}>
                  <ListItemText primary={`${item.first_name} ${item.last_name}`} />
                </ListItemButton>
              </ListItem>
              <Divider />
            </React.Fragment>
          );
        })}
      </List>
    </div>
  );
}

export default UserList;