const fs = require('fs');
const admin = require('firebase-admin');

const PROJECT_ID = 'oapf-iso-project';
const COLLECTION = 'members';

// Read updated members JSON with contact data
const members = JSON.parse(fs.readFileSync('members-updated.json', 'utf8'));
console.log(`Found ${members.length} members to import/update`);

admin.initializeApp({ projectId: PROJECT_ID });
const db = admin.firestore();

async function updateMembers() {
    let count = 0;
    let batch = db.batch();
    
    for (const member of members) {
        // Try to find existing member by firstName + lastName
        const snapshot = await db.collection(COLLECTION)
            .where('firstName', '==', member.firstName)
            .where('lastName', '==', member.lastName)
            .limit(1)
            .get();
        
        if (!snapshot.empty) {
            // Update existing member
            const docRef = snapshot.docs[0].ref;
            batch.update(docRef, {
                contactNumber: String(member.contactNumber || ''),
                email: String(member.email || ''),
                designation: String(member.designation || '')
            });
        } else {
            // Add new member
            const docRef = db.collection(COLLECTION).doc();
            batch.set(docRef, {
                serialNo: String(member.serialNo || ''),
                dateOfPayment: String(member.dateOfPayment || ''),
                bankReference: String(member.bankReference || ''),
                title: String(member.title || ''),
                firstName: String(member.firstName || ''),
                lastName: String(member.lastName || ''),
                fullName: String(member.fullName || ''),
                designation: String(member.designation || ''),
                contactNumber: String(member.contactNumber || ''),
                email: String(member.email || ''),
                importedAt: admin.firestore.FieldValue.serverTimestamp()
            });
        }
        count++;
        
        // Firestore batch limit is 500
        if (count % 450 === 0) {
            await batch.commit();
            batch = db.batch();
            console.log(`Processed ${count} of ${members.length} members...`);
        }
    }
    
    // Commit remaining
    await batch.commit();
    console.log(`Successfully processed ${count} members in Firestore!`);
}

updateMembers().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
