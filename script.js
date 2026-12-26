// All sites on the same github.io address share localStorage,
// so this key has a clear name of its own.
const STORAGE_KEY = "notes-app.notes";

const form = document.getElementById("note-form");
const textBox = document.getElementById("note-text");
const list = document.getElementById("note-list");
const emptyMessage = document.getElementById("empty-message");
const errorMessage = document.getElementById("error-message");
const offlineMessage = document.getElementById("offline-message");

// Returns the saved notes, newest first. Throws if they cannot be read.
function loadNotes() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) return [];

  const notes = JSON.parse(saved);
  if (!Array.isArray(notes) || !notes.every((note) => typeof note === "string")) {
    throw new Error("The saved notes have an unexpected format.");
  }
  return notes;
}

function showNotes(notes) {
  const items = notes.map((note) => {
    const item = document.createElement("li");
    item.textContent = note; // Plain text, never HTML.
    return item;
  });
  list.replaceChildren(...items);
  emptyMessage.hidden = notes.length > 0;
}

function showError(text) {
  errorMessage.textContent = text;
  errorMessage.hidden = text === "";
}

function readAndShowNotes() {
  try {
    showNotes(loadNotes());
    showError("");
  } catch {
    showError("Your saved notes could not be read. They have not been changed.");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = textBox.value.trim();
  if (text === "") return;

  let notes;
  try {
    // Read again first, in case another tab added a note.
    notes = [text, ...loadNotes()];
  } catch {
    showError("Your saved notes could not be read, so this note was not saved.");
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    showError("This note could not be saved. Your text is still in the box.");
    return;
  }

  showNotes(notes);
  showError("");
  textBox.value = "";
  textBox.focus();
});

// Keep the list up to date when another tab adds a note.
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY || event.key === null) readAndShowNotes();
});

function updateOfflineMessage() {
  offlineMessage.hidden = navigator.onLine;
}

window.addEventListener("online", updateOfflineMessage);
window.addEventListener("offline", updateOfflineMessage);

updateOfflineMessage();
readAndShowNotes();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.error("The site could not be set up for offline use:", error);
  });
}
