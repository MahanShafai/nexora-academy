/* NEXORA ACADEMY — interactions */
(() => {
 const $ = (s, root=document) => root.querySelector(s);
 const $$ = (s, root=document) => [...root.querySelectorAll(s)];
 const toast = (message) => {
   const el = $("#toast");
   if (!el) return;
   el.textContent = message;
   el.classList.add("show");
   clearTimeout(window.__nexoraToast);
   window.__nexoraToast = setTimeout(() => el.classList.remove("show"), 2800);
 };

 // Persistent day/night theme
 const themeButtons = $$(".theme-toggle");
 const applyTheme = (mode) => {
   document.documentElement.dataset.theme = mode;
   document.body.classList.toggle("dark-mode", mode === "dark");
   themeButtons.forEach(btn => {
     const icon = $("i", btn);
     if (icon) icon.className = mode === "dark" ? "fa-solid fa-sun" : "fa-regular fa-moon";
     btn.setAttribute("aria-label", mode === "dark" ? "فعال‌کردن تم روشن" : "فعال‌کردن تم تاریک");
   });
 };
 const storedTheme = localStorage.getItem("nexora-theme");
 const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
 applyTheme(storedTheme || (prefersDark ? "dark" : "light"));
 themeButtons.forEach(btn => btn.addEventListener("click", () => {
   const next = document.body.classList.contains("dark-mode") ? "light" : "dark";
   localStorage.setItem("nexora-theme", next);
   applyTheme(next);
 }));

 // Current page state + accessible responsive navigation
 const toggle = $("#mobileToggle"), nav = $("#mainNav");
 const currentFile = (location.pathname.split("/").pop() || "index.html").toLowerCase();
 $$("#mainNav a").forEach(link => {
   const targetFile = (link.getAttribute("href") || "").split("#")[0].toLowerCase();
   const isCurrent = targetFile === currentFile || (!targetFile && currentFile === "index.html");
   link.classList.toggle("active", isCurrent);
   if (isCurrent) link.setAttribute("aria-current", "page");
   else link.removeAttribute("aria-current");
 });
 if (toggle && nav) {
   const setMenu = (open) => {
     nav.classList.toggle("open", open);
     const icon = $("i", toggle);
     if (icon) icon.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
     toggle.setAttribute("aria-expanded", String(open));
     toggle.setAttribute("aria-label", open ? "بستن منو" : "باز کردن منو");
   };
   toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
   $$("#mainNav a").forEach(a => a.addEventListener("click", () => setMenu(false)));
   document.addEventListener("click", e => {
     if (nav.classList.contains("open") && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
   });
   document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
   window.addEventListener("resize", () => { if (window.innerWidth > 800) setMenu(false); }, {passive:true});
 }

 // Header elevation, scroll progress and back-to-top
 const header = $("#siteHeader"), progress = $("#scrollProgress"), backTop = $("#backTop");
 const onScroll = () => {
   const y = window.scrollY;
   if (header) header.classList.toggle("scrolled", y > 20);
   if (backTop) backTop.classList.toggle("visible", y > 500);
   if (progress) {
     const max = document.documentElement.scrollHeight - window.innerHeight;
     progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
   }
 };
 window.addEventListener("scroll", onScroll, {passive:true}); onScroll();

 // Course catalog filters and search
 const filterButtons = $$(".filter-btn"), cards = $$(".catalog-card"), search = $("#courseSearch");
 let activeFilter = "all";
 const updateCatalog = () => {
   let visible = 0;
   const query = (search?.value || "").trim().toLocaleLowerCase("fa");
   cards.forEach(card => {
     const categoryMatch = activeFilter === "all" || card.dataset.category === activeFilter;
     const text = (card.innerText + " " + (card.dataset.search || "")).toLocaleLowerCase("fa");
     const searchMatch = !query || text.includes(query);
     const show = categoryMatch && searchMatch;
     card.hidden = !show;
     if (show) visible++;
   });
   const empty = $("#emptyState");
   if (empty) empty.hidden = visible !== 0;
 };
 filterButtons.forEach(btn => btn.addEventListener("click", () => {
   filterButtons.forEach(b => b.classList.remove("active"));
   btn.classList.add("active");
   activeFilter = btn.dataset.filter || "all";
   updateCatalog();
 }));
 if (search) search.addEventListener("input", updateCatalog);

 // Course detail modal
 const modal = $("#courseModal");
 let lastCourseTrigger = null;
 const closeModal = () => {
   if (!modal) return;
   modal.classList.remove("show");
   document.body.classList.remove("modal-open");
   lastCourseTrigger?.focus();
 };
 $$(".course-detail").forEach(btn => btn.addEventListener("click", () => {
   if (!modal) return;
   lastCourseTrigger = btn;
   document.body.classList.add("modal-open");
   $("#modalTitle").textContent = btn.dataset.title || "جزئیات مسیر";
   $("#modalDescription").textContent = btn.dataset.desc || "";
   $("#modalLevel").textContent = btn.dataset.level || "پس از مشاوره مشخص می‌شود";
   $("#modalAudience").textContent = btn.dataset.audience || "علاقه‌مندان این حوزه";
   $("#modalDelivery").textContent = btn.dataset.delivery || "با هماهنگی آکادمی";
   $("#modalOutcome").textContent = btn.dataset.outcome || "یادگیری هدفمند متناسب با سطح فراگیر";
   const list = $("#modalTopics");
   list.innerHTML = "";
   (btn.dataset.topics || "").split("|").filter(Boolean).forEach(topic => {
     const li = document.createElement("li");
     li.innerHTML = '<i class="fa-solid fa-check"></i>';
     li.append(document.createTextNode(" " + topic));
     list.append(li);
   });
   modal.classList.add("show");
   $("#modalClose")?.focus();
 }));
 $("#modalClose")?.addEventListener("click", closeModal);
 modal?.addEventListener("click", e => { if (e.target === modal) closeModal(); });
 document.addEventListener("keydown", e => {
   if (e.key === "Escape" && modal?.classList.contains("show")) closeModal();
   if (e.key === "Tab" && modal?.classList.contains("show")) {
     const focusable = $$('a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])', modal);
     if (!focusable.length) return;
     const first = focusable[0], last = focusable[focusable.length - 1];
     if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
     else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
   }
 });

 // Contact form: open user's mail client with prepared message.
 const form = $("#contactForm");
 form?.addEventListener("submit", e => {
   e.preventDefault();
   if (!form.reportValidity()) return;
   const data = new FormData(form);
   const subject = `[NEXORA] ${data.get("subject")}`;
   const body = [
     `نام: ${data.get("name")}`,
     `ایمیل: ${data.get("email")}`,
     `موضوع: ${data.get("subject")}`,
     `حوزه: ${data.get("field") || "مشخص نشده"}`,
     "",
     "متن پیام:",
     data.get("message")
   ].join("\n");
   const mailto = `mailto:hello@nexora.academy?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
   const feedback = $("#formFeedback");
   if (feedback) feedback.textContent = "برنامه ایمیل با متن آماده باز می‌شود؛ برای ارسال نهایی، پیام را در ایمیل خود تأیید کن.";
   window.location.href = mailto;
 });

 // Copy contact details
 $$("[data-copy]").forEach(btn => btn.addEventListener("click", async () => {
   const value = btn.dataset.copy;
   try {
     await navigator.clipboard.writeText(value);
     toast("آدرس ایمیل کپی شد.");
   } catch {
     toast("امکان کپی خودکار نبود: " + value);
   }
 }));

 // Smooth in-page links with sticky header offset handled by CSS.
 $$('a[href^="#"]').forEach(link => link.addEventListener("click", e => {
   const target = $(link.getAttribute("href"));
   if (target) {
     e.preventDefault();
     target.scrollIntoView({behavior:"smooth", block:"start"});
     history.replaceState(null, "", link.getAttribute("href"));
   }
 }));
})();