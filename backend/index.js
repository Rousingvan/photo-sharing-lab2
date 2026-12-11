const express = require("express");
const app = express();
const cors = require("cors");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const session = require("express-session");

dbConnect();

const isCodespaces = process.env.CODESPACES === "true";
app.set("trust proxy", 1);
app.disable("etag");
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json());
app.use(
  session({
    secret: "secretKey",
    resave: false,
    saveUninitialized: false,
    proxy: true,
    cookie: {
      httpOnly: true,
      sameSite: isCodespaces ? "none" : "lax",
      secure: isCodespaces,
    },
  })
);
app.use((req, res, next) => {
  console.log(
    `👉 [${req.method}] ${req.originalUrl} | sessionUser:`,
    req.session?.user?.login_name || "CHUA_LOGIN",
    "| body:",
    req.body
  );
  next();
});
const requireAuth = (request, response, next) => {
  const openPaths = ["/admin/login", "/admin/logout"]
  if (openPaths.includes(request.path) ||
    (request.method === "POST" && request.path === "/user")) {
    return next()
  }
  if (!request.session || !request.session.user) {
    return response.status(401).json({ message: "Unauthorized" })
  }
  next()
}

app.use(requireAuth)

app.use("/api/user", UserRouter);
app.use("/user", UserRouter);
app.use("/api/photo", PhotoRouter);
app.use("/photosOfUser", PhotoRouter);

//kiemtra roimou hien anh
app.use("/images", express.static("images"));
// app.use("/", PhotoRouter)
// app.use("/admin", AdminRouter)
app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

const AdminRouter = require("./routes/AdminRouter")
app.use("/admin", AdminRouter)
app.use("/", PhotoRouter)
app.listen(8081, () => {
  console.log("server listening on port 8081");
});


