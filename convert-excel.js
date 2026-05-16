const XLSX = require('xlsx');
const fs = require('fs');

// Read the Excel file
const workbook = XLSX.readFile('Membership Update 20 Sep 23 Chamila version.xlsx');

// Get the first sheet name
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];

// Convert to CSV
const csv = XLSX.utils.sheet_to_csv(sheet);

// Write to file
fs.writeFileSync('members.csv', csv);

console.log('Excel file converted to CSV successfully: members.csv');
