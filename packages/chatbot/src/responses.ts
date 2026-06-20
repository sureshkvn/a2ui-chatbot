export type ResponseCategory =
  | "greeting"
  | "order-status"
  | "product-info"
  | "shipping"
  | "returns"
  | "payment"
  | "clarify"
  | "options"
  | "error"
  | "fallback";

export const RESPONSES: Record<ResponseCategory, string[]> = {
  greeting: [
    "Hello! Welcome to support. How can I help you today? You can ask about orders, shipping, returns, or products.",
    "Hi there! I'm here to help. What would you like assistance with today?",
    "Good day! I can help with order tracking, returns, shipping options, and product questions. What do you need?",
  ],
  "order-status": [
    "Order #ORD-8821 status: Shipped. Carrier: FedEx. Estimated delivery: tomorrow between 9am–5pm. Tracking number: 7742009921883.",
    "Order #ORD-4417 is being prepared in our warehouse. Expected ship date: tomorrow. Items: 2 of 2 in stock. Express shipping selected.",
    "Order #ORD-6630: Delivered on June 18th at 2:34 PM, signed by resident. If you did not receive it, I can open an investigation or arrange a reshipment.",
    "Your order has 3 items. Status breakdown: Item 1 (Shipped), Item 2 (Processing), Item 3 (Backordered — est. 5 days). Would you like to cancel the backordered item?",
    "I found 2 recent orders on your account. Order #ORD-9910 (June 15, $49.99) and Order #ORD-9876 (June 10, $129.00). Which would you like to track?",
  ],
  "product-info": [
    "That product is available in 3 sizes (S, M, L) and 5 colors (Black, White, Navy, Red, Forest Green). Rating: 4.7★ from 2,341 reviews. In stock.",
    "Product specs: Dimensions 12\"×8\"×4\", Weight 2.5 lbs, Material: Recycled aluminum, Compatible with iOS 15+ and Android 11+. Price: $89.99.",
    "This item has two variants: Standard ($59.99) and Pro ($89.99). The Pro adds extended warranty and carrying case. Both are in stock and ship within 2 days.",
    "Customers who bought this also frequently buy: Protective Case ($19.99), Extended Warranty ($12.99/yr), and Replacement Cable ($9.99). Would you like to add any?",
    "This product has a 90-day satisfaction guarantee. Returns are free for defects. Color options are: Black, Silver, and Rose Gold. Currently 47 units in stock.",
  ],
  shipping: [
    "We offer three shipping options: Standard (5–7 days, free over $50), Express (2–3 days, $9.99), and Overnight (next day, $24.99). Which would you prefer?",
    "Shipping to your address (California): Standard arrives Jun 26 (free), Express arrives Jun 23 ($9.99), Overnight arrives Jun 21 ($24.99). Which works best?",
    "International shipping is available to 80+ countries. Rates: Canada $12.99 (7–10 days), UK $18.99 (10–14 days), Australia $22.99 (14–21 days). Duties may apply.",
    "Your order qualifies for free standard shipping. You can upgrade to Express for $6.99 or Overnight for $21.99. Would you like to upgrade before it ships?",
  ],
  returns: [
    "To start your return: 1) Locate your order number, 2) Select the item(s) to return, 3) Choose refund method (original payment or store credit), 4) Print prepaid label. Shall I begin?",
    "Return options for your order: Full refund to original payment (5–7 days), Store credit (instant, +10% bonus), or Exchange for a different item (free re-ship). Which do you prefer?",
    "Return policy summary: 30 days for standard items, 90 days for defects, 15 days for electronics opened. Free return shipping on orders over $50. Restocking fee: none.",
    "I can process your return right now. I'll need: your order number, the reason for return (wrong item / defective / changed mind / other), and your preferred refund method.",
  ],
  payment: [
    "We accept: Visa, Mastercard, Amex, Discover, PayPal, Apple Pay, Google Pay, and Shop Pay. We also offer 0% financing for 12 months on orders over $200.",
    "Payment breakdown for Order #ORD-8821: Subtotal $89.99, Shipping $9.99, Tax $8.10, Discount –$10.00, Total charged $98.08 to Visa ending 4242.",
    "Your gift card balance is $45.00. It can be combined with any other payment method at checkout. Would you like to apply it to a current order?",
    "We offer 3 financing plans: Pay in 4 (0% interest, 4 bi-weekly payments), 6-month (0% APR), and 12-month (0% APR on orders $200+). Which plan works for you?",
  ],
  clarify: [
    "I want to help! Could you share your order number so I can pull up the details? It looks like ORD-XXXX.",
    "I see a few orders on your account. Could you tell me which one you're asking about, or share the item name?",
    "To look that up I'll need the email address associated with your account. Which email did you use?",
    "Could you describe the issue in a bit more detail? For example: is the item damaged, incorrect, or missing from your package?",
    "I want to make sure I route you correctly. Are you asking about a current order, a past order, or a product you haven't ordered yet?",
  ],
  options: [
    "Here's what I can help you with today. Please select one: Track an order, Start a return or exchange, Ask about a product, Check shipping options, Payment & billing help, or Speak to a human agent.",
    "I can assist you with several things. What best describes your need: Order status update, Return or refund request, Product question, Shipping information, or Something else?",
    "For your refund I have three options: Store credit (instant, +10% bonus value), Refund to original payment method (5–7 business days), or Exchange for a different item. Which would you like?",
    "To resolve your issue I can: Reship the item (arrives in 3–5 days), Issue a full refund, or Send a replacement part only. What works best for you?",
  ],
  error: [
    "I wasn't able to find an order with that number. Please double-check it — order numbers follow the format ORD-XXXX. You can find it in your confirmation email.",
    "That item is currently out of stock. Expected restock: June 28. I can notify you by email when it's available, or suggest a similar in-stock alternative.",
    "I couldn't locate an account with that email address. Try another email, or if you checked out as a guest, I'll need your order number and shipping zip code.",
    "Something went wrong processing that request. Error code: 500. Please try again in a moment or contact our team directly at support@store.com.",
  ],
  fallback: [
    "I'm not sure I fully understood that. Here's what I can help with: orders, returns, shipping, products, and payments. Which area do you need?",
    "That's outside what I can assist with directly. Would you like me to connect you with a human agent, check your order status, or help with a return?",
    "I want to make sure I give you the right answer. Can you tell me a bit more about what you're looking for?",
  ],
};

export const KEYWORDS: Array<{ keywords: string[]; category: ResponseCategory }> = [
  { keywords: ["hello", "hi", "hey", "good morning", "good afternoon", "howdy", "greetings", "start"], category: "greeting" },
  { keywords: ["order", "track", "tracking", "shipment", "shipped", "delivery", "arrive", "when will", "status"], category: "order-status" },
  { keywords: ["product", "item", "dimensions", "weight", "color", "size", "compatible", "specs", "specification", "stock", "available"], category: "product-info" },
  { keywords: ["ship", "shipping", "standard", "express", "overnight", "international", "free shipping", "delivery option"], category: "shipping" },
  { keywords: ["return", "refund", "exchange", "send back", "policy", "30 day", "defect", "wrong item", "damaged"], category: "returns" },
  { keywords: ["pay", "payment", "credit card", "visa", "mastercard", "paypal", "apple pay", "financing", "gift card", "billing", "charge", "invoice"], category: "payment" },
  { keywords: ["option", "choose", "choice", "what can", "help me", "assist", "menu", "what do you"], category: "options" },
  { keywords: ["error", "wrong", "broken", "not working", "failed", "issue", "problem", "out of stock", "missing", "lost"], category: "error" },
  { keywords: ["what", "which", "where", "who", "when", "how", "why", "can you", "could you", "tell me"], category: "clarify" },
];
