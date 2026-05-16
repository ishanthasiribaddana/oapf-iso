const fs = require('fs');

// Read existing members
const members = JSON.parse(fs.readFileSync('members.json', 'utf8'));

// Read contact data CSV
const contactCSV = fs.readFileSync('D:\\OAPF\\Membership\\All Members\\OAPF All member List CVS.csv', 'utf8');

// Parse CSV
const contactLines = contactCSV.split('\n');
const contactMap = new Map();

// Skip header, parse data
for (let i = 1; i < contactLines.length; i++) {
    const line = contactLines[i].trim();
    if (!line) continue;
    
    const parts = line.split(',');
    if (parts.length < 2) continue;
    
    const name = parts[0].trim();
    const contact = parts[1] ? parts[1].trim() : '';
    const email = parts[2] ? parts[2].trim() : '';
    
    contactMap.set(name.toLowerCase(), { contact, email });
}

console.log(`Loaded ${contactMap.size} contact entries`);

// Merge contact data with members
let updatedCount = 0;
const updatedMembers = members.map(member => {
    const fullName = `${member.firstName || ''} ${member.lastName || ''}`.trim().toLowerCase();
    const nameVariants = [
        fullName,
        (member.firstName || '').toLowerCase(),
        (member.lastName || '').toLowerCase(),
        `${member.lastName || ''} ${member.firstName || ''}`.trim().toLowerCase()
    ];
    
    let foundContact = '';
    let foundEmail = '';
    
    for (const variant of nameVariants) {
        if (contactMap.has(variant)) {
            const data = contactMap.get(variant);
            foundContact = data.contact;
            foundEmail = data.email;
            break;
        }
    }
    
    // Also try matching against full name in contact map
    const memberFullName = `${member.firstName || ''} ${member.lastName || ''}`.trim();
    for (const [contactName, data] of contactMap.entries()) {
        if (contactName.includes(memberFullName.toLowerCase()) || memberFullName.toLowerCase().includes(contactName)) {
            foundContact = data.contact;
            foundEmail = data.email;
            break;
        }
    }
    
    if (foundContact || foundEmail) {
        updatedCount++;
    }
    
    return {
        ...member,
        contactNumber: member.contactNumber || foundContact,
        email: member.email || foundEmail,
        designation: member.title || '' // Move title to designation field
    };
});

console.log(`Updated ${updatedCount} members with contact/email data`);

// Write updated members
fs.writeFileSync('members-updated.json', JSON.stringify(updatedMembers, null, 2));
console.log('Saved updated members to members-updated.json');
