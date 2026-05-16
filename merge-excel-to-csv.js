const XLSX = require('xlsx');
const fs = require('fs');
const csv = require('csv-parser');

// Read the Excel file
const workbook = XLSX.readFile('D:/OAPF/Membership/All Members/Membership update 20 Nov 24.xlsx');
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];
const excelData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

console.log(`Loaded ${excelData.length} rows from Excel file`);

// Parse Excel data (skip header)
const excelMembers = [];
for (let i = 1; i < excelData.length; i++) {
  const row = excelData[i];
  if (row[1]) { // If Name exists
    const fullName = row[1].trim();
    // Split name into firstName and lastName
    const nameParts = fullName.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    
    excelMembers.push({
      title: row[0] || '',
      firstName: firstName,
      lastName: lastName,
      fullName: fullName,
      contact: row[2] ? row[2].toString() : '',
      email: row[3] || '',
      designation: row[4] || ''
    });
  }
}

console.log(`Parsed ${excelMembers.length} members from Excel`);
console.log('Sample Excel member:', excelMembers[0]);

// Read members-updated.csv
const members = [];
const data = fs.readFileSync('F:/OAPF/members-updated.csv', 'utf-8');
const lines = data.split('\n').filter(line => line.trim());

// Skip first empty line, second is header, rest is data
const headers = lines[1].split(',');
for (let i = 2; i < lines.length; i++) {
  const values = lines[i].split(',');
  const member = {};
  // Manually map columns by index to handle duplicate headers
  member['S/No'] = values[0] ? values[0].trim() : '';
  member['Date of payment'] = values[1] ? values[1].trim() : '';
  member['Bank Reference'] = values[2] ? values[2].trim() : '';
  member['Title (front)'] = values[3] ? values[3].trim() : '';
  member['firstName'] = values[4] ? values[4].trim() : '';
  member['lastName'] = values[5] ? values[5].trim() : '';
  member['Full Name'] = values[6] ? values[6].trim() : '';
  member['email'] = values[7] ? values[7].trim() : '';
  member['mobileNumber'] = values[8] ? values[8].trim() : '';
  member['designation'] = values[9] ? values[9].trim() : '';
  members.push(member);
}

console.log(`Loaded ${members.length} members from CSV`);
console.log('Sample CSV member:', members[0]);
console.log('Sample CSV member with Full Name:', members[13]);

// Create a map of Excel members by full name (since CSV has empty firstName/lastName)
const excelMap = new Map();
excelMembers.forEach(user => {
  const fullName = user.fullName.toLowerCase().trim();
  excelMap.set(fullName, user);
});

console.log('Excel map keys sample:', Array.from(excelMap.keys()).slice(0, 5));

// Update members with Excel data - try matching by Full Name first
let updatedCount = 0;
members.forEach(member => {
  const fullName = (member['Full Name'] || '').toLowerCase().trim();
  
  if (excelMap.has(fullName) && fullName !== '#ref!') {
    const excelUser = excelMap.get(fullName);
    if (!member['email'] && excelUser.email) {
      member['email'] = excelUser.email;
    }
    if (!member['mobileNumber'] && excelUser.contact) {
      member['mobileNumber'] = excelUser.contact;
    }
    if (!member['designation'] && excelUser.designation) {
      member['designation'] = excelUser.designation;
    }
    updatedCount++;
    console.log(`Matched by Full Name: ${fullName}`);
  }
});

console.log(`Updated ${updatedCount} members with Excel data`);

// Write updated members.csv
const csvWriter = require('csv-writer').createObjectCsvWriter({
  path: 'F:/OAPF/members-updated.csv',
  header: [
    { id: 'S/No', title: 'S/No' },
    { id: 'Date of payment', title: 'Date of payment' },
    { id: 'Bank Reference', title: 'Bank Reference' },
    { id: 'Title (front)', title: 'Title (front)' },
    { id: 'First Name', title: 'First Name' },
    { id: 'First Name', title: 'First Name 2' },
    { id: 'Full Name', title: 'Full Name' },
    { id: 'email', title: 'email' },
    { id: 'mobileNumber', title: 'mobileNumber' },
    { id: 'designation', title: 'designation' }
  ]
});

csvWriter.writeRecords(members)
  .then(() => {
    console.log('Updated members saved to members-updated.csv');
  });
