const fs = require('fs');
const csv = require('csv-parser');

// Read Registered Users CSV
const registeredUsers = [];
fs.createReadStream('F:/OAPF/Registered Users 20250320.csv')
  .pipe(csv())
  .on('data', (row) => {
    registeredUsers.push(row);
  })
  .on('end', () => {
    console.log(`Loaded ${registeredUsers.length} registered users`);
    
    // Read members.csv manually to handle duplicate headers
    const members = [];
    const data = fs.readFileSync('F:/OAPF/members.csv', 'utf-8');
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
      member['firstName'] = values[4] ? values[4].trim() : ''; // First Name column
      member['lastName'] = values[5] ? values[5].trim() : ''; // Duplicate First Name column (actually last name)
      member['Full Name'] = values[6] ? values[6].trim() : '';
      members.push(member);
    }
    
    console.log(`Loaded ${members.length} members`);
    console.log('Sample member:', members[0]);
    
    // Create a map of registered users by firstName + lastName (case-insensitive)
    const registeredMap = new Map();
    registeredUsers.forEach(user => {
      const firstName = (user.foreName || '').toLowerCase().trim();
      const lastName = (user.lastName || '').toLowerCase().trim();
      const nameKey = `${firstName}_${lastName}`;
      registeredMap.set(nameKey, user);
    });
    
    console.log('Registered map keys sample:', Array.from(registeredMap.keys()).slice(0, 5));
    
    // Update members with email and mobileNumber from registered users
    let updatedCount = 0;
    members.forEach(member => {
      const firstName = (member['firstName'] || '').toLowerCase().trim();
      const lastName = (member['lastName'] || '').toLowerCase().trim();
      
      // Try to match by firstName + lastName
      const nameKey = `${firstName}_${lastName}`;
      
      if (registeredMap.has(nameKey)) {
        const registeredUser = registeredMap.get(nameKey);
        member.email = registeredUser.email || '';
        member.mobileNumber = registeredUser.mobileNumber || '';
        member.designation = registeredUser.designation || '';
        updatedCount++;
        console.log(`Matched: ${firstName}_${lastName}`);
      }
    });
    
    console.log(`Updated ${updatedCount} members with contact details`);
    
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
  });
