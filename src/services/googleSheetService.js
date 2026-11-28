/**
 * Google Sheet Integration Service for Edtech Manager
 * Communicates with a deployed Google Apps Script Web App.
 * Handles Database Sync & Coaching Registration Approvals via Email.
 */

export const GOOGLE_SHEET_STORAGE_KEY = 'eduone_googlesheet_url';
export const GOOGLE_SHEET_AUTOSYNC_KEY = 'eduone_googlesheet_autosync';
export const SUPER_ADMIN_EMAIL = 'abmannan.eee@gmail.com';

// The Google Apps Script template for the user to copy & paste into Google Sheet
export const APPS_SCRIPT_CODE = `/**
 * =========================================================================
 * 🎓 EDTECH MANAGER - GOOGLE SHEET BACKEND API & APPROVAL SYSTEM
 * =========================================================================
 * নির্দেশিকা (Instructions):
 * ১. একটি নতুন Google Sheet তৈরি করুন।
 * ২. Extensions > Apps Script এ যান।
 * ৩. পূর্বের সব কোড মুছে এই কোডটি পেস্ট করুন।
 * ৪. উপরে 'Save' বাটনে ক্লিক করুন।
 * ৫. ডানপাশে Deploy > New deployment সিলেক্ট করুন।
 * ৬. Select type > 'Web app' নির্বাচন করুন।
 * ৭. Who has access: 'Anyone' দিন।
 * ৮. 'Deploy' বাটনে ক্লিক করে полученная 'Web app URL' কপি করে অ্যাপে পেস্ট করুন!
 * =========================================================================
 */

var SUPER_ADMIN_EMAIL = "abmannan.eee@gmail.com";

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'readAll';
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Connection ping
  if (action === 'ping') {
    return createJsonResponse({ status: 'success', message: 'Edtech Manager Google Sheet Connected!' });
  }

  // 2. Email Approval Action: abmannan.eee@gmail.com clicks 'Approve'
  if (action === 'approveCoaching') {
    var regId = e.parameter.regId;
    var updated = updateRegistrationStatus(ss, regId, 'APPROVED');
    return HtmlService.createHtmlOutput(
      '<!DOCTYPE html>' +
      '<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">' +
      '<title>অনুমোদন সফল | Edtech Manager</title>' +
      '<style>' +
      'body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; }' +
      '.card { background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 40px; max-width: 500px; text-align: center; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5); }' +
      '.icon { font-size: 56px; margin-bottom: 16px; }' +
      'h1 { color: #10b981; font-size: 24px; margin: 0 0 12px; }' +
      'p { color: #94a3b8; font-size: 15px; line-height: 1.6; margin: 0 0 24px; }' +
      '.badge { display: inline-block; background: rgba(16, 185, 129, 0.2); color: #34d399; padding: 6px 16px; border-radius: 9999px; font-weight: bold; font-size: 14px; margin-bottom: 20px; }' +
      '.btn { display: inline-block; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; }' +
      '</style></head><body>' +
      '<div class="card">' +
      '<div class="icon">🎉</div>' +
      '<div class="badge">অনুমোদন সম্পন্ন (APPROVED)</div>' +
      '<h1>কোচিং সফলভাবে অনুমোদিত হয়েছে!</h1>' +
      '<p>রেজিস্ট্রেশন আইডি <strong>' + regId + '</strong> সফলভাবে অনুমোদিত হয়েছে। এখন এই প্রতিষ্ঠানটি Edtech Manager-এ সক্রিয়ভাবে পরিচালিত হতে পারবে।</p>' +
      '<a class="btn" href="https://abmannan1761.github.io/Edtech-Manager/">Edtech Manager ড্যাশবোর্ডে প্রবেশ করুন</a>' +
      '</div></body></html>'
    );
  }

  // 3. Email Rejection Action: abmannan.eee@gmail.com clicks 'Reject'
  if (action === 'rejectCoaching') {
    var regId = e.parameter.regId;
    updateRegistrationStatus(ss, regId, 'REJECTED');
    return HtmlService.createHtmlOutput(
      '<!DOCTYPE html>' +
      '<html><head><meta charset="UTF-8"><title>আবেদন বাতিল</title>' +
      '<style>body{font-family:sans-serif; background:#0f172a; color:#fff; display:flex; align-items:center; justify-content:center; height:100vh; margin:0; text-align:center;} .card{background:#1e293b; padding:40px; border-radius:16px; max-width:460px;} h1{color:#ef4444;}</style></head><body>' +
      '<div class="card"><h1>❌ আবেদন বাতিল করা হয়েছে</h1><p style="color:#94a3b8;">রেজিস্ট্রেশন আইডি <strong>' + regId + '</strong> এর আবেদনটি বাতিল হিসেবে চিহ্নিত হয়েছে।</p></div></body></html>'
    );
  }

  // 4. Read all sheets data
  var result = {
    status: 'success',
    timestamp: new Date().toISOString(),
    students: getSheetDataAsJson(ss, 'Students'),
    batches: getSheetDataAsJson(ss, 'Batches'),
    fees: getSheetDataAsJson(ss, 'Fee_Records'),
    attendance: getSheetDataAsJson(ss, 'Attendance')
  };

  return createJsonResponse(result);
}

function doPost(e) {
  try {
    var raw = e.postData.contents;
    var data = JSON.parse(raw);
    var action = data.action || 'syncAll';
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // ACTION: New Coaching Registration Request (Send Approval Email)
    if (action === 'registerCoaching') {
      var reg = data.data;
      var sheet = ss.getSheetByName('Coaching_Registrations');
      if (!sheet) {
        sheet = ss.insertSheet('Coaching_Registrations');
        sheet.appendRow(['Registration_ID', 'Date', 'Coaching_Name', 'Phone', 'Email', 'Address', 'Admin_Name', 'Admin_Phone', 'Plan', 'Status', 'Approved_At']);
        sheet.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#4F46E5').setFontColor('#FFFFFF');
      }

      sheet.appendRow([
        reg.id,
        new Date().toISOString(),
        reg.coachingName,
        reg.phone,
        reg.email,
        reg.address,
        reg.adminName,
        reg.adminPhone,
        reg.plan,
        'PENDING',
        ''
      ]);

      // Construct Approval URLs
      var webAppUrl = ScriptApp.getService().getUrl();
      var approveUrl = webAppUrl + '?action=approveCoaching&regId=' + encodeURIComponent(reg.id);
      var rejectUrl = webAppUrl + '?action=rejectCoaching&regId=' + encodeURIComponent(reg.id);

      // Email HTML
      var subject = "🔔 নতুন কোচিং রেজিস্ট্রেশন আবেদন: " + reg.coachingName + " (অনুমোদন প্রয়োজন)";
      var htmlBody =
        '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; background: #ffffff;">' +
        '<div style="background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 24px; text-align: center;">' +
        '<h2 style="margin: 0; font-size: 22px;">🎓 Edtech Manager</h2>' +
        '<p style="margin: 6px 0 0; font-size: 14px; opacity: 0.9;">নতুন কোচিং রেজিস্ট্রেশন আবেদন</p>' +
        '</div>' +
        '<div style="padding: 24px;">' +
        '<p style="font-size: 15px; color: #334155; margin-top: 0;">আসসালামু আলাইকুম,</p>' +
        '<p style="font-size: 14px; color: #475569; line-height: 1.6;">' +
        'আপনার Edtech Manager প্ল্যাটফর্মে একটি নতুন কোচিং সেন্টারের নিবন্ধনের আবেদন এসেছে। বিস্তারিত তথ্য নিচে দেওয়া হলো:' +
        '</p>' +
        '<table style="width: 100%; border-collapse: collapse; margin: 18px 0; font-size: 14px;">' +
        '<tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;"><td style="padding: 10px; font-weight: bold; width: 38%; color: #64748b;">রেজিস্ট্রেশন আইডি:</td><td style="padding: 10px; font-weight: bold; color: #4f46e5;">' + reg.id + '</td></tr>' +
        '<tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 10px; font-weight: bold; color: #64748b;">কোচিং এর নাম:</td><td style="padding: 10px; font-weight: bold; color: #1e293b;">' + reg.coachingName + '</td></tr>' +
        '<tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;"><td style="padding: 10px; font-weight: bold; color: #64748b;">অ্যাডমিনের নাম:</td><td style="padding: 10px; color: #1e293b;">' + (reg.adminName || 'N/A') + '</td></tr>' +
        '<tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 10px; font-weight: bold; color: #64748b;">মোবাইল নম্বর:</td><td style="padding: 10px; color: #1e293b;">' + (reg.phone || reg.adminPhone || 'N/A') + '</td></tr>' +
        '<tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;"><td style="padding: 10px; font-weight: bold; color: #64748b;">ইমেইল:</td><td style="padding: 10px; color: #1e293b;">' + (reg.email || 'N/A') + '</td></tr>' +
        '<tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 10px; font-weight: bold; color: #64748b;">ঠিকানা:</td><td style="padding: 10px; color: #1e293b;">' + (reg.address || 'N/A') + '</td></tr>' +
        '<tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;"><td style="padding: 10px; font-weight: bold; color: #64748b;">নির্বাচিত প্ল্যান:</td><td style="padding: 10px; font-weight: bold; color: #10b981;">' + (reg.plan || 'Free Trial') + '</td></tr>' +
        '<tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 10px; font-weight: bold; color: #64748b;">আবেদনের সময়:</td><td style="padding: 10px; color: #64748b;">' + new Date().toLocaleString('bn-BD') + '</td></tr>' +
        '</table>' +
        '<div style="text-align: center; margin: 30px 0 16px;">' +
        '<a href="' + approveUrl + '" style="display: inline-block; background: #10b981; color: white; padding: 13px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; margin-right: 10px;">✅ অনুমোদন করুন (Approve)</a>' +
        '<a href="' + rejectUrl + '" style="display: inline-block; background: #ef4444; color: white; padding: 13px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px;">❌ বাতিল করুন (Reject)</a>' +
        '</div>' +
        '<p style="font-size: 12px; color: #94a3b8; text-align: center; margin: 0;">আপনি "অনুমোদন করুন" বাটনে ক্লিক করলেই এই কোচিং এর নিবন্ধন চূড়ান্তভাবে সম্পন্ন হবে।</p>' +
        '</div>' +
        '<div style="background: #f1f5f9; padding: 14px; text-align: center; font-size: 12px; color: #64748b;">' +
        'Edtech Manager • Automated Approval Gateway' +
        '</div></div>';

      MailApp.sendEmail({
        to: SUPER_ADMIN_EMAIL,
        subject: subject,
        htmlBody: htmlBody
      });

      return createJsonResponse({ status: 'success', message: 'নিবন্ধন আবেদন সফলভাবে জমা হয়েছে এবং ' + SUPER_ADMIN_EMAIL + ' এ অনুমোদনের জন্য ইমেইল পাঠানো হয়েছে।' });
    }

    // ACTION: Full Database Sync
    if (action === 'syncAll') {
      if (data.students) syncSheet(ss, 'Students', data.students, [
        'id', 'roll', 'name', 'phone', 'guardianPhone', 'className', 'batchName', 'monthlyFee', 'dueAmount', 'attendanceRate', 'status'
      ]);
      if (data.batches) syncSheet(ss, 'Batches', data.batches, [
        'id', 'name', 'className', 'subject', 'teacher', 'schedule', 'room', 'seatLimit', 'enrolledCount', 'monthlyFee', 'status'
      ]);
      if (data.fees) syncSheet(ss, 'Fee_Records', data.fees, [
        'receiptNo', 'date', 'studentId', 'studentName', 'phone', 'month', 'feeType', 'amount', 'paidAmount', 'discount', 'paymentMethod', 'collectedBy'
      ]);
      if (data.attendance) syncAttendanceSheet(ss, 'Attendance', data.attendance);

      return createJsonResponse({ status: 'success', message: 'সকল ডাটা সফলভাবে গুগল শীটে সংরক্ষিত হয়েছে!' });
    }

    return createJsonResponse({ status: 'error', message: 'অজানা অ্যাকশন' });
  } catch (err) {
    return createJsonResponse({ status: 'error', message: err.toString() });
  }
}

// Helpers
function updateRegistrationStatus(ss, regId, status) {
  var sheet = ss.getSheetByName('Coaching_Registrations');
  if (!sheet) return false;
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(regId)) {
      sheet.getRange(i + 1, 10).setValue(status);
      sheet.getRange(i + 1, 11).setValue(new Date().toISOString());
      return true;
    }
  }
  return false;
}

function syncSheet(ss, sheetName, dataArray, keys) {
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  sheet.clear();

  // Header
  sheet.appendRow(keys);
  sheet.getRange(1, 1, 1, keys.length).setFontWeight('bold').setBackground('#4F46E5').setFontColor('#FFFFFF');

  if (dataArray && dataArray.length > 0) {
    var rows = dataArray.map(function(item) {
      return keys.map(function(k) {
        var val = item[k];
        return val !== undefined && val !== null ? val : '';
      });
    });
    sheet.getRange(2, 1, rows.length, keys.length).setValues(rows);
  }
  sheet.autoResizeColumns(1, keys.length);
}

function syncAttendanceSheet(ss, sheetName, attendanceObj) {
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  sheet.clear();
  sheet.appendRow(['Date_Batch_Key', 'StudentID', 'Status']);
  sheet.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#10B981').setFontColor('#FFFFFF');

  var rows = [];
  for (var key in attendanceObj) {
    var studentMap = attendanceObj[key];
    for (var stdId in studentMap) {
      rows.push([key, stdId, studentMap[stdId]]);
    }
  }

  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, 3).setValues(rows);
  }
}

function getSheetDataAsJson(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  var headers = values[0];
  var result = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = row[j];
    }
    result.push(obj);
  }
  return result;
}

function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
`;

/**
 * Submit Coaching Registration Request:
 * 1. Sends to Google Apps Script Web App (if configured)
 * 2. Also sends to FormSubmit (free direct email delivery to abmannan.eee@gmail.com)
 */
export async function submitCoachingRegistrationRequest(webAppUrl, regData) {
  let googleSheetResult = null;
  let formSubmitResult = null;

  // 1. FormSubmit direct email dispatch to abmannan.eee@gmail.com
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${SUPER_ADMIN_EMAIL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        _subject: `🔔 নতুন কোচিং রেজিস্ট্রেশন আবেদন: ${regData.coachingName} (অনুমোদন প্রয়োজন)`,
        'রেজিস্ট্রেশন আইডি': regData.id,
        'কোচিং সেন্টারের নাম': regData.coachingName,
        'অ্যাডমিনের নাম': regData.adminName || 'N/A',
        'মোবাইল নম্বর': regData.phone || regData.adminPhone || 'N/A',
        'ইমেইল': regData.email || 'N/A',
        'ঠিকানা': regData.address || 'N/A',
        'নির্বাচিত প্যাকেজ': regData.plan || 'Free Trial',
        'আবেদনের তারিখ': new Date().toLocaleString('bn-BD'),
        'স্ট্যাটাস': 'অনুমোদনের অপেক্ষায় (PENDING APPROVAL)',
        'অ্যাডমিন অ্যাকশন': 'কোচিং অনুমোদন করতে সফটওয়্যারের Settings > Coaching Approvals এ যান।'
      })
    });
    formSubmitResult = await res.json();
  } catch (err) {
    console.warn('FormSubmit dispatch failed:', err);
  }

  // 2. Google Apps Script Web App dispatch (if configured)
  if (webAppUrl && webAppUrl.startsWith('http')) {
    try {
      const res = await fetch(webAppUrl, {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'registerCoaching',
          data: regData
        })
      });
      googleSheetResult = await res.json();
    } catch (err) {
      console.warn('Google Sheet Web App dispatch failed:', err);
    }
  }

  return {
    status: 'success',
    regId: regData.id,
    message: `আবেদনটি সফলভাবে জমা হয়েছে এবং ${SUPER_ADMIN_EMAIL} এ অনুমোদনের জন্য ইমেইল পাঠানো হয়েছে।`,
    googleSheetResult,
    formSubmitResult
  };
}

/**
 * Test connectivity with Google Apps Script Web App
 */
export async function testGoogleSheetConnection(webAppUrl) {
  if (!webAppUrl || !webAppUrl.startsWith('http')) {
    throw new Error('দয়া করে সঠিক Web App URL প্রদান করুন');
  }

  const url = `${webAppUrl}${webAppUrl.includes('?') ? '&' : '?'}action=ping`;
  const res = await fetch(url, { method: 'GET', mode: 'cors' });
  if (!res.ok) {
    throw new Error(`HTTP Error: ${res.status}`);
  }
  const json = await res.json();
  return json;
}

/**
 * Push all local data to Google Sheet
 */
export async function syncAllToGoogleSheet(webAppUrl, payload) {
  if (!webAppUrl || !webAppUrl.startsWith('http')) {
    throw new Error('গুগল শীট Web App URL সেট করা নেই');
  }

  const body = JSON.stringify({
    action: 'syncAll',
    students: payload.students || [],
    batches: payload.batches || [],
    fees: payload.fees || [],
    attendance: payload.attendance || {}
  });

  const res = await fetch(webAppUrl, {
    method: 'POST',
    mode: 'cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body
  });

  const json = await res.json();
  return json;
}

/**
 * Fetch all data from Google Sheet
 */
export async function fetchFromGoogleSheet(webAppUrl) {
  if (!webAppUrl || !webAppUrl.startsWith('http')) {
    throw new Error('গুগল শীট Web App URL সেট করা নেই');
  }

  const url = `${webAppUrl}${webAppUrl.includes('?') ? '&' : '?'}action=readAll`;
  const res = await fetch(url, { method: 'GET', mode: 'cors' });
  const json = await res.json();
  return json;
}
