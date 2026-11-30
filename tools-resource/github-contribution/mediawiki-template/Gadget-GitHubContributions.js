(function () {
  "use strict";

  var apiBase = "https://github-contributions-api.jogruber.de/v4/";
  var username = "kangwuyi";
  var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var currentYear = new Date().getFullYear();

  function formatNumber(value) {
    return new Intl.NumberFormat("en-US").format(value);
  }

  function formatDate(dateString, options) {
    return new Intl.DateTimeFormat("en-US", options).format(new Date(dateString + "T00:00:00"));
  }

  function appendYearOptions(select) {
    var lastYear = document.createElement("option");
    lastYear.value = "last";
    lastYear.textContent = "Last year";
    select.appendChild(lastYear);

    for (var year = currentYear; year >= currentYear - 11; year -= 1) {
      var option = document.createElement("option");
      option.value = String(year);
      option.textContent = String(year);
      select.appendChild(option);
    }

    select.value = "last";
  }

  function drawCalendar(root, contributions, year) {
    var grid = root.querySelector(".mw-ghc-grid");
    var monthsElement = root.querySelector(".mw-ghc-months");
    var firstDate = contributions.length ? contributions[0].date : null;
    var lastDate = contributions.length ? contributions[contributions.length - 1].date : null;
    var firstDay = firstDate ? new Date(firstDate + "T00:00:00") : new Date(Number(year) || currentYear, 0, 1);
    var firstSunday = new Date(firstDay);
    firstSunday.setDate(firstDay.getDate() - firstDay.getDay());
    var weekCount = firstDate && lastDate
      ? Math.floor((new Date(lastDate + "T00:00:00") - firstSunday) / 604800000) + 1
      : 53;
    var cellGap = 3;
    var cellPitch = 13;
    grid.style.gridTemplateColumns = "repeat(" + weekCount + ", 10px)";
    monthsElement.style.width = (weekCount * cellPitch - cellGap) + "px";

    var gridFragment = document.createDocumentFragment();
    var monthsFragment = document.createDocumentFragment();
    var seenMonths = {};

    contributions.forEach(function (contribution) {
      var date = new Date(contribution.date + "T00:00:00");
      var dayIndex = Math.round((date - firstSunday) / 86400000);
      var week = Math.floor(dayIndex / 7);
      var level = Math.max(0, Math.min(4, Number(contribution.level) || 0));
      var cell = document.createElement("div");
      cell.className = "mw-ghc-cell mw-ghc-level-" + level;
      cell.setAttribute("role", "gridcell");
      cell.setAttribute(
        "aria-label",
        formatNumber(contribution.count) + " contributions on " +
          formatDate(contribution.date, { year: "numeric", month: "long", day: "numeric" })
      );
      cell.title = formatNumber(contribution.count) + " contributions on " +
        formatDate(contribution.date, { month: "long", day: "numeric" });
      cell.style.gridColumn = String(week + 1);
      cell.style.gridRow = String(date.getDay() + 1);
      gridFragment.appendChild(cell);

      var month = date.getMonth();
      if (date.getDate() <= 7 && !seenMonths[month]) {
        seenMonths[month] = true;
        var label = document.createElement("span");
        label.textContent = months[month];
        label.style.left = (week * cellPitch) + "px";
        monthsFragment.appendChild(label);
      }
    });

    grid.replaceChildren(gridFragment);
    monthsElement.replaceChildren(monthsFragment);
  }

  function loadContributions(root, year, controller) {
    var totalElement = root.querySelector(".mw-ghc-total");
    var statusElement = root.querySelector(".mw-ghc-status");
    var grid = root.querySelector(".mw-ghc-grid");
    var monthsElement = root.querySelector(".mw-ghc-months");
    var yearLabel = year === "last" ? "the last year" : year;

    totalElement.textContent = "Loading contributions…";
    statusElement.textContent = "Loading @kangwuyi contributions for " + yearLabel + "…";

    return fetch(apiBase + username + "?y=" + encodeURIComponent(year), {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    })
      .then(function (response) {
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("No public contributions found for @kangwuyi.");
          }
          if (response.status === 429) {
            throw new Error("Too many requests. Please try again in a moment.");
          }
          throw new Error("Could not load contributions (HTTP " + response.status + ").");
        }
        return response.json();
      })
      .then(function (data) {
        if (!Array.isArray(data.contributions)) {
          throw new Error("Contribution data is malformed. Please try again.");
        }

        var total = data.contributions.reduce(function (sum, contribution) {
          return sum + (Number(contribution.count) || 0);
        }, 0);
        var period = year === "last" ? "the last year" : year;
        var label = total === 1 ? "contribution" : "contributions";
        totalElement.textContent = formatNumber(total) + " " + label + " in " + period;
        statusElement.textContent = "Updated " + data.contributions.length + " days of public contribution data.";
        drawCalendar(root, data.contributions, year);
      })
      .catch(function (error) {
        if (error.name === "AbortError") {
          return;
        }
        totalElement.textContent = error.message || "Could not load contributions.";
        statusElement.textContent = totalElement.textContent;
        grid.replaceChildren();
        monthsElement.replaceChildren();
      });
  }

  function initialize(root) {
    if (root.getAttribute("data-ghc-initialized") === "true") {
      return;
    }
    root.setAttribute("data-ghc-initialized", "true");

    var select = root.querySelector(".mw-ghc-year-select");
    var controller;
    appendYearOptions(select);

    select.addEventListener("change", function () {
      if (controller) {
        controller.abort();
      }
      controller = new AbortController();
      loadContributions(root, select.value, controller);
    });

    controller = new AbortController();
    loadContributions(root, "last", controller);
  }

  mw.hook("wikipage.content").add(function ($content) {
    $content.find(".mw-gh-contributions").addBack(".mw-gh-contributions").each(function () {
      initialize(this);
    });
  });
})();
