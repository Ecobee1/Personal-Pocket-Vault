const apiText = document.getElementById("api-text");
const fetchBtn = document.getElementById("fetch-btn");
const noteInput = document.getElementById("note-input");
const saveBtn = document.getElementById("save-btn");
const statusMsg = document.getElementById("status-msg");
const vaultList = document.getElementById("vault-list");
const vaultCount = document.getElementById("vault-count");

// Hardcoded Motivational Tasks array
const motivationalTasks = [
  "Take a 5-minute walk outside and feel the breeze. 🍃",
  "Write down three things you are grateful for today. 🙏",
  "Drink a large glass of water and stretch your shoulders. 💧",
  "Message a friend or family member just to say hello. 📱",
  "Take 10 deep, slow breaths right now. 🧘",
  "Listen to your favorite upbeat, feel-good song. 🎵",
  "Declutter your workspace for just 5 minutes. 🧹",
  "Do something kind for yourself today. ☕",
  "Smile in the mirror for 10 seconds. It works! 😊",
  "Take a break from screens and rest your eyes. 👀",
  "Read a chapter of a book or an inspiring article. 📖",
  "Write down one short-term goal to accomplish today. 🎯",
  "Do a quick 5-minute bodyweight workout or stretch. 💪"
];

// Load Vault Notes from LocalStorage
let vaultNotes = JSON.parse(localStorage.getItem("vaultNotes")) || [];

// Render Vault Notes
function renderVault() {
  vaultList.innerHTML = '';
  vaultCount.innerText = vaultNotes.length;

  if (vaultNotes.length === 0) {
    vaultList.innerHTML = '<p class="empty-msg">Your vault is empty. Save a note to begin.</p>';
    return;
  }

  // Sort to show newest first
  const sortedNotes = [...vaultNotes].reverse();

  sortedNotes.forEach(note => {
    const noteEl = document.createElement('div');
    noteEl.className = 'vault-item';

    noteEl.innerHTML = `
      <div class="vault-item-header">
        <span class="note-date">${note.date}</span>
        <button class="btn accent-btn toggle-btn" data-id="${note.id}">OPEN</button>
      </div>
      <div class="note-content hidden" id="note-${note.id}">${escapeHTML(note.text)}</div>
    `;

    vaultList.appendChild(noteEl);
  });
}

// Utility to escape HTML to prevent XSS from manual entries
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g,
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// Event Delegation for Toggle Buttons in Vault
vaultList.addEventListener('click', (e) => {
  if (e.target.classList.contains('toggle-btn')) {
    const id = e.target.dataset.id;
    const contentEl = document.getElementById(`note-${id}`);

    if (contentEl.classList.contains('hidden')) {
      contentEl.classList.remove('hidden');
      e.target.innerText = 'CLOSE';
      e.target.style.background = 'rgba(239, 68, 68, 0.2)'; // slight red tint for close
      e.target.style.color = '#fca5a5';
      e.target.style.borderColor = 'rgba(239, 68, 68, 0.5)';
    } else {
      contentEl.classList.add('hidden');
      e.target.innerText = 'OPEN';
      e.target.style.background = '';
      e.target.style.color = '';
      e.target.style.borderColor = '';
    }
  }
});


// Generate Motivational Task
async function getDailyTask() {
  // Loading state
  apiText.innerHTML = `<span class="pulse-text">Tapping into the grid...</span>`;
  fetchBtn.disabled = true;
  fetchBtn.style.opacity = '0.7';
  fetchBtn.style.cursor = 'not-allowed';

  // Add artificial delay for aesthetic effect
  await new Promise(resolve => setTimeout(resolve, 600));

  // Pick random task
  const randomTask = motivationalTasks[Math.floor(Math.random() * motivationalTasks.length)];

  // Animate typing effect for the result
  apiText.innerText = "";
  typeWriter("Insight: " + randomTask, apiText, 0, () => {
    fetchBtn.disabled = false;
    fetchBtn.style.opacity = '1';
    fetchBtn.style.cursor = 'pointer';
  });
}

// Typewriter effect function
function typeWriter(text, element, i, callback) {
  if (i < text.length) {
    element.innerHTML += text.charAt(i);
    setTimeout(() => typeWriter(text, element, i + 1, callback), 25);
  } else if (callback) {
    callback();
  }
}

// Save to LocalStorage Vault
function saveNote() {
  const content = noteInput.value.trim();

  if (!content) {
    statusMsg.innerText = "Error: Note is empty!";
    statusMsg.className = "status-indicator status-error show";
    statusMsg.style.color = "#ef4444";
    setTimeout(() => statusMsg.classList.remove("show"), 2000);
    return;
  }

  // Add note to array
  const newNote = {
    id: Date.now(),
    text: content,
    date: new Date().toLocaleString()
  };

  vaultNotes.push(newNote);
  localStorage.setItem("vaultNotes", JSON.stringify(vaultNotes));

  // Clear textbox
  noteInput.value = '';

  // Visual feedback on button
  saveBtn.style.transform = 'scale(0.95)';
  setTimeout(() => saveBtn.style.transform = '', 150);

  // Visual feedback on status text
  statusMsg.style.color = ""; // reset to css default
  statusMsg.innerText = "Vault Secured ✓";
  statusMsg.className = "status-indicator status-success show";

  // Clear the status message after 3 seconds
  setTimeout(() => statusMsg.classList.remove("show"), 3000);

  // Re-render the vault
  renderVault();
}

// Event Listeners
fetchBtn.addEventListener("click", getDailyTask);
saveBtn.addEventListener("click", saveNote);

// Initialize
window.addEventListener('DOMContentLoaded', () => {
  renderVault(); // init vault
  setTimeout(getDailyTask, 500); // 500ms delay to let entrance animations finish
});
