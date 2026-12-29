#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""عدّادات بوصلة: تُحسب من صفحات الأقسام نفسها وتُكتب في كل مواضع العرض.

المصدر الوحيد للحقيقة هو كروت الأدوات في صفحات الأقسام:
  category/<slug>/index.html   (عربي)   ·   en/category/<slug>/index.html (إنجليزي)

يكتب السكربت بعدها:
  • عدّاد الفوتر «N أداة موثقة» في كل صفحات اللغة.
  • عدّاد الهيرو في الرئيسية (أرقام عربية في النسخة العربية).
  • عدّاد كل قسم في كارت التصنيفات بالرئيسية وفي سطر «N أداة موثقة» في صفحة القسم.
  • numberOfItems وعناصر ItemList في البيانات المنظّمة (الرئيسية + صفحات الأقسام).
  • data/cat-counts.json — أعداد الأقسام لكل لغة، تقرأها أدوات الصفحات (tool-ui.js)
    فتظهر نفس الأرقام في سطر «شوف كل أدوات القسم».
  • assets/tools-index.js — فهرس مسطّح فيه كل أداة (لا تداخل ولا أدوات ناقصة).

يشتغل على شجرة المصدر أو على مجلد النشر بعد إعادة كتابة المسارات — الاستدعاء:
    python3 .github/scripts/counters.py [ROOT]
"""
import glob
import json
import os
import re
import sys

SITE = 'https://samisaleh875-ai.github.io'
PREFIX = '/bawsala-tools'

AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'

CARD_RE = re.compile(r'class="card" data-p="')
CARD_FULL = re.compile(
    r'<div class="card" data-p="([a-z]+)" data-c="([a-z]+)"><span class="badge [a-z-]+">[^<]*</span>'
    r'<h3><a href="[^"]*/tools/([^/"]+)/">([^<]*)</a></h3><p>(.*?)</p>', re.S)
NAME_RE = re.compile(r'<h3><a href="([^"]*/tools/([^/"]+)/)">([^<]+)</a></h3>')
SECSUB_AR = re.compile(r'(<p class="secsub">)\d+( أداة موثقة)')
SECSUB_EN = re.compile(r'(<p class="secsub">)\d+( tools verified)')
FOOT_AR = re.compile(r'(<span class="anum">)\d+(</span> أداة موثقة)')
HERO_AR = re.compile(r'(<b class="anum">)[٠-٩0-9]+(</b> أداة موثقة)')
HERO_EN = re.compile(r'(<span class="anum">)\d+(</span> verified free tools)')
CATCARD_RE = re.compile(r'<a class="catcard" href="[^"]*/category/([a-z0-9-]+)/">.*?</a>', re.S)
CARD_ANUM = re.compile(r'(<span class="anum">)\d+(</span>)')
CARD_CT_EN = re.compile(r'(<div class="ct">)\d+( tools)')
LDJSON_RE = re.compile(r'(<script type="application/ld\+json">)(.*?)(</script>)', re.S)


def ar_num(n):
    return ''.join(AR_DIGITS[int(d)] if d.isdigit() else d for d in str(n))


def abs_url(href):
    href = re.sub(r'^' + re.escape(PREFIX), '', href)
    return SITE + PREFIX + href


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def write(path, text):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)


def scan_catalog(root, lang_dir):
    """يرجع (per_category_counts, ordered tools list[(name, url)])."""
    counts, tools, seen = {}, [], set()
    for path in sorted(glob.glob(os.path.join(root, lang_dir, 'category', '*', 'index.html'))):
        slug = path.split(os.sep)[-2]
        html = read(path)
        counts[slug] = len(CARD_RE.findall(html))
        for href, slug_tool, name in NAME_RE.findall(html):
            if slug_tool in seen:
                continue
            seen.add(slug_tool)
            tools.append((name.strip(), abs_url(href)))
    return counts, tools


def rebuild_itemlist(obj, tools):
    obj['itemListElement'] = [
        {'@type': 'ListItem', 'position': i, 'name': name, 'url': url}
        for i, (name, url) in enumerate(tools, 1)
    ]
    obj['numberOfItems'] = len(tools)
    return obj


def fix_ldjson(html, tools_for_page):
    """يعيد بناء كل ItemList في الصفحة من قائمة أدوات الصفحة، ويصلّح JSON المكسور."""
    def repl(m):
        open_tag, body, close_tag = m.group(1), m.group(2), m.group(3)
        try:
            data = json.loads(body)
        except Exception:
            fixed = re.sub(r',\s*,', ',', body)
            fixed = re.sub(r',\s*([\]}])', r'\1', fixed)
            try:
                data = json.loads(fixed)
            except Exception:
                return m.group(0)
        changed = False
        seq = data if isinstance(data, list) else [data]
        for obj in seq:
            if isinstance(obj, dict) and obj.get('@type') == 'ItemList' and tools_for_page:
                rebuild_itemlist(obj, tools_for_page)
                changed = True
        if not changed:
            return m.group(0)
        return open_tag + json.dumps(data, ensure_ascii=False) + close_tag

    return LDJSON_RE.sub(repl, html)


def rebuild_tools_index(root):
    """فهرس الأدوات: مصفوفة مسطّحة واحدة فيها كل أداة، مبنية من كروت الأقسام."""
    entries, seen = [], set()
    for path in sorted(glob.glob(os.path.join(root, 'category', '*', 'index.html'))):
        cat = path.split(os.sep)[-2]
        for price, _cat, slug, name, desc in CARD_FULL.findall(read(path)):
            if slug in seen:
                continue
            seen.add(slug)
            desc = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', desc)).strip()
            entries.append([slug, name.strip(), cat, price, desc])
    body = json.dumps(entries, ensure_ascii=False, separators=(', ', ': '))
    out = os.path.join(root, 'assets', 'tools-index.js')
    new = 'window.BS_TOOLS=' + body + ';\n'
    if not os.path.isfile(out) or read(out) != new:
        write(out, new)
    return len(entries)


def write_cat_counts(root, data):
    out = os.path.join(root, 'data', 'cat-counts.json')
    new = json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(',', ':')) + '\n'
    if not os.path.isfile(out) or read(out) != new:
        write(out, new)


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    report, all_counts = [], {}

    for lang_dir, is_ar in (('', True), ('en', False)):
        counts, tools = scan_catalog(root, lang_dir)
        if not counts:
            continue
        total = sum(counts.values())

        # صفحات الأقسام: سطر العدد + بيانات منظّمة بقائمة أدوات القسم
        for path in sorted(glob.glob(os.path.join(root, lang_dir, 'category', '*', 'index.html'))):
            slug = path.split(os.sep)[-2]
            html = read(path)
            pat = SECSUB_AR if is_ar else SECSUB_EN
            html2 = pat.sub(lambda m: m.group(1) + str(counts[slug]) + m.group(2), html)
            page_tools, seen = [], set()
            for href, slug_tool, name in NAME_RE.findall(html2):
                if slug_tool in seen:
                    continue
                seen.add(slug_tool)
                page_tools.append((name.strip(), abs_url(href)))
            html2 = fix_ldjson(html2, page_tools)
            if html2 != html:
                write(path, html2)

        # الرئيسية: الهيرو + كروت التصنيفات + ItemList كامل الكتالوج
        home = os.path.join(root, lang_dir, 'index.html')
        if os.path.isfile(home):
            html = read(home)
            out = html
            if is_ar:
                out = HERO_AR.sub(lambda m: m.group(1) + ar_num(total) + m.group(2), out)
            else:
                out = HERO_EN.sub(lambda m: m.group(1) + str(total) + m.group(2), out)

            def cat(m):
                seg, slug = m.group(0), m.group(1)
                if slug in counts:
                    seg = CARD_ANUM.sub(lambda x: x.group(1) + str(counts[slug]) + x.group(2), seg, count=1)
                    seg = CARD_CT_EN.sub(lambda x: x.group(1) + str(counts[slug]) + x.group(2), seg, count=1)
                return seg
            out = CATCARD_RE.sub(cat, out)
            out = fix_ldjson(out, tools)
            if out != html:
                write(home, out)

        # كل صفحات اللغة: عدّاد الفوتر
        if is_ar:
            touched = 0
            for path in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
                rel = os.path.relpath(path, root)
                if rel.startswith('en' + os.sep) or rel.startswith('.git'):
                    continue
                html = read(path)
                new = FOOT_AR.sub(lambda m: m.group(1) + str(total) + m.group(2), html)
                if new != html:
                    write(path, new)
                    touched += 1
            report.append('ar: %d أداة · %d قسم · فوتر %d صفحة' % (total, len(counts), touched))
        else:
            report.append('en: %d tools · %d categories' % (total, len(counts)))

        report.append('  ' + ' · '.join('%s=%d' % (k, counts[k]) for k in sorted(counts)))
        all_counts['ar' if is_ar else 'en'] = {'total': total, 'categories': counts}

    if all_counts:
        write_cat_counts(root, all_counts)
        report.append('فهرس الأدوات: %d أداة مسطّحة' % rebuild_tools_index(root))

    print('\n'.join(report))


if __name__ == '__main__':
    main()
