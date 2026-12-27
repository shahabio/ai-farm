/* Saves the form's answers in this Google Sheet: one row for each form, one column for each question.
   Paste this into the sheet's Extensions > Apps Script, then deploy it as a Web app. */
const FIXED = ['ID', 'Last sent', 'Company', 'Name'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const data = JSON.parse(e.postData.contents);
    if (data.website) return reply(true); // hidden field: only bots fill it in
    if (!/^[0-9a-f]{24}$/.test(data.id) || !String(data.company || '').trim()) return reply(false);
    const answers = Object.entries(data.answers || {}).filter(([topic]) => !FIXED.includes(topic));
    if (answers.length > 60) return reply(false);

    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName('Answers') || book.insertSheet('Answers');
    const heads = sheet.getLastColumn() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String) : [];

    // a new question gets a new column at the end
    const missing = [...FIXED, ...answers.map(([topic]) => topic.slice(0, 200))].filter(h => !heads.includes(h));
    if (missing.length) {
      const extra = heads.length + missing.length - sheet.getMaxColumns();
      if (extra > 0) sheet.insertColumnsAfter(sheet.getMaxColumns(), extra);
      sheet.getRange(1, heads.length + 1, 1, missing.length).setValues([missing.map(text)]).setFontWeight('bold');
      sheet.setFrozenRows(1);
      heads.push(...missing);
    }

    // the same form sent again updates its own row
    const last = sheet.getLastRow();
    const ids = last > 1 ? sheet.getRange(2, heads.indexOf('ID') + 1, last - 1, 1).getValues().map(r => String(r[0])) : [];
    const at = ids.indexOf(data.id);
    const row = at < 0 ? heads.map(() => '') : sheet.getRange(at + 2, 1, 1, heads.length).getValues()[0].map(v => v instanceof Date ? v : text(v));
    const put = (head, value) => { row[heads.indexOf(head)] = value; };
    put('ID', text(data.id));
    put('Last sent', new Date());
    put('Company', text(data.company));
    put('Name', text(data.person));
    answers.forEach(([topic, answer]) => put(topic.slice(0, 200), text(answer)));
    if (at < 0) sheet.appendRow(row);
    else sheet.getRange(at + 2, 1, 1, heads.length).setValues([row]);
    return reply(true);
  } catch (err) {
    console.error(err);
    return reply(false);
  } finally {
    lock.releaseLock();
  }
}

/* The ' keeps every answer as plain text, so "=..." cannot run as a formula and "10-12" does not become a date. */
function text(value) {
  const s = String(value == null ? '' : value).slice(0, 5000);
  return s ? "'" + s : '';
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON);
}
