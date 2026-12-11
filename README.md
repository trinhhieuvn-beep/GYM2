# GYM · Sức khoẻ & Tập luyện (Build APK qua GitHub Actions)

## Cách build file `.apk` tự động trên GitHub (không cần cài Android Studio)

1. Giải nén file `gym_apk_project.zip`.
2. Tạo một repository mới trên GitHub (ví dụ: `gym-apk-project`).
3. Tải toàn bộ các tệp và thư mục bên trong lên repository đó (đảm bảo có cả thư mục ẩn `.github/workflows/build-apk.yml`).
   - Nếu dùng Git trên máy tính:
     ```bash
     git init
     git add .
     git commit -m "Initial commit"
     git branch -M main
     git remote add origin https://github.com/<ten-tai-khoan>/gym-apk-project.git
     git push -u origin main
     ```
4. Vào tab **Actions** trên GitHub của repository đó:
   - Workflow **Build Android APK** sẽ tự chạy (hoặc bấm **Run workflow** để chạy thủ công).
   - Chờ khoảng 2–3 phút cho đến khi hiện dấu tích xanh.
5. Bấm vào lần chạy vừa xong, kéo xuống mục **Artifacts** và tải **`gym-debug-apk`** về.
6. Giải nén để lấy file `app-debug.apk`, chép sang điện thoại Android và cài đặt.

## Cấu trúc project

```
├── .github/workflows/build-apk.yml   # workflow build APK
├── www/
│   ├── index.html                    # khung HTML
│   ├── css/style.css                 # giao diện
│   ├── js/app.js                     # toàn bộ logic app
│   └── manifest.json
├── capacitor.config.json
├── package.json / package-lock.json  # workflow dùng `npm ci`
└── .gitignore                        # bỏ qua node_modules/ và android/
```

Lưu ý: đọc ảnh báo cáo (OCR) dùng Tesseract tải từ CDN nên cần có mạng; không có mạng thì nhập tay.
