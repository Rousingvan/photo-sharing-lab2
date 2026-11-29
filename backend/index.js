// Fix StackBlitz WebContainer bug in Buffer.from(string, 'utf8') -> utf8Write
const origBufferFrom = Buffer.from.bind(Buffer);
const textEncoder = new TextEncoder();
Buffer.from = function (value, encodingOrOffset, length) {
  if (
    typeof value === "string" &&
    (!encodingOrOffset ||
      encodingOrOffset === "utf8" ||
      encodingOrOffset === "utf-8")
  ) {
    const bytes = textEncoder.encode(value);
    return origBufferFrom(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }
  return origBufferFrom(value, encodingOrOffset, length);
};

const express = require("express");
const app = express();
const cors = require("cors");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

dbConnect();

app.disable("etag");
app.use(cors());
app.use(express.json());
app.use("/images", express.static("images"));
app.use("/api/user", UserRouter);
app.use("/user", UserRouter);
app.use("/api/photo", PhotoRouter);
app.use("/photosOfUser", PhotoRouter);
app.use("/", PhotoRouter);

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

app.listen(8081, () => {
  console.log("server listening on port 8081");
});
