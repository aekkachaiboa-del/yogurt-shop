// ===== ตั้งค่าร้าน =====
// 1) วาง URL ของ Google Apps Script (Web App) ตรงนี้ หลัง Deploy แล้ว
const API_URL = "https://script.google.com/macros/s/AKfycbxig3LLfkWp-wd6Td07K6SKNp8CIQ8bvn23XFqUD2HXuzjoYpEZvsfo30nMra65fUeUhg/exec";

// 2) ข้อมูลร้าน (ใช้พิมพ์บนใบจ่าหน้า)
const SHOP = {
  name: "YOGU โยเกิร์ตถ้วย",
  phone: "08x-xxx-xxxx",
  address: "ที่อยู่ร้าน / ผู้ส่ง",
};

// 3) สินค้า (SKU) — รูปอยู่ในโฟลเดอร์ /images
// ราคาจริงตรวจซ้ำที่ Apps Script ด้วย ต้องแก้ให้ตรงกันทั้ง 2 ที่
const PRODUCTS = [
  { sku: "YG-10", name: "โยเกิร์ตถ้วย แพ็ค 10 ถ้วย", cups: 10, price: 290, image: "images/yogurt-10.svg",
    desc: "ลองชิมได้ทั้งบ้าน เหมาะกินทั้งสัปดาห์" },
  { sku: "YG-20", name: "โยเกิร์ตถ้วย แพ็ค 20 ถ้วย", cups: 20, price: 550, image: "images/yogurt-20.svg",
    desc: "คุ้มกว่า! ประหยัด 30 บาท เหมาะกับครอบครัว/ออฟฟิศ" },
];
