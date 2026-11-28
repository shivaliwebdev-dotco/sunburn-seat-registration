# Afterglow — Event Seat Registration

A responsive event registration experience with a data-driven seat map, three ticket zones, booked-seat blocking, live GST totals, attendee validation and a booking confirmation screen.

## Files
- `register.html` — event page, seat map container, attendee form, order summary and confirmation UI.
- `style.css` — responsive dark-glass visual design and mobile layout.
- `app.js` — seat data, selection rules, pricing, validation and reference generation.

## Seat map logic
The `rows` array in `app.js` defines each row's label, zone and seat count. `renderSeatMap()` loops through that data and creates a button for every seat. The `bookedSeats` Set represents seats already taken. Those buttons receive the `booked` style and `disabled` attribute, so they cannot be selected. Selected seats are tracked in a `Map` with their ticket price.

## Pricing rules
- Gold: ₹2,500 per seat
- Platinum: ₹1,800 per seat
- Silver: ₹1,200 per seat
- GST: 18% of the ticket subtotal
- Total: subtotal + GST

The order summary recalculates immediately whenever a seat is selected or removed.

## Validation
The attendee form checks full name, email format, mobile number (10–15 digits), and requires the selected seat count to exactly match the attendee count. Selecting beyond the party size is blocked with a clear message. If the attendee count is reduced below the current selection, extra seats are removed so the counts stay consistent.

## How to run
1. Extract the ZIP folder.
2. Open `register.html` in a modern browser (Chrome, Edge or Firefox). No installation or backend is required.
3. Select seats, try booked seats, change attendee count and watch the live price summary.
4. Enter valid attendee details and select exactly the same number of seats as attendees.
5. Submit to view the confirmation screen and generated reference number.

## Test cases
1. Click a booked seat (dark/disabled): it must not select.
2. Select an available seat: subtotal, GST and total update immediately.
3. Select more seats than the party size: the extra selection is blocked.
4. Select two seats, then change party size to one: one seat is automatically removed and a message is shown.
5. Submit with no seats or mismatched seats: submission is blocked with an explanation.
6. Submit invalid email/phone: submission is blocked.
7. On a 360px-wide viewport: layout stacks vertically; seat map scrolls horizontally inside its own area and does not widen the page.

## Note
This is a front-end demonstration. It simulates already-booked seats in a local Set and does not connect to a server, payment gateway or shared booking database. A production version would need server-side seat locking/transactions to prevent two different users from booking the same seat at the same time.
