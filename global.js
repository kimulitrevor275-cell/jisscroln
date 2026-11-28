const navigation = document.getElementById('jis-search-icon');
let lastScrollY = 0;

window.addEventListener('scroll', () => {
  const currentScrollY = window.scrollY;

  if (currentScrollY > lastScrollY + 50) {
    if (navigation) navigation.classList.add('hide');
  } else if (currentScrollY < lastScrollY - 50) {
    if (navigation) navigation.classList.remove('hide');
  }

  lastScrollY = currentScrollY;
});


(function () {
  var region = null;

  function getRegion() {
    if (region) return region;
    region = document.createElement("div");
    region.className = "toast-region";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    document.body.appendChild(region);
    return region;
  }

  window.notify = function (message, type, duration) {
    type = type || "info";
    duration = duration === undefined ? 4000 : duration;
    var host = getRegion();


    var existing = Array.from(host.children).find(function (t) {
      return t.dataset.msg === message;
    });
    if (existing) {
      existing.classList.remove("show");
      void existing.offsetWidth;
      existing.classList.add("show");
      return;
    }

    var toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.dataset.msg = message;

    var text = document.createElement("span");
    text.className = "toast-text";
    text.textContent = message;          

    var close = document.createElement("button");
    close.type = "button";
    close.className = "toast-close";
    close.setAttribute("aria-label", "Dismiss");
    close.textContent = "";

    toast.appendChild(text);
    toast.appendChild(close);
    host.appendChild(toast);
    requestAnimationFrame(function () { toast.classList.add("show"); });

    var timer;
    function remove() {
      clearTimeout(timer);
      toast.classList.remove("show");
      setTimeout(function () { toast.remove(); }, 250);
    }
    function start() { if (duration > 0) timer = setTimeout(remove, duration); }

    close.addEventListener("click", remove);
    toast.addEventListener("mouseenter", function () { clearTimeout(timer); });
    toast.addEventListener("mouseleave", start);
    start();


    while (host.children.length > 3) host.firstChild.remove();
  };
})();

document.addEventListener("click", function (event) {
  var button = event.target.closest(".pageInfo");
  if (!button) return;

  var summary = document.getElementById(button.getAttribute("aria-controls"));
  if (!summary) {
    console.error("Page information panel is missing.");
    return;
  }

  var expanded = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!expanded));
  summary.hidden = expanded;
});
