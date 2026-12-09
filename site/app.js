(() => {
  "use strict";

  const bank = window.questionBank;
  const topics = bank.flatMap(unit => unit.topics);
  const questionCount = topics.reduce((total, topic) => total + topic.questions.length, 0);
  const letters = "ABCD";
  const state = {
    language: new URLSearchParams(location.search).get("lang") === "zh" ? "zh" : "en",
    topic: topicFromUrl() || topics[0],
    mode: "practice",
    index: 0,
    work: new Map()
  };

  const strings = {
    skip: ["Skip to questions", "跳转到题库"],
    library: ["Question bank", "题库"],
    about: ["About", "关于项目"],
    browse: ["Explore by unit", "按单元浏览"],
    project: ["Make Your Own Exam", "Make Your Own Exam · 学生出题计划"],
    heroCourse: ["AP Cybersecurity", "AP 网络安全"],
    heroTitle: ["Question Bank", "课堂题库"],
    heroLead: ["Three quick questions per topic for classroom discussion, a quick check, or independent practice.", "每小节三道短题，可用于课堂讨论、随堂小测或独立练习。"],
    statUnits: ["Units", "个单元"],
    statTopics: ["Topics", "个小节"],
    statQuestions: ["Questions", "道题"],
    topics: ["Topics", "小节"],
    site: ["Site", "网站导航"],
    courseUnits: ["Course units", "课程单元"],
    language: ["Language", "语言"],
    activityMode: ["Activity mode", "练习模式"],
    coverage: ["Coverage", "题库覆盖范围"],
    questionNavigation: ["Jump to question", "跳转到题目"],
    practice: ["Practice", "自测"],
    present: ["Present", "投屏"],
    practiceHint: ["Choose an answer, then check your reasoning.", "作答后查看答案和解析。"],
    presentHint: ["Discuss the question before revealing the answer.", "先讨论，再显示答案。"],
    share: ["Share", "分享"],
    print: ["Print", "打印"],
    previous: ["Previous", "上一题"],
    next: ["Next question", "下一题"],
    check: ["Check answer", "核对答案"],
    reveal: ["Reveal answer", "显示答案"],
    hide: ["Hide answer", "隐藏答案"],
    retry: ["Try again", "重新作答"],
    chooseFirst: ["Choose one answer first.", "请先选择一个答案。"],
    correct: ["Correct", "答对了"],
    incorrect: ["Review your answer", "再想一想"],
    correctAnswer: ["Correct answer", "正确答案"],
    studentSource: ["Adapted from student work", "改编自学生作品"],
    addedSource: ["Supplemental question", "补充题"],
    aboutTitle: ["From our classroom to yours.", "从我们的课堂，到你的课堂。"],
    aboutCopy: ["Students at Moonshot Academy wrote their own assessment questions. We selected and adapted their ideas and added items where needed to give each topic a three-question set.", "Moonshot Academy 的同学们自己设计了小测题。我们选编了其中的题目，并补写了部分练习，为每个小节配齐三道题。"],
    framework: ["College Board course framework", "College Board 课程框架"],
    credit: ["Independent classroom resource. Unaffiliated with College Board.", "独立教学资源，与 College Board 无隶属关系。"],
    shareTitle: ["Share this topic", "分享本小节"],
    linkLabel: ["Topic link", "小节链接"],
    shareIntro: ["The link opens the topic in practice mode.", "此链接会在自测模式下打开本小节。"],
    shareOffline: ["Send this HTML file and ask recipients to open the topic below.", "请发送这个 HTML 文件，并请收件人打开以下小节。"],
    copy: ["Copy link", "复制链接"],
    copied: ["Link copied.", "链接已复制。"],
    copyManual: ["Select and copy the link from the field above.", "请选中上方链接并手动复制。"],
    close: ["Close", "关闭"],
    studentName: ["Name ________________________    Date ______________", "姓名 ________________________    日期 ______________"]
  };

  const byId = id => document.getElementById(id);
  const isChinese = () => state.language === "zh";
  const local = pair => pair[Number(isChinese())];
  const t = key => local(strings[key]);

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function button(text, className, action) {
    const node = element("button", className, text);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function unitLabel(number) {
    return isChinese() ? `单元 ${number}` : `Unit ${number}`;
  }

  function positionLabel(index, total) {
    return isChinese() ? `第 ${index + 1} 题 / 共 ${total} 题` : `Question ${index + 1} of ${total}`;
  }

  function topicFromUrl() {
    return topics.find(topic => location.hash === `#topic-${topic.id}`);
  }

  function work() {
    if (!state.work.has(state.topic.id)) {
      state.work.set(state.topic.id, {
        picks: Array(state.topic.questions.length).fill(null),
        checked: new Set(),
        visible: new Set()
      });
    }
    return state.work.get(state.topic.id);
  }

  function renderCopy() {
    document.documentElement.lang = isChinese() ? "zh-Hans" : "en";
    document.title = isChinese()
      ? "AP 网络安全课堂题库 · Moonshot Academy"
      : "AP Cybersecurity Question Bank · Moonshot Academy";
    document.querySelectorAll("[data-text]").forEach(node => {
      node.textContent = t(node.dataset.text);
    });
    document.querySelectorAll("[data-language]").forEach(node => {
      node.setAttribute("aria-pressed", String(node.dataset.language === state.language));
    });
    document.querySelector(".header-nav").setAttribute("aria-label", t("site"));
    document.querySelector(".languages").setAttribute("aria-label", t("language"));
    document.querySelector(".modes").setAttribute("aria-label", t("activityMode"));
    byId("units").setAttribute("aria-label", t("courseUnits"));
    byId("topics").setAttribute("aria-label", t("topics"));
    byId("hero-meta").setAttribute("aria-label", t("coverage"));
    const metrics = [[bank.length, "statUnits"], [topics.length, "statTopics"], [questionCount, "statQuestions"]];
    byId("hero-meta").replaceChildren(...metrics.map(([value, label]) => {
      const metric = element("span");
      metric.append(element("b", "", value), document.createTextNode(t(label)));
      return metric;
    }));
  }

  function topicLink(topic, className, rerenderedFocus) {
    const link = element("a", className);
    link.href = `#topic-${topic.id}`;
    link.dataset.topic = topic.id;
    link.addEventListener("click", event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (topic !== state.topic) {
        history.pushState(null, "", link.href);
        openTopic(topic);
      }
      if (rerenderedFocus) {
        byId("topic-title").focus({ preventScroll: true });
        byId("question-panel").scrollIntoView({ block: "start" });
      } else {
        document.querySelector(`#units [data-topic="${topic.id}"]`)?.focus({ preventScroll: true });
      }
    });
    return link;
  }

  function renderNavigation() {
    const unitIndex = Number(state.topic.id[0]) - 1;
    byId("units").replaceChildren(...bank.map((unit, index) => {
      const target = index === unitIndex ? state.topic : unit.topics[0];
      const link = topicLink(target, "unit", false);
      if (index === unitIndex) link.setAttribute("aria-current", "true");
      const glyph = element("span", `unit-glyph glyph-${index + 1}`);
      glyph.setAttribute("aria-hidden", "true");
      link.append(
        element("span", "eyebrow", unitLabel(index + 1)),
        element("strong", "", unit[state.language]),
        element("small", "", local(unit.summary)),
        glyph
      );
      return link;
    }));

    byId("topics").replaceChildren(element("h3", "", t("topics")), ...bank[unitIndex].topics.map(topic => {
      const link = topicLink(topic, "topic-link", true);
      if (topic === state.topic) link.setAttribute("aria-current", "page");
      link.append(element("span", "", topic.id), element("span", "", local(topic.title)));
      return link;
    }));
  }

  function renderTopic() {
    byId("topic-code").textContent = `${unitLabel(state.topic.id[0])} / ${state.topic.id}`;
    byId("topic-title").textContent = local(state.topic.title);
    renderActivity();
    renderPrint();
  }

  function openTopic(topic) {
    state.topic = topic;
    state.index = 0;
    renderNavigation();
    renderTopic();
  }

  function navigateQuestion(index) {
    state.index = index;
    renderActivity();
    byId("stem").focus({ preventScroll: true });
    byId("stem").scrollIntoView({ block: "nearest" });
  }

  function renderActivity() {
    const current = work();
    const questions = state.topic.questions;
    const index = state.index;
    const question = questions[index];
    const practice = state.mode === "practice";
    const revealed = practice ? current.checked.has(index) : current.visible.has(index);
    const finished = practice && current.checked.size === questions.length;
    const picked = current.picks[index];
    const answer = question.answer;

    document.querySelectorAll("[data-mode]").forEach(node => {
      node.setAttribute("aria-pressed", String(node.dataset.mode === state.mode));
    });
    byId("question-panel").dataset.mode = state.mode;
    byId("mode-hint").textContent = t(practice ? "practiceHint" : "presentHint");
    byId("status").textContent = "";

    const top = element("div", "activity-top");
    const steps = element("div", "steps");
    steps.setAttribute("role", "group");
    steps.setAttribute("aria-label", t("questionNavigation"));
    questions.forEach((_, stepIndex) => {
      const step = button(String(stepIndex + 1), "step", () => navigateQuestion(stepIndex));
      const complete = practice && current.checked.has(stepIndex);
      let label = positionLabel(stepIndex, questions.length);
      if (complete) label += isChinese() ? "，已核对" : ", checked";
      step.setAttribute("aria-label", label);
      step.dataset.complete = String(complete);
      if (stepIndex === index) step.setAttribute("aria-current", "step");
      steps.append(step);
    });
    top.append(element("p", "progress", positionLabel(index, questions.length)), steps);

    const field = element("fieldset");
    const stem = element("legend", "stem", question[state.language]);
    stem.id = "stem";
    stem.tabIndex = -1;
    const options = element("div", "options");
    question.options.forEach((pair, optionIndex) => {
      const option = element(practice ? "label" : "div", "option");
      if (revealed && optionIndex === answer) option.classList.add("correct");
      if (revealed && practice && optionIndex === picked && picked !== answer) option.classList.add("incorrect");
      if (practice) {
        const input = element("input", "visually-hidden");
        input.type = "radio";
        input.name = "answer";
        input.value = String(optionIndex);
        input.checked = picked === optionIndex;
        input.disabled = revealed;
        input.addEventListener("change", () => {
          current.picks[index] = optionIndex;
          byId("status").textContent = "";
        });
        option.append(input);
      }
      const letter = element("span", "option-letter", letters[optionIndex]);
      option.append(letter, element("span", "", local(pair)));
      options.append(option);
    });
    field.append(stem, options);

    const bottom = element("div", "activity-bottom");
    if (index > 0) bottom.append(button(t("previous"), "secondary", () => navigateQuestion(index - 1)));
    if (practice && !revealed) {
      bottom.append(button(t("check"), "primary", () => {
        if (current.picks[index] === null) {
          byId("status").textContent = t("chooseFirst");
          options.querySelector("input").focus();
          return;
        }
        current.checked.add(index);
        renderActivity();
        byId("explanation").focus();
      }));
    }
    if (!practice) {
      const toggle = button(t(revealed ? "hide" : "reveal"), "secondary", () => {
        if (revealed) current.visible.delete(index);
        else current.visible.add(index);
        renderActivity();
        byId(revealed ? "reveal" : "explanation").focus();
      });
      toggle.id = "reveal";
      toggle.setAttribute("aria-expanded", String(revealed));
      bottom.append(toggle);
    }

    if (index + 1 < questions.length) {
      bottom.append(button(t("next"), (practice && !revealed) ? "secondary" : "primary", () => navigateQuestion(index + 1)));
    }
    if (finished) {
      bottom.append(button(t("retry"), "secondary", () => {
        current.picks.fill(null);
        current.checked.clear();
        navigateQuestion(0);
      }));
    }

    const activity = byId("activity");
    activity.replaceChildren(top, field);
    if (revealed) {
      const feedback = element("div", "answer");
      feedback.id = "explanation";
      feedback.tabIndex = -1;
      const message = practice
        ? `${t(picked === answer ? "correct" : "incorrect")} · ${t("correctAnswer")} ${letters[answer]}`
        : `${t("correctAnswer")} ${letters[answer]}`;
      feedback.append(element("strong", "", message), element("p", "", local(question.why)));
      feedback.append(element("p", "eyebrow", t(question.source === "student" ? "studentSource" : "addedSource")));
      activity.append(feedback);
    }
    if (finished) {
      const score = questions.filter((item, n) => item.answer === current.picks[n]).length;
      const label = isChinese()
        ? `本节得分 ${score} / ${questions.length}`
        : `Topic score ${score} / ${questions.length}`;
      activity.append(element("p", "result", label));
    }
    if (bottom.childElementCount) activity.append(bottom);
  }

  function renderPrint() {
    const sheet = byId("print-sheet");
    sheet.replaceChildren(
      element("p", "", "Moonshot Academy"),
      element("h1", "", isChinese() ? "AP 网络安全 · 随堂练习" : "AP Cybersecurity · Quick Check"),
      element("h2", "", `${state.topic.id}  ${local(state.topic.title)}`),
      element("p", "student-name", t("studentName"))
    );
    state.topic.questions.forEach((question, index) => {
      const article = element("article");
      const choices = element("ol");
      choices.type = "A";
      question.options.forEach(pair => choices.append(element("li", "", local(pair))));
      article.append(element("p", "", `${index + 1}. ${question[state.language]}`), choices);
      sheet.append(article);
    });
  }

  const share = byId("share-dialog");
  byId("share").addEventListener("click", () => {
    const offline = location.protocol === "file:";
    byId("share-description").textContent = offline
      ? `${t("shareOffline")} ${state.topic.id} ${local(state.topic.title)}`
      : t("shareIntro");
    byId("share-link").hidden = offline;
    byId("copy-link").hidden = offline;
    byId("copy-result").textContent = "";
    if (!offline) {
      const url = new URL(location.href);
      url.search = isChinese() ? "?lang=zh" : "";
      url.hash = `topic-${state.topic.id}`;
      byId("share-link").value = url.href;
    }
    share.showModal();
  });
  byId("copy-link").addEventListener("click", async () => {
    const input = byId("share-link");
    try {
      await navigator.clipboard.writeText(input.value);
      byId("copy-result").textContent = t("copied");
    } catch {
      input.focus();
      input.select();
      byId("copy-result").textContent = t("copyManual");
    }
  });
  byId("print").addEventListener("click", () => window.print());
  window.addEventListener("beforeprint", renderPrint);

  document.querySelectorAll("[data-language]").forEach(node => {
    node.addEventListener("click", () => {
      state.language = node.dataset.language;
      const url = new URL(location.href);
      if (isChinese()) url.searchParams.set("lang", "zh");
      else url.searchParams.delete("lang");
      try {
        history.replaceState(null, "", url);
      } catch {
        // Some browsers disallow changing the query on a file URL.
      }
      renderCopy();
      renderNavigation();
      renderTopic();
    });
  });
  document.querySelectorAll("[data-mode]").forEach(node => {
    node.addEventListener("click", () => {
      state.mode = node.dataset.mode;
      renderActivity();
    });
  });
  window.addEventListener("hashchange", () => {
    const topic = topicFromUrl();
    if (topic && topic !== state.topic) openTopic(topic);
  });

  renderCopy();
  renderNavigation();
  renderTopic();
  if (topicFromUrl()) {
    requestAnimationFrame(() => byId("question-panel").scrollIntoView({ block: "start" }));
  }
})();
