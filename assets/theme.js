// Applies the saved light/dark choice before the page draws, so there's no flash.
(function () {
  try {
    var t = localStorage.getItem("pycfa-theme");
    if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
  } catch (e) {}
})();
