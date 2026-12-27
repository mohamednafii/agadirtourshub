import type { FaqItem } from "@/types/catalog";

/**
 * FAQ content. Items with `confirmed: false` describe policies the business
 * still has to confirm — the wording avoids committing to specifics.
 * TODO(business): review every answer before launch.
 */
export const faqItems: FaqItem[] = [
  {
    id: "how-to-book",
    category: "booking",
    question: "How do I book a transfer, excursion or activity?",
    answer:
      "Choose a service in the search at the top of the page, add your dates and number of travellers, and search. Instant online booking is being rolled out — until it is live for your trip, our team confirms availability and the final price with you before anything is booked.",
    confirmed: true,
  },
  {
    id: "price-basis",
    category: "transfers",
    question: "Are transfer prices per person or per vehicle?",
    answer:
      "Transfer prices are per vehicle, not per person, so the price stays the same whether you travel alone or with your group (within the vehicle’s capacity). Excursion and activity prices show whether they apply per person or per group.",
    confirmed: true,
  },
  {
    id: "flight-delay",
    category: "transfers",
    question: "What happens if my flight is delayed?",
    answer:
      "Airport pickups include flight tracking, so your driver plans around your actual landing time. Add your flight number when you book.",
    confirmed: false,
  },
  {
    id: "payment",
    category: "payments",
    question: "When and how do I pay?",
    answer:
      "Nothing is paid online. We confirm the price with you first, then you pay on the day of the trip, at pickup.",
    confirmed: false,
  },
  {
    id: "cancellation",
    category: "cancellations",
    question: "Can I cancel or change my booking?",
    answer:
      "Yes. You cancel for free up to 24 hours before pickup. After that, write to us as soon as you can and we look for another time or another day with you.",
    confirmed: false,
  },
  {
    id: "luggage",
    category: "luggage",
    question: "How much luggage can I bring?",
    answer:
      "Luggage space depends on the vehicle category. If you are travelling with surfboards, golf bags or more than one large suitcase per person, mention it when booking so we can assign a suitable vehicle.",
    confirmed: false,
  },
  {
    id: "child-seats",
    category: "transfers",
    question: "Do you provide child seats?",
    answer:
      "Let us know the ages of any children travelling when you book, and we will confirm child seat availability for your vehicle.",
    confirmed: false,
  },
  {
    id: "outside-agadir",
    category: "transfers",
    question: "Do you offer transfers outside Agadir?",
    answer:
      "Yes. Besides Agadir and Taghazout Bay, we cover routes to Paradise Valley, Taroudant, Tiznit, Mirleft, Sidi Ifni, Essaouira and Marrakech, including Marrakech Airport.",
    confirmed: true,
  },
  {
    id: "custom-day-trip",
    category: "excursions",
    question: "Can I plan my own day trip?",
    answer:
      "Yes. With a full day and a private driver you decide the route and the stops. Tell us what you would like to see and we will help you plan realistic timings.",
    confirmed: true,
  },
];
