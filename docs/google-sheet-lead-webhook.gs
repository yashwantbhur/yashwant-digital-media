/**
 * Google Sheet backup for website leads.
 *
 * Setup (5 minutes):
 * 1. Create a new Google Sheet, e.g. "Website Leads".
 * 2. Extensions -> Apps Script. Delete the sample code and paste this file.
 * 3. Deploy -> New deployment -> type "Web app".
 *      Execute as: Me
 *      Who has access: Anyone
 *    Click Deploy, allow access, and copy the Web app URL (ends with /exec).
 * 4. In Vercel -> Project -> Settings -> Environment Variables add
 *      LEAD_WEBHOOK_URL = <that URL>
 *    then redeploy the site.
 *
 * Every enquiry is then added as a new row, even if the email fails.
 */

const HEADERS = ['Lead ID', 'Time (IST)', 'Name', 'Phone', 'Email', 'Company', 'Service', 'Budget', 'Message', 'Source Page'];

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);

  const lead = JSON.parse(e.postData.contents || '{}');
  // A leading ' stops the Sheet from running anything that looks like a formula.
  const safe = v => {
    const s = String(v == null ? '' : v);
    return /^[=+\-@]/.test(s) ? "'" + s : s;
  };

  sheet.appendRow([
    lead.leadId, lead.timestamp, lead.name, lead.phone, lead.email,
    lead.company, lead.service, lead.budget, lead.message, lead.sourceUrl
  ].map(safe));

  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
