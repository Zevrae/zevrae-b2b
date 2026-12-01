/**
 * Google Apps Script Web App for ZEVRAE B2B Reviews + Google Drive Image Storage
 * (Also backwards-compatible with Contact Us inquiry payloads.)
 *
 * SETUP:
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Paste this code into Code.gs and save.
 * 3. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 4. Authorize Drive & Sheets permissions when prompted.
 * 5. Copy the Web App URL into VITE_REVIEW_WEBHOOK_URL or REVIEW_WEBHOOK_URL in src/lib/reviews.ts.
 */

var ROOT_DRIVE_FOLDER_NAME = "Zevrae Client Review Uploads";
var REVIEWS_SHEET_NAME = "Reviews";
var INQUIRIES_SHEET_NAME = "Inquiries";

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    var data = JSON.parse(raw);

    if (data && data.type === "review") {
      handleReviewSubmission(data);
    } else {
      handleContactInquiry(data);
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true }),
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) }),
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function handleContactInquiry(data) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(INQUIRIES_SHEET_NAME) || ss.getSheets()[0];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Timestamp", "Name", "Phone", "Email", "Order Topic"]);
  }

  sheet.appendRow([
    data.timestamp || new Date().toISOString(),
    data.name || "",
    data.phone || "",
    data.email || "",
    data.orderTopic || "",
  ]);
}

function handleReviewSubmission(data) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(REVIEWS_SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(REVIEWS_SHEET_NAME);
    sheet.appendRow([
      "Timestamp",
      "Status",
      "Client Name",
      "Brand / Company",
      "Role",
      "Category",
      "GSM",
      "Cut Profile",
      "Total Qty",
      "Size Breakdown",
      "Key Highlight",
      "Batch / Ref",
      "Rating",
      "Review Text",
      "Logo URL",
      "Front Design URL",
      "Back Design URL",
      "Photo 1 URL",
      "Photo 2 URL",
      "Photo 3 URL",
      "Drive Folder URL",
    ]);
  }

  var clientFolder = getOrCreateClientFolder(data.company, data.name);

  var logoUrl = saveDataUrlToFolder(clientFolder, data.logo);
  var frontUrl = saveDataUrlToFolder(clientFolder, data.frontDesign);
  var backUrl = saveDataUrlToFolder(clientFolder, data.backDesign);

  var photos = Array.isArray(data.galleryImages) ? data.galleryImages : [];
  var photo1Url = photos[0] ? saveDataUrlToFolder(clientFolder, photos[0]) : "";
  var photo2Url = photos[1] ? saveDataUrlToFolder(clientFolder, photos[1]) : "";
  var photo3Url = photos[2] ? saveDataUrlToFolder(clientFolder, photos[2]) : "";

  var sizeSummary = Array.isArray(data.sizes) && data.sizes.length > 0
    ? data.sizes.map(function (s) { return s.size + ":" + s.quantity; }).join(", ")
    : "Total only";

  sheet.appendRow([
    data.timestamp || new Date().toISOString(),
    "Pending Verification",
    data.name || "",
    data.company || "",
    data.role || "",
    data.category || "",
    data.gsm || "",
    data.cutProfile || "",
    data.totalQuantity || 0,
    sizeSummary,
    data.keyHighlight || "",
    data.batch || "",
    data.rating || 5,
    data.content || "",
    logoUrl,
    frontUrl,
    backUrl,
    photo1Url,
    photo2Url,
    photo3Url,
    clientFolder ? clientFolder.getUrl() : "",
  ]);
}

function getOrCreateClientFolder(company, clientName) {
  var rootIter = DriveApp.getFoldersByName(ROOT_DRIVE_FOLDER_NAME);
  var rootFolder = rootIter.hasNext()
    ? rootIter.next()
    : DriveApp.createFolder(ROOT_DRIVE_FOLDER_NAME);

  var dateStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  var safeCompany = String(company || "Client").replace(/[\\/:*?"<>|]/g, "-").trim();
  var safeName = String(clientName || "Review").replace(/[\\/:*?"<>|]/g, "-").trim();
  var folderName = safeCompany + " - " + safeName + " (" + dateStr + ")";

  return rootFolder.createFolder(folderName);
}

function saveDataUrlToFolder(folder, imageObj) {
  if (!folder || !imageObj || !imageObj.dataUrl) return "";

  var match = String(imageObj.dataUrl).match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return "";

  var mimeType = match[1];
  var base64Data = match[2];
  var ext = mimeType.indexOf("png") !== -1 ? "png" : mimeType.indexOf("webp") !== -1 ? "webp" : "jpg";
  var fileName = (imageObj.name || "image") + "." + ext;

  var bytes = Utilities.base64Decode(base64Data);
  var blob = Utilities.newBlob(bytes, mimeType, fileName);
  var file = folder.createFile(blob);

  return file.getUrl();
}
