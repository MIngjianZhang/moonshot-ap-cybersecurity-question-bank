# Moonshot Academy AP Cybersecurity Question Bank

A bilingual classroom resource with 42 multiple-choice questions across all 14 topics in AP Cybersecurity Units 1–3. Students can practice and check their answers. Teachers can present each question with the answer hidden, or print a three-question worksheet.

Moonshot Academy 的中英双语课堂题库。覆盖 AP 网络安全 Unit 1–3 的 14 个小节，每节三题。学生可以自测，老师可以投屏后揭晓答案，也可以打印随堂练习。

## Use in class · 课堂使用

1. Download [the standalone HTML file](https://github.com/MIngjianZhang/moonshot-ap-cybersecurity-question-bank/raw/refs/heads/main/Moonshot-AP-Cybersecurity-Question-Bank.html) and open it in a browser.

   下载 [单文件 HTML](https://github.com/MIngjianZhang/moonshot-ap-cybersecurity-question-bank/raw/refs/heads/main/Moonshot-AP-Cybersecurity-Question-Bank.html)，用浏览器打开。题库可离线使用。
2. Select a unit and topic. Use **Practice**, **Present** or **Print**.

   选择单元和小节，再选择 **自测**、**投屏** 或 **打印**。

## Search and print · 搜索与打印

Enter an English or Chinese keyword or a topic number in **Search questions**. Narrow the results by unit or topic, then select a result to open that question.

在 **搜索题目** 中输入中英文关键词或小节编号，可按单元或小节筛选。点选结果即可跳到对应题目。

- [Topic worksheet PDFs](site/pdfs) · Each topic has three questions. Print page 1 for English or page 2 for Simplified Chinese. 每个小节三题，第 1 页为英文，第 2 页为简体中文。
- [Teacher key with explanations](site/pdfs/teacher-key.pdf) · Answers are grouped by unit and topic, with English and Simplified Chinese explanations. 教师答案与解析按单元和小节排列，含中英双语。

## Edit the bank · 修改题库

The editable website is in [site/](site). Open [site/index.html](site/index.html) locally to preview it. Edit [site/bank.js](site/bank.js) to update the English and Chinese questions, options and explanations. Run `python3 build_offline.py` from the repository root to regenerate the standalone HTML file.

可编辑的网站源文件在 [site/](site)。在本地打开 [site/index.html](site/index.html) 预览，在 [site/bank.js](site/bank.js) 修改中英文题干、选项和解析。修改后在仓库根目录运行 `python3 build_offline.py`，即可重新生成单文件 HTML。

After editing the bank, run `python3 build_pdfs.py` to refresh the PDFs. The script requires Node.js, Python 3.10+, ReportLab, and Simplified Chinese TrueType fonts. For other font installations, run `python3 build_pdfs.py --help` to set the font paths.

## Credits and licenses · 致谢与许可

The bank contains 37 questions adapted from Moonshot Academy students’ *Make Your Own Exam* submissions and five supplemental questions. Topic numbering follows the [College Board AP Cybersecurity course framework](https://apcentral.collegeboard.org/courses/ap-cybersecurity).

题库有 37 道题改编自 Moonshot Academy 学生的 *Make Your Own Exam* 项目，另有 5 道补充题。小节编号参照 [College Board AP 网络安全课程框架](https://apcentral.collegeboard.org/courses/ap-cybersecurity)。

- Website code is available under the [MIT License](LICENSE). 网站代码采用 MIT 许可证。
- The published question wording, explanations and project artwork are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) to the extent they are protected by copyright. 题库中的题目文字、解析和项目配图，在受版权保护的范围内采用 CC BY 4.0。
- Suggested attribution · 建议署名：Moonshot Academy AP Cybersecurity Question Bank, adapted from *Make Your Own Exam*.
