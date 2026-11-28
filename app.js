const seatMap = document.getElementById("seat-map");
const partySizeInput = document.getElementById("party-size");
const form = document.getElementById("registration-form");
const formError = document.getElementById("form-error");
const selectedSeats = new Map();
const GST_RATE = 0.18;
const zonePrices = { gold: 2500, platinum: 1800, silver: 1200 };

// Each row has a zone. The booked list simulates seats already reserved by other guests.
const rows = [
  { name: "A", zone: "gold", count: 8 },
  { name: "B", zone: "gold", count: 8 },
  { name: "C", zone: "platinum", count: 10 },
  { name: "D", zone: "platinum", count: 10 },
  { name: "E", zone: "silver", count: 12 },
  { name: "F", zone: "silver", count: 12 }
];
const bookedSeats = new Set(["A-2", "A-7", "B-4", "B-8", "C-1", "C-6", "C-9", "D-3", "D-10", "E-2", "E-5", "E-11", "F-4", "F-8", "F-12"]);

const money = value => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value);
const seatPrice = id => zonePrices[rows.find(row => row.name === id.split("-")[0]).zone];

function renderSeatMap() {
  seatMap.innerHTML = "";
  rows.forEach(row => {
    const rowElement = document.createElement("div");
    rowElement.className = "seat-row";
    const rowLabel = document.createElement("span");
    rowLabel.className = "row-label";
    rowLabel.textContent = row.name;
    rowElement.appendChild(rowLabel);
    for (let number = 1; number <= row.count; number++) {
      const id = `${row.name}-${number}`;
      const button = document.createElement("button");
      const isBooked = bookedSeats.has(id);
      button.type = "button";
      button.className = `seat ${row.zone}${isBooked ? " booked" : ""}`;
      button.textContent = number;
      button.dataset.seat = id;
      button.disabled = isBooked;
      button.setAttribute("aria-label", `Row ${row.name}, seat ${number}, ${isBooked ? "booked" : "available"}`);
      button.setAttribute("aria-pressed", "false");
      if (isBooked) button.title = "Already booked";
      button.addEventListener("click", () => toggleSeat(id, button));
      rowElement.appendChild(button);
    }
    seatMap.appendChild(rowElement);
  });
  updateAvailability();
}

function toggleSeat(id, button) {
  const partySize = Number(partySizeInput.value);
  if (selectedSeats.has(id)) {
    selectedSeats.delete(id);
    button.classList.remove("selected");
    button.setAttribute("aria-pressed", "false");
    formError.textContent = "";
  } else {
    if (selectedSeats.size >= partySize) {
      formError.textContent = `Your group has ${partySize} attendee${partySize > 1 ? "s" : ""}. Please remove a seat or increase the attendee count before selecting another.`;
      return;
    }
    selectedSeats.set(id, seatPrice(id));
    button.classList.add("selected");
    button.setAttribute("aria-pressed", "true");
    formError.textContent = "";
  }
  updateSummary();
}

function updateAvailability() {
  const totalSeats = rows.reduce((sum, row) => sum + row.count, 0);
  document.getElementById("availability-count").textContent = `${totalSeats - bookedSeats.size - selectedSeats.size} seats available`;
}

function updateSummary() {
  const seatContainer = document.getElementById("summary-seats");
  seatContainer.innerHTML = "";
  if (!selectedSeats.size) {
    seatContainer.innerHTML = '<div class="empty-state"><span>＋</span><strong>No seats selected yet</strong><small>Choose your seats from the map</small></div>';
  } else {
    const chips = document.createElement("div");
    chips.className = "seat-chip-list";
    [...selectedSeats.keys()].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).forEach(id => {
      const chip = document.createElement("span");
      chip.className = "seat-chip";
      chip.textContent = id;
      chips.appendChild(chip);
    });
    seatContainer.appendChild(chips);
  }
  const subtotal = [...selectedSeats.values()].reduce((sum, price) => sum + price, 0);
  const gst = subtotal * GST_RATE;
  document.getElementById("subtotal").textContent = money(subtotal);
  document.getElementById("gst").textContent = money(gst);
  document.getElementById("total").textContent = money(subtotal + gst);
  document.getElementById("selection-hint").textContent = selectedSeats.size ? `${selectedSeats.size} of ${partySizeInput.value} seat(s) selected` : "Select seats to see your total.";
  updateAvailability();
}

partySizeInput.addEventListener("change", () => {
  const limit = Number(partySizeInput.value);
  if (selectedSeats.size > limit) {
    const removeCount = selectedSeats.size - limit;
    const removeIds = [...selectedSeats.keys()].slice(-removeCount);
    removeIds.forEach(id => {
      selectedSeats.delete(id);
      const button = seatMap.querySelector(`[data-seat="${id}"]`);
      if (button) {
        button.classList.remove("selected");
        button.setAttribute("aria-pressed", "false");
      }
    });
    formError.textContent = `Your attendee count is now ${limit}. ${removeCount} seat(s) were unselected to match your group size.`;
  } else {
    formError.textContent = "";
  }
  updateSummary();
});

function showError(message) {
  formError.textContent = message;
  formError.scrollIntoView({ behavior: "smooth", block: "center" });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("full-name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const partySize = Number(partySizeInput.value);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const phoneDigits = phone.replace(/\D/g, "");
  if (name.length < 2) return showError("Please enter your full name (at least 2 characters).");
  if (!emailValid) return showError("Please enter a valid email address.");
  if (phoneDigits.length < 10 || phoneDigits.length > 15) return showError("Please enter a valid mobile number with 10–15 digits.");
  if (selectedSeats.size !== partySize) return showError(`You selected ${selectedSeats.size} seat(s), but your group has ${partySize} attendee(s). Please select exactly ${partySize} seat(s).`);
  if ([...selectedSeats.keys()].some(id => bookedSeats.has(id))) return showError("One of your selected seats is no longer available. Please choose again.");

  const subtotal = [...selectedSeats.values()].reduce((sum, price) => sum + price, 0);
  const total = subtotal * (1 + GST_RATE);
  const reference = `AFG-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  document.getElementById("reference-number").textContent = reference;
  document.getElementById("confirm-name").textContent = name;
  document.getElementById("confirm-seats").textContent = [...selectedSeats.keys()].sort().join(", ");
  document.getElementById("confirm-total").textContent = money(total);
  document.getElementById("confirmation-screen").classList.remove("hidden");
  document.body.style.overflow = "hidden";
});

document.getElementById("copy-reference").addEventListener("click", async () => {
  const reference = document.getElementById("reference-number").textContent;
  const button = document.getElementById("copy-reference");
  try {
    await navigator.clipboard.writeText(reference);
    button.textContent = "Copied!";
  } catch {
    button.textContent = "Select to copy";
  }
});
document.getElementById("back-home").addEventListener("click", () => {
  document.getElementById("confirmation-screen").classList.add("hidden");
  document.body.style.overflow = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
});

renderSeatMap();
updateSummary();
