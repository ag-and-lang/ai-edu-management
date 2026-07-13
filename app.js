const storeKey = "ai-edu-management-v4";
const sessionKey = "ai-edu-current-user-v4";

const defaultRolePermissions = {
  teacher: {
    dashboard: true, meetings: true, holiday: true, honors: true, students: true, permissions: true,
    canSubmit: false, canReview: true, canExport: true, canEditStudents: true
  },
  monitor: {
    dashboard: false, meetings: true, holiday: true, honors: true, students: true, permissions: false,
    canSubmit: false, canReview: false, canExport: true, canEditStudents: false
  },
  committee: {
    dashboard: false, meetings: true, holiday: true, honors: true, students: true, permissions: false,
    canSubmit: false, canReview: true, canExport: false, canEditStudents: false
  },
  student: {
    dashboard: false, meetings: true, holiday: true, honors: true, students: true, permissions: false,
    canSubmit: true, canReview: false, canExport: false, canEditStudents: false
  }
};

const seedData = {
  users: [
    { account: "T2024001", password: "teacher123", name: "张老师", role: "teacher", phone: "13800001001", className: "全部班级" },
    { account: "S2024001", password: "123456", name: "李明", role: "monitor", phone: "13800002001", className: "软件工程 24-1" },
    { account: "S2024002", password: "123456", name: "赵倩", role: "committee", phone: "13800003001", className: "软件工程 24-1" },
    { account: "S2024003", password: "123456", name: "王雨", role: "student", phone: "13800004001", className: "软件工程 24-1" },
    { account: "S2024004", password: "123456", name: "陈晨", role: "student", phone: "13800004004", className: "软件工程 24-2" }
  ],
  rolePermissions: structuredClone(defaultRolePermissions),
  meetings: [
    { id: crypto.randomUUID(), title: "开学第一课", date: "2026-09-01", uploader: "王雨", studentId: "S2024003", className: "软件工程 24-1", ownerAccount: "S2024003", status: "待审核", content: "主题：安全教育与新学期安排\n参会人数：42\n决议：完成班级信息核对，建立电子班会档案。", photoName: "meeting-start.jpg", createdAt: new Date().toISOString() },
    { id: crypto.randomUUID(), title: "学风建设班会", date: "2026-09-08", uploader: "陈晨", studentId: "S2024004", className: "软件工程 24-2", ownerAccount: "S2024004", status: "通过", content: "围绕课堂纪律、作业提交、互助小组进行了讨论。", photoName: "未上传图片", createdAt: new Date().toISOString() }
  ],
  holidays: [
    { id: crypto.randomUUID(), name: "王雨", studentId: "S2024003", className: "软件工程 24-1", holidayName: "国庆假期", status: "离校", destination: "南京", contact: "王父 13800000001", note: "10月1日离校，10月7日返校", reviewStatus: "待审核", ownerAccount: "S2024003" },
    { id: crypto.randomUUID(), name: "陈晨", studentId: "S2024004", className: "软件工程 24-2", holidayName: "国庆假期", status: "在校", destination: "学校", contact: "陈母 13800000002", note: "假期留校复习", reviewStatus: "通过", ownerAccount: "S2024004" }
  ],
  honors: [
    { id: crypto.randomUUID(), name: "赵倩", studentId: "S2024002", className: "软件工程 24-1", identity: "团支书", score: "91.5", volunteerHours: "36", materials: "校级优秀团员申请，含志愿活动证明和成绩单。", status: "待审核", ownerAccount: "S2024002" }
  ],
  students: [
    { id: crypto.randomUUID(), name: "王雨", studentId: "S2024003", className: "软件工程 24-1", phone: "13800000011", fatherPhone: "13800000001", motherPhone: "13800000003" },
    { id: crypto.randomUUID(), name: "陈晨", studentId: "S2024004", className: "软件工程 24-2", phone: "13800000022", fatherPhone: "13800000004", motherPhone: "13800000002" },
    { id: crypto.randomUUID(), name: "赵倩", studentId: "S2024002", className: "软件工程 24-1", phone: "13800000033", fatherPhone: "13800000005", motherPhone: "13800000006" }
  ]
};

const roleNames = { teacher: "老师", monitor: "班长", committee: "班委", student: "学生" };
const viewTitles = {
  dashboard: ["总览", "老师可按班级查看全部信息"],
  meetings: ["班会记录", "学生提交记录，老师审批查看，班长/班委查看本班"],
  holiday: ["假期管理", "学生填报出行，老师审批查看，班长/班委查看本班"],
  honors: ["评优评先", "学生提交材料，老师和有权限的班委审核"],
  students: ["信息管理", "学生维护本人信息，老师查看全部，班长/班委查看本班"],
  permissions: ["权限管理", "老师调整不同角色可使用的功能"]
};

let state = loadState();
let currentUser = loadSession();
let selectedClass = "全部班级";

document.addEventListener("DOMContentLoaded", () => {
  bindAuth();
  bindNavigation();
  bindForms();
  bindActions();
  renderShell();
});

function loadState() {
  const raw = localStorage.getItem(storeKey);
  if (!raw) return structuredClone(seedData);
  try {
    const parsed = JSON.parse(raw);
    return { ...structuredClone(seedData), ...parsed, rolePermissions: { ...structuredClone(defaultRolePermissions), ...(parsed.rolePermissions || {}) } };
  } catch {
    return structuredClone(seedData);
  }
}

function saveState() {
  localStorage.setItem(storeKey, JSON.stringify(state));
}

function loadSession() {
  const account = localStorage.getItem(sessionKey);
  return account ? state.users.find((user) => user.account === account) || null : null;
}

function setSession(user) {
  currentUser = user;
  if (user) localStorage.setItem(sessionKey, user.account);
  else localStorage.removeItem(sessionKey);
}

function bindAuth() {
  document.querySelectorAll("[data-auth-panel]").forEach((button) => button.addEventListener("click", () => showAuthPanel(button.dataset.authPanel)));

  document.getElementById("togglePasswordBtn").addEventListener("click", () => {
    const input = document.getElementById("loginPassword");
    input.type = input.type === "password" ? "text" : "password";
  });

  document.getElementById("loginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const user = state.users.find((item) => item.account === data.account.trim() && item.password === data.password);
    if (!user) return toast("账号或密码错误");
    setSession(user);
    selectedClass = user.role === "teacher" ? "全部班级" : user.className;
    event.currentTarget.reset();
    if (!user.phone) document.getElementById("phoneModal").hidden = false;
    renderShell();
    toast(`欢迎登录，${user.name}`);
  });

  document.getElementById("bindPhoneForm").addEventListener("submit", (event) => {
    event.preventDefault();
    currentUser.phone = new FormData(event.currentTarget).get("phone");
    saveState();
    document.getElementById("phoneModal").hidden = true;
    event.currentTarget.reset();
    renderShell();
    toast("手机号已绑定");
  });

  document.getElementById("sendCodeBtn").addEventListener("click", async () => {
    const data = Object.fromEntries(new FormData(document.getElementById("forgotForm")).entries());
    const button = document.getElementById("sendCodeBtn");
    button.disabled = true;
    button.textContent = "发送中...";
    try {
      const result = await postJson("/api/send-code", { account: data.account, phone: data.phone });
      document.getElementById("smsNote").textContent = `演示验证码：${result.devCode}。流程为：前端页面 -> Node 接口 -> 验证码生成 -> 验证码校验 -> 保存用户密码。`;
      toast(result.message || "验证码已生成");
    } catch (error) {
      toast(error.message);
    } finally {
      button.disabled = false;
      button.textContent = "发送验证码";
    }
  });

  document.getElementById("forgotForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      await postJson("/api/verify-code", { account: data.account, phone: data.phone, code: data.code });
      const user = state.users.find((item) => item.account === data.account.trim());
      if (!user) return toast("未找到该账号");
      user.password = data.newPassword;
      saveState();
      event.currentTarget.reset();
      document.getElementById("smsNote").textContent = "密码已重置，请返回登录并使用新密码。";
      toast("密码已重置");
      showAuthPanel("loginPanel");
    } catch (error) {
      toast(error.message);
    }
  });

  document.getElementById("registerForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const account = data.account.trim();
    if (state.users.some((user) => user.account === account)) return toast("该账号已存在，请直接登录");

    const user = {
      account,
      password: data.password,
      name: data.name.trim(),
      role: data.role,
      phone: data.phone.trim(),
      className: data.className.trim()
    };
    state.users.push(user);

    if (!state.students.some((student) => student.studentId === account)) {
      state.students.push({
        id: crypto.randomUUID(),
        name: user.name,
        studentId: user.account,
        className: user.className,
        phone: user.phone,
        fatherPhone: "",
        motherPhone: ""
      });
    }

    saveState();
    setSession(user);
    selectedClass = user.role === "teacher" ? "全部班级" : user.className;
    event.currentTarget.reset();
    renderShell();
    toast("注册成功，已自动登录");
  });
}

async function postJson(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) throw new Error(data.message || "请求失败");
  return data;
}

function showAuthPanel(panelId) {
  document.querySelectorAll(".login-form-panel").forEach((panel) => panel.classList.toggle("active", panel.id === panelId));
}

function bindNavigation() {
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));
  document.getElementById("logoutBtn").addEventListener("click", () => {
    setSession(null);
    renderShell();
  });
  document.getElementById("classFilter").addEventListener("change", (event) => {
    selectedClass = event.target.value;
    renderAll();
  });
}

function bindForms() {
  document.getElementById("meetingForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!isStudentSubmitter()) return toast("该入口仅学生提交，老师和班干部只负责查看或审核");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    state.meetings.unshift({
      id: crypto.randomUUID(),
      ...data,
      uploader: currentUser.name,
      studentId: currentUser.account,
      ownerAccount: currentUser.account,
      status: "待审核",
      photoName: form.photo.files[0]?.name || "未上传图片",
      createdAt: new Date().toISOString()
    });
    form.reset();
    fillStudentDefaults();
    saveState();
    renderAll();
    toast("班会记录已提交");
  });

  document.getElementById("holidayForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!isStudentSubmitter()) return toast("该入口仅学生提交，老师和班干部只负责查看或审核");
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    state.holidays.unshift({ id: crypto.randomUUID(), ...data, ownerAccount: currentUser.account, reviewStatus: "待审核" });
    event.currentTarget.reset();
    fillStudentDefaults();
    saveState();
    renderAll();
    toast("假期信息已提交");
  });

  document.getElementById("honorForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!isStudentSubmitter()) return toast("该入口仅学生提交，老师和班干部只负责查看或审核");
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    state.honors.unshift({ id: crypto.randomUUID(), ...data, studentId: currentUser.account, ownerAccount: currentUser.account, status: "待审核" });
    event.currentTarget.reset();
    fillStudentDefaults();
    saveState();
    renderAll();
    toast("评优材料已提交审核");
  });

  document.getElementById("studentForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (!canEditStudentRecord(data.studentId, data.className)) return toast("当前账号没有维护该学生档案的权限");
    const existingIndex = state.students.findIndex((student) => student.studentId === data.studentId);
    if (existingIndex >= 0) state.students[existingIndex] = { ...state.students[existingIndex], ...data };
    else state.students.unshift({ id: crypto.randomUUID(), ...data });
    event.currentTarget.reset();
    fillStudentDefaults();
    saveState();
    renderAll();
    toast("学生档案已保存");
  });
}

function bindActions() {
  document.getElementById("ocrBtn").addEventListener("click", () => {
    const form = document.getElementById("meetingForm");
    const fileName = form.photo.files[0]?.name || "班会照片";
    form.content.value = ["OCR识别结果表：", "主题 | 参会人数 | 主要内容 | 决议", `${form.title.value || "待填写"} | 42 | 根据 ${fileName} 识别生成 | 资料电子化存档，等待老师审核`].join("\n");
  });

  document.querySelectorAll("[data-export]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!can("canExport")) return toast("当前账号没有导出权限");
      exportCsv(button.dataset.export);
    });
  });

  document.getElementById("exportAllBtn").addEventListener("click", () => {
    if (!can("canExport")) return toast("当前账号没有导出权限");
    downloadBlob(new Blob([JSON.stringify(state, null, 2)], { type: "application/json;charset=utf-8" }), "AI教务管理系统全部数据.json");
  });

  document.getElementById("printHolidayBtn").addEventListener("click", () => {
    if (!can("canExport")) return toast("当前账号没有打印权限");
    window.print();
  });

  document.getElementById("seedBtn").addEventListener("click", () => {
    if (!confirm("确定恢复示例数据吗？当前演示数据会被覆盖。")) return;
    state = structuredClone(seedData);
    saveState();
    setSession(null);
    renderShell();
  });
}

function renderShell() {
  document.getElementById("authShell").hidden = Boolean(currentUser);
  document.getElementById("appShell").hidden = !currentUser;
  if (!currentUser) return;
  selectedClass = currentUser.role === "teacher" ? selectedClass : currentUser.className;
  document.getElementById("roleBadge").textContent = roleNames[currentUser.role];
  document.getElementById("currentUserName").textContent = currentUser.name;
  document.getElementById("currentUserMeta").textContent = `${currentUser.account} · ${currentUser.className} · ${currentUser.phone || "未绑定手机号"}`;
  renderClassFilter();
  renderNav();
  fillStudentDefaults();
  renderAll();
  switchView(firstAllowedView());
}

function renderClassFilter() {
  const wrap = document.getElementById("classFilterWrap");
  const select = document.getElementById("classFilter");
  const classes = [...new Set(state.students.map((item) => item.className))];
  wrap.hidden = currentUser.role !== "teacher";
  select.innerHTML = `<option>全部班级</option>${classes.map((name) => `<option>${escapeHtml(name)}</option>`).join("")}`;
  if (!classes.includes(selectedClass) && selectedClass !== "全部班级") selectedClass = "全部班级";
  select.value = selectedClass;
}

function renderNav() {
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.hidden = !can(item.dataset.permission);
  });
}

function switchView(viewName) {
  if (!can(viewName)) viewName = firstAllowedView();
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  document.getElementById(viewName).classList.add("active");
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === viewName));
  document.getElementById("viewTitle").textContent = viewTitles[viewName][0];
  document.getElementById("viewSubtitle").textContent = viewTitles[viewName][1];
}

function firstAllowedView() {
  return ["dashboard", "meetings", "holiday", "honors", "students", "permissions"].find((view) => can(view)) || "holiday";
}

function can(key) {
  if (!currentUser) return false;
  return Boolean(state.rolePermissions[currentUser.role]?.[key]);
}

function isStudentSubmitter() {
  return currentUser?.role === "student" && can("canSubmit");
}

function isTeacher() {
  return currentUser?.role === "teacher";
}

function scopedItems(items) {
  if (!currentUser) return [];
  if (isTeacher()) {
    return selectedClass === "全部班级" ? items : items.filter((item) => item.className === selectedClass);
  }
  if (currentUser.role === "monitor" || currentUser.role === "committee") {
    return items.filter((item) => item.className === currentUser.className);
  }
  return items.filter((item) => item.ownerAccount === currentUser.account || item.studentId === currentUser.account);
}

function canReviewItem(item) {
  if (!can("canReview")) return false;
  if (isTeacher()) return true;
  return item.className === currentUser.className;
}

function canEditStudentRecord(studentId, className) {
  if (isTeacher() && can("canEditStudents")) return true;
  if (currentUser.role === "student") return studentId === currentUser.account;
  return can("canEditStudents") && className === currentUser.className;
}

function fillStudentDefaults() {
  if (!currentUser) return;
  const fields = [
    ["#meetingForm [name='className']", currentUser.className],
    ["#holidayForm [name='name']", currentUser.name],
    ["#holidayForm [name='studentId']", currentUser.account],
    ["#holidayForm [name='className']", currentUser.className],
    ["#honorForm [name='name']", currentUser.name],
    ["#honorForm [name='className']", currentUser.className]
  ];
  fields.forEach(([selector, value]) => {
    const input = document.querySelector(selector);
    if (input) input.value = value;
  });

  if (currentUser.role === "student") {
    const record = state.students.find((item) => item.studentId === currentUser.account);
    const form = document.getElementById("studentForm");
    if (record && !form.name.value) {
      form.name.value = record.name;
      form.studentId.value = record.studentId;
      form.className.value = record.className;
      form.phone.value = record.phone;
      form.fatherPhone.value = record.fatherPhone || "";
      form.motherPhone.value = record.motherPhone || "";
    }
  }
}

function renderAll() {
  renderRolePanels();
  renderDashboard();
  renderMeetings();
  renderHolidays();
  renderHonors();
  renderStudents();
  renderPermissions();
  updateControls();
}

function renderRolePanels() {
  const submitVisible = isStudentSubmitter();
  document.querySelectorAll(".submit-only").forEach((form) => { form.hidden = !submitVisible; });
  document.querySelectorAll(".work-grid").forEach((grid) => grid.classList.toggle("single-column", !submitVisible));

  const roleText = isTeacher() ? "老师可查看全部班级，并可按班级筛选。" :
    currentUser.role === "monitor" ? "班长仅可查看本班学生信息。" :
    currentUser.role === "committee" ? "班委仅可查看和审核本班授权信息。" :
    "学生仅可查看和提交自己的信息。";
  document.getElementById("meetingPanelNote").textContent = roleText;
  document.getElementById("holidayPanelNote").textContent = roleText;
  document.getElementById("honorPanelNote").textContent = roleText;
  document.getElementById("studentPanelNote").textContent = roleText;
  document.getElementById("studentFormTitle").textContent = currentUser.role === "student" ? "我的信息维护" : "学生信息维护";
}

function renderDashboard() {
  const meetings = scopedItems(state.meetings);
  const holidays = scopedItems(state.holidays);
  const honors = scopedItems(state.honors);
  const students = scopedItems(state.students);
  document.getElementById("meetingCount").textContent = meetings.length;
  document.getElementById("holidayCount").textContent = holidays.length;
  document.getElementById("pendingCount").textContent = honors.filter((item) => item.status === "待审核").length;
  document.getElementById("studentCount").textContent = students.length;

  const holidayCounts = countBy(holidays, "status");
  renderSummary("holidaySummary", [["在校", `${holidayCounts.在校 || 0} 人`, "green"], ["离校", `${holidayCounts.离校 || 0} 人`, "amber"]]);
  renderSummary("recentMeetings", meetings.slice(0, 3).map((item) => [item.title, `${item.className} · ${item.date}`, "blue"]));

  const honorCounts = countBy(honors, "status");
  renderSummary("honorSummary", [["待审核", `${honorCounts.待审核 || 0} 条`, "amber"], ["通过", `${honorCounts.通过 || 0} 条`, "green"], ["退回", `${honorCounts.退回 || 0} 条`, "red"]]);
}

function renderSummary(id, rows) {
  const box = document.getElementById(id);
  box.innerHTML = "";
  if (!rows.length) return box.appendChild(emptyNode());
  rows.forEach(([title, detail, tone]) => box.appendChild(summaryItem(title, detail, tone)));
}

function renderMeetings() {
  const box = document.getElementById("meetingList");
  box.innerHTML = "";
  const list = scopedItems(state.meetings);
  if (!list.length) return box.appendChild(emptyNode());
  list.forEach((meeting) => {
    const statusClass = meeting.status === "通过" ? "green" : meeting.status === "退回" ? "red" : "amber";
    const card = document.createElement("article");
    card.className = "record-card";
    card.innerHTML = `
      <div>
        <strong>${escapeHtml(meeting.title)} <span class="badge ${statusClass}">${escapeHtml(meeting.status)}</span></strong>
        <div class="record-meta">
          <span>班级：${escapeHtml(meeting.className)}</span>
          <span>学生：${escapeHtml(meeting.uploader)}</span>
          <span>日期：${escapeHtml(meeting.date)}</span>
          <span>图片：${escapeHtml(meeting.photoName)}</span>
        </div>
      </div>
      <p>${escapeHtml(meeting.content).replaceAll("\n", "<br>")}</p>
      ${reviewButtons("meetings", meeting)}
    `;
    box.appendChild(card);
  });
  bindReviewButtons();
}

function renderHolidays() {
  const table = document.getElementById("holidayTable");
  table.innerHTML = "";
  const list = scopedItems(state.holidays);
  if (!list.length) {
    table.innerHTML = `<tr><td colspan="8">暂无假期填报数据</td></tr>`;
    return;
  }
  list.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(item.name)}</td>
      <td>${escapeHtml(item.studentId)}</td>
      <td>${escapeHtml(item.className)}</td>
      <td>${escapeHtml(item.holidayName)}</td>
      <td><span class="badge ${item.status === "在校" ? "green" : "amber"}">${escapeHtml(item.status)}</span></td>
      <td>${escapeHtml(item.destination || "")}</td>
      <td>${escapeHtml(item.contact)}</td>
      <td>${reviewCell("holidays", item)}</td>
    `;
    table.appendChild(tr);
  });
  bindReviewButtons();
}

function renderHonors() {
  const box = document.getElementById("honorList");
  box.innerHTML = "";
  const list = scopedItems(state.honors);
  if (!list.length) return box.appendChild(emptyNode());
  list.forEach((item) => {
    const statusClass = item.status === "通过" ? "green" : item.status === "退回" ? "red" : "amber";
    const card = document.createElement("article");
    card.className = "record-card";
    card.innerHTML = `
      <div>
        <strong>${escapeHtml(item.name)} <span class="badge ${statusClass}">${escapeHtml(item.status)}</span></strong>
        <div class="record-meta">
          <span>班级：${escapeHtml(item.className)}</span>
          <span>身份：${escapeHtml(item.identity)}</span>
          <span>平均成绩：${escapeHtml(item.score)}</span>
          <span>志愿时长：${escapeHtml(item.volunteerHours)} 小时</span>
        </div>
      </div>
      <p>${escapeHtml(item.materials)}</p>
      ${reviewButtons("honors", item)}
    `;
    box.appendChild(card);
  });
  bindReviewButtons();
}

function reviewCell(type, item) {
  const value = item.reviewStatus || item.status || "待审核";
  const statusClass = value === "通过" ? "green" : value === "退回" ? "red" : "amber";
  if (!canReviewItem(item)) return `<span class="badge ${statusClass}">${escapeHtml(value)}</span>`;
  return `<div class="table-actions"><span class="badge ${statusClass}">${escapeHtml(value)}</span><button class="secondary mini" data-review-type="${type}" data-review-id="${item.id}" data-status="通过">通过</button><button class="secondary mini" data-review-type="${type}" data-review-id="${item.id}" data-status="退回">退回</button></div>`;
}

function reviewButtons(type, item) {
  const value = type === "holidays" ? item.reviewStatus : item.status;
  const statusClass = value === "通过" ? "green" : value === "退回" ? "red" : "amber";
  if (!canReviewItem(item)) return "";
  return `<div class="card-actions"><span class="badge ${statusClass}">${escapeHtml(value)}</span><button class="secondary small" data-review-type="${type}" data-review-id="${item.id}" data-status="通过">通过</button><button class="secondary small" data-review-type="${type}" data-review-id="${item.id}" data-status="退回">退回</button></div>`;
}

function bindReviewButtons() {
  document.querySelectorAll("[data-review-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const list = state[button.dataset.reviewType];
      const item = list.find((entry) => entry.id === button.dataset.reviewId);
      if (!item || !canReviewItem(item)) return toast("当前账号没有审核该记录的权限");
      if (button.dataset.reviewType === "holidays") item.reviewStatus = button.dataset.status;
      else item.status = button.dataset.status;
      saveState();
      renderAll();
      toast("审核状态已更新");
    });
  });
}

function renderStudents() {
  const table = document.getElementById("studentTable");
  table.innerHTML = "";
  const list = scopedItems(state.students);
  if (!list.length) {
    table.innerHTML = `<tr><td colspan="6">暂无学生档案数据</td></tr>`;
    return;
  }
  list.forEach((student) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${escapeHtml(student.name)}</td><td>${escapeHtml(student.studentId)}</td><td>${escapeHtml(student.className)}</td><td>${escapeHtml(student.phone)}</td><td>${escapeHtml(student.fatherPhone || "")}</td><td>${escapeHtml(student.motherPhone || "")}</td>`;
    table.appendChild(tr);
  });
}

function renderPermissions() {
  const box = document.getElementById("permissionList");
  box.innerHTML = "";
  if (!isTeacher()) return;
  const labels = {
    dashboard: "总览", meetings: "班会记录", holiday: "假期管理", honors: "评优评先", students: "信息管理", permissions: "权限管理",
    canSubmit: "学生提交入口", canReview: "审核材料", canExport: "导出 / 打印", canEditStudents: "维护档案"
  };
  ["monitor", "committee", "student"].forEach((role) => {
    const card = document.createElement("article");
    card.className = "permission-card";
    card.innerHTML = `<h4>${roleNames[role]}</h4><div class="permission-options">${Object.entries(labels).map(([key, label]) => `<label class="check-row"><input type="checkbox" data-role="${role}" data-key="${key}" ${state.rolePermissions[role][key] ? "checked" : ""}>${label}</label>`).join("")}</div>`;
    box.appendChild(card);
  });
  box.querySelectorAll("input[type='checkbox']").forEach((input) => {
    input.addEventListener("change", () => {
      state.rolePermissions[input.dataset.role][input.dataset.key] = input.checked;
      saveState();
      renderNav();
      updateControls();
      toast("权限已更新");
    });
  });
}

function updateControls() {
  document.querySelectorAll("[data-export], #exportAllBtn, #printHolidayBtn").forEach((button) => {
    button.disabled = !can("canExport");
    button.title = can("canExport") ? "" : "当前账号没有导出权限";
  });

  const studentForm = document.getElementById("studentForm");
  studentForm.classList.toggle("locked", !can("canEditStudents") && currentUser.role !== "student");
  studentForm.querySelectorAll("input").forEach((input) => {
    if (currentUser.role === "student" && ["name", "studentId", "className"].includes(input.name)) input.readOnly = true;
    else input.readOnly = false;
  });
}

function exportCsv(type) {
  const maps = {
    meetings: ["title", "date", "className", "uploader", "studentId", "status", "photoName", "content"],
    holidays: ["name", "studentId", "className", "holidayName", "status", "destination", "contact", "reviewStatus", "note"],
    honors: ["name", "studentId", "className", "identity", "score", "volunteerHours", "materials", "status"],
    students: ["name", "studentId", "className", "phone", "fatherPhone", "motherPhone"]
  };
  const rows = [maps[type], ...scopedItems(state[type]).map((item) => maps[type].map((key) => item[key] ?? ""))];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
  downloadBlob(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }), `${viewTitles[type]?.[0] || type}.csv`);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function countBy(items, key) {
  return items.reduce((acc, item) => {
    acc[item[key]] = (acc[item[key]] || 0) + 1;
    return acc;
  }, {});
}

function summaryItem(title, detail, tone) {
  const item = document.createElement("div");
  item.className = "summary-item";
  item.innerHTML = `<div><strong>${escapeHtml(title)}</strong><span>${escapeHtml(detail)}</span></div><span class="badge ${tone || ""}">已同步</span>`;
  return item;
}

function emptyNode() {
  return document.getElementById("emptyTemplate").content.firstElementChild.cloneNode(true);
}

function toast(message) {
  const box = document.getElementById("toast");
  box.textContent = message;
  box.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { box.hidden = true; }, 2600);
}

function escapeHtml(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}
