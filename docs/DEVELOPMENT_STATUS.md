# Phases 4–8 — Integrated prototype

Baseline 4463c578fe9e8556c6971c03c573b4ea427c6563. No new dependencies or database migrations. Keep the existing synthetic-only release gate. The database is shared, so plan checks and the memory file's owner check cannot isolate organizations.

## Integration contract

- POST /api/analysis accepts a transient Context for Pro and administrators. POST /api/scenario validates a hypothetical EUR period for the same roles. Both routes are read-only. The client sends a structured body so preferences do not appear in query strings. Do not log bodies. Abort stale requests on session and filter changes.
- Workspace.tsx keeps one review across detail pages, separate from the existing Overview, current-day Finance and Reports, seven-day Sales and V1 product cards. New analysis is loaded only on detail pages. The local world atlas is included in the bundle. No new external service is contacted.
- The backend uses stored server calendar dates. Current day, Monday-based week, month or year to date is paired with the same elapsed days in the preceding period, capped by its last date. Closed periods use the entire previous periods. Rolling 7, 30 and 90 days support both modes. Trend alerts require completed windows of equal length. Comparisons across unequal periods or an open day are provisional. A day without orders is not verified zero activity.

## 4 · Product and inventory intelligence

ProductSnapshot is the source for unit, revenue and direct cost histories. Require one observation on every selected day for product totals. Contribution equals snapshot revenue less product costs, before operating expenses. It is not net profit. Snapshot amounts and costs lack currency metadata. Use EUR-only synthetic datasets. Non-EUR period orders suppress period product amounts. Current capital uses current quantity times known unit cost. Less than three days of supply or more than 60 days prompts review. The daily rate uses six closed days. Demand is estimated from 14 complete days, divided by two for the following week.

V2 is a separate current screening score. For six complete days split into two three-day windows, sum these contributions rounded to one decimal each.

- 35 points for gross margin divided by 50%, capped between zero and one.
- 20 points for 0.5 plus relative unit growth, capped between zero and one.
- 15 points for share of recent days with sales.
- 15 points divided by one plus the population coefficient of variation of recent units.
- 15 points times the minimum of one, coverage divided by seven and 60 divided by coverage. Zero stock or no demand yields zero coverage points.

Require positive baseline units, positive revenue, recorded costs and nonnegative stock. Historical V2 reconstruction uses the last recorded inventory on each closed date and never carries today's inventory backward. No chart is invented if stock history is absent. Existing scores, signals and Overview continue using V1. Inventory defaults and missing product currency remain limitations.

## 5 · Sales and finance

Finance uses the shared Decimal helpers and requires explicit cost coverage. Order totals are taken as recorded. Imported taxes, returns, gross-to-net semantics and currency conversion are unresolved. The separate scenario asks for gross sales, discounts, refunds, included tax, goods, shipping and returns, fees, marketing, fixed cost, opening cash, receipts and payments. Require all values, even explicit zeros. Net sales subtract discounts, refunds and included tax. Contribution subtracts variable costs including marketing. Break-even sales equal fixed cost times net sales divided by positive contribution for positive net sales. Closing cash adds receipts and subtracts payments. No cash balance is inferred from profit.

Revenue forecasts repeat the last 14 complete days' mean for seven days, assuming stable conditions. Flag at least 30% deviation from the preceding 13-day median on the latest complete day. Each weekday average requires two or more observations without gaps. These are exploratory baselines. No validated seasonal or causal model is deployed.

## 6 · Market intelligence

Recorded destinations come only from orders. Country comparisons use recorded regional amounts and may be partial. Rank product units only when all order lines reconcile per order. An unknown destination is kept separate. Name matching for map highlighting is partial. Unmatched destinations remain in the table. The old synthetic examples are separate. No live external demand, competition or market size provider is enabled.

The expansion calculator uses manually sourced assumptions and is ephemeral. Subtract the monthly alternative return from monthly benefit. For positive excess benefit, annualize it as a percentage of capital and cap at 100 for a 40% weight. Demand, inverse risk and evidence certainty each weigh 20%. Nonpositive excess benefit scores zero. Payback is capital divided by positive monthly excess benefit. No actual investment is executed.

## 7 · Strategy and reports

Rank review cards by urgency with a five-point goal adjustment. Include evidence, action, benefit, risk and an alternative. Advice is unpriced unless explicitly modeled. Save up to 100 decisions by category and record user-assessed outcomes. Reports are generated on demand with evidence from the selected period, clearly separated from today's stock and the legacy daily view. Export as text or use browser print. Scheduled delivery and persistent archives remain disabled.

## 8 · Local decision engine and memory

backend/advisor.py separates deterministic facts from narration. The local Narrator receives dates, profit and a controlled goal. It never needs a provider key. Ask Phoenix uses fixed questions. There is no generative model call. Teach Phoenix supplies a goal, risk preference, capital ceiling and target margin. The newest saved evaluated decision per category can flag a previous failure or prompt a comparison with an earlier success. A claimed success is not proof of effectiveness.

The browser holds the strategy library in memory until reload or logout. Export and restore a private JSON file or text for continuity. Imports require matching numeric account ID, version, bounded records, allowed categories and explicit confirmation. They are unencrypted and not authenticated. Free text is rendered as text and never sent to the server by the advisor. Never paste secrets. No shared server-side memory, paid model, unattended jobs or production use until reviewed and separately approved.

## Verification

Run the README tests and frontend build on an isolated copy. Exercise all periods, missing data, roles, product comparison, country reconciliation, scenario arithmetic, report export, memory transfer and failed import. Check that Starter does not call either new endpoint. Test larger datasets and pagination before production. Existing synthetic demo data spans seven days and lacks order-item and inventory histories.

# Phase 3 — Overview and decision support

GET /api/dashboard now also includes overview.version, daily records for 91 dates and six windows. The existing finance, intelligence and daily report contracts still refer to the current day. Overview V2 combines period-specific financial signals with current product signals. Product windows and inventory are independent of the financial filter. Starter receives financial summaries and generic cost gaps only. Detailed financial gap categories and product details require Pro or administrator access. No customer data is authorized. The shared database still lacks tenant isolation.

## Intervals and data quality

- The default is seven calendar days through today. Select 7, 30 or 90 days and optionally end yesterday. Server dates are used without merchant timezone conversion. The previous window has the same length and ends immediately before the selected one. Four additional projection queries read up to 181 calendar dates for all filters. Row volume still scales with transaction count. The browser switches periods locally.
- A day without order records has unknown revenue and count in Overview. Zero amounts on recorded orders are valid. Non-EUR orders suppress money aggregation for the affected period. Daily profit requires daily order evidence plus the Finance coverage checks. More than one snapshot per product per date blocks Overview cost totals and profit. Period and daily totals round independently. Daily checks cannot prove import completeness or the accuracy of source amounts.
- Revenue, orders and total cost changes are percentages with positive baselines. Profit changes are absolute EUR differences, including across zero. Margin changes are percentage points. Gaps remain unknown. The chart leaves gaps in the series and provides a daily table and keyboard controls.

## Provisional Business Health Score

A financial screening indicator using a maximum of 100 points. Sum the following components rounded to one decimal each. Margin contributes 50 times the period margin divided by 20 percent, clipped to 0–50. Profitable days contribute 30 times the share of days with positive recorded profit. Revenue stability contributes 20 divided by one plus the daily population standard deviation divided by mean revenue. Require every day to pass checks, no negative sales days and positive period revenue. The score for an open day is provisional. No liquidity, debt, tax, investment probability or external market data is inferred.

## Signals V2 and verification

Overview ranks loss (100), missing profit evidence (90), margin decline of at least five points (85), revenue decline of at least 15 percent (80), profitable revenue growth of at least 15 percent without margin erosion (40) and positive operating margin of at least 20 percent (20). Directional comparisons only trigger for closed windows. Product alerts keep their own V1 priorities. Recommendations are for human review and never execute actions. No LLM, migration or new dependency is required.

Run python -m unittest discover -s tests -v with disposable SQLite and npm run build in frontend. Check all six windows, a zero baseline, a loss, mixed currencies, incomplete records, signal filters, source labels and Starter restrictions. Seven synthetic demo days support the default window only. Longer windows must not fabricate earlier values. Use the existing synthetic-only release gates below.

# Phase 2 — Integration and release checklist

This revision targets a single synthetic sandbox. The phase includes tenant design only. It does not authorize production use, database migrations, paid calls, Git pushes, or automatic business actions.

## Signals and product details

- Unit sales falling by at least 20% between two complete three-day windows trigger a review at priority 75. A decline is not proof of weaker demand.
- Below three days of stock at the latest three-day average, priority 80 prompts a lead-time review. The existing absolute low-stock rule takes precedence so the same product gets only one stock warning. No positive growth alert on incomplete records or when a scale check fails.
- Score details show retained observation dates, three previous and three recent daily unit counts, weights and point values. Days of stock are an estimate. A missing recent rate yields unknown coverage. Rules are provisional. Customer validation and category calibration remain open.
- The strategies endpoint returns three static review templates. It does not persist decisions or expose a shared mutable strategy library. The product screen keeps the existing visual language with expandable details. Narrow screens use wrapping navigation and local table scrolling.

## Tenant isolation design for Phase 9

Current User roles and plans only control features. Shop is not an ownership boundary. Business queries still read a shared dataset. Never onboard two businesses or connect customer stores in this version.

1. Introduce Organization and Membership(user_id, organization_id, role, active). Resolve authenticated membership on the server for each request. Require an active shop belonging to that organization. Reject missing or ambiguous scope. Never infer ownership from a plan, domain, email or request parameter.
2. Require organization_id on Shop and shop_id on Product, Order, MarketingMetric, Cost, ProductScore, Recommendation, DailyReport and all snapshots. Constrain external IDs by shop. Use composite foreign keys on OrderItem to enforce that order and product share its shop. Constrain all child records similarly. Store shop credentials separately and encrypt them.
3. Require a verified scope in repositories before reading or aggregating finance, sales, product or report data. Scope signals, strategy state, exports, caches, queues, background jobs and audit records. Deny cross-shop object references without revealing existence. No implicit admin bypass. Require explicit, time-limited, audited support grants. Consider PostgreSQL row-level security as defense in depth.
4. Only after migration approval, rehearse a backup and restore, assign ownership using an audited mapping, quarantine uncertain rows, validate counts and totals per shop, then enforce constraints. Never assign historical rows to the first user automatically. Stop rollout on mismatches and recover from the verified backup.
5. Release gate with two synthetic organizations, multiple shops, shared external IDs and revoked memberships. Prove that list, detail, aggregation, import, reports, cache, jobs and export never cross boundaries. Test missing scope, wrong shop, stale sessions and admin grants. These isolation checks remain future work.

## Acceptance checks

Follow README.md in an isolated environment. Run python -m unittest discover -s tests -v and npm run build in frontend. Confirm Starter sees only Overview and cannot call detailed analytics. With synthetic Pro data, inspect score disclosure, missing inputs, signals, product search, sales totals and report parity. Only a permitted development super admin can seed an empty sandbox. Check narrow viewports and keyboard navigation. Deployment and authenticated production behavior require separate verification.

# Phase 2B — Phoenix Score V1

backend/product_engine.py computes an internal 0–100 screening score. It uses six completed server calendar days, exactly one daily snapshot per product per day. Compare the last three with the first three. Today's partial data is excluded from scoring. With shorter histories a descriptive trend may include today but both scores stay unavailable. A missing or invalid unit margin, negative inventory, duplicated or missing days, negative units or a nonpositive baseline also prevent scoring. Inventory defaults to zero in the existing model, so missing inventory must be distinguished upstream.

| Component | Weight | Calculation clipped to 0–100 |
| --- | ---: | --- |
| Unit margin | 35% | Twice the percentage margin before shipping, ads and overhead |
| Growth | 25% | 50 plus the percentage change in units |
| Demand frequency | 15% | Percentage of recent days with positive unit sales |
| Stability | 15% | 100 divided by one plus the population coefficient of variation in recent daily units |
| Stock coverage | 10% | 100 times inventory divided by seven times average recent daily units |

Stability and stock coverage are zero for no recent sales. The weighted mean uses unrounded inputs and rounds once to one decimal. ScoreWeights accepts nonnegative integer percentages totaling 100. The provisional emphasis on unit margin and growth limits the effect of inventory alone. Demand and stability share a short sample and are correlated. No external market potential, category benchmarks, net profitability or calibrated probability is implied.

SCALE requires at least 70 points, at least 15% unit margin, more than 10 units in stock, at least three days of coverage and growth above 10%. Below 45 points the legacy status is STOP / REPLACE. Other products remain WATCH. All labels require human review. The separate investment formula retains its provisional 60/40 growth and margin weights for eligible products. Reports still rank by investment score. Product API rows include score_details with dates, components, weights, unavailable_reasons and scale_blockers. Products shows the component scores, dates, weights, unit volumes, days of stock and review blockers. Tests live in tests/test_phoenix_score.py.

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
- Analytics read product scores without persisting them. See Phoenix Score V1 for the current snapshot windows. Insufficient history or a nonpositive baseline yields an unknown trend and scores. Zero price yields unknown margin. Existing score weights remain provisional.
- For every calendar day, product snapshots, operating costs and marketing must each have explicit coverage. Null or unconfirmed costs invalidate their totals and profit. Explicit zero is valid. Margin requires positive revenue. Coverage cannot prove all charges have been imported.
- Demo initialization rejects nonempty business tables with HTTP 409. It never repairs existing rows. The scheduler no longer seeds. Daily synthetic order totals reconcile with item snapshots. DEMO-prefixed product or order IDs keep the demo warning visible after the switch is disabled. Never mix real and synthetic data.
- Hardcoded market examples are limited to development demo mode and excluded from live opportunity signals. Elsewhere the API reports UNKNOWN. Sales now uses the seven-day aggregation described above.

## Verification and release gates

Run the regression suite and build in README.md. For UI checks use disposable Starter, Pro and super admin accounts. Check that Starter requests only the dashboard after login, that Pro can open all analysis pages and that only an eligible super admin sees the seed action. Verify a second seed cannot change costs.

Before any customer onboarding, implement and test organization and shop isolation, review secrets, deployment persistence, backups and authorization. A migration requires approval. Longer sales periods, currency conversion, taxes, refunds, monetary precision, historical reporting, strategy contracts and live providers remain open. No external market or AI provider is active.

## Phoenix Intelligence Engine V1

The dashboard and daily report expose an intelligence object with a version, source, finance period, read-only flag and ordered signals. Starter receives financial signals based on the summary only. The dashboard shows the first five. Reports list all recommendations and include the first five in the text summary. No language model or external data provider participates.

backend/intelligence.py is the rule source. Priorities are provisional review order, not probabilities or estimates of financial impact. Loss or unsupported currencies rank at 100, nonpositive stock at 95, missing cost coverage at 90, low unit margin at 85, low inventory at 70, incomplete product information at 55, growth at 35 and positive profitability at 20. Ties use rule and product ID. Identical rule IDs collapse within an analysis. No cross-session notification state is stored.

Thresholds retain the original UI cutoffs. Stock at or below 10 units and unit margin below 15 percent block positive growth advice. Growth must exceed 10 percent. A positive result with margin at least 20 percent can trigger a finance highlight. Signals use the reported percentages and also respect the raw score blockers. Product comparisons use the latest available equal snapshot windows, independent of the financial period. Irregular sampling and missing costs limit interpretation. Orders outside EUR suppress revenue and profit until currency conversion is available. Phoenix Score V1 supersedes the earlier product formula.

Business data is still global. Use isolated synthetic data only. V1 does not resolve tenant isolation, consent, forecasts or historical point-in-time reporting.
