const ticketList = document.getElementById("ticket-list");
const ticketTemplate = document.getElementById("ticket-template");
const emptyState = document.getElementById("empty-state");
const loadError = document.getElementById("load-error");
const ticketCount = document.getElementById("ticket-count");
const dateRange = document.getElementById("date-range");

const requiredFields = [
  "date",
  "busNumber",
  "departureCity",
  "departureStation",
  "departureTime",
  "arrivalCity",
  "arrivalStation",
  "arrivalTime",
  "duration",
  "passenger",
  "seat",
];

const parseDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value
    ? null
    : date;
};

const validateTickets = (data) => {
  if (!Array.isArray(data)) {
    throw new TypeError("tickets.json must contain an array");
  }

  data.forEach((ticket, index) => {
    if (
      ticket === null ||
      typeof ticket !== "object" ||
      requiredFields.some((field) => typeof ticket[field] !== "string" || !ticket[field].trim()) ||
      !parseDate(ticket.date)
    ) {
      throw new TypeError(`Invalid ticket data at index ${index}`);
    }
  });

  return data;
};

const formatDate = (date, options) =>
  new Intl.DateTimeFormat("zh-CN", { timeZone: "UTC", ...options }).format(date);

const renderTicket = (ticketData) => {
  const ticket = ticketTemplate.content.firstElementChild.cloneNode(true);
  const date = parseDate(ticketData.date);
  const values = {
    operator: ticketData.operator || "长途客运 · ROAD TRAVEL",
    ticketNumber: ticketData.ticketNumber || "ROAD JOURNAL",
    departureTime: ticketData.departureTime,
    departureCity: ticketData.departureCity,
    departureStation: ticketData.departureStation,
    arrivalTime: ticketData.arrivalTime,
    arrivalCity: ticketData.arrivalCity,
    arrivalStation: ticketData.arrivalStation,
    duration: ticketData.duration,
    busNumber: ticketData.busNumber,
    dateDay: formatDate(date, { year: "numeric", month: "long", day: "numeric" }),
    weekday: formatDate(date, { weekday: "long" }),
    passenger: ticketData.passenger,
    seat: ticketData.seat,
    stubDate: formatDate(date, { month: "2-digit", day: "2-digit" }),
    stubBus: ticketData.busNumber,
  };

  Object.entries(values).forEach(([field, value]) => {
    ticket.querySelector(`[data-field="${field}"]`).textContent = value;
  });

  ticket.setAttribute(
    "aria-label",
    `${ticketData.date} ${ticketData.departureCity}至${ticketData.arrivalCity} ${ticketData.busNumber}长途车票`,
  );
  return { element: ticket, date };
};

const loadTickets = async () => {
  try {
    const response = await fetch("./tickets.json");
    if (!response.ok) {
      throw new Error(`Failed to load tickets.json: ${response.status}`);
    }

    const data = validateTickets(await response.json());
    const tickets = data.map(renderTicket).sort((a, b) => b.date - a.date);
    ticketList.replaceChildren(...tickets.map(({ element }) => element));
    ticketCount.textContent = String(tickets.length).padStart(2, "0");
    emptyState.hidden = tickets.length > 0;

    if (tickets.length > 0) {
      const years = tickets.map(({ date }) => date.getUTCFullYear());
      const earliest = Math.min(...years);
      const latest = Math.max(...years);
      dateRange.textContent = earliest === latest ? `${earliest} 年` : `${earliest} — ${latest}`;
    } else {
      dateRange.textContent = "等一趟出发";
    }
  } catch (error) {
    console.error(error);
    loadError.hidden = false;
  } finally {
    ticketList.setAttribute("aria-busy", "false");
  }
};

loadTickets();
