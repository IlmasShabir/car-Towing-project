// Replaces unverified claims (24/7, "15–20 minutes", "fully insured", ...) that
// are stored in the live services and blogs.
//
//   node scripts/cleanContentClaims.js           preview only, changes nothing
//   node scripts/cleanContentClaims.js --apply   save the changes
//
// A field is changed only while it still holds the old text listed here, so
// later edits made in the admin panel are never overwritten. With --apply the
// old values are first copied to the "content_backups" collection.

const SERVICE_CHANGES = {
  'emergency-towing': {
    seoTitle: ['Trusted Emergency Towing Services in Dubai | Usama Car Towing', 'Emergency Towing in Dubai | Usama Car Towing'],
    shortDesc: ['Quick towing for all types of vehicles', 'Towing assistance for breakdowns and accidents'],
    longDesc: [/available 24\/7/, 'Our emergency towing service helps move vehicles after a breakdown, accident, or other roadside situation. Contact us with your location and vehicle details to discuss suitable assistance.'],
    features: [/24\/7|15–20 Minutes|Affordable/, ['Availability confirmed when you contact us', 'Arrival estimate given on request', 'Careful loading and transport', 'Price discussed before booking']],
  },
  'roadside-assistance': {
    seoTitle: ['Emergency Towing Services in Dubai | Usama Car Towing', 'Roadside Assistance in Dubai | Usama Car Towing'],
    shortDesc: ['Help on the road, anywhere anytime', 'Roadside help for common vehicle issues'],
    longDesc: [/reaches you fast/, 'From flat tyres to minor mechanical issues, contact our team to discuss roadside assistance options in Dubai.'],
    features: [/24\/7|Certified|Transparent/, ['Availability confirmed when you contact us', 'On-site minor repairs', 'Price discussed before booking']],
  },
  'battery-jump-start': {
    seoTitle: ['Battery Jump Start Services Near me | Usama Car Towing', 'Battery Jump Start in Dubai | Usama Car Towing'],
    shortDesc: ["We'll get your battery back to life", 'Battery jump-start assistance in Dubai'],
    longDesc: [/running again in minutes/, 'If your car will not start because of a discharged battery, contact us to discuss jump-start assistance.'],
    features: [/Fast on-site|All vehicle types/, ['Jump-start assistance', 'Contact us to confirm vehicle compatibility']],
  },
  'commercial-vehicle-towing': {
    seoTitle: ['Need Commercial Vehicle Towing Services? Book Now | Usama Car Towing', 'Commercial Vehicle Towing in Dubai | Usama Car Towing'],
    shortDesc: ['Trusted towing solutions for commercial vehicles.', 'Towing and transport for commercial vehicles.'],
    longDesc: [/safely and on time/, 'Contact us with the vehicle type, load, pickup point, and destination to discuss commercial vehicle or equipment transport.'],
    features: [/Safe and reliable/, ['Site-to-site vehicle transportation', 'Heavy commercial vehicle shifting', 'Construction equipment transportation', 'Careful loading and delivery']],
  },
  'heavy-vehicle-recovery': {
    shortDesc: ['Recovery from sand or any situation', 'Recovery for stuck or difficult-to-access vehicles'],
    longDesc: [/without further damage/, 'Contact us to discuss recovery options for vehicles stuck in sand, ditches or other difficult locations.'],
  },
  'luxury-car-transport': {
    seoTitle: ['Need Luxury car Transportation in Dubai? Book Your services Now | Usama Car Towing', 'Luxury Car Transport in Dubai | Usama Car Towing'],
    longDesc: [/scratch-free/, 'Luxury and exotic vehicles may require a suitable transport method. Contact us to discuss your vehicle and available options.'],
    features: [/Fully insured|Trained/, ['Discuss suitable transport options with our team', 'Share vehicle details when requesting assistance']],
  },
  'motorcycle-towing': {
    seoTitle: ['Best Motorcycle Towing services in Dubai | Usama Car Towing', 'Motorcycle Towing in Dubai | Usama Car Towing'],
  },
  'accident-recovery': {
    seoTitle: ['Urgent Accident Recovery Services Near me in Dubai | Usama Car Towing', 'Accident Recovery in Dubai | Usama Car Towing'],
    shortDesc: ['Professional accident recovery service', 'Recovery for accident-damaged vehicles'],
    longDesc: [/safely and quickly/, 'After an accident, we help recover and transport your vehicle while keeping you informed about the next steps.'],
    features: [/Rapid response/, ['Availability confirmed when you contact us', 'Coordination support', 'Careful recovery']],
  },
};

const BLOG_CHANGES = {
  'emergency-towing-dubai': {
    excerpt: [['for quick vehicle recovery', 'when you ask for vehicle recovery']],
    content: [
      ['Usama Car Towing provides 24/7 towing and recovery assistance in Dubai.', 'Contact Usama Car Towing to confirm current availability for towing and recovery assistance in Dubai.'],
    ],
    seoKeywords: [['24 hour towing Dubai', 'towing service Dubai']],
  },
  // The old address was never a working page, only a redirect.
  'commercial-vehicle-towing-dubai': {
    canonicalUrl: [['/auto-recovery-blogs/', '/blog/']],
  },
};

const matches = (current, old) => {
  if (current === undefined || current === null) return false;
  const text = Array.isArray(current) ? current.join('\n') : String(current);
  return old instanceof RegExp ? old.test(text) : text === old;
};

const planService = (service) => {
  const changes = {};
  for (const [field, [old, next]] of Object.entries(SERVICE_CHANGES[service.slug] || {})) {
    if (matches(service[field], old)) changes[field] = next;
  }
  return changes;
};

const planBlog = (blog) => {
  const changes = {};
  for (const [field, pairs] of Object.entries(BLOG_CHANGES[blog.slug] || {})) {
    const current = blog[field];
    if (!current) continue;
    const swap = (text) => pairs.reduce((out, [old, next]) => out.split(old).join(next), text);
    const next = Array.isArray(current) ? current.map(swap) : swap(current);
    if (JSON.stringify(next) !== JSON.stringify(current)) changes[field] = next;
  }
  return changes;
};

const short = (value) => {
  const text = JSON.stringify(value);
  return text.length > 220 ? `${text.slice(0, 220)}... (${text.length} characters)` : text;
};

const run = async () => {
  const mongoose = require('mongoose');
  require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
  const Service = require('../models/Service');
  const Blog = require('../models/Blog');
  const apply = process.argv.includes('--apply');

  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/towing');
  try {
    let count = 0;
    for (const [Model, plan] of [[Service, planService], [Blog, planBlog]]) {
      for (const doc of await Model.find().lean()) {
        const changes = plan(doc);
        const fields = Object.keys(changes);
        if (!fields.length) continue;

        const old = Object.fromEntries(fields.map((field) => [field, doc[field]]));
        for (const field of fields) {
          count += 1;
          console.log(`\n${Model.modelName} ${doc.slug} [${field}]\n  old: ${short(old[field])}\n  new: ${short(changes[field])}`);
        }

        if (apply) {
          await mongoose.connection.collection('content_backups').insertOne({
            model: Model.modelName,
            documentId: doc._id,
            slug: doc.slug,
            old,
            createdAt: new Date(),
          });
          await Model.updateOne({ _id: doc._id }, { $set: changes });
        }
      }
    }
    console.log(
      apply
        ? `\nSaved ${count} change(s). Old values are in "content_backups".`
        : `\nPreview only: ${count} change(s) found, nothing saved. Run again with --apply to save.`,
    );
  } finally {
    await mongoose.connection.close();
  }
};

if (require.main === module) {
  run().catch((error) => {
    console.error('Error:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { planBlog, planService };
