(function () {
  const escapeHTML = (value) => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

  const trackEvent = (eventName, parameters = {}) => {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, parameters);
    }
  };

  const tagsHTML = (tags) => `
    <div class="tags">
      ${tags.map((tag) => `<span class="tag">${escapeHTML(tag)}</span>`).join("")}
    </div>`;

  const detailHTML = (person) => `
    <div class="person-meta">
      <div><strong>どんな人？</strong> ${escapeHTML(person.summary)}</div>
      <div><strong>転機</strong> ${escapeHTML(person.turningPoint)}</div>
      <div><strong>小島が学んだこと</strong> ${escapeHTML(person.learning)}</div>
    </div>
    ${person.illustration ? `<figure class="person-illustration"><img src="${escapeHTML(person.illustration)}" alt="${escapeHTML(person.name)}さんが描いた小島大和ともちこ・もちおの似顔絵" loading="lazy"><figcaption>描いていただいた似顔絵「もちこ と やまと と もちお」</figcaption></figure>` : ""}`;

  const externalLinksHTML = (person) => (person.links || []).map((link) =>
    `<a class="button button-small button-light" href="${escapeHTML(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(link.label)}</a>`
  ).join("");

  const featuredCard = (person) => `
    <article class="card person-card${person.no === "014" ? " photo-focus-014" : ""}">
      ${person.image ? `<img class="person-image" src="${escapeHTML(person.image)}" alt="${escapeHTML(person.name)}さんと小島大和の対談写真" loading="lazy">` : ""}
      <div class="person-card-body">
        <div class="person-no">No.${escapeHTML(person.no)}</div>
        <h3 class="person-name">${escapeHTML(person.name)}さん</h3>
        <div class="person-role">${escapeHTML(person.role)}</div>
        <div class="person-copy">${escapeHTML(person.copy)}</div>
        ${detailHTML(person)}
        ${tagsHTML(person.tags)}
        <div class="person-actions">
          <a class="button button-small button-light" href="${escapeHTML(person.facebook)}" target="_blank" rel="noopener noreferrer">${escapeHTML(person.facebookLabel || "Facebookで全文を読む")}</a>
          ${externalLinksHTML(person)}
        </div>
      </div>
    </article>`;

  const photoFocusClass = {
    "010": " photo-focus-010",
    "012": " photo-focus-012",
    "014": " photo-focus-014"
  };

  const expandedPhotoFocus = {
    "001": "65%",
    "002": "93%",
    "003": "61%",
    "004": "15%",
    "005": "90%",
    "006": "10%",
    "007": "32%",
    "008": "75%",
    "009": "30%",
    "010": "20%",
    "011": "78%",
    "012": "27%",
    "013": "60%",
    "014": "25%"
  };

  const expandedZoomOrigin = {
    "002": "47%",
    "003": "45%"
  };

  const compactCard = (person) => `
    <article class="card compact-person${person.image ? "" : " person-without-image"}${Number(person.no) >= 10 ? " compact-person-wide" : ""}${photoFocusClass[person.no] || ""}${person.no === "002" || person.no === "003" ? " expanded-photo-zoom" : ""}" id="person-${escapeHTML(person.no)}" style="--expanded-photo-focus: ${expandedPhotoFocus[person.no] || "50%"}; --expanded-zoom-origin: ${expandedZoomOrigin[person.no] || "50%"}">
      ${person.image ? `<div class="person-image-frame"><img class="person-image" src="${escapeHTML(person.image)}" alt="${escapeHTML(person.name)}さんと小島大和の対談写真" loading="lazy"></div>` : ""}
      <div class="compact-body">
        <div class="person-no">No.${escapeHTML(person.no)}</div>
        <h2 class="person-name">${escapeHTML(person.name)}さん</h2>
        <div class="person-role">${escapeHTML(person.role)}</div>
        <div class="person-copy">${escapeHTML(person.copy)}</div>
        <details class="detail-toggle" data-person-number="${escapeHTML(person.no)}" data-person-name="${escapeHTML(person.name)}">
          <summary>詳しく見る</summary>
          ${detailHTML(person)}
          ${tagsHTML(person.tags)}
          <div class="person-actions">
            <a class="button button-small button-light" href="${escapeHTML(person.facebook)}" target="_blank" rel="noopener noreferrer">${escapeHTML(person.facebookLabel || "Facebookで全文を読む")}</a>
            ${externalLinksHTML(person)}
          </div>
        </details>
      </div>
    </article>`;

  document.querySelectorAll("[data-people-count]").forEach((element) => {
    element.textContent = PEOPLE.length;
  });

  const featured = document.querySelector("#featured-people");
  if (featured) featured.innerHTML = PEOPLE.slice(-4).map(featuredCard).join("");

  const list = document.querySelector("#people-list");
  if (list) {
    list.innerHTML = PEOPLE.map(compactCard).join("");
    list.querySelectorAll(".detail-toggle").forEach((details) => {
      details.addEventListener("toggle", () => {
        details.closest(".compact-person")?.classList.toggle("is-expanded", details.open);
        if (details.open) {
          trackEvent("person_detail_open", {
            person_number: details.dataset.personNumber,
            person_name: details.dataset.personName
          });
        }
      });
    });
  }

  document.querySelectorAll("[data-contact-location]").forEach((link) => {
    link.addEventListener("click", () => {
      trackEvent("contact_click", {
        contact_location: link.dataset.contactLocation,
        link_text: link.textContent.trim(),
        link_url: link.href
      });
    });
  });

  const menuButton = document.querySelector(".menu-button");
  const navLinks = document.querySelector(".nav-links");
  if (menuButton && navLinks) {
    menuButton.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      document.body.classList.toggle("menu-open", isOpen);
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      document.body.classList.remove("menu-open");
      menuButton.setAttribute("aria-expanded", "false");
    }));
  }

  const jumpButton = document.querySelector(".mobile-jump-button");
  const jumpLinks = document.querySelector(".mobile-jump-links");
  if (jumpButton && jumpLinks) {
    const closeJumpMenu = () => {
      jumpLinks.classList.remove("open");
      jumpButton.setAttribute("aria-expanded", "false");
    };
    jumpButton.addEventListener("click", () => {
      const isOpen = jumpLinks.classList.toggle("open");
      jumpButton.setAttribute("aria-expanded", String(isOpen));
    });
    jumpLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeJumpMenu));
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".mobile-jump-menu")) closeJumpMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeJumpMenu();
    });
  }
})();
