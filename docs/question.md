Đây là **tư duy quan trọng nhất của lập trình Full-stack**: mỗi khi thầy giao một tính năng mới, bạn đừng vội mở code lên viết ngay, mà hãy tự hỏi theo **chuỗi 6 câu hỏi từ dưới lên trên (DB → Backend → API → Frontend → Khớp nối)**.

Dưới đây là bộ câu hỏi mẫu và **ví dụ áp dụng trực tiếp vào Problem 2 (Thêm bình luận cho ảnh)** để bạn thấy cách lần ra đúng từng file cần sửa:

---

### Bộ 6 câu hỏi tư duy khi nhận yêu cầu mới

#### Câu 1 (Tầng Database): *"==Tính năng này có lưu dữ liệu mới vào DB không? Schema hiện tại đã chứa được chưa==?"*
- **Áp dụng vào Problem 2 (Bình luận ảnh):**
  - Mở [backend/db/photoModel.js](file:///d:/Giaotrinh/PTIT/07_Ky_1_Nam_4/photo-sharing-v3/backend/db/photoModel.js) xem thử: thấy `photoSchema` đã có sẵn `comments: [commentSchema]` với `comment`, `date_time`, `user_id` rồi!
  - **Kết luận:** **Không cần sửa DB Schema** (==còn nếu thầy bảo *"thêm nút Like ảnh"*==, bạn mở `photoModel.js` thấy chưa có mảng `likes`, thì biết ngay phải sửa `photoModel.js` thêm `likes: [mongoose.Schema.Types.ObjectId]`).

#### Câu 2 (Tầng Backend API): *"Cần tạo/sửa API nào? Đặt ở Router nào? Có cần gắn thêm vào `index.js` không?"*
- **Áp dụng vào Problem 2:**
  - Đề bài yêu cầu: `POST /commentsOfPhoto/:photo_id`.
  - Liên quan đến ảnh/bình luận → mở [backend/routes/PhotoRouter.js](file:///d:/Giaotrinh/PTIT/07_Ky_1_Nam_4/photo-sharing-v3/backend/routes/PhotoRouter.js) để viết thêm ==`router.post("/commentsOfPhoto/:photo_id",== ...)`.
  - **Hỏi tiếp để khớp (`match`) với `index.js`:** *"Mình viết `router.post('/commentsOfPhoto/:photo_id')` trong `PhotoRouter.js`, vậy ở [backend/index.js](file:///d:/Giaotrinh/PTIT/07_Ky_1_Nam_4/photo-sharing-v3/backend/index.js) đang gắn `PhotoRouter` vào đường dẫn nào?"*
    - Mở `index.js` xem: hiện tại chỉ có `app.use("/photosOfUser", PhotoRouter)` và `app.use("/api/photo", PhotoRouter)`!
    - Nếu không gắn thêm `app.use("/", PhotoRouter)` hoặc `app.use("/commentsOfPhoto", ...)` trong `index.js`, thì gọi `POST http://localhost:8081/commentsOfPhoto/123` sẽ bị lỗi **`404 Not Found`** ngay!
    - **Kết luận:** Phải sửa cả `PhotoRouter.js` **và** kiểm tra/gắn route cho khớp trong `index.js`.

#### Câu 3 (Kiểm tra bảo mật & Session): *=="API mới này có cần đăng nhập không? Lấy ID người dùng ở đâu==?"*
- **Áp dụng vào Problem 2:**
  - ==Bình luận phải biết ai là người bình luận== (`user_id`).
  - Có cần sửa `openPaths` trong `requireAuth` của `index.js` không? ==**Không**, vì chưa đăng nhập thì phải bị chặn `401`.==
  - Lấy `user_id` từ đâu? ==**Không tin Frontend gửi lên**, mà lấy trực tiếp từ `request.session.user._id` ở Backend==!

#### Câu 4 (Hợp đồng API - Match Backend ↔ Frontend): *"Frontend sẽ `fetch` như thế nào để khớp 100% với Backend?"*
Trước khi code Frontend, chốt 4 thông tin này để hai bên không lệch nhau:
1. **URL & Method:** `POST ${BACKEND_URL}/commentsOfPhoto/${photoId}`
2. **Header & Cookie:** `headers: { "Content-Type": "application/json" }`, `credentials: "include"`
3. **Body gửi đi (tên trường phải khớp `req.body`):** `{ comment: text }`
4. **Dữ liệu Backend trả về (Response):** Trả về `200` kèm bình luận mới (hoặc ảnh mới), nếu rỗng trả về `400`.

#### Câu 5 (Tầng Frontend - Giao diện & Vị trí): *"Chức năng này hiện ở màn hình nào? Component nào cần sửa? Có thêm Route mới không?"*
- **Áp dụng vào Problem 2:**
  - Bình luận nằm dưới mỗi bức ảnh → mở [frontend/src/components/UserPhotos/index.jsx](file:///d:/Giaotrinh/PTIT/07_Ky_1_Nam_4/photo-sharing-v3/frontend/src/components/UserPhotos/index.jsx).
  - Có cần thêm `<Route>` trong `App.js` không? ==**Không**, vì nó nằm ngay trong trang xem ảnh hiện có.==
  - Có cần sửa `TopBar` hay `UserList` không? **Không**.
  - **Lưu ý:** Trong `UserPhotos`, mỗi trang có **nhiều bức ảnh** → ô nhậ==p bình luận của ảnh nào phải lưu state/xử lý đúng theo `photo._id` của ảnh đó (tránh gõ ô ảnh 1 mà lại hiện chữ ở cả ô ảnh 2!).==

#### Câu 6 (Cập nhật State & Khớp toàn luồng): *"Sau khi POST thành công, làm sao giao diện cập nhật ngay mà không cần F5?"*
- **Áp dụng vào Problem 2:**
  - Hiện tại `UserPhotos` có state `photos` chứa danh sách ảnh và bình luận.
  - Khi `POST /commentsOfPhoto/:photo_id` trả về `200 OK`:
    - Cách dễ và sạch nhất: gọi lại hàm lấy danh sách ảnh `fetchModel('/photosOfUser/' + userId)` để `setPhotos(...)` cập nhật lại giao diện, đồng thời xóa trắng ô input bình luận vừa nhập.

---

### Tóm tắt thành "Công thức 4 bước" bạn có thể dùng cho mọi bài

Mỗi khi có yêu cầu mới (như **Problem 2, 3, 4** hoặc thầy hỏi thêm tính năng bất kỳ), bạn chỉ cần rà đúng 4 tầng này:
1. **DB (`backend/db/*Model.js`):** Có thêm trường dữ liệu mới nào không?
2. **Backend (`backend/routes/*.js` + `backend/index.js`):** Thêm API gì, ở router nào, `index.js` đã trỏ đúng đường dẫn chưa, có qua `requireAuth` không?
3. **Frontend UI (`frontend/src/components/...` + `App.js`):** Nằm ở component nào? Có cần nút mới trên `TopBar` hay trang/route mới trong `App.js` không?
4. **Khớp nối (`fetch` + State):** URL, Method, `credentials: "include"`, tên key trong `JSON.stringify({...})` có khớp với `req.body` ở Backend không? Sau khi thành công thì cập nhật State nào để UI đổi ngay?

Bạn thấy cách tư duy 6 câu hỏi này dễ hình dung không? Nếu rõ rồi, mình áp dụng ngay công thức này để bắt đầu làm **Problem 2 (Comments)** nhé!