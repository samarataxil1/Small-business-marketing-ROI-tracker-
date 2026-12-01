
const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// 1. VALIDATION FUNCTIONS
// ==========================================

function validDate(value) {
    if (typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(value);

    return !isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

function validateCampaign(body) {
    const {
        name, channel, platform,
        start_date, end_date
    } = body;

    const fields = [
        name, channel, platform,
        start_date, end_date
    ];

    if (fields.some(value =>
        typeof value !== 'string' || !value.trim()
    )) {
        return 'All campaign fields are required.';
    }

    const validChannels = [
        'Social Media',
        'Door-to-Door',
        'Other'
    ];

    if (!validChannels.includes(channel)) {
        return 'Invalid marketing channel.';
    }

    if (!validDate(start_date) || !validDate(end_date)) {
        return 'Please enter valid dates.';
    }

    if (end_date < start_date) {
        return 'End date cannot be before start date.';
    }

    return null;
}

// Convert dollars into integer cents.
function toCents(value) {
    return Math.round(Number(value) * 100);
}

function roundTwo(value) {
    return Number(value.toFixed(2));
}

function validMoney(value) {
    return (
        (typeof value === 'number' ||
         typeof value === 'string') &&
        /^\d+(\.\d{1,2})?$/.test(String(value)) &&
        Number(value) <= 1000000000
    );
}

// ==========================================
// 2. FINANCIAL CALCULATIONS
// ==========================================

function calculateMetrics(row) {
    const cost = row.marketing_cost_cents / 100;
    const revenue = row.attributed_revenue_cents / 100;
    const previous = row.previous_sales_cents / 100;
    const current = row.current_sales_cents / 100;

    return {
        ...row,

        marketing_cost: cost,
        attributed_revenue: revenue,
        previous_sales: previous,
        current_sales: current,

        revenue_after_marketing_cost:
            roundTwo(revenue - cost),

        roi: cost > 0
            ? roundTwo((revenue - cost) / cost * 100)
            : null,

        revenue_per_dollar: cost > 0
            ? roundTwo(revenue / cost)
            : null,

        cost_per_job: row.completed_jobs > 0
            ? roundTwo(cost / row.completed_jobs)
            : null,

        sales_change:
            roundTwo(current - previous),

        sales_change_percent: previous > 0
            ? roundTwo((current - previous) / previous * 100)
            : null
    };
}

// Retrieve campaigns and their latest metrics.
function getCampaigns() {
    const rows = db.prepare(`
        SELECT
            c.*,
            m.id AS metrics_id,
            COALESCE(m.marketing_cost_cents, 0)
                AS marketing_cost_cents,
            COALESCE(m.hours_spent, 0)
                AS hours_spent,
            COALESCE(m.inquiries, 0)
                AS inquiries,
            COALESCE(m.completed_jobs, 0)
                AS completed_jobs,
            COALESCE(m.attributed_revenue_cents, 0)
                AS attributed_revenue_cents,
            m.clicks,
            COALESCE(m.previous_sales_cents, 0)
                AS previous_sales_cents,
            COALESCE(m.current_sales_cents, 0)
                AS current_sales_cents
        FROM campaigns c
        LEFT JOIN campaign_metrics m
            ON m.id = (
                SELECT MAX(id)
                FROM campaign_metrics
                WHERE campaign_id = c.id
            )
        ORDER BY c.id DESC
    `).all();

    return rows.map(calculateMetrics);
}

// ==========================================
// 3. HEALTH ENDPOINT
// ==========================================

app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

// ==========================================
// 4. CAMPAIGN ENDPOINTS
// ==========================================

app.get('/api/campaigns', (req, res) => {
    res.json(getCampaigns());
});

app.post('/api/campaigns', (req, res) => {
    const body = req.body || {};
    const error = validateCampaign(body);

    if (error) {
        return res.status(400).json({ error });
    }

    const result = db.prepare(`
        INSERT INTO campaigns
        (name, channel, platform, start_date, end_date)
        VALUES (?, ?, ?, ?, ?)
    `).run(
        body.name.trim(),
        body.channel,
        body.platform.trim(),
        body.start_date,
        body.end_date
    );

    const campaign = db.prepare(`
        SELECT * FROM campaigns WHERE id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(campaign);
});

app.get('/api/campaigns/:id', (req, res) => {
    const campaign = getCampaigns().find(
        item => item.id === Number(req.params.id)
    );

    if (!campaign) {
        return res.status(404).json({
            error: 'Campaign not found.'
        });
    }

    res.json(campaign);
});

app.put('/api/campaigns/:id', (req, res) => {
    const body = req.body || {};
    const error = validateCampaign(body);

    if (error) {
        return res.status(400).json({ error });
    }

    const result = db.prepare(`
        UPDATE campaigns
        SET name = ?,
            channel = ?,
            platform = ?,
            start_date = ?,
            end_date = ?
        WHERE id = ?
    `).run(
        body.name.trim(),
        body.channel,
        body.platform.trim(),
        body.start_date,
        body.end_date,
        req.params.id
    );

    if (result.changes === 0) {
        return res.status(404).json({
            error: 'Campaign not found.'
        });
    }

    res.json({
        message: 'Campaign updated successfully.'
    });
});

// ==========================================
// 5. CAMPAIGN PERFORMANCE ENDPOINT
// ==========================================

app.post('/api/campaigns/:id/metrics', (req, res) => {
    const campaign = db.prepare(`
        SELECT * FROM campaigns WHERE id = ?
    `).get(req.params.id);

    if (!campaign) {
        return res.status(404).json({
            error: 'Campaign not found.'
        });
    }

    const {
        marketing_cost,
        hours_spent,
        inquiries,
        completed_jobs,
        attributed_revenue,
        clicks,
        previous_sales,
        current_sales
    } = req.body || {};

    const moneyFields = [
        marketing_cost,
        attributed_revenue,
        previous_sales,
        current_sales
    ];

    if (!moneyFields.every(validMoney)) {
        return res.status(400).json({
            error: 'Enter valid nonnegative monetary amounts with no more than two decimal places.'
        });
    }

    function validNumber(value) {
        return (
            typeof value === 'number' ||
            (typeof value === 'string' && value.trim() !== '')
        ) &&
            Number.isFinite(Number(value)) &&
            Number(value) >= 0;
    }

    function validCount(value) {
        return validNumber(value) &&
            Number.isSafeInteger(Number(value));
    }

    if (!validNumber(hours_spent)) {
        return res.status(400).json({
            error: 'Hours must be a nonnegative number.'
        });
    }

    if (!validCount(inquiries) ||
        !validCount(completed_jobs)) {
        return res.status(400).json({
            error: 'Inquiries and completed jobs must be nonnegative whole numbers.'
        });
    }

    const noClicks =
        clicks === null ||
        clicks === undefined ||
        clicks === '';

    if (!noClicks && !validCount(clicks)) {
        return res.status(400).json({
            error: 'Clicks must be a nonnegative whole number.'
        });
    }

    const result = db.prepare(`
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
    `).run(
        campaign.id,
        toCents(marketing_cost),
        Number(hours_spent),
        Number(inquiries),
        Number(completed_jobs),
        toCents(attributed_revenue),
        noClicks ? null : Number(clicks),
        toCents(previous_sales),
        toCents(current_sales)
    );

    const metrics = db.prepare(`
        SELECT * FROM campaign_metrics WHERE id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(calculateMetrics(metrics));
});

// ==========================================
// 6. DASHBOARD ENDPOINT
// ==========================================

app.get('/api/dashboard', (req, res) => {
    const campaigns = getCampaigns();

    const totals = campaigns.reduce((total, campaign) => {
        total.cost += campaign.marketing_cost_cents;
        total.revenue += campaign.attributed_revenue_cents;
        total.hours += campaign.hours_spent;
        total.jobs += campaign.completed_jobs;
        total.inquiries += campaign.inquiries;

        return total;
    }, {
        cost: 0,
        revenue: 0,
        hours: 0,
        jobs: 0,
        inquiries: 0
    });

    res.json({
        total_campaigns: campaigns.length,
        total_marketing_cost: totals.cost / 100,
        total_attributed_revenue: totals.revenue / 100,
        total_hours: roundTwo(totals.hours),
        total_completed_jobs: totals.jobs,
        total_inquiries: totals.inquiries,

        overall_roi: totals.cost > 0
            ? roundTwo(
                (totals.revenue - totals.cost) /
                totals.cost * 100
            )
            : null,

        revenue_per_dollar: totals.cost > 0
            ? roundTwo(totals.revenue / totals.cost)
            : null,

        campaigns
    });
});

// ==========================================
// 7. ERROR HANDLING
// ==========================================

app.use('/api', (req, res) => {
    res.status(404).json({
        error: 'API endpoint not found.'
    });
});

app.use((err, req, res, next) => {
    console.error(err);

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Invalid JSON input.'
        });
    }

    res.status(500).json({
        error: 'An unexpected server error occurred.'
    });
});

// ==========================================
// 8. START SERVER
// ==========================================

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
