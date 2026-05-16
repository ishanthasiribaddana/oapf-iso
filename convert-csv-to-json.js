const fs = require('fs');

// Read members-updated.csv
const data = fs.readFileSync('F:/OAPF/members-updated.csv', 'utf-8');
const lines = data.split('\n').filter(line => line.trim());

// Parse CSV
const members = [];
for (let i = 2; i < lines.length; i++) { // Skip header and first data row (which was the header from original)
  const values = lines[i].split(',');
  if (values.length >= 7) {
    const member = {
      serialNo: values[0] ? values[0].trim() : '',
      dateOfPayment: values[1] ? values[1].trim() : '',
      bankReference: values[2] ? values[2].trim() : '',
      title: values[3] ? values[3].trim() : '',
      firstName: values[4] ? values[4].trim() : '',
      lastName: values[5] ? values[5].trim() : '',
      fullName: values[6] ? values[6].trim() : '',
      email: values[7] ? values[7].trim() : '',
      contactNumber: values[8] ? values[8].trim() : '',
      designation: values[9] ? values[9].trim() : ''
    };
    members.push(member);
  }
}

console.log(`Parsed ${members.length} members`);

// Write to JSON file
fs.writeFileSync('F:/OAPF/public/members.json', JSON.stringify(members, null, 2));
console.log('Saved to F:/OAPF/public/members.json');
