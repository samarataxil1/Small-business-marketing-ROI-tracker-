
// ==========================================
// 1. GLOBAL VARIABLES AND HELPERS
// ==========================================

let campaigns = [];

const $ = id => document.getElementById(id);

function formatMoney(value) {
    if (value === null || value === undefined) {
        return 'N/A';
    }

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(value);
}

function formatPercent(value) {
    return value === null || value === undefined
        ? 'N/A'
        : Number(value).toFixed(2) + '%';
}

function showMessage(message, type = 'success') {
    const element = $('message');

    element.textContent = message;
    element.className = type;

    element.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
    });
}

// ==========================================
// 2. API CONNECTION
// ==========================================

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || 'Request failed.'
        );
    }

    return data;
}

// ==========================================
// 3. LOAD FINANCIAL DASHBOARD
// ==========================================

async function loadDashboard() {
    const data = await apiRequest('/api/dashboard');

    $('total-cost').textContent =
        formatMoney(data.total_marketing_cost);

    $('total-revenue').textContent =
        formatMoney(data.total_attributed_revenue);

    $('overall-roi').textContent =
        formatPercent(data.overall_roi);

    $('revenue-per-dollar').textContent =
        formatMoney(data.revenue_per_dollar);

    $('total-campaigns').textContent =
        data.total_campaigns;

    $('total-hours').textContent =
        data.total_hours;

    $('total-inquiries').textContent =
        data.total_inquiries;

    $('total-jobs').textContent =
        data.total_completed_jobs;

    campaigns = data.campaigns;

    renderCampaignTable();
    populateCampaignSelect();
}

// ==========================================
// 4. DISPLAY CAMPAIGN COMPARISON TABLE
// ==========================================

function renderCampaignTable() {
    const table = $('campaign-table');

    table.replaceChildren();

    if (campaigns.length === 0) {
        const row = table.insertRow();
        const cell = row.insertCell();

        cell.colSpan = 9;
        cell.textContent =
            'No campaigns yet. Create your first campaign below.';

        return;
    }

    campaigns.forEach(campaign => {
        const row = table.insertRow();

        const hasMetrics =
            campaign.metrics_id !== null;

        const values = [
            campaign.name,
            campaign.channel,

            hasMetrics
                ? formatMoney(campaign.marketing_cost)
                : 'N/A',

            hasMetrics
                ? formatMoney(campaign.attributed_revenue)
                : 'N/A',

            formatPercent(campaign.roi),

            formatMoney(campaign.revenue_per_dollar),

            formatMoney(campaign.cost_per_job),

            formatPercent(campaign.sales_change_percent)
        ];

        values.forEach((value, index) => {
            const cell = row.insertCell();

            cell.textContent = value;

            if (index === 4 && campaign.roi !== null) {
                cell.className =
                    campaign.roi >= 0
                        ? 'positive'
                        : 'negative';
            }
        });

        const actionCell = row.insertCell();

        const editButton =
            document.createElement('button');

        editButton.textContent = 'Edit';
        editButton.className = 'edit-button';
        editButton.type = 'button';

        editButton.addEventListener('click', () => {
            editCampaign(campaign.id);
        });

        actionCell.appendChild(editButton);
    });
}

// ==========================================
// 5. POPULATE CAMPAIGN DROPDOWN
// ==========================================

function populateCampaignSelect() {
    const select = $('campaign-select');
    const selectedId = select.value;

    select.replaceChildren();

    const placeholder =
        document.createElement('option');

    placeholder.value = '';
    placeholder.textContent = 'Choose a campaign';

    select.appendChild(placeholder);

    campaigns.forEach(campaign => {
        const option =
            document.createElement('option');

        option.value = campaign.id;
        option.textContent =
            campaign.name + ' — ' + campaign.channel;

        select.appendChild(option);
    });

    if (campaigns.some(c =>
        String(c.id) === selectedId
    )) {
        select.value = selectedId;
    }
}

// ==========================================
// 6. CREATE OR UPDATE CAMPAIGN
// ==========================================

$('campaign-form').addEventListener(
    'submit',
    async event => {

        event.preventDefault();

        const button = $('save-campaign');
        button.disabled = true;

        const editId = $('edit-id').value;

        const campaign = {
            name: $('name').value.trim(),
            channel: $('channel').value,
            platform: $('platform').value.trim(),
            start_date: $('start-date').value,
            end_date: $('end-date').value
        };

        try {
            await apiRequest(
                editId
                    ? `/api/campaigns/${editId}`
                    : '/api/campaigns',
                {
                    method: editId ? 'PUT' : 'POST',
                    body: JSON.stringify(campaign)
                }
            );

            resetCampaignForm();

            showMessage(
                editId
                    ? 'Campaign updated successfully.'
                    : 'Campaign created successfully.'
            );

            await loadDashboard();

        } catch (error) {
            showMessage(error.message, 'error');

        } finally {
            button.disabled = false;
        }
    }
);

// ==========================================
// 7. EDIT EXISTING CAMPAIGN
// ==========================================

function editCampaign(id) {
    const campaign = campaigns.find(
        item => item.id === id
    );

    if (!campaign) {
        showMessage('Campaign not found.', 'error');
        return;
    }

    $('edit-id').value = campaign.id;
    $('name').value = campaign.name;
    $('channel').value = campaign.channel;
    $('platform').value = campaign.platform;
    $('start-date').value = campaign.start_date;
    $('end-date').value = campaign.end_date;

    $('campaign-form-title').textContent =
        'Edit Campaign';

    $('save-campaign').textContent =
        'Update Campaign';

    $('cancel-edit').hidden = false;

    $('campaign-section').scrollIntoView({
        behavior: 'smooth'
    });
}

function resetCampaignForm() {
    $('campaign-form').reset();
    $('edit-id').value = '';

    $('campaign-form-title').textContent =
        'Create a Campaign';

    $('save-campaign').textContent =
        'Save Campaign';

    $('cancel-edit').hidden = true;
}

$('cancel-edit').addEventListener(
    'click',
    resetCampaignForm
);

// ==========================================
// 8. LOAD EXISTING PERFORMANCE DATA
// ==========================================

$('campaign-select').addEventListener(
    'change',
    () => {
        const selectedId =
            $('campaign-select').value;

        const campaign = campaigns.find(
            item => String(item.id) === selectedId
        );

        const fields = {
            'marketing-cost': 'marketing_cost',
            'hours-spent': 'hours_spent',
            'inquiries': 'inquiries',
            'completed-jobs': 'completed_jobs',
            'attributed-revenue': 'attributed_revenue',
            'clicks': 'clicks',
            'previous-sales': 'previous_sales',
            'current-sales': 'current_sales'
        };

        Object.entries(fields).forEach(
            ([inputId, property]) => {

                $(inputId).value =
                    campaign && campaign.metrics_id !== null
                        ? campaign[property] ?? ''
                        : '';
            }
        );
    }
);

// ==========================================
// 9. SAVE CAMPAIGN PERFORMANCE
// ==========================================

$('metrics-form').addEventListener(
    'submit',
    async event => {

        event.preventDefault();

        const button = event.currentTarget
            .querySelector('button[type="submit"]');

        button.disabled = true;

        const campaignId =
            $('campaign-select').value;

        const metrics = {
            marketing_cost:
                $('marketing-cost').value,

            hours_spent:
                $('hours-spent').value,

            inquiries:
                $('inquiries').value,

            completed_jobs:
                $('completed-jobs').value,

            attributed_revenue:
                $('attributed-revenue').value,

            clicks:
                $('clicks').value === ''
                    ? null
                    : $('clicks').value,

            previous_sales:
                $('previous-sales').value,

            current_sales:
                $('current-sales').value
        };

        try {
            await apiRequest(
                `/api/campaigns/${campaignId}/metrics`,
                {
                    method: 'POST',
                    body: JSON.stringify(metrics)
                }
            );

            $('metrics-form').reset();

            showMessage(
                'Performance saved successfully. Dashboard updated.'
            );

            await loadDashboard();

        } catch (error) {
            showMessage(error.message, 'error');

        } finally {
            button.disabled = false;
        }
    }
);

// ==========================================
// 10. INITIALIZE APPLICATION
// ==========================================

loadDashboard().catch(error => {
    showMessage(
        'Unable to load dashboard: ' + error.message,
        'error'
    );
});
