const admin = require('firebase-admin');
const serviceAccount = require('./oapf-iso-project-firebase-adminsdk-fbsvc-e237553f2e.json');
const fs = require('fs');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'oapf-iso-project'
});

const db = admin.firestore();

async function importMembers() {
  try {
    console.log('Loading members.json...');
    const members = JSON.parse(fs.readFileSync('F:/OAPF/public/members.json', 'utf-8'));
    console.log(`Loaded ${members.length} members`);

    console.log('Importing to Firestore...');
    let count = 0;
    let batch = db.batch();
    const batchSize = 500;

    for (const member of members) {
      const docRef = db.collection('members').doc();
      batch.set(docRef, {
        serialNo: String(member.serialNo || ''),
        dateOfPayment: String(member.dateOfPayment || ''),
        bankReference: String(member.bankReference || ''),
        title: String(member.title || ''),
        firstName: String(member.firstName || ''),
        lastName: String(member.lastName || ''),
        fullName: String(member.fullName || ''),
        email: String(member.email || ''),
        contactNumber: String(member.contactNumber || ''),
        designation: String(member.designation || ''),
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      count++;
      if (count % batchSize === 0) {
        await batch.commit();
        console.log(`Imported ${count} members...`);
        batch = db.batch();
      }
    }

    // Commit remaining batch
    if (count % batchSize !== 0) {
      await batch.commit();
    }

    console.log(`Successfully imported ${count} members to Firestore`);
    process.exit(0);
  } catch (error) {
    console.error('Import error:', error);
    process.exit(1);
  }
}

importMembers();
