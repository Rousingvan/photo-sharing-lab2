import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { AppBar, Toolbar, Typography } from "@mui/material";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function TopBar() {
  const location = useLocation();
  const pathname = location.pathname;
  const [rightTitle, setRightTitle] = useState("");

  useEffect(() => {
    if (pathname.startsWith("/users/") || pathname.startsWith("/photos/") || pathname.startsWith("/comments/")) {
      const userId = pathname.split("/")[2];
      fetchModel(`/user/${userId}`).then((user) => {
        if (user) {
          const fullName = `${user.first_name} ${user.last_name}`;
          if (pathname.startsWith("/photos/")) {
            setRightTitle(`Photos of ${fullName}`);
          } else if (pathname.startsWith("/comments/")) {
            setRightTitle(`Comments of ${fullName}`);
          } else {
            setRightTitle(fullName);
          }
        }
      });
    } else {
      setRightTitle("");
    }
  }, [pathname]);

  return (
    <AppBar position="absolute">
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="h6">Lương Hải Vân - B23DCAT332</Typography>
        <Typography variant="h6">{rightTitle}</Typography>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;