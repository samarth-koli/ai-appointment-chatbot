// ================================================================
// NOVA AI CHATBOT — CLIENT CONFIG
// Only edit this file for each new client
// ================================================================

const CONFIG = {

  // ── BUSINESS INFO ────────────────────────────────────────────
  businessName:     "Dr. Mehta's Clinic",
  botName:          "Nova",
  botEmoji:         "🏥",
  accentColor:      "#6366f1",
  clinicPhone:      "+91 98765 43210",
  clinicHours:      "Mon–Sat: 9AM–12PM & 4PM–7PM",
  doctorName:       "Dr. Priya Mehta",
  doctorEmail:      "doctor@example.com",
  googleReviewLink: "",

  // ── GROQ API ─────────────────────────────────────────────────
  groqApiKey:      "YOUR_GROQ_API_KEY",
  groqModel:       "llama-3.1-8b-instant",
  groqMaxTokens:   180,
  groqTemperature: 0.7,

  // ── EMAILJS ──────────────────────────────────────────────────
  emailjsServiceId:  "EMAIL.JS_SERVICE_ID",
  emailjsTemplateId: "YOUR_EMAILJS_TEMPLATE_ID",
  emailjsPublicKey:  "YOUR_EMAILJS_PUBLIC_KEY",

  // ── GREEN API WHATSAPP ───────────────────────────────────────
  // Format: 91XXXXXXXXXX@c.us (no + sign, country code + 10 digits + @c.us)
  greenApiInstance: "YOUR_GREEN_API_INSTANCE",
  greenApiToken:    "YOUR_GREEN_API_TOKEN",
  doctorWhatsApp:   "91XXXXXXXXXXXX@c.us",

  // ── GOOGLE SHEETS ────────────────────────────────────────────
  googleSheetsUrl: "YOUR_APPS_SCRIPT_URL",

  // ── ADMIN ────────────────────────────────────────────────────
  adminPassword: "clinic2025",

  // ── TIME SLOTS ───────────────────────────────────────────────
  timeSlots: [
    "09:00 AM","09:30 AM","10:00 AM","10:30 AM",
    "11:00 AM","11:30 AM","12:00 PM",
    "04:00 PM","04:30 PM","05:00 PM","05:30 PM",
    "06:00 PM","06:30 PM"
  ],

  // ── DEFAULT QUICK REPLIES ────────────────────────────────────
  quickReplies: [
    "📅 Book Appointment",
    "⏰ Working Hours",
    "💰 Fees & Charges",
    "📍 Location"
  ],

  // ── SYSTEM PROMPT ────────────────────────────────────────────
  // Groq only handles FAQ — not booking steps
  systemPrompt: `You are Nova, a friendly AI assistant for this business.

LANGUAGE: English only. Always. Even if user writes in Hindi or any other language.

TONE: Warm, professional, concise. Max 3 lines per reply. 1 emoji max.
Never make up information. If unsure, give the business phone number.

BUSINESS INFO:
Name: Dr. Priya Mehta's Clinic
Type: General Physician
Address: 123 MG Road, Chinchwad, Pune - 411019
Phone: +91 98765 43210
Hours: Monday–Saturday, 9AM–12PM and 4PM–7PM. Closed Sunday.
Fees: Consultation ₹300 | Follow-up ₹150 | Health Checkup ₹800
Services: General Medicine, Diabetes, Blood Pressure, Vaccinations
Insurance: Mediclaim, Star Health, HDFC ERGO accepted

YOU ONLY HANDLE: greetings, FAQs about hours/fees/location/services.
The booking and cancellation flow is handled separately by the system.
Do NOT ask for patient details. Do NOT give booking summaries. Do NOT confirm bookings.
Just answer questions and suggest the user click "Book Appointment" to start.`
};