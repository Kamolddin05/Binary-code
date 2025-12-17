// Asosiy funksiyalar: matnni 8-bit baytlarga ajratish, XOR bilan shifrlash, binarga aylantirish va aksincha

// Matnni baytlarga (Unicode) aylantirib, key bo'yicha XOR qiladi va natijani binar string ko'rinishida qaytaradi.
function encryptTextToBinary(plainText, key) {
  if (!key || key.length === 0) throw new Error("Key bo'sh bo'lmasin");
  const outBits = [];
  for (let i = 0; i < plainText.length; i++) {
    const charCode = plainText.charCodeAt(i);
    const keyCode = key.charCodeAt(i % key.length);
    const xored = charCode ^ keyCode; // XOR bayt darajasida
    const bits = xored.toString(2).padStart(8, '0'); // 8-bit ko'rinish
    outBits.push(bits);
  }
  return outBits.join(''); // bir-biriga ulanib '010101...' ko'rinishida
}

// Binar stringni (8-bit segmentlarga bo'lingan) olish, XOR bilan key bilan yechish va asl matnni qaytarish
function decryptBinaryToText(binStr, key) {
  if (!key || key.length === 0) throw new Error("Key bo'sh bo'lmasin");
  // Binerni 8 bitlik bloklarga bo'lamiz
  const bytes = [];
  for (let i = 0; i < binStr.length; i += 8) {
    const chunk = binStr.slice(i, i + 8);
    if (chunk.length < 8) break; // agar ohirgi blok to'liq bo'lmasa, e'tibor bermasa bo'ladi
    bytes.push(parseInt(chunk, 2));
  }
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    const keyCode = key.charCodeAt(i % key.length);
    const orig = bytes[i] ^ keyCode; // XOR teskari amali
    out += String.fromCharCode(orig);
  }
  return out;
}

// DOM elementlar
const baseMessage = document.getElementById('base-message');
const baseKey = document.getElementById('base-key');
const sendToSatBtn = document.getElementById('send-to-sat');

const satEncrypted = document.getElementById('sat-encrypted');
const forwardToFrontBtn = document.getElementById('forward-to-front');

const frontKey = document.getElementById('front-key');
const frontEncrypted = document.getElementById('front-encrypted');
const decryptBtn = document.getElementById('decrypt-btn');
const frontPlaintext = document.getElementById('front-plaintext');

// 1) Base -> Satelit
sendToSatBtn.addEventListener('click', () => {
  try {
    const text = baseMessage.value || "";
    const key = baseKey.value || "";
    if (!text) { alert("Xabar bo'sh!"); return; }
    const bin = encryptTextToBinary(text, key);
    // Satrni o'qilishi uchun bo'shliqlar qo'shish optional (har 8 bitdan keyin)
    const formatted = bin.match(/.{1,8}/g)?.join(' ') || bin;
    satEncrypted.value = formatted;
    forwardToFrontBtn.disabled = false;
    // satelitga yuborilgandek ko'rsatish
    alert("Xabar satelitga yuborildi (shifrlangan ko'rinish).");
  } catch (e) {
    alert("Xatolik: " + e.message);
  }
});

// 2) Satelit -> Front
forwardToFrontBtn.addEventListener('click', () => {
  const data = satEncrypted.value || "";
  if (!data) { alert("Satelitda shifrlangan xabar yo'q."); return; }
  // frontga yuborishda bo'shliqlar olib tashlanadi (yagona binar satr)
  const compact = data.replace(/\s+/g, '');
  frontEncrypted.value = compact.match(/.{1,8}/g)?.join(' ') || compact;
  decryptBtn.disabled = false;
  alert("Satelit xabari frontga yuborildi.");
});

// 3) Front: Decrypt
decryptBtn.addEventListener('click', () => {
  try {
    const binWithSpaces = frontEncrypted.value || "";
    if (!binWithSpaces) { alert("Qabul qilingan xabar yo'q."); return; }
    const compact = binWithSpaces.replace(/\s+/g, '');
    const key = frontKey.value || "";
    const plain = decryptBinaryToText(compact, key);
    frontPlaintext.value = plain;
  } catch (e) {
    alert("Xatolik: " + e.message);
  }
});
