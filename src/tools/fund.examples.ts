import { closesWindow } from "../core/etfComponents.js"
import { paged, type ToolExamples } from "../mcp/contract.examples.js"

const P = "/application/open-fundamental/fund"
const STRATEGY = "/application/open-ai/fund/strategy-operation"
const H1 = { startDate: "2026-06-30", endDate: "2026-06-30" }

export const fundExamples: ToolExamples = {
  gangtise_fund_basic_info: [
    { title: "多只 + fieldList 原样下发", args: { fundCodeList: ["005827.OF", "510300.SH"], fieldList: ["fundName", "mainFundCode"] }, expect: { requests: [{ method: "POST", path: `${P}/basic-info`, body: { fundCodeList: ["005827.OF", "510300.SH"], fieldList: ["fundName", "mainFundCode"] } }] } },
    { title: "空代码列表在 schema 层拒绝", args: { fundCodeList: [] }, expect: { rejects: /列表不能为空/ } },
    { title: "不收日期", args: { fundCodeList: ["005827.OF"], startDate: "2026-06-30" }, expect: { rejects: /Unrecognized key.*startDate/ } },
  ],
  gangtise_fund_nav: [
    { title: "日期筛交易日", args: { fundCodeList: ["005827.OF"], startDate: "2026-09-14", endDate: "2026-09-26" }, expect: { requests: [{ method: "POST", path: "/application/open-quote/fund/nav", body: { fundCodeList: ["005827.OF"], startDate: "2026-09-14", endDate: "2026-09-26" } }] } },
    { title: "起晚于止本地拒绝", args: { fundCodeList: ["005827.OF"], startDate: "2026-09-26", endDate: "2026-09-14" }, expect: { rejects: /晚于 endDate/ } },
  ],
  gangtise_fund_fee_rate: [
    { title: "按费率类型筛", args: { fundCodeList: ["005827.OF"], feeTypeList: ["managementFee", "custodianFee"] }, expect: { requests: [{ method: "POST", path: `${P}/fee-rate`, body: { fundCodeList: ["005827.OF"], feeTypeList: ["managementFee", "custodianFee"] } }] } },
    { title: "未知费率类型在 schema 层拒绝", args: { fundCodeList: ["005827.OF"], feeTypeList: ["bogusFee"] }, expect: { rejects: /feeTypeList/ } },
  ],
  gangtise_fund_manager_info: [
    { title: "按姓名查", args: { managerNameList: ["张坤"] }, expect: { requests: [{ method: "POST", path: `${P}/manager-info`, body: { managerNameList: ["张坤"] } }] } },
    { title: "不收基金代码", args: { fundCodeList: ["005827.OF"] }, expect: { rejects: /Unrecognized key.*fundCodeList/ } },
  ],
  gangtise_fund_manager_history: [
    { title: "只收代码", args: { fundCodeList: ["005827.OF"] }, expect: { requests: [{ method: "POST", path: `${P}/manager-history`, body: { fundCodeList: ["005827.OF"] } }] } },
  ],
  gangtise_fund_asset_allocation: [
    { title: "只要一级", args: { fundCodeList: ["005827.OF"], ...H1, assetLevelList: ["level1"] }, expect: { requests: [{ method: "POST", path: `${P}/asset-allocation`, body: { fundCodeList: ["005827.OF"], ...H1, assetLevelList: ["level1"] } }] } },
  ],
  gangtise_fund_asset_size: [
    { title: "日期可省", args: { fundCodeList: ["005827.OF"] }, expect: { requests: [{ method: "POST", path: `${P}/asset-size`, body: { fundCodeList: ["005827.OF"] } }] } },
  ],
  gangtise_fund_holder_structure: [
    { title: "日期筛报告期", args: { fundCodeList: ["005827.OF"], startDate: "2025-12-31", endDate: "2026-06-30" }, expect: { requests: [{ method: "POST", path: `${P}/holder-structure`, body: { fundCodeList: ["005827.OF"], startDate: "2025-12-31", endDate: "2026-06-30" } }] } },
  ],
  gangtise_fund_top10_holders: [
    { title: "只传起点", args: { fundCodeList: ["510300.SH"], startDate: "2025-01-01" }, expect: { requests: [{ method: "POST", path: `${P}/top10-holders`, body: { fundCodeList: ["510300.SH"], startDate: "2025-01-01" } }] } },
  ],
  gangtise_fund_stock_portfolio: [
    { title: "全部持股", args: { fundCodeList: ["005827.OF"], ...H1, positionType: "all" }, expect: { requests: [{ method: "POST", path: `${P}/stock-portfolio`, body: { fundCodeList: ["005827.OF"], ...H1, positionType: "all" } }] } },
    { title: "positionType 取值在 schema 层校验", args: { fundCodeList: ["005827.OF"], positionType: "full" }, expect: { rejects: /positionType/ } },
  ],
  gangtise_fund_industry_allocation: [
    { title: "中信一级 + 重仓", args: { fundCodeList: ["005827.OF"], ...H1, industryStandard: "citicIndustry", positionType: "top" }, expect: { requests: [{ method: "POST", path: `${P}/industry-allocation`, body: { fundCodeList: ["005827.OF"], ...H1, industryStandard: "citicIndustry", positionType: "top" } }] } },
  ],
  gangtise_fund_bond_portfolio: [
    { title: "日期筛报告期", args: { fundCodeList: ["000198.OF"], ...H1 }, expect: { requests: [{ method: "POST", path: `${P}/bond-portfolio`, body: { fundCodeList: ["000198.OF"], ...H1 } }] } },
  ],
  gangtise_fund_bond_type_allocation: [
    { title: "日期筛报告期", args: { fundCodeList: ["000198.OF"], ...H1 }, expect: { requests: [{ method: "POST", path: `${P}/bond-type-allocation`, body: { fundCodeList: ["000198.OF"], ...H1 } }] } },
  ],
  gangtise_fund_fund_portfolio: [
    { title: "FOF 持基", args: { fundCodeList: ["005220.OF"], ...H1 }, expect: { requests: [{ method: "POST", path: `${P}/fund-portfolio`, body: { fundCodeList: ["005220.OF"], ...H1 } }] } },
  ],
  gangtise_fund_fund_type_allocation: [
    { title: "没有持仓类型参数", args: { fundCodeList: ["005220.OF"], positionType: "all" }, expect: { rejects: /Unrecognized key.*positionType/ } },
    { title: "日期筛报告期", args: { fundCodeList: ["005220.OF"], ...H1 }, expect: { requests: [{ method: "POST", path: `${P}/fund-type-allocation`, body: { fundCodeList: ["005220.OF"], ...H1 } }] } },
  ],
  gangtise_fund_etf_pcf_header: [
    { title: "只收代码", args: { fundCodeList: ["510300.SH"] }, expect: { requests: [{ method: "POST", path: `${P}/etf-pcf-header`, body: { fundCodeList: ["510300.SH"] } }] } },
  ],
  gangtise_fund_etf_pcf_components: [
    { title: "没有日期参数", args: { fundCodeList: ["510300.SH"], endDate: "2026-09-30" }, expect: { rejects: /Unrecognized key.*endDate/ } },
    { title: "只收代码", args: { fundCodeList: ["510300.SH", "159919.SZ"] }, expect: { requests: [{ method: "POST", path: `${P}/etf-pcf-components`, body: { fundCodeList: ["510300.SH", "159919.SZ"] } }] } },
    {
      title: "按名称补代码：三个全市场板块各取一次，表里没有的名称走搜索，候选取实时行情核对；A / H 同名的行再取日 K 核对另一市场",
      args: { fundCodeList: ["517180.SH"] },
      upstream: (req) => {
        if (req.endpoint === "fund.etf-pcf-components") return { data: { list: [{ fundCode: "517180.SH", serialNumber: 1, componentName: "中国移动", close: 77.3 }, { fundCode: "517180.SH", serialNumber: 2, componentName: "申赎现金", close: null }] } }
        if (req.endpoint === "reference.sector-constituents") return { data: { list: [{ "1000000002": { gtsCode: "600941.SH", gtsName: "中国移动" }, "1000002615": { gtsCode: "00941.HK", gtsName: "中国移动" }, "1000002618": { gtsCode: "AAPL.O", gtsName: "苹果" } }[(req.body as { sectorId: string }).sectorId]] } }
        if (req.endpoint === "quote.realtime") return { data: { total: 2, fieldList: ["securityCode", "preClose", "latestPrice"], list: [["600941.SH", 101.3, 100.7], ["00941.HK", 77.3, 78.1]] } }
        if (req.endpoint === "quote.day-kline") return { data: { total: 2, fieldList: ["securityCode", "tradeDate", "close"], list: [["600941.SH", "2026-10-27", 101.3], ["00941.HK", "2026-10-27", 77.3]] } }
        return undefined
      },
      expect: { requests: [
        { method: "POST", path: `${P}/etf-pcf-components`, body: { fundCodeList: ["517180.SH"] } },
        ...["1000000002", "1000002615", "1000002618"].map((sectorId) => ({ method: "POST" as const, path: "/application/open-reference/sectors/constituents", body: { sectorId } })),
        { method: "POST", path: "/application/open-reference/securities/search", body: { keyword: "申赎现金", top: 10 } },
        { method: "POST", path: "/application/open-quote/quote/realtime", body: { securityList: ["600941.SH", "00941.HK"] } },
        { method: "POST", path: "/application/open-quote/kline/daily", body: { securityList: ["600941.SH", "00941.HK"], ...closesWindow(), fieldList: ["securityCode", "tradeDate", "close", "preClose"], limit: 10_000 } },
      ] },
    },
  ],
  gangtise_fund_etf_share_change: [
    { title: "日期筛交易日", args: { fundCodeList: ["510300.SH"], startDate: "2026-09-01", endDate: "2026-09-30" }, expect: { requests: [{ method: "POST", path: `${P}/etf-share-change`, body: { fundCodeList: ["510300.SH"], startDate: "2026-09-01", endDate: "2026-09-30" } }] } },
  ],
  gangtise_fund_strategy_operation: [
    { title: "默认取满一页 100 条，按公告类型与发布时间筛", args: { fundCodeList: ["110011.OF"], announcementType: "periodicReport", startTime: "2026-06-01 00:00:00", endTime: "2026-12-01 00:00:00" }, expect: { requests: [{ method: "POST", path: STRATEGY, body: { fundCodeList: ["110011.OF"], announcementType: "periodicReport", startTime: "2026-06-01 00:00:00", endTime: "2026-12-01 00:00:00", from: 0, size: 100 } }] } },
    { title: "结果不满一页：只计一次，不复看 total 之后一行", args: { fundCodeList: ["110011.OF"] }, upstream: paged(3), expect: { requests: [{ method: "POST", path: STRATEGY, body: { fundCodeList: ["110011.OF"], from: 0, size: 100 } }] } },
    { title: "fetchAll 按 100 一页取，只计两次", args: { fundCodeList: ["110011.OF"], fetchAll: true }, upstream: paged(150), expect: { requests: [
        { method: "POST", path: STRATEGY, body: { fundCodeList: ["110011.OF"], from: 0, size: 100 } },
        { method: "POST", path: STRATEGY, body: { fundCodeList: ["110011.OF"], from: 100, size: 50 } },
      ] } },
    { title: "预估超过 1000 积分（200 次请求）：只取首页、报出估算后拒绝", args: { fundCodeList: ["110011.OF"], fetchAll: true }, upstream: paged(20_001), expect: { rejects: /预计取 20001 条（5 积分\/次，每次最多 100 条，共 201 次），约 1005 积分.*confirmCost/, requests: [
        { method: "POST", path: STRATEGY, body: { fundCodeList: ["110011.OF"], from: 0, size: 100 } },
      ] } },
    { title: "公告类型在 schema 层校验", args: { fundCodeList: ["110011.OF"], announcementType: "annual" }, expect: { rejects: /announcementType/ } },
  ],
}
