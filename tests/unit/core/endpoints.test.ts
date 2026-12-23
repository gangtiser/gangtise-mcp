import { describe, expect, it } from "vitest"
import { ENDPOINTS } from "../../../src/core/endpoints.js"

// Billing-protection contract (synced from gangtise-openapi-cli v0.26/v0.27,
// probed 2026-07-11): these endpoints bill per call with no cache-hit exemption,
// so a transport-level replay re-bills. The exact-set assertions make adding or
// removing an annotation a deliberate, reviewed act — not silent drift.
//
// Deliberately ABSENT despite being billed (reviewed 2026-07-11, keep CLI parity):
// - insight.qa.list (0.1/row): per-ROW billed — a failed response has no rows and
//   is not billed (upstream probe), and it's paginated, so no-replay would turn
//   self-healing transient page failures into _partial results for zero benefit.
// - insight.report-image.download (0.1/image): accepted residual risk, NOT proof
//   that a replay can't double-bill — upstream keeps no-replay on the downloads
//   whose billing was probed non-idempotent (summary / foreign-report /
//   my-conference), other downloads keep default retry, and at 0.1/image the
//   worst-case double-bill is negligible next to retry reliability.
const NO_REPLAY_KEYS = [
  "ai.knowledge-batch",
  "ai.one-pager",
  "ai.marginal-change",
  "ai.investment-logic",
  "ai.peer-comparison",
  "ai.earnings-review.get-id",
  "ai.theme-tracking",
  "ai.research-outline",
  "ai.hot-topic",
  // 专家情报 20 积分/条、满页 1000：重发一页即把已交付的行再计一次，与热点话题同理（同 CLI）。
  "ai.expert-intel.list",
  "ai.management-discuss-announcement",
  "ai.management-discuss-earnings-call",
  // 管理层情绪逐条问答 10/次；两个情绪列表按条计费、满页 500，留默认重试。
  "ai.management-sentiment-detail",
  "ai.viewpoint-debate.get-id",
  "alternative.concept-info",
  "alternative.concept-securities",
  "insight.summary.download",
  // Price not published (the 2026-08-07 spec states only an entitlement), so it
  // is treated as its insight.summary.download sibling: if it does meter, a 5xx
  // replay double-bills, and being wrong costs only one retry.
  "insight.pamirs-summary.download",
  "insight.foreign-report.download",
  "vault.my-conference.download",
  // 按行计费且单次行数无可靠上界（盈利预测随区间增长；个股看点单次最多 6000 只 × 1 积分）。
  "fundamental.earning-forecast",
  "ai.stock-summary.list",
  // 观点带正文的列表与按 ID 取正文：30 积分/条。题材完整画像：500 积分/次。
  "insight.opinion.list-with-content",
  "insight.opinion.detail",
  "insight.foreign-opinion.list-with-content",
  "insight.foreign-opinion.detail",
  // 海外观点按 ID 取正文：10 积分/条，一批最多 20 条。
  "insight.overseas-opinion.detail",
  "alternative.concept-info-full",
  "alternative.concept-securities-full",
  // 债券整族按次（或按条 / 债券 / 发行人）计费。
  "bond.basic-info",
  "bond.issuer-info",
  "bond.daily-quote",
  "bond.valuation",
  "bond.cash-flow",
  "bond.announcement",
  "bond.issuance-detail",
  "bond.rating-overview",
  "bond.rating-change",
  "bond.issuer-rating-change",
  "bond.issuance-plan",
  "bond.exercise-notice",
  "bond.default-list",
  // 基金整族按次计费。
  "fund.basic-info",
  "fund.nav",
  "fund.fee-rate",
  "fund.manager-info",
  "fund.manager-history",
  "fund.asset-allocation",
  "fund.asset-size",
  "fund.holder-structure",
  "fund.top10-holders",
  "fund.stock-portfolio",
  "fund.industry-allocation",
  "fund.bond-portfolio",
  "fund.bond-type-allocation",
  "fund.fund-portfolio",
  "fund.fund-type-allocation",
  "fund.etf-pcf-header",
  "fund.etf-pcf-components",
  "fund.etf-share-change",
  "fund.strategy-operation",
  // 按条计费的会议线索、按次计费的联网搜索。
  "insight.highlight.list",
  "tool.web-search",
  // 文件解析：提交即按页计费。
  "tool.file-parse.submit",
  // 以下几条与计费无关。池名不允许重复，重发一个其实已经建成的创建请求会撞上 230006，
  // 把一次成功报成失败。
  "vault.stock-pool.create",
  // 云盘允许同名：上传 / 新建 / 复制重发就多一份；删除重发会报「文件不存在」。
  "vault.drive.upload",
  "vault.drive.create-folder",
  "vault.drive.copy",
  "vault.drive.delete-file",
  "vault.drive.delete-folder",
  // 笔记没有防重：重发一个其实已经落库的新增就是第二条笔记。
  "vault.stock-note.add",
].sort()

const NO_999999_KEYS = ["indicator.search", "indicator.cross-section", "indicator.time-series", "indicator.screener"].sort()

// Synchronous AI generation regularly outlives the default 30s request timeout;
// aborting bills the orphaned generation anyway, so these carry a 120s floor.
// ai.stock-summary.list 不是生成类，但它不重放、大批量又会跑过 30s，同样给足下限。
const SLOW_AI_KEYS = [
  "ai.stock-summary.list",
  "ai.one-pager",
  "ai.marginal-change",
  "ai.investment-logic",
  "ai.peer-comparison",
  "ai.theme-tracking",
  "ai.research-outline",
  "fund.strategy-operation",
  "ai.management-discuss-announcement",
  "ai.management-discuss-earnings-call",
].sort()

describe("ENDPOINTS retry/timeout annotations", () => {
  it("marks exactly the replay-unsafe endpoints as no-replay", () => {
    const annotated = Object.values(ENDPOINTS)
      .filter((e) => e.retry === "no-replay")
      .map((e) => e.key)
      .sort()
    expect(annotated).toEqual(NO_REPLAY_KEYS)
  })

  // 逐条失败藏在 `000000` 成功信封里，判据挂在端点上、由 client.call 统一执行。
  // 漏标就等于把一次部分失败当成全部成功返回，所以加删都必须是一次被看见的改动。
  it("marks exactly the per-item batch writes as itemFailures", () => {
    const annotated = Object.values(ENDPOINTS).filter((e) => e.itemFailures).map((e) => e.key).sort()
    expect(annotated).toEqual([
      "vault.drive.copy",
      "vault.drive.delete-file",
      "vault.drive.move-file",
      "vault.stock-note.delete",
      "vault.stock-pool.add-stock",
      "vault.stock-pool.delete",
      "vault.stock-pool.remove-stock",
    ])
  })

  // 🔴 标记只在 `requestJson` 那条路径末尾生效：`call` 对 download 与分页端点**提前
  // return**，标了也不会被执行。而这正是该字段要防的那类「标了就以为完事」——将来标在
  // 一个分页端点上会静默失效，上面那条「哪几个端点标了」的断言照样绿。
  it("keeps every itemFailures endpoint on the path where the flag actually runs", () => {
    for (const e of Object.values(ENDPOINTS).filter((x) => x.itemFailures)) {
      expect(e.kind, `${e.key}: download 端点走的是另一条 return，itemFailures 不会执行`).toBe("json")
      expect(e.pagination?.mode, `${e.key}: 分页端点走的是另一条 return，itemFailures 不会执行`).not.toBe("offset")
    }
  })

  // 同理：零行错误码在 `client.call` 的单次 JSON 路径上收成空表，offset 分页与下载走的是别的 return。
  it("keeps every emptyCodes endpoint on the path where the codes are read", () => {
    for (const e of Object.values(ENDPOINTS).filter((x) => x.emptyCodes)) {
      expect(e.kind, `${e.key}: download 端点不读 emptyCodes`).toBe("json")
      expect(e.pagination?.mode, `${e.key}: offset 分页不读 emptyCodes`).not.toBe("offset")
    }
  })

  it("marks exactly the irreversible endpoints as destructive", () => {
    const annotated = Object.values(ENDPOINTS).filter((e) => e.destructive).map((e) => e.key).sort()
    expect(annotated).toEqual(["vault.drive.delete-file", "vault.drive.delete-folder", "vault.stock-note.delete", "vault.stock-pool.delete"])
    // 文案由端点给：网关是通用的，共享一句话会在第二个不可逆端点出现时指名股票池。
    for (const key of annotated) {
      expect(ENDPOINTS[key].destructive!.warning.length, `${key} 的后果说明是空的`).toBeGreaterThan(10)
    }
  })

  it("marks exactly the EDE indicator endpoints as no-999999", () => {
    const annotated = Object.values(ENDPOINTS)
      .filter((e) => e.retry === "no-999999")
      .map((e) => e.key)
      .sort()
    expect(annotated).toEqual(NO_999999_KEYS)
  })

  it("gives exactly the synchronous AI generation endpoints a 120s timeout floor", () => {
    const annotated = Object.values(ENDPOINTS)
      .filter((e) => e.timeoutMs != null)
      .map((e) => e.key)
      .sort()
    // 云盘上传与文件解析提交另有 5 分钟下限：100MB 的文件传几分钟是常态，默认 30 秒会把传到一半的请求掐掉。
    expect(annotated).toEqual([...SLOW_AI_KEYS, "tool.file-parse.submit", "vault.drive.upload"].sort())
    for (const endpoint of Object.values(ENDPOINTS)) {
      if (endpoint.timeoutMs != null) expect(endpoint.timeoutMs).toBeGreaterThanOrEqual(120_000)
    }
  })
})

// 计费与重放的对应关系（只看 fixed 且 price > 0）：
// ① 按次 / 按页计费的必须 no-replay——重放一次就再计一次费；
// ② 按行 / 按文件计费、一次请求最坏能计超过 3000 积分的也必须 no-replay；低于这条线，
//    重放一页或一个文件的代价小于放弃自动重试的代价；
// ③ 按行计费又不分页的必须声明 maxUnits，否则②算不出最坏值。
// 写操作的重放风险与计费无关（vault.stock-pool.create 免费却 no-replay），由上面的精确集合钉。
const NO_REPLAY_ABOVE_CREDITS = 3000

describe("ENDPOINTS billing guards", () => {
  const priced = Object.values(ENDPOINTS).flatMap((e) =>
    e.billing?.kind === "fixed" && e.billing.price > 0 ? [{ endpoint: e, billing: e.billing }] : [],
  )

  it("declares billing on every OpenAPI endpoint", () => {
    const LOCAL_OR_AUTH = new Set(["auth.login", "lookup.broker-orgs.list", "lookup.meeting-orgs.list"])
    const missing = Object.values(ENDPOINTS).filter((e) => !LOCAL_OR_AUTH.has(e.key) && !e.billing).map((e) => e.key)
    expect(missing, "端点缺 billing：标签会显示「单价以平台计费为准」").toEqual([])
    for (const e of Object.values(ENDPOINTS)) expect(e.billing?.kind, `${e.key}：local 只用在工具上`).not.toBe("local")
  })

  it("① per-call and per-page billed endpoints never replay", () => {
    for (const { endpoint, billing } of priced) {
      if (billing.per === "call" || billing.per === "page") expect(endpoint.retry, `${endpoint.key}`).toBe("no-replay")
    }
  })

  it("② per-row and per-document endpoints that can bill over 3000 in one request never replay", () => {
    for (const { endpoint, billing } of priced) {
      if (billing.per !== "row" && billing.per !== "document") continue
      const pageSize = endpoint.pagination && "maxPageSize" in endpoint.pagination ? endpoint.pagination.maxPageSize : undefined
      const worst = (pageSize ?? billing.maxUnits ?? 1) * billing.price
      if (worst > NO_REPLAY_ABOVE_CREDITS) expect(endpoint.retry, `${endpoint.key}：单次最坏 ${worst} 积分`).toBe("no-replay")
    }
    // 两条边界钉住阈值本身：个股看点 6000×1 必须不重放，线索 500×5 = 2500 留默认重试。
    expect(ENDPOINTS["ai.stock-summary.list"].retry).toBe("no-replay")
    expect(ENDPOINTS["ai.security-clue.list"].retry).toBeUndefined()
  })

  it("③ per-row billed endpoints without pagination declare maxUnits", () => {
    for (const { endpoint, billing } of priced) {
      if (billing.per === "row" && !endpoint.pagination) expect(billing.maxUnits, `${endpoint.key}`).toBeDefined()
    }
  })
})
