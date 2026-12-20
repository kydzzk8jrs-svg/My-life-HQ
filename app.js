const STORE_KEY = "my-life-hq-v1";
const PHOTO_DB = "my-life-hq-photos";
const PHOTO_STORE = "photos";
const HOME_SECTIONS = ["welcome", "stats", "tasks", "upcoming", "quote", "goals", "folders"];
const defaults = {
  tasks: [],
  goals: [],
  entries: [],
  folders: [],
  intention: "",
  planner: [],
  photos: [],
  homeOrder: HOME_SECTIONS,
  darkMode: false
};
let data = { ...defaults, ...JSON.parse(localStorage.getItem(STORE_KEY) || "{}") };
data.homeOrder = Array.isArray(data.homeOrder)
  ? [...new Set(data.homeOrder.filter(id => HOME_SECTIONS.includes(id)))]
  : [];
HOME_SECTIONS.forEach(id => {
  if (!data.homeOrder.includes(id)) data.homeOrder.push(id);
});
const $ = id => document.getElementById(id);
const photoUrls = new Map();
let photoDbPromise;

function save() {
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
  render();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
}

function openPhotoDb() {
  if (!("indexedDB" in window)) {
    return Promise.reject(new Error("Photo storage is not available in this browser."));
  }
  if (!photoDbPromise) {
    photoDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(PHOTO_DB, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(PHOTO_STORE, { keyPath: "id" });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open photo storage."));
    });
  }
  return photoDbPromise;
}

async function savePhotoBlob(id, blob) {
  const db = await openPhotoDb();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(PHOTO_STORE, "readwrite");
    transaction.objectStore(PHOTO_STORE).put({ id, blob });
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("Could not save this photo."));
    transaction.onabort = () => reject(transaction.error || new Error("Photo saving was cancelled."));
  });
}

async function getPhotoBlob(id) {
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(PHOTO_STORE, "readonly").objectStore(PHOTO_STORE).get(id);
    request.onsuccess = () => resolve(request.result?.blob || null);
    request.onerror = () => reject(request.error || new Error("Could not load this photo."));
  });
}

async function deletePhotoBlob(id) {
  const db = await openPhotoDb();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(PHOTO_STORE, "readwrite");
    transaction.objectStore(PHOTO_STORE).delete(id);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("Could not delete this photo."));
    transaction.onabort = () => reject(transaction.error || new Error("Photo deletion was cancelled."));
  });
}

function makeItem(text, action, done = false, item) {
  const li = document.createElement("li");
  if (done) li.classList.add("done");
  li.innerHTML = `<span class="item-text">${escapeHTML(text)}</span><button class="item-action" aria-label="${action === "task" ? (done ? "Mark incomplete" : "Mark complete") : "Delete"}">${action === "task" ? (done ? "↶" : "✓") : "×"}</button>`;
  li.querySelector("button").addEventListener("click", () => {
    if (action === "task") item.done = !item.done;
    else data.goals = data.goals.filter(goal => goal !== item);
    save();
  });
  return li;
}

function applyHomeOrder() {
  const dashboard = $("home-dashboard");
  data.homeOrder.forEach(id => {
    const section = dashboard.querySelector(`[data-home-section="${id}"]`);
    if (section) dashboard.append(section);
  });
}

async function renderPhotos() {
  const gallery = $("photo-gallery");
  const empty = $("photo-empty");
  for (const url of photoUrls.values()) URL.revokeObjectURL(url);
  photoUrls.clear();
  gallery.replaceChildren();
  empty.hidden = data.photos.length > 0;
  for (const photo of data.photos) {
    const card = document.createElement("article");
    card.className = "photo-card";
    const image = document.createElement("img");
    image.alt = photo.name;
    image.loading = "lazy";
    const caption = document.createElement("div");
    caption.className = "photo-caption";
    const name = document.createElement("span");
    name.textContent = photo.name;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "item-action";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Remove ${photo.name}`);
    remove.addEventListener("click", async () => {
      try {
        await deletePhotoBlob(photo.id);
        data.photos = data.photos.filter(item => item.id !== photo.id);
        save();
      } catch (error) {
        $("photo-status").textContent = error.message;
      }
    });
    try {
      const blob = await getPhotoBlob(photo.id);
      if (!blob) throw new Error("The image file could not be found in this browser.");
      const url = URL.createObjectURL(blob);
      photoUrls.set(photo.id, url);
      image.src = url;
    } catch (error) {
      image.alt = `${photo.name} is unavailable`;
      image.classList.add("photo-missing");
      $("photo-status").textContent = error.message;
    }
    caption.append(name, remove);
    card.append(image, caption);
    gallery.append(card);
  }
}

function render() {
  $("task-count").textContent = data.tasks.filter(task => !task.done).length;
  $("goal-count").textContent = data.goals.length;
  $("entry-count").textContent = data.entries.length;

  $("task-list").replaceChildren();
  data.tasks.slice(0, 5).forEach(task => $("task-list").append(makeItem(task.text, "task", task.done, task)));

  $("upcoming-list").replaceChildren();
  const upcoming = [...data.planner].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  upcoming.forEach(item => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="upcoming-tag">Task</span><span class="item-text">${escapeHTML(item.text)}</span><small>${escapeHTML(formatDate(item.date))}</small>`;
    $("upcoming-list").append(li);
  });
  if (!upcoming.length) $("upcoming-list").innerHTML = '<li class="empty-list">Your plans will show up here.</li>';

  $("planner-list").replaceChildren();
  data.planner.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="item-text">${escapeHTML(item.text)} <small>· ${escapeHTML(formatDate(item.date))}</small></span><button class="item-action" aria-label="Delete reminder">×</button>`;
    li.querySelector("button").onclick = () => {
      data.planner.splice(index, 1);
      save();
    };
    $("planner-list").append(li);
  });

  $("goal-list").replaceChildren();
  data.goals.forEach(goal => $("goal-list").append(makeItem(goal, "goal", false, goal)));
  $("home-goal-preview").textContent = data.goals[0] || "Your next little dream starts here.";
  $("home-folder-preview").textContent = data.folders.slice(0, 3).map(folder => typeof folder === "string" ? folder : folder.name).join(" · ") || "Make a folder for the things you love.";

  $("journal-list").replaceChildren();
  data.entries.slice().reverse().forEach((entry, index) => {
    const card = document.createElement("article");
    card.className = "journal-card";
    card.innerHTML = `<small>${escapeHTML(entry.date)}</small><h3>${escapeHTML(entry.title)}</h3><p>${escapeHTML(entry.body)}</p><button class="item-action">Delete entry</button>`;
    card.querySelector("button").onclick = () => {
      data.entries.splice(data.entries.length - 1 - index, 1);
      save();
    };
    $("journal-list").append(card);
  });

  $("folder-list").replaceChildren();
  data.folders.forEach((folder, index) => {
    const name = typeof folder === "string" ? folder : folder.name;
    const card = document.createElement("div");
    card.className = "folder-card";
    card.innerHTML = `<span>▤</span>${escapeHTML(name)}<button class="item-action" aria-label="Delete ${escapeHTML(name)}">×</button>`;
    card.querySelector("button").onclick = () => {
      data.folders.splice(index, 1);
      save();
    };
    $("folder-list").append(card);
  });

  $("intention").value = data.intention;
  document.body.classList.toggle("dark", Boolean(data.darkMode));
  applyHomeOrder();
  renderPhotos();
}

function showPage(name) {
  document.querySelectorAll(".page").forEach(page => page.classList.toggle("active", page.id === `page-${name}`));
  document.querySelectorAll(".nav-link").forEach(button => {
    const active = button.dataset.page === name;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const titles = {
    home: "Welcome home", planner: "Your planner", goals: "Goals & dreams",
    journal: "Your journal", folders: "My folders", wellness: "Wellness & reset"
  };
  $("page-title").textContent = titles[name] || "My Life HQ";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-link").forEach(button => button.addEventListener("click", () => showPage(button.dataset.page)));
document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => showPage(button.dataset.go)));
document.querySelectorAll("[data-focus]").forEach(button => button.addEventListener("click", () => {
  const input = $(button.dataset.focus);
  showPage(input.closest(".page").id.replace("page-", ""));
  input.focus({ preventScroll: true });
  input.scrollIntoView({ behavior: "smooth", block: "center" });
}));

$("quick-add").addEventListener("click", () => {
  showPage("planner");
  $("planner-task").focus({ preventScroll: true });
});

$("task-form").addEventListener("submit", event => {
  event.preventDefault();
  data.tasks.push({ text: $("task-input").value.trim(), done: false });
  $("task-input").value = "";
  save();
});

$("planner-form").addEventListener("submit", event => {
  event.preventDefault();
  data.planner.push({ text: $("planner-task").value.trim(), date: $("planner-date").value });
  $("planner-task").value = "";
  save();
});

$("goal-form").addEventListener("submit", event => {
  event.preventDefault();
  data.goals.push($("goal-input").value.trim());
  $("goal-input").value = "";
  save();
});

$("journal-form").addEventListener("submit", event => {
  event.preventDefault();
  data.entries.push({
    title: $("journal-title").value.trim(),
    body: $("journal-text").value.trim(),
    date: new Date().toLocaleDateString()
  });
  $("journal-title").value = "";
  $("journal-text").value = "";
  save();
});

$("folder-form").addEventListener("submit", event => {
  event.preventDefault();
  data.folders.push($("folder-input").value.trim());
  $("folder-input").value = "";
  save();
});

$("save-intention").addEventListener("click", () => {
  data.intention = $("intention").value;
  $("intention-status").textContent = "Saved ♡";
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
});

$("theme-toggle").addEventListener("click", () => {
  data.darkMode = !data.darkMode;
  save();
});

$("photo-input").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  $("photo-status").textContent = "";
  if (!file.type.startsWith("image/")) {
    $("photo-status").textContent = "Please choose an image file.";
    event.target.value = "";
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    $("photo-status").textContent = "Choose an image smaller than 15 MB.";
    event.target.value = "";
    return;
  }
  const photo = { id: crypto.randomUUID(), name: file.name || "Inspiration", createdAt: Date.now() };
  try {
    await savePhotoBlob(photo.id, file);
    data.photos.unshift(photo);
    save();
    $("photo-status").textContent = "Added to your vision board ♡";
  } catch (error) {
    $("photo-status").textContent = `Could not save this image: ${error.message}`;
  } finally {
    event.target.value = "";
  }
});

$("customize-dashboard").addEventListener("click", event => {
  const enabled = document.body.classList.toggle("customizing");
  event.currentTarget.textContent = enabled ? "Done customizing" : "Customize layout";
  event.currentTarget.setAttribute("aria-pressed", String(enabled));
});

$("home-dashboard").addEventListener("click", event => {
  const button = event.target.closest("[data-move]");
  if (!button) return;
  const section = button.closest("[data-home-section]");
  const currentIndex = data.homeOrder.indexOf(section.dataset.homeSection);
  const nextIndex = currentIndex + (button.dataset.move === "up" ? -1 : 1);
  if (nextIndex < 0 || nextIndex >= data.homeOrder.length) return;
  [data.homeOrder[currentIndex], data.homeOrder[nextIndex]] = [data.homeOrder[nextIndex], data.homeOrder[currentIndex]];
  save();
});

const dashboard = $("home-dashboard");
dashboard.addEventListener("dragstart", event => {
  if (!document.body.classList.contains("customizing")) {
    event.preventDefault();
    return;
  }
  const section = event.target.closest("[data-home-section]");
  if (!section) return;
  event.dataTransfer.setData("text/plain", section.dataset.homeSection);
  event.dataTransfer.effectAllowed = "move";
  section.classList.add("dragging");
});
dashboard.addEventListener("dragover", event => {
  if (document.body.classList.contains("customizing") && event.target.closest("[data-home-section]")) event.preventDefault();
});
dashboard.addEventListener("drop", event => {
  if (!document.body.classList.contains("customizing")) return;
  event.preventDefault();
  const draggedId = event.dataTransfer.getData("text/plain");
  const target = event.target.closest("[data-home-section]");
  if (!draggedId || !target || draggedId === target.dataset.homeSection) return;
  const from = data.homeOrder.indexOf(draggedId);
  const to = data.homeOrder.indexOf(target.dataset.homeSection);
  data.homeOrder.splice(to, 0, data.homeOrder.splice(from, 1)[0]);
  save();
});
dashboard.addEventListener("dragend", event => event.target.closest("[data-home-section]")?.classList.remove("dragging"));

const now = new Date();
$("today-date").textContent = now.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
$("today-label").textContent = `${now.toLocaleDateString(undefined, { weekday: "long" }).toUpperCase()} · YOUR LITTLE RIVIERA`;
$("welcome-date").textContent = `${now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })} · A little moment just for you.`;
$("planner-date").value = now.toISOString().slice(0, 10);
render();
