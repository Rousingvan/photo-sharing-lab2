import './App.css';

import React from "react";
import { Grid, Paper } from "@mui/material";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import LoginRegister from "./components/LoginRegister"
import { useState } from 'react';

const App = () => {
  const [currentUser, setCurrentUser] = useState(null)
  const [photoRefresh, setPhotoRefresh] = useState(0);
  return (
    <Router>
      <div>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TopBar currentUser={currentUser}
              onLogout={() => setCurrentUser(null)}
              onPhotoAdded={() => setPhotoRefresh((prev) => prev + 1)} />
          </Grid>
          <div className="main-topbar-buffer" />
          {/* chi hiển thịc userlist khi đã đăng nhập */}
          <Grid item sm={3}>
            <Paper className="main-grid-item">
              {currentUser && <UserList />}
            </Paper>
          </Grid>
          {/* tất cả các route nămgf bên trong routes  */}
          <Grid item sm={9}>
            <Paper className="main-grid-item">
              <Routes>
                <Route
                  path='/login-register'
                  element={
                    currentUser ? (
                      <Navigate
                        to={`/users/${currentUser._id}`} replace />
                    ) : (
                      <LoginRegister onLoginSuccess={(user) => setCurrentUser(user)} />
                    )
                  }
                />
                <Route
                  path="/users/:userId"
                  element={currentUser ? (<UserDetail />) : (<Navigate
                    to="/login-register" replace />)}
                />
                <Route
                  path="/photos/:userId"
                  element={currentUser ? (<UserPhotos photoRefresh={photoRefresh} />) : (<Navigate
                    to="/login-register" replace />)}
                />
                <Route path="/users" element={currentUser ? (<UserList />) : (<Navigate
                  to="/login-register" replace />)} />
                {/* moi duong dan khac, ke ca laf / deu tu dieu huong hop ly */}
                <Route
                  path='*'
                  element={<Navigate to={currentUser ? `/users/${currentUser._id}` : "/login-register"} replace />} />
              </Routes>
            </Paper>
          </Grid>
        </Grid>
      </div>
    </Router>
  );
};

export default App;
