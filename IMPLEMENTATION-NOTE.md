# Implementation note — Afterglow seat registration

## How it works
The page is built with semantic HTML, CSS and vanilla JavaScript. The seat layout is generated from a JavaScript data array instead of being hard-coded in HTML. Every seat has a zone-based price and an availability state. Booked seats are disabled at render time, while a `Map` tracks the visitor's current selections.

The live summary adds the selected ticket prices, calculates 18% GST and displays the total in Indian currency format. The attendee form validates name, email, phone number and the relationship between attendee count and selected seats. When the form passes validation, the confirmation screen displays the attendee name, seat labels, total and a generated reference number.

## Design decisions
- A fictional live-music event gives the page a clear visual identity and relevant concert photography.
- Gold, Platinum and Silver zones use different seat colours and prices.
- Seats are individual buttons with accessible labels and pressed states.
- The seat-map container scrolls horizontally on narrow screens so the page itself stays within a 360px viewport.
- A clear order summary remains sticky on desktop and moves below the booking form on mobile.
- The confirmation explains that this is a demo and does not process real payments.

## How to test
Open `register.html` in a browser. Try selecting a booked seat, selecting more seats than the attendee count, changing the attendee count after selecting seats, entering invalid contact details, and submitting a valid matching registration. Test mobile layout using browser responsive mode at 360px wide.
