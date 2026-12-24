#!/usr/bin/env bash
# 꽃밭 배경을 다시 그려 public/assets/*.jpg 로 굽는다.  사용: bash tools/render_bg.sh
set -e
cd "$(dirname "$0")/.."
TMP=$(mktemp -d)
python tools/gen_bg.py "$TMP"
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
TMPW=$(cygpath -m "$TMP")
for n in forget strawberry sunflower osmanthus nightblue; do
  "$EDGE" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=900,1200 --screenshot="$TMPW/$n.png" "file:///$TMPW/$n.svg" 2>/dev/null
  python -c "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=88, optimize=True)" "$TMPW/$n.png" "public/assets/$n.jpg"
done
rm -rf "$TMP" 2>/dev/null || true  # Edge 가 임시 파일을 잠깐 잡고 있을 수 있음
ls -la public/assets
