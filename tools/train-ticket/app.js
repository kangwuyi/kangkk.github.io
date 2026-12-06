const ticketList = document.getElementById("ticket-list");
const ticketTemplate = document.getElementById("ticket-template");
const emptyState = document.getElementById("empty-state");
const loadError = document.getElementById("load-error");

const requiredFields = [
  "date",
  "trainNumber",
  "departureStation",
  "departureCity",
  "departureTime",
  "arrivalStation",
  "arrivalCity",
  "arrivalTime",
  "duration",
  "passenger",
  "seat",
];

const formatDate = (date, options) =>
  new Intl.DateTimeFormat("zh-CN", options).format(new Date(`${date}T00:00:00`));

const validateTickets = (data) => {
  if (!Array.isArray(data)) {
    throw new TypeError("tickets.json must contain an array");
  }

  data.forEach((ticket, index) => {
    if (
      ticket === null ||
      typeof ticket !== "object" ||
      requiredFields.some((field) => typeof ticket[field] !== "string" || !ticket[field].trim()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(ticket.date) ||
      Number.isNaN(new Date(`${ticket.date}T00:00:00`).getTime())
    ) {
      throw new TypeError(`Invalid ticket data at index ${index}`);
    }
  });

  return data;
};

const renderTicket = (ticketData) => {
  const ticket = ticketTemplate.content.firstElementChild.cloneNode(true);
  const date = new Date(`${ticketData.date}T00:00:00`);
  const values = {
    ticketNumber: ticketData.ticketNumber || "RAIL JOURNAL",
    departureTime: ticketData.departureTime,
    departureStation: ticketData.departureStation,
    departureCity: ticketData.departureCity,
    arrivalTime: ticketData.arrivalTime,
    arrivalStation: ticketData.arrivalStation,
    arrivalCity: ticketData.arrivalCity,
    duration: ticketData.duration,
    trainNumber: ticketData.trainNumber,
    dateDay: formatDate(ticketData.date, { year: "numeric", month: "long", day: "numeric" }),
    weekday: formatDate(ticketData.date, { weekday: "long" }),
    passenger: ticketData.passenger,
    seat: ticketData.seat,
    stubDate: formatDate(ticketData.date, { month: "2-digit", day: "2-digit" }),
    stubTrain: ticketData.trainNumber,
  };

  Object.entries(values).forEach(([field, value]) => {
    ticket.querySelector(`[data-field="${field}"]`).textContent = value;
  });

  ticket.setAttribute(
    "aria-label",
    `${ticketData.date} ${ticketData.departureCity}至${ticketData.arrivalCity} ${ticketData.trainNumber}车票`,
  );
  return { element: ticket, data: ticketData, date };
};

fetch("./tickets.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Failed to load tickets.json: ${response.status}`);
    }
    return response.json();
  })
  .then(validateTickets)
  .then((data) => {
    const tickets = data.map(renderTicket).sort((a, b) => b.date - a.date);
    ticketList.replaceChildren(...tickets.map(({ element }) => element));
    emptyState.hidden = tickets.length > 0;
    ticketList.setAttribute("aria-busy", "false");
  })
  .catch((error) => {
    console.error(error);
    loadError.hidden = false;
    ticketList.setAttribute("aria-busy", "false");
  });
