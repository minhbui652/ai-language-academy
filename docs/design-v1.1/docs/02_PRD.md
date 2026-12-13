# Product Requirements v1.1

## Mục tiêu
PWA học 15 phút/ngày, ưu tiên điện thoại Android, miễn phí bổ sung trong hạn mức, không OpenAI API, không MCP, không bắt buộc đăng nhập. Một điểm vào: Học hôm nay. Giáo trình Spanish là language pack đầu tiên, tách khỏi engine. Không hứa đạt A1 sau 105 phút.

## Phạm vi release 1
| ID | Tính năng | Tiêu chí nghiệm thu |
|---|---|---|
| P01 | Home + Session | Mở app thấy bài đề xuất, số thẻ đến hạn, tiếp tục buổi đang học; mỗi ngày tối đa 15 phút mặc định |
| P02 | Phiên âm & phát âm mẫu | Từ/cụm mới có IPA, locale và nút nghe; ưu tiên bản thu được duyệt nếu có, nếu không dùng giọng es-MX/es-419 hoặc es-* của thiết bị, ghi rõ giọng máy. Không có giọng phù hợp thì báo và vẫn học được. |
| P03 | Recall | Text input, nút Kiểm tra, Enter, Unicode NFC, nhiều đáp án đã duyệt, lỗi dấu được phản hồi riêng |
| P04 | Exercise | Chọn nghĩa, ghép từ, nhập câu, nhiệm vụ tự nói; nghe hiểu có chấm điểm chỉ khi có audio đã duyệt; chọn đúng không tự nâng năng lực recall |
| P05 | Speaking cơ bản | Đọc to và nhắc lại câu mẫu; không yêu cầu mic, ghi âm hoặc chấm phát âm |
| P06 | SRS | Thẻ đến hạn, rating FSRS, lịch và trạng thái lưu đúng, không ghi hai review do double-click |
| P07 | Storage | IndexedDB, lưu từng attempt và checkpoint, reload phục hồi; export backup và import kiểm tra schema |
| P08 | Coach bridge | Xuất learning report và nhập curriculum update đã validate; xem diff, xác nhận, rollback; không cần API AI |
| P09 | Dashboard | Mỗi kỹ năng có n/m, kỳ đo, missing = null; tách test không gợi ý, có gợi ý, lỗi kỹ thuật |
| P10 | Deploy | GitHub Pages HTTPS, assets tương đối, PWA offline với nội dung đã tải, test Android thật |

Hoãn: kho bản thu quy mô lớn, ghi âm, chấm phát âm, bài nghe có chấm điểm khi chưa có nguồn đạt chuẩn; Supabase, tự động sync nhiều thiết bị, đánh giá âm vị bằng AI, AI chat trong ứng dụng, streak/XP phức tạp, multi-language UI. Data schema có language_id ngay từ đầu. Google Drive one-click là P1 sau PoC; import/export là P0.

## Grading
Chuẩn hóa NFC, khoảng trắng, chữ hoa/thường và dấu câu cuối câu; không xóa dấu ñ hoặc coi mọi ký tự có dấu như tương đương. Với dấu trọng âm thiếu, trả về orthography_feedback nếu đáp án khớp quy tắc đã duyệt (không áp dụng máy móc cho si/sí, el/él). So khớp accepted_answers; không dùng fuzzy match để quyết định đúng nghĩa. Câu ngoài đáp án có thể đúng => ungraded và cho tự đối chiếu/đưa vào Coach review. Tránh lưu lỗi phát sinh từ nút bấm, lỗi audio hay submit trùng vào năng lực ngôn ngữ.

## Learning events
append-only attempt_id UUID, session_id, pack_version, exercise_id, knowledge_ids, skill, prompt/cue mode, answer, outcome, hints, response_ms, occurred_at, technical_error. Không ghi âm vào report mặc định. Tính KPI bằng lần đầu đủ điều kiện, hiển thị số mẫu. FSRS reviews riêng với attempts. Ghi cùng transaction với checkpoint; nếu lưu lỗi, báo rõ và giữ bản nháp.

## UX
4 mục Học / Ôn / Kho kiến thức / Tiến độ; Coach ở Tiến độ. Nút lớn, bàn phím mobile, không phụ thuộc hover, có focus, không chặn nút Back; khi mất mạng hiện trạng thái rõ. Không cần nhập prompt hằng ngày. Sau khi học xong có nút Export for AI và đề xuất hành động, không ép gửi dữ liệu.

## Nghiệm thu và release gates
G1 Input/Pronunciation/Storage PoC chạy desktop + Android thật; G2 ít nhất một session hoàn chỉnh và dữ liệu thật có thể xuất; G3 đủ 7 buổi, nội dung, phiên âm được duyệt và license cho media thực sự sử dụng; G4 QA và deploy; G5 pilot thực tế. Không báo PASS nếu chỉ viết code hoặc kiểm thử giả lập. Chất lượng học sau pilot đánh giá theo kỹ năng và độ trễ, không dựa XP.
