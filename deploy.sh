#!/usr/bin/env bash
set -euo pipefail

# Hash package-lock trước khi pull để biết có cần npm install lại không
lock_hash() { [ -f package-lock.json ] && shasum package-lock.json | cut -d' ' -f1 || echo none; }
OLD_LOCK=$(lock_hash)

echo "👉 Pull code từ branch main..."
git pull origin main

if [ ! -d node_modules ] || [ "$OLD_LOCK" != "$(lock_hash)" ]; then
  echo "👉 package-lock thay đổi, cài dependencies..."
  # Cài bằng pnpm (store dùng chung, tiết kiệm dung lượng); package-lock.json vẫn là nguồn chuẩn
  pnpm import && pnpm install --frozen-lockfile --config.node-linker=hoisted --allow-build=esbuild --allow-build=canvas --allow-build=sharp --allow-build=bcrypt --allow-build=msgpackr-extract --allow-build=@swc/core --allow-build=@prisma/engines --allow-build=prisma --allow-build=argon2 --config.strict-dep-builds=false
  git checkout -- yarn.lock 2>/dev/null || true   # npm tự sửa yarn.lock, trả lại để lần pull sau không bị conflict
else
  echo "👉 Dependencies không đổi, bỏ qua npm install."
fi

echo "👉 Build project vào dist_tmp (web vẫn chạy bằng dist cũ)..."
rm -rf dist_tmp
npx vite build --outDir dist_tmp --emptyOutDir

if [ ! -f dist_tmp/index.html ]; then
  echo "❌ Không tìm thấy dist_tmp/index.html, dừng deploy (dist cũ giữ nguyên)."
  exit 1
fi

echo "👉 Thay dist cũ bằng bản build mới..."
rm -rf dist_old
[ -d dist ] && mv dist dist_old
mv dist_tmp dist
rm -rf dist_old

# Nginx (kidoedu.edu.vn) đọc thẳng file tĩnh trong dist/, không cần PM2 hay reload gì thêm.
echo "✅ Deploy thành công!"
