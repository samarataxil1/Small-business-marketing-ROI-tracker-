
const db = require('./db');

// Prevent duplicate sample data.
const existing = db.prepare(`
    SELECT COUNT(*) AS count FROM campaigns
`).get();

if (existing.count > 0) {
    console.log('Database already contains campaigns.');
    console.log('Seeding skipped to prevent duplicate records.');
    db.close();
    process.exit(0);
}

// Prepare campaign insertion.
const insertCampaign = db.prepare(`
    INSERT INTO campaigns (
        name,
        channel,
        platform,
        start_date,
        end_date
    )
    VALUES (?, ?, ?, ?, ?)
`);

// Prepare performance metrics insertion.
const insertMetrics = db.prepare(`
    INSERT INTO campaign_metrics (
        campaign_id,
        marketing_cost_cents,
        hours_spent,
        inquiries,
        completed_jobs,
        attributed_revenue_cents,
        clicks,
        previous_sales_cents,
        current_sales_cents
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

// Insert fictional data as one transaction.
const seedDatabase = db.transaction(() => {

    // Campaign 1: Social Media
    const social = insertCampaign.run(
        'Instagram Promotion',
        'Social Media',
        'Instagram',
        '2026-10-01',
        '2026-10-31'
    );

    insertMetrics.run(
        social.lastInsertRowid,
        10000,
        5,
        25,
        10,
        50000,
        200,
        40000,
        60000
    );

    // Campaign 2: Door-to-Door
    const door = insertCampaign.run(
        'Neighborhood Outreach',
        'Door-to-Door',
        'Local Neighborhood',
        '2026-11-01',
        '2026-11-30'
    );

    insertMetrics.run(
        door.lastInsertRowid,
        5000,
        4,
        15,
        6,
        36000,
        null,
        40000,
        55000
    );
});

seedDatabase();

console.log('Sample data inserted successfully.');
console.log('2 fictional marketing campaigns created.');

db.close();
