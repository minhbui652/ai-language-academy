# AI Language Academy – Technical PoC 0.1

Static mobile-first website, no account or paid API needed. Uses original Spanish pack v0.1 (draft; 7 lessons, 27 knowledge items, 83 exercises), based on Cervantes, CEFR, Trayectos. Source references in `data/manifest.json`.

## Start on Windows
Unzip, open PowerShell in this directory (where `index.html` is), run `py -m http.server 8000`, then open http://localhost:8000 in Chrome/Edge. Do not double-click index.html: modules and JSON fetch require HTTP. Keep the same origin for progress. No npm install needed for the app.

## Publish on GitHub Pages
After review and merge, keep index.html and .nojekyll at the root of main. Confirm repository visibility and Pages eligibility before enabling hosting. Settings > Pages > Deploy from a branch > main > /(root) > Save. Open the URL GitHub provides. Do not commit learning reports, backups, secrets or personal data. All paths are relative for project Pages. https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

### Pilot release checklist

1. Review PR #3 and obtain explicit approval for merge and publication. Confirm Pilot QA passes. Do not upload local downloads.
2. Use the branch settings above. Wait for the Pages build for the approved main SHA. Verify HTTPS at the URL shown by GitHub with path `/ai-language-academy/`.
3. In a clean browser profile verify the title, stylesheet, modules including backup.js, manifest and seven lesson requests. Complete the first exercise, reload and resume, export a test report. Test the mobile keyboard and Spanish voice separately on Android.
4. If a release breaks progress, pause publication and preserve backups. Revert the release through a reviewed PR and verify the restored version before resuming.

## Daily pilot

Use one tab and the same browser profile. Start with **Ôn trước** if shown, then choose **Bắt đầu học** or **Tiếp tục**. Say the example aloud and try a sentence without looking. The 15 minutes are a guide. Pause after a submitted answer to keep the checkpoint. Unsubmitted text is not saved across reloads. Use **Tiến độ** for private backups. A confirmed restore replaces current progress. Keep a separate copy before restoring.

## Scope
- Direct click and Enter typed answer; missing stress marks receive feedback, with stricter checks for contrastive accents (sí/si, té/te) and ñ. Alternatives limited to authored answers; user can mark an unmatched answer ungraded for Coach review.
- IndexedDB: attempts, in-progress lesson, reviews, lesson order. Storage is per browser and origin. Optional Drive synchronization requires an explicit connection. Backup/export before browser data removal or changing origin.
- Pronunciation: device Web Speech API, selects available Spanish voice, prefers es-MX. No audio if no Spanish voice, no scored listening or pronunciation. No claim that TTS sounds natural.
- AI: export report following schema v1.0, share privately in the project coaching conversation if desired, ask to analyze and create curriculum_update.json (attach schema in data folder). Import checks IDs, version, report linkage, order, budget and cap; applies only order. Time/cap recommendations shown, not automatically enforced. Existing pack only; cannot import new exercises yet.
- Interim simple SRS; not FSRS. No PWA offline caching, sentence builder, automatic adaptive planner, or microphone yet.
- Technical preview tested in Chromium mobile emulation at 360 and 390 px; Android and audible playback not verified. Content language/IPA not independently reviewed.

## Tests
`npm test` (Node 22; no dependencies) and `node --check app.js`. Optional E2E: `pip install playwright jsonschema`, `playwright install chromium`, `python tests/browser_test.py`; set CHROMIUM_PATH if using installed Chromium. Browser test serves /ai-language-academy/ on a random loopback port using a temporary copy of the static site. Set WIDTH=360 or WIDTH=390. Run `python tests/pack_test.py` and `python docs/design-v1.1/validate.py` for content and contract checks. Review TEST_STATUS.md.

## References
- MDN: https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices
- MDN: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- FSRS for later implementation: https://open-spaced-repetition.github.io/ts-fsrs/guide/quick-start

## Chuyển tiến độ giữa máy tính và điện thoại

1. Gửi câu trả lời trước khi đổi máy. Mở **Tiến độ → Học trên máy khác** và nhập một cụm mật khẩu riêng dài ít nhất 12 ký tự.
2. Chọn **Tạo liên kết mã hóa → Sao chép liên kết** và gửi riêng cho chính mình. Giữ mật khẩu riêng, tránh dịch vụ rút gọn URL.
3. Mở liên kết trong trình duyệt thường dùng trên máy kia. Hoặc dán nguyên liên kết ở **Tiến độ → Dán liên kết từ máy khác**. Nhập cùng mật khẩu và kiểm tra số lượt trước khi thay thế.
4. Khi quay lại máy trước, tạo liên kết mới từ máy vừa học. Mỗi liên kết là một bản chụp cố định. Không học tiếp độc lập trên cả hai bản vì lịch sử không tự gộp.
5. Nếu nhận nhầm, dùng **Khôi phục sau khi đổi máy** trên máy nhận. Trình duyệt giữ một bản trước lần nhận gần nhất.

Liên kết không tự hết hạn. Người có cả liên kết và mật khẩu có thể đọc tiến độ. Nếu ứng dụng nhắn tin cắt liên kết dài, dùng bản sao lưu JSON qua kênh riêng tư. Tệp JSON không mã hóa.

## Google Drive · đồng bộ tự động trong phiên

[Xem hướng dẫn thiết lập](https://minhbui652.github.io/ai-language-academy/drive-setup.html). Cần một Google Cloud Web Client ID của riêng bạn và quyền drive.appdata. Mở **Tiến độ → Đồng bộ Google Drive** trên máy có dữ liệu trước. Kết nối lần lượt với cùng tài khoản và cùng Client ID. Đợi “Đã đồng bộ Drive” trước khi tắt máy. Sau khi trang đóng hoặc phiên hết hạn, cần kết nối lại. Chỉ Client ID được ghi nhớ, không lưu token đăng nhập.

Bản sao trên Drive chứa tiến độ và câu trả lời dạng JSON trong vùng riêng của ứng dụng. Không chia sẻ công khai, không mã hóa đầu cuối. Khi hai máy cùng học ngoại tuyến, sao lưu trước khi chọn bản giữ lại. Mỗi trình duyệt có một tệp riêng. Ngắt kết nối dừng đồng bộ, không xóa tệp. Dùng một tab học trên mỗi thiết bị.

## [Đọc sách](https://minhbui652.github.io/ai-language-academy/#books)

Bộ [FSI Spanish Basic Course](books/fsi/README.md) gồm đủ 4 tập sách học viên, 55 bài và 2.496 trang. Mở **Đọc sách**, chọn bài trong mục lục hoặc nhập số trang PDF tính từ bìa. Có thể tải từng tập để đọc riêng. Chỉ trình đọc trong website lưu vị trí, gồm trang gần nhất từng tập và 30 trang vừa mở. Khi đã kết nối Drive, hãy đợi thông báo đồng bộ trước khi đổi máy. Lịch sử đọc nằm trong bản sao lưu riêng, không có trong báo cáo chấm điểm.

Gợi ý cho buổi đầu: vào bài 1 ở trang PDF 16, đọc một đoạn hội thoại, che phần tiếng Tây Ban Nha rồi nói lại theo gợi ý tiếng Anh. Chạm ⅓ trái hoặc phải trang giấy để lật trang, chạm giữa để ẩn hoặc hiện thanh điều khiển. Dùng phím ← và → trên máy tính. Chọn Toàn màn hình rồi xoay ngang điện thoại để dễ đọc. Nếu trình duyệt không hỗ trợ, sách sẽ phủ vùng hiển thị của trang web. Bấm × hoặc Esc để thoát.
