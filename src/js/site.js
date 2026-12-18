(function () {
  // Menu button on small screens
  var btn = document.querySelector(".navbtn"), nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Close menu" : "Menu";
    });
  }

  // Shows: the site is rebuilt only when someone edits it, so the page itself
  // checks today's date, retires shows that have ended and flags one that is on.
  var now = new Date();
  var today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  document.querySelectorAll("[data-autohide]").forEach(function (list) {
    var pastList = list.dataset.pastTarget && document.getElementById(list.dataset.pastTarget);
    var kept = 0;
    Array.prototype.slice.call(list.children).forEach(function (item) {
      if (item.dataset.end && item.dataset.end < today) {
        if (pastList) pastList.insertBefore(item, pastList.firstChild);
        else item.remove();
        return;
      }
      kept++;
      if (item.dataset.start <= today) {
        item.classList.add("is-now");
        var flag = item.querySelector(".flag--now");
        if (flag) flag.hidden = false;
      }
    });
    var empty = list.parentNode.querySelector("[data-empty]");
    if (empty) empty.hidden = kept > 0;
    if (!kept) list.hidden = true;
  });

  // Photo viewer
  document.querySelectorAll("[data-lightbox]").forEach(function (group) {
    var photos = Array.prototype.slice.call(group.querySelectorAll(".photo"));
    if (!photos.length || !window.HTMLDialogElement) return;
    var dlg = document.createElement("dialog");
    dlg.className = "lightbox";
    dlg.setAttribute("aria-label", "Photo viewer");
    dlg.innerHTML =
      '<div class="lightbox__stage"><button type="button" class="lightbox__close">Close</button>' +
      '<div class="lightbox__img"></div><div class="lightbox__bar"><p class="lightbox__cap"></p>' +
      '<div class="lightbox__nav"><button type="button" data-step="-1">Previous</button><button type="button" data-step="1">Next</button></div></div></div>';
    document.body.appendChild(dlg);
    var stage = dlg.querySelector(".lightbox__img"), cap = dlg.querySelector(".lightbox__cap"), at = 0;
    function show(i) {
      at = (i + photos.length) % photos.length;
      var src = photos[at].querySelector("picture") || photos[at].querySelector("img");
      var copy = src.cloneNode(true);
      copy.querySelectorAll("source").forEach(function (s) { s.setAttribute("sizes", "100vw"); });
      var img = copy.tagName === "IMG" ? copy : copy.querySelector("img");
      img.setAttribute("sizes", "100vw");
      img.removeAttribute("loading");
      stage.replaceChildren(copy);
      var c = photos[at].querySelector(".photo__cap");
      cap.textContent = (c ? c.textContent + "  " : "") + "(" + (at + 1) + " of " + photos.length + ")";
    }
    photos.forEach(function (p, i) { p.addEventListener("click", function () { show(i); dlg.showModal(); }); });
    dlg.querySelector(".lightbox__close").addEventListener("click", function () { dlg.close(); });
    dlg.querySelectorAll("[data-step]").forEach(function (b) { b.addEventListener("click", function () { show(at + Number(b.dataset.step)); }); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") show(at + 1);
      if (e.key === "ArrowLeft") show(at - 1);
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target === stage) dlg.close(); });
    dlg.addEventListener("close", function () { photos[at].focus(); });
  });

  // Resources search
  var filter = document.getElementById("filter");
  if (filter) {
    var none = document.getElementById("filter-empty");
    filter.addEventListener("input", function () {
      var q = filter.value.trim().toLowerCase(), any = false;
      document.querySelectorAll(".res").forEach(function (sec) {
        var secHit = false;
        sec.querySelectorAll(".res__group, .res > .reslist").forEach(function (grp) {
          var grpHit = false;
          var head = grp.querySelector("h3");
          var headMatch = head && head.textContent.toLowerCase().indexOf(q) > -1;
          grp.querySelectorAll(".res-item").forEach(function (it) {
            var hit = !q || headMatch || it.textContent.toLowerCase().indexOf(q) > -1;
            it.hidden = !hit;
            if (hit) grpHit = true;
          });
          if (grp.classList.contains("res__group")) grp.hidden = !grpHit;
          if (grpHit) secHit = true;
        });
        sec.hidden = !secHit;
        if (secHit) any = true;
      });
      none.hidden = any;
    });
  }
})();
