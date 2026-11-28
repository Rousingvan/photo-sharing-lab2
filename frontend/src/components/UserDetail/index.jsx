import React, { useState, useEffect } from "react";
import { Card, CardContent, Typography, Box, Button } from "@mui/material";

import "./styles.css";
import { useParams, Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchModel(`/user/${userId}`).then((data) => {
      setUser(data);
    });
  }, [userId]); // Chạy lại mỗi khi userId trên URL thay đổi

  if (!user) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h4" gutterBottom>
            Loading or User not found...
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h4" gutterBottom>
          {user.first_name + " " + user.last_name}
        </Typography>
        <Typography variant="body1">
          <strong>Job: </strong>{user.occupation}<br />
          <strong>Location: </strong>{user.location}<br />
          <strong>Description: </strong>{user.description}<br />
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Button variant="contained" component={Link} to={`/photos/${userId}`}>
            See Photos
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}

export default UserDetail;