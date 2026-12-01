/**
 * หลังบ้าน YOGU — วางโค้ดนี้ใน Apps Script (script.google.com) แล้วใส่ SHEET_ID
 * แล้ว Deploy เป็น Web App (Execute as: Me, Who has access: Anyone)
 */

// รหัสพนักงาน สำหรับเปิดหน้า หยิบ/แพ็ค (เปลี่ยนเป็นของคุณเอง!)
const STAFF_KEY = "CHANGE_ME"; // ตั้งรหัสจริงใน Apps Script เท่านั้น อย่าใส่ใน GitHub

// ราคาฝั่งเซิร์ฟเวอร์ (กันลูกค้าแก้ราคาเอง) — ต้องตรงกับ js/config.js
const PRODUCTS = {
  "YG-10": { name: "แพ็ค 10 ถ้วย", cups: 10, price: 290 },
  "YG-20": { name: "แพ็ค 20 ถ้วย", cups: 20, price: 550 },
};

// ID ของ Google Sheet (ดูจาก URL: /spreadsheets/d/<ID>/edit)
const SHEET_ID = "1J6FJeY-8aWyN3X_ECPMjf_uRf5i4Msda4SgHLlEEirM";
const SHEET_NAME = "Orders";
const HEADERS = [
  "OrderID", "วันที่สั่ง", "ชื่อลูกค้า", "เบอร์โทร", "ที่อยู่", "รหัสไปรษณีย์",
  "YG-10 (แพ็ค)", "YG-20 (แพ็ค)", "รวมถ้วย", "ยอดเงิน", "หมายเหตุ",
  "สถานะ", "หยิบเมื่อ", "แพ็คเมื่อ", "เลขพัสดุ",
];
const STATUS = ["ใหม่", "หยิบแล้ว", "แพ็คแล้ว", "ส่งแล้ว", "ยกเลิก"];

function getSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#FFE3EA");
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ---------- รับออเดอร์ / อัปเดตสถานะ ----------
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    if (body.action === "updateStatus") return json_(updateStatus_(body));
    return json_(createOrder_(body));
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function createOrder_(b) {
  const name = String(b.name || "").trim();
  const phone = String(b.phone || "").replace(/[^0-9]/g, "");
  const address = String(b.address || "").trim();
  const zip = String(b.zip || "").replace(/[^0-9]/g, "");
  if (!name || phone.length < 9 || !address || zip.length !== 5) {
    return { ok: false, error: "กรอกข้อมูลไม่ครบ/ไม่ถูกต้อง" };
  }
  const q10 = Math.max(0, Math.min(50, parseInt(b.items && b.items["YG-10"]) || 0));
  const q20 = Math.max(0, Math.min(50, parseInt(b.items && b.items["YG-20"]) || 0));
  if (q10 + q20 === 0) return { ok: false, error: "ยังไม่ได้เลือกสินค้า" };

  const cups = q10 * PRODUCTS["YG-10"].cups + q20 * PRODUCTS["YG-20"].cups;
  const total = q10 * PRODUCTS["YG-10"].price + q20 * PRODUCTS["YG-20"].price;
  const sh = getSheet_();
  const id = "YG" + Utilities.formatDate(new Date(), "Asia/Bangkok", "yyMMdd") + "-" +
    String(sh.getLastRow()).padStart(4, "0");

  sh.appendRow([id, new Date(), name, "'" + phone, address, "'" + zip,
    q10, q20, cups, total, String(b.note || "").slice(0, 200), "ใหม่", "", "", ""]);
  return { ok: true, orderId: id, total: total, cups: cups };
}

function updateStatus_(b) {
  if (b.key !== STAFF_KEY) return { ok: false, error: "รหัสพนักงานไม่ถูกต้อง" };
  if (STATUS.indexOf(b.status) < 0) return { ok: false, error: "สถานะไม่ถูกต้อง" };
  const sh = getSheet_();
  const ids = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues().flat();
  const i = ids.indexOf(b.orderId);
  if (i < 0) return { ok: false, error: "ไม่พบออเดอร์" };
  const row = i + 2;
  sh.getRange(row, 12).setValue(b.status);
  if (b.status === "หยิบแล้ว") sh.getRange(row, 13).setValue(new Date());
  if (b.status === "แพ็คแล้ว") sh.getRange(row, 14).setValue(new Date());
  if (b.tracking) sh.getRange(row, 15).setValue(b.tracking);
  return { ok: true };
}

// ---------- ดึงออเดอร์ (เฉพาะพนักงาน) ----------
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action !== "orders") return json_({ ok: true, msg: "YOGU API online" });
  if (p.key !== STAFF_KEY) return json_({ ok: false, error: "รหัสพนักงานไม่ถูกต้อง" });

  const sh = getSheet_();
  const values = sh.getDataRange().getValues();
  const tz = "Asia/Bangkok";
  const orders = values.slice(1).filter(r => r[0]).map(r => ({
    orderId: r[0],
    date: r[1] ? Utilities.formatDate(new Date(r[1]), tz, "dd/MM/yyyy HH:mm") : "",
    name: r[2], phone: String(r[3]), address: r[4], zip: String(r[5]),
    items: { "YG-10": Number(r[6]) || 0, "YG-20": Number(r[7]) || 0 },
    cups: r[8], total: r[9], note: r[10], status: r[11] || "ใหม่", tracking: r[14] || "",
  }));
  return json_({ ok: true, orders: orders });
}
