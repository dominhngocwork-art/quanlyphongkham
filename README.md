# Quản lý phòng khám

Web app quản lý phòng khám: **Tiếp đón (phát số) → Khám bệnh (kê đơn) → Soạn thuốc → Quản lý trong ngày**, kèm hồ sơ bệnh nhân, bệnh án ngoại trú (mẫu MS 15/BV-01), danh mục thuốc và thống kê.

- **Giao diện** chạy trên **Firebase Hosting** tại **https://vungbuoc2911.web.app** (miễn phí). Mỗi lần nhánh `main` thay đổi, GitHub Actions tự đăng bản mới (file `.github/workflows/deploy-firebase.yml`, cần secret `FIREBASE_SERVICE_ACCOUNT`; site `vungbuoc2911` phải được tạo trong Firebase Hosting và `vungbuoc2911.web.app` phải có trong Authentication → Authorized domains).
- **Dữ liệu** (bệnh nhân, toa thuốc, cài đặt) lưu trên **Firebase Firestore** của Google (miễn phí ở mức sử dụng của phòng khám).
- Chỉ người **có tên trong danh sách nhân viên** mới vào được: tài khoản email đã xác nhận, hoặc tài khoản **đăng nhập bằng tên** do quản trị viên tạo trong app (không cần Gmail).

| File | Dùng để |
|---|---|
| `index.html` | Toàn bộ ứng dụng |
| `config.js` | Cấu hình Firebase của phòng khám (bước 1.5 phải điền) |
| `sw.js` | Lưu sẵn trang trên máy để mất mạng vẫn mở lại được web (có mạng thì luôn lấy bản mới nhất) |
| `firestore.rules` | Luật bảo vệ dữ liệu (bước 1.6 dán vào Firebase) |

Cần làm 3 phần, mỗi phần chỉ làm một lần: **Firebase** → **GitHub** → **Tài khoản quản trị**. Tổng cộng khoảng 20–30 phút.

---

## Phần 1. Tạo Firebase (nơi lưu dữ liệu)

1. Vào https://console.firebase.google.com, đăng nhập bằng tài khoản Google của phòng khám.
2. Bấm **Create a project** (Tạo dự án), đặt tên, ví dụ `phong-kham-dong-nai`. Có thể tắt Google Analytics. Bấm Create.
3. **Tạo cơ sở dữ liệu:** menu trái **Build → Firestore Database → Create database**.
   - Location: chọn **asia-southeast1 (Singapore)**, gần Việt Nam nhất. *Không đổi được sau khi tạo.*
   - Chọn **Start in production mode** → Create.
4. **Bật đăng nhập:** **Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save**.
5. **Lấy cấu hình:** bấm bánh răng ⚙ cạnh "Project Overview" → **Project settings** → kéo xuống **Your apps** → bấm biểu tượng **`</>`** (Web) → đặt tên `phong-kham` → **Register app**.
   Firebase hiện một đoạn `const firebaseConfig = { apiKey: "...", ... }`. Chép các giá trị này vào file **`config.js`**, thay cho các chữ `DIEN_...`, `ten-du-an`. Giữ nguyên dòng `window.FIREBASE_CONFIG = {`.
6. **Dán luật bảo vệ:** **Firestore Database → tab Rules** → xóa hết nội dung cũ → dán toàn bộ nội dung file **`firestore.rules`** → **Publish**.

> Các giá trị trong `config.js` không phải mật khẩu. Để công khai trên GitHub là bình thường; dữ liệu được bảo vệ bởi bước 1.6.

## Phần 2. Đưa lên GitHub Pages (nơi chạy giao diện)

1. Vào https://github.com, đăng nhập. Bấm **+ → New repository**.
   - Repository name: ví dụ `phong-kham`.
   - Chọn **Public** (GitHub Pages miễn phí yêu cầu repo công khai; chỉ code là công khai, **dữ liệu bệnh nhân nằm ở Firebase, không nằm trong repo**).
   - Bấm **Create repository**.
2. Ở trang repo mới, bấm **uploading an existing file** → kéo thả 4 file `index.html`, `config.js` (đã điền ở bước 1.5), `firestore.rules`, `README.md` → **Commit changes**.
3. Vào **Settings → Pages**. Ở mục *Build and deployment*: Source = **Deploy from a branch**, Branch = **main**, thư mục **/ (root)** → **Save**.
4. Đợi 1–2 phút, tải lại trang Settings → Pages. Địa chỉ web hiện ở đầu trang, dạng:
   **`https://<tên-github>.github.io/phong-kham/`**
5. **Cho phép tên miền đăng nhập:** quay lại Firebase → **Authentication → Settings → Authorized domains → Add domain** → nhập `<tên-github>.github.io` (không có `https://`, không có `/phong-kham`) → Add.

## Phần 3. Tạo tài khoản quản trị đầu tiên

1. Trong Firebase → **Firestore Database → Data → + Start collection**:
   - Collection ID: `nhanvien`
   - Document ID: **email của bạn, viết thường**, ví dụ `chuphongkham@gmail.com`
   - Thêm field: `quyen` (kiểu string) = `admin` → **Save**.
2. Mở địa chỉ web ở bước 2.4 → nhập email đó + mật khẩu (ít nhất 6 ký tự) → **Tạo tài khoản**.
3. Mở hộp thư, bấm link **xác nhận email** (xem cả thư mục Spam), quay lại trang bấm **Đăng nhập**.
4. Vào **Cài đặt**:
   - Điền tên, địa chỉ, số điện thoại phòng khám, phí khám, danh sách bác sĩ → **Lưu cài đặt**.
   - **Nhập dữ liệu từ Google Sheets cũ:** trên Google Sheets chọn *Tệp → Tải xuống → Microsoft Excel (.xlsx)*, chọn file đó → **Bắt đầu nhập**. (Nhập danh mục thuốc, hồ sơ bệnh nhân, toa thuốc cũ, bác sĩ. Nhập lại lần hai không bị trùng.)
   - **Người dùng & phân quyền:** thêm từng người (bác sĩ, quầy thuốc, tiếp đón) theo một trong hai cách:
     - **Đăng nhập bằng tên (không cần email):** gõ tên đăng nhập (ví dụ `bacsi1`, `tiepdon1`), mật khẩu, họ tên, chọn vai trò → **Thêm**. App tạo luôn tài khoản; người đó mở web, gõ đúng tên đăng nhập và mật khẩu là vào. Mỗi người tự đổi mật khẩu bằng nút **Đổi mật khẩu** ở góc trên.
     - **Bằng email:** gõ email → **Thêm**; người đó tự mở web, bấm **Tạo tài khoản** bằng đúng email đó và xác nhận email.
   - Tài khoản bác sĩ: chọn vai trò **Bác sĩ** trên dòng của người đó, rồi chọn **tên bác sĩ** ở ô hiện ngay dưới ô vai trò (tên lấy từ danh sách bác sĩ ở Cài đặt). Mỗi tên bác sĩ chỉ gắn với một tài khoản.

## Phân quyền

| Vai trò | Được dùng |
|---|---|
| **Quản trị** (nên có 1–2 người) | Mọi mục và mọi chi nhánh, kể cả Thống kê, Cài đặt, nhập/sao lưu dữ liệu và phân quyền. Gắn tên bác sĩ thì ký được bệnh án của bác sĩ đó. |
| **Bác sĩ** | Mọi mục trừ *Quản lý trong ngày*, *Thống kê* và *Cài đặt*; có tab **Bác sĩ**; xem được toa thuốc ở Tiếp đón; chỉ ký bệnh án mang tên mình. |
| **Nhân viên quản lý** | Mọi mục trừ *Thống kê*, *Cài đặt* và phần của bác sĩ: không có tab *Bác sĩ*, xem và điền nháp được bệnh án nhưng không ký, không mở lại bệnh án đã ký. |
| **Nhân viên** | Tiếp đón, Khám bệnh, Soạn thuốc; xem được toa thuốc ở Tiếp đón. |
| **Nhân viên tiếp đón** | Chỉ Tiếp đón (không thấy cột toa thuốc). |

- Chọn vai trò thì app tích sẵn các mục tương ứng; quản trị viên vẫn bỏ tích hoặc tích thêm từng mục được. Mục *Thống kê* và *Cài đặt* chỉ dành cho quản trị viên.

## Chi nhánh

- Một web dùng chung cho các chi nhánh: **Đồng Nai** (chi nhánh 1, dữ liệu đang có), **Tiền Giang** (chi nhánh 2), *Chi nhánh 3* (dự phòng).
- Mỗi chi nhánh có **dữ liệu riêng**: bệnh nhân, số thứ tự, lượt khám, soạn thuốc, bảng giá thuốc, cài đặt (tên, địa chỉ, phí khám, bác sĩ, bệnh án điện tử), thống kê. Mã bệnh nhân mỗi nơi một tiền tố: Đồng Nai `DN.00001`, Tiền Giang `TG.00001` (sửa ở **Cài đặt → Thông tin phòng khám** của chi nhánh đó).
- Dùng chung: tài khoản đăng nhập, hồ sơ và chữ ký điện tử của bác sĩ.
- **Cài đặt → Người dùng & phân quyền**, cột **Chi nhánh** (cột cuối): bấm ô để sổ xuống rồi tích chi nhánh mỗi tài khoản được vào. Tài khoản cũ chưa tích là Đồng Nai; quản trị viên vào mọi chi nhánh.
- Tài khoản có từ hai chi nhánh trở lên: ô chọn chi nhánh ở **bên phải nút Hôm nay**; lần sau mở web vào lại chi nhánh đã chọn lần trước.
- **Thuốc → Danh mục thuốc**: bảng giá của chi nhánh đang làm việc. Muốn xem, sửa bảng giá chi nhánh khác thì chuyển chi nhánh ở ô bên phải nút Hôm nay.
- **Thống kê** (chỉ quản trị viên): ô chọn chi nhánh bên trái nút **Tải lại**.
- **Phải dán lại `firestore.rules` (bước 1.6) sau bản cập nhật có chi nhánh** thì chi nhánh Tiền Giang mới đọc, ghi được; Đồng Nai vẫn chạy bình thường cả trước khi dán.
- **Phải dán lại `firestore.rules` (bước 1.6) sau bản cập nhật có vai trò Bác sĩ, đăng nhập bằng tên và chữ ký điện tử.** Chưa dán lại thì tài khoản đăng nhập bằng tên chưa vào được, tab Bác sĩ chưa lưu được chữ ký và chưa ký được bệnh án. Luật mới cũng bắt máy chủ kiểm tra: chỉ tài khoản gắn đúng tên bác sĩ, dùng đúng chữ ký và họ tên trong hồ sơ của chính mình mới ký được bệnh án; bệnh án đã ký không ai xóa được.
- Quên mật khẩu tài khoản đăng nhập bằng tên: quản trị viên xóa người đó ở **Cài đặt → Người dùng & phân quyền**, xóa tài khoản `<tên>@noibo.example.com` ở Firebase → **Authentication → Users**, rồi thêm lại với mật khẩu mới.
- Đổi vai trò/quyền rồi bấm **Lưu** trên dòng của người đó; có hiệu lực ngay trên máy của họ. Luôn phải còn ít nhất một quản trị viên.
- Lưu ý: nhân viên kê đơn/soạn thuốc vẫn thấy tiền của từng toa họ làm; khóa mục chỉ ngăn xem tổng hợp doanh thu, thống kê và sửa danh mục thuốc.

---

## Dùng hằng ngày

- Mỗi người mở cùng một địa chỉ web trên máy của mình, đăng nhập một lần (trình duyệt nhớ).
- Trên điện thoại: mở web bằng Chrome/Safari → **Thêm vào màn hình chính** để dùng như app.
- Cần có mạng Internet để phát số và gửi toa.
- **Tư vấn / Vật lí trị liệu** (Khám bệnh, dưới bảng toa, bên trái phần tiền): tích các mục, điền thêm vị trí nếu có (ví dụ Nẹp), gõ thêm ở ô dưới cùng. Quản trị viên bấm **+** ở góc ô để thêm, sửa, bỏ mục tích (lưu theo chi nhánh). Toa có tích sẽ hiện dòng *Tư vấn: …* và *Vật lí trị liệu: …* ở Soạn thuốc và khi xem lượt khám.
- **Bệnh án điện tử và chữ ký bác sĩ mặc định tắt.** Quản trị viên bật ở **Cài đặt → Bệnh án ngoại trú** (ô *Bật bệnh án điện tử và chữ ký bác sĩ*, bấm là lưu ngay cho mọi máy). Khi tắt: ẩn tab **Bệnh án điện tử** và tab **Bác sĩ** với mọi tài khoản, gửi toa không tạo yêu cầu bệnh án; bệnh án, hồ sơ và chữ ký đã lưu vẫn giữ nguyên, bật lại là dùng tiếp.
- Bệnh án ngoại trú: mỗi lượt khám **đã soạn thuốc xong** có một bệnh án chờ điền ở tab **Bệnh án điện tử** và ở tab **Bác sĩ** của bác sĩ khám (lượt còn chờ soạn thuốc thì chưa điền được). App điền sẵn phần hành chính, tiền sử, sinh hiệu, chẩn đoán, thuốc uống đã kê (hướng dẫn mua thuốc) và phần tổng kết; bấm mẫu theo lý do đến khám (đau gối, vai, lưng, cổ, …) để ghi sẵn bệnh sử, khám và cận lâm sàng, sửa lại cho đúng người bệnh. Cuối bệnh án có **Xem lại**, **Lưu**, **Ký tên** (app cấp số ngoại trú, gắn chữ ký điện tử vào bản in).
- **Tab Bác sĩ** (chỉ hiện với tài khoản bác sĩ): mỗi bác sĩ điền họ tên đầy đủ, chức danh, số giấy phép hành nghề, ký mẫu vào khung (hoặc tải ảnh chữ ký) rồi bấm **Lưu hồ sơ và chữ ký**. Tab này cũng liệt kê bệnh án mình cần hoàn thành.

## Sửa đổi sau này

| Muốn đổi | Làm ở đâu |
|---|---|
| Giá thuốc, thêm thuốc, đánh dấu hết thuốc | Tab **Thuốc → Danh mục thuốc** |
| Số lượng thuốc đã dùng theo tuần (thứ 2 – chủ nhật), 10 tuần một trang | Tab **Thuốc → Thống kê thuốc** |
| Hồ sơ bệnh nhân | Tab **Bệnh nhân** |
| Phí khám, khoản cộng thêm, bác sĩ, tên phòng khám, lời dặn | Tab **Cài đặt** |
| Bật/tắt bệnh án điện tử và chữ ký bác sĩ; Sở Y tế, khoa, người ký ô Giám đốc trên bệnh án in | **Cài đặt → Bệnh án ngoại trú** |
| Thêm/xóa người dùng, phân quyền | **Cài đặt → Người dùng & phân quyền** (chỉ quản trị viên) |
| Chức năng, giao diện | Sửa `index.html` (nhờ Claude sửa), rồi trên GitHub mở file → biểu tượng ✏️ hoặc *Add file → Upload files* để thay file mới → Commit. Web cập nhật sau 1–2 phút, **dữ liệu giữ nguyên**. |

## Chi phí và giới hạn

- **GitHub Pages:** miễn phí.
- **Firebase gói Spark (miễn phí):** mỗi ngày 50.000 lượt đọc, 20.000 lượt ghi; lưu trữ 1 GB. Phòng khám ~100–150 lượt/ngày khám dùng khoảng vài nghìn lượt đọc/ghi mỗi ngày, nằm trong mức miễn phí. Nếu có ngày vượt mức, Firebase tạm chặn đến hôm sau; khi đó có thể chuyển gói **Blaze** (trả theo mức dùng; vẫn được miễn phí phần trong hạn mức trên) và nên đặt **cảnh báo ngân sách** để không phát sinh chi phí bất ngờ.
- **Không có hạn sử dụng:** chạy chừng nào repo GitHub và dự án Firebase còn tồn tại.

## Sao lưu

- Hằng tuần/tháng: **Xuất Excel** ở tab Bệnh nhân, Quản lý trong ngày, Thống kê; lưu vào Google Drive. Nút **Sao lưu toàn bộ ra Excel** ở **Cài đặt** có thêm trang *Bệnh án ngoại trú*.
- Firebase gói Blaze có thể bật **sao lưu tự động** (Firestore → Disaster recovery / Backups).
- Quá 7 ngày chưa bấm **Sao lưu toàn bộ ra Excel** thì web nhắc quản trị ngay dưới đầu trang (nút **Sao lưu ngay** / **Để sau**). Mục Sao lưu ghi lần sao lưu gần nhất.

## Khi web lỗi hoặc mất mạng

- **Mất mạng:** web báo rõ trên thanh vàng. Máy đang mở vẫn xem được danh sách, hồ sơ đã tải và vẫn bấm Lưu, Gửi soạn thuốc bình thường; mọi việc được giữ trên máy đó và tự gửi lên khi có mạng lại (máy khác chưa thấy cho tới lúc đó). Lỡ tải lại trang lúc mất mạng thì web vẫn mở được bằng bản đã lưu trên máy. Lúc mất mạng chưa tạo được mã bệnh nhân mới.
- **Web lỗi lâu:** **Cài đặt → Dự phòng khi web lỗi → In phiếu khám dự phòng** in phiếu khám giấy (theo khổ giấy in toa). In sẵn, cất ở quầy; web chạy lại thì nhập bù rồi tích ô “Đã nhập lại vào web”.
- **Địa chỉ dự phòng:** giao diện có ở cả Firebase Hosting và GitHub Pages, dùng chung dữ liệu.

## Bảo mật dữ liệu bệnh nhân

- Dữ liệu sức khỏe là dữ liệu cá nhân nhạy cảm. Chỉ thêm đúng người cần dùng vào danh sách nhân viên; xóa ngay khi nghỉ việc.
- Không chia sẻ mật khẩu; mỗi người một tài khoản.
- Dữ liệu đặt tại máy chủ Google ở Singapore. Nên tìm hiểu thêm quy định về bảo vệ dữ liệu cá nhân hiện hành của Việt Nam (đặc biệt về dữ liệu sức khỏe và chuyển dữ liệu ra nước ngoài).
