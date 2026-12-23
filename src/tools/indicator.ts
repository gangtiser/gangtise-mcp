import { z } from "zod"
import type { GangtiseClient } from "../core/client.js"
import { assertDateOrder, defineTool, type FamilyModule } from "../mcp/define.js"
import { buildToolContent } from "../core/present.js"
import { contentResult } from "../mcp/handler.js"
import { normalizeRows } from "../core/normalize.js"
import { markPartial, type PartialReason } from "../core/partial.js"
import { estimateTradingDays } from "../core/batch.js"
import {
  requireIndicatorMatrix,
  isEmptyMatrix,
  droppedFromMatrix,
  checkScreenerBindings,
  flattenCrossSection,
  flattenTimeSeries,
} from "../core/indicatorMatrix.js"
import { screenerExpressionFields, SCREENER_FIELD } from "../core/screenerExpression.js"
import { nonEmptyString } from "../mcp/schemas.js"
import { dateDesc, dateString } from "../core/dateContext.js"
import { ApiError, PARAMETER_COMPLAINT_CODES, parameterComplaints, ValidationError } from "../core/errors.js"
import { retriesSpent } from "../core/transport.js"
import { withNote } from "../core/lateStart.js"
import { indicatorEndpoints } from "./indicator.endpoints.js"

// The EDE FETCH endpoints (cross-section/time-series/screener) used to answer a
// no-data query with HTTP 500 + 999999. They stopped on 2026-08-01, and since
// 2026-08-07 a no-data answer is a null CELL with its row and column intact
// (re-probed 2026-09-12: mgn_bal × 00700.HK alone returns one row of null),
// so this code is now almost always a real fault. The hint keeps the parameter
// checklist anyway, and it must state BOTH halves — they are opposites:
// a wrong parameter NAME (invented, or real-but-wrong like `startDate` for
// `sDate`) is now a hard `100003` that names the offending key, while a wrong
// date VALUE / statement basis, or a missing non-date required key, stays silent
// (a null cell, or a plausible wrong number from a default). Collapsing the two
// into "getting a parameter wrong is silent" contradicts the cross-section
// description in this same package — see PARAM_NAME_HARD_FAIL / PARAM_VALUE_SILENT. indicator.search shares the no-999999 retry policy but takes just a
// keyword; its 999999 is a real error (a zero-match search returns []), so it
// keeps the generic hint.
//
// NB: of the two halves above, the SILENT one (a wrong date value / statement
// basis, or a missing non-date required key) surfaces as a `null` cell or — for
// interval indicators — a PLAUSIBLE WRONG NUMBER from the default window. A wrong
// parameter NAME is not silent at all; it is a hard `100003`. Neither has ever been
// observed to produce an empty table: probed 2026-08-09
// across five date mistakes (Saturday / market holiday / future / non-period-end /
// pre-listing), an invented param key, a wrong-but-real key (`startDate` for
// `sDate`), a missing required param, and illegal enum values — every one kept its
// row and column or failed hard with 110003 / 140002. The only shape that empties
// the table is an indicator code the server cannot resolve, which EDE_EMPTY_HINT
// already covers. Do not add "empty table" back to this list without a probe.
const FETCH_KEYS = new Set(["indicator.cross-section", "indicator.time-series", "indicator.screener"])

/** EDE 取不到数时的**唯一**占位形态。这句话逐字进每一个客户可见面（三个工具描述、
 * 空表提示、999999 提示），并由 indicator.test.ts 逐字钉住。
 *
 * 它曾经是「多数 null、个别 0」——`0` 会穿过数值比较与比率计算，是本仓危害最高的
 * 一类静默错数。服务端统一为 `null` 后那一档撤除。🔴 **要改这句话，先按 A10 的复现
 * 命令重跑一遍**：跨市场覆盖缺口、非报告期末日期、公司类型不匹配三种形态各一组。 */
export const EDE_NULL_ONLY = "取不到数时唯一的占位值是 `null`，不会填数值 0"

/** 参数出错的**两类相反行为**。两句都是声明，都逐字钉住——只钉其中一句，另一句可以被
 * 静默删掉或被一句反话盖过去（两种漏法都实测过）。
 *
 * 实测（2026-08-30）：臆造键 `bogusKey` 与错但真实的键 `startDate` 都硬报 `100003` 并指名。
 * 缺 required 键（2026-10-17 复核，截面，各带补齐参数的对照）：`fiscalYear` / `tradeDate` / `reportDate` /
 * `periodNum` / `industryType` / `industryLevel` 缺失都报 `100001` 并指名。`fiscalYear` 缺失曾返 200、按
 * 默认年度取数（2026-09-27 复核时仍如此），这句的旧版因此单列过它；服务端改为报错后已撤。 */
export const PARAM_NAME_HARD_FAIL =
  "参数**名**写错（臆造的键、或错但真实的键）会被接口拒绝并指名该键，照 msg 改即可"
export const PARAM_VALUE_SILENT =
  "**日期取值/口径不对**才不报错——拿到的是 null 单元格；required 键缺失（含 fiscalYear）报 100001 并指名"

/** 999999 的补充提示，只挂在取数端点（`callMatrix`）上。
 *
 * 此前它是两份逐字重复的字面量，另一份在 search 的取数路径里、且**按构造不可达**
 * （那里唯一的调用方是 indicator.search，而 search 不在 FETCH_KEYS 里）——没有测试
 * 覆盖，可以单独漂走。那个分支已删；search 走通用提示，由
 * `indicator.search keeps the generic 999999 hint` 反向钉住。
 *
 * ⚠️ **「参数写错」要分两类说，它们的行为相反**，两句都在下面逐字拼进来：参数**名**
 * 写错会被接口硬拒并指名该键；而日期取值/口径不对才可能静默返回 `null`。早先这里把两类合成一句「参数写错
 * 不会报错」，与截面描述里「参数名写错会被接口拒绝并指名」直接矛盾——同一个包里发出去
 * 两句相反的话。 */
export const EDE_999999_HINT =
  "EDE 的 999999 现在基本只剩真故障——此码不表示无数据（有效 code 无数据时会保留行列，" +
  EDE_NULL_ONLY +
  "）。仍先核对：指标参数名以 gangtise_indicator_search 的 parameterList 为准、日期匹配指标周期、标的在 scopeList 覆盖内、required 参数已补。⚠️ " +
  PARAM_NAME_HARD_FAIL + "；" + PARAM_VALUE_SILENT + "。确认应有数据再重试。"

// registry 的通用空结果提示以「可能该条件下确无数据」开头，对 EDE 已经说反了：能识别的
// code 无数据会保留行列并填 null，而识别不了的 code 现在直接报错并指名——两条路都不产生
// 空表，所以走到这条提示时形态本身已经不寻常。
//
// 有意**不**在这里提日期字段：日期用错也不产生空表。吃 reportDate 的指标收到注入的
// tradeDate 会硬报错（见 PARAM_GUIDANCE_DATED），时序里非报告期末的行是 null 占位、行仍在。
// 把日期写进来会把调用方引向错误的排查方向。
// screener 也不用这条提示——零命中是选股的合法结果。
export const EDE_EMPTY_HINT =
  "0 行结果：本接口对能识别的 code 会保留行列（" + EDE_NULL_ONLY + "），识别不了的 code 会直接报错，两条路都不会返回空表——所以整表为空通常**不是**「确无数据」这么简单。请核对证券后缀（A股 .SH/.SZ、港股 .HK、美股 .O/.N/.A 而非 .US）与指标权限，指标代码以 gangtise_indicator_search 返回的为准。"

/** 时序除 `ND` 外的日期轴都可能在区间里一个日期也没有（只查 5 月的报告期类、只查长假的交易日类），
 *  那时服务端返回空表——先指日期轴，再落回代码核对。 */
export const TS_EMPTY_HINT =
  "0 行结果：时序整表为空，多半是区间里没有这条日期轴上的日期——不传 calendarType 时报告期类指标只取区间内的报告期末（03-31 / 06-30 / 09-30 / 12-31），交易日类只取交易日（只查长假会空）。放宽区间，或传 calendarType='ND' 拿逐日行；区间确实含这些日期时，再核对证券后缀（美股 .O/.N/.A 而非 .US）与指标权限，指标代码以 gangtise_indicator_search 返回的为准。"

/** Matrix call: the shape is checked in the HTTP layer (`expects: "object"`), so a
 * `data: null` fails there with its traceId; requireIndicatorMatrix narrows the type. */
async function callMatrix(client: GangtiseClient, endpointKey: string, body: Record<string, unknown>): Promise<Record<string, unknown>> {
  try {
    return requireIndicatorMatrix(await client.call(endpointKey, body))
  } catch (error) {
    // 登录以这个码失败时不是 EDE 的故障，不挂这条提示。
    if (FETCH_KEYS.has(endpointKey) && error instanceof ApiError && error.code === "999999" && !retriesSpent(error)) {
      throw new ApiError(
        error.message,
        error.code,
        error.statusCode,
        error.details,
        error.retryAfterMs,
        EDE_999999_HINT,
      )
    }
    throw error
  }
}

/** Mark and report the request codes the server did not answer for at all.
 *
 * Both known ways an axis used to disappear have since closed on the server side.
 * A coverage gap keeps its row and column and is filled with `null`, down to the
 * 1×1 case. And a code the server cannot resolve — an unknown
 * indicator code, or a security code with the wrong market suffix (`AAPL.US`) —
 * now fails the whole request with a `100003` that names the offending code,
 * including when it is mixed with codes that do resolve.
 *
 * The check is KEPT anyway, deliberately. It is a pure incremental signal: it can
 * only add metadata to a response, never reject a query, so a version where it
 * finds nothing costs nothing — while the shape it guards against (HTTP 200, a
 * plausible-looking table, one fewer row/column than was asked for) is invisible
 * without it. If it does fire, the local code can prove only that the axis is
 * absent, not why: entitlement or coverage changes produce the same shape. Do not
 * phrase it as "you misspelled it".
 *
 * A legitimately empty result is deliberately NOT flagged: when the whole query
 * resolved to nothing, the request-vs-response diff is total by construction and
 * listing every requested code as "omitted" would be false metadata. */
function flagOmitted(result: unknown, dropped: { securities: string[]; indicators: string[] }): unknown {
  if (dropped.securities.length === 0 && dropped.indicators.length === 0) return result
  if (!result || typeof result !== "object") return result
  const reasons: PartialReason[] = []
  const details: Record<string, unknown> = {}
  if (dropped.indicators.length > 0) {
    details.omittedIndicators = dropped.indicators
    reasons.push("omitted_indicators")
  }
  if (dropped.securities.length > 0) {
    details.omittedSecurities = dropped.securities
    reasons.push("omitted_securities")
  }
  return markPartial(result as Record<string, unknown>, reasons, details, "details-first")
}

// The query date rides on each indicator's own parameters now that the root-level
// `date` is gone. An indicator that already declares its own tradeDate/reportDate
// keeps it. `sDate` is deliberately NOT in this set: it is an interval START while
// `tradeDate` is the required interval END, so treating it as a substitute would
// drop the end date and silently move the window (茅台 qte_vol_intvl with only
// sDate=2024-01-02 returned 2,265,873,849 vs 65,687,435 with the end date — both
// at HTTP 200).
//
// 🔴 `fiscalYear` 也**不在**这个集合里，而且不能随手加进来。加进去会让声明了 fiscalYear
// 的指标不再收到注入的 tradeDate：这修好了「只要 fiscalYear」的 2 个指标
// （div_cash_paid_ratio / div_cash_yr），却打断「fiscalYear 与 tradeDate 都必填」的 6 个
// （frcst_* 预测族——它们现在正是靠这次注入补齐 tradeDate 才能出数的）。2 换 6，是笔亏本
// 买卖。要让「不吃任何日期」的指标能取到数，走 noQueryDate 这个显式开关，别动这个集合。
const DATE_PARAM_KEYS = new Set(["tradeDate", "reportDate"])

type ParamGroup = {
  indicatorCode: string
  parameters: { paramKey: string; paramValue: string }[]
  /** 本地标记：调用方声明该指标不接受查询日期，抑制 tradeDate 注入。发请求前必须剥掉
   * （见 stripNoQueryDate）——服务端对未知 body 字段的处理并不一致。 */
  noQueryDate?: boolean
}

function stripNoQueryDate(groups: ParamGroup[]): { indicatorCode: string; parameters: { paramKey: string; paramValue: string }[] }[] {
  return groups.map(({ indicatorCode, parameters }) => ({ indicatorCode, parameters }))
}

/** Collapse repeated `indicatorCode` entries into one, concatenating their
 * parameters.
 *
 * Two entries for the same code must MERGE, and every matrix endpoint needs this
 * — the loss is silent on both, by two different mechanisms:
 *  - keying with a bare `Map.set()` drops the earlier entry locally;
 *  - passing both through lets the SERVER keep only the last one (probed
 *    2026-08-03 on time-series: `[{qte_close, adjustType:3}, {qte_close,
 *    currency:USD}]` returned 238.0967 = the USD group alone, while the merged
 *    form returned 1923.0771 = post-adjusted in USD).
 * Either way a caller asking for post-adjusted prices gets unadjusted ones at
 * HTTP 200 with no warning.
 *
 * This is an MCP-only hazard: the CLI's `--indicator-param` syntax cannot express
 * two groups for one code (parseParamSpecs accumulates into a single group), so
 * there is no CLI behaviour to match here — merging is simply the only reading
 * that does not throw away a requested parameter. */
function mergeParamGroups(groups: ParamGroup[] | undefined): ParamGroup[] {
  const merged = new Map<string, ParamGroup>()
  for (const group of groups ?? []) {
    const existing = merged.get(group.indicatorCode)
    // 标记按 OR 合并：同一指标拆成两条写（一条给 noQueryDate、一条给真实参数）是自然写法，
    // 合并时丢掉标记会让注入重新发生、请求照旧被拒。
    if (existing) {
      existing.parameters.push(...(group.parameters ?? []))
      if (group.noQueryDate) existing.noQueryDate = true
    } else {
      merged.set(group.indicatorCode, {
        indicatorCode: group.indicatorCode,
        parameters: [...(group.parameters ?? [])],
        ...(group.noQueryDate ? { noQueryDate: true } : {}),
      })
    }
  }
  for (const group of merged.values()) group.parameters = dedupeParameters(group.indicatorCode, group.parameters)
  return [...merged.values()]
}

/** 同一指标下同名 `paramKey` 的处置：值相同→去重，值**冲突**→拒绝。
 *
 * 🔴 合并把两条参数组拼成一条 `parameters` 数组，于是
 * `[{adjustType:'2'}, {adjustType:'3'}]` 这样的写法能一路发出去。服务端只会认其中一个
 * （哪一个未定义），而两个取值分别是**前复权价和后复权价**——同一只票能差出几倍。返回
 * 200、行列齐全、数字看着完全正常，从结果里分不出用的是哪一档。这类「口径歧义」正是
 * 本仓一贯要求**响亮失败**的形态：调用方只要说清要哪一个就能继续。
 *
 * 值相同的重复无歧义（把同一个 scale 写了两遍），静默去重即可——去重同时也省掉
 * 按单元格计费时可能多算的一份。 */
function dedupeParameters(
  indicatorCode: string,
  parameters: { paramKey: string; paramValue: string }[],
): { paramKey: string; paramValue: string }[] {
  const seen = new Map<string, string>()
  const out: { paramKey: string; paramValue: string }[] = []
  for (const param of parameters) {
    const prior = seen.get(param.paramKey)
    if (prior === undefined) {
      seen.set(param.paramKey, param.paramValue)
      out.push(param)
      continue
    }
    if (prior !== param.paramValue) {
      throw new ValidationError(
        `指标 "${indicatorCode}" 的参数 ${param.paramKey} 被赋了两个不同的值（"${prior}" 与 "${param.paramValue}"）：接口只会采用其中一个且不声明是哪一个，口径因此不确定（如 adjustType 2/3 分别是前复权与后复权，数值可能差出数倍）。请只保留一个取值；确实要比较两种口径就分两次查询。`,
      )
    }
  }
  return out
}

/** 去重后仍保持原顺序。重复的证券/指标码会让服务端多算一份单元格（EDE 按单元格计费），
 * 也会在宽表里生成重复的行/列，而 `droppedFromMatrix` 的请求-响应对比也会因此失真。 */
function dedupeCodes(codes: string[]): string[] {
  return [...new Set(codes)]
}

/** 每条 `indicatorParamList` 的 `indicatorCode` 都必须出现在 `indicatorCodeList` 里。
 *
 * 不校验时，一个拼错的 code 会作为「另一个指标的参数组」原样发出去：要查的那个指标
 * 收不到调用方以为设上的参数，服务端照常返回 200 和一批用默认口径算出的数。截面上
 * 这会被日期注入撞出错误（真指标另外拿到一条注入的 tradeDate），时序上则**全程无声**
 * ——那里不注入日期，没有任何东西会暴露它。
 *
 * `noQueryDate` 拼错更糟：开关落在一个根本没查的指标上，真指标照旧被注入 tradeDate，
 * 而那正是这个开关要去掉的东西。选股端已由 checkScreenerBindings 覆盖同一类错误。 */
function assertParamCodesBound(groups: ParamGroup[] | undefined, codes: string[]): void {
  if (!groups?.length) return
  const bound = new Set(codes)
  const unbound = groups.map((group) => group.indicatorCode).filter((code) => !bound.has(code))
  if (unbound.length > 0) {
    throw new ValidationError(
      `indicatorParamList 里的 ${unbound.map((code) => `"${code}"`).join(" / ")} 不在 indicatorCodeList 中，这些参数不会作用到任何被查询的指标（多为拼写错误）。请改成 indicatorCodeList 里的指标代码，或把它加进 indicatorCodeList。`,
    )
  }
}

type ParamPairs = { paramKey: string; paramValue: string }[]

const hasTradeDate = (parameters: ParamPairs | undefined) => parameters?.some((param) => param.paramKey === "tradeDate") ?? false

/** date 是否作为这个指标的 tradeDate 下发：自带日期键或声明了 noQueryDate 的不发——`also` 点名的除外，
 *  那是 reportDate 之外还必填 tradeDate 的少数指标（见 callWithTradeDate）。 */
function takesQueryDate(item: { parameters: ParamPairs; noQueryDate?: boolean }, also: boolean): boolean {
  if (item.noQueryDate || hasTradeDate(item.parameters)) return false
  return also || !item.parameters.some((param) => DATE_PARAM_KEYS.has(param.paramKey))
}

function withQueryDate(groups: ParamGroup[] | undefined, codes: string[], date: string, also: string[] = []): ParamGroup[] {
  const merged = new Map(mergeParamGroups(groups).map((group) => [group.indicatorCode, group]))
  for (const code of codes) {
    const group = merged.get(code)
    if (!group) {
      merged.set(code, { indicatorCode: code, parameters: [{ paramKey: "tradeDate", paramValue: date }] })
    } else if (takesQueryDate(group, also.includes(code))) {
      group.parameters.push({ paramKey: "tradeDate", paramValue: date })
    }
  }
  return [...merged.values()]
}

/** 报错说缺 tradeDate 的那些指标（选股是变量名）——仅当报错只说这一件事：每个分句都只说缺 tradeDate、说的是
 *  `subjects` 里的，按提示读报文的同一种读法（`parameterComplaints`）。别的情形（还有别的原因、不认识的对象、读不懂
 *  的分句）返回 undefined，报错原样抛出。 */
export function missingTradeDateOnly(message: string, subjects: string[]): string[] | undefined {
  const { complaints, unread } = parameterComplaints(message)
  if (unread || !complaints.length) return undefined
  if (complaints.some((c) => !c.plain || !c.missing || c.key !== "tradeDate" || !subjects.includes(c.subject))) return undefined
  return [...new Set(complaints.map((c) => c.subject))]
}

/** 少数指标 reportDate 与 tradeDate 都必填（div_cash_yld、finc_pe 等）。带 reportDate 的指标不注入 tradeDate——
 *  多数报告期类指标拒收它——接口于是以 100001 拒绝并点名缺它的指标。报错只说这一件事、且点名的都是本工具没给
 *  tradeDate 的指标（不是显式 tradeDate，也不是 noQueryDate）时，把 date 作为它们的 tradeDate 补上重发一次，
 *  结果记 `_note`。`subjects`：报错可能点名的代码（选股是变量名）；`dated`：某个请求体有没有
 *  给它 tradeDate。 */
async function callWithTradeDate<B extends Record<string, unknown>>(
  client: GangtiseClient,
  endpointKey: string,
  date: string,
  build: (also: string[]) => B,
  subjects: string[],
  dated: (body: B, subject: string) => boolean,
): Promise<{ data: Record<string, unknown>; note?: string }> {
  const body = build([])
  try {
    return { data: await callMatrix(client, endpointKey, body) }
  } catch (error) {
    if (!(error instanceof ApiError) || !PARAMETER_COMPLAINT_CODES.includes(error.code ?? "")) throw error
    const named = missingTradeDateOnly(error.message, subjects)
    if (!named) throw error
    const again = build(named)
    if (named.some((subject) => dated(body, subject) || !dated(again, subject))) throw error
    return {
      data: await callMatrix(client, endpointKey, again),
      note: `${named.join("、")} 的 reportDate 与 tradeDate 都必填：已把 date（${date}）作为 tradeDate 补上重发；要用别的交易日，在该指标的 parameters 里显式传 tradeDate`,
    }
  }
}

/** 截面 / 时序单次请求的单元格上限 —— 这一条是**服务端事实**，不是本仓的成本策略：
 * 超出即报 `100006`，不截断、也不返回部分结果。口径是返回矩阵的元素个数（截面 =
 * 证券数 × 指标数，时序 = 序列数 × 日期数）。本地按同一个数挡住，只为把「这次要拆批」
 * 在花掉一次往返之前说清楚。
 *
 * ⚠️ **它看不见板块展开**：`securityCodeList` 里传一个 sectorId，服务端会展开成 N 只
 * 成分股，本地数到的是 1。所以这条守卫覆盖的是「显式列表铺太大」这一种，不是全部——
 * 而板块恰恰是最容易撞上限的一处。板块的放大倍数在 billing 的 amplify 提示里单独讲。 */
const MAX_EDE_CELLS = 30_000

/** 条件选股的上限则仍是一条**成本策略**：服务端在这个端点上没有已证实的单次上限，
 * 所以不跟着收到 30000 —— 本地挡掉一个服务端本会接受的查询，比让它到服务端去失败更糟。
 *
 * 算术：单价 A股 0.05 / 港股 0.1 / 美股 0.2 每 100 单元格（见 indicator.endpoints.ts）。10 万单元格
 * = 美股档 200 积分、A股档 50 积分。一次正常的批量（50 指标 × 300 证券 = 1.5 万单元格
 * ≈ 30 积分）离它还有 6 倍余量，所以它挡的是**明显失控的笛卡尔积**，不会碰到真实用法。 */
const MAX_SCREENER_CELLS = 100_000

/** 区间天数（含两端）。任一端缺失或不可解析则按 1 天算 —— 宁可低估也不要凭空拒绝一个
 * 本地解析不了的日期，那种入参在 schema 层已经先被拒了。 */
function spanDays(startDate: unknown, endDate: unknown): number {
  if (typeof startDate !== "string" || typeof endDate !== "string") return 1
  const a = Date.parse(`${startDate.slice(0, 10)}T00:00:00Z`)
  const b = Date.parse(`${endDate.slice(0, 10)}T00:00:00Z`)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 1
  return Math.max(1, Math.floor((b - a) / 86_400_000) + 1)
}

/** 🔴 **日期数是计费的第三个因子，不能漏。**
 *
 * 前一版只算「指标数 × 证券数」，而端点的 billing 写得清清楚楚是「指标数 × 证券数 × 日期数」
 * ——同一个文件里我自己引的那句话。于是时序上「1 指标 × 6000 证券 × 六年区间」
 * = 约 1315 万单元格，一路穿过闸门，`isError` 是 false。
 * **守卫的算术必须和它声称守护的计费模型逐字对齐**，差一个因子就等于没有。
 *
 * `days` 用自然日，是**上界**：calendarType=TD/WD 实际返回的行更少（交易日约为自然日的
 * 0.68）。宁可高估——高估只会让一个接近上限的请求被要求拆分，低估则是放行一次失控计费。 */
/** 这条轴上的日期列数，用于**本地硬拒绝**，所以只在能算准时才给数——算不准的一律
 * 按 1 处理，把日期这一维交给接口判。
 *
 * 🔴 **方向错了就是误拒**，而这条上踩过两次：
 * 先是对 `TD` 用工作日数（上界），把「120 只 × 一年 × TD」这种接口会接受的请求拒在本地；
 * 改成「工作日数 − 按天均摊的休市日」后仍是错的——法定休市是**成串**出现的，均摊对短
 * 区间根本不成立（2024-02 按均摊只扣 2 天，春节实际占掉 6 个工作日）。
 *
 * 实测三条轴各返回多少日期列（茅台 `qte_close`，两个含长假的区间）：
 *
 * | 区间 | 自然日 / `ND` | 工作日 / `WD` | 交易所实际 / `TD` |
 * |---|---|---|---|
 * | 2024-02-01..02-29 | 29 / **29** | 21 / **21** | 15 / **18** |
 * | 2024-10-01..10-31 | 31 / **31** | 23 / **23** | 18 / **19** |
 *
 * 所以：`ND` 就是自然日数、`WD` 就是工作日数（只排周末，**不排法定节假日**），两者都
 * 精确可算；而 `TD` 既不等于工作日、也不等于交易所交易日历，本地**没有任何办法预测**
 * 它会返回多少列。既然算不准，就不拿它做拒绝依据——超限的请求会被接口明确拒绝并写明
 * 限额，代价是一次往返；误拒的代价是一个本来能用的查询直接没了。
 *
 * 不传 `calendarType` 时日期轴由服务端按指标定（交易日 / 报告期 / 两者并集），同样按 1 计；
 * `RD` 每年只有 4 列，也按 1 计。 */
function axisDays(startDate: unknown, endDate: unknown, calendarType?: "ND" | "TD" | "WD" | "RD"): number {
  if (calendarType === "ND") return spanDays(startDate, endDate)
  if (calendarType !== "WD") return 1
  if (typeof startDate !== "string" || typeof endDate !== "string") return spanDays(startDate, endDate)
  return Math.max(1, estimateTradingDays(startDate, endDate))
}

function assertCellBudget(indicators: string[], securities: string[], tool: string, days = 1, max = MAX_EDE_CELLS): void {
  const cells = indicators.length * securities.length * days
  if (cells > max) {
    const dim = days > 1 ? `${indicators.length} 指标 × ${securities.length} 证券 × ${days} 天` : `${indicators.length} 指标 × ${securities.length} 证券`
    throw new ValidationError(
      `${tool} 单次请求 ${dim} = ${cells.toLocaleString()} 个单元格，超过单次上限 ${max.toLocaleString()}（本端点按单元格计价）。请拆成多次查询——${days > 1 ? "缩短日期区间或按证券分批" : "按指标分批"}通常最简单。注意 securityCodeList 里传板块 ID 时服务端会展开成全部成分股，实际证券数远大于写进参数的条数。`,
    )
  }
}

const indicatorCodeList = z
  .array(nonEmptyString)
  .min(1, "indicatorCodeList 至少 1 个")
  .max(200, "indicatorCodeList 单次最多 200 个（本端点按单元格计价，请拆成多次查询）")
  .describe("指标代码列表（至少 1 个），如 ['qte_close']，来自 gangtise_indicator_search 的 indicatorCode")
const securityCodeList = z
  .array(nonEmptyString)
  .min(1, "securityCodeList 至少 1 个")
  .max(6000, "securityCodeList 单次最多 6000 个（与 gangtise_stock_summary 同一量级；本端点按单元格计价）")
  .describe(
    "证券代码列表（至少 1 个），支持 A 股/港股/美股，如 ['600519.SH','00700.HK','AAPL.O']；美股用交易所后缀 .O(NASDAQ) / .N(NYSE) / .A(NYSE American)，不是 .US（.US 查不到数据）。也接受 gangtise_sector_search 返回的 10 位 sectorId（板块，服务端展开为全部成分股，可与证券代码混传取并集）；中信行业码那类 9 位 ID 不是 sectorId，传了返 0 只",
  )
const currency = z
  .enum(["DFT", "CNY", "HKD", "USD", "EUR", "GBP", "JPY", "TWD", "MOP", "AUD"])
  .optional()
  .describe(
    "货币：DFT=默认(原始币种) | CNY | HKD | USD | EUR | GBP | JPY | TWD | MOP | AUD。同一只港股行情类原始币种是 HKD、财务类可能是 CNY（如泡泡玛特财报以人民币计），跨市场比财务数据须显式指定",
  )
const scale = z
  .enum(["0", "3", "4", "6", "8", "9"])
  .optional()
  .describe(
    "数量级：0=个（默认）| 3=千 | 4=万 | 6=百万 | 8=亿 | 9=十亿。只作用于 parameterList 里声明了 scale 的指标（如市值类），不声明 scale 的指标（如收盘价）不受影响。要给同一批指标分别设不同量纲，在 indicatorParamList 里按指标传",
  )

// .strict()：嵌套对象也必须拒未知键。根级 strict（server.ts 的 enforceStrictInput）只管
// 最外层——`parameters` 里多写一个键仍会被静默剥掉。这里的后果和 A1 同级：写错键名不报错，
// 该参数整个消失，客户拿到的是**默认口径**的数（如没有 adjustType 就是不复权价）。
// paramValue 与 paramKey 同样收紧：空白值不构成一个取值，下发只会换来一次按单元格
// 计价的无效请求，或者被当成「没传这个参数」而静默用默认口径（没传 adjustType 就是
// 不复权价）—— 后者不报错，拿到的是一份读起来完全正常的错数。
const paramPairShape = z.object({ paramKey: nonEmptyString, paramValue: nonEmptyString }).strict()
// 日期键（键名以 Date 结尾：tradeDate / reportDate / sDate / baseDate……）在这里同样过 dateString 的校验与
// 归一（YYYY/MM/DD、YYYYMMDD → YYYY-MM-DD，拒掉 2026-02-30 这类不存在的日期）。顶层 date 早已如此，嵌套参数
// 此前只查非空——一个不存在的日期会原样进 body，由服务端决定是报错还是静默顺延。
const DATE_VALUE_KEY = /Date$/
const paramPair = paramPairShape.transform((pair, ctx) => {
  if (!DATE_VALUE_KEY.test(pair.paramKey)) return pair
  const parsed = dateString.safeParse(pair.paramValue)
  if (!parsed.success) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["paramValue"], message: `${pair.paramKey} 取值无效：${parsed.error.issues[0]?.message ?? "日期格式错误"}` })
    return z.NEVER
  }
  return { ...pair, paramValue: parsed.data }
})

// 非日期类的参数说明，三个取数工具共用。日期类的说明**必须分开**：截面/选股是单日快照
// （工具有 date，会注入 tradeDate），时序是区间（服务端明确禁止 parameters 里出现单日期
// 参数）——两套语义相反，共用一段就必然对其中一个是错的。
const PARAM_GUIDANCE_COMMON =
  "可选参数：行情复权 adjustType(1=不复权|2=前复权|3=后复权)；财务报表口径 reportType（1=合并(默认) | 2=合并(调整) | 3=母公司 | 4=母公司(调整)；取值以 parameterList 的 enumList 为准）。区间类指标（qte_*_intvl / 区间均值 / 区间收益与风险等）的起始日是 sDate(yyyy-MM-dd)——**没有 startDate 这个参数**。parameterList 标 required 的键列了默认值也要显式传（如 finc_sharpe 的 changePeriod / yieldType / riskFreeRate），漏传报 100001 并指名。参数名写错或臆造会被接口拒绝并指名该键（报 100003「指标 X 不支持参数 Y」），照 msg 改即可；键名一律以 gangtise_indicator_search 返回的 parameterList 为准，不要照抄任何文档示例。同一指标的多个参数请放进同一条的 parameters 数组"

/** 截面 / 选股（单日快照，工具有 `date`）。 */
const PARAM_GUIDANCE_DATED =
  "parameterList 标 required 的日期参数由本工具的 date 自动下发为 tradeDate。⚠️ **吃 reportDate 的指标必须在这里显式传 reportDate**（一条 { indicatorCode, parameters: [{ paramKey: 'reportDate', paramValue: 'YYYY-MM-DD' }] }，date 参数仍要保留）：这类指标直接拒收 tradeDate 并报错，无论 date 取什么值都取不到数，所以这是个必须照做的改法、不是可选优化。少数指标两个日期都必填（如 finc_pe、div_cash_yld）：给 reportDate 即可，本工具把 date 作为它的 tradeDate 补上重发（结果带 _note）；要用别的交易日就把 tradeDate 也写进同一条。**哪个指标吃哪个日期不按 code 前缀分**（同一前缀下两种都有），以 parameterList 为准。其他 required：N期统计→periodNum(如4)+reportDate、分红/预测→fiscalYear(年份)。区间类指标的区间终点就是注入的 tradeDate，sDate 只是起点。" +
  PARAM_GUIDANCE_COMMON

/** 时序（区间，工具有 startDate/endDate）。 */
const PARAM_GUIDANCE_RANGE =
  "⚠️ **本端点禁止在 parameters 里传单日期参数**：`tradeDate` 与 `reportDate` 都会被拒（报 100003「parameters不得传入单日期参数，时间范围由startDate与endDate控制」），时间范围一律由本工具的 startDate/endDate 决定。因此：N期统计只传 periodNum(如4)、**不要**传 reportDate；区间类指标只传 sDate 作为区间起点，区间终点是每行自己的日期。只取报告期末靠 calendarType（不传或 RD），不靠参数——详见本工具描述。" +
  PARAM_GUIDANCE_COMMON

const NO_QUERY_DATE_DESC =
  "声明**这个指标不接受查询日期**，本工具就不给它注入 date 下发的 tradeDate。用于 parameterList 里既没有 tradeDate 也没有 reportDate 的指标——公司属性 pty_*（主营业务/经营范围/注册地/法定代表人…）与证券属性 scr_*（上市市场/上市板块/上市日期/ISIN…）两族，以及 div_cash_paid_ratio（股利支付率）/ div_cash_yr（年度现金分红总额）/ pty_shr_reg（注册资本）、基金资料类的 fund_*（主代码 fund_main_code、成立日期 fund_estb_dt、是否 ETF fund_is_etf、业绩比较基准 fund_bmk、上市日期 fund_lst_dt、最高费率 fund_*_fee_max、发行 fund_iss_* 等；同族其余的净值、规模、分类、评级、收益排名、定开与跟踪标的等要 tradeDate）。不加这个开关，它们一律报 100003「不支持参数 tradeDate」而取不到数。可与真实参数共存（如 { indicatorCode: 'div_cash_yr', parameters: [{ paramKey: 'fiscalYear', paramValue: '2025' }], noQueryDate: true }）。加了这个开关仍要补齐该指标 parameterList 里其余 required 键（如上例的 fiscalYear），缺了报 100001 并指名。⚠️ 只对**确实不要日期**的指标加：给要日期的指标加上会变成「缺少必填参数 tradeDate」——注意 scr_ 里的 scr_concept 反而**必填 tradeDate**，别给它加。哪些指标属于这一类以 gangtise_indicator_search 返回的 parameterList 为准，别按 code 前缀推断（同一前缀下两类都有）。"

/** 选股的 noQueryDate 补充说明：它比截面多一层用处——能拿静态属性当筛选条件。
 * ⚠️ 这段进 tools/list，只写当前行为：历史沿革（这类绑定曾被静默丢弃）留在
 * CHANGELOG，写进描述会让模型不敢用一个现在正常的开关。 */
const SCREENER_NO_QUERY_DATE_NOTE =
  " 📌 本端点上这个开关**同时解锁了按静态属性筛股**——`contains` / `notcontains` 正是 pty_*/scr_* 这类字符串指标最自然的用法（筛上市板块、筛经营范围、筛注册地）。"

/** 按端点的日期语义生成 `indicatorParamList`——截面/选股与时序的日期规则相反，
 * 说明不能共用（见 PARAM_GUIDANCE_DATED / _RANGE）。
 *
 * `noDateOptOut` 只给截面开：时序不注入单日期参数，本来就没有要抑制的东西。选股不走
 * 这个 helper（它的绑定按变量索引、schema 是独立写的），开关直接加在那边。 */
const indicatorParamListWith = (guidance: string, noDateOptOut = false) => {
  // .strict()：把 `parameters` 误写成 `parameterList` / `paramList` 这类是很常见的，
  // 非 strict 时它会被静默剥掉、请求照发，结果是「参数没生效」而不是报错。
  const shape = {
    indicatorCode: nonEmptyString.describe("指标代码，如 qte_close"),
    parameters: noDateOptOut
      ? z.array(paramPair).optional().describe("参数键值对，如 [{ paramKey: 'adjustType', paramValue: '2' }]；只声明 noQueryDate 时可以不传")
      : z.array(paramPair).min(1).describe("参数键值对，如 [{ paramKey: 'adjustType', paramValue: '2' }]"),
    ...(noDateOptOut ? { noQueryDate: z.boolean().optional().describe(NO_QUERY_DATE_DESC) } : {}),
  }
  return z.array(z.object(shape).strict()).optional().describe("分指标专属参数。" + guidance)
}

export const indicatorFamily: FamilyModule = {
  name: "indicator",
  endpoints: indicatorEndpoints,
  tools: [
    defineTool({
      name: "gangtise_indicator_search",
      tier: "core",
      access: "read",
      endpoint: "indicator.search",
      description: "按名称搜索证券级数据指标（EDE），返回 indicatorCode、scopeList（覆盖市场，附 usageRestriction）及 parameterList（含 required 必填标记与枚举）。取数前必先用本工具拿 code，并核对 indicatorName/description 语义、scopeList 是否覆盖目标市场、parameterList 取值——任一不符即回退专用工具。scopeList 是声明不是保证，usageRestriction（如「不支持指标时间序列接口」）也不是硬约束、按「口径可能不对」理解，均以实际抽查为准。基础行情（开高低收/成交量额/换手/涨跌幅）虽可搜到仍优先 realtime/day_kline，但**总市值 qte_mkt_cptl 这两个专用工具都没有、单票也走 EDE**（A/港/美股均已有数，默认「元」，用 scale 缩放）；同样只有 EDE 才有的还包括融资融券 mgn_*（两融余额/融资/融券及其区间变体，仅 A 股；区间变体的 changePeriod 是可选的）与所属行业 scr_indu_citic / scr_indu_sw / scr_indu_gics（体系写进编码，须传 industryLevel：0 全路径、1–4 各级；scr_indu 预计下线、已搜不到，恒生行业暂只能用 scr_indu 的 industryType=3）；⚠️ **个股资金流向 flow_*（仅 A 股）与 gangtise_fund_flow 返回的是同一套数（逐位相同）**，而后者还多给各档占比字段、并支持全市场——除非要与其他 EDE 指标同批取，否则一律用 gangtise_fund_flow（两边的计价档见各自标签）；单票完整报表、盈利预测(一致预期)仍用专用工具；A 股估值历史分位用 gangtise_valuation_analysis，港 / 美股用 EDE 的 finc_*_quantile（sDate 必填，覆盖市场逐个核 scopeList）；EDE 批量优先仅针对多证券取一批已实现财务/估值指标。基金代码（005827.OF / 510300.SH）也能查：基金分类 fund_cls*、复权净值 fund_adj_nav、申赎状态与限额、费率、评级、经理、发行、历史某日的 ETF 申赎参数 fund_etf_* 与区间收益 / 风险指标（finc_* 收益率、波动率、最大回撤、夏普、Alpha，fund_* 卡玛、同类排名）适合多只基金横向比，单只基金的净值序列、持仓、规模用 gangtise_fund_*；同类排名 fund_ret_rank / fund_ret_rank_pct 的同类按 industryLevel 那一级的 fund_cls1_typ / fund_cls2_typ 分；fund_track_idx_code 对非指数基金也有值（取业绩比较基准里的第一个指数），判断是否指数基金用 gangtise_fund_basic_info 的 isIndexFund。⚠️ 财务附注 *_note：商誉减值准备 gdwl_imp_note 的正负号不统一（同一公司跨年也会翻号），加总、筛选前先取绝对值，个别公司的商誉账面价值 gdwl_bv_note 与「原值 − 减值」对不上；金融类公司管理费用附注的分项与合计不是同一口径，分项可能大于合计。宏观/行业数据（产量、价格、PMI 等）请改用 gangtise_edb_search，不要猜编码。",
      input: {
        keyword: z
          .string()
          .trim()
          .min(1, "搜索词不能为空")
          .describe("搜索词，如 '收盘价' '成交量' '营业收入'（用具体指标名，非整句白话）"),
        limit: z.number().int().min(1).max(100).optional().describe("最大返回条数（默认 50，上限 100）"),
      },
      run: async ({ client }, args) => {
        // ⚠️ 有意不套 EDE_999999_HINT（那份挂在 callMatrix 上）：search 的 999999 是真系统错误（零命中返回 `[]`），
        // 套上会把调用方引去查指标参数与日期语义。`indicator.search keeps the generic 999999 hint` 反向钉住。
        const data = await client.call("indicator.search", args)
        return contentResult(await buildToolContent(normalizeRows(data)))
      },
    }),
    defineTool({
      name: "gangtise_indicator_cross_section",
      tier: "core",
      access: "read",
      endpoint: "indicator.cross-section",
      description: "查询指标截面数据（多指标 × 多证券，单日快照）。返回宽表：每证券一行、每指标一列（无 date 列——查询日期挂在每个指标自己的参数上，各列可以是不同日期）。指标代码来自 gangtise_indicator_search。多证券取同一批已实现财务/估值指标的首选（一次拉取，免去逐只调用专用工具）。财务科目分公司类型，公司类型不匹配时返 null（≠指标坏）。指标代码、证券代码、参数名写错都会被接口拒绝并指名出错的那一个，照 msg 改即可。**取不到数时保留整行整列**（不是缺行），" + EDE_NULL_ONLY + "，既不报错也不标 _partial。所以 `null` 有三种读法——「该证券确实没有这项数据」「日期或口径不对导致取不到」「该指标不覆盖这个市场或证券类型」（覆盖面见 gangtise_indicator_search 的 scopeList），从结果本身分不出来；结论要紧时请用专用报表工具单查该证券核对。结果若标了 _partial + omittedIndicators/omittedSecurities，说明那几个 code 没进入结果，先核对该指标/标的的权限与证券后缀（美股是 .O/.N/.A，不是 .US）。",
      input: {
        indicatorCodeList,
        securityCodeList,
        date: dateString.describe(
          dateDesc() +
            "（必填）。下发为每个指标各自的 tradeDate（在 indicatorParamList 里声明了 noQueryDate 的指标除外）。财务指标填报告期末季末（现金流附注/N期统计填年报如 2025-12-31），行情与日频估值（PE TTM、PB MRQ 现均为日频、逐日变动）填交易日；吃 reportDate 的指标**必须**在 indicatorParamList 里显式传 reportDate——它们拒收本参数下发的 tradeDate 并报错，date 取什么值都救不回来",
        ),
        currency,
        scale,
        indicatorParamList: indicatorParamListWith(PARAM_GUIDANCE_DATED, true),
      },
      run: async ({ client }, args) => {
        const indicators = dedupeCodes(args.indicatorCodeList as string[])
        const securities = dedupeCodes(args.securityCodeList as string[])
        assertParamCodesBound(args.indicatorParamList as ParamGroup[] | undefined, indicators)
        assertCellBudget(indicators, securities, "gangtise_indicator_cross_section")
        const build = (also: string[]) => ({
          indicatorCodeList: indicators,
          // The 2026-08-01 revision renamed this field; the old securityCodeList is
          // a hard 100001 now.
          universe: securities,
          currency: args.currency,
          scale: args.scale,
          // stripNoQueryDate：noQueryDate 是本地开关，不能进 body。
          indicatorParamList: stripNoQueryDate(withQueryDate(args.indicatorParamList as ParamGroup[] | undefined, indicators, args.date as string, also)),
        })
        const { data, note } = await callWithTradeDate(client, "indicator.cross-section", args.date as string, build, indicators,
          (body, code) => hasTradeDate(body.indicatorParamList.find((group) => group.indicatorCode === code)?.parameters))
        if (isEmptyMatrix(data)) return contentResult(await buildToolContent(withNote({ list: [], total: 0 }, note), { emptyHint: EDE_EMPTY_HINT }))
        const flattened = flattenCrossSection(data)
        return contentResult(await buildToolContent(withNote(flagOmitted(flattened, droppedFromMatrix(data, securities, indicators)), note)))
      },
    }),
    defineTool({
      name: "gangtise_indicator_time_series",
      tier: "core",
      access: "read",
      endpoint: "indicator.time-series",
      description: "查询指标时间序列（多指标 × 单证券 或 单指标 × 多证券，按区间）。返回宽表：每日期一行。指标代码来自 gangtise_indicator_search。单指标 × 多证券即批量取财务/估值历史序列的首选；多指标 × 多证券不支持，需拆分——注意传 1 个 sectorId（板块）算多证券（服务端展开成 N 只成分股），所以板块只能配单指标。行按日期倒序（最新在前），算涨跌、收益率前先按 date 升序排，否则符号全反。日期轴见 calendarType：不传时交易日类给交易日、报告期类（营收/净利等）给区间内的报告期末、两类混查给两者的并集。🔴 **混查或显式传 ND/TD/WD 时，报告期类指标只有报告期末那几行是真值**——" + EDE_NULL_ONLY + "，其余每一行都是占位。**不要对整列直接做均值/求和/比率**：聚合函数通常跳过 null，但**行数不变**——手工「整列求和 ÷ 行数」会把占位行算进分母（茅台 is_dnrpnp 按 ND 取五个月 104 行里只有 2 行有值：真值均值 361.2 亿，而整列求和 ÷ 104 得到 6.9 亿——差 52 倍，且看着像个正常数字）。只要报告期末，就把报告期类指标单独查、不传 calendarType 或传 RD。整列都是 `null` 时先查 gangtise_indicator_search 的 scopeList——该指标可能不覆盖这个市场或证券类型，那与「这段区间没有数据」从结果里分不出来。指标代码或证券代码写错会被接口拒绝并指名，照 msg 改即可；结果若标了 _partial，说明有 code 没进入结果，查该指标/标的的权限与后缀。",
      input: {
        indicatorCodeList,
        securityCodeList,
        startDate: dateString,
        endDate: dateString,
        calendarType: z
          .enum(["ND", "TD", "WD", "RD"])
          .optional()
          .describe(
            "日历类型：ND=自然日 | TD=交易日 | WD=工作日 | RD=报告期（03-31 / 06-30 / 09-30 / 12-31）。不传时由服务端按指标定（见工具描述）。⚠️ 一致预期类（frcst_*）不传时走交易日，节假日里变动的预测值不在其中，要逐日序列传 ND。🔴 报告期类指标别传 TD：报告期末落在非交易日的那几期（2024-03-31、06-30 都是周日）整期不出现、也不报错，其余期照常有值，很难发现少了期",
          ),
        currency,
        scale,
        indicatorParamList: indicatorParamListWith(PARAM_GUIDANCE_RANGE),
      },
      run: async ({ client }, args) => {
        // Time-series flattens along exactly one varying dimension. With both >1
        // the [series][date] matrix is ambiguous and one of the two identities
        // would be silently dropped — reject before hitting the API (the server
        // rejects it too, with 100003, but only after a billed round trip).
        assertDateOrder(args)
        const indicators = dedupeCodes(args.indicatorCodeList as string[])
        const securities = dedupeCodes(args.securityCodeList as string[])
        if (indicators.length > 1 && securities.length > 1) {
          throw new ValidationError(
            "时间序列仅支持「多指标 × 单证券」或「单指标 × 多证券」，indicatorCodeList 与 securityCodeList 不能同时多于 1 个；请拆分为多次查询，或改用 gangtise_indicator_cross_section（单日多指标 × 多证券）。",
          )
        }
        assertParamCodesBound(args.indicatorParamList as ParamGroup[] | undefined, indicators)
        // A sector ID expands server-side into N constituents, so it is a
        // multi-security request no matter that it is one entry — and the endpoint
        // does not support that alongside multiple indicators.
        if (indicators.length > 1 && securities.some((entry) => !entry.includes("."))) {
          throw new ValidationError(
            "securityCodeList 里含板块 ID（sectorId）时只能配单个指标：板块由服务端展开成全部成分股，即「多证券」，与多指标同时使用不被支持。请改为单指标，或把板块换成具体证券代码。",
          )
        }
        // 不传就不发：日期轴由服务端按指标定。只有 `ND` / `WD` 的日期列数精确可算，其余按 1 计。
        const calendarType = args.calendarType as "ND" | "TD" | "WD" | "RD" | undefined
        assertCellBudget(indicators, securities, "gangtise_indicator_time_series", axisDays(args.startDate, args.endDate, calendarType))
        const body = {
          indicatorCodeList: indicators,
          universe: securities,
          startDate: args.startDate,
          endDate: args.endDate,
          calendarType,
          currency: args.currency,
          scale: args.scale,
          // Merge repeated codes (see mergeParamGroups) but do NOT inject a
          // tradeDate the way cross-section does: here the window is governed by
          // startDate/endDate, so an injected per-indicator date would fight it.
          // The endpoint requires the key even with nothing to configure.
          indicatorParamList: mergeParamGroups(args.indicatorParamList as ParamGroup[] | undefined),
        }
        const data = await callMatrix(client, "indicator.time-series", body)
        // `dates` is a required axis here, so an answer that dropped it is broken
        // rather than empty — require it so such a payload reaches flattenTimeSeries
        // and fails loudly instead of returning a clean empty table.
        // `ND` 的轴上区间里每天都有一列，整表为空就不是日期轴的问题。
        if (isEmptyMatrix(data, { requireDates: true })) return contentResult(await buildToolContent({ list: [], total: 0 }, { emptyHint: calendarType === "ND" ? EDE_EMPTY_HINT : TS_EMPTY_HINT }))
        const flattened = flattenTimeSeries(data, securities)
        return contentResult(await buildToolContent(flagOmitted(flattened, droppedFromMatrix(data, securities, indicators))))
      },
    }),
    defineTool({
      name: "gangtise_indicator_screener",
      tier: "core",
      access: "read",
      endpoint: "indicator.screener",
      description: "条件选股：把变量绑到指标（F1=某指标、F2=另一指标），再用 expression 组合筛选，从证券/板块范围里筛出命中的股票。返回宽表：每命中证券一行、每绑定指标一列（无 date 列）。指标代码来自 gangtise_indicator_search。这是唯一能按指标数值筛股的工具（专用工具都不支持），典型用法：给 securityCodeList 传一个板块 sectorId（服务端展开为全部成分股）再按市值/PE 筛。支持数值比较（>= <= > < == !=）与文本匹配 contains/notcontains（仅 dataType: string 的指标）。零命中返回空表，不是报错。🔴 **但空表有两种同形的假阴性，载荷与「确实没有股票符合条件」逐字相同**：① **日期没落在报告期末**——报告期类指标在非期末日期上整列是 `null`；② **该指标不覆盖所查市场或证券类型**——覆盖面见 gangtise_indicator_search 返回的 scopeList（如预测类 frcst_* 只覆盖 A 股，用它筛港股/美股就是这种情形）。两种情形整列都是占位（" + EDE_NULL_ONLY + "），而 **null 不满足任何数值比较**，条件因此恒假。判别方法二选一：把表达式**反向再跑一次**（`F1 > 0` 与 `F1 < 一个极大值` 同时返 0 行 = 恒假，不是真无匹配），或先用 gangtise_indicator_cross_section 取回该列看是不是全 `null`。🔴 **报告期类指标（营收/净利等）必须按变量传 reportDate 且值为报告期末**：它们拒收 date 下发的 tradeDate 并直接报错，在该变量的绑定里补 parameters 即可，如 { field: 'F1', indicatorCode: 'is_op_rev', parameters: [{ paramKey: 'reportDate', paramValue: '2025-12-31' }] }。",
      input: {
        indicatorList: z
          .array(
            z.object({
              field: z
                .string()
                .regex(SCREENER_FIELD, "变量名须是 F 加正整数，如 F1")
                .describe("变量名，F 加正整数（F1/F2/...），在 expression 里引用"),
              indicatorCode: nonEmptyString.describe("该变量绑定的指标代码，如 qte_mkt_cptl"),
              parameters: z
                .array(paramPair)
                .optional()
                .describe(
                  "该变量专属参数（按变量索引，不是按指标）。⚠️ **本端点没有根级 currency/scale——量纲与币种只能在这里按变量传**：根级写法在本端点不生效，而表达式是拿指标原始值去比的，于是「市值≥500亿」若指望根级 scale 就会变成「≥500 元」——恒真、筛不掉任何股票且不报错。按变量传 scale=8，qte_mkt_cptl 才从 1688360210310.6 变成 16883.6021（亿）。"
                    + PARAM_GUIDANCE_DATED,
                ),
              noQueryDate: z.boolean().optional().describe(NO_QUERY_DATE_DESC + SCREENER_NO_QUERY_DATE_NOTE),
            }).strict(),
          )
          .min(1, "indicatorList 至少 1 个")
          .max(50, "indicatorList 单次最多 50 个变量（表达式本身也不该引用这么多；本端点按单元格计价）")
          .describe("变量到指标的绑定（至少 1 个）。每个变量绑定恰好一个指标，变量名不可重复；同一指标可以绑到多个变量以比较不同参数（如同一收盘价取两个日期），此时列名带 (F1)/(F2) 区分"),
        expression: z
          .string()
          .trim()
          .min(1, "expression 不能为空")
          .describe(
            "筛选表达式，用 && || 和括号组合各变量的比较，如 \"F1 >= 500 && F2 <= 30\" 或 \"F1 > 0 || F2 > 0\"；文本匹配写成 \"F3 contains '酒'\"。只能引用 indicatorList 绑定过的变量。⚠️ **比较值的量纲 = 该变量的原始单位**，不是你心里的单位：市值/金额类指标默认返「元」，所以「市值≥500亿」必须给 F1 按变量传 scale=8 后再写 F1 >= 500，否则就是在比「≥500 元」——恒真、筛不掉任何股票，且不会报错（量纲写错时白酒板块会从 5 只「筛」成 14 只，混进市盈率为负的票）。拿不准就先用 gangtise_indicator_cross_section 看一眼该指标返回的量级",
          ),
        securityCodeList,
        date: dateString.describe(
          dateDesc() +
            "（必填）。下发为每个变量的 tradeDate（已在 parameters 里声明 tradeDate/reportDate 的变量保留自己的，标了 noQueryDate 的变量不下发）。绑的指标吃 reportDate 时，本参数下发的 tradeDate 会被该指标拒收并报错——按变量在 parameters 里补 reportDate",
        ),
        // 有意不提供根级 currency/scale：实测服务端在本端点完全忽略它们（见 parameters
        // 描述），而表达式拿原始值比较 → 筛选条件静默失效。也不能改成「把根级值塞进每个
        // 绑定」——那会复刻截面那个根级 scale 把 qte_close 缩成 0 的污染语义。
      },
      run: async ({ client }, args) => {
        const bindings = args.indicatorList as { field: string; indicatorCode: string; parameters?: { paramKey: string; paramValue: string }[]; noQueryDate?: boolean }[]
        const expression = args.expression as string
        const securities = dedupeCodes(args.securityCodeList as string[])

        const seen = new Set<string>()
        for (const binding of bindings) {
          if (seen.has(binding.field)) {
            throw new ValidationError(`indicatorList 里变量 ${binding.field} 重复绑定：每个变量只能绑定一个指标。`)
          }
          seen.add(binding.field)
        }
        // The server accepts a variable the expression never uses while still
        // billing its column, and rejects the reverse (100003) only after a round
        // trip — so catch the reverse locally.
        for (const ref of screenerExpressionFields(expression)) {
          if (!seen.has(ref)) {
            throw new ValidationError(`expression 引用了变量 ${ref}，但 indicatorList 没有绑定它。`)
          }
        }
        // One indicatorCode under two variables (same indicator, different
        // parameters — e.g. the same price on two dates) is intended by the API
        // spec. The server used to mis-resolve it — every such binding answered
        // from the EARLIEST date among them, the one value landing in the first of
        // their columns — so this tool rejected it locally while the CLI merely
        // warned. Re-probed 2026-08-08 and it is FIXED: F1@08-07 + F2@08-06 return
        // 1309.22 / 1308.55, each on its own date, stable across repeat runs. The
        // local block is gone; keeping it would refuse a working query.
        assertCellBudget(bindings.map((b) => b.indicatorCode), securities, "gangtise_indicator_screener", 1, MAX_SCREENER_CELLS)
        const build = (also: string[]) => ({
          universe: securities,
          expression,
          // Every variable gets a date unless it opts out with `noQueryDate` — the
          // same escape hatch the cross-section has, and for the same reason:
          // indicators whose parameterList declares no date key answer `100003
          // 不支持参数 tradeDate` for the WHOLE request. `noQueryDate` is a local
          // marker and must never reach the body (see stripNoQueryDate).
          //
          // Sending `parameters: []` is how those indicators are reached here.
          // Until 2026-08-16 the server silently DROPPED such bindings (200, no
          // code, the entry gone from `indicatorList`, and a payload byte-identical
          // to a genuine no-match), which is why this tool used to inject
          // unconditionally. Re-probed 2026-08-17: the binding survives and its
          // condition applies — `scr_exchg_sctr contains '创业板'` picks 300750.SZ
          // out of a four-stock universe while `contains '不存在的板'` returns none.
          indicatorList: bindings.map((binding) => {
            // 变量绑定不走 mergeParamGroups，同名 paramKey 的口径歧义要在这里各自拦一次。
            const parameters = dedupeParameters(binding.indicatorCode, binding.parameters ?? [])
            return takesQueryDate({ parameters, noQueryDate: binding.noQueryDate }, also.includes(binding.field))
              ? {
                  field: binding.field,
                  indicatorCode: binding.indicatorCode,
                  parameters: [...parameters, { paramKey: "tradeDate", paramValue: args.date as string }],
                }
              : { field: binding.field, indicatorCode: binding.indicatorCode, parameters }
          }),
        })
        const { data, note } = await callWithTradeDate(client, "indicator.screener", args.date as string, build, bindings.map((binding) => binding.field),
          (body, field) => hasTradeDate(body.indicatorList.find((item) => item.field === field)?.parameters))
        // Gate on the STRUCTURAL emptiness, not on `securityCodeList.length`: the
        // latter counts a missing or non-array axis as "zero matched", which would
        // hand back a clean empty table for a malformed payload and bypass every
        // shape guard below. A genuine zero-match answers with four empty arrays
        // (probed 2026-08-03), so this is strictly tighter and loses nothing. A
        // response with zero securities but a populated indicatorList falls through
        // and flattens to an empty list anyway — same output, shape still checked.
        //
        // Deliberately NOT given EDE_EMPTY_HINT: for the screener a zero-row answer
        // is the ordinary "nothing matched the filter" outcome, so telling the caller
        // their codes were unrecognised would be wrong most of the time. The generic
        // registry hint (check suffixes / date range) fits this endpoint.
        if (isEmptyMatrix(data)) return contentResult(await buildToolContent(withNote({ list: [], total: 0 }, note)))
        // Validate the bindings BEFORE flattening: the `field` each column came
        // back under is the only thing tying it to the filter it came from, and a
        // swapped one renders as a perfectly ordinary table.
        const missing = checkScreenerBindings(data, bindings, expression)
        const flattened = flattenCrossSection(data)
        return contentResult(
          await buildToolContent(
            withNote(flagOmitted(flattened, {
              // A security missing from a SCREENER result is one the filter
              // excluded — that is the point of screening, not a data gap. Only a
              // missing indicator COLUMN is a real omission here.
              securities: [],
              // Report the missing bindings by their indicator code, matching what
              // the caller asked for.
              indicators: missing.map((field) => bindings.find((binding) => binding.field === field)?.indicatorCode ?? field),
            }), note),
          ),
        )
      },
    }),
  ],
}
