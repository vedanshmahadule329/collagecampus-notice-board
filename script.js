const initialNotices = [{
        id: 1,
        title: "Semester Examination Schedule Released",
        desc: "The examination timetable for the upcoming semester is now available. Students are advised to check their respective schedules.",
        category: "Important",
        date: "2026-12-05"
    },
    {
        id: 2,
        title: "Annual Tech Fest 2026",
        desc: "Get ready for an exciting tech fest featuring coding competitions, robotics, project exhibitions and exciting prizes.",
        category: "Events",
        date: "2026-12-10"
    },
    {
        id: 3,
        title: "Assignment Submission Reminder",
        desc: "All students must submit their pending assignments to the respective faculty members before the deadline.",
        category: "Academic",
        date: "2026-12-03"
    },
    {
        id: 4,
        title: "Library Timing Update",
        desc: "The central library will remain open until 8 PM during examination preparation week.",
        category: "General",
        date: "2026-12-02"
    },
    {
        id: 5,
        title: "Hackathon Registration Open",
        desc: "Registration is now open for the 24-hour inter-college hackathon. Build innovative solutions and showcase your skills.",
        category: "Events",
        date: "2026-12-15"
    }
];

let notices = JSON.parse(localStorage.getItem("campusNotices")) || initialNotices;
let currentFilter = "All";

const $ = id => document.getElementById(id);

function save() {
    localStorage.setItem("campusNotices", JSON.stringify(notices));
}

function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

function render() {
    const search = $("search").value.toLowerCase();

    const filtered = notices.filter(n =>
        (currentFilter === "All" || n.category === currentFilter) &&
        (n.title.toLowerCase().includes(search) ||
            n.desc.toLowerCase().includes(search))
    );

    $("total").textContent = notices.length;

    $("eventsCount").textContent =
        notices.filter(n => n.category === "Events").length;

    $("important").textContent =
        notices.filter(n => n.category === "Important").length;

    const list = $("noticeList");
    list.innerHTML = "";

    if (!filtered.length) {
        list.innerHTML = '<div class="empty">No announcements found 🔍</div>';
    }

    filtered.forEach(n => {
        const tag = n.category === "Important" ?
            "red" :
            n.category === "Events" ? "green" : "";

        list.innerHTML += `
      <article class="notice">
        <div class="notice-top">
          <span class="tag ${tag}">${escapeHTML(n.category)}</span>
          <span style="font-size:10px;color:var(--muted)">● Published</span>
        </div>

        <h3>${escapeHTML(n.title)}</h3>
        <p>${escapeHTML(n.desc)}</p>

        <div class="meta">
          <span>📅 ${escapeHTML(n.date || "Date not specified")}</span>
          <button class="delete-btn" data-delete="${n.id}">
            Delete ✕
          </button>
        </div>
      </article>
    `;
    });

    const events = notices.filter(n => n.category === "Events");

    $("eventList").innerHTML = events.length ?
        events.map(e => `
      <div class="event">
        <div class="event-date">📅 ${escapeHTML(e.date || "Date TBA")}</div>
        <h4>${escapeHTML(e.title)}</h4>
        <p>${escapeHTML(e.desc)}</p>
      </div>
    `).join("") :
        '<p class="empty">No upcoming events listed.</p>';
}

function setFilter(category) {
    currentFilter = category;

    document.querySelectorAll(".filter").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.filter === category);
    });

    render();
}

function openModal() {
    $("modal").style.display = "flex";
}

function closeModal() {
    $("modal").style.display = "none";
}

function addNotice() {
    const title = $("title").value.trim();
    const desc = $("description").value.trim();
    const category = $("category").value;
    const date = $("date").value;

    if (!title || !desc) {
        alert("Please enter notice title and description!");
        return;
    }

    notices.unshift({
        id: Date.now(),
        title,
        desc,
        category,
        date
    });

    save();

    $("title").value = "";
    $("description").value = "";
    $("date").value = "";

    closeModal();
    setFilter("All");
}

function deleteNotice(id) {
    if (confirm("Are you sure you want to delete this notice?")) {
        notices = notices.filter(n => n.id !== id);
        save();
        render();
    }
}

function toggleTheme() {
    document.body.classList.toggle("dark");

    localStorage.setItem(
        "campusTheme",
        document.body.classList.contains("dark") ? "dark" : "light"
    );
}

// Event listeners

$("search").addEventListener("input", render);

$("addBtn").addEventListener("click", openModal);
$("newNotice").addEventListener("click", openModal);

$("closeModal").addEventListener("click", closeModal);
$("cancelBtn").addEventListener("click", closeModal);

$("publishBtn").addEventListener("click", addNotice);

$("themeBtn").addEventListener("click", toggleTheme);
$("themeTop").addEventListener("click", toggleTheme);

document.querySelectorAll("[data-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
        setFilter(btn.dataset.filter);

        document.querySelectorAll(".nav").forEach(n => {
            n.classList.toggle("active", n === btn);
        });
    });
});

$("noticeList").addEventListener("click", e => {
    const button = e.target.closest("[data-delete]");

    if (button) {
        deleteNotice(Number(button.dataset.delete));
    }
});

// Restore theme
if (localStorage.getItem("campusTheme") === "dark") {
    document.body.classList.add("dark");
}

render();