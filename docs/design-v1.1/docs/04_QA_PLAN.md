# QA / PoC checklist

Tất cả test ứng dụng dưới đây là kế hoạch, chưa chạy. JSON Schema fixtures được kiểm thử riêng.

| ID | Case | Expected |
|---|---|---|
| T01 | Nhập Hola, bấm Kiểm tra trên Android | Đúng và ghi attempt đúng một lần |
| T02 | Enter khi bàn phím mở / IME composing | Không submit giữa chừng; Enter sau khi nhập hoạt động |
| T03 | HOLA + khoảng trắng | Đúng theo normalization |
| T04 | `ano` với đáp án `año` | Không chấm đúng |
| T05 | `si` với đáp án `sí` | Không tự động chấm đúng |
| T06 | Biến thể đúng đã khai báo: Soy de Vietnam / Yo soy de Vietnam | Cả hai đúng |
| T07 | Câu tự do ngoài danh sách | Ungraded, không ghi sai chắc chắn |
| T08 | Double-click submit | Một attempt_id, một review nếu có |
| T09 | Nút nghe từ/cụm, chọn giọng ES, replay | Phát đúng nếu thiết bị hỗ trợ; giọng máy được ghi nhãn; IPA luôn hiển thị trong phần học |
| T10 | Audio lỗi/mất file | Hiện lỗi, không tính là nghe sai |
| T11 (hoãn) | Mic allow/deny; ghi, replay, stop | Không chặn session, tracks được giải phóng; không là release gate |
| T12 | Reload giữa buổi | Checkpoint và attempts còn nguyên |
| T13 | Simulate quota exceeded | Cảnh báo rõ, không báo đã lưu giả |
| T14 | Export + import lại cùng file | Không nhân đôi attempts |
| T15 | Import JSON sai schema/pack version | Từ chối, dữ liệu cũ nguyên vẹn |
| T16 | Update hợp lệ + rollback | Lịch thay đổi, history giữ nguyên |
| T17 | FSRS fixture Again/Hard/Good/Easy | Kết quả khớp thư viện version đã pin |
| T18 | Report không có bài nghe hoặc D7 | null, n=0, không vẽ 0% giả |
| T19 | Report mới trên Drive | ChatGPT đọc đúng sentinel/timestamp, không dùng bản cũ |
| T20 | Google token hết hạn | Reauth một nút, offline vẫn học được |
| T21 | Public build/repo scan | Không chứa secrets, progress, recordings |
| T22 | Android screen 360px, font scale, keyboard | Không clipping, các nút thao tác được |
| T23 | 7-day content review | Mọi từ/cụm mới có IPA và locale; media dùng trong bài nghe có chấm điểm được duyệt; bài tập có đáp án/feedback |
| T24 | D7 assessment | Chỉ nhận lần đầu không gợi ý, đủ khoảng cách, n/m đúng |

Test bổ sung P0: danh sách voice đến muộn; không có voice tiếng Tây Ban Nha; synthesis error; chọn giọng đúng ngôn ngữ; dữ liệu IPA thiếu bị từ chối; listening không có media đã duyệt => không chấm và không tính sai.

Test report template: test_id, environment, browser/device/version, steps, expected, actual, pass/fail/blocked, evidence, issue_id. Chỉ test thực thi thành công mới PASS; không dùng schema validation để tuyên bố UI đã hoạt động.
