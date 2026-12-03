const API_BASE = "https://github-contributions-api.jogruber.de/v4";
const USERNAME = "kangwuyi";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const elements = {
  yearSelect: document.querySelector("#year-select"),
  activityTotal: document.querySelector("#activity-total"),
  status: document.querySelector("#status-message"),
  grid: document.querySelector("#contribution-grid"),
  monthLabels: document.querySelector("#month-labels"),
};

const currentYear = new Date().getFullYear();
let activeController;

const lastYearOption = document.createElement("option");
lastYearOption.value = "last";
lastYearOption.textContent = "Last year";
elements.yearSelect.append(lastYearOption);

for (let year = currentYear; year >= currentYear - 11; year -= 1) {
  const option = document.createElement("option");
  option.value = String(year);
  option.textContent = String(year);
  elements.yearSelect.append(option);
}
elements.yearSelect.value = "last";

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatDate(dateString, options = { month: "long", day: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", options).format(new Date(`${dateString}T00:00:00`));
}

function setLoading(isLoading) {
  document.body.classList.toggle("is-loading", isLoading);
  elements.status.textContent = isLoading ? "Loading public contribution data…" : elements.status.textContent;
  elements.yearSelect.disabled = isLoading;
}

function drawCalendar(contributions, year) {
  const firstDate = contributions[0]?.date;
  const lastDate = contributions.at(-1)?.date;
  const firstDay = firstDate
    ? new Date(`${firstDate}T00:00:00`)
    : new Date(Number(year) || currentYear, 0, 1);
  const firstSunday = new Date(firstDay);
  firstSunday.setDate(firstDay.getDate() - firstDay.getDay());
  const weekCount = firstDate && lastDate
    ? Math.floor((new Date(`${lastDate}T00:00:00`) - firstSunday) / 604800000) + 1
    : 53;
  const weeks = Math.max(1, weekCount);
  const gridStyle = getComputedStyle(elements.grid);
  const cellSize = Number.parseFloat(gridStyle.getPropertyValue("--cell-size"));
  const cellGap = Number.parseFloat(gridStyle.getPropertyValue("--cell-gap"));
  const columnPitch = cellSize + cellGap;
  elements.grid.style.gridTemplateColumns = `repeat(${weeks}, var(--cell-size))`;
  elements.monthLabels.style.width = `${weeks * columnPitch - cellGap}px`;

  const fragment = document.createDocumentFragment();
  const monthFragment = document.createDocumentFragment();
  const firstWeekForMonth = new Set();
  const start = firstSunday.getTime();

  for (const contribution of contributions) {
    const date = new Date(`${contribution.date}T00:00:00`);
    const dayIndex = Math.round((date.getTime() - start) / 86400000);
    const week = Math.floor(dayIndex / 7);
    const level = Math.max(0, Math.min(4, Number(contribution.level) || 0));
    const cell = document.createElement("div");
    cell.className = `contribution-cell level-${level}`;
    cell.setAttribute("role", "gridcell");
    cell.setAttribute(
      "aria-label",
      `${formatNumber(contribution.count)} contributions on ${formatDate(contribution.date, { year: "numeric", month: "long", day: "numeric" })}`,
    );
    cell.title = `${formatNumber(contribution.count)} contributions on ${formatDate(contribution.date)}`;
    cell.style.gridColumn = String(week + 1);
    cell.style.gridRow = String(date.getDay() + 1);
    fragment.append(cell);

    const monthKey = date.getMonth();
    if (date.getDate() <= 7 && !firstWeekForMonth.has(monthKey)) {
      firstWeekForMonth.add(monthKey);
      const label = document.createElement("span");
      label.textContent = MONTHS[monthKey];
      label.style.left = `${week * columnPitch}px`;
      monthFragment.append(label);
    }
  }

  elements.grid.replaceChildren(fragment);
  elements.monthLabels.replaceChildren(monthFragment);
}

function renderData(data, year) {
  if (!Array.isArray(data.contributions)) {
    throw new Error("Contribution data is malformed. Please try again.");
  }

  const contributions = data.contributions;
  const total = contributions.reduce((sum, item) => sum + (Number(item.count) || 0), 0);
  const period = year === "last" ? "the last year" : year;
  const contributionLabel = total === 1 ? "contribution" : "contributions";
  elements.activityTotal.textContent = `${formatNumber(total)} ${contributionLabel} in ${period}`;
  elements.status.textContent = `Updated ${contributions.length} days of public contribution data.`;

  drawCalendar(contributions, year);
}

async function loadContributions(year) {
  activeController?.abort();
  const controller = new AbortController();
  activeController = controller;
  setLoading(true);
  elements.status.textContent = `Loading @${USERNAME} contributions for ${year === "last" ? "the last year" : year}…`;
  elements.activityTotal.textContent = "Loading contributions…";

  try {
    const response = await fetch(`${API_BASE}/${USERNAME}?y=${encodeURIComponent(year)}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      if (response.status === 404) throw new Error(`No public contributions found for @${USERNAME}.`);
      if (response.status === 429) throw new Error("Too many requests. Please try again in a moment.");
      throw new Error(`Could not load contributions (HTTP ${response.status}).`);
    }

    const data = await response.json();
    renderData(data, year);
  } catch (error) {
    if (error.name === "AbortError") return;
    elements.status.textContent = error.message || "Could not load contribution data. Check your connection and try again.";
    elements.activityTotal.textContent = error.message || "Could not load contributions.";
    elements.grid.replaceChildren();
    elements.monthLabels.replaceChildren();
  } finally {
    if (!controller.signal.aborted) setLoading(false);
  }
}

elements.yearSelect.addEventListener("change", () => {
  loadContributions(elements.yearSelect.value);
});

loadContributions("last");
