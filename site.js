const FORM_ENDPOINT = "/api/enquiries";

(() => {
  const form = document.getElementById("projectForm");
  const steps = [...form.querySelectorAll(".step")];
  const stepperItems = [...document.querySelectorAll("#stepper li")];
  const backBtn = document.getElementById("backBtn");
  const nextBtn = document.getElementById("nextBtn");
  const nextLbl = document.getElementById("nextLbl");
  const stepCount = document.getElementById("stepCount");
  const actions = document.getElementById("actions");
  const LAST = 3;
  let current = 0;

  const project = document.getElementById("projectDialog");
  const detail = document.getElementById("serviceDialog");
  const submitError = document.getElementById("submitError");
  const themeButton = document.getElementById("themeBtn");
  const root = document.documentElement;
  const menu = document.querySelector(".menu");
  const nav = document.querySelector("nav");

  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("open", open);
  }
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  document.addEventListener("click", e => {
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menu.focus();
    }
  });

  function setTheme(theme) {
    root.dataset.theme = theme;
    themeButton.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  }
  try { setTheme(localStorage.getItem("c4c-theme") || "light"); } catch {}
  themeButton.addEventListener("click", () => {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    try { localStorage.setItem("c4c-theme", root.dataset.theme); } catch {}
  });

  // Both controls point to the same project, so the hero link opens the matching brief.
  const hero = document.querySelector(".hero");
  const photos = [...hero.querySelectorAll(".scenes img")];
  const examples = [...document.querySelectorAll("[data-example]")];
  const choices = [...document.querySelectorAll("[data-scene]")];
  const alt = [
    "Daylit contemporary office with a long meeting table and glass walls.",
    "Café interior with a communal table, coffee and leafy plants by the windows.",
    "Independent clothing shop with garment rails and a central display table."
  ];
  let active = 0;
  function selectScene(index) {
    active = (index + photos.length) % photos.length;
    photos.forEach((photo, i) => {
      photo.classList.toggle("selected", i === active);
      examples[i].hidden = i !== active;
      choices[i].setAttribute("aria-pressed", String(i === active));
    });
    document.getElementById("currentScene").textContent = String(active + 1).padStart(2,"0");
    document.getElementById("caseIndex").textContent = String(active + 1).padStart(2,"0") + " / " + String(examples.length).padStart(2,"0");
    document.getElementById("sceneTitle").textContent = examples[active].dataset.example;
    hero.style.setProperty("--position", active);
    const image = document.getElementById("casePhoto");
    image.src = photos[active].src;
    image.alt = alt[active];
  }
  hero.querySelectorAll("[data-shift]").forEach(b =>
    b.addEventListener("click", () => selectScene(active + Number(b.dataset.shift))));
  choices.forEach((b, i) => b.addEventListener("click", () => selectScene(i)));
  document.querySelectorAll(".choices, .scene-controls").forEach(group => {
    group.addEventListener("keydown", e => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      selectScene(active + (e.key === "ArrowLeft" ? -1 : 1));
      if (group.classList.contains("choices")) choices[active].focus();
    });
  });
  let touch;
  hero.addEventListener("touchstart", e => { touch = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
  hero.addEventListener("touchend", e => {
    if (!touch) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - touch.clientY) * 2) {
      selectScene(active + (dx < 0 ? 1 : -1));
    }
    touch = null;
  });

  const personal = {
    accounting: ["Personal tax returns, freelance income and everyday bookkeeping.",
      "Personal income tax return preparation", "Freelance income and expense records", "Help organising receipts and invoices"],
    interiors: ["Room layouts, lighting and storage for apartments and houses.",
      "Furniture placement and room layouts", "Colour, material and lighting selections", "Kitchen, wardrobe and renovation plans"],
    research: ["Test an idea, understand potential customers and compare local prices.",
      "A profile of your likely customers", "Local price and competitor comparisons", "A feasibility study for a new venture"]
  };
  let suggestedBrief = "";
  const audiences = [...document.querySelectorAll("[data-client]")];
  const cards = [...document.querySelectorAll("#services article")];
  const businessCopy = cards.map(card => card.querySelector("p").textContent);
  let audience = "Company";
  function changeAudience(client) {
    audience = client;
    audiences.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.client === client)));
    cards.forEach((card, i) => {
      const key = card.querySelector(".detail").dataset.service;
      card.querySelector("p").textContent = client === "Company" ? businessCopy[i] : personal[key][0];
    });
  }
  audiences.forEach(button => button.addEventListener("click", () => {
    changeAudience(button.dataset.client);
    if (current > LAST) resetForm();
    else if (!nextBtn.disabled) go(0);
  }));

  document.querySelectorAll(".detail").forEach(button => {
    button.addEventListener("click", () => {
      const card = button.closest("article");
      const heading = document.createElement("h2");
      heading.textContent = card.querySelector("h3").textContent;
      const list = card.querySelector("template").content.cloneNode(true);
      if (audience === "Individual") {
        list.querySelectorAll("li").forEach((li, i) => { li.textContent = personal[button.dataset.service][i + 1]; });
      }
      heading.id = "serviceTitle";
      detail.querySelector(".detail-content").replaceChildren(
        card.querySelector(".drawing").cloneNode(true), heading,
        list
      );
      detail.querySelector("[data-start]").dataset.start = button.dataset.service;
      detail.showModal();
    });
  });
  document.querySelectorAll("dialog").forEach(dialog => {
    dialog.querySelector(".dismiss").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", e => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
    });
  });
  document.querySelectorAll("[data-start]").forEach(button => {
    button.addEventListener("click", () => {
      if (detail.open) detail.close();
      if (current > LAST) resetForm();
      if (!nextBtn.disabled) {
        if (button.id === "similar") {
          changeAudience("Company");
          const message = form.elements.message;
          if (!message.value.trim() || message.value === suggestedBrief) {
            suggestedBrief = "I’d like to discuss a project similar to the " + examples[active].dataset.example.toLowerCase() + " example.";
            message.value = suggestedBrief;
            message.dispatchEvent(new Event("input", {bubbles:true}));
          }
          form.querySelectorAll('[name="service"]').forEach(box => { box.checked = true; });
          setInvalid(form.querySelector('[data-group="service"]'), false);
          go(0);
        }
        form.elements.client.value = audience;
        showPanes();
      }
      const selected = button.dataset.start;
      if (selected && !nextBtn.disabled) {
        form.querySelector(`[name="service"][value="${selected}"]`).checked = true;
        setInvalid(form.querySelector('[data-group="service"]'), false);
        showPanes();
        go(0);
      }
      project.showModal();
      project.scrollTop = 0;
    });
  });

  /* ---------- Helpers ---------- */
  const service = () => values("service");
  const wants = kind => service().includes(kind);
  const values = (name) => [...form.querySelectorAll(`[name="${name}"]:checked`)].map(i => i.value);
  const val = (name) => (form.elements[name]?.disabled ? "" : form.elements[name]?.value || "").trim();

  function showPanes() {
    form.querySelectorAll(".pane").forEach(p => p.classList.toggle("show", wants(p.dataset.pane)));
    const business = val("client") === "Company";
    for (const key of ["company","bizType","turnover","industry"]) {
      const input = form.elements[key];
      input.closest(".field").hidden = !business;
      input.disabled = !business;
      if (!business) setInvalid(input.closest(".field"), false);
    }
  }

  /* ---------- Validation ---------- */
  function setInvalid(el, bad) {
    el.classList.toggle("invalid", bad);
    el.querySelectorAll("input,select,textarea").forEach(field => {
      field.setAttribute("aria-invalid", String(bad));
    });
    return !bad;
  }

  function validateField(input) {
    const field = input.closest(".field");
    let ok = true;
    const v = input.value.trim();
    if (input.hasAttribute("data-required") && !v) ok = false;
    if (ok && input.dataset.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (ok && input.dataset.type === "phone") ok = /^[0-9 ()-]+$/.test(v) && v.replace(/\D/g, "").length >= 7;
    return setInvalid(field, !ok);
  }

  function validateGroup(name, container) {
    const g = container.querySelector(`[data-group="${name}"]`);
    return setInvalid(g, !form.querySelector(`[name="${name}"]:checked`));
  }

  function validateStep(i) {
    const section = steps[i];
    let ok = true;
    if (i === 0) ok = validateGroup("service", section);
    if (i === 1) {
      section.querySelectorAll(".pane.show").forEach(pane => {
        const kind = pane.dataset.pane;
        if (kind === "accounting") ok = validateGroup("accServices", pane) && ok;
        if (kind === "interiors") {
          ok = validateGroup("propType", pane) && ok;
          ok = validateGroup("intScope", pane) && ok;
        }
        pane.querySelectorAll("[data-required]:enabled").forEach(inp => { ok = validateField(inp) && ok; });
      });
    }
    if (i === 2) {
      section.querySelectorAll("[data-required]:enabled").forEach(inp => { ok = validateField(inp) && ok; });
      ok = validateGroup("consent", section) && ok;
    }
    if (!ok) {
      const first = section.querySelector(".invalid");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.querySelector("input, select, textarea")?.focus({ preventScroll: true });
    }
    return !!ok;
  }

  // Clear errors as the user fixes them
  form.addEventListener("input", (e) => {
    const t = e.target;
    if (t.closest(".field.invalid") && t.matches("[data-required]")) validateField(t);
    const g = t.closest(".group.invalid");
    if (g && form.querySelector(`[name="${t.name}"]:checked`)) setInvalid(g, false);
    if (t.id === "message") document.getElementById("msgCount").textContent = t.value.length;
  });
  form.addEventListener("change", (e) => {
    if (e.target.name === "client") changeAudience(e.target.value);
    if (["service", "client"].includes(e.target.name)) showPanes();
  });

  /* ---------- Review ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const svcLabel = { accounting: "Accounting", interiors: "Interior design", research: "Business research" };

  function block(title, step, rows) {
    const body = rows.filter(r => r[1]).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
    return `<div class="rv-block"><div class="rv-head"><b>${esc(title)}</b>
      <button type="button" class="rv-edit" data-goto="${step}">Edit</button></div>
      <dl class="rv-body">${body}</dl></div>`;
  }

  function buildReview() {
    let html = block("Services", 0, [["For", val("client")], ["Selected", service().map(k => svcLabel[k]).join(", ")]]);
    if (wants("research")) html += block("Business research", 1, [["Question", val("question")]]);
    if (wants("accounting")) html += block("Accounting details", 1, [
      ["Services", values("accServices").join(", ")],
      ["Business type", val("bizType")],
      ["Turnover", val("turnover")],
      ["Industry", val("industry")],
    ]);
    if (wants("interiors")) html += block("Interior details", 1, [
      ["Property", values("propType").join("")],
      ["Scope", values("intScope").join(", ")],
      ["Area", val("area") && `${val("area")} sq ft`],
      ["Style", val("style") || "Not sure yet"],
      ["Budget", val("budget")],
      ["Start", val("timeline") || "Flexible"],
    ]);
    html += block("Contact", 2, [
      ["Name", val("name")],
      ["Company", val("company")],
      ["Email", val("email")],
      ["Phone", `${val("cc")} ${val("phone")}`],
      ["City", val("city")],
      ["Contact via", values("contactPref").join("")],
      ["Brief", val("message")],
    ]);
    document.getElementById("review").innerHTML = html;
  }

  document.getElementById("review").addEventListener("click", (e) => {
    const b = e.target.closest("[data-goto]");
    if (b && !nextBtn.disabled) go(+b.dataset.goto);
  });

  /* ---------- Navigation ---------- */
  function go(i) {
    current = i;
    steps.forEach((s, n) => s.classList.toggle("active", n === i));
    stepperItems.forEach((li, n) => {
      li.classList.toggle("active", n === i);
      li.classList.toggle("done", n < i);
      if (n === i) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
    backBtn.style.visibility = i > 0 && i <= LAST ? "visible" : "hidden";
    actions.style.display = i > LAST ? "none" : "";
    document.getElementById("stepper").hidden = i > LAST;
    document.getElementById("projectTitle").textContent = i > LAST ? "Enquiry received" : "Start a project";
    stepCount.textContent = `Step ${Math.min(i + 1, 4)} of 4`;
    nextLbl.textContent = i === LAST ? "Submit request" : "Continue";
    if (i === LAST) buildReview();
    const h = steps[i].querySelector("h2");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    submitError.hidden = true;
    project.scrollTop = 0;
  }

  backBtn.addEventListener("click", () => go(current - 1));
  nextBtn.addEventListener("click", () => {
    if (current < LAST) { if (validateStep(current)) go(current + 1); }
    else submit();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.tagName !== "TEXTAREA" && e.target.type !== "button") {
      e.preventDefault(); nextBtn.click();
    }
  });

  /* ---------- Submit ---------- */
  function payload() {
    return {
      client: val("client"), service: service(), consent: form.elements.consent.checked,
      research: wants("research") ? val("question") : null,
      accounting: wants("accounting") ? {
        services: values("accServices"), businessType: val("bizType"),
        turnover: val("turnover"), industry: val("industry"),
      } : null,
      interiors: wants("interiors") ? {
        propertyType: values("propType")[0] || "", scope: values("intScope"),
        areaSqFt: val("area"), style: val("style"), budget: val("budget"), timeline: val("timeline"),
      } : null,
      contact: {
        name: val("name"), company: val("company"), email: val("email"),
        phone: `${val("cc")} ${val("phone")}`, city: val("city"),
        preferredContact: values("contactPref")[0], message: val("message"),
      },
      submittedAt: new Date().toISOString(),
    };
  }

  async function submit() {
    nextBtn.disabled = true;
    nextLbl.textContent = "Sending…";
    backBtn.disabled = true;
    submitError.hidden = true;
    form.querySelectorAll(".rv-edit").forEach(b => { b.disabled = true; });
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload()),
      });
      if (!res.ok) throw new Error(res.statusText);
      const { reference } = await res.json();
      if (!reference) throw new Error("Missing reference");
      document.getElementById("okName").textContent = val("name").split(" ")[0];
      document.getElementById("refId").textContent = reference;
      go(4);
    } catch {
      submitError.textContent = location.protocol === "file:"
        ? "Open this site through the C4C server to send your enquiry."
        : "We couldn’t save your enquiry. Your details are still here. Please try again.";
      submitError.hidden = false;
      submitError.scrollIntoView({ block:"center" });
    } finally {
      nextBtn.disabled = backBtn.disabled = false;
      nextLbl.textContent = "Submit request";
      form.querySelectorAll(".rv-edit").forEach(b => { b.disabled = false; });
    }
  }

  function resetForm() {
    form.reset();
    form.elements.client.value = audience;
    document.getElementById("review").replaceChildren();
    document.getElementById("msgCount").textContent = "0";
    form.querySelectorAll(".invalid").forEach(el => setInvalid(el, false));
    showPanes();
    go(0);
  }

  form.querySelectorAll(".err").forEach((error, index) => {
    error.id = "field-error-" + index;
    error.setAttribute("role", "alert");
    error.parentElement.querySelectorAll("input,select,textarea").forEach(field => {
      field.setAttribute("aria-describedby", error.id);
    });
  });
  showPanes();
  document.getElementById("restart").addEventListener("click", resetForm);
})();
