// ============================================================
// Google Apps Script - วางโค้ดนี้ใน Google Apps Script Editor
// ============================================================
// วิธีใช้:
// 1. ไปที่ https://script.google.com และสร้างโปรเจกต์ใหม่
// 2. วางโค้ดนี้ทั้งหมดแทนที่โค้ดเดิม
// 3. คลิก "Deploy" > "New deployment"
// 4. เลือก Type = "Web app"
// 5. ตั้งค่า Execute as = "Me", Who has access = "Anyone"
// 6. คลิก "Deploy" แล้วคัดลอก URL ที่ได้
// 7. นำ URL ไปวางแทนที่ GOOGLE_SHEETS_URL ในไฟล์ app.js
// ============================================================

const SHEET_NAME = 'Bookings';
const CANCEL_SHEET_NAME = 'Cancellations';
const SLIP_FOLDER_NAME = 'PaPlearn_Slips';

// TODO: ใส่อีเมลที่ต้องการรับแจ้งเตือน (สามารถใส่หลายอีเมลคั่นด้วย , ได้)
const NOTIFY_EMAIL = 'alongkornarsa9999@gmail.com';

function applyBookingStatusDropdown_(sheet) {
  if (!sheet) return;

  // Column N (14) = สถานะ
  // ต้องการให้เลือกได้: รอยืนยัน / ยืนยันแล้ว
  // แต่อนุญาตให้ค่าเดิมอย่าง 'คิวว่าง' อยู่ได้ (setAllowInvalid(true))
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['รอยืนยัน', 'ยืนยันแล้ว'], true)
    .setAllowInvalid(true)
    .build();

  const maxRows = sheet.getMaxRows();
  if (maxRows < 2) return;

  sheet.getRange(2, 14, maxRows - 1, 1).setDataValidation(rule);
}

// แปลงวันที่ให้เป็นรูปแบบ string ตรงๆ สำหรับเปรียบเทียบ
// รองรับทั้ง Date object จาก Google Sheets และ string จากเว็บ (flatpickr ส่ง d/m/Y)
function normalizeDate(val) {
  if (!val) return '';
  // ถ้าเป็น Date object (Google Sheets อาจแปลงให้อัตโนมัติ)
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
    var y = val.getFullYear();
    var m = ('0' + (val.getMonth() + 1)).slice(-2);
    var d = ('0' + val.getDate()).slice(-2);
    return d + '/' + m + '/' + y;
  }
  // ถ้าเป็น string — ลบ ' นำหน้า (ถ้ามี) แล้ว trim
  var s = String(val).replace(/^'/, '').trim();
  // รูปแบบ DD/MM/YYYY หรือ D/M/YYYY — normalize ให้เป็น DD/MM/YYYY
  var slashMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    return ('0' + slashMatch[1]).slice(-2) + '/' + ('0' + slashMatch[2]).slice(-2) + '/' + slashMatch[3];
  }
  // รูปแบบ YYYY-MM-DD — แปลงเป็น DD/MM/YYYY
  var isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    return ('0' + isoMatch[3]).slice(-2) + '/' + ('0' + isoMatch[2]).slice(-2) + '/' + isoMatch[1];
  }
  // fallback: ลอง parse เป็น Date
  var parsed = new Date(s);
  if (!isNaN(parsed.getTime())) {
    var y2 = parsed.getFullYear();
    var m2 = ('0' + (parsed.getMonth() + 1)).slice(-2);
    var d2 = ('0' + parsed.getDate()).slice(-2);
    return d2 + '/' + m2 + '/' + y2;
  }
  return s;
}

function doPost(e) {
  try {
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);

    const data = JSON.parse(e.postData.contents);

    // แยกประเภท: booking หรือ cancellation
    if (data.type === 'cancellation') {
      const result = handleCancellation(data);
      lock.releaseLock();
      return ContentService
        .createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // === Booking ===
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.getRange(1, 1, 1, 14).setValues([[
        'Timestamp', 'คิวที่', 'ชื่อผู้จอง', 'เบอร์โทร', 'Email',
        'วันที่จอง', 'จำนวนคน', 'ช่วงเวลา (เช้า/บ่าย)', 'รอบเวลา',
        'ประเภทชำระ', 'ยอดรวม (บาท)', 'หมายเหตุ', 'สลิปโอนเงิน', 'สถานะ'
      ]]);
      const headerRange = sheet.getRange(1, 1, 1, 14);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#F97316');
      headerRange.setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
      sheet.setColumnWidths(1, 1, 180);
      sheet.setColumnWidths(2, 1, 80);
      sheet.setColumnWidths(3, 1, 150);
      sheet.setColumnWidths(4, 1, 120);
      sheet.setColumnWidths(5, 1, 180);
      sheet.setColumnWidths(6, 1, 120);
      sheet.setColumnWidths(7, 1, 100);
      sheet.setColumnWidths(8, 1, 150);
      sheet.setColumnWidths(9, 1, 100);
      sheet.setColumnWidths(10, 1, 130);
      sheet.setColumnWidths(11, 1, 120);
      sheet.setColumnWidths(12, 1, 250);
      sheet.setColumnWidths(13, 1, 200);
      sheet.setColumnWidths(14, 1, 100);

      applyBookingStatusDropdown_(sheet);
    } else {
      // เผื่อชีตมีอยู่แล้วแต่ยังไม่มี dropdown
      applyBookingStatusDropdown_(sheet);
    }

    // อัปโหลดสลิปไป Google Drive (ถ้ามี)
    let slipUrl = '';
    let slipFileId = '';
    if (data.slipBase64) {
      const slipResult = saveSlipToDrive(data.slipBase64, data.slipFileName || 'slip.jpg', data.name || 'unknown');
      if (slipResult && slipResult.url) {
        slipUrl = slipResult.url;
        slipFileId = slipResult.fileId;
      }
    }

    // คำนวณคิวที่ (เริ่มที่ 1 ต่อวัน) — นับทั้ง 'รอยืนยัน' และ 'ยืนยันแล้ว' (ไม่นับ 'คิวว่าง')
    let queueNumber = 1;
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const allDates = sheet.getRange(2, 6, lastRow - 1, 1).getDisplayValues();
      const allStatuses = sheet.getRange(2, 14, lastRow - 1, 1).getValues();
      let count = 0;
      const targetDate = String(data.date || '').trim();
      for (let i = 0; i < allDates.length; i++) {
        const cellDate = String(allDates[i][0]).replace(/^'/, '').trim();
        const cellStatus = String(allStatuses[i][0]).trim();
        const isOccupied = (cellStatus === 'รอยืนยัน' || cellStatus === 'ยืนยันแล้ว');
        if (cellDate === targetDate && isOccupied) {
          count++;
        }
      }
      queueNumber = count + 1;
      console.log('DEBUG queue: target=' + targetDate + ', lastRow=' + lastRow + ', count=' + count + ', queue=' + queueNumber);
    }

    const timestamp = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });

    const newRow = lastRow + 1;
    // บังคับเก็บวันที่เป็น text (ใส่ ' นำหน้า) เพื่อไม่ให้ Sheets แปลงรูปแบบ
    const dateText = data.date ? "'" + String(data.date).trim() : '';
    sheet.getRange(newRow, 1, 1, 14).setValues([[
      timestamp,
      queueNumber,
      data.name || '',
      data.phone || '',
      data.email || '',
      dateText,
      data.guestCount || '',
      data.timeSlotMain || '',
      data.timeDetail || '',
      data.paymentType || '',
      data.totalPrice || '',
      data.note || '',
      slipUrl,
      'รอยืนยัน'
    ]]);

    // ถ้ามี slipUrl ให้แสดงรูป thumbnail + hyperlink ใน cell
    if (slipUrl && slipFileId) {
      const thumbUrl = 'https://drive.google.com/thumbnail?id=' + slipFileId + '&sz=w200';
      sheet.getRange(newRow, 13).setFormula('=HYPERLINK("' + slipUrl + '",IMAGE("' + thumbUrl + '"))');
      sheet.setRowHeight(newRow, 80);
    } else if (slipUrl) {
      sheet.getRange(newRow, 13).setFormula('=HYPERLINK("' + slipUrl + '","ดูสลิป")');
    }

    SpreadsheetApp.flush();
    lock.releaseLock();

    sendBookingNotification(data, queueNumber, timestamp, slipUrl, slipFileId);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', queue: queueNumber }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ============================================================
// ฟังก์ชันสำหรับเจ้าหน้าที่เพิ่มคิวว่าง
// ============================================================

// เพิ่มคิวว่างสำหรับวันที่และเวลาที่ระบุ
function addAvailableQueues(date, time, count) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      SpreadsheetApp.getUi().alert('ไม่พบชีต Bookings');
      return;
    }
    
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      SpreadsheetApp.getUi().alert('ยังไม่มีข้อมูลการจอง');
      return;
    }
    
    // หาแถวที่ตรงกับวันที่และเวลาที่ระบุ
    const data = sheet.getRange(2, 1, lastRow - 1, 14).getValues();
    let foundRows = [];
    
    for (let i = 0; i < data.length; i++) {
      const rowDate = normalizeDate(data[i][5]); // คอลัมน์ F (วันที่)
      const rowTime = data[i][8]; // คอลัมน์ I (เวลา)
      const status = data[i][13]; // คอลัมน์ N (สถานะ)
      
      if (rowDate === normalizeDate(date) && String(rowTime).trim() === String(time).trim() && status === 'รอยืนยัน') {
        foundRows.push(i + 2); // +2 เพราะเริ่มจากแถวที่ 2
      }
    }
    
    if (foundRows.length === 0) {
      SpreadsheetApp.getUi().alert('ไม่พบข้อมูลการจองสำหรับวันที่ ' + date + ' เวลา ' + time);
      return;
    }
    
    // เพิ่มแถวใหม่เป็น "คิวว่าง"
    const newRow = lastRow + 1;
    const timestamp = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });
    
    for (let i = 0; i < count; i++) {
      const queueNum = sheet.getRange(newRow + i, 2).getValue() || (foundRows.length + i + 1);
      sheet.getRange(newRow + i, 1, 1, 14).setValues([[
        timestamp,
        queueNum,
        '[คิวว่าง]',
        '[คิวว่าง]',
        '',
        "'" + String(date).trim(),
        '1',
        '',
        time,
        '',
        '',
        'เพิ่มคิวว่างโดยเจ้าหน้าที่',
        '',
        'คิวว่าง'
      ]]);
    }
    
    SpreadsheetApp.getUi().alert('เพิ่มคิวว่าง ' + count + ' คิว สำหรับวันที่ ' + date + ' เวลา ' + time + ' เรียบร้อยแล้ว');
    
  } catch (error) {
    SpreadsheetApp.getUi().al
    ert('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// ลดคิวว่างสำหรับวันที่และเวลาที่ระบุ
function removeAvailableQueues(date, time, count) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      return { status: 'error', message: 'ไม่พบชีต Bookings' };
    }
    
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return { status: 'error', message: 'ยังไม่มีข้อมูลการจอง' };
    }
    
    // หาแถวที่เป็นคิวว่างตรงกับวันที่และเวลาที่ระบุ
    const data = sheet.getRange(2, 1, lastRow - 1, 14).getValues();
    let foundRows = [];
    
    for (let i = 0; i < data.length; i++) {
      const rowDate = normalizeDate(data[i][5]); // คอลัมน์ F (วันที่)
      const rowTime = data[i][8]; // คอลัมน์ I (เวลา)
      const status = data[i][13]; // คอลัมน์ N (สถานะ)
      
      if (rowDate === normalizeDate(date) && String(rowTime).trim() === String(time).trim() && status === 'คิวว่าง') {
        foundRows.push(i + 2); // +2 เพราะเริ่มจากแถวที่ 2
      }
    }
    
    if (foundRows.length === 0) {
      return { status: 'error', message: 'ไม่พบคิวว่างสำหรับวันที่ ' + date + ' เวลา ' + time };
    }
    
    // ตรวจสอบว่ามีคิวว่างพอให้ลดหรือไม่
    if (foundRows.length < count) {
      return { status: 'error', message: 'มีคิวว่างเพียง ' + foundRows.length + ' คิวเท่านั้น ไม่สามารถลดได้ถึง ' + count + ' คิว' };
    }
    
    // ลบคิวว่าง (เริ่มจากแถวสุดท้ายเพื่อไม่ให้กระทบแถวอื่น)
    const rowsToDelete = foundRows.slice(-count).reverse();
    
    rowsToDelete.forEach(rowNum => {
      sheet.deleteRow(rowNum);
    });
    
    return { status: 'success', message: 'ลดคิวว่าง ' + count + ' คิว สำหรับวันที่ ' + date + ' เวลา ' + time + ' เรียบร้อยแล้ว' };
    
  } catch (error) {
    return { status: 'error', message: 'เกิดข้อผิดพลาด: ' + error.toString() };
  }
}

// เพิ่มคิวว่างสำหรับทุกวันที่มีการจอง
function addAvailableQueuesForAllDates(time, count) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      SpreadsheetApp.getUi().alert('ไม่พบชีต Bookings');
      return;
    }
    
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      SpreadsheetApp.getUi().alert('ยังไม่มีข้อมูลการจอง');
      return;
    }
    
    // ดึงข้อมูลทั้งหมด
    const data = sheet.getRange(2, 1, lastRow - 1, 14).getValues();
    const datesMap = {};
    
    // จัดกลุ่มตามวันที่และเวลา (รวมทั้งจองจริงและคิวว่าง)
    for (let i = 0; i < data.length; i++) {
      const rowDate = normalizeDate(data[i][5]);
      const rowTime = data[i][8];
      const status = data[i][13];
      
      // ถ้าเป็นเวลาที่ต้องการและเป็นการจองจริงหรือคิวว่าง
      if ((status === 'รอยืนยัน' || status === 'คิวว่าง') && String(rowTime).trim() === String(time).trim()) {
        if (!datesMap[rowDate]) {
          datesMap[rowDate] = [];
        }
        datesMap[rowDate].push(i + 2);
      }
    }
    
    // ถ้าไม่พบข้อมูลเลย ให้สร้างวันที่ปัจจุบัน
    if (Object.keys(datesMap).length === 0) {
      const today = new Date();
      const todayStr = ('0' + today.getDate()).slice(-2) + '/' + ('0' + (today.getMonth() + 1)).slice(-2) + '/' + today.getFullYear();
      datesMap[todayStr] = [];
      SpreadsheetApp.getUi().alert('ไม่พบข้อมูลสำหรับเวลา ' + time + ' จะเพิ่มคิวว่างสำหรับวันนี้ (' + todayStr + ')');
    }
    
    // เพิ่มคิวว่างสำหรับแต่ละวัน
    const timestamp = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });
    let totalAdded = 0;
    
    for (const date in datesMap) {
      const existingCount = datesMap[date].length;
      for (let i = 0; i < count; i++) {
        const newRow = lastRow + totalAdded + 1;
        sheet.getRange(newRow, 1, 1, 14).setValues([[
          timestamp,
          existingCount + i + 1,
          '[คิวว่าง]',
          '[คิวว่าง]',
          '',
          "'" + date,
          '1',
          '',
          time,
          '',
          '',
          'เพิ่มคิวว่างโดยเจ้าหน้าที่',
          '',
          'คิวว่าง'
        ]]);
        totalAdded++;
      }
    }
    
    SpreadsheetApp.getUi().alert('เพิ่มคิวว่าง ' + count + ' คิว สำหรับ ' + Object.keys(datesMap).length + ' วันที่มีการจองเวลา ' + time + ' เรียบร้อยแล้ว');
    
  } catch (error) {
    SpreadsheetApp.getUi().alert('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// ============================================================
// เมนูสำหรับเจ้าหน้าที่
// ============================================================
function onOpen() {
  try {
    const ui = SpreadsheetApp.getUi();
    ui.createMenu('🎯 จัดการคิว')
      .addItem('📊 Dashboard จัดการคิว', 'openDashboard')
      .addSeparator()
      .addItem('➕ เพิ่มคิวว่าง (วันนี้)', 'addAvailableQueuesToday')
      .addItem('➕ เพิ่มคิวว่าง (วันที่เลือก)', 'showAddQueuesDialog')
      .addItem('➕ เพิ่มคิวว่าง (ทุกวัน)', 'showAddQueuesAllDatesDialog')
      .addSeparator()
      .addItem('🧪 ทดสอบข้อมูล Dashboard', 'testDashboardData')
      .addToUi();

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    applyBookingStatusDropdown_(sheet);
    console.log('Menu created successfully');
  } catch (error) {
    console.error('Error creating menu: ' + error.toString());
    SpreadsheetApp.getUi().alert('Error creating menu: ' + error.toString());
  }
}

// เพิ่มคิวว่างสำหรับวันนี้
function addAvailableQueuesToday() {
  try {
    const ui = SpreadsheetApp.getUi();
    const response = ui.prompt(
      'เพิ่มคิวว่างสำหรับวันนี้',
      'กรุณาระบุจำนวนคิวที่ต้องการเพิ่ม:',
      ui.ButtonSet.OK_CANCEL
    );

    if (response.getSelectedButton() == ui.Button.OK) {
      const count = parseInt(response.getResponseText());
      if (isNaN(count) || count <= 0) {
        ui.alert('กรุณาระบุจำนวนที่ถูกต้อง');
        return;
      }

      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = ss.getSheetByName(SHEET_NAME);
      if (!sheet) {
        ui.alert('ไม่พบชีต Bookings');
        return;
      }

      const today = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'dd/MM/yyyy');
      const lastRow = sheet.getLastRow();
      const timestamp = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'dd/MM/yyyy HH:mm:ss');

      // เพิ่มคิวว่าง
      for (let i = 0; i < count; i++) {
        const newRow = lastRow + i + 1;
        sheet.getRange(newRow, 1, 1, 14).setValues([[
          timestamp,
          i + 1,
          '[คิวว่าง]',
          '[คิวว่าง]',
          '',
          "'" + today,
          '1',
          '',
          '10:00',
          '',
          '',
          'เพิ่มคิวว่างโดยเจ้าหน้าที่',
          '',
          'คิวว่าง'
        ]]);
      }

      ui.alert('เพิ่มคิวว่าง ' + count + ' คิว สำหรับวันที่ ' + today + ' เรียบร้อยแล้ว');
    }
  } catch (error) {
    SpreadsheetApp.getUi().alert('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// แสดง dialog สำหรับเพิ่มคิวว่าง (วันที่เลือก)
function showAddQueuesDialog() {
  try {
    const html = HtmlService.createHtmlOutputFromFile('AddQueuesDialog')
      .setWidth(400)
      .setHeight(300);
    SpreadsheetApp.getUi().showModalDialog(html, 'เพิ่มคิวว่าง');
  } catch (error) {
    SpreadsheetApp.getUi().alert('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// เพิ่มคิวว่างสำหรับวันที่เลือก
function addAvailableQueues(date, time, count) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      throw new Error('ไม่พบชีต Bookings');
    }

    const lastRow = sheet.getLastRow();
    const timestamp = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'dd/MM/yyyy HH:mm:ss');

    // เพิ่มคิวว่าง
    for (let i = 0; i < count; i++) {
      const newRow = lastRow + i + 1;
      sheet.getRange(newRow, 1, 1, 14).setValues([[
        timestamp,
        i + 1,
        '[คิวว่าง]',
        '[คิวว่าง]',
        '',
        "'" + date,
        '1',
        '',
        time,
        '',
        '',
        'เพิ่มคิวว่างโดยเจ้าหน้าที่',
        '',
        'คิวว่าง'
      ]]);
    }

    return 'เพิ่มคิวว่าง ' + count + ' คิว สำหรับวันที่ ' + date + ' เวลา ' + time + ' เรียบร้อยแล้ว';
  } catch (error) {
    throw new Error('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// แสดง dialog สำหรับเพิ่มคิวว่าง (ทุกวัน)
function showAddQueuesAllDatesDialog() {
  try {
    const html = HtmlService.createHtmlOutputFromFile('AddQueuesAllDatesDialog')
      .setWidth(400)
      .setHeight(300);
    SpreadsheetApp.getUi().showModalDialog(html, 'เพิ่มคิวว่างทุกวัน');
  } catch (error) {
    SpreadsheetApp.getUi().alert('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// เปิด Dashboard
function openDashboard() {
  try {
    const html = HtmlService.createHtmlOutputFromFile('Dashboard')
      .setWidth(1400)
      .setHeight(800);
    SpreadsheetApp.getUi().showModalDialog(html, '🎯 จัดการคิว - Dashboard');
  } catch (error) {
    SpreadsheetApp.getUi().alert('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// ดึงข้อมูลการจองทั้งหมดสำหรับ Dashboard
function getAllBookings() {
  try {
    console.log('DEBUG: Starting getAllBookings...');
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      console.log('DEBUG: Sheet not found:', SHEET_NAME);
      return [];
    }
    
    const lastRow = sheet.getLastRow();
    console.log('DEBUG: Last row:', lastRow);
    
    if (lastRow <= 1) {
      console.log('DEBUG: No data found');
      return [];
    }

    const data = sheet.getRange(2, 1, lastRow - 1, 14).getValues();
    console.log('DEBUG: Data rows:', data.length);
    
    const bookings = [];

    for (let i = 0; i < data.length; i++) {
      // ตรวจสอบข้อมูลแต่ละคอลัมน์
      const row = data[i];
      const booking = {
        rowId: i + 2, // Row number in sheet
        timestamp: row[0] || '',
        queueNumber: row[1] || '',
        name: row[2] || '',
        phone: row[3] || '',
        email: row[4] || '',
        date: normalizeDate(row[5]),
        guests: row[6] || '',
        totalPrice: row[7] || '',
        time: row[8] || '',
        note: row[9] || '',
        slipUrl: row[10] || '',
        paymentMethod: row[11] || '',
        status: String(row[13] || row[12] || '').trim() // Column N (13) has priority
      };
      
      console.log(`DEBUG: Row ${i+2} - Queue: ${booking.queueNumber}, Name: ${booking.name}, Status: ${booking.status}`);
      bookings.push(booking);
    }

    console.log('DEBUG: Total bookings:', bookings.length);
    return bookings;
  } catch (error) {
    console.error('Error getting all bookings:', error);
    return [];
  }
}

// อัปเดตสถานะการจอง
function updateBookingStatus(rowId, newStatus) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      throw new Error('ไม่พบชีต Bookings');
    }

    // Update status in column N (14)
    sheet.getRange(rowId, 14).setValue(newStatus);
    
    return 'อัปเดตสถานะเรียบร้อยแล้ว';
  } catch (error) {
    throw new Error('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// อัปเดตข้อมูลการจอง
function updateBooking(rowId, data) {
  try {
    console.log('DEBUG: Updating booking rowId:', rowId, 'data:', data);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      throw new Error('ไม่พบชีต Bookings');
    }

    // Update booking data - ตรงกับคอลัมน์จริงใน sheet
    sheet.getRange(rowId, 1).setValue(data.timestamp || new Date().toLocaleString('th-TH'));
    sheet.getRange(rowId, 2).setValue(data.queueNumber || '');
    sheet.getRange(rowId, 3).setValue(data.name || '');
    sheet.getRange(rowId, 4).setValue(data.phone || '');
    sheet.getRange(rowId, 5).setValue(data.email || '');
    sheet.getRange(rowId, 6).setValue("'" + data.date); // Add ' to prevent date conversion
    sheet.getRange(rowId, 7).setValue(data.guests || '');
    sheet.getRange(rowId, 8).setValue(data.totalPrice || '');
    sheet.getRange(rowId, 9).setValue(data.time || '');
    sheet.getRange(rowId, 10).setValue(data.note || '');
    sheet.getRange(rowId, 11).setValue(data.slipUrl || '');
    sheet.getRange(rowId, 12).setValue(data.paymentMethod || '');
    sheet.getRange(rowId, 13).setValue(''); // Clear old status column if exists
    sheet.getRange(rowId, 14).setValue(data.status || '');
    
    console.log('DEBUG: Booking updated successfully');
    return 'อัปเดตข้อมูลเรียบร้อยแล้ว';
  } catch (error) {
    console.error('Error updating booking:', error);
    throw new Error('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// เพิ่มข้อมูลการจองใหม่ (สำหรับ Dashboard)
function addNewBooking(data) {
  try {
    console.log('DEBUG: Adding new booking:', data);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      throw new Error('ไม่พบชีต Bookings');
    }

    const lastRow = sheet.getLastRow();
    const newRow = lastRow + 1;
    const timestamp = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });
    
    // Add new booking
    sheet.getRange(newRow, 1, 1, 14).setValues([[
      timestamp,
      data.queueNumber || '',
      data.name || '',
      data.phone || '',
      data.email || '',
      "'" + data.date,
      data.guests || '',
      data.totalPrice || '',
      data.time || '',
      data.note || '',
      data.slipUrl || '',
      data.paymentMethod || '',
      '',
      data.status || 'รอยืนยัน'
    ]]);
    
    console.log('DEBUG: New booking added at row:', newRow);
    return 'เพิ่มการจองใหม่เรียบร้อยแล้ว';
  } catch (error) {
    console.error('Error adding booking:', error);
    throw new Error('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// คัดลอกการจอง (Duplicate booking)
function duplicateBooking(rowId) {
  try {
    console.log('DEBUG: Duplicating booking rowId:', rowId);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      throw new Error('ไม่พบชีต Bookings');
    }

    // Get original booking data
    const originalData = sheet.getRange(rowId, 1, 1, 14).getValues()[0];
    const lastRow = sheet.getLastRow();
    const newRow = lastRow + 1;
    const timestamp = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });
    
    // Create duplicate with new timestamp and queue number
    const duplicateData = [...originalData];
    duplicateData[0] = timestamp; // New timestamp
    duplicateData[1] = lastRow; // New queue number
    duplicateData[13] = 'คิวว่าง'; // Set as empty slot
    
    sheet.getRange(newRow, 1, 1, 14).setValues([duplicateData]);
    
    console.log('DEBUG: Booking duplicated to row:', newRow);
    return 'คัดลอกการจองเรียบร้อยแล้ว';
  } catch (error) {
    console.error('Error duplicating booking:', error);
    throw new Error('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// อัปเดตสถานะหลายรายการพร้อมกัน
function updateMultipleStatuses(rowIds, newStatus) {
  try {
    console.log('DEBUG: Updating multiple statuses:', rowIds, 'to:', newStatus);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      throw new Error('ไม่พบชีต Bookings');
    }

    let updatedCount = 0;
    rowIds.forEach(rowId => {
      sheet.getRange(rowId, 14).setValue(newStatus);
      updatedCount++;
    });
    
    console.log('DEBUG: Updated', updatedCount, 'bookings');
    return `อัปเดตสถานะ ${updatedCount} รายการเรียบร้อยแล้ว`;
  } catch (error) {
    console.error('Error updating multiple statuses:', error);
    throw new Error('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// ลบการจอง (สำหรับคิวว่าง)
function deleteBooking(rowId) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      throw new Error('ไม่พบชีต Bookings');
    }

    // Delete the row
    sheet.deleteRow(rowId);
    
    return 'ลบข้อมูลเรียบร้อยแล้ว';
  } catch (error) {
    throw new Error('เกิดข้อผิดพลาด: ' + error.toString());
  }
}

// ฟังก์ชันทดสอบสำหรับ Dashboard
function testDashboardData() {
  try {
    console.log('=== Testing Dashboard Data ===');
    const bookings = getAllBookings();
    
    console.log('Total bookings found:', bookings.length);
    
    // แสดงสถิติ
    const stats = {
      total: bookings.length,
      confirmed: bookings.filter(b => b.status === 'ยืนยันแล้ว').length,
      pending: bookings.filter(b => b.status === 'รอยืนยัน').length,
      empty: bookings.filter(b => b.status === 'คิวว่าง').length
    };
    
    console.log('Statistics:', stats);
    
    // แสดงตัวอย่างข้อมูล
    if (bookings.length > 0) {
      console.log('Sample booking:', bookings[0]);
    }
    
    return { success: true, bookings: bookings, stats: stats };
  } catch (error) {
    console.error('Test failed:', error);
    return { success: false, error: error.toString() };
  }
}

// บันทึกสลิปลง Google Drive
// ============================================================
function saveSlipToDrive(base64Data, fileName, customerName) {
  try {
    // หาหรือสร้างโฟลเดอร์เก็บสลิป
    let folders = DriveApp.getFoldersByName(SLIP_FOLDER_NAME);
    let folder;
    if (folders.hasNext()) {
      folder = folders.next();
    } else {
      folder = DriveApp.createFolder(SLIP_FOLDER_NAME);
    }

    // แปลง base64 เป็น blob
    const mimeMatch = base64Data.match(/^data:(.*?);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const base64Content = base64Data.replace(/^data:.*?;base64,/, '');
    const blob = Utilities.newBlob(Utilities.base64Decode(base64Content), mimeType);

    // ตั้งชื่อไฟล์: ชื่อลูกค้า_วันที่เวลา.นามสกุล
    const ext = fileName.split('.').pop() || 'jpg';
    const timestamp = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd_HHmmss');
    const safeName = customerName.replace(/[^a-zA-Z0-9ก-๙]/g, '_');
    blob.setName('slip_' + safeName + '_' + timestamp + '.' + ext);

    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    return { url: file.getUrl(), fileId: file.getId() };
  } catch (err) {
    console.error('Slip upload failed:', err);
    return '';
  }
}

// ============================================================
// จัดการคำขอยกเลิก
// ============================================================
function handleCancellation(data) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(CANCEL_SHEET_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(CANCEL_SHEET_NAME);
      sheet.getRange(1, 1, 1, 5).setValues([[
        'Timestamp', 'ชื่อผู้จอง', 'เบอร์โทร', 'สาเหตุ', 'สถานะ'
      ]]);
      const headerRange = sheet.getRange(1, 1, 1, 5);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#DC2626');
      headerRange.setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
      sheet.setColumnWidths(1, 1, 180);
      sheet.setColumnWidths(2, 1, 150);
      sheet.setColumnWidths(3, 1, 120);
      sheet.setColumnWidths(4, 1, 250);
      sheet.setColumnWidths(5, 1, 120);
    }

    const timestamp = new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' });
    const lastRow = sheet.getLastRow();
    sheet.getRange(lastRow + 1, 1, 1, 5).setValues([[
      timestamp,
      data.name || '',
      data.phone || '',
      data.reason || '',
      'รอดำเนินการ'
    ]]);

    SpreadsheetApp.flush();

    // ส่งอีเมลแจ้งเตือนการยกเลิก
    sendCancellationNotification(data, timestamp);

    return { status: 'success' };
  } catch (err) {
    return { status: 'error', message: err.toString() };
  }
}

// ============================================================
// ส่งอีเมลแจ้งเตือนการจองใหม่
// ============================================================
function sendBookingNotification(data, queueNumber, timestamp, slipUrl, slipFileId) {
  try {
    const ssUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
    const subject = '🔔 การจองใหม่ #' + queueNumber + ' - ' + (data.name || 'ไม่ระบุชื่อ') + ' (' + (data.date || '') + ')';

    // สร้าง thumbnail URL สำหรับแสดงรูปใน Gmail
    let slipImageHtml = '';
    if (slipUrl && slipFileId) {
      const thumbnailUrl = 'https://drive.google.com/thumbnail?id=' + slipFileId + '&sz=w400';
      slipImageHtml = '<tr style="background:#FFF7ED;"><td colspan="2" style="padding:16px 12px;text-align:center;">'
        + '<p style="font-weight:bold;color:#374151;margin:0 0 12px;font-size:14px;">� สลิปโอนเงิน</p>'
        + '<a href="' + slipUrl + '" target="_blank"><img src="' + thumbnailUrl + '" alt="สลิปโอนเงิน" style="max-width:300px;width:100%;border-radius:12px;border:2px solid #F97316;box-shadow:0 2px 8px rgba(0,0,0,0.1);" /></a>'
        + '<br/><a href="' + slipUrl + '" style="display:inline-block;margin-top:8px;color:#F97316;text-decoration:underline;font-weight:bold;font-size:13px;">ดูรูปเต็มขนาด</a>'
        + '</td></tr>';
    }

    const htmlBody = '<div style="font-family:\'Prompt\',Helvetica,Arial,sans-serif;max-width:600px;margin:0 auto;">'
      + '<div style="background:linear-gradient(135deg,#F97316,#FB923C);padding:24px;border-radius:16px 16px 0 0;text-align:center;">'
      + '<h1 style="color:white;margin:0;font-size:24px;">🚣 พาเพลินแพเปียก</h1>'
      + '<p style="color:#FFF7ED;margin:4px 0 0;font-size:14px;">มีการจองคิวใหม่เข้ามา!</p>'
      + '</div>'
      + '<div style="background:white;padding:24px;border:1px solid #E5E7EB;border-top:none;">'
      + '<table style="width:100%;border-collapse:collapse;font-size:14px;">'
      + '<tr style="background:#FFF7ED;"><td style="padding:10px 12px;font-weight:bold;color:#9a3412;width:140px;">📋 คิวที่</td><td style="padding:10px 12px;font-weight:bold;font-size:18px;color:#F97316;">' + queueNumber + '</td></tr>'
      + '<tr><td style="padding:10px 12px;font-weight:bold;color:#374151;">👤 ชื่อผู้จอง</td><td style="padding:10px 12px;">' + (data.name || '-') + '</td></tr>'
      + '<tr style="background:#F9FAFB;"><td style="padding:10px 12px;font-weight:bold;color:#374151;">📞 เบอร์โทร</td><td style="padding:10px 12px;"><a href="tel:' + (data.phone || '') + '" style="color:#F97316;text-decoration:none;font-weight:bold;">' + (data.phone || '-') + '</a></td></tr>'
      + (data.email ? '<tr><td style="padding:10px 12px;font-weight:bold;color:#374151;">📧 Email</td><td style="padding:10px 12px;"><a href="mailto:' + data.email + '" style="color:#F97316;text-decoration:none;">' + data.email + '</a></td></tr>' : '')
      + '<tr style="background:#F9FAFB;"><td style="padding:10px 12px;font-weight:bold;color:#374151;">📅 วันที่จอง</td><td style="padding:10px 12px;">' + (data.date || '-') + '</td></tr>'
      + '<tr style="background:#F9FAFB;"><td style="padding:10px 12px;font-weight:bold;color:#374151;">👥 จำนวนคน</td><td style="padding:10px 12px;">' + (data.guestCount || '-') + ' ท่าน</td></tr>'
      + '<tr><td style="padding:10px 12px;font-weight:bold;color:#374151;">🕐 ช่วงเวลา</td><td style="padding:10px 12px;">' + (data.timeSlotMain || '-') + '</td></tr>'
      + '<tr style="background:#F9FAFB;"><td style="padding:10px 12px;font-weight:bold;color:#374151;">⏰ รอบเวลา</td><td style="padding:10px 12px;font-weight:bold;color:#F97316;">' + (data.timeDetail || '-') + '</td></tr>'
      + '<tr><td style="padding:10px 12px;font-weight:bold;color:#374151;">💳 ประเภทชำระ</td><td style="padding:10px 12px;">' + (data.paymentType || '-') + '</td></tr>'
      + '<tr style="background:#F9FAFB;"><td style="padding:10px 12px;font-weight:bold;color:#374151;">💰 ยอดรวม</td><td style="padding:10px 12px;font-weight:bold;color:#16a34a;">' + (data.totalPrice || '-') + ' บาท</td></tr>'
      + (data.note ? '<tr><td style="padding:10px 12px;font-weight:bold;color:#374151;">📝 หมายเหตุ</td><td style="padding:10px 12px;color:#6B7280;">' + data.note + '</td></tr>' : '')
      + slipImageHtml
      + '</table>'
      + '</div>'
      + '<div style="background:#F3F4F6;padding:20px 24px;border-radius:0 0 16px 16px;border:1px solid #E5E7EB;border-top:none;text-align:center;">'
      + '<a href="' + ssUrl + '" style="display:inline-block;background:#F97316;color:white;padding:12px 28px;border-radius:25px;text-decoration:none;font-weight:bold;font-size:14px;box-shadow:0 2px 6px rgba(249,115,22,0.4);">📊 เปิด Google Sheets</a>'
      + '<p style="margin:12px 0 0;font-size:12px;color:#6B7280;">⏱ เวลาที่จอง: ' + timestamp + '</p>'
      + '<p style="margin:4px 0 0;font-size:11px;color:#9CA3AF;">อีเมลนี้ส่งอัตโนมัติจากระบบจองคิว พาเพลินแพเปียก</p>'
      + '</div>'
      + '</div>';

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: subject,
      htmlBody: htmlBody
    });
  } catch (emailError) {
    console.error('Email notification failed:', emailError);
  }
}

// ============================================================
// ส่งอีเมลแจ้งเตือนการยกเลิก
// ============================================================
function sendCancellationNotification(data, timestamp) {
  try {
    const ssUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
    const subject = '❌ แจ้งยกเลิกการจอง - ' + (data.name || 'ไม่ระบุชื่อ');

    const htmlBody = '<div style="font-family:\'Prompt\',Helvetica,Arial,sans-serif;max-width:600px;margin:0 auto;">'
      + '<div style="background:linear-gradient(135deg,#DC2626,#EF4444);padding:24px;border-radius:16px 16px 0 0;text-align:center;">'
      + '<h1 style="color:white;margin:0;font-size:24px;">❌ แจ้งยกเลิกการจอง</h1>'
      + '<p style="color:#FEE2E2;margin:4px 0 0;font-size:14px;">มีลูกค้าแจ้งยกเลิกการจอง</p>'
      + '</div>'
      + '<div style="background:white;padding:24px;border:1px solid #E5E7EB;border-top:none;">'
      + '<table style="width:100%;border-collapse:collapse;font-size:14px;">'
      + '<tr><td style="padding:10px 12px;font-weight:bold;color:#374151;width:140px;">👤 ชื่อผู้จอง</td><td style="padding:10px 12px;">' + (data.name || '-') + '</td></tr>'
      + '<tr style="background:#F9FAFB;"><td style="padding:10px 12px;font-weight:bold;color:#374151;">📞 เบอร์โทร</td><td style="padding:10px 12px;"><a href="tel:' + (data.phone || '') + '" style="color:#DC2626;text-decoration:none;font-weight:bold;">' + (data.phone || '-') + '</a></td></tr>'
      + '<tr><td style="padding:10px 12px;font-weight:bold;color:#374151;">📝 สาเหตุ</td><td style="padding:10px 12px;color:#DC2626;font-weight:bold;">' + (data.reason || '-') + '</td></tr>'
      + '</table>'
      + '</div>'
      + '<div style="background:#FEF2F2;padding:20px 24px;border-radius:0 0 16px 16px;border:1px solid #FECACA;border-top:none;text-align:center;">'
      + '<a href="' + ssUrl + '" style="display:inline-block;background:#DC2626;color:white;padding:12px 28px;border-radius:25px;text-decoration:none;font-weight:bold;font-size:14px;box-shadow:0 2px 6px rgba(220,38,38,0.4);">📊 เปิด Google Sheets</a>'
      + '<p style="margin:12px 0 0;font-size:12px;color:#991B1B;">⏱ เวลาที่แจ้ง: ' + timestamp + '</p>'
      + '<p style="margin:4px 0 0;font-size:11px;color:#B91C1C;">กรุณาตรวจสอบและติดต่อลูกค้ากลับโดยเร็ว</p>'
      + '</div>'
      + '</div>';

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: subject,
      htmlBody: htmlBody
    });
  } catch (emailError) {
    console.error('Cancellation email failed:', emailError);
  }
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : '';

    // ดึงจำนวนคิวที่จองแล้วตามวันที่
    if (action === 'getBookings') {
      const date = (e.parameter.date || '').trim();
      if (!date) {
        return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Missing date' }))
          .setMimeType(ContentService.MimeType.JSON);
      }

      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = ss.getSheetByName(SHEET_NAME);
      const counts = {};

      if (sheet && sheet.getLastRow() > 1) {
        const lastRow = sheet.getLastRow();
        const dates = sheet.getRange(2, 6, lastRow - 1, 1).getValues();
        const times = sheet.getRange(2, 9, lastRow - 1, 1).getValues();
        const statuses = sheet.getRange(2, 14, lastRow - 1, 1).getValues();
        for (let i = 0; i < dates.length; i++) {
          const status = String(statuses[i][0]).trim();
          const dateStr = String(dates[i][0]).trim();
          const timeStr = String(times[i][0]).trim();
          
          // Debug log
          console.log('DEBUG: date=' + dateStr + ', time=' + timeStr + ', status=' + status);
          
          // เว็บไซต์จะตัดคิวเฉพาะสถานะ 'ยืนยันแล้ว' เท่านั้น
          // คิวว่าง (status = 'คิวว่าง') จะไม่ถูกนับ ทำให้เว็บแสดงคิวว่างเพิ่มขึ้น
          const isOccupied = (status === 'ยืนยันแล้ว');
          if (dateStr === date && isOccupied) {
            counts[timeStr] = (counts[timeStr] || 0) + 1;
            console.log('DEBUG: Counting occupied slot for ' + timeStr + ', total: ' + counts[timeStr]);
          }
          
          // Debug log สำหรับดูคิวว่าง
          if (status === 'คิวว่าง') {
            console.log('DEBUG: Found empty slot for ' + timeStr + ' (not counted)');
          }
        }
      }

      return ContentService.createTextOutput(JSON.stringify({ status: 'success', counts: counts }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // ดึงข้อมูลคิวว่างทั้งหมดสำหรับแสดงในเว็บ
    if (action === 'getAvailableQueues') {
      const date = (e.parameter.date || '').trim();
      if (!date) {
        return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Missing date' }))
          .setMimeType(ContentService.MimeType.JSON);
      }

      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = ss.getSheetByName(SHEET_NAME);
      const availableQueues = [];

      if (sheet && sheet.getLastRow() > 1) {
        const lastRow = sheet.getLastRow();
        const data = sheet.getRange(2, 1, lastRow - 1, 14).getValues();
        
        for (let i = 0; i < data.length; i++) {
          const rowDate = normalizeDate(data[i][5]);
          const rowTime = data[i][8];
          const status = String(data[i][13]).trim();
          
          if (rowDate === date && status === 'คิวว่าง') {
            availableQueues.push({
              time: rowTime,
              queueNumber: data[i][1],
              timestamp: data[i][0]
            });
          }
        }
      }

      return ContentService.createTextOutput(JSON.stringify({ 
        status: 'success', 
        availableQueues: availableQueues,
        totalAvailable: availableQueues.length
      }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // ลดคิวว่างสำหรับวันที่และเวลาที่ระบุ
    if (action === 'removeAvailableQueues') {
      const date = (e.parameter.date || '').trim();
      const time = (e.parameter.time || '').trim();
      const count = parseInt(e.parameter.count || '1');
      
      if (!date || !time || !count) {
        return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Missing required parameters' }))
          .setMimeType(ContentService.MimeType.JSON);
      }

      const result = removeAvailableQueues(date, time, count);
      return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok', message: 'Booking API is running' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ============================================================
// ฟังก์ชันสำหรับจัดการคิวจาก Google Sheets (เรียกใช้ใน Sheets)
// ============================================================

// เพิ่มคิวว่างจาก Google Sheets
function addQueuesFromSheet() {
  const ui = SpreadsheetApp.getUi();
  const response = ui.prompt(
    'เพิ่มคิวว่าง',
    'กรุณากรอกข้อมูล:\nวันที่ (dd/mm/yyyy), เวลา (HH:MM), จำนวนคิว\n\nตัวอย่าง: 24/2/2026, 14:00, 3',
    ui.ButtonSet.OK_CANCEL
  );
  
  if (response.getSelectedButton() == ui.Button.OK) {
    const input = response.getResponseText().trim();
    const parts = input.split(',').map(p => p.trim());
    
    if (parts.length !== 3) {
      ui.alert('รูปแบบข้อมูลไม่ถูกต้อง กรุณากรอก: วันที่, เวลา, จำนวนคิว');
      return;
    }
    
    const [date, time, countStr] = parts;
    const count = parseInt(countStr);
    
    if (!date || !time || isNaN(count) || count <= 0) {
      ui.alert('ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
      return;
    }
    
    const result = addAvailableQueues(date, time, count);
    
    if (result.status === 'success') {
      ui.alert(`✅ ${result.message}\n\n📊 คิวว่างถูกเพิ่มแล้ว และเว็บไซต์จะอัปเดตอัตโนมัติ`);
    } else {
      ui.alert(`❌ เกิดข้อผิดพลาด: ${result.message}`);
    }
  }
}

// ลดคิวว่างจาก Google Sheets
function removeQueuesFromSheet() {
  const ui = SpreadsheetApp.getUi();
  const response = ui.prompt(
    'ลดคิวว่าง',
    'กรุณากรอกข้อมูล:\nวันที่ (dd/mm/yyyy), เวลา (HH:MM), จำนวนคิว\n\nตัวอย่าง: 24/2/2026, 14:00, 2',
    ui.ButtonSet.OK_CANCEL
  );
  
  if (response.getSelectedButton() == ui.Button.OK) {
    const input = response.getResponseText().trim();
    const parts = input.split(',').map(p => p.trim());
    
    if (parts.length !== 3) {
      ui.alert('รูปแบบข้อมูลไม่ถูกต้อง กรุณากรอก: วันที่, เวลา, จำนวนคิว');
      return;
    }
    
    const [date, time, countStr] = parts;
    const count = parseInt(countStr);
    
    if (!date || !time || isNaN(count) || count <= 0) {
      ui.alert('ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
      return;
    }
    
    const result = removeAvailableQueues(date, time, count);
    
    if (result.status === 'success') {
      ui.alert(`✅ ${result.message}\n\n📊 คิวว่างถูกลดแล้ว และเว็บไซต์จะอัปเดตอัตโนมัติ`);
    } else {
      ui.alert(`❌ เกิดข้อผิดพลาด: ${result.message}`);
    }
  }
}

// เมนูสำหรับจัดการคิวใน Google Sheets
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🎯 จัดการคิว')
    .addItem('➕ เพิ่มคิวว่าง', 'addQueuesFromSheet')
    .addItem('➖ ลดคิวว่าง', 'removeQueuesFromSheet')
    .addSeparator()
    .addItem('🔄 รีเฟรชข้อมูล', 'refreshSheetData')
    .addToUi();
}

// รีเฟรชข้อมูลใน Sheets
function refreshSheetData() {
  const ui = SpreadsheetApp.getUi();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    ui.alert('ไม่พบชีต Bookings');
    return;
  }
  
  // รีเฟรชข้อมูล
  sheet.getRange('A:N').sort({column: 6, ascending: true}); // เรียงตามวันที่
  sheet.getRange('A:N').sort({column: 9, ascending: true}); // เรียงตามเวลา
  
  ui.alert('✅ ข้อมูลถูกรีเฟรชแล้ว\n\n📊 เว็บไซต์จะอัปเดตข้อมูลคิวอัตโนมัติ');
}
