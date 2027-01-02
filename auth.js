
var sb = supabase.createClient(
  "https://jzspezkljbxocqboqgtk.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp6c3BlemtsamJ4b2NxYm9xZ3RrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczMTU4MjMsImV4cCI6MjA5Mjg5MTgyM30.VXZ4ZX9_z33ZKrWUbhs2EXKruTi1kp5IpLuGLykF1y0",
);

function onReady(fn) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn);
  } else {
    fn();
  }
}

//  LIGHT MODE

var LIGHT_MODE_STORAGE_KEY = "jisscrol-theme";
var LM_ICON_FOR_DARK = "/pics/lm.png";
var LM_ICON_FOR_LIGHT = "/pics/darkmode.png";
var USER_BACKGROUND_THEMES = ["aurora", "ocean", "sunset"];
var USER_BACKGROUND_STORAGE_PREFIX = "jisscrol-user-background:";
var currentBackgroundUser = null;

function getUserBackgroundStorageKey(userId) {
  return USER_BACKGROUND_STORAGE_PREFIX + userId;
}

function isVerifiedBackgroundUser(user) {
  return Boolean(user && user.id && user.email_confirmed_at);
}

function applyUserBackground(user) {
  USER_BACKGROUND_THEMES.forEach(function (theme) {
    document.documentElement.classList.remove("user-background-" + theme);
  });

  if (!isVerifiedBackgroundUser(user)) return;

  try {
    var key = getUserBackgroundStorageKey(user.id);
    var selected = localStorage.getItem(key);
    if (selected && USER_BACKGROUND_THEMES.indexOf(selected) === -1) {
      localStorage.removeItem(key);
      return;
    }
    if (USER_BACKGROUND_THEMES.indexOf(selected) !== -1) {
      document.documentElement.classList.add("user-background-" + selected);
    }
  } catch (error) {
    console.warn("Unable to load the saved background preference:", error);
  }
}

function renderSideBackgroundPicker(user) {
  currentBackgroundUser = isVerifiedBackgroundUser(user) ? user : null;
  var picker = document.getElementById("side-background-picker");
  if (!picker) return;

  var info = picker.querySelector(".side-background-info");
  var action = picker.querySelector(".side-background-action");
  var heading = picker.querySelector("h2");
  picker.hidden = false;
  heading.textContent = currentBackgroundUser ? "Premium features" : "Get premium";
  picker.setAttribute("aria-label", heading.textContent);
  info.hidden = Boolean(currentBackgroundUser);
  action.hidden = Boolean(currentBackgroundUser);
  if (!currentBackgroundUser) {
    action.href = user && user.id ? "/profile.html" : "/login/";
    action.textContent = user && user.id ? "Verify your email" : "Sign in or create an account";
  }

  var selected = "";
  if (currentBackgroundUser) {
    try {
      selected = localStorage.getItem(getUserBackgroundStorageKey(currentBackgroundUser.id)) || "";
    } catch (error) {
      console.warn("Unable to load the saved background preference:", error);
    }
  }

  picker.querySelectorAll("[data-background]").forEach(function (button) {
    button.setAttribute("aria-pressed", String(button.dataset.background === selected));
  });
}

function selectUserBackground(theme) {
  if (!isVerifiedBackgroundUser(currentBackgroundUser)) {
    if (typeof window.notify === "function") {
      window.notify("Verify your email to change the site background.", "error");
    }
    return;
  }
  if (theme && USER_BACKGROUND_THEMES.indexOf(theme) === -1) return;

  try {
    var key = getUserBackgroundStorageKey(currentBackgroundUser.id);
    if (theme) localStorage.setItem(key, theme);
    else localStorage.removeItem(key);
  } catch (error) {
    console.error("Unable to save the background preference:", error);
    if (typeof window.notify === "function") {
      window.notify("Couldn't save your background choice.", "error");
    }
    return;
  }

  applyUserBackground(currentBackgroundUser);
  renderSideBackgroundPicker(currentBackgroundUser);
  var label = theme ? theme.charAt(0).toUpperCase() + theme.slice(1) : "Default";
  if (typeof window.notify === "function") {
    window.notify(label + " background applied", "success", 2500);
  }
}

function lmIconSrc() {
  return document.documentElement.classList.contains("light-mode")
    ? LM_ICON_FOR_LIGHT
    : LM_ICON_FOR_DARK;
}

function setLightMode(enabled) {
  document.documentElement.classList.toggle("light-mode", enabled);
  try {
    localStorage.setItem(LIGHT_MODE_STORAGE_KEY, enabled ? "true" : "false");
  } catch (e) {}
  if (typeof window.notify === "function") {
    window.notify(enabled ? "Light mode enabled" : "Dark mode enabled", "info", 2500);
  }
}

try {
  if (localStorage.getItem(LIGHT_MODE_STORAGE_KEY) === "true") {
    document.documentElement.classList.add("light-mode");
  }
} catch (e) {}

function syncLightModeToggle(toggle) {
  var enabled = document.documentElement.classList.contains("light-mode");
  toggle.setAttribute("aria-pressed", String(enabled));
  toggle.setAttribute(
    "aria-label",
    enabled ? "Switch to dark mode" : "Switch to light mode",
  );
  toggle.src = lmIconSrc();
}

function handleLightModeInput(event) {
  var toggle = event.target.closest && event.target.closest("#lightmode");
  if (!toggle) return;

  if (event.type === "keydown") {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
  }

  setLightMode(!document.documentElement.classList.contains("light-mode"));
  syncLightModeToggle(toggle);
}

onReady(function () {
  var existing = document.getElementById("lightmode");
  if (existing) syncLightModeToggle(existing);
});

if (!window._lightModeListenersInitialized) {
  document.addEventListener("click", handleLightModeInput);
  document.addEventListener("keydown", handleLightModeInput);
  window._lightModeListenersInitialized = true;
}

function getGreeting() {
  var h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function signOut() {
  sb.auth.signOut().then(function () {
    window.location.href = "/index.html";
  });
}

function _makeBadge(tier, size) {
  size = size || 1;
  var colors = { veteran: "#c9a96e", loyal: "#1c7ade", regular: "#87ceeb" };
  var color = colors[tier];
  if (!color) return "";
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="vertical-align:middle;">
    <circle cx="12" cy="12" r="12" fill="${color}"/>
    <path d="M6.5 12.5l3.5 3.5 7-7" stroke="white" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

//  SESSION + GREETINg
var username = sessionStorage.getItem("jis_username") || "Anonymous";


function lightModeToggleMarkup(greetingElement) {
  var existing = document.getElementById("lightmode");
  if (existing && !greetingElement.contains(existing)) return "";
  var enabled = document.documentElement.classList.contains("light-mode");
  return `<img id="lightmode" src="${lmIconSrc()}" alt="Toggle light mode" aria-label="${enabled ? "Switch to dark mode" : "Switch to light mode"}" role="button" tabindex="0" aria-pressed="${enabled}">`;
}

function profileIconMarkup() {
  return `<a href="/profile.html"><img class="profileicon" src="/pics/11.svg" alt="Profile" style="border:none;"></a>`;
}
// Menu items.
// Menu items.
var SIDE_LINKS = [
  { label: "Bookmarks",           href: "/saved/" },
  { label: "About",           href: "/about/#who" },
  { label: "Privacy",         href: "/about/#privacy" },
  { label: "Terms of use",    href: "/about/#terms" },
  { label: "Takedown requests", href: "/about/#takedowns" },
  { label: "Contact",         href: "/about/#contact" }
];
function sideMarkup() {
  return '<button type="button" class="side-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="side-drawer">' +
    '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M4 6h16M4 12h16M4 18h16"/>' +
    '</svg>' +
  '</button>';
}

function initSideMenu() {
  if (document.getElementById("side-drawer")) return;

  var wrap = document.createElement("div");
  wrap.innerHTML =
    '<div class="side-overlay" hidden></div>' +
    '<aside class="side-drawer" id="side-drawer" aria-label="Menu" aria-hidden="true" inert>' +
      '<div class="side-head">' + "<img  style='width: 40px; height: auto;' src='/pics/logog.svg' alt='JiScroL' />" +
        '<p> The JiScroL</p>' +
        '<button type="button" class="side-close" aria-label="Close menu">✕</button>' +
      '</div>' +
      '<section class="side-background-picker" id="side-background-picker" aria-label="Get premium">' +
        '<h2>Get premium</h2>' +
        '<p class="side-background-info">Sign in or create an account,  Visit JiScroL across 7 days to build your member tier. After verification, you get a verified badge and custom site-wide backgrounds.</p>' +
        '<div class="side-verified-preview" aria-label="Example verified badge">' +
          '<span class="side-verified-name">Your name</span>' +
          '<svg class="side-verified-badge" viewBox="0 0 24 24" role="img" aria-label="Verified badge"><circle cx="12" cy="12" r="12" fill="#87ceeb"/><path d="m6.5 12.5 3.5 3.5 7-7" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '<span class="side-verified-caption">Verified badge</span>' +
        '</div>' +
        '<a class="side-background-action" href="/login/">Sign in or create an account</a>' +
        '<p class="side-background-label">Site background</p>' +
        '<div class="side-background-options" role="group" aria-label="Choose a site background">' +
          '<button type="button" class="side-background-option" data-background="aurora" aria-label="Aurora background" aria-pressed="false"><span class="side-background-swatch side-background-aurora" aria-hidden="true"></span></button>' +
          '<button type="button" class="side-background-option" data-background="ocean" aria-label="Ocean background" aria-pressed="false"><span class="side-background-swatch side-background-ocean" aria-hidden="true"></span></button>' +
          '<button type="button" class="side-background-option" data-background="sunset" aria-label="Sunset background" aria-pressed="false"><span class="side-background-swatch side-background-sunset" aria-hidden="true"></span></button>' +
          '<button type="button" class="side-background-option" data-background="" aria-label="Default background" aria-pressed="false"><span class="side-background-swatch side-background-default" aria-hidden="true"></span></button>' +
        '</div>' +
      '</section>' +
      '<nav class="side-nav">' +
        SIDE_LINKS.map(function (l) {
          return '<a href="' + l.href + '">' + l.label + "</a>";
        }).join("") +
      "</nav>" +
    "</aside>";
  document.body.appendChild(wrap);

  var overlay = wrap.querySelector(".side-overlay");
  var drawer  = wrap.querySelector(".side-drawer");
  var lastFocus = null;
  renderSideBackgroundPicker(currentBackgroundUser);

  function setOpen(open) {
    var toggles = document.querySelectorAll(".side-toggle");
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    if (open) drawer.removeAttribute("inert"); else drawer.setAttribute("inert", "");
    overlay.hidden = !open;
    overlay.classList.toggle("open", open);
    document.body.classList.toggle("side-locked", open);
    toggles.forEach(function (t) { t.setAttribute("aria-expanded", String(open)); });

    if (open) {
      lastFocus = document.activeElement;
      drawer.querySelector("a").focus();
    } else if (lastFocus) {
      lastFocus.focus();
    }
  }

  // works even if the button is injected later by sideMarkup()

  document.addEventListener("click", function (e) {
    var backgroundButton = e.target.closest(".side-background-option");
    if (backgroundButton) return selectUserBackground(backgroundButton.dataset.background);
    if (e.target.closest(".side-toggle")) return setOpen(true);
    if (e.target.closest(".side-close") || e.target === overlay) return setOpen(false);
    if (e.target.closest(".side-nav a")) setOpen(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && drawer.classList.contains("open")) setOpen(false);
  });
}

document.addEventListener("DOMContentLoaded", initSideMenu);
// Builds the greeting HTML when the element exists
function renderGreeting(buildHtml) {
  onReady(function () {
    var el = document.getElementById("user-greeting");
    if (el) el.innerHTML = buildHtml(el);
  });
}

function loggedInGreeting(el, name, badge) {
  var full = String(name || "");
  return (
    `<div class="gwrap">` +
      `<span class="gtext">${getGreeting()},&nbsp;</span>` +
      `<span class="greeting-name">` +
        `<span class="gname" title="${escapeHtml(full)}">${escapeHtml(full)}</span>` +
        `${badge || ""}` +
      `</span>` +
    `</div>` +
    `<div class="gicons">
      ${profileIconMarkup()}
      ${lightModeToggleMarkup(el)}
      ${sideMarkup()}
    </div>`
  );
}

sb.auth.getSession().then(function (r) {
  if (r.data.session) {
    var u = r.data.session.user;
    var name = (u.user_metadata && u.user_metadata.display_name) || u.email;
    var uid = u.id;

    applyUserBackground(u);
    renderSideBackgroundPicker(u);
    window._cachedUsername = name;
    window._cachedUserId = uid;
    sessionStorage.setItem("jis_username", name);
    sessionStorage.setItem("jis_uid", uid);

    // first paint (no badge yet)
    renderGreeting(function (el) {
      return loggedInGreeting(el, name, "");
    });

    fetch("https://jisscrol-opinions.onrender.com/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: uid }),
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        window._cachedTier = data.tier;
        var badge = _makeBadge(data.tier, 20);
        renderGreeting(function (el) {
          return loggedInGreeting(el, name, badge);
        });
      })
      .catch(function () {});
  } else {
    applyUserBackground(null);
    renderSideBackgroundPicker(null);
    window._cachedUsername =
      sessionStorage.getItem("jis_username") || "Anonymous";
    window._cachedUserId = null;
    window._cachedTier = null;

    renderGreeting(function (el) {
      return `<div style="display:flex;align-items:center;">
      <a href="/login/" style="color:white;font-family:'Outfit', sans-serif;font-size:14px;text-decoration:none; margin: 10px;">Login</a>${lightModeToggleMarkup(el)}${sideMarkup()}</div>`;
    });
  }
});

//  API

var API = "https://jisscrol-opinions.onrender.com";
var voted = {};
var ratings = {};

//  TEXT HELPERS

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatRatingCount(value) {
  var count = Number(value);
  if (!Number.isFinite(count) || count < 1000) return String(count || 0);

  var divisor = 1000;
  var suffix = "k";
  if (count >= 1000000000) {
    divisor = 1000000000;
    suffix = "b";
  } else if (count >= 1000000) {
    divisor = 1000000;
    suffix = "m";
  }

  var rounded = Math.round((count / divisor) * 10) / 10;
  if (suffix === "k" && rounded >= 1000) {
    rounded = 1;
    suffix = "m";
  }
  return (rounded % 1 === 0 ? String(rounded) : rounded.toFixed(1)) + suffix;
}

var BARE_TLDS =
  "com|org|net|ug|co\\.ug|or\\.ug|ac\\.ug|go\\.ug|ke|tz|rw|ng|gh|za|uk|us|ca|de|fr|in|io|me|tv|fm|to|cc|co|ly|gl|be|tk|" +
  "info|biz|app|dev|news|edu|gov|xyz|online|site|store|link|live|club|shop|tech|page|blog|wiki|media|world|today|top";

function findTextTokens(text) {
  var re = new RegExp(
    "(https?:\\/\\/[^\\s<>\"']+" +
      "|www\\.[^\\s<>\"']+" +
      "|[a-z0-9][a-z0-9-]*(?:\\.[a-z0-9-]+)*\\.(?:" + BARE_TLDS + ")(?![a-z0-9-])(?:\\/[^\\s<>\"']*)?" +
      // any other ending is still a link when a path follows: example.xyz123/page
      "|[a-z0-9][a-z0-9-]*(?:\\.[a-z0-9-]+)*\\.[a-z]{2,}\\/[^\\s<>\"']*" +
      "|#[\\p{L}\\p{N}_]+)",
    "giu",
  );
  var tokens = [];
  var m;

  while ((m = re.exec(text)) !== null) {
    var raw = m[0];
    var start = m.index;
    var prev = start > 0 ? text.charAt(start - 1) : "";

    if (raw.charAt(0) === "#") {
      // hashtag: must contain a letter (so "#1" isn't one) and not be glued to a word
      if (/[\p{L}\p{N}_]/u.test(prev) || !/\p{L}/u.test(raw)) continue;
      tokens.push({ start: start, end: start + raw.length, text: raw, kind: "tag" });
      continue;
    }

    // skip emails (name@site.com) and domains glued to a preceding word/path
    if (prev === "@" || /[\w\/.-]/.test(prev)) {
      if (!/^https?:/i.test(raw)) continue;
    }

    // trim trailing punctuation off the link
    var trimmed = raw;
    while (trimmed.length) {
      var last = trimmed.charAt(trimmed.length - 1);
      if (/[.,!?;:'"\]}>]/.test(last)) {
        trimmed = trimmed.slice(0, -1);
      } else if (last === ")") {
        var opens = (trimmed.match(/\(/g) || []).length;
        var closes = (trimmed.match(/\)/g) || []).length;
        if (closes > opens) trimmed = trimmed.slice(0, -1);
        else break;
      } else {
        break;
      }
    }
    if (!trimmed) continue;

    re.lastIndex = start + trimmed.length; // resume right after the link
    tokens.push({ start: start, end: start + trimmed.length, text: trimmed, kind: "link" });
  }
  return tokens;
}

// wraps links and hashtags
function linkifyText(text) {
  if (!text) return "";
  text = String(text);

  var tokens = findTextTokens(text);
  var out = "";
  var pos = 0;

  tokens.forEach(function (t) {
    out += escapeHtml(text.slice(pos, t.start));

    if (t.kind === "tag") {
      out +=
        '<span class="body-hashtag" data-tag="' + escapeHtml(t.text) + '">' +
        escapeHtml(t.text) + "</span>";
    } else {
      var href = /^https?:\/\//i.test(t.text) ? t.text : "https://" + t.text;
      out +=
        '<a href="' + escapeHtml(href) + '" target="_blank" rel="noopener noreferrer" class="body-link">' +
        escapeHtml(t.text) + "</a>";
    }
    pos = t.end;
  });

  return out + escapeHtml(text.slice(pos));
}

// Post/comment text: safe + links + line breaks
function formatBody(text) {
  return linkifyText(text).split("\n").join("<br>");
}

// Cut text at `limit` WITHOUT slicing through a link or hashtag
function truncateBody(text, limit) {
  if (text.length <= limit) return text;
  var cut = limit;
  findTextTokens(text).forEach(function (t) {
    if (t.start < limit && t.end > limit) cut = t.end;
  });
  return text.substring(0, cut);
}

document.addEventListener(
  "click",
  function (event) {
    var a = event.target.closest && event.target.closest("a.body-link");
    if (!a) return;
    event.preventDefault();
    event.stopPropagation();
    window.open(a.href, "_blank", "noopener,noreferrer");
  },
  true,
);

//  tag
document.addEventListener("click", function (event) {
  var tag = event.target.closest && event.target.closest(".body-hashtag");
  if (!tag || typeof window.openJiSearch !== "function") return;
  window.openJiSearch(tag.getAttribute("data-tag"));
});
function formatArticleTime(value) {
  var raw = String(value || "");
  var d = new Date(raw);

  // only convert dates like 2027-01-02T14:30:00Z
  if (!/^\d{4}-\d{2}-\d{2}/.test(raw) || isNaN(d.getTime())) return raw;

  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "2-digit" }) +
    " | " +
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function showToast(msg) {
  if (typeof window.notify === "function") {
    window.notify(msg);
    return;
  }

  console.warn("Notification unavailable:", msg);
}

function renderRatingsBar(postId) {
  return `
    <div class="rate-btns">
      <button class="btn-good" id="bg-${postId}" aria-label="Like">
        <svg class="rating-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7.5 10.5v10.75H4a1.5 1.5 0 0 1-1.5-1.5V12a1.5 1.5 0 0 1 1.5-1.5h3.5Z"/>
          <path d="m7.5 10.5 4.6-6.2a2.1 2.1 0 0 1 3.75 1.65L14.9 10.5h4.2a2.25 2.25 0 0 1 2.16 2.89l-1.77 6.25a2.25 2.25 0 0 1-2.16 1.61H7.5"/>
        </svg>
        <span id="rgp-${postId}">0</span>
      </button>
      <div class="rate-bar-wrap">
        <div class="rate-bar-good" id="rg-${postId}" style="width:50%"></div>
        <div class="rate-bar-bad" id="rbd-${postId}" style="width:50%"></div>
      </div>
      <button class="btn-bad" id="bb-${postId}" aria-label="Dislike">
        <svg class="rating-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <g transform="rotate(180 12 12)">
            <path d="M7.5 10.5v10.75H4a1.5 1.5 0 0 1-1.5-1.5V12a1.5 1.5 0 0 1 1.5-1.5h3.5Z"/>
            <path d="m7.5 10.5 4.6-6.2a2.1 2.1 0 0 1 3.75 1.65L14.9 10.5h4.2a2.25 2.25 0 0 1 2.16 2.89l-1.77 6.25a2.25 2.25 0 0 1-2.16 1.61H7.5"/>
          </g>
        </svg>
        <span id="rbp-${postId}">0</span>
      </button>
     
    </div>
  `;
}

function renderEngagementPanel(postId) {
  return `
    <div class="engage-panel" id="ep-${postId}">
      <div class="opinion-label">YOUR OPINION</div>
      <textarea class="opinion-input" id="oi-${postId}" placeholder="What do you think? (max 300 chars)" maxlength="300"></textarea>
      <div class="opinion-footer">
        <span class="char-count" id="oc-${postId}">0 / 300</span>
        <button class="btn-submit" id="ob-${postId}" disabled>Post</button>
      </div>
      <div class="opinions-list" id="ol-${postId}">
        <div class="opinions-title">OPINIONS</div>
        <div class="no-opinions" id="oe-${postId}">
        
        No opinions yet. Be the first!</div>
      </div>
      <button class="btn-show-more" id="osm-${postId}">Show more ▾</button>
    </div>
  `;
}

function renderRateboxAndEngagement(postId) {
  return renderRatingsBar(postId) + renderEngagementPanel(postId);
}

// Wires up buttons, typing counter, panel toggle for one post.
// Call it after the HTML is in the DOM.
function attachEngagementEvents(postId) {
  var engageBtn = document.getElementById("bte-" + postId);
  var panel = document.getElementById("ep-" + postId);
  var input = document.getElementById("oi-" + postId);
  var submitBtn = document.getElementById("ob-" + postId);
  var goodBtn = document.getElementById("bg-" + postId);
  var badBtn = document.getElementById("bb-" + postId);
  var showMore = document.getElementById("osm-" + postId);

  if (engageBtn) {
    engageBtn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();

      var commentsPage = "/comments/?post_id=" + encodeURIComponent(postId);
      if (window.location.pathname.indexOf("/comments") === -1) {
        window.location.href = commentsPage;
      }
    });
  }

  if (input && submitBtn) {
    input.addEventListener("input", function () {
      var len = input.value.trim().length;
      var counter = document.getElementById("oc-" + postId);
      if (counter) {
        counter.textContent = len + " / 300";
        counter.style.color = len > 260 ? "#e07070" : "#444";
      }
      submitBtn.disabled = len === 0;
    });

    submitBtn.addEventListener("click", function () {
      submitOpinion(postId);
    });
  }

  if (goodBtn) {
    goodBtn.addEventListener("click", function () {
      submitRating(postId, "good");
    });
  }
  if (badBtn) {
    badBtn.addEventListener("click", function () {
      submitRating(postId, "bad");
    });
  }

  if (showMore && panel) {
    showMore.addEventListener("click", function () {
      panel.querySelectorAll(".opinion-card.hidden").forEach(function (c) {
        c.classList.remove("hidden");
        c.style.display = "";
      });
      showMore.classList.remove("visible");
    });
  }
}

// One call that does everything for a post: events + ratings + opinions

function initEngagement(postId) {
  attachEngagementEvents(postId);
  loadRatings(postId);
  loadOpinions(postId);
}

document.addEventListener("click", function (event) {
  var target = event.target;
  if (!(target instanceof Element)) return;

  var card = target.closest("[data-comments-post-id]");
  if (
    !card ||
    target.closest(
      "a, button, textarea, input, select, [contenteditable='true'], " +
        ".seeMore, .body-hashtag, .post-video, iframe, video, .rate-btns, .engage-panel, .article-read-link",
    )
  ) {
    return;
  }

  var postId = card.getAttribute("data-comments-post-id");
  if (!postId) return;
  window.location.href =
    card.getAttribute("data-comments-url") ||
    "/comments/?post_id=" + encodeURIComponent(postId);
});

function submitRating(postId, vote) {
  if (voted[postId]) return;
  fetch(API + "/ratings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ post_id: postId, vote: vote }),
  })
    .then(function (r) {
      return r.json();
    })
    .then(function (data) {
      if (data.good !== undefined) {
        voted[postId] = vote;
        var g = document.getElementById("bg-" + postId);
        var b = document.getElementById("bb-" + postId);
        if (g) g.className = "btn-good" + (vote === "good" ? " voted" : "");
        if (b) b.className = "btn-bad" + (vote === "bad" ? " voted" : "");
        loadRatings(postId);
      } else {
        notify("Failed to rate");
      }
    })
    .catch(function () {
      notify("No connection, please try again...");
    });
}

function loadRatings(postId) {
  fetch(API + "/ratings/" + postId)
    .then(function (r) {
      return r.json();
    })
    .then(function (data) {
      ratings[postId] = { good: data.good || 0, bad: data.bad || 0 };
      updateRatingBar(postId);
    })
    .catch(function () {
      if (!ratings[postId]) ratings[postId] = { good: 0, bad: 0 };
      updateRatingBar(postId);
    });
}

function updateRatingBar(postId) {
  if (!ratings[postId]) ratings[postId] = { good: 0, bad: 0 };
  var good = ratings[postId].good;
  var bad = ratings[postId].bad;
  var total = good + bad;
  var goodPct = total ? Math.round((good / total) * 100) : 50;
  var badPct = 100 - goodPct;

  var rg = document.getElementById("rg-" + postId);
  var rbd = document.getElementById("rbd-" + postId);
  var rgp = document.getElementById("rgp-" + postId);
  var rbp = document.getElementById("rbp-" + postId);
  if (!rg || !rbd || !rgp || !rbp) return;

  rg.style.width = goodPct + "%";
  rbd.style.width = badPct + "%";
  rgp.textContent = formatRatingCount(good);
  rbp.textContent = formatRatingCount(bad);
}


function submitOpinion(postId) {
  var input = document.getElementById("oi-" + postId);
  var btn = document.getElementById("ob-" + postId);
  if (!input || !btn) return;
  var text = input.value.trim();
  if (!text) return;

  btn.disabled = true;
  btn.textContent = "Posting...";

  var name =
    window._cachedUsername ||
    sessionStorage.getItem("jis_username") ||
    "Anonymous";
  var userId = window._cachedUserId || null;

  fetch(API + "/opinions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      post_id: postId,
      text: text,
      username: name,
      user_id: userId,
    }),
  })
    .then(function (r) {
      return r.json();
    })
    .then(function (data) {
      if (data.success) {
        input.value = "";
        btn.textContent = "Post";
        btn.disabled = true;
        loadOpinions(postId);
        notify("Opinion posted!");
      } else {
        btn.disabled = false;
        btn.textContent = "Post";
        notify("Failed to post");
      }
    })
    .catch(function () {
      btn.disabled = false;
      btn.textContent = "Post";
      notify("No connection");
    });
}

function loadOpinions(postId) {
  fetch(API + "/opinions/" + postId)
    .then(function (r) {
      return r.json();
    })
    .then(function (opinions) {
      renderOpinions(postId, opinions);
    })
    .catch(function () {});
}

function renderOpinions(postId, opinions) {
  // API can return an error object instead of a list
  if (!Array.isArray(opinions)) return;

  var list = document.getElementById("ol-" + postId);
  var empty = document.getElementById("oe-" + postId);
  var showMore = document.getElementById("osm-" + postId);
  var cc = document.getElementById("cc-" + postId);
  var metaCc = document.getElementById("cc-meta-" + postId);
  if (!list || !empty || !showMore) return;

  list.querySelectorAll(".opinion-card").forEach(function (c) {
    c.remove();
  });

  if (cc) cc.textContent = opinions.length;
  if (metaCc) metaCc.textContent = opinions.length;

  if (opinions.length === 0) {
    empty.style.display = "block";
    showMore.classList.remove("visible");
    return;
  }
  empty.style.display = "none";

  opinions.forEach(function (op, i) {
    var badge = "";
    if (op.username && op.username !== "Anonymous") {
      badge = _makeBadge(op.tier, 30);
    }
    var card = document.createElement("div");
    card.className = "opinion-card" + (i > 0 ? " hidden" : "");
    card.style.display = i > 0 ? "none" : "";
    card.innerHTML = `
      <div class="opinion-user">${escapeHtml(op.username || "Anonymous")}${badge}</div>
      <div class="opinion-text">${formatBody(op.text)}</div>
      <div class="opinion-time">${formatTime(op.time)}</div>
    `;
    list.appendChild(card);
  });

  if (opinions.length > 1) showMore.classList.add("visible");
}

function showSkeleton(containerId, count) {
  count = count || 3;
  var el = document.getElementById(containerId);
  if (!el) return;
  var card = `
    <div class="skeleton-card">
      <div class="skeleton skeleton-label"></div>
      <div class="skeleton skeleton-headline"></div>
      <div class="skeleton skeleton-headline-short"></div>
      <div class="skeleton skeleton-img"></div>
      <div class="skeleton skeleton-text"></div>
      <div class="skeleton skeleton-text"></div>
      <div class="skeleton skeleton-text-short"></div>
      <div class="skeleton skeleton-time"></div>
    </div>
  `;
  el.innerHTML = card.repeat(count);
}

function showPollSkeleton() {
  ["poll1", "poll2", "poll3", "poll4"].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = `
      <div class="skeleton skeleton-poll-img"></div>
      <div class="skeleton skeleton-poll-text"></div>
    `;
  });
}

function showTickerSkeleton() {
  var el = document.getElementById("ticker");
  if (!el) return;
  el.innerHTML = `
  
  <div class="skeleton skeleton-ticker"></div>
`;
}

(function () {
  var style = document.createElement("style");

  style.textContent = `
    @keyframes shimmer {
      0%   { background-position: -600px 0; }
      100% { background-position: 600px 0; }
    }

    .skeleton {
      display: block;
      width: 100%;
      max-width: 100%;
      box-sizing: border-box;
      background: linear-gradient(
        90deg,
        #1a1a1a 25%,
        #2a2a2a 50%,
        #1a1a1a 75%
      );
      background-size: 600px 100%;
      animation: shimmer 1.4s infinite linear;
      border-radius: 6px;
    }

    .skeleton-card {
      width: 100%;
      box-sizing: border-box;
      padding: 16px 0;
      border-bottom: 1px solid #222;
      margin-bottom: 12px;
    }

    .skeleton-label {
      width: 80px;
      height: 12px;
      margin-bottom: 10px;
    }

    .skeleton-headline {
      width: 90%;
      height: 20px;
      margin-bottom: 8px;
    }

    .skeleton-headline-short {
      width: 60%;
      height: 20px;
      margin-bottom: 14px;
    }

    .skeleton-img {
      width: 100%;
      height: 400px;
      margin-bottom: 10px;
      border-radius: 8px;
    }

    .skeleton-text {
      width: 100%;
      height: 13px;
      margin-bottom: 6px;
    }

    .skeleton-text-short {
      width: 70%;
      height: 13px;
      margin-bottom: 14px;
    }

    .skeleton-time {
      width: 120px;
      height: 11px;
      margin-top: 8px;
    }

    .skeleton-poll-img {
      width: 100%;
      height: 120px;
      border-radius: 6px;
      margin-bottom: 8px;
    }

    .skeleton-poll-text {
      width: 80%;
      height: 13px;
      margin: 0 auto;
    }

    .skeleton-ticker {
      width: 60%;
      height: 14px;
      margin: 8px auto;
    }

    .body-link {
      color: #3b9cff;
      text-decoration: underline;
      word-break: break-all;
      cursor: pointer;
    }

    .body-link:hover {
      opacity: 0.8;
    }

    .article-body a {
      pointer-events: auto;
      position: relative;
      z-index: 5;
    }

    .body-hashtag {
      color: #3b9cff;
      cursor: pointer;
    }

    .body-hashtag:hover {
      text-decoration: underline;
    }
  `;

  document.head.appendChild(style);
})();
const API_BASE = 'https://jisscrol-opinions.onrender.com';
const SITE_URL = 'https://jiscrol.com';
function renderArticleByline(article = {}) {
  const postId = escapeHtml(article.id ?? '');
  const headline = escapeHtml(article.headline || '');

  return `<div class="article-byline">
    <img src="/pics/logog.svg" alt="" aria-hidden="true">
    <span>By JiScroL</span>
    <button class="hiconbtn share-btn" type="button" aria-label="Share article"
            data-id="${postId}"
            data-headline="${headline}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.4"/></svg>
    </button>
    <div>
      ${article.id ? bookmarkButtonMarkup(article.id) : ''}
      
    </div>
    <div class="artlcom">
    
    <button class="btn-engage" id="bte-${postId}" type="button" aria-label="View comments">
      <svg class="commentbtn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.3c-1.3 0-2.5-.3-3.6-.8L3 21l1.6-4.9A8.1 8.1 0 0 1 3.5 11.5 8.4 8.4 0 0 1 12 3.2a8.4 8.4 0 0 1 9 8.3z"/>
      </svg>
      <span id="cc-meta-${postId}">0</span>
      <p class='artl'>Comments</p>
    </button>
    </div>
  </div>`;
}
var bookmarkedIds = new Set();
var bookmarkPending = {};

function getAccessToken() {
  return sb.auth.getSession().then(function (r) {
    return r.data.session ? r.data.session.access_token : null;
  });
}

function bookmarkButtonMarkup(articleId) {
  var saved = bookmarkedIds.has(articleId);
  return (
    '<button type="button" class="btnBookmark' + (saved ? " saved" : "") + '"' +
    ' data-bookmark-id="' + escapeHtml(articleId) + '"' +
    ' aria-pressed="' + saved + '"' +
    ' aria-label="' + (saved ? "Remove bookmark" : "Save article") + '">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>' +
      "</svg>" + 
    "</button>" 
  );
}

function syncBookmarkButtons() {
  document.querySelectorAll(".btnBookmark").forEach(function (btn) {
    var saved = bookmarkedIds.has(btn.dataset.bookmarkId);
    btn.classList.toggle("saved", saved);
    btn.setAttribute("aria-pressed", String(saved));
    btn.setAttribute("aria-label", saved ? "Remove bookmark" : "Save article");
  });
}

function loadBookmarks() {
  getAccessToken().then(function (token) {
    if (!token) return;
    fetch(API + "/bookmarks/ids", {
      headers: { Authorization: "Bearer " + token },
    })
      .then(function (res) { return res.ok ? res.json() : []; })
      .then(function (ids) {
        bookmarkedIds = new Set(ids);
        syncBookmarkButtons();
      })
      .catch(function () {});
  });
}

function toggleBookmark(articleId) {
  if (bookmarkPending[articleId]) return;

  getAccessToken().then(function (token) {
    if (!token) {
      if (typeof window.notify === "function") {
        window.notify("Log in to save articles.", "info");
      }
      return;
    }

    var wasSaved = bookmarkedIds.has(articleId);
    if (wasSaved) bookmarkedIds.delete(articleId);
    else bookmarkedIds.add(articleId);
    syncBookmarkButtons();
    bookmarkPending[articleId] = true;

    fetch(API + "/articles/" + encodeURIComponent(articleId) + "/bookmark", {
      method: wasSaved ? "DELETE" : "PUT",
      headers: { Authorization: "Bearer " + token },
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        if (typeof window.notify === "function") {
          window.notify(wasSaved ? "Removed from saved" : "Saved", "success", 1800);
        }
      })
      .catch(function () {
        if (wasSaved) bookmarkedIds.add(articleId);
        else bookmarkedIds.delete(articleId);
        syncBookmarkButtons();
        if (typeof window.notify === "function") {
          window.notify("Couldn't update your saved list.", "error");
        }
      })
      .finally(function () {
        delete bookmarkPending[articleId];
      });
  });
}

document.addEventListener("click", function (event) {
  var btn = event.target.closest && event.target.closest(".btnBookmark");
  if (!btn) return;
  event.preventDefault();
  event.stopPropagation();
  toggleBookmark(btn.dataset.bookmarkId);
});
function buildShareUrl(articleId) {
  if (!articleId) return window.location.href;
  return `${SITE_URL}/share/${encodeURIComponent(articleId)}`;
}

async function shareArticle(articleId, headline) {
  const shareUrl = buildShareUrl(articleId);
  const shareTitle = headline ? String(headline).slice(0, 100) : document.title;
  try {
    if (navigator.share) {
      await navigator.share({ title: shareTitle, url: shareUrl });
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl);
      if (typeof setStatus === 'function') setStatus('Link copied to clipboard.', 'success');
    } else {
      window.prompt('Copy this link:', shareUrl);
    }
  } catch (error) {
    if (error?.name === 'AbortError') return;
    window.prompt('Copy this link:', shareUrl);
  }
}

document.addEventListener('click', function (e) {
  const btn = e.target.closest('.share-btn');
  if (!btn) return;
  e.preventDefault();
  shareArticle(btn.dataset.id, btn.dataset.headline);
});

window.openJiSearch = function (q) {
  q = String(q || "").replace(/^#/, "");
  window.location.href = "/search/" + (q ? "?q=" + encodeURIComponent(q) : "");
};
function attachSeeMore(postId) {
  var seeMore = document.getElementById("sm-" + postId);
  if (!seeMore) return;
  seeMore.addEventListener("click", function () {
    toggleBody(postId, seeMore.getAttribute("data-body"));
  });
}
var BODY_LIMIT = 220;

//  ARTICLE MEDIA

function legacyMediaFromPost(post) {
  var items = [];
  [["img", "img_type"], ["img2", "img2_type"]].forEach(function (pair) {
    var src = post[pair[0]];
    if (!src) return;
    items.push({
      type: post[pair[1]] === "video" ? "video" : "image",
      url: src,
      provider: null,
      embedUrl: null,
    });
  });
  return items;
}

function renderArticleImages(post) {
  var items = post.media && post.media.length ? post.media : legacyMediaFromPost(post);

  if (items.length === 2) {
    return `<div class="article-images">${items
      .map(function (item) { return renderArticleMediaItem(item, true); })
      .join("")}</div>`;
  }

  if (items.length === 1) {
    return renderArticleMediaItem(items[0], false, "p1");
  }

  return "";
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}


function renderArticleReadLink(post) {
  if (!post || !post.read_link) return "";

  try {
    var value = String(post.read_link).trim();
    if (!/^[a-z][a-z\d+.-]*:/i.test(value)) value = "https://" + value;
    var url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";

    var displayText = String(post.read_text || "Read more");
    var safeUrl = escapeHtml(url.href);
    return `<div class="article-read-link"><a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(displayText)}</a><details><summary aria-label="Show destination URL"></summary><a class="article-read-link-url" href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeUrl}</a></details></div>`;
  } catch (error) {
    console.warn("Invalid article read link:", error);
    return "";
  }
}

function renderArticleMediaItem(item, framed, id) {
  var idAttr = id ? ` id="${id}"` : "";

  if (item.type === "video" || item.type === "embed") {
    var mediaHtml = renderVideoEmbed(item, framed);
    if (!mediaHtml) return "";
    var frameClass = framed ? " article-image-frame" : "";
    return `<div class="post-video${frameClass}"${idAttr}>${mediaHtml}</div>`;
  }

  var src = escapeHtml(item.url);

  if (framed) {
    return `
      <div class="article-image-frame">
        <img class="article-image-backdrop" src="${src}" alt="" aria-hidden="true">
        <img class="article-image" src="${src}" alt="photo">
      </div>
    `;
  }

  return `<img src="${src}" alt="photo"${idAttr}>`;
}

function renderVideoEmbed(item, fillFrame) {
  if (item.type === "video") {
    var safeSrc = escapeHtml(item.url);
    var backdrop = fillFrame
      ? `<video class="article-image-backdrop post-video-backdrop" autoplay muted loop playsinline preload="metadata" aria-hidden="true" tabindex="-1" src="${safeSrc}"></video>`
      : "";
    return `${backdrop}
      <video class="post-video-main" muted loop playsinline preload="auto" src="${safeSrc}">Your browser does not support video playback.</video>
      <div class="post-video-controls" role="group" aria-label="Video controls">
        <button class="post-video-control post-video-mute is-muted" type="button" data-video-action="mute" aria-label="Unmute video">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z"/><path class="video-mute-mark" d="m16 9 5 6m0-6-5 6"/></svg>
        </button>
        <button class="post-video-control post-video-play" type="button" data-video-action="play" aria-label="Pause video">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
        </button>
        <input class="post-video-seek" type="range" min="0" max="1000" value="0" aria-label="Seek video">
        <span class="post-video-time" aria-live="off">0:00 / 0:00</span>
        <button class="post-video-control post-video-fullscreen" type="button" data-video-action="fullscreen" aria-label="Enter fullscreen">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v2H6v4H4V4zm10 0h6v6h-2V6h-4V4zM4 14h2v4h4v2H4v-6zm14 4v-4h2v6h-6v-2h4z"/></svg>
        </button>
      </div>`;
  }

  // type === "embed": backend supplies a ready-made embedUrl
  if (!item.embedUrl) {
    console.error("Cannot render article media: embed has no embedUrl.");
    return "";
  }

  var url;
  try {
    url = new URL(item.embedUrl);
  } catch (error) {
    console.error("Cannot render article media: invalid embed URL.", error);
    return "";
  }
  if (url.protocol !== "https:") {
    console.error("Cannot render article media: embed must be https.");
    return "";
  }

  var isTwitch = item.provider === "twitch";
  if (isTwitch) url.searchParams.set("parent", window.location.hostname);

  url.searchParams.set("autoplay", isTwitch ? "true" : "1");
  if (item.provider === "vimeo") {
    url.searchParams.set("muted", "1");
  } else if (isTwitch) {
    url.searchParams.set("muted", "true");
  } else {
    url.searchParams.set("mute", "1");
  }

  return `<iframe src="${escapeHtml(url.href)}" title="Article video" loading="lazy" allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
}

document.addEventListener(
  "error",
  function (event) {
    var video = event.target;
    if (!(video instanceof HTMLVideoElement)) return;

    var wrapper = video.closest(".post-video");
    if (!wrapper) return;

    if (video.classList.contains("post-video-backdrop")) {
      video.remove();
      return;
    }

    console.error(
      "Article video could not be loaded:",
      video.currentSrc || video.src,
      video.error,
    );

    var message = document.createElement("p");
    message.className = "post-video-error";
    message.textContent =
      "This video is unavailable. Its source may be offline or may not allow playback here.";
    wrapper.replaceChildren(message);
    wrapper.classList.add("media-error");
  },
  true,
);

function formatVideoClock(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  var totalSeconds = Math.floor(seconds);
  var minutes = Math.floor(totalSeconds / 60);
  var remainder = String(totalSeconds % 60).padStart(2, "0");
  if (minutes >= 60) {
    return Math.floor(minutes / 60) + ":" + String(minutes % 60).padStart(2, "0") + ":" + remainder;
  }
  return minutes + ":" + remainder;
}

var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
var ICON_MUTED = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z"/><path class="video-mute-mark" d="m16 9 5 6m0-6-5 6"/></svg>';
var ICON_VOLUME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z"/><path class="video-volume-mark" d="M16 9a5 5 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/></svg>';

function updateArticleVideoControls(video) {
  var wrapper = video.closest(".post-video");
  if (!wrapper) return;

  var seek = wrapper.querySelector(".post-video-seek");
  var time = wrapper.querySelector(".post-video-time");
  var playButton = wrapper.querySelector(".post-video-play");
  var muteButton = wrapper.querySelector(".post-video-mute");
  var fullscreenButton = wrapper.querySelector(".post-video-fullscreen");
  if (!seek || !time || !playButton || !muteButton || !fullscreenButton) return;

  var duration = Number.isFinite(video.duration) ? video.duration : 0;
  var currentTime = Number.isFinite(video.currentTime) ? video.currentTime : 0;
  seek.value = duration ? String(Math.round((currentTime / duration) * 1000)) : "0";
  seek.style.setProperty("--video-progress", Number(seek.value) / 10 + "%");
  time.textContent = formatVideoClock(currentTime) + " / " + formatVideoClock(duration);

  // Only touch the buttons when their state changes (timeupdate fires constantly;
  // rewriting innerHTML every time can swallow taps)
  var playState = video.paused ? "paused" : "playing";
  if (playButton.dataset.state !== playState) {
    playButton.dataset.state = playState;
    playButton.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
    playButton.innerHTML = video.paused ? ICON_PLAY : ICON_PAUSE;
  }

  var muteState = video.muted ? "muted" : "sound";
  if (muteButton.dataset.state !== muteState) {
    muteButton.dataset.state = muteState;
    muteButton.setAttribute("aria-label", video.muted ? "Unmute video" : "Mute video");
    muteButton.classList.toggle("is-muted", video.muted);
    muteButton.innerHTML = video.muted ? ICON_MUTED : ICON_VOLUME;
  }

  fullscreenButton.setAttribute(
    "aria-label",
    document.fullscreenElement === wrapper ? "Exit fullscreen" : "Enter fullscreen",
  );
}

var articleVideosMuted = true;
var activeArticleVideo = null;
var visibleArticleVideos = new WeakSet();

function startArticleVideo(video) {
  document.querySelectorAll(".post-video-main").forEach(function (otherVideo) {
    if (otherVideo === video) return;
    delete otherVideo.dataset.resumeAfterScroll;
    if (!otherVideo.paused) otherVideo.pause();
  });

  activeArticleVideo = video;
  video.muted = articleVideosMuted;
  video.play().catch(function () {
    if (activeArticleVideo === video) activeArticleVideo = null;
    console.error("Article video playback could not start:", error);
    startNextVisibleArticleVideo();
  });
}

function startNextVisibleArticleVideo() {
  if (activeArticleVideo && !activeArticleVideo.paused) return;

  var candidate = Array.from(document.querySelectorAll(".post-video-main")).find(
    function (video) {
      if (
        video.dataset.resumeAfterScroll !== "true" &&
        video.dataset.autoPlayPending !== "true"
      ) {
        return false;
      }
      return visibleArticleVideos.has(video);
    },
  );

  if (candidate) {
    delete candidate.dataset.resumeAfterScroll;
    delete candidate.dataset.autoPlayPending;
    startArticleVideo(candidate);
  }
}

document.addEventListener("click", function (event) {
  var button = event.target.closest && event.target.closest("[data-video-action]");
  if (!button) return;

  var wrapper = button.closest(".post-video");
  var video = wrapper && wrapper.querySelector(".post-video-main");
  if (!video) return;

  var action = button.dataset.videoAction;

  if (action === "play") {
    if (video.paused) {
      startArticleVideo(video);
    } else {
      // user paused on purpose: don't let scroll logic auto-restart it
      delete video.dataset.resumeAfterScroll;
      delete video.dataset.autoPlayPending;
      video.pause();
    }
  } else if (action === "mute") {
    articleVideosMuted = !video.muted;
    document.querySelectorAll(".post-video-main").forEach(function (articleVideo) {
      articleVideo.muted = articleVideosMuted;
      updateArticleVideoControls(articleVideo);
    });
  } else if (action === "fullscreen") {
    var request;
    if (document.fullscreenElement === wrapper) {
      if (document.exitFullscreen) request = document.exitFullscreen();
    } else if (wrapper.requestFullscreen) {
      request = wrapper.requestFullscreen();
    } else if (video.webkitEnterFullscreen) {
      // iPhone Safari can only fullscreen the <video> itself
      video.webkitEnterFullscreen();
    }
    if (request && request.catch) {
      request.catch(function (error) {
        console.error("Article video fullscreen could not be changed:", error);
      });
    }
  }
  updateArticleVideoControls(video);
});

document.addEventListener("input", function (event) {
  var seek = event.target.closest && event.target.closest(".post-video-seek");
  if (!seek) return;

  var wrapper = seek.closest(".post-video");
  var video = wrapper && wrapper.querySelector(".post-video-main");
  if (!video || !Number.isFinite(video.duration)) return;

  video.currentTime = (Number(seek.value) / 1000) * video.duration;
  updateArticleVideoControls(video);
});

["durationchange", "loadedmetadata", "timeupdate", "play", "pause", "volumechange", "ended"].forEach(
  function (eventName) {
    document.addEventListener(
      eventName,
      function (event) {
        var articleVideo = event.target;
        if (
          !(articleVideo instanceof HTMLVideoElement) ||
          !articleVideo.classList.contains("post-video-main")
        ) {
          return;
        }

        if (event.type === "play") {
          var playingVideo = articleVideo;
          document.querySelectorAll(".post-video-main").forEach(function (otherVideo) {
            if (otherVideo === playingVideo) return;
            delete otherVideo.dataset.resumeAfterScroll;
            if (!otherVideo.paused) otherVideo.pause();
          });
          activeArticleVideo = playingVideo;
        } else if (event.type === "pause" && activeArticleVideo === articleVideo) {
          activeArticleVideo = null;
          window.setTimeout(startNextVisibleArticleVideo, 0);
        }
        updateArticleVideoControls(articleVideo);
      },
      true,
    );
  },
);

document.addEventListener("fullscreenchange", function () {
  document.querySelectorAll(".post-video-main").forEach(updateArticleVideoControls);
});

var articleVideoObserver = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      var video = entry.target;
      var wrapper = video.closest(".post-video");
      if (!wrapper) return;

      if (entry.isIntersecting) {
        visibleArticleVideos.add(video);
      } else {
        visibleArticleVideos.delete(video);
      }

      var backdrop = wrapper.querySelector(".post-video-backdrop");
      if (entry.isIntersecting) {
        if (backdrop && backdrop.paused) {
          backdrop.play().catch(function (error) {
            console.error("Article video backdrop could not resume:", error);
          });
        }
        if (
          !activeArticleVideo &&
          (video.dataset.resumeAfterScroll === "true" ||
            video.dataset.autoPlayPending === "true")
        ) {
          delete video.dataset.resumeAfterScroll;
          delete video.dataset.autoPlayPending;
          startArticleVideo(video);
        }
        return;
      }

      if (!video.paused) {
        video.dataset.resumeAfterScroll = "true";
        video.pause();
      }
      if (backdrop && !backdrop.paused) backdrop.pause();
    });
  },
  { threshold: 0.15 },
);

var observedArticleVideos = new WeakSet();

function observeArticleVideos(node) {
  if (!(node instanceof Element)) return;

  var videos = [];
  if (node.matches(".post-video-main")) videos.push(node);
  videos.push.apply(videos, node.querySelectorAll(".post-video-main"));

  videos.forEach(function (video) {
    if (observedArticleVideos.has(video)) return;
    observedArticleVideos.add(video);
    video.muted = articleVideosMuted;
    video.dataset.autoPlayPending = "true";
    articleVideoObserver.observe(video);
  });
}

onReady(function () {
  document.querySelectorAll(".post-video-main").forEach(observeArticleVideos);

  new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      mutation.addedNodes.forEach(observeArticleVideos);
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
});

function toggleBody(postId, encodedBody) {
  var el = document.getElementById("body-text-" + postId);
  var btn = document.getElementById("sm-" + postId);
  if (!el || !btn) return;
  var full = decodeURIComponent(encodedBody);

  if (btn.textContent === "see less") {
    el.innerHTML = formatBody(truncateBody(full, BODY_LIMIT)) + "...";
    btn.textContent = "see more";
  } else {
    el.innerHTML = formatBody(full);
    btn.textContent = "see less";
  }
}

function renderBody(post) {
  if (!post.body) return "";

  var isLong = post.body.length > BODY_LIMIT;
  var shown = isLong
    ? formatBody(truncateBody(post.body, BODY_LIMIT)) + "..."
    : formatBody(post.body);

  return `
    <p class="article-body" id="body-${post.id}">
      <span id="body-text-${post.id}">${shown}</span>${
        isLong
          ? ` <span class="seeMore" id="sm-${post.id}" data-body="${encodeURIComponent(post.body)}">see more</span>`
          : ""
      }
    </p>
  `;
}

(function () {
  var host = document.getElementById("site-footer");
  if (!host) return;

  var LINKS = {
    terms: "/about/",
    email: "contact.jiscrol@gmail.com",           // confirm this address
    x: "https://x.com/JiScroL",  // put your real X/Twitter handle
    whatsapp: "https://wa.me/256765247503",
    tiktok: "https://tiktok.com/@jiscrol"  // put your real handle
  };

  var ICONS = {
    x: '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>',
    whatsapp: '<path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.38 1.26 4.8L2 22l5.43-1.37c1.37.73 2.93 1.15 4.61 1.15 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm4.96 13.06c-.21.59-1.22 1.13-1.67 1.19-.45.06-.87.21-2.94-.61-2.47-1-4.03-3.51-4.15-3.67-.12-.16-.99-1.32-.99-2.52s.63-1.79.85-2.03c.22-.24.48-.3.64-.3h.46c.15 0 .35-.06.55.42.21.49.71 1.73.77 1.86.06.12.1.27.02.43-.08.16-.12.26-.24.4-.12.14-.25.31-.36.42-.12.12-.24.24-.1.48.14.24.62.99 1.32 1.6.9.8 1.66 1.05 1.9 1.17.24.12.38.1.52-.06.14-.16.6-.7.76-.94.16-.24.32-.2.54-.12.22.08 1.39.66 1.63.78.24.12.4.18.46.28.06.1.06.56-.15 1.15z"/>',
    tiktok: '<path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V9.05a8.2 8.2 0 004.79 1.52V7.13a4.85 4.85 0 01-1.02-.44z"/>'
  };

  var SOCIALS = [
    { key: "x", label: "JiScroL on X" },
    { key: "whatsapp", label: "JiScroL on WhatsApp", color: "#25D366" },
    { key: "tiktok", label: "JiScroL on TikTok" }
  ];

  var social = SOCIALS.map(function (s) {
    return '<a href="' + LINKS[s.key] + '" target="_blank" rel="noopener noreferrer" aria-label="' + s.label + '">' +
      '<svg viewBox="0 0 24 24" fill="' + (s.color || "currentColor") + '" aria-hidden="true">' + ICONS[s.key] + "</svg></a>";
  }).join("");

  var contact = host.hasAttribute("data-full")
    ? '<p class="foot-line">Contact: <a href="mailto:' + LINKS.email + '">' + LINKS.email + "</a></p>"
    : "";

  var year = new Date().getFullYear();

  host.innerHTML =
    '<footer class="about_us">' +
      '<p class="foot-line">©' + year + " JiScroL · " +
        '<a href="' + LINKS.terms + '">Terms of use</a></p>' +
      contact +
      '<nav class="social" aria-label="Social links">' + social + "</nav>" +
    "</footer>";
})();(function () {
  var API = "https://jisscrol-opinions.onrender.com";

  var root = document.getElementById("discover");
  if (!root) return;

  var chipsEl = document.getElementById("dc-chips");
  var shuffleBtn = document.getElementById("dc-shuffle");

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function showMessage(text) {
    chipsEl.innerHTML = "";
    chipsEl.appendChild(el("div", "dc-empty", text));
  }

  function renderChips(list) {
    chipsEl.innerHTML = "";

    var unique = new Map();
    list.forEach(function (k) {
      var name = String(k.name || k.keyword || "").trim();
      if (!name) return;

      var key = name.toLocaleLowerCase();
      var count = Number(k.count);
      if (!Number.isFinite(count) || count < 1) count = 1;

      if (unique.has(key)) {
        var existing = unique.get(key);
        existing.count = Math.max(existing.count, count);
      } else {
        unique.set(key, {
          name: name,
          keyword: k.keyword || name,
          count: count
        });
      }
    });

    var items = Array.from(unique.values()).sort(function (a, b) {
      return b.count - a.count;
    });
    var rows = [el("div", "dc-chip-row"), el("div", "dc-chip-row")];
    var splitIndex = Math.ceil(items.length / 2);

    items.forEach(function (item, i) {
      var a = el("a", "dc-chip");
      a.appendChild(el("span", "dc-chip-name", item.name));
      if (item.count > 1) {
        a.appendChild(el("span", "dc-chip-count", item.count + "\u00D7"));
      }
      a.href = "/search/?q=" + encodeURIComponent(item.keyword);
      a.setAttribute("aria-label", item.name + " " + item.count + " " + (item.count === 1 ? "mention" : "mentions"));
      a.style.animationDelay = (i * 25) + "ms";
      rows[i < splitIndex ? 0 : 1].appendChild(a);
    });

    rows.forEach(function (row, i) {
      if (row.children.length) chipsEl.appendChild(row);
    });
  }

  function loadChips() {
    fetch(API + "/articles/discover?limit=30")
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (list) {
        if (!Array.isArray(list) || !list.length) return showMessage("No keywords yet.");
        renderChips(list);
      })
      .catch(function (err) {
        console.error("discover chips failed:", err);
        showMessage("");
      });
  }

  if (shuffleBtn) {
    shuffleBtn.addEventListener("click", function () {
      shuffleBtn.classList.add("spin");
      setTimeout(function () { shuffleBtn.classList.remove("spin"); }, 400);
      loadChips();   // new random pick of keywords
    });
  }

  loadChips();
})();