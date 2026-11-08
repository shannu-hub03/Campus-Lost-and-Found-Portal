require('dotenv').config();
const { connectDB } = require('./config/db');
const { User, Item, Claim, Notification, isMongoActive } = require('./services/dbService');
const { loadDatabase, saveDatabase } = require('./data/localStore');
const { seedUsers, sampleItems } = require('./data/seedData');

async function seedDatabase() {
  console.log('🌱 Starting database seeding process...');

  const connected = await connectDB();

  if (connected && isMongoActive()) {
    console.log('📦 Connected to MongoDB. Clearing existing collections...');
    const mongoose = require('mongoose');
    await mongoose.connection.dropDatabase();
  } else {
    console.log('📁 Using local persistent JSON datastore. Resetting tables...');
    saveDatabase({ users: [], items: [], claims: [], notifications: [] });
  }

  // 1. Create Users
  console.log('👤 Seeding users...');
  const createdUsers = [];
  for (const u of seedUsers) {
    const user = await User.create(u);
    createdUsers.push(user);
    console.log(`   + Created user: ${user.name} (${user.email}) [Role: ${user.role}]`);
  }

  const admin = createdUsers.find(u => u.role === 'admin');
  const aarav = createdUsers.find(u => u.email.includes('aarav'));
  const priya = createdUsers.find(u => u.email.includes('priya'));
  const rohit = createdUsers.find(u => u.email.includes('rohit'));

  // 2. Create Items
  console.log('📦 Seeding 14 sample lost and found items...');
  const createdItems = [];
  const userRotation = [aarav, priya, rohit, admin];

  for (let i = 0; i < sampleItems.length; i++) {
    const itemData = { ...sampleItems[i] };
    const assignedUser = userRotation[i % userRotation.length];
    itemData.postedBy = assignedUser._id;

    const item = await Item.create(itemData);
    createdItems.push(item);
    console.log(`   + [${item.type.toUpperCase()}] ${item.title} at ${item.location.building}`);
  }

  // 3. Create Sample Claims
  console.log('📑 Seeding claims...');
  // Claim 1: Rohit claims Sony Headphones found by Priya (Status: Pending)
  const sonyHeadphones = createdItems.find(it => it.title.includes('Sony'));
  if (sonyHeadphones && rohit) {
    const claim1 = await Claim.create({
      item: sonyHeadphones._id,
      claimant: rohit._id,
      proofDetails: 'The headphone case has a subtle blue zipper puller, and my name is encoded in the Bluetooth device history as "Rohits-XM5".',
      contactPhone: rohit.phone,
      contactEmail: rohit.email,
      status: 'pending'
    });
    console.log('   + Created Pending Claim: Rohit -> Sony Headphones');

    await Notification.create({
      recipient: priya._id,
      title: 'New Claim Received',
      message: `${rohit.name} submitted a claim for "${sonyHeadphones.title}". Review their proof details.`,
      type: 'claim_received',
      relatedItem: sonyHeadphones._id
    });
  }

  // Claim 2: Priya claimed Casio Calculator found in Ramanujan Lab (Status: Approved & Resolved)
  const casioCalc = createdItems.find(it => it.title.includes('Casio'));
  if (casioCalc && priya) {
    const claim2 = await Claim.create({
      item: casioCalc._id,
      claimant: priya._id,
      proofDetails: 'Inside the sliding hard cover there is a sticker of Python logo and my roll number 2024CS045.',
      contactPhone: priya.phone,
      contactEmail: priya.email,
      status: 'approved',
      reviewNote: 'Roll number and sticker verified. Item handed over successfully.',
      reviewedBy: admin._id,
      reviewedAt: new Date()
    });
    console.log('   + Created Approved Claim: Priya -> Casio Calculator');

    await Notification.create({
      recipient: priya._id,
      title: 'Claim Approved! 🎉',
      message: `Your claim for "${casioCalc.title}" was verified and approved by Campus Security.`,
      type: 'claim_status',
      relatedItem: casioCalc._id
    });
  }

  // Claim 3: Aarav claimed Dormitory Keys (Status: Rejected)
  const dormKeys = createdItems.find(it => it.title.includes('Keys'));
  if (dormKeys && aarav) {
    const claim3 = await Claim.create({
      item: dormKeys._id,
      claimant: aarav._id,
      proofDetails: 'I lost keys with a red plastic tag in Block A.',
      contactPhone: aarav.phone,
      contactEmail: aarav.email,
      status: 'rejected',
      reviewNote: 'These keys belong to Block B and have a brass Sai University emblem, not red tag.',
      reviewedBy: admin._id,
      reviewedAt: new Date()
    });
    console.log('   + Created Rejected Claim: Aarav -> Dorm Keys');

    await Notification.create({
      recipient: aarav._id,
      title: 'Claim Update: Not Approved',
      message: `Your claim for "${dormKeys.title}" was not approved. Note: Different key shape and tag.`,
      type: 'claim_status',
      relatedItem: dormKeys._id
    });
  }

  // 4. Sample Smart Match Notification
  if (aarav && priya) {
    await Notification.create({
      recipient: aarav._id,
      title: 'Potential Match Alert 🔔',
      message: 'A student found an electronic item in Aryabhata Library that may match your reported lost MacBook sleeve.',
      type: 'match_alert',
      relatedItem: createdItems[0]._id
    });
  }

  console.log('\n======================================================');
  console.log('🎉 Database seeding completed successfully!');
  console.log('------------------------------------------------------');
  console.log('🔑 TEST ACCOUNTS FOR DEMO & EVALUATION:');
  console.log('1. Admin:   admin@saiuniversity.edu.in    / Password@123');
  console.log('2. Student: aarav.sharma@saiuniversity.edu.in / Password@123');
  console.log('3. Student: priya.patel@saiuniversity.edu.in  / Password@123');
  console.log('4. Student: rohit.kumar@saiuniversity.edu.in  / Password@123');
  console.log('======================================================\n');

  process.exit(0);
}

seedDatabase().catch(err => {
  console.error('❌ Seeding failed with error:', err);
  process.exit(1);
});
