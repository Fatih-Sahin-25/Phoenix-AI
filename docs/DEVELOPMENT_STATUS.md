# Phase 2B — Sales Intelligence

GET /api/sales remains restricted to Pro and administrators. backend/sales_engine.py reads seven calendar dates ending today on the server. It uses stored timestamps without shop timezone conversion. Totals and average order value cover recorded EUR orders only. No orders on a date means unknown revenue. Missing orders cannot establish import completeness. Non-EUR orders or ambiguous demo sources suppress the summary.

Growth compares today so far with the previous six days’ daily average. It needs orders on every date and positive prior revenue. This partial-day comparison is not a forecast. Daily and period totals round independently. Rankings require matching line totals per order, or daily snapshot totals for synthetic demo orders. Unallocated charges can prevent a ranking. No order or snapshot is written. Historical comparisons over longer periods and per-shop isolation remain open.

# Phase 2B — Financial precision

In backend/finance_engine.py, sum each period's revenue and each cost category using decimal representations of stored values. Round each subtotal to EUR cents with ROUND_HALF_UP (ties away from zero). Sum rounded costs and subtract them from rounded revenue so the displayed totals reconcile. Calculate margin from those values only for positive revenue and round the percentage to two places. This is a provisional reporting convention. Source systems may round per transaction instead.

Storage remains Float and API responses remain numeric. This change cannot restore precision lost during ingestion. It does not implement tax, refund or FX accounting. Tests in tests/test_stability.py cover half cents, negative amounts, sub-cent accumulation and reconciliation.

# Phase 2A — Foundation & Stability

Local work based on main at b9a7f089a7fcdef9b6c18c6bc3e738009f5f9073. No schema migration or deployment. The legacy ZIP is not an active source dependency.

## Decisions

- Starter receives period, revenue, orders, profit, profit margin and total costs on Overview. Only Pro, admin and super_admin receive the detailed modules. This is a provisional entitlement boundary. Dashboard access does not confer tenant isolation.
- Analytics read product scores without persisting them. Growth compares two equally sized windows of recent snapshots, discarding the oldest extra observation. This assumes regular sampling. Insufficient history or a nonpositive baseline yields an unknown trend and scores. Zero price yields unknown margin. Existing score weights remain provisional.
- For every calendar day, product snapshots, operating costs and marketing must each have explicit coverage. Null or unconfirmed costs invalidate their totals and profit. Explicit zero is valid. Margin requires positive revenue. Coverage cannot prove all charges have been imported.
- Demo initialization rejects nonempty business tables with HTTP 409. It never repairs existing rows. The scheduler no longer seeds. Daily synthetic order totals reconcile with item snapshots. DEMO-prefixed product or order IDs keep the demo warning visible after the switch is disabled. Never mix real and synthetic data.
- Hardcoded market examples are limited to development demo mode and excluded from live opportunity signals. Elsewhere the API reports UNKNOWN. Sales now uses the seven-day aggregation described above.

## Verification and release gates

Run the regression suite and build in README.md. For UI checks use disposable Starter, Pro and super admin accounts. Check that Starter requests only the dashboard after login, that Pro can open all analysis pages and that only an eligible super admin sees the seed action. Verify a second seed cannot change costs.

Before any customer onboarding, implement and test organization and shop isolation, review secrets, deployment persistence, backups and authorization. A migration requires approval. Longer sales periods, currency conversion, taxes, refunds, monetary precision, historical reporting, strategy contracts and live providers remain open. No external market or AI provider is active.

## Phoenix Intelligence Engine V1

The dashboard and daily report expose an intelligence object with a version, source, finance period, read-only flag and ordered signals. Starter receives financial signals based on the summary only. The dashboard shows the first five. Reports list all recommendations and include the first five in the text summary. No language model or external data provider participates.

backend/intelligence.py is the rule source. Priorities are provisional review order, not probabilities or estimates of financial impact. Loss or unsupported currencies rank at 100, nonpositive stock at 95, missing cost coverage at 90, low unit margin at 85, low inventory at 70, incomplete product information at 55, growth at 35 and positive profitability at 20. Ties use rule and product ID. Identical rule IDs collapse within an analysis. No cross-session notification state is stored.

Thresholds retain the original UI cutoffs. Stock at or below 10 units and unit margin below 15 percent block positive growth advice. Growth must exceed 10 percent. A positive result with margin at least 20 percent can trigger a finance highlight. These rules use rounded engine outputs. Product comparisons use the latest available equal snapshot windows, independent of the financial period. Irregular sampling and missing costs limit interpretation. Orders outside EUR suppress revenue and profit until currency conversion is available. The score formulas remain unchanged.

Business data is still global. Use isolated synthetic data only. V1 does not resolve tenant isolation, consent, forecasts or historical point-in-time reporting.
