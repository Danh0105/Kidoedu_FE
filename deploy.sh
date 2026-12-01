#!/usr/bin/env bash
set -euo pipefail

# Hash package-lock trước khi pull để biết có cần npm install lại không
lock_hash() { [ -f package-lock.json ] && shasum package-lock.json | cut -d' ' -f1 || echo none; }
OLD_LOCK=$(lock_hash)

echo "👉 Pull code từ branch main..."
git pull origin main

if [ ! -d node_modules ] || [ "$OLD_LOCK" != "$(lock_hash)" ]; then
  echo "👉 package-lock thay đổi, cài dependencies..."
  npm install --legacy-peer-deps
else
  echo "👉 Dependencies không đổi, bỏ qua npm install."
fi

echo "👉 Build project vào dist_tmp (web vẫn chạy bằng dist cũ)..."
# Tắt source map và ESLint để build nhanh, ít tốn RAM/CPU
rm -rf dist_tmp
BUILD_PATH=dist_tmp GENERATE_SOURCEMAP=false DISABLE_ESLINT_PLUGIN=true npx react-scripts build

if [ ! -f dist_tmp/index.html ]; then
  echo "❌ Không tìm thấy dist_tmp/index.html, dừng deploy (dist cũ giữ nguyên)."
  exit 1
fi

echo "👉 Thay dist cũ bằng bản build mới..."
rm -rf dist_old
[ -d dist ] && mv dist dist_old
mv dist_tmp dist
rm -rf dist_old

echo "👉 Reload PM2..."
pm2 reload kidoedu-fe --update-env || pm2 start npm --name kidoedu-fe -- run start

echo "✅ Deploy thành công!"
