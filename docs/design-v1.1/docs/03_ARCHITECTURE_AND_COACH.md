# Architecture and AI Coach Bridge

## Kiến trúc release 1
GitHub Pages (React + TypeScript + Vite, PWA) -> Session/Exercise/Assessment/FSRS engines -> IndexedDB (Dexie). Language packs versioned, assets có license. Không có backend bắt buộc. Public repository chỉ chứa source và nội dung được phép phân phối; tuyệt đối không commit lịch sử học/recordings/token. GitHub Pages là static hosting: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages

IndexedDB là dữ liệu chính ban đầu, có thể bị browser xóa. Xin persistent storage nếu khả dụng, vẫn cần backup. https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria

Mic (hoãn, không thuộc release 1): HTTPS + quyền rõ ràng; MediaRecorder.isTypeSupported; dừng tracks sau ghi, giữ audio local, có nút xóa. https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia và https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/isTypeSupported_static

## Data model tối thiểu
profiles; pack_versions; sessions; attempts; fsrs_cards; review_logs; checkpoints; recordings (local only); curriculum_updates. Stable IDs, UTC timestamps, timezone để phân ngày. Unique attempt_id/review_id, idempotent import. Pack update không thay ID item cũ nếu ý nghĩa không đổi; nếu nghĩa thay đổi tạo ID mới. Không xóa history khi update curriculum.

## Coach workflow P0
1. App tạo learning_report.json (schema 1.0) và learning_report.md để dễ đọc; report có report_id, created_at, cutoff_at, version, mục tiêu, metrics n/m, attempts, errors, due reviews. File backup đầy đủ tách riêng.
2. Người dùng gửi report vào ChatGPT khi cần. AI đọc actual attempts, phân biệt thiếu mẫu và kết quả yếu, nêu mức tin cậy. Không suy đoán chấm phát âm.
3. AI trả curriculum_update.json: base_pack_version, source_report_id, đề xuất phân bổ, lesson IDs và rationale. Không sinh audio URL tùy ý. App validate JSON Schema và các tham chiếu đối với pack hiện có.
4. App hiển thị diff + lý do, người dùng xác nhận. Lưu phiên bản cũ, rollback không xóa tiến độ. Nếu report/pack lỗi thời, cảnh báo hoặc từ chối, không áp dụng âm thầm. Bản hợp đồng v1 hỗ trợ điều chỉnh lịch và phân bổ; mở rộng content patch/add lesson sau khi có pipeline kiểm duyệt.

## Drive P1 (chưa test tài khoản)
One-click Sync for AI: Google Identity Services token model + drive.file cho file app tạo hoặc người dùng chọn; token ngắn hạn, có thể cần bấm cấp lại. Không hứa background sync khi browser đóng. https://developers.google.com/identity/oauth2/web/guides/use-token-model ; https://developers.google.com/workspace/drive/api/guides/api-specific-auth

Ưu tiên Google Doc hoặc report dạng Markdown được kiểm thử đọc thực tế; không giả định connector index JSON. ChatGPT có thể đọc file bằng liên kết Drive nếu được hỗ trợ và cấp quyền: https://help.openai.com/en/articles/10929079-google-drive-app-and-setup-in-chatgpt . Không giả định quyền ghi. POC: tạo report chứa sentinel và timestamp, đọc từ ChatGPT; đổi sentinel, xác nhận đọc phiên bản mới; thử nhận update bằng file upload hoặc Drive. Không dùng public share. Không cần mua OpenAI API; Google Standard Tier trong hạn mức không phí, kiểm tra quota trước triển khai: https://developers.google.com/workspace/drive/api/guides/quotas

## Pronunciation provider (P0)
Mỗi knowledge item có pronunciation.ipa, locale và ghi chú nếu cần. Ưu tiên bản thu có license và đã duyệt nếu có; fallback Web Speech API qua speechSynthesis.getVoices(), xử lý voiceschanged, chọn es-MX/es-419 trước es-*; không dùng giọng ngôn ngữ khác. Hiển thị loại giọng, xử lý unavailable/error và cho phép tiếp tục học. Không bắt buộc playback để hoàn thành bài. Giọng máy không được coi là audio kiểm tra nghe đã duyệt. https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices ; https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API

## Audio pipeline (mở rộng sau MVP)
Tatoeba downloads: join sentences with audio metadata bằng sentence_id; audio ID khác sentence ID; license trống không được dùng ngoài Tatoeba. https://tatoeba.org/en/downloads . Wikimedia Commons kiểm từng file, author, license, attribution, accent. CC BY-SA giữ điều kiện share-alike cho bản chuyển thể, tách media license khỏi code. Không tải lại nội dung thương mại nếu không được phép. Chỉ publish approved media (transcript, âm thanh rõ, giọng phù hợp, quyền hợp lệ, test playback). Tài liệu nguồn mẫu ở examples/audio_candidates.json, chưa duyệt bằng tai, không được coi là ready.
