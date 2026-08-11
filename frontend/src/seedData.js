import { db } from './firebase';
import { collection, doc, setDoc, getDocs } from 'firebase/firestore';

export const seedDatabase = async () => {
  try {
    const response = await fetch('http://localhost:8000/api/seed-data');
    const mockData = await response.json();

    for (const [collectionName, dataArray] of Object.entries(mockData)) {
      if (!dataArray || dataArray.length === 0) continue;
      
      const colRef = collection(db, collectionName);
      const snapshot = await getDocs(colRef);
      if (snapshot.empty) {
        console.log(`Seeding ${collectionName}...`);
        for (const item of dataArray) {
          const docId = item.transaction_id || item.id || `doc_${Date.now()}_${Math.random()}`;
          await setDoc(doc(db, collectionName, docId.toString()), item);
        }
        console.log(`Seeded ${collectionName} successfully.`);
      } else {
        console.log(`${collectionName} already has data, skipping...`);
      }
    }
    alert("Firebase database successfully seeded with live CSV sample data!");
  } catch (error) {
    console.error("Error seeding database:", error);
    alert("Error seeding database: " + error.message);
  }
};
