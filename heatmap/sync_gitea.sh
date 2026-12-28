#!/usr/bin/env bash
set -e

GITEA_URL="http://192.168.51.41:10212"
GITEA_USER="root"
GITEA_TOKEN="3c0b7ff2f1d50778923ddc02ad77d01ed7e02bc7" # 公开用户留空；私有用户填入 Access Token
OUT_FILE="$(dirname "$0")/gitea.json"

python3 - <<EOF
import json, urllib.request
from datetime import datetime, timezone, timedelta

base = "${GITEA_URL}".rstrip("/")
user = "${GITEA_USER}"
token = "${GITEA_TOKEN}".strip()
tz = timezone(timedelta(hours=8))

daily = {}
page = 1

while True:
    url = f"{base}/api/v1/users/{user}/activities/feeds?limit=50&page={page}"
    req = urllib.request.Request(url)
    if token:
        req.add_header("Authorization", f"token {token}")

    with urllib.request.urlopen(req, timeout=20) as resp:
        items = json.loads(resp.read().decode("utf-8"))

    if not items:
        break

    stop = False
    for act in items:
        created = act.get("created", "")
        if not created:
            continue
        dt = datetime.fromisoformat(created.replace("Z", "+00:00")).astimezone(tz)
        if dt.year < 2023:
            stop = True
            break
        if dt.year > 2026:
            continue

        # 统计每次推送的 commit 数量或仓库创建/PR合并等活跃动作
        op = act.get("op_type", "")
        cnt = 0
        if op in ("commit_repo", "push_tag", "mirror_sync_push"):
            try:
                content = json.loads(act.get("content", "{}"))
                cnt = len(content.get("Commits", [])) or 1
            except Exception:
                cnt = 1
        elif op in ("create_repo", "merge_pull_request", "create_issue", "comment_issue"):
            cnt = 1

        if cnt > 0:
            ds = dt.strftime("%Y-%m-%d")
            daily[ds] = daily.get(ds, 0) + cnt

    print(f"Fetched page {page}, accumulated {len(daily)} active days...")
    if stop or len(items) < 50:
        break
    page += 1

out_data = {}
for ds, c in sorted(daily.items()):
    lvl = 0 if c == 0 else (1 if c <= 2 else (2 if c <= 5 else (3 if c <= 9 else 4)))
    out_data[ds] = {"count": c, "level": lvl}

with open("${OUT_FILE}", "w", encoding="utf-8") as f:
    json.dump(out_data, f, ensure_ascii=False, separators=(",", ":"))

print(f"Done! Saved {len(out_data)} days (2023-2026) -> ${OUT_FILE}")
EOF
