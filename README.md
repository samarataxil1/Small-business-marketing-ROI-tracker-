
# KYM — Know Your Marketing
## Small Business Marketing ROI Tracker

**Developer:** Samara Taxil
**University:** University of Central Florida
**Program:** Master's in Financial Technology
**Course:** COP5818
**Project Type:** Individual Final Project
**Status:** Application Development Completed

## Project Overview

KYM is a full-stack FinTech application designed to
help small-business owners track marketing expenses,
customer engagement, and campaign revenue to compare
financial performance across marketing channels.

## Problem Statement

Small-business owners often invest money and time
in marketing methods such as social media promotions
and door-to-door outreach without a simple way to
compare marketing expenses with generated revenue.

This application helps owners make more informed
marketing budget decisions.

## Target Users

Small-business owners who have been operating for
approximately one to three years and manage their
own marketing activities and budgets.

## Implemented Features

- Create and edit marketing campaigns.
- Record campaign platforms and dates.
- Track marketing expenses and time invested.
- Record customer inquiries and completed jobs.
- Track campaign-attributed revenue.
- Record digital marketing clicks.
- Compare sales before and during campaigns.
- Calculate revenue-based marketing ROI.
- Calculate revenue per marketing dollar.
- Calculate cost per completed job.
- Compare campaign performance through a dashboard.
- Validate user inputs and display error messages.
- Store campaign data persistently using SQLite.

## Technology Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js and Express
- Database: SQLite
- Database Library: better-sqlite3 12.4.1
- Development Environment: Visual Studio Code
- Version Control: Git and GitHub

## Installation Instructions

Install Node.js 24 LTS before running the application.
The application was tested using Node.js 24.23.0
and better-sqlite3 version 12.4.1.

Clone the repository:

    git clone https://github.com/samarataxil1/Small-business-marketing-ROI-tracker-.git

Navigate to the project folder:

    cd Small-business-marketing-ROI-tracker-

Install the dependencies:

    npm ci

Generate the fictional sample data:

    node seed.js

Start the application:

    npm start

Open the following URL in a web browser:

    http://localhost:3000

Windows PowerShell users may use npm.cmd instead
of npm if required by their execution policy.

Keep the server terminal running while using
the application.

The SQLite database is automatically created
when the application initializes.

## Project Structure

    marketing-roi-tracker/
    |-- public/
    |   |-- index.html
    |   |-- styles.css
    |   |-- app.js
    |-- data/
    |-- db.js
    |-- schema.sql
    |-- server.js
    |-- seed.js
    |-- package.json
    |-- package-lock.json
    |-- .gitignore
    |-- README.md

## Financial Calculations

Revenue-Based Marketing ROI (%):

    ((Attributed Revenue - Marketing Cost)
    / Marketing Cost) * 100

Revenue per Marketing Dollar:

    Attributed Revenue / Marketing Cost

Cost per Completed Job:

    Marketing Cost / Completed Jobs

Sales Change:

    Current Sales - Previous Sales

Sales Change Percentage:

    ((Current Sales - Previous Sales)
    / Previous Sales) * 100

Monetary values are stored as integer cents in
the database. Financial results are displayed
to two decimal places.

Calculations with a zero denominator are
displayed as N/A.

Revenue-based ROI excludes other operating
expenses and does not represent net profit.

## Sample Data and Expected Results

The application includes two fictional marketing
campaigns for demonstration purposes.

| Campaign | Cost | Revenue | ROI |
|---|---:|---:|---:|
| Instagram Promotion | $100 | $500 | 400% |
| Neighborhood Outreach | $50 | $360 | 620% |

Expected initial dashboard results:

- Total campaigns: 2
- Marketing expenses: $150.00
- Attributed revenue: $860.00
- Overall ROI: 473.33%
- Revenue per marketing dollar: $5.73
- Marketing hours: 9
- Customer inquiries: 40
- Completed jobs: 16

## Database Design

The application uses two relational tables:

- campaigns: Stores campaign information.
- campaign_metrics: Stores campaign performance.

A foreign key connects campaign performance
records to their respective campaigns.

Performance submissions represent cumulative
campaign totals. The dashboard uses the latest
performance record to prevent double-counting.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Server health |
| GET | /api/campaigns | Retrieve campaigns |
| POST | /api/campaigns | Create campaign |
| GET | /api/campaigns/:id | Retrieve campaign |
| PUT | /api/campaigns/:id | Update campaign |
| POST | /api/campaigns/:id/metrics | Record performance |
| GET | /api/dashboard | Retrieve financial summary |

## Testing

The following eight test categories passed
during local application testing:

1. Financial calculation accuracy.
2. Campaign creation.
3. Campaign performance submission.
4. Campaign editing.
5. Empty required fields.
6. Invalid date validation.
7. Zero-cost and missing-record handling.
8. Database persistence after server restart.

A fresh installation initially encountered
SQLite dependency compatibility issues.

The application successfully launched in a
separate test folder after switching to
Node.js 24 LTS and better-sqlite3 12.4.1.

## Limitations

- Marketing information is entered manually.
- No external marketing platform integrations.
- No user authentication or multi-user management.
- Sales comparisons do not establish causation.
- Revenue-based ROI excludes operating costs.
- The application is a local academic prototype.

## Future Improvements

- Automated marketing platform integrations.
- User authentication.
- Advanced financial visualizations.
- Downloadable financial reports.
- Cloud deployment.


## Reproducing the Tests

### Clean Database Setup

Use a fresh copy of the GitHub repository.

1. Run npm ci.
2. Run node seed.js.
3. Run npm start.
4. Open http://localhost:3000.

The seed script creates two fictional campaigns.

### T1 - Initial Financial Calculation

Verify the initial dashboard displays:

- Marketing expenses: $150.00
- Attributed revenue: $860.00
- Revenue-based ROI: 473.33%
- Revenue per dollar: $5.73

### T2 - Campaign Creation and Performance

Create a campaign using:

- Name: Customer Referral Program
- Channel: Other
- Platform: Customer Referrals
- Start date: 2026-11-01
- End date: 2026-11-30

Record the following performance:

- Marketing expenses: $75.50
- Hours invested: 3
- Customer inquiries: 12
- Completed jobs: 5
- Attributed revenue: $300
- Digital clicks: Leave blank
- Previous sales: $400
- Current sales: $700

Expected updated dashboard:

- Campaigns: 3
- Expenses: $225.50
- Revenue: $1,160.00
- Overall ROI: 414.41%
- Revenue per dollar: $5.14

### T3 - Campaign Editing

Select Edit beside a campaign and change its name.
Save the changes. Verify that the updated name
appears without creating a duplicate campaign.

### T4 - Required Field Validation

Attempt to submit an empty campaign form.
The application should prevent submission.

### T5 - Invalid Date Validation

Enter a campaign with a start date of 2026-11-03
and an end date of 2026-11-02.

The application should reject the submission
and display an error message.

### T6 - Boundary Case

Temporarily record zero marketing expenses
for the referral campaign.

Zero expenses should be accepted, but ROI
and revenue per marketing dollar should
display N/A because division by zero is undefined.

Restore the original performance values afterward.

### T7 - Missing Record

Open the following URL:

http://localhost:3000/api/campaigns/999999

The API should return a campaign-not-found
error with HTTP status 404.

### T8 - Database Persistence

Stop the server using Ctrl+C.
Restart it using npm start.
Refresh the browser.

Verify that the saved campaigns and financial
results remain available.

Do not delete or reseed the database during
the persistence test.

