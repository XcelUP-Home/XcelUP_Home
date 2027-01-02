/**
 * XcelUP marketing-site analytics.
 * Measurement ID lives here only. Loaded on every public HTML page.
 */
(function () {
  "use strict";

  var MEASUREMENT_ID = "G-FXTJNL3FJQ";
  var CONSENT_KEY = "xcelup_analytics_consent";
  var CONSENT_REGIONS = [
    "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
    "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
    "PL", "PT", "RO", "SK", "SI", "ES", "SE",
    "IS", "LI", "NO",
    "GB", "CH"
  ];
  var CONSENT_REGION_SET = {};
  for (var i = 0; i < CONSENT_REGIONS.length; i++) {
    CONSENT_REGION_SET[CONSENT_REGIONS[i]] = true;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;

  function readStoredConsent() {
    try {
      var value = localStorage.getItem(CONSENT_KEY);
      if (value === "granted" || value === "denied") return value;
    } catch (e) {}
    return null;
  }

  function writeStoredConsent(value) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch (e) {}
  }

  function consentUpdate(analyticsStorage) {
    gtag("consent", "update", {
      analytics_storage: analyticsStorage,
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
  }

  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    region: CONSENT_REGIONS
  });
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted"
  });

  var storedConsent = readStoredConsent();
  if (storedConsent) consentUpdate(storedConsent);

  gtag("js", new Date());
  gtag("config", MEASUREMENT_ID, {
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  var gtagScript = document.createElement("script");
  gtagScript.async = true;
  gtagScript.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
  (document.head || document.documentElement).appendChild(gtagScript);

  function sendEvent(name, params) {
    try {
      gtag("event", name, params || {});
    } catch (e) {}
  }

  function textOf(el) {
    return ((el && (el.innerText || el.textContent)) || "").replace(/\s+/g, " ").trim();
  }

  function ctaNameFor(el) {
    if (!el || !el.closest) return null;
    if (el.id === "playVideoBtn" || el.closest("#playVideoBtn")) return null;
    var target = el.closest("a, button");
    if (!target) return null;

    if (target.classList.contains("nbp")) return "nav_see_it_in_action";
    if (target.classList.contains("site-nav-cta")) return "nav_request_demo";
    if (target.closest(".h-acts")) {
      if (target.classList.contains("btn-l")) return "hero_book_demo";
      if (target.classList.contains("btn-o")) return "hero_see_on_your_content";
    }
    if (target.closest(".mcta") && target.classList.contains("btn-l")) return "mid_schedule_demo";
    if (target.closest(".fcta-acts")) {
      if (target.classList.contains("btn-l")) return "final_book_demo";
      if (target.classList.contains("btn-o")) return "final_talk_to_sales";
    }
    if (target.classList.contains("cta-btn") && !target.classList.contains("cta-btn-outline")) {
      return "about_see_in_action";
    }
    if (target.classList.contains("form-submit")) return "contact_send_message";
    return null;
  }

  function isContactLink(el) {
    if (!el || el.tagName !== "A") return false;
    var href = (el.getAttribute("href") || "").trim();
    if (!href) return false;
    if (href.indexOf("mailto:") === 0) return true;
    if (href.indexOf("mail.google.com") !== -1) return true;
    var path = href.split("#")[0].split("?")[0];
    if (path === "/contact" || path === "/contact/" || path === "contact" || path === "contact/") {
      return !ctaNameFor(el);
    }
    return false;
  }

  function contactMethod(href) {
    if (href.indexOf("mailto:") === 0) return "email";
    if (href.indexOf("mail.google.com") !== -1) return "gmail";
    return "contact_page";
  }

  function bindClicks() {
    document.addEventListener(
      "click",
      function (event) {
        var el = event.target && event.target.closest ? event.target.closest("a, button") : null;
        if (!el) return;
        if (el.closest("#xu-consent")) return;

        var cta = ctaNameFor(el);
        if (cta) {
          sendEvent("cta_click", { cta_name: cta });
          return;
        }

        if (isContactLink(el)) {
          sendEvent("contact_click", {
            contact_method: contactMethod(el.getAttribute("href") || ""),
            link_text: textOf(el).indexOf("@") !== -1 ? "email_link" : textOf(el).slice(0, 80)
          });
        }
      },
      true
    );
  }

  function bindModalVideo() {
    var video = document.getElementById("modalPodcast");
    if (!video) return;

    var marks = { 25: false, 50: false, 75: false, 100: false };
    var title = "How XcelUP creates value at organizations";

    function resetMarks() {
      marks[25] = marks[50] = marks[75] = marks[100] = false;
    }

    video.addEventListener("play", function () {
      sendEvent("video_play", {
        video_title: title,
        video_provider: "html5"
      });
    });

    video.addEventListener("timeupdate", function () {
      var duration = video.duration;
      if (!duration || !isFinite(duration)) return;
      var pct = (video.currentTime / duration) * 100;
      [25, 50, 75].forEach(function (mark) {
        if (pct >= mark && !marks[mark]) {
          marks[mark] = true;
          sendEvent("video_progress", {
            video_progress_pct: mark,
            video_title: title
          });
        }
      });
    });

    video.addEventListener("ended", function () {
      if (!marks[100]) {
        marks[100] = true;
        sendEvent("video_progress", {
          video_progress_pct: 100,
          video_title: title
        });
      }
    });

    video.addEventListener("emptied", resetMarks);
    var modal = document.getElementById("videoModal");
    if (modal) {
      var observer = new MutationObserver(function () {
        if (modal.hidden || !modal.classList.contains("active")) resetMarks();
      });
      observer.observe(modal, { attributes: true, attributeFilter: ["class", "hidden"] });
    }
  }

  function injectBannerStyles() {
    if (document.getElementById("xu-consent-style")) return;
    var style = document.createElement("style");
    style.id = "xu-consent-style";
    style.textContent =
      "body.xu-consent-open{padding-bottom:132px}" +
      "#xu-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:1500;max-width:720px;margin:0 auto;background:#06182C;color:#F4F7FB;border:1px solid rgba(244,247,251,.12);border-radius:16px;box-shadow:0 18px 48px rgba(6,24,44,.28);padding:16px 18px;font-family:'Outfit','Segoe UI',sans-serif;display:flex;align-items:center;gap:16px;pointer-events:auto}" +
      "#xu-consent[hidden]{display:none!important}" +
      "#xu-consent p{margin:0;font-size:13px;line-height:1.5;color:rgba(244,247,251,.86);flex:1}" +
      "#xu-consent .xu-consent-actions{display:flex;gap:8px;flex-shrink:0}" +
      "#xu-consent button{font-family:inherit;font-size:13px;font-weight:600;border-radius:999px;padding:8px 14px;cursor:pointer;border:1px solid transparent}" +
      "#xu-consent .xu-consent-decline{background:transparent;color:#F4F7FB;border-color:rgba(244,247,251,.22)}" +
      "#xu-consent .xu-consent-accept{background:#0C5CA0;color:#fff}" +
      "#xu-consent .xu-consent-accept:hover{background:#1C78BC}" +
      ".site-foot-privacy{margin:14px 0 0;font-size:.75rem;line-height:1.55;color:rgba(244,247,251,.5);max-width:720px}" +
      ".site-foot-privacy button{background:none;border:none;padding:0;margin:0;color:rgba(244,247,251,.78);font:inherit;text-decoration:underline;cursor:pointer}" +
      "@media(max-width:768px){body.xu-consent-open{padding-bottom:188px}#xu-consent{left:12px;right:12px;bottom:12px;flex-direction:column;align-items:stretch;padding:14px}#xu-consent .xu-consent-actions{width:100%}#xu-consent button{flex:1;justify-content:center}.site-foot-privacy{text-align:center;max-width:none}}";
    (document.head || document.documentElement).appendChild(style);
  }

  function bannerEl() {
    return document.getElementById("xu-consent");
  }

  function hideBanner() {
    var el = bannerEl();
    if (el) el.hidden = true;
    if (document.body) document.body.classList.remove("xu-consent-open");
  }

  function showBanner() {
    injectBannerStyles();
    var el = bannerEl();
    if (!el) {
      el = document.createElement("div");
      el.id = "xu-consent";
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-live", "polite");
      el.setAttribute("aria-label", "Analytics consent");
      el.innerHTML =
        "<p>We use Google Analytics to understand how this site is used. It does not collect names, emails, or other personal information.</p>" +
        '<div class="xu-consent-actions">' +
        '<button type="button" class="xu-consent-decline">Decline</button>' +
        '<button type="button" class="xu-consent-accept">Accept analytics</button>' +
        "</div>";
      el.querySelector(".xu-consent-decline").addEventListener("click", function () {
        writeStoredConsent("denied");
        consentUpdate("denied");
        hideBanner();
      });
      el.querySelector(".xu-consent-accept").addEventListener("click", function () {
        writeStoredConsent("granted");
        consentUpdate("granted");
        hideBanner();
      });
      document.body.appendChild(el);
    }
    el.hidden = false;
    document.body.classList.add("xu-consent-open");
  }

  function queryForcesBanner() {
    try {
      return /(?:^|[?&])consent_banner=1(?:&|$)/.test(location.search);
    } catch (e) {
      return false;
    }
  }

  function timezoneNeedsConsent() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (!tz) return null;
      if (tz.indexOf("Europe/") === 0) return true;
      if (
        tz === "Atlantic/Reykjavik" ||
        tz === "Atlantic/Canary" ||
        tz === "Atlantic/Faroe" ||
        tz === "Atlantic/Madeira" ||
        tz === "Atlantic/Azores" ||
        tz === "Asia/Nicosia" ||
        tz === "Asia/Famagusta"
      ) {
        return true;
      }
      return false;
    } catch (e) {
      return null;
    }
  }

  function countryNeedsConsent(code) {
    if (!code) return null;
    return !!CONSENT_REGION_SET[String(code).toUpperCase()];
  }

  function lookupCountry(done) {
    var finished = false;
    function finish(code) {
      if (finished) return;
      finished = true;
      done(code);
    }
    try {
      var ctrl = typeof AbortController === "function" ? new AbortController() : null;
      var timer = setTimeout(function () {
        if (ctrl) ctrl.abort();
        finish(null);
      }, 2500);
      fetch("https://get.geojs.io/v1/ip/country", {
        cache: "no-store",
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (res) {
          return res.ok ? res.text() : "";
        })
        .then(function (text) {
          clearTimeout(timer);
          var code = (text || "").trim().toUpperCase();
          finish(/^[A-Z]{2}$/.test(code) ? code : null);
        })
        .catch(function () {
          clearTimeout(timer);
          finish(null);
        });
    } catch (e) {
      finish(null);
    }
  }

  function afterIntro(fn) {
    function ready() {
      if (!document.body) {
        document.addEventListener("DOMContentLoaded", ready);
        return;
      }
      if (!document.documentElement.classList.contains("xu-intro")) {
        fn();
        return;
      }
      var obs = new MutationObserver(function () {
        if (!document.documentElement.classList.contains("xu-intro")) {
          obs.disconnect();
          fn();
        }
      });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    }
    ready();
  }

  function maybeShowBanner() {
    if (storedConsent && !queryForcesBanner()) return;
    if (queryForcesBanner()) {
      afterIntro(showBanner);
      return;
    }
    lookupCountry(function (code) {
      var needed = countryNeedsConsent(code);
      if (needed === null) needed = timezoneNeedsConsent();
      if (needed === null) needed = true;
      if (needed) afterIntro(showBanner);
    });
  }

  function bindPreferenceButtons() {
    document.addEventListener("click", function (event) {
      var btn = event.target && event.target.closest ? event.target.closest("[data-xu-consent-open]") : null;
      if (!btn) return;
      event.preventDefault();
      showBanner();
    });
  }

  function startUi() {
    injectBannerStyles();
    bindClicks();
    bindModalVideo();
    bindPreferenceButtons();
    maybeShowBanner();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startUi);
  } else {
    startUi();
  }
})();
