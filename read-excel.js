const XLSX = require('xlsx');
const fs = require('fs');

// Read the Excel file
const workbook = XLSX.readFile('D:/OAPF/Membership/All Members/Membership update 20 Nov 24.xlsx');

// Get the first sheet
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];

// Convert to JSON
const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });

console.log(`Total rows: ${data.length}`);
console.log('Headers:', data[0]);
console.log('Sample row:', data[1]);
console.log('Sample row 2:', data[2]);
