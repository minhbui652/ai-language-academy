# Learning Framework v1.1

Ngày: 13/12/2026. Đối tượng: người trưởng thành mới học tiếng Tây Ban Nha; tiếng Việt là ngôn ngữ hướng dẫn, tiếng Anh làm cầu nối; ưu tiên nghe và nói, 15 phút/ngày. Đây là thiết kế pilot, không phải chứng nhận CEFR.

## Nguyên tắc và bằng chứng
- Four Strands (Nation, 2007): cân bằng input, output, language-focused learning, fluency trên toàn chương trình. Không coi mọi hoạt động trắc nghiệm là input giao tiếp. https://doi.org/10.2167/illt039.0
- Rice & Tokowicz (2020): luyện truy hồi và kết nối hình thức–ý nghĩa; tạo câu có nghĩa ở mức phù hợp. https://doi.org/10.1017/S0272263119000500
- Kim & Webb (2022): lợi ích của spacing trong L2; lịch ôn và đánh giá trì hoãn tách khỏi luyện ngay. https://doi.org/10.1111/lang.12479
- CEFR Companion Volume: mục tiêu giao tiếp tham chiếu Pre-A1/A1, không quy đổi XP thành cấp độ. https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors
- FSRS là thuật toán lên lịch thẻ, không phải mô hình toàn bộ năng lực ngôn ngữ. https://open-spaced-repetition.github.io/ts-fsrs/guide/

## Session engine
Ngân sách mặc định: 3 phút truy hồi đến hạn, 4 phút input (nghe nếu có mẫu phù hợp, nếu không đọc theo ngữ cảnh), 2 phút giải thích mẫu, 4 phút tự nói/đặt câu, 2 phút kiểm tra và phản hồi. Nếu hết giờ, lưu checkpoint; không kéo dài bắt buộc. Nếu backlog lớn, giảm kiến thức mới thay vì bỏ hoạt động input/output. Giữ mục tiêu nghe nói nhưng không chấm nghe khi không có audio phù hợp. Tỷ trọng này là giả thuyết pilot, không phải tỷ lệ tối ưu đã chứng minh.

Các trạng thái: plan -> review -> contextual_input -> language_focus -> production -> exit_assessment -> saved. Bỏ qua hoạt động chỉ khi có lý do ghi nhận (thiếu audio, không đủ giờ). Mỗi buổi có một nhiệm vụ giao tiếp và tối đa 3–5 cụm mới; nếu ít hơn vẫn hợp lệ. Fluency dùng nội dung đã quen, lặp lại theo ngữ cảnh, không ép tốc độ ở giai đoạn mới học.

## Năng lực và bằng chứng
Không dùng một trạng thái tuyến tính cho mọi kỹ năng. Mỗi knowledge item có evidence theo recognition, recall, listening, production, delayed_recall và speaking_self_report. Chưa đo = null, không phải 0. Ghi âm và tự đánh giá không đồng nghĩa chấm phát âm.
- Recognition: đáp án có lựa chọn; không nâng recall.
- Recall: không gợi ý, không hiện mẫu; lần đầu trả lời.
- Listening: audio đã được duyệt, không lộ transcript trước khi trả lời.
- Production: tình huống mới, dùng mẫu đã học; câu tự do chưa thể chấm chắc chắn => ungraded, có thể gửi Coach.
- Delayed recall: lần kiểm tra đầu tiên cách lần tiếp xúc gần nhất >= 7 ngày, không gợi ý; nếu chưa có đủ mẫu, báo chưa đủ dữ liệu. Lưu thời điểm tiếp xúc và kiểm tra để tránh nhầm lẫn với kiểm tra ngay.
- Speaking: tự nói thành tiếng, tùy chọn tự báo cáo mức tự tin; không cần ghi âm, không tự động chấm âm vị hay CEFR.

FSRS: tạo thẻ theo item và cue mode (ví dụ VI->ES khác ES audio->meaning). Again khi không nhớ/sai; Hard khi nhớ đúng nhưng rất khó; Good khi nhớ đúng với nỗ lực bình thường; Easy khi nhớ dễ. Không cho điểm Easy chỉ vì trắc nghiệm đúng. Cấu hình retention khởi điểm 0.90 để thử nghiệm; version thuật toán, parameters, rating và review logs được giữ. Dùng thư viện ts-fsrs, kiểm thử lịch qua fixture cố định và timezone.

## Pilot 7 ngày
1. Chào người mới; hola, gracias và nhận diện nguyên âm trong lời nói.
2. Hỏi thăm và đáp lời; ¿Cómo estás?, Estoy bien, Hasta luego.
3. Giới thiệu tên, quê quán; Me llamo…, Soy de…
4. Gọi đồ uống; Quiero…, por favor.
5. Nói sở thích; Me gusta…, No me gusta…
6. Hỏi lại khi không hiểu; No entiendo, ¿Puedes repetir?
7. Nhiệm vụ tổng hợp, đánh giá nhận biết/nghe/truy hồi/áp dụng độc lập. Đánh giá D7 thật sự cho kiến thức ngày 1 sớm nhất sau đủ 7 ngày kể từ lần tiếp xúc cuối, không tự gắn nhãn ngày 7 là D7.

Lịch và cụm câu là đề xuất nội dung. Từ/cụm mới phải có IPA và locale, ưu tiên giọng Mexico/Mỹ Latinh. Có thể dùng giọng máy thiết bị để nghe mẫu, ghi rõ nguồn và không dùng giọng chưa duyệt làm bài nghe có chấm điểm. Nếu không có giọng phù hợp, hiển thị phiên âm, cho học tiếp và ghi nhận listening chưa đo. Kho audio tự nhiên chuyên sâu hoãn sau MVP.
