(() => {
  "use strict";

  const Storage = (() => {
    const DB_KEY = "wanderlogDB";

    const defaultDB = () => ({ stories: [], contacts: [] });

    function getDB() {
      try {
        const raw = localStorage.getItem(DB_KEY);
        if (!raw) return defaultDB();
        const parsed = JSON.parse(raw);
        return {
          stories: Array.isArray(parsed.stories) ? parsed.stories : [],
          contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
        };
      } catch (err) {
        return defaultDB();
      }
    }

    function saveDB(db) {
      try {
        localStorage.setItem(DB_KEY, JSON.stringify(db));
        return true;
      } catch (err) {
        return false;
      }
    }

    function addStory(story) {
      const db = getDB();
      db.stories.unshift(story);
      saveDB(db);
      return db.stories;
    }

    function addContact(contact) {
      const db = getDB();
      db.contacts.unshift(contact);
      saveDB(db);
      return db.contacts;
    }

    function getStories() {
      return getDB().stories;
    }

    return { getDB, saveDB, addStory, addContact, getStories };
  })();

  const demoStories = [
    {
      id: "demo-1",
      title: "Chasing Cherry Blossoms",
      destination: "Tokyo, Japan",
      category: "culture",
      story:
        "I wandered through Ueno Park just as the sakura began to fall, turning every footpath into a soft pink carpet. Between the temples and the neon streets, Tokyo taught me that tradition and modern life can share the same block.",
      image: "Tokyo.png",
      timestamp: new Date("2026-03-14T09:30:00").toISOString(),
      isDemo: true,
    },
    {
      id: "demo-2",
      title: "Lost in the Canals",
      destination: "Venice, Italy",
      category: "Adventure",
      story:
        "There is no faster way to feel lost — happily so — than a gondola ride through Venice at dusk. I watched the sun dip behind terracotta rooftops and understood exactly why every alley here hides a story.",
      image: "Venice.png",
      timestamp: new Date("2026-04-02T18:15:00").toISOString(),
      isDemo: true,
    },
    {
      id: "demo-3",
      title: "Northern Lights Over Reykjavik",
      destination: "Reykjavik, Iceland",
      category: "nature",
      story:
        "We waited three cold nights for the sky to move. On the third, it finally did — ribbons of green folding over themselves above the geothermal steam. Iceland rewards patience more than any place I've visited.",
      image: "Reykjavik.png",
      timestamp: new Date("2026-05-20T22:00:00").toISOString(),
      isDemo: true,
    },
  ];

  const Utils = (() => {
    function truncate(text, maxLength = 140) {
      if (!text) return "";
      return text.length > maxLength
        ? `${text.slice(0, maxLength).trim()}…`
        : text;
    }

    function formatDate(isoString) {
      try {
        const date = new Date(isoString);
        return date.toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      } catch {
        return "";
      }
    }

    function escapeHTML(str = "") {
      const div = document.createElement("div");
      div.textContent = str;
      return div.innerHTML;
    }

    function fileToBase64(file) {
      return new Promise((resolve, reject) => {
        if (!file) return resolve(null);
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read image file."));
        reader.readAsDataURL(file);
      });
    }

    return { truncate, formatDate, escapeHTML, fileToBase64 };
  })();

  function pulseButton(button) {
    button.classList.add("is-pressed");
    setTimeout(() => button.classList.remove("is-pressed"), 180);
  }

  function initSmoothScroll() {
    document.querySelectorAll("[data-scroll-target]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        pulseButton(e.currentTarget);
        const target = document.querySelector(btn.dataset.scrollTarget);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    document.querySelectorAll('nav#navbar a[href^="#"], a.stories-link[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const targetId = link.getAttribute("href");
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const navList = document.querySelector("#navbar ul");
    if (!toggle || !navList) return;

    const closeMenu = () => {
      navList.classList.remove("nav-open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const isOpen = navList.classList.toggle("nav-open");
      toggle.classList.toggle("open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    navList.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  function initDragScroll() {
    const container = document.getElementById("cards-container");
    if (!container) return;

    let isDown = false;
    let startX = 0;
    let scrollStart = 0;
    let velocity = 0;
    let lastX = 0;
    let lastTime = 0;
    let momentumFrame = null;

    const stopMomentum = () => {
      if (momentumFrame) {
        cancelAnimationFrame(momentumFrame);
        momentumFrame = null;
      }
    };

    const startDrag = (clientX) => {
      stopMomentum();
      isDown = true;
      startX = clientX;
      scrollStart = container.scrollLeft;
      lastX = clientX;
      lastTime = performance.now();
      velocity = 0;
      container.classList.add("dragging");
    };

    const moveDrag = (clientX) => {
      if (!isDown) return;
      const delta = clientX - startX;
      container.scrollLeft = scrollStart - delta;

      const now = performance.now();
      const dt = now - lastTime || 16;
      velocity = (clientX - lastX) / dt;
      lastX = clientX;
      lastTime = now;
    };

    const endDrag = () => {
      if (!isDown) return;
      isDown = false;
      container.classList.remove("dragging");
      applyInertia();
    };

    function applyInertia() {
      let v = velocity * -16;
      const step = () => {
        if (Math.abs(v) < 0.5) return;
        container.scrollLeft += v;
        v *= 0.94;
        momentumFrame = requestAnimationFrame(step);
      };
      momentumFrame = requestAnimationFrame(step);
    }

    container.addEventListener("mousedown", (e) => startDrag(e.clientX));
    window.addEventListener("mousemove", (e) => moveDrag(e.clientX));
    window.addEventListener("mouseup", endDrag);
    container.addEventListener("mouseleave", () => {
      if (isDown) endDrag();
    });

    container.addEventListener(
      "touchstart",
      (e) => startDrag(e.touches[0].clientX),
      { passive: true }
    );
    container.addEventListener(
      "touchmove",
      (e) => moveDrag(e.touches[0].clientX),
      { passive: true }
    );
    container.addEventListener("touchend", endDrag);

    container.querySelectorAll("img").forEach((img) => {
      img.addEventListener("dragstart", (e) => e.preventDefault());
    });

    container.addEventListener("scroll", updateActiveDot);
  }

  function initCardDots() {
    const container = document.getElementById("cards-container");
    const dotsWrap = document.getElementById("cards-dots");
    if (!container || !dotsWrap) return;

    const cards = Array.from(container.querySelectorAll(".place"));
    dotsWrap.innerHTML = cards
      .map((_, i) => `<span class="dot${i === 0 ? " active" : ""}" data-index="${i}"></span>`)
      .join("");

    dotsWrap.querySelectorAll(".dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        const index = Number(dot.dataset.index);
        const card = cards[index];
        if (card) card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    });
  }

  function updateActiveDot() {
    const container = document.getElementById("cards-container");
    const dotsWrap = document.getElementById("cards-dots");
    if (!container || !dotsWrap) return;

    const cards = Array.from(container.querySelectorAll(".place:not(.place-hidden)"));
    if (cards.length === 0) return;

    const containerCenter = container.scrollLeft + container.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Infinity;

    cards.forEach((card, i) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(cardCenter - containerCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = i;
      }
    });

    dotsWrap.querySelectorAll(".dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === closestIndex);
    });
  }

  function initExploreFilters() {
    const searchBox = document.getElementById("search-box");
    const continentFilter = document.getElementById("continent-filter");
    const cards = Array.from(document.querySelectorAll("#cards-container .place"));
    if (!searchBox || !continentFilter || cards.length === 0) return;

    function applyFilters() {
      const query = searchBox.value.trim().toLowerCase();
      const continent = continentFilter.value;

      cards.forEach((card) => {
        const name = card.querySelector(".place-name")?.textContent.toLowerCase() || "";
        const desc = card.querySelector(".place-description")?.textContent.toLowerCase() || "";
        const matchesQuery = !query || name.includes(query) || desc.includes(query);
        const matchesContinent = continent === "All Continents" || card.dataset.continent === continent;

        card.classList.toggle("place-hidden", !(matchesQuery && matchesContinent));
      });

      initCardDots();
      updateActiveDot();
    }

    searchBox.addEventListener("input", applyFilters);
    continentFilter.addEventListener("change", applyFilters);
  }

  function initSaveStoryToggle() {
    const container = document.getElementById("cards-container");
    if (!container) return;
    container.addEventListener("click", (e) => {
      const saveEl = e.target.closest(".save-story");
      if (!saveEl) return;
      saveEl.classList.toggle("saved");
    });
  }

  function showMessage(el, text, type = "success", duration = 2500) {
    if (!el) return;
    el.textContent = text;
    el.classList.remove("success", "error");
    el.classList.add(type, "visible");

    clearTimeout(el._hideTimeout);
    el._hideTimeout = setTimeout(() => {
      el.classList.remove("visible");
    }, duration);
  }

  function initFieldFocusAnimations(formEl) {
    if (!formEl) return;
    formEl.querySelectorAll("input, select, textarea").forEach((field) => {
      field.addEventListener("focus", () => field.classList.add("field-focused"));
      field.addEventListener("blur", () => field.classList.remove("field-focused"));
    });
  }

  function initStoryForm() {
    const form = document.getElementById("story-form");
    const messageEl = document.getElementById("story-message");
    if (!form) return;

    initFieldFocusAnimations(form);

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const titleEl = form.querySelector("#title");
      const destinationEl = form.querySelector("#destination");
      const categoryEl = form.querySelector("#category");
      const imageEl = form.querySelector("#cover-image");
      const storyEl = form.querySelector("#your-story");

      const fields = [
        { el: titleEl, value: titleEl.value.trim() },
        { el: destinationEl, value: destinationEl.value.trim() },
        { el: categoryEl, value: categoryEl.value.trim() },
        { el: storyEl, value: storyEl.value.trim() },
      ];

      const isValid = validateFields(fields);
      if (!isValid) {
        showMessage(messageEl, "Please fill in all required fields.", "error");
        return;
      }

      let imageData = null;
      try {
        const file = imageEl.files && imageEl.files[0];
        imageData = await Utils.fileToBase64(file);
      } catch (err) {
        imageData = null;
      }

      const newStory = {
        id: `story-${Date.now()}`,
        title: titleEl.value.trim(),
        destination: destinationEl.value.trim(),
        category: categoryEl.value.trim(),
        story: storyEl.value.trim(),
        image: imageData,
        timestamp: new Date().toISOString(),
        isDemo: false,
      };

      Storage.addStory(newStory);
      renderStories();

      form.reset();
      fields.forEach(({ el }) => el.classList.remove("field-invalid"));
      showMessage(messageEl, "Your story has been published!", "success");

      const grid = document.getElementById("stories-grid");
      if (grid && grid.firstElementChild) {
        grid.firstElementChild.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  function initContactForm() {
    const form = document.getElementById("contact-form");
    const messageEl = document.getElementById("contact-message");
    if (!form) return;

    initFieldFocusAnimations(form);

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameEl = form.querySelector("#name");
      const emailEl = form.querySelector("#email");
      const subjectEl = form.querySelector("#subject");
      const travelTypeEl = form.querySelector("#travel-type");
      const interestEl = form.querySelector("#interest");
      const messageFieldEl = form.querySelector("#message");

      const fields = [
        { el: nameEl, value: nameEl.value.trim() },
        { el: emailEl, value: emailEl.value.trim() },
        { el: subjectEl, value: subjectEl.value.trim() },
        { el: messageFieldEl, value: messageFieldEl.value.trim() },
      ];

      const isValid = validateFields(fields) && isValidEmail(emailEl.value.trim());
      if (!isValid) {
        showMessage(messageEl, "Please check your details and try again.", "error");
        if (emailEl.value.trim() && !isValidEmail(emailEl.value.trim())) {
          emailEl.classList.add("field-invalid");
        }
        return;
      }

      const newContact = {
        id: `contact-${Date.now()}`,
        name: nameEl.value.trim(),
        email: emailEl.value.trim(),
        subject: subjectEl.value.trim(),
        travelType: travelTypeEl.value,
        interest: interestEl.value,
        message: messageFieldEl.value.trim(),
        timestamp: new Date().toISOString(),
      };

      Storage.addContact(newContact);

      form.reset();
      fields.forEach(({ el }) => el.classList.remove("field-invalid"));
      emailEl.classList.remove("field-invalid");
      showMessage(messageEl, "Information sent!", "success");
    });
  }

  function validateFields(fields) {
    let allValid = true;
    fields.forEach(({ el, value }) => {
      const fieldValid = value.length > 0;
      el.classList.toggle("field-invalid", !fieldValid);
      if (!fieldValid) allValid = false;
    });
    return allValid;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function renderStories() {
    const grid = document.getElementById("stories-grid");
    if (!grid) return;

    const userStories = Storage.getStories();
    const allStories = [...userStories, ...demoStories];

    grid.innerHTML = allStories.map(buildStoryCardHTML).join("");
  }

  function buildStoryCardHTML(story) {
    const safeTitle = Utils.escapeHTML(story.title);
    const safeDestination = Utils.escapeHTML(story.destination);
    const safeCategory = Utils.escapeHTML(story.category);
    const preview = Utils.escapeHTML(Utils.truncate(story.story, 140));
    const date = Utils.formatDate(story.timestamp);
    const cardClass = story.isDemo ? "story-card" : "story-card user-story";

    const imageMarkup = story.image
      ? `<img class="story-card-img" src="${story.image}" alt="${safeTitle}">`
      : `<div class="story-card-img placeholder">📍 ${safeDestination}</div>`;

    return `
      <article class="${cardClass}">
        ${imageMarkup}
        <div class="story-card-body">
          <h3 class="story-card-title">${safeTitle}</h3>
          <p class="story-card-meta">📍 ${safeDestination} • ${safeCategory}</p>
          <p class="story-card-preview">${preview}</p>
          <span class="story-card-date">${date}</span>
        </div>
      </article>
    `;
  }

  function init() {
    initSmoothScroll();
    initMobileNav();
    initDragScroll();
    initCardDots();
    initExploreFilters();
    initSaveStoryToggle();
    initStoryForm();
    initContactForm();
    renderStories();

    document.querySelectorAll(".story-btn, .contact-btn").forEach((btn) => {
      btn.addEventListener("click", () => pulseButton(btn));
    });

    window.addEventListener("resize", updateActiveDot);
  }

  document.addEventListener("DOMContentLoaded", init);
})();