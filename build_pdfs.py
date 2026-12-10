"""Build topic worksheets and the teacher key from the bilingual web question bank."""

import argparse
from html import escape
import json
from pathlib import Path
import re
import subprocess

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.textsplit import wordSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph


ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "site" / "pdfs"
WIDTH, HEIGHT = A4
MARGIN = 49
TEXT_WIDTH = WIDTH - 2 * MARGIN
INK = colors.HexColor("#152C24")
GREEN = colors.HexColor("#245941")
SECONDARY = colors.HexColor("#45594E")
RULE = colors.HexColor("#B3C3B4")
DASHES = str.maketrans("‐‑‒–—", "-----")
LETTERS = "ABCD"


def load_units():
    export_script = """
    global.window = {};
    require(process.argv[1]);
    process.stdout.write(JSON.stringify(window.questionBank));
    """
    result = subprocess.run(
        ["node", "-e", export_script, str(ROOT / "site" / "bank.js")],
        check=True, capture_output=True, encoding="utf-8",
    )
    return json.loads(result.stdout)


def draw_text(page, text, top, *, indent=0, zh=False, bold=False,
              size=10.5, leading=15, color=INK, width=None):
    font = ("CJK-Bold" if bold else "CJK") if zh else ("Helvetica-Bold" if bold else "Helvetica")
    text = text.translate(DASHES)
    x = MARGIN + indent
    width = width or TEXT_WIDTH - indent
    if zh:
        lines = []
        for _, row in wordSplit(text, width, font, size):
            closing = re.match(r"^[，。；：！？、）】”’]+", row)
            if lines and closing:
                lines[-1] += closing.group()
                row = row[closing.end():]
            if row:
                lines.append(row)
        page.setFont(font, size)
        page.setFillColor(color)
        for index, row in enumerate(lines):
            page.drawString(x, top - size - index * leading, row)
        return top - len(lines) * leading

    style = ParagraphStyle("text", fontName=font, fontSize=size, leading=leading, textColor=color)
    block = Paragraph(escape(text), style)
    _, height = block.wrap(width, HEIGHT)
    block.drawOn(page, x, top - height)
    return top - height


def rule(page, y):
    page.setStrokeColor(RULE)
    page.setLineWidth(0.6)
    page.line(MARGIN, y, WIDTH - MARGIN, y)


def header(page, label, title, zh):
    top = draw_text(page, "Moonshot Academy", HEIGHT - 46, bold=True, size=12, leading=16, color=GREEN)
    top = draw_text(page, label, top - 5, zh=zh, size=10, color=SECONDARY)
    top = draw_text(page, title, top - 8, zh=zh, bold=True, size=23, leading=28)
    rule(page, top - 12)
    return top - 24


def footer(page, number, total, top):
    if top < 67:
        raise ValueError(f"Content overlaps the footer on page {number}")
    rule(page, 49)
    page.setFillColor(SECONDARY)
    page.setFont("Helvetica", 8)
    credit = "Moonshot Academy  /  Make Your Own Exam"
    page.drawString(MARGIN, 35, credit)
    credit_end = MARGIN + pdfmetrics.stringWidth(credit, "Helvetica", 8)
    page.linkURL("https://github.com/MIngjianZhang/moonshot-ap-cybersecurity-question-bank",
                 (MARGIN, 32, credit_end, 44), relative=0)
    page.drawString(credit_end + 13, 35, "CC BY 4.0")
    page.linkURL("https://creativecommons.org/licenses/by/4.0/",
                 (credit_end + 13, 32, credit_end + 60, 44), relative=0)
    page.drawRightString(WIDTH - MARGIN, 35, f"{number} / {total}")
    page.showPage()


def document(filename, title):
    page = Canvas(str(OUTPUT / filename), pagesize=A4, pageCompression=1, invariant=1)
    page.setTitle(title)
    page.setAuthor("Moonshot Academy AP Cybersecurity")
    page.setSubject("Bilingual classroom material from Make Your Own Exam")
    return page


def worksheet(topic):
    code = topic["id"]
    page = document(f"topic-{code}.pdf", f"AP Cybersecurity Topic {code} - {topic['title'][0]}")
    for language in (0, 1):
        zh = bool(language)
        label = (f"AP 网络安全  /  小节 {code}  /  随堂练习" if zh
                 else f"AP Cybersecurity  /  Topic {code}  /  Quick check")
        top = header(page, label, topic["title"][language], zh)
        name = ("姓名 ________________________     日期 ______________" if zh
                else "Name ________________________     Date ______________")
        top = draw_text(page, name, top, zh=zh, size=11, leading=16, color=SECONDARY)
        instruction = "每题选出一个最佳答案。" if zh else "Choose the best answer for each question."
        top = draw_text(page, instruction, top - 8, zh=zh, color=SECONDARY) - 14
        for number, question in enumerate(topic["questions"], 1):
            draw_text(page, f"{number}.", top, bold=True, size=11.5, leading=16, color=GREEN, width=23)
            top = draw_text(page, question["zh" if zh else "en"], top, indent=24,
                            zh=zh, bold=True, size=11.5, leading=16) - 6
            for letter, choice in zip(LETTERS, question["options"], strict=True):
                draw_text(page, f"{letter}.", top, indent=24, color=GREEN, width=19)
                top = draw_text(page, choice[language], top, indent=43, zh=zh) - 3
            top -= 12
        footer(page, language + 1, 2, top)
    page.save()


def teacher_key(units):
    page = document("teacher-key.pdf", "AP Cybersecurity - Teacher Key")
    for language in (0, 1):
        zh = bool(language)
        for number, unit in enumerate(units, 1):
            label = (f"AP 网络安全  /  单元 {number}  /  教师答案与解析" if zh
                     else f"AP Cybersecurity  /  Unit {number}  /  Teacher key")
            top = header(page, label, unit["zh" if zh else "en"], zh)
            bookmark = f"key-{language}-{number}"
            page.bookmarkPage(bookmark)
            page.addOutlineEntry(("中文" if zh else "English") + f" / Unit {number}", bookmark)
            for topic in unit["topics"]:
                top = draw_text(page, f"{topic['id']}  {topic['title'][language]}", top,
                                zh=zh, bold=True, size=11.5, leading=15.5, color=GREEN) - 3
                for index, question in enumerate(topic["questions"], 1):
                    answer = f"{index}. {LETTERS[question['answer']]}"
                    draw_text(page, answer, top, bold=True, size=10.25, leading=14, width=30)
                    top = draw_text(page, question["why"][language], top, indent=32,
                                    zh=zh, size=10.25, leading=14) - 4
                top -= 7
            footer(page, language * len(units) + number, len(units) * 2, top)
    page.save()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cjk-font", type=Path, default=Path("/System/Library/Fonts/STHeiti Light.ttc"))
    parser.add_argument("--cjk-bold", type=Path, default=Path("/System/Library/Fonts/STHeiti Medium.ttc"))
    parser.add_argument("--cjk-face", type=int, default=1, help="Collection index for the Simplified Chinese face")
    args = parser.parse_args()
    for name, filename in (("CJK", args.cjk_font), ("CJK-Bold", args.cjk_bold)):
        if not filename.is_file():
            parser.error(f"Font not found: {filename}. Supply a Simplified Chinese TrueType font.")
        face_index = args.cjk_face if filename.suffix.lower() == ".ttc" else 0
        pdfmetrics.registerFont(TTFont(name, str(filename), subfontIndex=face_index))
    units = load_units()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for unit in units:
        for topic in unit["topics"]:
            worksheet(topic)
    teacher_key(units)


if __name__ == "__main__":
    main()
