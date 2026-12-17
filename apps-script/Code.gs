// lefto.co 半自動訂購系統 — Google Apps Script
//
// 部署步驟：
// 1. 打開「lefto 庫存與訂單」試算表 → 擴充功能 → Apps Script
// 2. 刪掉原本的內容，貼上這份程式碼
// 3. 改下面三個設定（匯款帳號、通知信箱、保留時數）
// 4. 部署 → 新增部署作業 → 類型選「網頁應用程式」
//    執行身分：「我」；存取權：「所有人」
// 5. 把產生的網頁應用程式網址給 Tai，他會接上網站
// 6. 回到 Apps Script 編輯器，執行一次 setup()（建立每小時自動釋出逾時保留）
//    第一次執行會要求授權，照畫面允許即可
//
// 日常操作：買家匯款後，你只要在 orders 分頁把 orderStatus 改成 paid，
// works 分頁那件會自動變成 sold。出貨後改成 shipped（紀錄用）。

var BANK_INFO = '永豐銀行（807）帳號：請改成你的帳號，戶名：請改成你的名字';
var OWNER_EMAIL = 'a770919w@gmail.com';
var RESERVE_HOURS = 24;

function doGet() {
  return jsonOut({ works: readWorks() });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var data = JSON.parse(e.postData.contents);

    // Contact form (contact.html) — just forward to the owner.
    if (data.action === 'contact') {
      if (!data.name || !data.email || !data.message ||
          String(data.email).indexOf('@') < 0) {
        return jsonOut({ ok: false, reason: 'missing' });
      }
      MailApp.sendEmail({
        to: OWNER_EMAIL,
        replyTo: data.email,
        name: 'lefto.co',
        subject: 'lefto.co contact — ' + data.name,
        body: data.message + '\n\n— ' + data.name + ' (' + data.email + ')'
      });
      return jsonOut({ ok: true });
    }

    var itemIds = data.items && data.items.length ? data.items
      : (data.workId ? [data.workId] : []);
    if (!itemIds.length) return jsonOut({ ok: false, reason: 'missing', field: 'items' });
    var required = ['buyerName', 'phone', 'email', 'deliveryMethod'];
    for (var i = 0; i < required.length; i++) {
      if (!data[required[i]] || String(data[required[i]]).trim() === '') {
        return jsonOut({ ok: false, reason: 'missing', field: required[i] });
      }
    }
    if (data.deliveryMethod === '郵局宅配' && !data.address) {
      return jsonOut({ ok: false, reason: 'missing', field: 'address' });
    }
    if (data.deliveryMethod !== '郵局宅配' && !data.store) {
      return jsonOut({ ok: false, reason: 'missing', field: 'store' });
    }
    if (String(data.email).indexOf('@') < 0) {
      return jsonOut({ ok: false, reason: 'bad_email' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var worksSheet = ss.getSheetByName('works');
    var values = worksSheet.getDataRange().getValues();
    var headers = values[0];
    var idCol = headers.indexOf('id');
    var statusCol = headers.indexOf('status');
    var nameCol = headers.indexOf('name');
    var nameZhCol = headers.indexOf('nameZh');
    var priceCol = headers.indexOf('priceTWD');

    // Cart checkout is all-or-nothing: every piece must still be available,
    // checked and reserved inside the same lock, so two buyers can never
    // reserve the same piece. First completed checkout wins.
    var picked = [];
    for (var k = 0; k < itemIds.length; k++) {
      var row = -1;
      for (var r = 1; r < values.length; r++) {
        if (String(values[r][idCol]) === String(itemIds[k])) { row = r; break; }
      }
      if (row < 0) return jsonOut({ ok: false, reason: 'not_found', workId: itemIds[k] });
      if (String(values[row][statusCol]) !== 'available') {
        return jsonOut({ ok: false, reason: 'taken', workId: itemIds[k] });
      }
      picked.push({
        row: row,
        id: itemIds[k],
        name: values[row][nameZhCol] || values[row][nameCol],
        price: Number(values[row][priceCol]) || 0
      });
    }

    var now = new Date();
    var reserveUntil = new Date(now.getTime() + RESERVE_HOURS * 3600 * 1000);
    var ordersSheet = ss.getSheetByName('orders');
    var subtotal = 0;
    picked.forEach(function (p) {
      subtotal += p.price;
      worksSheet.getRange(p.row + 1, statusCol + 1).setValue('reserved');
      ordersSheet.appendRow([
        now.toISOString(), p.id, p.name, data.buyerName, data.phone,
        data.email, data.address || '', 'reserved', reserveUntil.toISOString(),
        '', data.note || '', data.deliveryMethod, data.store || ''
      ]);
    });

    var deliveryText = data.deliveryMethod === '郵局宅配'
      ? '郵局宅配到：' + data.address
      : data.deliveryMethod + '：' + data.store;

    // NT$1,000+ ships free; below that, postal NT$80 / store pickup NT$60.
    var shipping = subtotal >= 1000 ? 0 : (data.deliveryMethod === '郵局宅配' ? 80 : 60);
    var total = subtotal + shipping;
    var itemLines = picked.map(function (p) {
      return '・' + p.name + '　NT$' + p.price;
    }).join('\n');
    var amountText = shipping === 0
      ? '總計 NT$' + total + '（含運）'
      : '作品小計 NT$' + subtotal + ' + 運費 NT$' + shipping + '，總計 NT$' + total;

    var deadline = Utilities.formatDate(reserveUntil, 'Asia/Taipei', 'MM/dd HH:mm');
    MailApp.sendEmail({
      to: data.email,
      replyTo: OWNER_EMAIL,
      name: 'lefto.co',
      subject: '已為你保留 ' + picked.length + ' 件作品 — 請於 24 小時內匯款',
      body: data.buyerName + ' 你好，謝謝你。\n\n' +
        '以下作品已為你保留 24 小時：\n' + itemLines + '\n' +
        amountText + '\n' +
        '收件方式：' + deliveryText + '\n\n' +
        '【匯款資訊】\n' + BANK_INFO + '\n' +
        '請於 ' + deadline + ' 前完成匯款。\n\n' +
        '【匯款後請回覆這封信】\n' +
        '直接按「回覆」，告訴我們你的匯款帳號末五碼（例如：末五碼 12345），' +
        '我們對帳確認後就會寄出，並再寄一封出貨通知給你。\n\n' +
        '逾期未匯款，保留會自動釋出，作品會回到商店。\n\n' +
        '謝謝你喜歡這些作品。\nTAI / lefto.co'
    });
    MailApp.sendEmail({
      to: OWNER_EMAIL,
      name: 'lefto.co',
      subject: '新訂單保留 ' + picked.length + ' 件 NT$' + total,
      body: '作品：\n' + itemLines + '\n' +
        amountText + '\n' +
        '買家：' + data.buyerName + ' / ' + data.phone + ' / ' + data.email + '\n' +
        '收件：' + deliveryText + '\n' +
        '備註：' + (data.note || '') + '\n' +
        '保留期限：' + deadline + '\n\n' +
        '買家匯款後，到 orders 分頁把這幾列的 orderStatus 改成 paid 即可。'
    });

    return jsonOut({ ok: true, reserveUntil: reserveUntil.toISOString() });
  } catch (err) {
    return jsonOut({ ok: false, reason: 'error', message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// 每小時執行：釋出逾時未付款的保留
function releaseExpired() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ordersSheet = ss.getSheetByName('orders');
  var worksSheet = ss.getSheetByName('works');
  var orders = ordersSheet.getDataRange().getValues();
  var oHeaders = orders[0];
  var oWorkId = oHeaders.indexOf('workId');
  var oStatus = oHeaders.indexOf('orderStatus');
  var oUntil = oHeaders.indexOf('reserveUntil');
  var now = new Date();

  for (var r = 1; r < orders.length; r++) {
    if (String(orders[r][oStatus]) !== 'reserved') continue;
    var until = new Date(orders[r][oUntil]);
    if (until >= now) continue;
    ordersSheet.getRange(r + 1, oStatus + 1).setValue('expired');
    setWorkStatus(worksSheet, orders[r][oWorkId], 'reserved', 'available');
  }
}

// 你在 orders 分頁把 orderStatus 改成 paid 時，works 那件自動變 sold
function onEdit(e) {
  var sheet = e.range.getSheet();
  if (sheet.getName() !== 'orders') return;
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var statusCol = headers.indexOf('orderStatus') + 1;
  var workIdCol = headers.indexOf('workId') + 1;
  if (e.range.getColumn() !== statusCol || e.range.getRow() < 2) return;
  if (String(e.value) !== 'paid') return;
  var workId = sheet.getRange(e.range.getRow(), workIdCol).getValue();
  var worksSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('works');
  setWorkStatus(worksSheet, workId, 'reserved', 'sold');
}

function setWorkStatus(worksSheet, workId, fromStatus, toStatus) {
  var values = worksSheet.getDataRange().getValues();
  var headers = values[0];
  var idCol = headers.indexOf('id');
  var statusCol = headers.indexOf('status');
  for (var r = 1; r < values.length; r++) {
    if (String(values[r][idCol]) === String(workId) &&
        String(values[r][statusCol]) === fromStatus) {
      worksSheet.getRange(r + 1, statusCol + 1).setValue(toStatus);
      return;
    }
  }
}

function readWorks() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('works');
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var works = [];
  for (var r = 1; r < values.length; r++) {
    if (!values[r][0]) continue;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      obj[headers[c]] = values[r][c];
    }
    obj.priceTWD = obj.priceTWD === '' ? null : Number(obj.priceTWD);
    works.push(obj);
  }
  return works;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// 執行一次：建立每小時自動釋出的觸發器
function setup() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'releaseExpired') return;
  }
  ScriptApp.newTrigger('releaseExpired').timeBased().everyHours(1).create();
}
