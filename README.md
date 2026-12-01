# YOGU — แลนดิ้งเพจขายโยเกิร์ตถ้วย

| ไฟล์/โฟลเดอร์ | ทำอะไร |
|---|---|
| `index.html` | หน้าขาย (2 SKU: YG-10 = 10 ถ้วย, YG-20 = 20 ถ้วย) |
| `pickpack.html` | หลังร้าน: ใบหยิบ → แพ็ค → พิมพ์ใบจ่าหน้า |
| `images/` | โฟลเดอร์รูปสินค้า (แยกไว้ เปลี่ยนรูปได้เลย) |
| `js/config.js` | ตั้งค่า URL, ข้อมูลร้าน, สินค้า |
| `apps-script/Code.gs` | หลังบ้าน Google Sheet |

## ขั้นตอน

### 1. Google Sheet
1. สร้าง Google Sheet ใหม่
2. เมนู **ส่วนขยาย → Apps Script** → ลบโค้ดเดิม วางโค้ดจาก `apps-script/Code.gs`
3. เปลี่ยน `STAFF_KEY` เป็นรหัสของคุณเอง
4. กด **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. กดอนุญาตสิทธิ์ → คัดลอก **Web app URL**

### 2. ใส่ URL
เปิด `js/config.js` วาง URL แทน `PASTE_YOUR_APPS_SCRIPT_URL_HERE`

### 3. GitHub
1. สร้าง repo ใหม่ เช่น `yogurt-shop`
2. **Add file → Upload files** → ลากไฟล์ทั้งหมด (รวมโฟลเดอร์ `images`) → Commit

### 4. Vercel
1. เข้า vercel.com → **Add New → Project** → เลือก repo `yogurt-shop`
2. Framework: **Other** → กด **Deploy**
3. ได้ลิงก์ `https://yogurt-shop-xxx.vercel.app` 🎉
   - แก้ไฟล์ใน GitHub เมื่อไหร่ Vercel อัปเดตเองอัตโนมัติ

## การใช้งานหลังร้าน (`/pickpack`)
1. **ใบหยิบ** — สรุปว่าต้องหยิบ YG-10 กี่แพ็ค YG-20 กี่แพ็ค → หยิบครบกด "หยิบครบแล้ว"
2. **แพ็ค & จ่าหน้า** — ตรวจของตาม checklist → พิมพ์ใบจ่าหน้า (100×150 มม.) → กด "แพ็คแล้ว" → "ส่งแล้ว"
3. สถานะทุกขั้นบันทึกกลับลง Google Sheet

> ⚠️ แก้ราคา ต้องแก้ 2 ที่: `js/config.js` และ `Code.gs` (แล้ว Deploy ใหม่เป็น New version)
