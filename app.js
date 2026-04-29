const storageKey = "devpulse-club-data";
const authKey = "devpulse-club-auth";

const defaultData = {
  admins: [
    {
      name: "Aarav Sharma",
      role: "Club Lead",
      bio: "Coordinates the club roadmap, community partnerships, and flagship sessions.",
      email: "admin@becclub.dev",
      password: "admin123"
    },
    {
      name: "Priya Nair",
      role: "Attendance Admin",
      bio: "Tracks attendance data, member engagement, and reporting across each session.",
      email: "priya@becclub.dev",
      password: "admin123"
    },
    {
      name: "Rohan Mehta",
      role: "Tech Mentor",
      bio: "Leads technical workshops and supports project-based learning for members.",
      email: "rohan@becclub.dev",
      password: "admin123"
    }
  ],
  students: [
    { id: 1, name: "Ishita Rao", track: "Frontend", attendance: 96, status: "Present", email: "ishita@becclub.dev", password: "student123" },
    { id: 2, name: "Kabir Khan", track: "AI/ML", attendance: 89, status: "Late", email: "kabir@becclub.dev", password: "student123" },
    { id: 3, name: "Sneha Patel", track: "Full Stack", attendance: 93, status: "Present", email: "sneha@becclub.dev", password: "student123" },
    { id: 4, name: "Aditya Roy", track: "DSA", attendance: 81, status: "Absent", email: "aditya@becclub.dev", password: "student123" }
  ],
  sessions: [
    {
      id: 1,
      title: "Web Systems Kickoff",
      date: "2026-05-02",
      mentor: "Aarav Sharma",
      track: "Full Club",
      summary: "An onboarding sprint covering tools, club expectations, and collaborative project flow."
    },
    {
      id: 2,
      title: "React UI Engineering",
      date: "2026-05-09",
      mentor: "Priya Nair",
      track: "Frontend",
      summary: "A build-focused session on component architecture, layout systems, and clean UI composition."
    }
  ],
  overviews: [
    {
      id: 1,
      title: "Spring Launch Session",
      date: "2026-04-20",
      overview: "Members aligned on the semester project themes, formed working squads, and demoed their starter concepts.",
      images: []
    }
  ]
};

function loadData() {
  const raw = localStorage.getItem(storageKey);
  if (!raw) {
    localStorage.setItem(storageKey, JSON.stringify(defaultData));
    return JSON.parse(JSON.stringify(defaultData));
  }

  try {
    const parsed = JSON.parse(raw);
    return {
      admins: parsed.admins || defaultData.admins,
      students: parsed.students || defaultData.students,
      sessions: parsed.sessions || defaultData.sessions,
      overviews: parsed.overviews || defaultData.overviews
    };
  } catch (error) {
    localStorage.setItem(storageKey, JSON.stringify(defaultData));
    return JSON.parse(JSON.stringify(defaultData));
  }
}

function saveData(data) {
  localStorage.setItem(storageKey, JSON.stringify(data));
}

function getAuth() {
  const raw = localStorage.getItem(authKey);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function setAuth(payload) {
  localStorage.setItem(authKey, JSON.stringify(payload));
}

function clearAuth() {
  localStorage.removeItem(authKey);
}

function requireRole(role) {
  const auth = getAuth();
  if (!auth || auth.role !== role) {
    window.location.href = "signin.html";
    return false;
  }
  return true;
}

function statusClass(status) {
  return status.toLowerCase();
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function computeMetrics(data) {
  const totalStudents = data.students.length;
  const attendanceRate = totalStudents
    ? Math.round(data.students.reduce((sum, student) => sum + Number(student.attendance), 0) / totalStudents)
    : 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingSessions = data.sessions.filter((session) => new Date(`${session.date}T00:00:00`) >= today).length;
  const sortedOverviews = [...data.overviews].sort((a, b) => new Date(b.date) - new Date(a.date));
  return {
    totalStudents,
    attendanceRate,
    upcomingSessions,
    latestSession: sortedOverviews[0]?.title || "No updates yet"
  };
}

function renderHomePage(data) {
  const attendanceTable = document.getElementById("attendance-table");
  const adminGrid = document.getElementById("admin-grid");
  const upcomingList = document.getElementById("upcoming-list");
  const calendarGrid = document.getElementById("calendar-grid");

  if (!attendanceTable || !adminGrid || !upcomingList || !calendarGrid) {
    return;
  }

  attendanceTable.innerHTML = data.students.map((student) => `
    <tr>
      <td>${student.name}</td>
      <td>${student.track}</td>
      <td>${student.attendance}%</td>
      <td><span class="status ${statusClass(student.status)}">${student.status}</span></td>
    </tr>
  `).join("");

  adminGrid.innerHTML = data.admins.map((admin) => `
    <article class="admin-card">
      <strong>${admin.name}</strong>
      <span class="pill">${admin.role}</span>
      <p>${admin.bio}</p>
    </article>
  `).join("");

  const metrics = computeMetrics(data);
  document.getElementById("metric-students").textContent = metrics.totalStudents;
  document.getElementById("metric-rate").textContent = `${metrics.attendanceRate}%`;
  document.getElementById("metric-upcoming").textContent = metrics.upcomingSessions;
  document.getElementById("metric-latest").textContent = metrics.latestSession;

  const sortedSessions = [...data.sessions].sort((a, b) => new Date(a.date) - new Date(b.date));
  upcomingList.innerHTML = sortedSessions.map((session) => `
    <article class="session-item">
      <strong>${session.title}</strong>
      <div class="session-meta">
        <span>${formatDate(session.date)}</span>
        <span>${session.mentor}</span>
        <span>${session.track}</span>
      </div>
      <p>${session.summary}</p>
    </article>
  `).join("");

  renderCalendar(sortedSessions);
}

function renderCalendar(sessions) {
  const calendarGrid = document.getElementById("calendar-grid");
  const calendarMonth = document.getElementById("calendar-month");
  if (!calendarGrid || !calendarMonth) {
    return;
  }

  const baseDate = sessions[0] ? new Date(`${sessions[0].date}T00:00:00`) : new Date();
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const monthLabel = baseDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  calendarMonth.textContent = monthLabel;

  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const sessionMap = new Map(
    sessions
      .filter((session) => {
        const date = new Date(`${session.date}T00:00:00`);
        return date.getFullYear() === year && date.getMonth() === month;
      })
      .map((session) => [new Date(`${session.date}T00:00:00`).getDate(), session])
  );

  const cells = [];
  labels.forEach((label) => {
    cells.push(`<div class="day-label">${label}</div>`);
  });

  for (let i = 0; i < firstDay; i += 1) {
    cells.push('<div class="day-cell"></div>');
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const session = sessionMap.get(day);
    cells.push(`
      <div class="day-cell ${session ? "has-session" : ""}">
        <strong>${day}</strong>
        ${session ? `<div class="day-chip"></div><small>${session.title}</small>` : ""}
      </div>
    `);
  }

  calendarGrid.innerHTML = cells.join("");
}

function renderSessionPage(data) {
  const overviewList = document.getElementById("session-overview-list");
  const gallery = document.getElementById("session-gallery");
  if (!overviewList || !gallery) {
    return;
  }

  const overviews = [...data.overviews].sort((a, b) => new Date(b.date) - new Date(a.date));
  overviewList.innerHTML = overviews.map((item) => `
    <article class="session-item">
      <strong>${item.title}</strong>
      <div class="session-meta">
        <span>${formatDate(item.date)}</span>
        <span>${item.images.length} image${item.images.length === 1 ? "" : "s"}</span>
      </div>
      <p>${item.overview}</p>
    </article>
  `).join("");

  const imageCards = overviews.flatMap((item) => item.images.map((src, index) => `
    <article class="gallery-card">
      <img src="${src}" alt="${item.title} image ${index + 1}">
      <strong>${item.title}</strong>
      <span>${formatDate(item.date)}</span>
    </article>
  `));

  gallery.innerHTML = imageCards.length ? imageCards.join("") : `
    <article class="gallery-card">
      <strong>No uploaded images yet</strong>
      <span>Publish a session overview from the admin portal to populate this gallery.</span>
    </article>
  `;
}

function renderAdminPage(data) {
  if (!requireRole("admin")) {
    return;
  }

  const studentList = document.getElementById("admin-student-list");
  const studentForm = document.getElementById("student-form");
  const sessionForm = document.getElementById("session-form");
  const overviewForm = document.getElementById("overview-form");

  if (!studentList || !studentForm || !sessionForm || !overviewForm) {
    return;
  }

  function refreshStudentList() {
    studentList.innerHTML = data.students.map((student) => `
      <article class="roster-item">
        <div>
          <strong>${student.name}</strong>
          <p>${student.track} | ${student.attendance}% attendance | ${student.status}</p>
        </div>
        <div class="roster-actions">
          <button class="small-button" data-action="toggle" data-id="${student.id}">Cycle Status</button>
          <button class="small-button danger" data-action="remove" data-id="${student.id}">Remove</button>
        </div>
      </article>
    `).join("");
  }

  refreshStudentList();

  studentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(studentForm);
    data.students.unshift({
      id: Date.now(),
      name: String(formData.get("name")).trim(),
      track: String(formData.get("track")).trim(),
      attendance: Number(formData.get("attendance")),
      status: String(formData.get("status"))
    });
    saveData(data);
    studentForm.reset();
    refreshStudentList();
  });

  studentList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }
    const id = Number(button.dataset.id);
    const student = data.students.find((item) => item.id === id);
    if (!student) {
      return;
    }

    if (button.dataset.action === "remove") {
      data.students = data.students.filter((item) => item.id !== id);
    }

    if (button.dataset.action === "toggle") {
      const order = ["Present", "Late", "Absent"];
      student.status = order[(order.indexOf(student.status) + 1) % order.length];
    }

    saveData(data);
    refreshStudentList();
  });

  sessionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(sessionForm);
    data.sessions.push({
      id: Date.now(),
      title: String(formData.get("title")).trim(),
      date: String(formData.get("date")),
      mentor: String(formData.get("mentor")).trim(),
      track: String(formData.get("track")).trim(),
      summary: String(formData.get("summary")).trim()
    });
    saveData(data);
    sessionForm.reset();
    alert("Session scheduled successfully.");
  });

  overviewForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(overviewForm);
    const files = Array.from(overviewForm.querySelector('input[name="images"]').files || []);
    const images = await Promise.all(files.map(fileToDataUrl));
    data.overviews.unshift({
      id: Date.now(),
      title: String(formData.get("title")).trim(),
      date: String(formData.get("date")),
      overview: String(formData.get("overview")).trim(),
      images
    });
    saveData(data);
    overviewForm.reset();
    alert("Session overview published.");
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function initTiltCards() {
  const cards = document.querySelectorAll(".tilt-card");
  if (!cards.length) {
    return;
  }

  cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const offsetX = (event.clientX - rect.left) / rect.width;
      const offsetY = (event.clientY - rect.top) / rect.height;
      const rotateY = (offsetX - 0.5) * 12;
      const rotateX = (0.5 - offsetY) * 10;
      card.style.setProperty("--tilt-x", `${rotateX}deg`);
      card.style.setProperty("--tilt-y", `${rotateY}deg`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    });
  });
}

function renderSigninPage(data) {
  const switchWrap = document.getElementById("auth-switch");
  const adminForm = document.getElementById("admin-login-form");
  const studentForm = document.getElementById("student-login-form");
  const message = document.getElementById("signin-message");

  if (!switchWrap || !adminForm || !studentForm || !message) {
    return;
  }

  const auth = getAuth();
  if (auth?.role === "admin") {
    message.textContent = `Signed in as ${auth.name}. You can open the admin portal now.`;
  }

  if (auth?.role === "student") {
    message.textContent = `Signed in as ${auth.name}. Your student access is active.`;
  }

  switchWrap.addEventListener("click", (event) => {
    const button = event.target.closest(".auth-tab");
    if (!button) {
      return;
    }

    switchWrap.querySelectorAll(".auth-tab").forEach((tab) => tab.classList.remove("active"));
    button.classList.add("active");
    const isAdmin = button.dataset.role === "admin";
    adminForm.classList.toggle("hidden", !isAdmin);
    studentForm.classList.toggle("hidden", isAdmin);
    message.textContent = "";
  });

  adminForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(adminForm);
    const email = String(formData.get("email")).trim().toLowerCase();
    const password = String(formData.get("password"));
    const admin = data.admins.find((item) => item.email.toLowerCase() === email && item.password === password);

    if (!admin) {
      message.textContent = "Admin credentials not recognized.";
      return;
    }

    setAuth({ role: "admin", name: admin.name, email: admin.email });
    message.textContent = `Welcome back, ${admin.name}. Redirecting to the admin portal...`;
    window.setTimeout(() => {
      window.location.href = "admin.html";
    }, 700);
  });

  studentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(studentForm);
    const email = String(formData.get("email")).trim().toLowerCase();
    const password = String(formData.get("password"));
    const student = data.students.find((item) => item.email.toLowerCase() === email && item.password === password);

    if (!student) {
      message.textContent = "Student credentials not recognized.";
      return;
    }

    setAuth({ role: "student", name: student.name, email: student.email });
    message.textContent = `Welcome, ${student.name}. Redirecting to the dashboard...`;
    window.setTimeout(() => {
      window.location.href = "index.html";
    }, 700);
  });
}

function init() {
  const data = loadData();
  const page = document.body.dataset.page;
  initTiltCards();

  if (page === "home") {
    renderHomePage(data);
  }

  if (page === "session") {
    renderSessionPage(data);
  }

  if (page === "admin") {
    renderAdminPage(data);
  }

  if (page === "signin") {
    renderSigninPage(data);
  }
}

init();
