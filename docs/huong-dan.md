# Hướng dẫn sử dụng WeCanTalk

[English](guide.md)

Nói vào điện thoại, WeCanTalk hiện lại câu bạn nói và bản dịch, rồi đọc bản dịch thành tiếng nếu bạn muốn. Hợp để trò chuyện khi đi du lịch và để học ngoại ngữ.

Ứng dụng dùng được ngay, **không cần tài khoản hay API key**. Key chỉ giúp bản dịch và giọng đọc tự nhiên hơn khi có mạng.

## Cài đặt

Cần điện thoại Android 7 trở lên, chip ARM 64-bit (hầu hết máy từ 2017).

1. Tải file APK về điện thoại rồi mở file.
2. Nếu máy hỏi, cho phép cài ứng dụng từ nguồn này.
3. Mở ứng dụng, chạm vào mặt trời và cho phép dùng micro.

Trên máy Samsung, nếu không cài được, hãy tạm tắt **Cài đặt → Bảo mật và quyền riêng tư → Tự động chặn**, cài xong thì bật lại.

## Dịch một câu

1. Chọn ngôn ngữ ở góc trên: bên trái là ngôn ngữ bạn nói, bên phải là ngôn ngữ dịch sang.
2. Chạm vào mặt trời và nói.
3. Chạm lần nữa để dừng. Bản dịch hiện ra bên dưới.
4. Bấm nút loa để nghe bản dịch.

Nghe sai chữ nào thì bấm bút chì cạnh câu gốc, sửa lại rồi bấm dấu tích để dịch lại.

## Khi đi du lịch

Làm trước khi đi, lúc còn Wi-Fi. Ví dụ đi Nhật:

1. Chạm vào tên ngôn ngữ ở góc trên. Ở mục **Bạn nói**, bấm **Thêm hoặc xóa** và chọn Tiếng Nhật (khoảng 35 MB). Nhờ vậy ứng dụng nghe được cả người đối diện.
2. Chọn **Tiếng Việt → Tiếng Nhật** và dịch thử một câu. Lần đầu, ứng dụng tải gói dịch offline (khoảng 30 MB mỗi ngôn ngữ).
3. Bấm mũi tên hai chiều để đổi sang **Tiếng Nhật → Tiếng Việt**, rồi thử lại.
4. Bật chế độ máy bay và thử cả hai chiều, kèm nút loa. Chạy được là dùng được khi không có mạng.

Nếu đã nhập key Claude, hãy tạm xóa key khi làm bước 2 và 3. Lúc có mạng, ứng dụng dịch bằng Claude nên chưa tải gói offline.

Khi trò chuyện: bạn nói, đưa loa cho người kia nghe, bấm mũi tên hai chiều, rồi tới lượt họ nói.

- Mũi tên bị mờ nghĩa là ngôn ngữ kia chưa có trong danh sách **Bạn nói**.
- Ứng dụng nghe được 50 ngôn ngữ và dịch sang 59 ngôn ngữ. Vài ngôn ngữ chỉ dịch sang được, không nghe được.
- Bản dịch có thể sai. Đừng chỉ dựa vào nó cho việc y tế, pháp lý hay khẩn cấp.

## Khi học ngoại ngữ

- **Học cách nói:** nói tiếng Việt, xem bản dịch, bấm loa và đọc theo. Giảm **Tốc độ đọc** trong Cài đặt nếu nhanh quá.
- **Luyện phát âm:** đổi chiều dịch rồi nói bằng ngoại ngữ. Chữ hiện ra là những gì ứng dụng nghe được. Đây chỉ là gợi ý, không phải bài chấm điểm.

## Tự động dịch và đọc

Bấm nút cài đặt ở góc trên bên phải. Cả hai mục mặc định tắt:

- **Tự động dịch:** dịch khi bạn ngừng nói 3 giây, không cần chạm lần nữa.
- **Tự động đọc:** đọc bản dịch ngay khi dịch xong.

## Thêm key Claude (dịch hay hơn)

Phải trả tiền theo lượng dùng. Tài khoản này riêng với gói Claude Pro hay Max.

1. Đăng ký tại [platform.claude.com](https://platform.claude.com).
2. Nạp tiền ở [Settings → Billing](https://platform.claude.com/settings/billing), bấm **Buy credits**. Tiền nạp hết hạn sau một năm và không được hoàn lại, nên hãy nạp ít.
3. Nên đặt mức chi tối đa mỗi tháng ở [Spend limits](https://platform.claude.com/settings/spend-limits).
4. Vào **API keys**, bấm **Create key** và chép ngay chuỗi bắt đầu bằng `sk-ant-`. Key chỉ hiện một lần.
5. Trong ứng dụng: **Cài đặt → Dịch → API key Claude**, dán key và bấm **Lưu**.

Giữ model **Haiku 5.5** nếu muốn rẻ và nhanh. Với model này, 1 USD dịch được ước chừng hơn 10.000 câu ngắn.

## Thêm key ElevenLabs (giọng đọc hay hơn)

Có gói miễn phí, khoảng 10.000 ký tự mỗi tháng (chừng 100 câu). Gói này không dùng cho mục đích thương mại.

1. Đăng ký tại [elevenlabs.io](https://elevenlabs.io).
2. Mở trang [API Keys](https://elevenlabs.io/app/developers/api-keys) và tạo key mới. Nếu giới hạn quyền, hãy cho phép **Text to Speech**.
3. Chép ngay chuỗi bắt đầu bằng `sk_`. Đừng nhầm với ID của key, vì ID không dùng được.
4. Trong ứng dụng: **Cài đặt → Giọng đọc → API key ElevenLabs**, dán key và bấm **Lưu**.
5. Chọn giọng rồi bấm **Nghe thử**.

**Dùng gói miễn phí thì phải tự tạo giọng**, vì các giọng gợi ý trong ứng dụng cần gói trả phí:

1. Trên elevenlabs.io, mở **Voices → Voice Design**.
2. Mô tả giọng bằng tiếng Anh, ví dụ: *A warm, calm Vietnamese woman, about 35 years old, natural conversational tone.*
3. Chọn bản bạn thích và lưu.
4. Trong **My Voices**, bấm nút ba chấm cạnh giọng đó và chọn **Copy voice ID**.
5. Dán vào ô **Nhập ID giọng khác** trong ứng dụng và bấm **Lưu**.

## Giữ key an toàn

- Không gửi key cho ai và không đăng ảnh chụp có key. Người có key dùng được tiền của bạn.
- Nếu lỡ để lộ, xóa key trên trang đã tạo rồi tạo key khác.
- Trước khi đưa máy cho người khác hoặc bán máy, bấm **Xóa key** trong ứng dụng.

## Dữ liệu của bạn đi đâu

| Dữ liệu | Nơi xử lý |
|---|---|
| Giọng nói | Chỉ trên điện thoại |
| Câu gốc, khi dịch offline | Trên điện thoại. Google nhận số liệu về hiệu năng và mức sử dụng |
| Câu gốc, khi có key Claude và có mạng | Gửi tới Anthropic |
| Bản dịch, khi có key ElevenLabs và bạn cho đọc | Gửi tới ElevenLabs |
| Các key | Lưu mã hóa trên điện thoại, chỉ gửi tới đúng dịch vụ của key đó |

## Khi có thông báo lỗi

Khi Claude hoặc ElevenLabs lỗi, ứng dụng tự chuyển sang dịch offline hoặc giọng của máy.

| Thông báo | Cách xử lý |
|---|---|
| Đưa điện thoại lại gần hơn | Nói gần micro hơn và kiểm tra đã chọn đúng ngôn ngữ bạn nói |
| Hãy cho phép dùng micro | Bật quyền micro cho ứng dụng trong Cài đặt của máy |
| Hãy kết nối mạng để tải gói ngôn ngữ | Bật mạng và dịch lại một lần |
| Máy chưa có giọng đọc cho ngôn ngữ này | Cài thêm giọng trong phần Chuyển văn bản thành giọng nói của máy |
| API key Claude không đúng | Tạo key mới và nhập lại |
| Claude báo lỗi | Thường do hết tiền hoặc dùng quá nhanh. Kiểm tra trang Billing |
| API key ElevenLabs không đúng hoặc thiếu quyền | Key phải bắt đầu bằng `sk_` và có quyền Text to Speech |
| Giọng này cần gói ElevenLabs trả phí | Tự tạo giọng như ở trên, hoặc nâng gói |
| Đã hết lượt đọc ElevenLabs | Chờ tháng sau hoặc nâng gói |
