(() => {
  "use strict";

  const cfg = window.SITE_CONFIG || {};
  const BRAND = cfg.BRAND_NAME || "[BRAND_NAME]";
  const EMAIL = cfg.CONTACT_EMAIL || "[CONTACT_EMAIL]";

  document.documentElement.classList.add("js");

  /* ── 1. Inject config values ── */
  document.querySelectorAll("[data-brand]").forEach((el) => (el.textContent = BRAND));
  document.querySelectorAll("[data-email]").forEach((el) => (el.textContent = EMAIL));
  document.title = document.title.replace("[BRAND_NAME]", BRAND);
  document.getElementById("year").textContent = new Date().getFullYear();

  const mailto = document.getElementById("mailtoBtn");
  const subject = cfg.EMAIL_SUBJECT ? `?subject=${encodeURIComponent(cfg.EMAIL_SUBJECT)}` : "";
  mailto.href = `mailto:${EMAIL}${subject}`;

  /* ── 2. Demo video with fallback ── */
  const video = document.getElementById("demoVideo");
  const fallback = document.getElementById("videoFallback");
  const feed = video.closest(".feed");

  if (cfg.DEMO_VIDEO_POSTER) {
    video.poster = cfg.DEMO_VIDEO_POSTER;
    fallback.style.setProperty("--poster", `url("${cfg.DEMO_VIDEO_POSTER}")`);
  }

  const showFallback = () => {
    fallback.hidden = false;
    video.removeAttribute("controls");
  };

  const source = document.createElement("source");
  source.src = cfg.DEMO_VIDEO_SRC || "./assets/demo.mp4";
  source.type = "video/mp4";
  source.addEventListener("error", showFallback); // fires when file is missing
  video.appendChild(source);
  video.addEventListener("error", showFallback);

  video.addEventListener("play", () => feed.classList.add("is-playing"));
  video.addEventListener("pause", () => feed.classList.remove("is-playing"));
  video.addEventListener("ended", () => feed.classList.remove("is-playing"));

  /* ── 3. Copy email ── */
  const copyBtn = document.getElementById("copyBtn");
  const copyLabel = document.getElementById("copyLabel");
  const copyStatus = document.getElementById("copyStatus");
  const original = copyLabel.textContent;
  let resetTimer;

  const legacyCopy = (text) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  };

  copyBtn.addEventListener("click", async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(EMAIL);
      ok = true;
    } catch {
      ok = legacyCopy(EMAIL);
    }
    copyLabel.textContent = ok ? "הועתק ✓" : "העתקה נכשלה";
    copyStatus.textContent = ok ? "כתובת המייל הועתקה" : "העתקה נכשלה";
    copyBtn.classList.toggle("is-done", ok);
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      copyLabel.textContent = original;
      copyBtn.classList.remove("is-done");
    }, 2000);
  });

  /* ── 4. Nav border on scroll + logo → top ── */
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  document.querySelectorAll('a[href="#top"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      history.replaceState(null, "", location.pathname + location.search);
    })
  );

  /* ── 5. Scroll reveal (staggered within siblings) ── */
  const items = document.querySelectorAll(".reveal");
  items.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.setProperty("--d", `${Math.min(siblings.indexOf(el), 4) * 90}ms`);
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("is-in"));
  }
})();
