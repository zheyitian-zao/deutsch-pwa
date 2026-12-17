#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""为 data.js 中 ipa 为空的词条批量补写近似德语 IPA。

依赖：pip install g2p
用法：python scripts/add_ipa_g2p.py
可选：python scripts/add_ipa_g2p.py --no-bump
"""

import argparse
import os
import re
import shutil

from g2p import make_g2p

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data.js")
SW = os.path.join(ROOT, "sw.js")

TRANSDUCER = make_g2p("deu", "deu-ipa")

ENTRY = re.compile(
    r"\{ id: '((?:\\.|[^'])*)', word: '((?:\\.|[^'])*)', ipa: '((?:\\.|[^'])*)', meaning:",
    re.S,
)

SPECIAL = {
    "sms": "SMS",
    "ice": "Intercityexpress",
    "lkw": "Lastkraftwagen",
    "pc": "Personalcomputer",
    "wc": "Wasserklosett",
}


def js_unescape(value):
    return value.replace("\\'", "'").replace('\\"', '"').replace("\\n", "\n").replace("\\\\", "\\")


def js_escape(value):
    return value.replace("\\", "\\\\").replace("'", "\\'").replace("\r", "").replace("\n", "\\n")


def clean_source(word):
    text = word.strip()

    # 缩写条目取解释的一侧：ca. = circa. -> circa.
    if "=" in text:
        text = text.split("=", 1)[1].strip()

    # 多写法/复数形式优先保留第一项；若第一项只是括号备注，则改用第二项。
    parts = text.split("/", 1)
    text = parts[0].strip()

    # 去掉 [zug]、(sich)、N. 等残留标注。
    def strip_notes(value):
        value = re.sub(r"\[[^\]]*\]", "", value)
        value = re.sub(r"\([^)]*\)", "", value)
        return re.sub(r"\b(?:N\.|Vt\.|Vi\.|Adj\.|Adv\.|Präp\.|Pron\.|Num\.|Konj\.|Interj\.|Art\.|Refl\.|Pl\.)\b", "", value).strip()

    text = strip_notes(text)
    if not text and len(parts) > 1:
        text = strip_notes(parts[1])

    # 去掉词尾的复数/变位说明：der Tisch, -e / nehmen, nimmt, hat genommen
    text = text.split(",", 1)[0].strip()

    # 去掉 PDF 数字列和句末杂符号。
    text = re.sub(r"\s+\d+(?:[.,]\d+)*\s*$", "", text)
    text = text.strip(" .,;:()[]{}-")

    low = text.lower().strip(".")
    if low in SPECIAL:
        text = SPECIAL[low]

    return text


def to_ipa(word):
    source = clean_source(word)
    if not source:
        return ""
    try:
        ipa = str(TRANSDUCER(source)).strip()
    except Exception:
        return ""
    ipa = re.sub(r"\s+", " ", ipa).strip()
    return "/" + ipa + "/" if ipa else ""


def bump_cache_version():
    with open(SW, "r", encoding="utf-8") as handle:
        content = handle.read()
    pattern = r"(const CACHE_VERSION = 'deutsch-lern-v)(\d+)(';)"

    def increment(match):
        return match.group(1) + str(int(match.group(2)) + 1) + match.group(3)

    updated, count = re.subn(pattern, increment, content, count=1)
    if count:
        with open(SW, "w", encoding="utf-8", newline="\n") as handle:
            handle.write(updated)
    return bool(count)


def main():
    parser = argparse.ArgumentParser(description="批量为 data.js 补写德语 IPA")
    parser.add_argument("--no-bump", action="store_true", help="不升级 sw.js 缓存版本")
    args = parser.parse_args()

    with open(DATA, "r", encoding="utf-8") as handle:
        text = handle.read()

    shutil.copy2(DATA, DATA + ".bak")
    stats = {"filled": 0, "empty": 0, "already": 0}

    # 用切片替换，避免正则 group 拼接错位。
    pieces = []
    last = 0
    for match in ENTRY.finditer(text):
        pieces.append(text[last:match.start()])
        word_raw = match.group(2)
        word = js_unescape(word_raw)
        ipa_raw = match.group(3)
        if ipa_raw.strip():
            stats["already"] += 1
            pieces.append(match.group(0))
        else:
            ipa = to_ipa(word)
            if ipa:
                stats["filled"] += 1
                head = "{ id: '" + match.group(1) + "', word: '" + word_raw + "', ipa: '" + js_escape(ipa) + "', meaning:"
                pieces.append(head)
            else:
                stats["empty"] += 1
                pieces.append(match.group(0))
        last = match.end()
    pieces.append(text[last:])
    new_text = "".join(pieces)

    with open(DATA, "w", encoding="utf-8", newline="\n") as handle:
        handle.write(new_text)

    bumped = False if args.no_bump else bump_cache_version()

    print("IPA 补全完成")
    print("  新写入：{}".format(stats["filled"]))
    print("  已有 IPA：{}".format(stats["already"]))
    print("  仍未生成：{}".format(stats["empty"]))
    print("  备份：{}.bak".format(DATA))
    print("  缓存版本：{}".format("已 +1" if bumped else "未修改"))


if __name__ == "__main__":
    main()
