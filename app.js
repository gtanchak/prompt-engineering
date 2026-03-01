(function () {
  "use strict";

  var STORAGE_KEY = "prompt-library";
  var PREVIEW_WORD_LIMIT = 12;

  // ── DOM refs ────────────────────────────────────────────────────────────────
  var form = document.getElementById("prompt-form");
  var titleInput = document.getElementById("prompt-title");
  var contentInput = document.getElementById("prompt-content");
  var titleError = document.getElementById("title-error");
  var contentError = document.getElementById("content-error");
  var grid = document.getElementById("prompt-grid");
  var emptyState = document.getElementById("empty-state");
  var countBadge = document.getElementById("prompt-count");

  // ── Storage helpers ─────────────────────────────────────────────────────────
  function loadPrompts() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (_) {
      return [];
    }
  }

  function savePrompts(prompts) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
  }

  // ── Rendering ───────────────────────────────────────────────────────────────
  function buildPreview(content) {
    var words = content.trim().split(/\s+/);
    if (words.length <= PREVIEW_WORD_LIMIT) return content.trim();
    return words.slice(0, PREVIEW_WORD_LIMIT).join(" ") + "…";
  }

  function createCard(prompt) {
    var card = document.createElement("article");
    card.className = "prompt-card";
    card.dataset.id = prompt.id;

    var title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = prompt.title;

    var preview = document.createElement("p");
    preview.className = "card-preview";
    preview.textContent = buildPreview(prompt.content);

    var footer = document.createElement("div");
    footer.className = "card-footer";

    var deleteBtn = document.createElement("button");
    deleteBtn.className = "btn btn-danger";
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", function () {
      handleDelete(prompt.id);
    });

    footer.appendChild(deleteBtn);
    card.appendChild(title);
    card.appendChild(preview);
    card.appendChild(footer);
    return card;
  }

  function renderPrompts() {
    var prompts = loadPrompts();

    // Clear existing cards (keep empty-state node in place)
    var cards = grid.querySelectorAll(".prompt-card");
    cards.forEach(function (card) {
      card.remove();
    });

    countBadge.textContent = prompts.length;

    if (prompts.length === 0) {
      emptyState.style.display = "";
      return;
    }

    emptyState.style.display = "none";
    prompts.forEach(function (prompt) {
      grid.appendChild(createCard(prompt));
    });
  }

  // ── Validation ──────────────────────────────────────────────────────────────
  function clearErrors() {
    titleError.textContent = "";
    contentError.textContent = "";
    titleInput.classList.remove("error");
    contentInput.classList.remove("error");
  }

  function validate(title, content) {
    var valid = true;
    if (!title) {
      titleError.textContent = "Title is required.";
      titleInput.classList.add("error");
      valid = false;
    }
    if (!content) {
      contentError.textContent = "Content is required.";
      contentInput.classList.add("error");
      valid = false;
    }
    return valid;
  }

  // ── Handlers ────────────────────────────────────────────────────────────────
  function handleSubmit(event) {
    event.preventDefault();
    clearErrors();

    var title = titleInput.value.trim();
    var content = contentInput.value.trim();

    if (!validate(title, content)) return;

    var prompts = loadPrompts();
    prompts.unshift({
      id: Date.now().toString(),
      title: title,
      content: content,
    });
    savePrompts(prompts);

    titleInput.value = "";
    contentInput.value = "";
    renderPrompts();
  }

  function handleDelete(id) {
    var prompts = loadPrompts().filter(function (p) {
      return p.id !== id;
    });
    savePrompts(prompts);
    renderPrompts();
  }

  // ── Init ────────────────────────────────────────────────────────────────────
  form.addEventListener("submit", handleSubmit);
  renderPrompts();
})();
