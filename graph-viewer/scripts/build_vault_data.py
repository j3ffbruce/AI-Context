#!/usr/bin/env python3
"""Build graph-viewer/data/vault.json driven by graph-viewer/graph-config.json.

graph-config.json acts as the authoritative relationship dictionary:
- Declares groups (labels, colors, display order)
- Maps each node ID to its Markdown file, display title, group, and outgoing children
- Enforces strict tree integrity (0 missing files, 0 unmapped notes, 0 bidirectional links,
  0 cross-links, 0 cycles, and full reachability from rootNode) under --check
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

VIEWER_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = VIEWER_DIR.parent
CONFIG_PATH = VIEWER_DIR / "graph-config.json"
EXCLUDED_DIRS = {".git", ".github", "graph-viewer", "node_modules", "__pycache__"}
EXCLUDED_ROOT_FILES = {"README.md", "LICENSE", "LICENSE.md"}


def strip_code_segments(text: str) -> str:
    no_fenced = re.sub(r"```[\s\S]*?```", "", text)
    return re.sub(r"`[^`\n]+`", "", no_fenced)


def parse_frontmatter(raw: str) -> tuple[dict[str, Any], str]:
    if not raw.startswith("---\n"):
        return {}, raw
    end_match = re.search(r"\n---\s*(?:\n|$)", raw[4:])
    if not end_match:
        return {}, raw
    fm_text = raw[4 : 4 + end_match.start()]
    body = raw[4 + end_match.end() :]
    meta: dict[str, Any] = {}
    lines = fm_text.splitlines()
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        if not line or line.startswith("#"):
            i += 1
            continue
        if ":" in line:
            key, val = line.split(":", 1)
            key = key.strip()
            val = val.strip()
            if val.startswith("[") and val.endswith("]"):
                meta[key] = [x.strip().strip("'\"") for x in val[1:-1].split(",") if x.strip()]
            elif val == "":
                list_items: list[str] = []
                i += 1
                while i < len(lines) and lines[i].lstrip().startswith("- "):
                    list_items.append(lines[i].lstrip()[2:].strip().strip("'\""))
                    i += 1
                meta[key] = list_items
                continue
            else:
                meta[key] = val.strip("'\"")
        i += 1
    return meta, body


def extract_headings(body: str) -> list[dict[str, Any]]:
    headings: list[dict[str, Any]] = []
    in_code = False
    for line in body.splitlines():
        if line.strip().startswith("```"):
            in_code = not in_code
            continue
        if in_code:
            continue
        m = re.match(r"^(#{1,4})\s+(.+?)\s*$", line)
        if m:
            level = len(m.group(1))
            text = m.group(2).strip()
            slug = re.sub(r"[^a-z0-9\-]+", "-", text.lower()).strip("-")
            headings.append({"level": level, "text": text, "slug": slug})
    return headings


def extract_inline_tags(body: str) -> list[str]:
    clean = strip_code_segments(body)
    tags = re.findall(r"(?:^|[\s,(])#([a-zA-Z][a-zA-Z0-9_\-/]*)", clean)
    return sorted({t.lower() for t in tags})


def extract_excerpt(body: str) -> str:
    clean = re.sub(r"```[\s\S]*?```", "", body)
    lines = []
    for line in clean.splitlines():
        s = line.strip()
        if not s or s.startswith("#") or s.startswith("---") or s.startswith("> 📂"):
            continue
        s = re.sub(r"^>\s*(\[![a-zA-Z]+\]\s*)?", "", s)
        s = re.sub(r"\[\[([^|\]]+\|)?([^\]]+)\]\]", r"\2", s)
        s = re.sub(r"[*_`]", "", s)
        if s:
            lines.append(s)
        if len(" ".join(lines)) >= 160:
            break
    excerpt = " ".join(lines).strip()
    return excerpt[:157] + "..." if len(excerpt) > 160 else excerpt


def build_tree(nodes: list[dict[str, Any]], root_id: str) -> list[dict[str, Any]]:
    root: dict[str, Any] = {"children": {}, "files": []}
    for n in nodes:
        parts = Path(n["path"]).parts
        cur = root
        for folder in parts[:-1]:
            cur = cur["children"].setdefault(folder, {"children": {}, "files": []})
        cur["files"].append({"id": n["id"], "name": n["title"], "path": n["path"], "group": n["group"]})

    def serialize(node: dict[str, Any], prefix: str = "") -> list[dict[str, Any]]:
        items: list[dict[str, Any]] = []
        folder_order = {"orchestrator": 0, "code": 1, "learning": 2}
        sorted_folders = sorted(
            node["children"].items(),
            key=lambda kv: (folder_order.get(kv[0], 99), kv[0].lower()),
        )
        for fname, fval in sorted_folders:
            fpath = f"{prefix}/{fname}" if prefix else fname
            items.append(
                {
                    "type": "folder",
                    "name": fname,
                    "path": fpath,
                    "children": serialize(fval, fpath),
                }
            )
        for f in sorted(node["files"], key=lambda x: (0 if x["id"] == root_id else 1, x["name"].lower())):
            items.append({"type": "file", **f})
        return items

    return serialize(root)


def sync_vault_media_assets() -> int:
    """Copy supported image assets from vault folders into graph-viewer/assets/media/."""
    exts = {".webp", ".png", ".jpg", ".jpeg", ".gif", ".svg"}
    dst_dir = VIEWER_DIR / "assets" / "media"
    count = 0
    for dirpath, dirnames, filenames in os.walk(REPO_ROOT):
        dirnames[:] = sorted(d for d in dirnames if d not in EXCLUDED_DIRS and not d.startswith("."))
        for fname in sorted(filenames):
            p = Path(dirpath) / fname
            if p.suffix.lower() in exts:
                dst_dir.mkdir(parents=True, exist_ok=True)
                shutil.copy2(p, dst_dir / fname)
                count += 1
    return count


def validate_data_filename(rel_path: str) -> str | None:
    """Validate code/data/*.md uses lowercase kebab-case with prefix rule-, setup-, or skill-."""
    if not rel_path.startswith("code/data/") or not rel_path.endswith(".md"):
        return None
    stem = Path(rel_path).stem
    if not re.match(r"^(rule|setup|skill)-[a-z0-9]+(?:-[a-z0-9]+)*$", stem):
        return (
            f"File '{rel_path}' must use lowercase kebab-case with prefix "
            "'rule-', 'setup-', or 'skill-'."
        )
    return None


def discover_vault_markdown_files() -> set[str]:
    found: set[str] = set()
    for dirpath, dirnames, filenames in os.walk(REPO_ROOT):
        dirnames[:] = sorted(d for d in dirnames if d not in EXCLUDED_DIRS and not d.startswith("."))
        for fname in sorted(filenames):
            if not fname.endswith(".md"):
                continue
            full = Path(dirpath) / fname
            rel = full.relative_to(REPO_ROOT).as_posix()
            if "/" not in rel and fname in EXCLUDED_ROOT_FILES:
                continue
            found.add(rel)
    return found


def main() -> int:
    parser = argparse.ArgumentParser(description="Build vault.json from graph-viewer/graph-config.json.")
    parser.add_argument("--check", action="store_true", help="Fail if config validation or tree rules fail.")
    args = parser.parse_args()

    if not CONFIG_PATH.exists():
        print(f"ERROR: Missing relationship config dictionary: {CONFIG_PATH}")
        return 1

    config = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    vault_cfg = config.get("vault", {})
    groups_cfg: dict[str, dict[str, Any]] = config.get("groups", {})
    nodes_cfg: dict[str, dict[str, Any]] = config.get("nodes", {})
    physics_cfg: dict[str, Any] = config.get("physics", {})

    root_id = vault_cfg.get("rootNode", "agents")
    strict_tree = bool(vault_cfg.get("strictTree", True))

    errors: list[str] = []
    mapped_files: set[str] = set()
    raw_notes: dict[str, dict[str, Any]] = {}

    for nid, spec in nodes_cfg.items():
        rel_path = spec.get("file", "")
        full_path = REPO_ROOT / rel_path
        group = spec.get("group", "code")
        if group not in groups_cfg:
            errors.append(f"Node '{nid}' references unknown group '{group}'.")
        if not rel_path or not full_path.exists():
            errors.append(f"Node '{nid}' points to missing file '{rel_path}'.")
            continue
        name_err = validate_data_filename(rel_path)
        if name_err:
            errors.append(name_err)

        mapped_files.add(rel_path)
        raw = full_path.read_text(encoding="utf-8")
        fm, body = parse_frontmatter(raw)
        fm_tags = fm.get("tags", [])
        if isinstance(fm_tags, str):
            fm_tags = [fm_tags]
        all_tags = sorted({str(t).lower() for t in fm_tags} | set(extract_inline_tags(body)))

        raw_notes[nid] = {
            "id": nid,
            "title": spec.get("title") or full_path.stem,
            "fileStem": full_path.stem,
            "subtitle": str(fm.get("title", "")).strip(),
            "path": rel_path,
            "folder": str(Path(rel_path).parent.as_posix()) if "/" in rel_path else "",
            "group": group,
            "tags": all_tags,
            "headings": extract_headings(body),
            "excerpt": extract_excerpt(body),
            "wordCount": len(re.findall(r"\b\w+\b", body)),
            "markdown": body.strip(),
            "children": list(spec.get("children", [])),
        }

    # Verify every markdown note in the vault is declared in graph-config.json
    disk_files = discover_vault_markdown_files()
    unmapped_files = sorted(disk_files - mapped_files)
    for uf in unmapped_files:
        errors.append(f"Vault note '{uf}' is not mapped in graph-viewer/graph-config.json.")

    # Build directed edges strictly from the graph-config.json dictionary
    edges_map: dict[tuple[str, str], dict[str, str]] = {}
    outgoing_map: dict[str, list[dict[str, str]]] = {nid: [] for nid in raw_notes}
    backlinks_map: dict[str, list[dict[str, str]]] = {nid: [] for nid in raw_notes}

    for nid, note in raw_notes.items():
        seen_children: set[str] = set()
        for child_id in note["children"]:
            if child_id not in raw_notes:
                errors.append(f"Node '{nid}' references unknown child '{child_id}'.")
                continue
            if child_id == nid:
                errors.append(f"Node '{nid}' contains a self-link.")
                continue
            if child_id in seen_children:
                continue
            seen_children.add(child_id)
            child_note = raw_notes[child_id]
            outgoing_map[nid].append({"id": child_id, "alias": child_note["title"]})
            backlinks_map[child_id].append(
                {
                    "id": nid,
                    "title": note["title"],
                    "group": note["group"],
                    "context": f"{note['title']} → {child_note['title']} (graph-config.json)",
                }
            )
            edges_map[(nid, child_id)] = {"source": nid, "target": child_id}

    # Structural validations
    bidirectional_pairs = sorted(
        {tuple(sorted((src, dst))) for (src, dst) in edges_map if (dst, src) in edges_map}
    )
    multi_parent = sorted(
        [(nid, [b["id"] for b in bl]) for nid, bl in backlinks_map.items() if len(bl) > 1]
    )

    if bidirectional_pairs:
        for a, b in bidirectional_pairs:
            errors.append(f"Bidirectional link detected: {a} <--> {b}")
    if strict_tree and multi_parent:
        for nid, parents in multi_parent:
            errors.append(f"Cross-link detected (node '{nid}' has multiple parents): {parents}")

    # Reachability check from rootNode
    unreachable: list[str] = []
    if root_id in raw_notes:
        visited: set[str] = set()
        stack = [root_id]
        while stack:
            cur = stack.pop()
            if cur in visited:
                continue
            visited.add(cur)
            for out in outgoing_map[cur]:
                stack.append(out["id"])
        unreachable = sorted(set(raw_notes.keys()) - visited)
        if strict_tree and unreachable:
            errors.append(f"Unreachable nodes from root '{root_id}': {unreachable}")
    else:
        errors.append(f"Root node '{root_id}' not found in nodes dictionary.")

    nodes = []
    tag_counts: dict[str, int] = {}
    for nid, note in raw_notes.items():
        out_links = outgoing_map[nid]
        in_links = backlinks_map[nid]
        for t in note["tags"]:
            tag_counts[t] = tag_counts.get(t, 0) + 1
        nodes.append(
            {
                "id": nid,
                "title": note["title"],
                "fileStem": note["fileStem"],
                "subtitle": note["subtitle"],
                "path": note["path"],
                "folder": note["folder"],
                "group": note["group"],
                "tags": note["tags"],
                "headings": note["headings"],
                "excerpt": note["excerpt"],
                "wordCount": note["wordCount"],
                "outgoing": out_links,
                "backlinks": in_links,
                "degree": len({x["id"] for x in out_links} | {x["id"] for x in in_links}),
                "markdown": note["markdown"],
            }
        )

    groups = []
    for gkey, gmeta in sorted(groups_cfg.items(), key=lambda kv: kv[1].get("order", 99)):
        count = sum(1 for n in nodes if n["group"] == gkey)
        groups.append(
            {
                "id": gkey,
                "label": gmeta.get("label", gkey),
                "color": gmeta.get("color", "#38bdf8"),
                "count": count,
            }
        )

    payload = {
        "meta": {
            "vaultName": vault_cfg.get("name", "AI Context"),
            "repo": vault_cfg.get("repo", "j3ffbruce/AI-Context"),
            "rootNode": root_id,
            "configFile": "graph-viewer/graph-config.json",
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "noteCount": len(nodes),
            "edgeCount": len(edges_map),
            "tagCount": len(tag_counts),
            "unmappedCount": len(unmapped_files),
            "bidirectionalCount": len(bidirectional_pairs),
            "crossLinkCount": len(multi_parent),
        },
        "graphConfig": physics_cfg,
        "groups": groups,
        "tags": [{"name": k, "count": v} for k, v in sorted(tag_counts.items(), key=lambda kv: (-kv[1], kv[0]))],
        "tree": build_tree(nodes, root_id),
        "nodes": nodes,
        "edges": list(edges_map.values()),
    }

    sync_vault_media_assets()
    out_dir = VIEWER_DIR / "data"
    out_dir.mkdir(parents=True, exist_ok=True)
    json_path = out_dir / "vault.json"
    json_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(
        f"Built {json_path.relative_to(REPO_ROOT)} from {CONFIG_PATH.relative_to(REPO_ROOT)}: "
        f"{len(nodes)} notes, {len(edges_map)} tree links, {len(tag_counts)} tags, "
        f"{len(unmapped_files)} unmapped, {len(bidirectional_pairs)} bidirectional, "
        f"{len(multi_parent)} cross-linked."
    )
    if errors:
        print("Validation errors:")
        for err in errors:
            print(f"  - {err}")
        if args.check:
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
