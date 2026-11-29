/**
 * 山嵐／山風複式童軍團｜團員基本資料庫
 * 綁定試算表：團員基本資料庫
 * Sheet ID: 1u07-MR7IweBhLHgiVbJnSab3VmXn3uAIbkwRWL9EZzo
 */

var MEMBERS_SHEET_ID = '1u07-MR7IweBhLHgiVbJnSab3VmXn3uAIbkwRWL9EZzo';
var SHEET_NAME = '工作表1';

/** 與系統匯入欄位一致（含在團狀態） */
var HEADERS = [
  '時間戳記',
  '中文姓名：',
  '身份證字號：',
  '出生年月日',
  '電話：',
  '通訊地址：',
  'E-mail：',
  '父親姓名：',
  '父親生日：',
  '父親手機：',
  '父親LINE_ID：',
  '母親姓名：',
  '母親生日：',
  '母親手機：',
  '母親LINE_ID：',
  '特殊狀況：',
  '父親職業：',
  '母親職業：',
  '童軍級別：',
  '就讀學校/服務單位',
  '在團狀態'
];

function onOpen(e) {
  // #region agent log
  var _dbg = {
    hypothesisId: 'A',
    hasEvent: !!e,
    authMode: e && e.authMode != null ? String(e.authMode) : 'none',
    activeSs: null,
    uiOk: false,
    uiError: null,
    standaloneOpenById: true
  };
  try {
    var active = SpreadsheetApp.getActiveSpreadsheet();
    _dbg.activeSs = active ? active.getId() : null;
    _dbg.hypothesisId = active ? 'B' : 'A';
  } catch (errActive) {
    _dbg.activeSsError = String(errActive);
    _dbg.hypothesisId = 'C';
  }
  try {
    SpreadsheetApp.getUi();
    _dbg.uiOk = true;
  } catch (errUi) {
    _dbg.uiOk = false;
    _dbg.uiError = String(errUi);
    _dbg.hypothesisId = _dbg.hypothesisId === 'B' ? 'D' : 'A';
  }
  Logger.log('DEBUG_ONOPEN ' + JSON.stringify(_dbg));
  // #endregion

  // #region agent log
  if (!_dbg.uiOk) {
    Logger.log(
      'DEBUG_ONOPEN_SKIP menu: getUi unavailable in this context (run from editor or unbound script)'
    );
    return;
  }
  // #endregion

  SpreadsheetApp.getUi()
    .createMenu('團員資料庫')
    .addItem('初始化欄位標題', 'setupHeaders')
    .addItem('匯出 JSON（記錄）', 'exportMembersJsonToLog')
    .addSeparator()
    .addItem('全部設為在團', 'setAllActive')
    .addToUi();

  // #region agent log
  Logger.log('DEBUG_ONOPEN_OK menu created');
  // #endregion
}

/** 可在編輯器直接執行：探測執行情境（不會呼叫 getUi） */
function debugProbeContext() {
  // #region agent log
  var info = {
    hypothesisId: 'E',
    canOpenById: false,
    sheetName: null,
    canGetActive: false,
    canGetUi: false,
    errors: {}
  };
  try {
    var ss = SpreadsheetApp.openById(MEMBERS_SHEET_ID);
    info.canOpenById = true;
    info.sheetName = (ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0]).getName();
  } catch (e1) {
    info.errors.openById = String(e1);
  }
  try {
    info.canGetActive = !!SpreadsheetApp.getActiveSpreadsheet();
  } catch (e2) {
    info.errors.getActive = String(e2);
  }
  try {
    SpreadsheetApp.getUi();
    info.canGetUi = true;
  } catch (e3) {
    info.canGetUi = false;
    info.errors.getUi = String(e3);
  }
  Logger.log('DEBUG_PROBE ' + JSON.stringify(info));
  return info;
  // #endregion
}

function getSpreadsheet_() {
  return SpreadsheetApp.openById(MEMBERS_SHEET_ID);
}

function getSheet_() {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
  return sheet;
}

/** 寫入第 1 列欄位標題（不清空既有資料列） */
function setupHeaders() {
  var sheet = getSheet_();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.setFrozenRows(1);
  SpreadsheetApp.getActive().toast('已寫入欄位標題', '團員資料庫', 3);
}

/**
 * Web App API
 * GET ?action=list  → 回傳全部團員 JSON
 * GET ?action=ping  → 健康檢查
 */
function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'list';
  try {
    if (action === 'ping') {
      return json_({ ok: true, message: '團員資料庫 API 正常', sheetId: MEMBERS_SHEET_ID });
    }
    if (action === 'list') {
      return json_({ ok: true, members: listMembers_(), count: listMembers_().length });
    }
    return json_({ ok: false, message: '未知 action：' + action }, 400);
  } catch (err) {
    return json_({ ok: false, message: String(err) }, 500);
  }
}

/**
 * POST JSON body:
 * { action: 'upsert', member: {...} }
 * { action: 'setStatus', idNumber: 'A123...', status: '在團'|'不在團' }
 * { action: 'delete', idNumber: 'A123...' }
 */
function doPost(e) {
  try {
    var body = {};
    if (e && e.postData && e.postData.contents) {
      body = JSON.parse(e.postData.contents);
    }
    var action = body.action || '';

    if (action === 'upsert') {
      var row = upsertMember_(body.member || {});
      return json_({ ok: true, message: '已儲存', row: row });
    }
    if (action === 'setStatus') {
      var updated = setMemberStatus_(body.idNumber, body.status);
      return json_({ ok: updated, message: updated ? '狀態已更新' : '找不到團員' });
    }
    if (action === 'delete') {
      var deleted = deleteMember_(body.idNumber);
      return json_({ ok: deleted, message: deleted ? '已刪除' : '找不到團員' });
    }
    if (action === 'replaceAll') {
      replaceAllMembers_(body.members || []);
      return json_({ ok: true, message: '已整批覆寫', count: (body.members || []).length });
    }
    return json_({ ok: false, message: '未知 action' }, 400);
  } catch (err) {
    return json_({ ok: false, message: String(err) }, 500);
  }
}

function listMembers_() {
  var sheet = getSheet_();
  var values = sheet.getDataRange().getDisplayValues();
  if (values.length < 2) return [];

  var header = values[0];
  var idx = indexMap_(header);
  var out = [];

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var name = cell_(row, idx, '中文姓名');
    var idNumber = String(cell_(row, idx, '身份證字號') || cell_(row, idx, '身分證字號') || '')
      .trim()
      .toUpperCase();
    if (!name || !idNumber) continue;

    out.push({
      timestamp: cell_(row, idx, '時間戳記'),
      name: name,
      idNumber: idNumber,
      birthDate: cell_(row, idx, '出生年月日'),
      phone: cell_(row, idx, '電話'),
      address: cell_(row, idx, '通訊地址'),
      email: cell_(row, idx, 'E-mail') || cell_(row, idx, 'Email'),
      fatherName: cell_(row, idx, '父親姓名'),
      fatherBirthday: cell_(row, idx, '父親生日'),
      fatherPhone: cell_(row, idx, '父親手機'),
      fatherLineId: cell_(row, idx, '父親LINE'),
      motherName: cell_(row, idx, '母親姓名'),
      motherBirthday: cell_(row, idx, '母親生日'),
      motherPhone: cell_(row, idx, '母親手機'),
      motherLineId: cell_(row, idx, '母親LINE'),
      specialNotes: cell_(row, idx, '特殊狀況'),
      fatherOccupation: cell_(row, idx, '父親職業'),
      motherOccupation: cell_(row, idx, '母親職業'),
      section: cell_(row, idx, '童軍級別') || cell_(row, idx, '童軍組別'),
      school: cell_(row, idx, '就讀學校') || cell_(row, idx, '服務單位'),
      status: normalizeStatus_(cell_(row, idx, '在團狀態') || cell_(row, idx, '狀態'))
    });
  }
  return out;
}

function exportMembersJsonToLog() {
  var members = listMembers_();
  Logger.log(JSON.stringify({ count: members.length, members: members }, null, 2));
  SpreadsheetApp.getActive().toast('已輸出 ' + members.length + ' 筆至執行記錄', '團員資料庫', 5);
}

function setAllActive() {
  var sheet = getSheet_();
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return;
  var header = values[0];
  var statusCol = findCol_(header, '在團狀態');
  if (statusCol < 0) {
    setupHeaders();
    header = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
    statusCol = findCol_(header, '在團狀態');
  }
  if (statusCol < 0) throw new Error('找不到「在團狀態」欄');
  for (var r = 2; r <= values.length; r++) {
    sheet.getRange(r, statusCol + 1).setValue('在團');
  }
  SpreadsheetApp.getActive().toast('已全部設為在團', '團員資料庫', 3);
}

function upsertMember_(m) {
  if (!m || !m.idNumber || !m.name) throw new Error('缺少 idNumber 或 name');
  ensureHeaders_();
  var sheet = getSheet_();
  var values = sheet.getDataRange().getValues();
  var header = values[0];
  var idCol = Math.max(findCol_(header, '身份證字號'), findCol_(header, '身分證字號'));
  var id = String(m.idNumber).trim().toUpperCase();
  var targetRow = -1;

  for (var r = 1; r < values.length; r++) {
    if (String(values[r][idCol] || '').trim().toUpperCase() === id) {
      targetRow = r + 1;
      break;
    }
  }

  var rowArr = memberToRow_(m, header);
  if (targetRow > 0) {
    sheet.getRange(targetRow, 1, 1, header.length).setValues([rowArr]);
    return targetRow;
  }
  sheet.appendRow(rowArr);
  return sheet.getLastRow();
}

function setMemberStatus_(idNumber, status) {
  var sheet = getSheet_();
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return false;
  var header = values[0];
  var idCol = Math.max(findCol_(header, '身份證字號'), findCol_(header, '身分證字號'));
  var statusCol = findCol_(header, '在團狀態');
  if (idCol < 0 || statusCol < 0) return false;
  var id = String(idNumber || '').trim().toUpperCase();
  var label = normalizeStatus_(status) === 'inactive' ? '不在團' : '在團';

  for (var r = 1; r < values.length; r++) {
    if (String(values[r][idCol] || '').trim().toUpperCase() === id) {
      sheet.getRange(r + 1, statusCol + 1).setValue(label);
      return true;
    }
  }
  return false;
}

function deleteMember_(idNumber) {
  var sheet = getSheet_();
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return false;
  var header = values[0];
  var idCol = Math.max(findCol_(header, '身份證字號'), findCol_(header, '身分證字號'));
  var id = String(idNumber || '').trim().toUpperCase();
  for (var r = values.length - 1; r >= 1; r--) {
    if (String(values[r][idCol] || '').trim().toUpperCase() === id) {
      sheet.deleteRow(r + 1);
      return true;
    }
  }
  return false;
}

function replaceAllMembers_(members) {
  ensureHeaders_();
  var sheet = getSheet_();
  var last = sheet.getLastRow();
  if (last > 1) sheet.getRange(2, 1, last - 1, sheet.getLastColumn()).clearContent();
  if (!members.length) return;
  var header = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  var rows = members.map(function (m) {
    return memberToRow_(m, header);
  });
  sheet.getRange(2, 1, rows.length, header.length).setValues(rows);
}

function ensureHeaders_() {
  var sheet = getSheet_();
  var first = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  var hasName = findCol_(first, '中文姓名') >= 0;
  var hasId = Math.max(findCol_(first, '身份證字號'), findCol_(first, '身分證字號')) >= 0;
  if (!hasName || !hasId) setupHeaders();
}

function memberToRow_(m, header) {
  var map = {
    時間戳記: m.timestamp || m.joinDate || '',
    中文姓名: m.name || '',
    身份證字號: String(m.idNumber || '').toUpperCase(),
    身分證字號: String(m.idNumber || '').toUpperCase(),
    出生年月日: m.birthDate || '',
    電話: m.phone || '',
    通訊地址: m.address || '',
    'E-mail': m.email || '',
    Email: m.email || '',
    父親姓名: m.fatherName || '',
    父親生日: m.fatherBirthday || '',
    父親手機: m.fatherPhone || '',
    父親LINE: m.fatherLineId || '',
    母親姓名: m.motherName || '',
    母親生日: m.motherBirthday || '',
    母親手機: m.motherPhone || '',
    母親LINE: m.motherLineId || '',
    特殊狀況: m.specialNotes || '',
    父親職業: m.fatherOccupation || '',
    母親職業: m.motherOccupation || '',
    童軍級別: m.section || '',
    就讀學校: m.school || m.badgeLevel || '',
    服務單位: m.school || m.badgeLevel || '',
    在團狀態: normalizeStatus_(m.status) === 'inactive' ? '不在團' : '在團'
  };

  return header.map(function (h) {
    var key = String(h || '').replace(/：/g, '').replace(/:/g, '');
    for (var k in map) {
      if (key.indexOf(k) !== -1) return map[k];
    }
    return '';
  });
}

function indexMap_(header) {
  var map = {};
  for (var i = 0; i < header.length; i++) {
    map[String(header[i] || '')] = i;
  }
  return map;
}

function cell_(row, idx, keyPart) {
  for (var h in idx) {
    if (String(h).indexOf(keyPart) !== -1) {
      var v = row[idx[h]];
      return v == null ? '' : String(v).trim();
    }
  }
  return '';
}

function findCol_(header, keyPart) {
  for (var i = 0; i < header.length; i++) {
    if (String(header[i] || '').indexOf(keyPart) !== -1) return i;
  }
  return -1;
}

function normalizeStatus_(raw) {
  var s = String(raw || '').trim();
  if (!s) return 'active';
  if (s === 'inactive' || s.indexOf('不在') !== -1 || s.indexOf('離') !== -1) return 'inactive';
  return 'active';
}

function json_(obj, status) {
  var out = ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
  return out;
}
