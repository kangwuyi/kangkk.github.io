#######
## 这里是从 gitlab 转存到 gitea 的仓库数据
#######

#!/usr/bin/env python3
import json
import threading
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime
from typing import Dict, List, Optional, Tuple
import requests
from requests.adapters import HTTPAdapter

# ================= 配置区域 =================
GITEA_URL = "http://192.168.51.41:10212"  # 末尾不要带斜杠
ACCESS_TOKEN = "872143b87d73a41fa00ba3a1de7a2c21ad836801"

# 目标分组（Organization）名称列表（支持填写一个或多个分组）
TARGET_ORGS = [
    "qihoo-uxc",
    "qihoo",
]

# 属于你的所有贡献人名称白名单（不区分大小写，满足任一即计入并合并）
TARGET_AUTHORS = [
    "kangkk",
    "kangjian",
]

EXCLUDE_REPOS = []

SINCE_DATE = "2020-01-01"
UNTIL_DATE = "2026-12-31"
OUTPUT_FILE = "gitlab.json"

# 并发线程数（内网环境建议设为 8 ~ 16）
MAX_WORKERS = 10
# ===========================================

print_lock = threading.Lock()


def log(msg: str):
    with print_lock:
        print(msg, flush=True)


def create_session() -> requests.Session:
    session = requests.Session()
    # 扩大连接池以匹配并发线程数，复用 TCP 连接
    adapter = HTTPAdapter(pool_connections=MAX_WORKERS, pool_maxsize=MAX_WORKERS)
    session.mount("http://", adapter)
    session.mount("https://", adapter)

    if ACCESS_TOKEN:
        token_clean = ACCESS_TOKEN.strip()
        session.headers.update({"Authorization": f"token {token_clean}"})
        session.params.update({"token": token_clean})
    return session


def to_iso_utc(date_str: str, is_end: bool = False) -> str:
    return f"{date_str}{'T23:59:59Z' if is_end else 'T00:00:00Z'}"


def fetch_repos(session: requests.Session, target_owners: List[str]) -> List[Dict]:
    """获取目标分组下的所有仓库元数据（包含 default_branch 信息）"""
    target_set = {o.strip().lower() for o in target_owners if o.strip()}
    exclude_set = {r.strip().lower() for r in EXCLUDE_REPOS if r.strip()}
    repos_map: Dict[str, Dict] = {}

    # 优先走 /user/repos 一次性拉取有权访问的仓库，避免逐个组织尝试 403
    url = f"{GITEA_URL}/api/v1/user/repos"
    page = 1
    while True:
        resp = session.get(url, params={"page": page, "limit": 50}, timeout=30)
        if resp.status_code == 403:
            log(f"[错误] 访问 {url} 被拒绝 (403): {resp.text}")
            resp.raise_for_status()
        resp.raise_for_status()

        data = resp.json()
        if not data:
            break

        for repo_obj in data:
            owner_login = (repo_obj.get("owner", {}).get("login") or "").lower()
            full_name = repo_obj.get("full_name") or ""
            if (
                owner_login in target_set
                and full_name
                and full_name.lower() not in exclude_set
            ):
                repos_map[full_name] = {
                    "full_name": full_name,
                    "default_branch": repo_obj.get("default_branch") or "main",
                    "empty": repo_obj.get("empty", False),
                }
        page += 1

    return list(repos_map.values())


def fetch_repo_branches(
    session: requests.Session, repo_full_name: str, default_branch: str
) -> List[str]:
    """获取仓库所有分支，并将默认分支排在第一位以最大化后续遇重截断命中率"""
    url = f"{GITEA_URL}/api/v1/repos/{repo_full_name}/branches"
    branches = []
    page = 1

    while True:
        resp = session.get(url, params={"page": page, "limit": 50}, timeout=30)
        if resp.status_code in (403, 404, 409):
            return []
        resp.raise_for_status()
        data = resp.json()
        if not data:
            break
        for b in data:
            name = b.get("name")
            if name:
                branches.append(name)
        page += 1

    # 默认分支置顶
    if default_branch in branches:
        branches.remove(default_branch)
        branches.insert(0, default_branch)
    return branches


def fetch_branch_new_commits(
    session: requests.Session,
    repo_full_name: str,
    branch: str,
    repo_seen_shas: set,
    target_names_lower: set,
) -> Tuple[int, List[str]]:
    """
    拉取单个分支的新增提交。
    核心优化：遇到 repo_seen_shas 中已存在的 SHA 时立即停止翻页（因为历史祖先完全重合）。
    """
    url = f"{GITEA_URL}/api/v1/repos/{repo_full_name}/commits"
    params = {
        "sha": branch,
        "limit": 100,
        "stat": "false",          # 关闭文件变更统计，大幅降低服务端计算与传输开销
        "verification": "false",  # 关闭 GPG 签名校验
    }
    if SINCE_DATE:
        params["since"] = to_iso_utc(SINCE_DATE, is_end=False)
    if UNTIL_DATE:
        params["until"] = to_iso_utc(UNTIL_DATE, is_end=True)

    matched_dates = []
    page = 1

    while True:
        params["page"] = page
        resp = session.get(url, params=params, timeout=30)
        if resp.status_code in (403, 404, 409):
            break
        resp.raise_for_status()

        data = resp.json()
        if not data:
            break

        hit_known_history = False
        for item in data:
            sha = item.get("sha")
            if not sha:
                continue

            # 如果该 SHA 在本仓库的先前分支已处理过，说明后续更早的提交全都是公共祖先
            if sha in repo_seen_shas:
                hit_known_history = True
                break

            repo_seen_shas.add(sha)

            # 排除 Merge 提交
            if len(item.get("parents", [])) > 1:
                continue

            author = item.get("commit", {}).get("author", {})
            author_name = (author.get("name") or "").strip()

            if author_name.lower() in target_names_lower:
                raw_date = author.get("date", "")
                if len(raw_date) >= 10:
                    dt = datetime.fromisoformat(raw_date.replace("Z", "+00:00"))
                    matched_dates.append(dt.astimezone().strftime("%Y-%m-%d"))

        if hit_known_history:
            break

        page += 1

    return len(matched_dates), matched_dates


def process_single_repo(
    session: requests.Session, repo_info: Dict, target_names_lower: set
) -> Tuple[str, Counter]:
    """处理单个仓库的全部分支（在线程池中并行执行）"""
    repo_name = repo_info["full_name"]
    local_counter = Counter()

    if repo_info.get("empty"):
        log(f"[跳过] {repo_name} (空仓库)")
        return repo_name, local_counter

    branches = fetch_repo_branches(session, repo_name, repo_info["default_branch"])
    if not branches:
        return repo_name, local_counter

    # 仓库内部共享一个已访问 SHA 集合：先扫默认分支，其余分支遇重即停
    repo_seen_shas = set()
    total_matched = 0

    for branch in branches:
        count, dates = fetch_branch_new_commits(
            session, repo_name, branch, repo_seen_shas, target_names_lower
        )
        for d in dates:
            local_counter[d] += 1
        total_matched += count

    log(f"[完成] {repo_name:<35} | 分支数: {len(branches):<3} | 有效提交: {total_matched}")
    return repo_name, local_counter


def main():
    start_time = time.perf_counter()
    session = create_session()

    target_names_lower = {
        name.strip().lower() for name in TARGET_AUTHORS if name.strip()
    }

    log("正在获取目标分组下的仓库列表...")
    repos = fetch_repos(session, TARGET_ORGS)
    log(f"共发现 {len(repos)} 个待扫描仓库，启动 {MAX_WORKERS} 线程并发提取...\n")

    global_daily_counts = Counter()

    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        futures = [
            executor.submit(process_single_repo, session, repo, target_names_lower)
            for repo in repos
        ]
        for future in as_completed(futures):
            try:
                _, repo_counter = future.result()
                global_daily_counts.update(repo_counter)
            except Exception as exc:
                log(f"[异常] 某仓库处理失败: {exc}")

    sorted_result = dict(sorted(global_daily_counts.items()))
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(sorted_result, f, ensure_ascii=False, indent=2)

    elapsed = time.perf_counter() - start_time
    print("\n" + "=" * 55)
    print(f"全部处理完成！总耗时: {elapsed:.2f} 秒")
    print(f"输出文件: {OUTPUT_FILE}")
    print(
        f"活跃天数: {len(sorted_result)} 天 | 总有效提交数: {sum(sorted_result.values())} 次"
    )
    print("=" * 55)


if __name__ == "__main__":
    main()
