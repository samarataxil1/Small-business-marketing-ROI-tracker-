
CREATE TABLE IF NOT EXISTS campaigns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK(length(trim(name)) > 0),
    channel TEXT NOT NULL CHECK(
        channel IN ('Social Media', 'Door-to-Door', 'Other')
    ),
    platform TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    CHECK(end_date >= start_date)
);

CREATE TABLE IF NOT EXISTS campaign_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campaign_id INTEGER NOT NULL,
    marketing_cost_cents INTEGER NOT NULL DEFAULT 0
        CHECK(marketing_cost_cents >= 0),
    hours_spent REAL NOT NULL DEFAULT 0
        CHECK(hours_spent >= 0),
    inquiries INTEGER NOT NULL DEFAULT 0
        CHECK(inquiries >= 0),
    completed_jobs INTEGER NOT NULL DEFAULT 0
        CHECK(completed_jobs >= 0),
    attributed_revenue_cents INTEGER NOT NULL DEFAULT 0
        CHECK(attributed_revenue_cents >= 0),
    clicks INTEGER CHECK(clicks >= 0),
    previous_sales_cents INTEGER NOT NULL DEFAULT 0
        CHECK(previous_sales_cents >= 0),
    current_sales_cents INTEGER NOT NULL DEFAULT 0
        CHECK(current_sales_cents >= 0),
    recorded_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (campaign_id)
        REFERENCES campaigns(id) ON DELETE CASCADE
);
