const org = {
  GeneralManager: {
    name: "總經理",
    departments: {
      "業務部": ["業務課", "行銷課"],
      "工程研發部": ["設計課", "工程課"],
      "廠務部": ["生產課", "資材課", "生管課"],
      "管理部": ["品管課", "庶務課", "財會課"],
    },
  },
};

const managerAccounts = {
  gm: { password: "1234", scope: "all", displayName: "總經理" },
  sales_mgr: { password: "1234", scope: "業務部", displayName: "業務部主管" },
  rd_mgr: { password: "1234", scope: "工程研發部", displayName: "工程研發部主管" },
  factory_mgr: { password: "1234", scope: "廠務部", displayName: "廠務部主管" },
  admin_mgr: { password: "1234", scope: "管理部", displayName: "管理部主管" },
};

const members = {
  "業務課": ["王業務", "陳開發"],
  "行銷課": ["李行銷", "趙社群"],
  "設計課": ["周設計", "高機構"],
  "工程課": ["鄭工程", "林系統"],
  "生產課": ["郭生產", "黃製程"],
  "資材課": ["何採購", "蘇資材"],
  "生管課": ["吳生管", "張排程"],
  "品管課": ["許品管", "楊稽核"],
  "庶務課": ["潘庶務", "盧行政"],
  "財會課": ["孫財會", "彭會計"],
};

const STORAGE_KEY = "cochief-okr-db";
let currentUser = null;
let db = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

const yearSelect = document.getElementById("yearSelect");
const deptSelect = document.getElementById("deptSelect");
const employeeSelect = document.getElementById("employeeSelect");
const objectiveContainer = document.getElementById("objectiveContainer");
const checkpointTableBody = document.getElementById("checkpointTableBody");

const thisYear = new Date().getFullYear();
for (let y = 2026; y <= thisYear + 6; y += 1) {
  const opt = document.createElement("option");
  opt.value = String(y);
  opt.textContent = String(y);
  yearSelect.appendChild(opt);
}
yearSelect.value = String(Math.max(2026, thisYear));

function saveDb() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function managerDepartments(scope) {
  if (scope === "all") return Object.keys(org.GeneralManager.departments);
  return [scope];
}

function renderOrgTree() {
  const tree = document.getElementById("orgTree");
  tree.innerHTML = "";
  for (const [dept, teams] of Object.entries(org.GeneralManager.departments)) {
    const li = document.createElement("li");
    li.textContent = `${dept}：${teams.join("、")}`;
    tree.appendChild(li);
  }
}

function fillDeptOptions() {
  deptSelect.innerHTML = "";
  const depts = managerDepartments(currentUser.scope);
  depts.forEach((dept) => {
    const opt = document.createElement("option");
    opt.value = dept;
    opt.textContent = dept;
    deptSelect.appendChild(opt);
  });
  fillEmployeeOptions();
}

function fillEmployeeOptions() {
  employeeSelect.innerHTML = "";
  const dept = deptSelect.value;
  const teamNames = org.GeneralManager.departments[dept] || [];
  teamNames.forEach((team) => {
    (members[team] || []).forEach((person) => {
      const opt = document.createElement("option");
      opt.value = `${team}|${person}`;
      opt.textContent = `${person}（${team}）`;
      employeeSelect.appendChild(opt);
    });
  });
  renderObjectives();
  renderCheckpoints();
}

function currentKey() {
  const year = yearSelect.value;
  const employeeToken = employeeSelect.value;
  return `${year}__${employeeToken}`;
}

function defaultObjectives() {
  return Array.from({ length: 5 }, (_, i) => ({
    id: `O${i + 1}`,
    objective: "",
    keyResults: "",
    weight: 20,
  }));
}

function loadEntry() {
  const key = currentKey();
  if (!db[key]) {
    const [team, employee] = employeeSelect.value.split("|");
    db[key] = {
      year: yearSelect.value,
      team,
      employee,
      objectives: defaultObjectives(),
      checkpoints: { mid: { rate: 0, comment: "" }, end: { rate: 0, comment: "" } },
    };
  }
  return db[key];
}

function renderObjectives() {
  objectiveContainer.innerHTML = "";
  if (!employeeSelect.value) return;
  const entry = loadEntry();

  entry.objectives.forEach((obj, idx) => {
    const wrapper = document.createElement("div");
    wrapper.className = "objective";
    wrapper.innerHTML = `
      <h4>${obj.id}</h4>
      <label>Objective
        <input data-field="objective" data-index="${idx}" value="${obj.objective}" />
      </label>
      <label>Key Results（可量化結果）
        <textarea data-field="keyResults" data-index="${idx}" rows="2">${obj.keyResults}</textarea>
      </label>
      <label>權重（%）
        <input data-field="weight" data-index="${idx}" type="number" min="0" max="100" value="${obj.weight}" />
      </label>
    `;
    objectiveContainer.appendChild(wrapper);
  });
}

function collectObjectivesFromForm() {
  const entry = loadEntry();
  const inputs = objectiveContainer.querySelectorAll("input, textarea");
  inputs.forEach((el) => {
    const idx = Number(el.dataset.index);
    const field = el.dataset.field;
    if (!field) return;
    entry.objectives[idx][field] = field === "weight" ? Number(el.value || 0) : el.value.trim();
  });

  entry.objectives = entry.objectives.filter(
    (o, i) => i === 0 || o.objective || o.keyResults || o.weight !== 20,
  );

  if (entry.objectives.length === 0) entry.objectives = [defaultObjectives()[0]];
}

function renderCheckpoints() {
  checkpointTableBody.innerHTML = "";
  Object.values(db)
    .sort((a, b) => Number(a.year) - Number(b.year))
    .forEach((entry) => {
      ["mid", "end"].forEach((cp) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${entry.year}</td>
          <td>${entry.employee}</td>
          <td>${cp === "mid" ? "年中" : "年底"}</td>
          <td>${entry.checkpoints[cp].rate}%</td>
          <td>${entry.checkpoints[cp].comment}</td>
        `;
        checkpointTableBody.appendChild(tr);
      });
    });
}

function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const account = managerAccounts[username];
  const hint = document.getElementById("loginHint");

  if (!account || account.password !== password) {
    hint.textContent = "登入失敗，請確認帳密（示範帳號: gm / sales_mgr / rd_mgr 等，密碼皆為 1234）";
    return;
  }

  currentUser = account;
  document.getElementById("dashboard").classList.remove("hidden");
  document.querySelector(".login-card").classList.add("hidden");
  document.getElementById("currentManager").textContent = `登入者：${account.displayName}，管理範圍：${account.scope === "all" ? "全公司" : account.scope}`;
  fillDeptOptions();
  renderOrgTree();
  hint.textContent = "";
}

document.getElementById("loginBtn").addEventListener("click", login);
document.getElementById("logoutBtn").addEventListener("click", () => {
  currentUser = null;
  document.getElementById("dashboard").classList.add("hidden");
  document.querySelector(".login-card").classList.remove("hidden");
});

document.getElementById("saveOkrBtn").addEventListener("click", () => {
  if (!employeeSelect.value) return;
  collectObjectivesFromForm();
  saveDb();
  document.getElementById("saveHint").textContent = `已儲存 ${yearSelect.value} 年 OKR。`;
  renderObjectives();
});

document.getElementById("saveCheckpointBtn").addEventListener("click", () => {
  const entry = loadEntry();
  const checkpoint = document.getElementById("checkpointSelect").value;
  const rate = Number(document.getElementById("achievementInput").value || 0);
  const comment = document.getElementById("commentInput").value.trim();

  entry.checkpoints[checkpoint] = { rate, comment };
  saveDb();
  renderCheckpoints();
});

yearSelect.addEventListener("change", () => {
  renderObjectives();
  renderCheckpoints();
});
deptSelect.addEventListener("change", fillEmployeeOptions);
employeeSelect.addEventListener("change", () => {
  renderObjectives();
  renderCheckpoints();
});
