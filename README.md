# Nova AI Chatbot — Setup Guide

## Folder structure
```
chatbot-business/
├── index.html
├── admin.html
├── widget.js
├── config.js
├── vercel.json
└── README.md
```

---

## Step 1 — Google Sheets

1. Create a new Google Sheet
2. Name the sheet tab: `Bookings`
3. Row 1 headers (exact spelling):
   `Timestamp | Salutation | Name | Phone | Email | Date | Time | Status | ReminderSent | FollowUpSent`
4. Go to **Extensions → Apps Script** → paste the code below → Save → Deploy as Web App
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the Web App URL → paste into `config.js` → `googleSheetsUrl`

### Apps Script Code

```javascript
const SHEET_NAME = 'Bookings';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.action === 'save') return saveBooking(data);
    return res({ error: 'Unknown action' });
  } catch (err) {
    return res({ error: err.toString() });
  }
}

function doGet(e) {
  const action = e.parameter.action;
  if (action === 'getSlots')    return getSlots();
  if (action === 'getBookings') return getBookings();
  if (action === 'checkVisitor') return checkVisitor(e.parameter.phone);
  return res({ error: 'Unknown action' });
}

function saveBooking(d) {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  sheet.appendRow([
    d.timestamp, d.salutation, d.name, d.phone,
    d.email, d.date, d.time, d.status,
    d.reminderSent ? 'true' : 'false',
    d.followUpSent ? 'true' : 'false'
  ]);
  sendWhatsAppConfirmation(d);
  return res({ success: true });
}

function getSlots() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const rows  = sheet.getDataRange().getValues().slice(1);
  const slots = rows
    .filter(r => r[7] !== 'cancelled')
    .map(r => `${r[5]}_${r[6]}`);
  return res({ slots });
}

function getBookings() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const rows  = sheet.getDataRange().getValues().slice(1);
  const bookings = rows.map(r => ({
    timestamp: r[0], salutation: r[1], name: r[2],
    phone: r[3], email: r[4], date: r[5], time: r[6],
    status: r[7]
  }));
  return res({ bookings });
}

function checkVisitor(phone) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const rows  = sheet.getDataRange().getValues().slice(1);
  const match = rows.find(r => String(r[3]).replace(/\D/g,'') === String(phone).replace(/\D/g,''));
  if (match) return res({ found: true, name: match[2], salutation: match[1] });
  return res({ found: false });
}

function sendWhatsAppConfirmation(d) {
  const props   = PropertiesService.getScriptProperties();
  const inst    = props.getProperty('GREEN_API_INSTANCE');
  const token   = props.getProperty('GREEN_API_TOKEN');
  const doctor  = props.getProperty('DOCTOR_WHATSAPP'); // 91XXXXXXXXXX@c.us
  if (!inst || !token || !doctor) return;
  const msg = `✅ New Booking Confirmed!\n\n👤 ${d.salutation} ${d.name}\n📞 ${d.phone}\n📅 ${d.date} at ${d.time}`;
  const url = `https://api.green-api.com/waInstance${inst}/sendMessage/${token}`;
  UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ chatId: doctor, message: msg })
  });
}

function checkAndSendReminders() {
  // Runs on hourly trigger — sends WhatsApp reminder 24h before appointment
  const props   = PropertiesService.getScriptProperties();
  const inst    = props.getProperty('GREEN_API_INSTANCE');
  const token   = props.getProperty('GREEN_API_TOKEN');
  if (!inst || !token) return;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const rows  = sheet.getDataRange().getValues();
  const now   = new Date();
  rows.slice(1).forEach((r, i) => {
    if (r[7] !== 'confirmed' || r[8] === 'true') return;
    const [dd, mm, yyyy] = String(r[5]).split('-');
    const appt = new Date(`${yyyy}-${mm}-${dd}T${convertTo24(String(r[6]))}`);
    const diffHrs = (appt - now) / 36e5;
    if (diffHrs > 0 && diffHrs <= 24) {
      const phone = String(r[3]).replace(/\D/g,'');
      if (phone.length < 10) return;
      const chatId = phone.length === 10 ? `91${phone}@c.us` : `${phone}@c.us`;
      const msg = `Hi ${r[1]} ${r[2]} 👋\nReminder: Your appointment at ${props.getProperty('BUSINESS_NAME')} is tomorrow, ${r[5]} at ${r[6]}.\nSee you! 😊`;
      UrlFetchApp.fetch(`https://api.green-api.com/waInstance${inst}/sendMessage/${token}`, {
        method: 'post', contentType: 'application/json',
        payload: JSON.stringify({ chatId, message: msg })
      });
      sheet.getRange(i + 2, 9).setValue('true');
    }
  });
}

function convertTo24(t) {
  const [time, mod] = t.split(' ');
  let [h, m] = time.split(':');
  h = parseInt(h);
  if (mod === 'PM' && h !== 12) h += 12;
  if (mod === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2,'0')}:${m}:00`;
}

function res(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```

### Apps Script Properties
Set these in **Apps Script → Project Settings → Script Properties**:

| Key | Value |
|-----|-------|
| GREEN_API_INSTANCE | Your Green API instance ID |
| GREEN_API_TOKEN | Your Green API token |
| DOCTOR_WHATSAPP | 91XXXXXXXXXX@c.us |
| BUSINESS_NAME | Dr. Priya Mehta's Clinic |

### Set hourly trigger
1. Apps Script → **Triggers** → Add Trigger
2. Function: `checkAndSendReminders`
3. Event source: Time-driven → Hour timer → Every hour

---

## Step 2 — EmailJS

1. [emailjs.com](https://emailjs.com) → Create account
2. Add Email Service (Outlook recommended — Gmail has permission issues)
3. Create Email Template with these variables:
   - `{{to_email}}`, `{{to_name}}`, `{{subject}}`, `{{business_name}}`
   - `{{doctor_name}}`, `{{appointment_date}}`, `{{appointment_time}}`
4. Copy **Service ID**, **Template ID**, **Public Key** → paste into `config.js`

---

## Step 3 — Groq API

1. [console.groq.com](https://console.groq.com) → Create API key
2. Paste into `config.js` → `groqApiKey`
3. Model: `llama-3.1-8b-instant` (do NOT use `llama3-8b-8192` — decommissioned)

---

## Step 4 — Green API (WhatsApp)

1. [green-api.com](https://green-api.com) → Create instance (free: 500 msg/month)
2. Scan QR code with doctor's WhatsApp
3. Copy **Instance ID** + **Token** → paste into `config.js`
4. `doctorWhatsApp` format: `91XXXXXXXXXX@c.us` (no + sign)
5. If you get a **466 error**: token expired → regenerate at green-api.com → update `config.js`

---

## Step 5 — Deploy to Vercel

```bash
# Install Vercel CLI (once)
npm i -g vercel

# In project folder
vercel

# Follow prompts: Link to project → deploy
# Copy the deployment URL
```

After deploy:
- Update `widget.js` → replace `YOUR-VERCEL-DEPLOYMENT-URL`
- Update Apps Script property `CHATBOT_LINK` with your Vercel URL

---

## Customizing for a new client

1. Open `config.js`
2. Update all business info fields
3. Update `systemPrompt` with correct business name, hours, fees, services
4. Update `timeSlots` to match their hours
5. Deploy → done

**Average customization time: 15 minutes**

---

## Architecture Notes

| Rule | Detail |
|------|--------|
| Groq handles FAQ only | Booking steps are hardcoded — no hallucination risk |
| `extract()` is step-aware | Only reads data relevant to the current step |
| No Groq history during booking | Booking messages never enter `S.hist` |
| Hard validation in `saveBk()` | All 5 fields checked before saving |
| `afterReply()` removed | Replaced entirely by `handleBookingStep()` |

## Known Edge Cases

| Case | Handling |
|------|----------|
| User types "tomorrow" as date | Date picker enforces DD-MM-YYYY — free text ignored |
| User skips salutation | Skip button sets `bk.salutation = ''` → continues |
| No slots available for chosen date | Shows message → reopens date picker |
| Groq 429 (rate limit) | Shows friendly retry message, doesn't crash |
| Sheets CORS on localhost | `no-cors` mode + `catch` suppresses it — works on Vercel |
| Green API 466 (token expired) | Must regenerate token at green-api.com |
| User wants to edit after summary | Editing flow re-shows summary after each change |
| All fields missing at save | Hard validation in `saveBk()` rejects and resets |