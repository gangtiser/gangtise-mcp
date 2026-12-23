# 更新日志

> README 顶部只放最近 5 个版本的一行摘要 + 历史里程碑；本文件是完整历史明细（中文），回溯至 0.1.3。

### 0.3.16 (2026-12-23)

新增边际变化 `gangtise_marginal_change`（10 积分/次）与基金投资策略与运作要点 `gangtise_fund_strategy_operation`（5 积分/次）；积分预估保护覆盖按次计费的翻页列表；三大报表与 `gangtise_top_holders` 所问年份或日期早于账号可查起点时整条报 `110003`。默认列出 129 个工具，`core` 为 97 个。

**⚠️ 要留意的**

- **三大报表与 `gangtise_top_holders`：`fiscalYear`、`startDate` 或 `endDate` 早于账号可查起点时整条报 `110003`**，报错写明可查起点，不返回起点之后的那部分。把年份或日期移到起点之后再查；要可查范围内的全部报告期，`period`、`fiscalYear` 与日期区间都不传。依赖结果里「早于账号可查范围」那条 `_note` 的，改为处理这条报错。
- **只给 `endDate` 时只返回其前一段的报告期**：三大报表与 `gangtise_top_holders` 约三年，`gangtise_main_business` 约一年。要更早的同时给 `startDate`；只给 `endDate` 取过「截至某日的全部报告」的，请重取。
- **`gangtise_main_business` 较早的报告期可能不返回、也不报错**：区间内 0 行不等于公司没有披露。
- **港股、美股的可查起点落在公司某一财年中间时**，按该 `fiscalYear` 只返回起点之后的报告期，不报错。
- **`period` 同时含 `latest` 与其他取值、又带 `fiscalYear` 或日期时**，三大报表各市场与 `gangtise_top_holders` 都另加上最新一期，`_note` 点名所问范围之外的报告期。
- **`gangtise_fund_etf_pcf_components`**：没有价格可核对时，同名、分处两个交易所的两只股票（或一只股票与一只债券）分不开，`componentCode` 为 `null`；0.3.15 及更早版本在这种情况下填的是与 ETF 同一交易所的那只，用过这类代码的请核对。两个交易所都有的同一只债券取与 ETF 同一交易所的。

**新增**

- **`gangtise_marginal_change`**（`core`，10 积分/次）：一家 A 股或港股公司近期在经营、产品、订单、业绩预期等方面的变化，按日期倒排、逐条标注主题与变化方向，返回 Markdown。篇幅长时按大响应落盘，最新的在开头；文末 `<reference>` 里是引用出处的 JSON。
- **`gangtise_fund_strategy_operation`**（`extended`，5 积分/次）：从招募说明书与季报、中报、年报提炼的投资策略、运作、市场观点与后市计划，每条要点附公告原文摘录。一行是一只基金代码 × 一份公告，按发布时间倒序，可按公告类型与发布时间筛。每次请求最多 100 条、按请求次数计费：`size` 默认 100，100 以内同价，`fetchAll` 每 100 条计一次。A / C 等份额内容相同，只传一个份额即可。
- **指标搜索可搜到更多基金指标**：申赎状态与限额、费率、评级、基金经理、发行，以及历史某日的 ETF 申赎参数（`fund_etf_*`）。`gangtise_fund_etf_pcf_header` 只有最新一份清单，历史参数用 `gangtise_indicator_cross_section` 取。

**变更**

- **积分预估保护**（`GANGTISE_MCP_COST_LIMIT`）覆盖按次计费的翻页列表：按请求次数估算，超过阈值时报错写明次数与积分，确认后传 `confirmCost: true`。
- `GANGTISE_BASE_URL` 不是 `http://` / `https://` 地址时启动即报错。
- 环境里 `HOME` 为空时，token 缓存不读写当前目录，每次启动重新登录；要缓存时设 `HOME` 或 `GANGTISE_TOKEN_CACHE_PATH`。
- 首行晚于起点的 `_note` 按数据类型区分原因：日 K 与资金流向停牌期间照常有行，只提示可能上市较晚；`gangtise_minute_kline` 停牌期间没有行，另提示可能复牌较晚，0 行的提示也写明这一点。
- 一页纸、投资逻辑、同业对比、调研提纲、边际变化：该证券没有内容时返回「暂无相关 AI 生成内容」的说明，不再报错，无须重试。
- 指标编码不存在的报错（`100003`）提示用 `gangtise_indicator_search` 查准确编码。
- 依赖：间接依赖 `cross-spawn` 升到 7.1.2（安全更新）。

### 0.3.15 (2026-11-28)

美股报表跨多个财年改为一次请求、各年都返回，不再要求给 `fiscalYear` 或 `startDate`；港股、美股报表的 `fiscalYear` 都按公司财年；三大报表与 `gangtise_top_holders` 在 `period` 里的 `latest` 取到所问年份或日期之外的报告期时带结果提示；三大报表区间开头被账号可查的历史范围截断时，经接口确认后带结果提示；`gangtise_indicator_search` 写明三条会影响取数结论的指标口径。工具不变，默认列出 127 个工具，`core` 仍为 96 个。

**⚠️ 要留意的**

- **港股报表的 `fiscalYear` 按公司财年**，即返回行的 `fiscalYear`，与 `period` 标签的年份一致（统一入口与 legacy 档 3 个港股工具）：3 月财年的公司 `fiscalYear: [2027]` 返回「2027一季报」「2027半年报告」（期末 2026-06-30、2026-09-30），`[2026]` 是 2025 年 4 月到 2026 年 3 月的四期。⚠️ 按 0.3.12 起的参数说明用 `fiscalYear` N−1 取标签为 N 年季报的，现在取到的是上一财年，按标签年份重取。美股同样按公司财年，`period` 标签不带年份，以返回行的 `fiscalYear` 为准。按期末所在自然年取改用日期区间。
- **三大报表按年份或日期取时，早于账号可查范围的报告期不返回、不报错**，只在整段日期或全部年份都在范围外时报 `110003`。工具会多发免费请求向接口确认：按日期取时，`startDate` 早于账号可查范围则结果里的 `_note` 说明返回的只是可查范围内的部分；按 `fiscalYear` 取时，`_note` 列出早于可查范围、因而没有返回的年份。确认在工具调用开始后 5 秒内没有完成就不再等，结果照常返回、不带这条提示。`startDate` 在可查范围内时，上市较晚或披露频率较低的公司不会带这条提示；可查范围内仍没有的报告期，是公司那时没有报告。
- **`gangtise_top_holders` 按日期取时同样截断**：日期整段在范围外、`period` 不含 `latest` 时返回空结果，空结果的提示写明了这一点（`latest` 与其他报告期同传时只返回最新一期，`_note` 说明范围内一期也没有）。区间开头部分被截断时本接口确认不了，结果不带提示，按返回行的 `reportPeriod` 核对覆盖。
- **`period` 同时含 `latest` 与其他取值、又带 `fiscalYear` 或日期时，`latest` 那一期不受年份与日期约束**：A 股报表与 `gangtise_top_holders` 另加上最新一期；所问年份整段早于账号可查范围时，三大报表各市场都只返回最新一期。结果里有所问范围之外的报告期时 `_note` 点名，去掉 `latest` 即只留所问范围；所问范围内一期都没有返回时 `_note` 另说明去掉 `latest` 也取不到。`period` 只给 `latest` 又带年份或日期时仍本地拒绝。
- **`gangtise_indicator_search` 写明三条指标口径**：商誉减值准备 `gdwl_imp_note` 的正负号不统一（同一公司跨年也会翻号），加总、筛选前先取绝对值，个别公司的商誉账面价值 `gdwl_bv_note` 与「原值 − 减值」对不上；金融类公司管理费用附注的分项与合计不是同一口径，分项可能大于合计；`fund_track_idx_code` 对非指数基金也有值（取业绩比较基准里的第一个指数），判断是否指数基金用 `gangtise_fund_basic_info` 的 `isIndexFund`。⚠️ 按这几个指标加总、筛选或判断基金类型的，按上述口径重算。

**变更**

- **美股报表**（统一入口与 legacy 档 3 个美股工具）跨多个财年时一次请求，各年各期都返回；不给年份与日期时返回全部历史报告期，与 A 股、港股一致。不再拒绝不带年份与日期的请求，也不再有分段相关的报错与 `_note`。
- 港股、美股利润表与现金流量表的 `period: ['latest']` 结果不再附带单季行的 `_note`。
- 三大报表的时点说明写明 `earliestAnncDate` 只有 A 股报表返回。
- `gangtise_indicator_cross_section` / `gangtise_indicator_screener` 的 `noQueryDate` 说明补上基金资料类 `fund_*`（主代码、成立日期、是否 ETF、业绩比较基准、上市日期等）；同族其余的净值、规模、分类、收益排名、定开与跟踪标的等仍要 `tradeDate`。

### 0.3.14 (2026-11-26)

`gangtise_valuation_analysis` 写明分位与均值按所查区间统计；ETF 申赎清单的成分代码只在唯一一只候选证券对得上时才填，分不开的行为 `null`；`gangtise_realtime` 写明停牌证券的价格可能为 `0`；截面与条件选股里 `reportDate` 与 `tradeDate` 都必填的指标只给 `reportDate` 即可。工具与参数不变，默认列出 127 个工具，`core` 仍为 96 个。

**⚠️ 要留意的**

- **`gangtise_valuation_analysis` 的 `percentileRank` / `average` / `median` / `upper1Std` / `lower1Std` 按所查的 `startDate`..`endDate` 区间统计**，工具描述已写明：
  - 区间就是分位的回看窗口：要「近 5 年分位」把 `startDate` 设到 5 年前；只查几天得到的是这几天内的分位，只查一天恒为 100。
  - 不传 `startDate` 按近一年；`limit` 只截返回的行，不改变统计区间。
  - ⚠️ 用短区间取过分位并当作历史分位用的，按需要的回看窗口重取。
- **`gangtise_fund_etf_pcf_components` 的 `componentCode`** 在清单价格滞后于行情、日 K 尚未更新到清单那天、同一市场两只证券都对得上该行价格（如名称完全一致的一只与名称更长的另一只）等情形下，此前可能补成同名或名称相近的另一只证券；这些行现在为 `null`，`_note` 照旧列出。按代码使用成分清单的，`null` 的行按名称另行核对。
- **`gangtise_realtime` 的停牌证券**多数返回停牌前的价格（`latestPrice` 等于 `preClose`），也有 `latestPrice` 与 `preClose` 都为 `0` 的（`tradeStatus` 为「停牌暂停交易」的 A 股）：按 `0` 算涨跌或市值是错数，停牌前的价格用 `gangtise_day_kline` 的 `close`。`gangtise_day_kline` 里停牌的个股每个交易日照常有一行（`close` 沿用停牌前的收盘价，`pctChange` / `volume` / `amount` 为 `0`），判断停牌看 `volume`，不看有没有这一行。两个工具的描述已写明。

**变更**

- **ETF 成分代码的匹配规则**（接口只返回成分名称，代码由本工具按名称匹配补上）：
  - **按价格采用**：没被排除的候选只剩一只，且它在确定的日子收在该行价格上。确定的日子：用清单里只对应一只证券的行推出清单价格所属那天（清单价格可能滞后于行情，A 股与港股各自定日期）；推不出时，是实时行情的昨收与最新价那两个交易日。
  - **排除一只候选要有完整的证据**：它近期每个交易日的收盘价都看得到、且没有一天收在该行价格上。日 K 不全、行情或日 K 查询失败的都不算排除；在别的日子收在该行价格上的候选也不算排除。停牌的证券同样按日 K 逐日核对。
  - **价格定不下来时看涨跌幅**：只有一只候选在某天的收盘价与涨跌幅都和该行相同、其余没被排除的候选在该价格的日子涨跌幅都不同，就是它。
  - **分不开的不取**：价格与涨跌幅都分不开的候选不止一只时（不论是否同一市场），该行为 `null`；名称完全一致的证券也不比名称更长的候选（如 A 股「中国石油」与港股「中国石油股份」）优先。
  - **没有价格可核对时**（债券、行情不认识的证券，或唯一没被排除的候选近期价格看不全）：成分都在同一市场的 ETF 取该市场里名称完全一致、且没被排除的那只；同一只债券在两个交易所都有时取与 ETF 同一交易所的。还有不止一只能核价的候选没被排除时不按名称取。
  - 一行定下后其余行重新核对，结果与行的顺序无关；两行同时指向同一只证券时两行都为 `null`。
- **`gangtise_indicator_cross_section` / `gangtise_indicator_screener`：`reportDate` 与 `tradeDate` 都必填的指标只给 `reportDate` 即可**（`div_cash_yld`，`finc_pe` / `finc_ps` / `finc_peg` / `finc_pcf_op` / `finc_pcf_ncf` 等；以 `gangtise_indicator_search` 的 `parameterList` 为准）：
  - 接口以缺 `tradeDate` 拒绝、且报错只说这一件事时，本工具把 `date` 作为被点名指标（条件选股是被点名的变量）的 `tradeDate` 补上、重发一次，结果的 `_note` 写明。
  - 要用的交易日不是 `date` 时，把 `reportDate` 与 `tradeDate` 都写进该指标的 `parameters`。
  - 不重发的情形，按报错逐个改：同一请求里还有别的指标以别的原因被拒；该指标声明了 `noQueryDate`。
- **`gangtise_lookup` 的券商机构表（`broker-orgs`）**：`C800103710` 的名称改为「加拿大国民银行」。
- **只收 A 股的工具**：`gangtise_valuation_analysis`、`gangtise_top_holders`、`gangtise_main_business`、`gangtise_earning_forecast` 的描述写明只收 A 股；这类工具收到港股、美股、基金或指数代码（`120001 非有效A股`）时，报错提示说明本工具只收 A 股股票代码，传的是全市场关键字时提示核对拼写。
- **`gangtise_main_business`** 的描述写明：同一报告期可能同时有汇总项（总计、上级分类）与其下级分类的行，整列求和会重复计算；该期未披露的分类各列为 `null`。

### 0.3.13 (2026-11-23)

新增环境变量 `GANGTISE_PROXY`，可经 HTTP 代理访问接口；连不上接口或代理时，报错末尾说明该查什么；登录失败最多试 3 次即报错；不自动重放的下载在取文件那一步失败时直接报错、不重发下载请求。工具与参数不变，默认列出 127 个工具，`core` 仍为 96 个。

**新增**

- **环境变量 `GANGTISE_PROXY`**：查询、下载与上传都经这个 HTTP(S) 代理转发，写成 `http://代理主机:端口`，带账号写成 `http://用户名:密码@代理主机:端口`（特殊字符按 URL 编码；只有用户名或只有密码时同样发出认证）。
  - **只读这一个变量，不读 `HTTPS_PROXY` / `HTTP_PROXY` / `ALL_PROXY`**：那几个变量常是为别的流量设的，跟随它们会改变请求的出口地址。
  - 只写协议、主机与端口，协议为 `http://` 或 `https://`；PAC 文件地址不是代理地址。写法不对、或账号里的特殊字符没按 URL 编码时启动即报错，报错不回显取值。
  - 设了 `GANGTISE_VERBOSE=1` 时，stderr 打印所用代理的主机与端口，不含账号。
  - 代理对隧道请求的应答限时 10 秒，`GANGTISE_TIMEOUT_MS` 更小时按它。端口收到请求就断开、不应答，或回的不是 HTTP（例如填成了 SOCKS 端口）时，三次尝试后报错。
  - 代理临时拒绝建立隧道（429、500、502、503、504）时按 `Retry-After` 与退避自动重试，不自动重放的接口也一样（这时请求还没发往接口）；407、403 等不重试。

**变更**

- **连不上时，报错末尾说明该查什么**（连接被拒、超时、域名解析失败、无路由）：
  - 没设代理：检查网络与 `GANGTISE_BASE_URL`；须经代理出网时在 MCP 配置的 env 里设 `GANGTISE_PROXY`。环境里设了 `HTTPS_PROXY` 这类变量时点名它（不回显取值），提示把 `GANGTISE_PROXY` 设成同一地址。
  - 设了代理：分别说明连不上代理、代理要求认证（地址里没写账号）、代理拒绝了地址里的账号、代理没有接通到接口地址、代理在限时内没有应答、端口没有按 HTTP 代理应答。
  - 下载接口已经应答、去它给出的地址取文件那一步连不上时，单独说明是取文件这一步。
  - 主机有多个地址（如 `localhost`）都连不上时，报错列出每次尝试的原因。
- **登录失败时**（网络不通、服务端错误、限流）：
  - 登录最多试 3 次即报错。⚠️ 登录接口的故障持续超过一两秒时，这次调用直接报错，稍后重试即可。
  - 报错前再读一次本地 token 缓存：同时运行的 gangtise CLI 或另一个 MCP 进程在这期间登录成功的，等这次登录的请求都沿用它的 token。
- **不自动重放的下载**（`gangtise_download` 的 `summary` / `pamirs_summary` / `foreign_report` / `my_conference`，及 legacy 档对应的旧下载工具）：下载接口已经应答、去它给出的地址取文件那一步失败（连接失败或限流）时直接报错，不重发下载请求。
  - ⚠️ 网络恢复后重试即可；重试会再请求一次下载接口，按篇计费。
  - 其余下载照旧自动重试。
- **下载跳转后的鉴权失败**：跳转到其他站点（协议、主机或端口不同）之后请求不再携带 token，这时的鉴权失败直接报错，不重新登录、不重发下载请求。只在原站内跳转、回 token 失效时，自动重放的下载照旧重新登录后重下，不自动重放的下载直接报错。
- 依赖：`undici` 固定为 7.30.2。

### 0.3.12 (2026-11-22)

三大报表与十大股东按年份、日期或报告期单独查询不再本地拒绝，不带条件时返回全部历史报告期；美股报表跨多个财年时逐年 / 分段请求后合并；港股报表 `fiscalYear` 的年份口径写进参数说明；研报图表按发布时间筛选。默认列出 127 个工具，`core` 仍为 96 个。

**⚠️ 要改调用的**

- **三大报表（含 legacy 档 8 个旧报表工具）与 `gangtise_top_holders` 不带 `period`、`fiscalYear` 与日期时返回全部历史报告期**，不再是最新一期；只要最新一期传 `period: ['latest']`。
- **年份、日期与 `period` 可以单独传**：只给 `fiscalYear: [2019]` 返回该年各期，只给 `period: ['annual']` 返回全部年报。`period` 只给 `latest` 又带了 `fiscalYear` 或 `startDate` / `endDate` 时仍本地拒绝、不发请求——本接口这时返回全部报告里的最新一期，年份与日期不起作用。
- **美股报表**（统一入口与 legacy 档 3 个美股工具）须给 `fiscalYear` 或 `startDate`，只要最新一期用 `period: ['latest']`；两者都不给、或只给 `endDate` 时本地拒绝。本接口一次跨多个财年时每种报告期 × 报表类型只返回其中一年（不一定是最新那年）、不报错，不给年份与日期时同样如此。

**变更**

- **美股报表跨多个财年时分段请求**：按 `fiscalYear` 逐年、按日期区间每段不超过 363 天各请求一次再合并，一次调用即可取到多年数据。整段超出账号可取时间范围的分段跳过并在 `_note` 里合并成区间列出，全部超出时照常报 `110003`；要分的段数超过 180 时本地拒绝，请缩短区间或少给几个 `fiscalYear`。
- **三大报表的多期结果按 `endDate` 降序排列**（最新在前）。
- **三大报表 `period: ['latest']`**：港股、美股的利润表与现金流量表这时可能多返回一行 `period` 为空、与累计行同一 `endDate` 的最近一个季度单季值，两行先后不固定；结果里出现这种行时写 `_note` 点明它的区间，别与累计那行混用。
- **`gangtise_report_image_list`**：`startTime` / `endTime` 按研报发布时间 `publishTime` 筛选。

**说明**

- **港股报表的 `fiscalYear`**（统一入口与 legacy 档 3 个港股工具）按 `endDate` 所在自然年筛选，返回行的 `fiscalYear` 同此；非 12 月财年的公司 `period` 标签按公司财年——3 月财年的「2027一季报」期末是 2026-06-30，要用 `fiscalYear: [2026]` 取。美股按公司财年。

### 0.3.11 (2026-11-14)

A 股单季报表可取第二、第四季度；主营构成的报告期筛选参数改名为 `period` 并生效；三大报表与十大股东只传 `latest` 以外的 `period`、不带年份或日期时本地拒绝。默认列出 127 个工具，`core` 仍为 96 个。

**⚠️ 要改调用的**

- **`gangtise_main_business`**：按中报 / 年报筛选的参数由 `periodList` 改名为 `period`（取值不变：`interim` / `annual`），`periodList` 不再接受。用 `periodList` 取到的结果包含全部报告期，按年报或中报汇总过的请改用 `period` 重取。
- **A 股单季报表**（`gangtise_income_statement` / `gangtise_cash_flow` 带 `quarterly: true`，以及 legacy 档 `gangtise_income_statement_quarterly` / `gangtise_cash_flow_quarterly`）：`period` 取值为 `q1` / `interim`（第二季度）/ `q3` / `annual`（第四季度）/ `latest`，与累计口径同名；`q2` / `q4` 不再接受。返回行的 `period` 仍是报告名：「2025年报」那行是第四季度的单季值，不是全年累计，读数时别当成年报。
- **三大报表（含 legacy 档 8 个旧报表工具）与 `gangtise_top_holders`**：传了 `latest` 以外的 `period` 时须同时传 `fiscalYear` 或 `startDate` / `endDate`，否则本地拒绝、不发请求——只给 `period` 时本接口返回最新一期，`period` 不起作用。要某年年报写 `fiscalYear: [2025], period: ['annual']`；只给 `startDate` 配 `period` 取该日以来的各期。

### 0.3.10 (2026-11-14)

新增海外观点列表与海外观点账号搜索，`gangtise_opinion_detail` 可取海外观点全文；三大报表与十大股东按年份或日期查时须同时传 `period`；ETF 成分补代码排除同名候选要有日 K 证据。默认列出 127 个工具，`core` 仍为 96 个。

**⚠️ 要改调用的**

- **三大报表（`gangtise_income_statement` / `gangtise_balance_sheet` / `gangtise_cash_flow`，以及 legacy 档按市场与单季拆开的 8 个旧报表工具）与 `gangtise_top_holders`**：传了 `fiscalYear` 或 `startDate` / `endDate` 时须同时传 `period`（`latest` 以外的取值），否则本地拒绝、不发请求。`period` 缺省或只给 `latest` 时本接口返回最新一期，年份与日期区间都不起作用。要某年年报写 `fiscalYear: [2019], period: ['annual']`，要全年各期就列出各期；只要最新一期就去掉年份与日期。

**新增**

- **`gangtise_overseas_opinion_list`**（extended，**0.1 积分/条**）：海外媒体、投资人、分析师等账号发布的帖子，每条附中文翻译；列表只回原文前 200 字 `brief` 与译文 `briefTranslate`。
  - 筛选：`accountIdList`（账号 ID）、`securityList`（须带市场后缀，如 `NVDA.O`；后缀存在但市场不对返回空结果、不报错）、`categoryList`（`opinion` / `news` / `dataAnalysis` / `promotion`）、`industryList`（GICS 一级行业 `107700001`–`107700011`，用 `gangtise_constant_list category=gicsIndustry` 查；申万码、中信码报 `100005`）、`regionList`（`cn` / `cnHk` / `cnTw` / `us` / `jp` / `kr` / `uk` / `gl`）、`originalFlag`（`1` 原创 / `0` 转发）、`keyword`、`startTime` / `endTime`（发布时间）、`rankType`
  - 一条可同属多个类别，按类别分批拉再合并要按 `overseasOpinionId` 去重；`categoryList` 为空的帖子只在不传 `categoryList` 时返回。转发帖的 `brief` 是转发者的评论，原帖在 `forwardPost`
  - 单页 50 条；按偏移最多取到前 10000 条，超出时结果标 `_partial`（`window_cut`），按时间分段取。`startTime` 早于账号可查范围的下界时整段报 `110003`，不会从下界起截断返回。多页拉取受积分预估保护
- **`gangtise_overseas_account_search`**（extended，免费）：按英文账号名片段查海外观点账号 ID（子串匹配、不区分大小写，中文名查不到），供 `accountIdList` 使用；支持 `from` / `size` 与 `fetchAll`。
- **`gangtise_opinion_detail` 的 `kind=overseas`**（**10 积分/条**）：按 `overseasOpinionId` 取海外观点全文 `content` 与译文 `contentTranslate`，20 个一批；缺正文的 ID 同样列在 `missingIds`，超时或 5xx 不自动重发。工具的积分标签改为「按观点类型」，`kind` 说明里写明各类单价（内资 / 外资 30/条，海外 10/条）。

**变更**

- **`gangtise_fund_etf_pcf_components` 补代码**：同名证券在两个市场都有时，排除另一市场那只要有它的日 K 收盘价对不上作依据；只有实时行情对得上、日 K 缺失或从更晚的日子才开始的，不作为排除依据，定不下的行留 `null` 并列在 `_note`。
- **`gangtise_file_parse`**：前 1KB 内没有 `%PDF-` 文件头的文件在上传前拒绝，改了后缀的非 PDF 不再按页计费。
- **`gangtise_file_parse` / `gangtise_drive_upload`**：`filePath` 指向本服务存放访问令牌的位置（`~/.config/gangtise/`，或 `GANGTISE_TOKEN_CACHE_PATH` 指向的文件）时在发请求前拒绝；按系统实际到达的路径判断，软链与 `..` 绕不过去。
- **成功响应却没有数据体时报错**：三大报表、主营、十大股东、各参考类搜索与常量、EDB / 指标 / 研报图表搜索、股票池成分与云盘目录，成功响应的数据体是 `null` 或形状不对时报错并带 traceId，不再当作空结果。查不到时这些接口返回空列表或空对象，照常按空结果处理。
- 依赖：`undici` 升到 7.30.2。

**说明更正**

- `gangtise_securities_search`：带 `category` 只返回该类别；不带时按公司简称查，同名可转债可能排在正股前面，查股票请带 `category=['stock']`。
- `gangtise_official_account_search`：`keyword` 匹配的是公众号名称，名称用简称的公众号按机构全称查不到（`东吴证券` 0 行，`东吴` 能查到），0 行时换简称再查。
- `gangtise_pamirs_summary_list`：返回行的 `categoryList` / `marketList` 只在按这两个字段筛选时完整，其余查法下 `categoryList` 为空、`marketList` 不含 `aShares` / `usChinaConcept`；要按类别或市场分组就逐个值各查一遍。
- `gangtise_fund_top10_holders`：2026 年中报起，除另有披露规则的产品（如 REITs）外，基金中报不再披露前十大持有人，这一期查不到属正常。
- `gangtise_indicator_search`：所属行业 `scr_indu_citic` / `scr_indu_sw` / `scr_indu_gics` 须传 `industryLevel`（`0` 全路径、`1`–`4` 各级）。
- `gangtise_report_image_list`：`startTime` / `endTime` 目前不生效，带不带返回同样的结果；要限定时间，按返回的 `publishTime` 自行过滤。

### 0.3.9 (2026-11-07)

新增 AI 专家情报与指数成分股权重两个工具，`gangtise_download` 可下载群消息里的文件；群消息列表的类别新增音频 / 视频；ETF 成分补代码按涨跌幅区分同名的 A / H 股。默认列出 125 个工具，`core` 仍为 96 个。

**⚠️ 要改调用的**

- **`gangtise_wechat_message_list` 的 `categoryList`**：文档类消息的取值是 `document`，`documents` 不再接受（本地拒绝）；新增 `audio`、`video`。

**新增**

- **`gangtise_expert_intel`**（extended，**20 积分/条**，默认一次 20 条约 400 积分）：AI 从专家会议、会议纪要提炼的个股情报，一条为主体公司 + 核心观点标题 + 内容标签 + 正文，附关联证券、研究方向与题材，按发布时间倒序。
  - 筛选：`securityList`（须带市场后缀，任一关联证券命中即返回）、`researchAreaList`（中信码 `1008001xx`；申万码与方向码返回空结果、不报错）、`conceptList`、`tagList`（纯文本标签，如 `景气上行` / `超预期`）、`keyword` + `searchType`（`1` 只搜标题，缺省为标题 + 正文；标题不含公司名，按公司查用 `securityList`）、`startTime` / `endTime`（发布时间，只写日期的结束时间含当天整天）。不同筛选之间为「且」，同一筛选的多个取值为「或」
  - 写错的研究方向 / 题材 ID 与标签、后缀与代码市场对不上的证券代码都返回空结果、不报错
  - 单页 50 条；`fetchAll` 或 `size` 超过单页时按积分预估保护，超过阈值须 `confirmCost: true`；超时或 5xx 不自动重发
- **`gangtise_index_weight`**（extended，免费）：传 `indexCodeList` + `tradeDate`，返回该日全部成分股及权重（`weight`，单位 %，最多四位小数；同一指数合计约为 100）。不分页，多个指数合在一个列表里按 `indexCode` 区分。
  - 权重按每月最后一个交易日提供：其他交易日、非交易日与写错的指数代码都返回空结果、不报错，空结果的 `_hint` 指向日期与代码；有指数没取到时 `_note` 点名
- **`gangtise_download` 的 `kind=wechat_message`**（免费）：`id` 传 `gangtise_wechat_message_list` 返回的 `msgId`（引用里的文件用 `quoteMsg.quoteMsgId`），下载 document / image / audio / video 消息的文件。
  - 一律按原字节落盘、用服务端给的文件名，返回文件路径；`.txt` / `.json` / `.html` 这类文本文件也不解码、不内联
  - `130005` = 该消息是 text / url、没有文件；`130003` = 消息不存在、无权访问或文件已不可用，重试不会变

**变更**

- **`gangtise_fund_etf_pcf_components` 补代码**：同名证券在两个市场都有、价格定不了是哪只时，再用该行的涨跌幅 `pctChange` 核对；涨跌幅也定不了的行留 `null`，不按其余各行所在的市场补。请求数不变。
- **`130003` / `130005` 报错提示**补上群消息文件下载时的含义。

**说明更正**

- `gangtise_indicator_search`：
  - 所属行业改指 `scr_indu_citic` / `scr_indu_sw` / `scr_indu_gics`（`industryLevel` 可选）；`scr_indu` 预计下线、已搜不到，恒生行业暂时只能用它的 `industryType=3`
  - 港 / 美股估值历史分位走 EDE 的 `finc_*_quantile`（`sDate` 必填，各指标覆盖的市场以 `scopeList` 为准）；A 股仍用 `gangtise_valuation_analysis`
  - 基金同类排名 `fund_ret_rank` / `fund_ret_rank_pct` 的「同类」是 `industryLevel` 那一级的 `fund_cls1_typ` / `fund_cls2_typ`，同分类的基金分母相同
- 截面与条件选股的 `noQueryDate`：三个行业组合指标不必传 `tradeDate`；`scr_concept` 必填 `tradeDate`，不要给它加 `noQueryDate`。

### 0.3.8 (2026-11-02)

新增个股笔记四个工具与板块资金流向；股票池可查所属租户的池；日程四个列表可按收录时间筛选；证券级指标时序不传 `calendarType` 时由服务端按指标定日期轴；ETF 成分补代码在跨市场情形下更稳妥。默认列出 123 个工具，`core` 仍为 96 个。

**⚠️ 要改调用的**

- **`gangtise_indicator_time_series` 不传 `calendarType`**：日期轴由服务端按指标定——交易日类给交易日，报告期类给区间内的报告期末（03-31 / 06-30 / 09-30 / 12-31），两类混查给两者日期的并集。纯行情序列结果不变；报告期类指标不再返回大量全 `null` 的逐日行。`calendarType` 新增 `RD`（报告期）。
  - 一致预期类指标（`frcst_*`）不传时走交易日，节假日里变动的预测值不在其中；要逐日序列传 `ND`
  - 区间里没有报告期末的报告期类查询（如只查 5 月）、只查长假的交易日类查询返回空表，`_hint` 先指日期轴
  - 不传 `calendarType` 时，因日期多而超出单元格上限的请求由接口报 `100006`，报错写明限额

**新增**

- **个股笔记**（extended，免费，只操作本人笔记，与自选股池相互独立）：
  - `gangtise_stock_note_list`：不传筛选即全部笔记，`securityList`（关联证券含其中任一只即命中）与 `stockNoteIdList` 二选一；返回每条笔记完整的关联证券、正文与创建 / 修改时间
  - `gangtise_stock_note_add`：关联 1~50 只证券（建后不能改），纯文本正文最长 10000 个字符。没有防重，超时不会自动重发，重跑前先查是否已写入
  - `gangtise_stock_note_update`：按 `stockNoteId` 整体替换正文；没有版本，旧正文找不回，所以带 `destructiveHint`
  - `gangtise_stock_note_delete`：须 `confirm: true`；单条失败标 `_partial` + `failedItems`
- **`gangtise_sector_fund_flow`**（extended，免费）：行业 / 概念 / 指数类板块的日资金流向，按当日成分股加总、只计沪深京上市公司；返回小 / 中 / 大 / 特大单、主力与全单的流入流出（元）。`limit` 默认 6000、最大 10000，撞满标 `_partial`；查询太重报 `100006`，缩短区间、减少板块或字段，调小 `limit` 无效。

**变更**

- **股票池**：`gangtise_stock_pool_list` / `gangtise_stock_pool_stocks` 加 `spaceType`（`1` 个人，默认；`2` 所属租户），列表返回带 `spaceType`。查明细时 `poolIdList` 要取自同一 `spaceType` 的列表：另一种空间的 ID 与有效 ID 一起传时被忽略。写操作只动个人股票池。
- **日程列表**：`gangtise_roadshow_list` / `gangtise_site_visit_list` / `gangtise_strategy_list` / `gangtise_forum_list` 加 `publishStartTime` / `publishEndTime`，按收录时间（`publishTime`）筛，与按举办时间筛的 `startTime` / `endTime` 同时生效；起始晚于结束时本地拒绝。
- **`gangtise_fund_etf_pcf_components` 补代码**：同名证券在两个市场的价格都对得上时，按其余各行所在的单一市场取，跨市场 ETF 里仍为 `null`；有名称查询失败时不按其余行推断 ETF 的市场。⚠️「都在一个市场」是从其余各行推断的：A+H ETF 若别的行都显不出港股，而这一行 A / H 价格恰好都对得上，会被补成 A 股代码——用 A+H ETF 的 `componentCode` 前先看港股行是否都有代码。
- **证券级指标的参数报错**（不支持某个日期参数、必填参数为空）按报错内容附上对应改法（改用 `reportDate`、加 `noQueryDate` 等），截面、时序与条件选股都适用。

**说明更正**

- `gangtise_indicator_time_series`：行按日期倒序（最新在前），算涨跌、收益率前先按 `date` 升序排。
- `gangtise_indicator_search`：基金同类排名 `fund_ret_rank` / `fund_ret_rank_pct` 的同类基金数不一定等于所属分类的基金数，按同类位置下结论前先核对分母。

### 0.3.7 (2026-10-28)

ETF 申赎清单成分的代码改由本工具按名称匹配补上；管理层情绪的 `publishTime` 现为北京时间；基金持有人户数为整数；日程四个列表的翻页去重按各自的 ID 比对。

**⚠️ 要改调用的**

- **管理层情绪**：`gangtise_management_sentiment_indicator` / `_conclusion` 返回的 `publishTime`（含 `previousSource.publishTime`）现为北京时间，与 `startTime` / `endTime` 同一口径。按 0.3.6 说明「先加 8 小时」处理过的要去掉这一步，否则会多出 8 小时。
- **`gangtise_fund_holder_structure`**：`holderCount` 现为整数（如 `2219140`），「先去掉千分位逗号再转数字」的处理要去掉。
- **`gangtise_fund_etf_pcf_components`**：接口只返回成分名称 `componentName`，`componentCode` 现由本工具按名称匹配补上，**带市场后缀**（`600519.SH` / `00941.HK` / `NVDA.O`；此前是不带后缀的 `600519`）。
  - 名称在全部A股 / 港股 / 美股里找（找不到再用证券搜索），再用该行的 `close` 核对行情（实时价；对不上时按清单价格所属那天的日 K），A+H ETF 里同名的 A 股与 H 股两行据此分开
  - 定不了的不猜，为 `null`：现金行、商品、简称对不上的，以及价格定不了的（只在确知成分都在一个市场时才按名称取）；结果的 `_note` 写明补上了多少行、列出为 `null` 的行
  - 每次调用另发几次证券列表、证券搜索与行情查询
  - 成分的 `close` 是清单给出的价格，日期可能早于 `tradeDate` 的前一交易日，同一清单里 A 股与港股也可能不同；用价格计算以行情为准

**修正**

- **日程列表的翻页去重**：`gangtise_roadshow_list` / `gangtise_site_visit_list` / `gangtise_strategy_list` / `gangtise_forum_list` 按各自返回的 ID（`roadshowId` / `siteVisitId` / `strategyMeetingId` / `forumId`）去掉跨页重复的行并标 `_partial` + `duplicate_rows`（此前重复行会原样保留）。

**说明更正**

- **证券级指标**：美股代码也收 `.A`（NYSE American）后缀，与 `.O` / `.N` 并列。

### 0.3.6 (2026-10-24)

新增管理层情绪三个工具与违约债券查询；证券级指标说明补上基金指标与区间指标的必填参数；依赖安全更新。

**⚠️ 默认工具变化**

- **默认列出 118 个工具**（0.3.5 为 114 个），新增的是下面 4 个（extended 档）；`GANGTISE_MCP_TOOLS=core` 仍为 96 个。

**新增**

- **管理层情绪**（组名 `ai`）：管理层在业绩会问答里的正面回应程度、回复乐观度、回复确定度。
  - `gangtise_management_sentiment_indicator`：每场会的三维评分（0–5）、有效问答数、回避 / 风险 / 低确定度占比（百分数，`7.14` 即 7.14%）与按问题类型的拆分
  - `gangtise_management_sentiment_conclusion`：情绪结论文本、三维情绪信号与较上一场的问答对照；没有可比的上一场时对照为空、`previousSource` 为 `null`
  - 两个列表一条 = 一只证券 × 一场会，按发布时间倒序，**5 积分/条**，单页最多 100 条，翻页时按证券与来源会议去掉跨页整行重复；`securityList` 不传即全部证券，`fetchAll` 受积分预估保护。`startTime` / `endTime` 收 `YYYY-MM-DD` 或 `YYYY-MM-DD HH:mm:ss`，按北京时间筛
  - `gangtise_management_sentiment_detail`：按列表返回的 `source.sourceId` 取一场会的逐条问答评分（`5.0` / `2.5` / `0.0`）与依据，**10 积分/次**，超时不自动重发；`sourceId` 写错返回空结果、不报错
  - ⚠️ **返回的 `publishTime` 比北京时间早 8 小时**（北京时间 20:00 的业绩会返回 `12:00:00`），时间筛选却按北京时间。按时刻展示、与纪要对齐或按日期归档前先加 8 小时
- **`gangtise_bond_default_list` 违约债券**：简称、违约日期、违约金额（亿元）、发行人全称、违约原因，**0.4 积分/次**。按违约日期区间（两端都给、不超过 1 年）、`securityList` 或 `issuerNameList` 三选一，混传或只给一端在本地报错。
  - `issuerNameList` 一次一个。⚠️ **用发行人全称**：传简称也会返回结果，但只返回最匹配的一家主体，核对返回的 `issuerName`

**说明更正**

- **证券级指标**：区间类指标的必填参数（如 `finc_sharpe` 的 `changePeriod` / `yieldType` / `riskFreeRate`）列了默认值也要显式传，漏传报 `100001` 并点名；`noQueryDate` 的已知指标补上基金的 `fund_main_code` / `fund_estb_dt`。`gangtise_indicator_search` 写明基金代码可直接查：基金分类、复权净值与区间收益 / 风险指标（收益率、波动率、最大回撤、夏普、Alpha、卡玛、同类排名）适合多只基金横向比，`gangtise_fund_nav` 指向这一用法。
- **债券**：`fieldList` 写错名整批报错并点名（违约债券报 `100005`，其余报 `100003`）。

**依赖**

- `undici` 升至 7.30.1（含安全修复）；间接依赖 `body-parser`、`fast-uri`、`hono`、`ip-address` 随之更新。

### 0.3.5 (2026-10-17)

内资观点列表新增观点类别与机构标签筛选，投研标签换为新的 28 项；证券搜索新增债券类别；积分标签按平台最新价目更新；债券行情与估值的首行晚于起始日时在 `_note` 提示；若干说明按现行为更正。

**⚠️ 要改调用的**

- **`gangtise_opinion_list` 默认档的 `llmTagList` 改为投研标签**（推荐 / 业绩 / 产业链 / 壁垒四组共 28 项，如 `beatExpect` 超预期、`priceHike` 涨价、`leader` 龙头，完整取值见参数说明）。「业绩点评」「头部券商」「新财富团队」改用新参数 `categoryList: ["earningsReview"]`、`brokerTagList: ["topBroker"]` / `["newFortune"]`；把这三个值传给默认档的 `llmTagList` 会在本地报错并给出改法、不发请求。`withContent: true` 的 `llmTagList` 仍只收 `strongRcmd` / `earningsReview` / `topBroker` / `newFortune`。

**新增**

- **`gangtise_opinion_list` 的 `categoryList`（观点类别）与 `brokerTagList`（机构标签）**：
  - `categoryList`：`earningsReview` 业绩点评 / `abnormalReview` 异动点评 / `researchUpdate` 调研/访谈更新 / `tradingDesk` 交易台 / `industryAnalysis` 行业分析；一条观点可同时属于多个类别
  - `brokerTagList`：`topBroker` 头部券商 / `newFortune` 新财富团队
  - 返回行带 `categoryList` / `llmTagList` / `brokerTagList`，无标签时为 `[]`
  - 同一参数传多个值取并集（命中任一即返回）；要同时带两个标签，取回后按返回行的 `llmTagList` 过滤
  - `withContent: true` 不支持这两个参数：同时传在本地报错、不发请求（带正文的列表不认它们，会按 30 积分/条返回未经筛选的结果）。按它们筛选后用 `gangtise_opinion_detail` 取正文
- **`gangtise_securities_search` 的 `category` 新增 `bond`**：交易所可转债、国债、地方债、金融债与银行间债券（后缀 `.SH` / `.SZ` / `.IB`），代码供 `gangtise_bond_*` 使用。
  - ⚠️ **可转债可能出现在任何 `category` 的结果里**：按公司简称查 `stock` 时同名可转债常排第一（「甬金」→ `113636.SH` 甬金转债排在 `603995.SH` 甬金股份之前）。只取返回 `category` 等于所查类别的行，别直接取第一条
  - 基金按简称或 6 位代码都能换到代码，场内（`.SH` / `.SZ`）与场外（`.OF`）一起返回，同一基金的不同份额按 `gtsName` 区分
- **`gangtise_bond_daily_quote` / `gangtise_bond_valuation`**：首行比 `startDate` 晚 14 天以上时，在 `_note` 里按债券逐只列出（债券上市较晚，或数据起点晚于所查区间），并列出一行都没返回的代码。

**积分标签**（按平台最新价目；积分预估保护随单价一起变化）

- AI：`gangtise_one_pager` / `gangtise_investment_logic` / `gangtise_peer_comparison` / `gangtise_research_outline` / `gangtise_theme_tracking` 10/次；`gangtise_earnings_review` / `gangtise_viewpoint_debate` 20/次；`gangtise_management_discuss_announcement` 5/次；`gangtise_hot_topic` 10/篇；`gangtise_stock_summary` 1/条
- 路演 / 调研 / 策略会 / 论坛列表 10/条（`fetchAll` 约 100 条以上触发默认 1000 积分的预估保护）；`gangtise_independent_opinion_list` 1/条
- `gangtise_download`：纪要 / 外资研报 / 我的会议 30/条；A 股公告 1/条、港美股公告 2/条；业绩报告原文 A 股 1/条、港美股 2/条

**说明更正**

- **证券级指标**：`parameterList` 标必填的 `fiscalYear` 漏传时报 `100001` 并点名，与其他必填参数一致；截面与选股的 `noQueryDate` 说明、999999 提示按此更正。
- **列式响应的字段数与 `fieldList` 对不上时**，报错改为「响应结构异常」：传了 `fieldList` 的先去掉重试，仍报错再带上工具名与入参报障。
- **`gangtise_valuation_analysis`**：`fieldList` 说明更正为 `tradeDate` 总是自动返回、不在可选列内。
- **`gangtise_bond_issuance_plan`**：返回的 `bondType` 是利率债子类型码（`gangtise_constant_list` 的 `interestBondSubtype`），与 `gangtise_bond_basic_info` 的 `bondType`（`bondType` 分类）不是同一套；`gangtise_constant_list` 的已知分类补上 `interestBondSubtype`。
- **换代码的路由提示**：债券简称用 `gangtise_securities_search`（`category=bond`）；基金（场内场外都可）按 6 位代码或简称用 `category=fund`。

### 0.3.4 (2026-10-07)

云盘可跨空间复制整个文件夹；下载文件名优先用 UTF-8 文件名；`GANGTISE_BASE_URL` 用明文 http 时提示；债券、基金与分钟 K 的说明按现行为更新。

**新增**

- **`gangtise_drive_manage` 新增 `copy_folder`**：`folderId` + `targetParentId`，把文件夹连同其中的子文件夹与文件复制到另一空间（我的云盘 ↔ 租户云盘），源保留，返回 `{folderId, newFolderId}`。复制文件仍用 `copy`（`fileIdList` + `targetFolderId`）。与 `copy` 一样每执行一次多一份，超时不自动重发。

**行为修正**

- **下载文件名**：响应同时给出 UTF-8 文件名（`filename*`）与普通文件名（通常是 ASCII 的替代名）时，用 UTF-8 的那个，与两者的先后顺序无关；文件名超过 255 字节（UTF-8）时截短落盘，保留扩展名。
- **明文 http 提示**：`GANGTISE_BASE_URL` 用 `http://` 指向非本机地址时，启动时在 stderr 提示一次——登录与请求里的 AK / SK / token 会明文传输。本机地址（`localhost`、`127.x.x.x`、`::1`）不提示。

**说明更正**

- **`gangtise_bond_announcement_list`**：按日期区间查询时，有代码的行都带市场后缀，可直接传给其他债券工具；不对应已上市证券的公告与部分新发行债券的发行文件 `securityCode` 为空。
- **`gangtise_bond_daily_quote` / `gangtise_bond_valuation`**：数据起点可能晚于账号的可回溯窗口——区间整段早于数据起点返回 0 行，跨过数据起点时从有数据的那天起返回、不报错。按年份取长序列时核对返回的首行日期。
- **基金代码怎么换**：场内基金用 `gangtise_securities_search`（`category: ["fund"]`）按 6 位代码或场内简称换代码，基金全称常搜不到；场外 `.OF` 代码搜不到，需要自备。
- **`gangtise_minute_kline`**：0 行结果的提示写明可查历史是随日期滚动的短窗口。

**依赖**

- `@modelcontextprotocol/sdk` 升至 1.32.1（安全更新），间接依赖 `proxy-addr`、`fast-uri`、`ip-address` 随之更新。

### 0.3.3 (2026-09-30)

新增公募基金 18 个工具；盈利预测按日期区间预估积分；资金流多只长区间自动分组；多证券行情的重复代码先去重；若干参数说明更正。

**⚠️ 默认工具变化**

- **默认列出 114 个工具**（0.3.2 为 96 个），新增的是下面的基金 18 个；`GANGTISE_MCP_TOOLS=core` 为 96 个（含基金 7 个）。不需要基金数据时设 `-fund`。

**🔴 会拿到错数据的**

- **多证券行情的重复代码先去重**（不分大小写，`600519.sh` 与 `600519.SH` 算同一只）：`gangtise_day_kline` / `gangtise_index_day_kline`（多只且需分组请求时）与 `gangtise_minute_kline`（多只逐只请求）此前会把重复传入的代码请求两次、结果里出现重复行；传过重复代码的请升级后重查。

**新增**

- **公募基金 `gangtise_fund_*`（组名 `fund`）**：
  - 资料与经理：`gangtise_fund_basic_info`（分类、管理人与托管人、申赎规则、业绩基准、风险等级、跟踪指数；`fieldList` 选列）/ `_fee_rate`（按条件分档多行）/ `_manager_info`（按姓名精确匹配，同名经理全部返回）/ `_manager_history`（`endDate` 为 `null` 即现任）
  - 净值与规模：`_nav`（单位 / 累计 / 复权净值；货币基金另有七日年化与万份收益）/ `_asset_size` / `_holder_structure` / `_top10_holders`（仅上市基金）
  - 配置与持仓：`_asset_allocation` / `_stock_portfolio` / `_industry_allocation`（申万或中信一级；`positionType=all` 只在中报、年报有数据）/ `_bond_portfolio` / `_bond_type_allocation` / `_fund_portfolio` / `_fund_type_allocation`
  - ETF：`_etf_pcf_header` / `_etf_pcf_components`（只有最新一份申赎清单）/ `_etf_share_change`
  - core 7 个：`basic_info`、`nav`、`manager_info`、`manager_history`、`asset_allocation`、`stock_portfolio`、`industry_allocation`；其余 11 个为 extended。
  - 计费 0.4 积分/次，与返回行数、基金只数无关，多只合并成一次查更省；超时 / 5xx 不自动重发。
  - 基金代码带大写后缀（场外 `.OF`，场内 `.SH` / `.SZ`）；代码查不到、缺后缀、后缀小写或传成股票代码都返回空结果、不报错。场内基金可用 `gangtise_securities_search`（`category: ["fund"]`）按简称换代码，场外基金搜不到。
  - 不分页，单次超过 10000 行整批报 `100006`，减少只数或缩短区间分批查。
  - 取数前注意：各工具单位不同（写在各自描述里）；`holderCount` 是带千分位逗号的字符串；股票 / 债券 / 基金持仓只返回简称、没有代码；券种分布里「金融债券」包含「政策性金融债券」，按券种加总会重复计算；ETF 前十大持有人可能多一行 `serialNumber = 11`（它的联接基金）。

**行为修正**

- **`gangtise_earning_forecast` 按日期区间预估积分**：按条计费（0.5 积分/条）、每个日期约 3 行，行数随区间增长。日期省略时补成截至今天（北京时间，或截至 `endDate`）的近一年再请求；按「工作日数 × 3 条」预估超过 `GANGTISE_MCP_COST_LIMIT`（默认 1000 积分，约两年半）时零请求报错并给出估算，确认后传 `confirmCost: true`。
- **证券级指标参数里键名以 `Date` 结尾的**（如定点复权的 `baseDate`）与 `tradeDate` / `reportDate` / `sDate` 一样校验，并归一为 `YYYY-MM-DD`。
- **环境变量设成空串（或只有空白）按未设置处理，有值时去掉首尾空白**：`GANGTISE_BASE_URL`、`GANGTISE_ACCESS_KEY` / `GANGTISE_SECRET_KEY`、`GANGTISE_TOKEN`、`GANGTISE_TOKEN_CACHE_PATH`。
- **token 失效后的自动重新登录**：并发请求共用同一次登录，刷新期间的请求等新 token，不再带着已失效的 token 重复失败或重复登录；换 token 后的重发不占网络重试次数。
- **终态失败 `140002` / `410111` 的 msg 恰为「业务处理失败」时**，提示改为与参数无关：不必改参数，立即重试或重查同一 `dataId` 结果不会变，异步生成类重新提交会再次计费。msg 里带具体诊断（如缺哪个参数）的仍按原提示处理。
- **异步提交（业绩点评、观点辩证）**：响应里缺 `dataId` 时提示不要直接重新提交（任务可能已计费）；等待到期时的续查提示写明约 1-3 分钟后用 `_check` 续查、不要重新提交。
- **`gangtise_performance_calendar_list`**：给了 `startDate` + `endDate` 的 `fetchAll` 不再另设 1000 行上限（此前超过即拒），拉多少、花多少由积分预估保护按 `total` 判，超过阈值须 `confirmCost: true`。估算要先取回第一页（50 行，约 5 积分）拿到 `total`，被拦下时这一页已计费；单次调用最多翻 1000 页（5 万行），覆盖全库的区间确认放行后也只取回前 5 万行，并标 `_partial`（`page_cap`）。
- **下载、上传与查询各用各的连接**：大文件下载进行中时，查询不再排队等待。
- **`gangtise_fund_flow` 多只装不下时自动按只分组**：证券数 × 交易日数达到 `limit`（默认 6000）时，按行数上限分组请求、按传入顺序合并，规则同日 K（此前撞上限只标 `_partial`）。重复代码先去重（不分大小写）。

**说明更正**

- **数组参数的元素说明**：`gangtise_official_account_list` 的 `accountIdList` / `securityList` / `industryList` 与 `gangtise_drive_manage` 的 `fileIdList`，元素上多余的说明已去掉，以参数本身的说明为准。
- **`gangtise_indicator_screener`**：报告期类指标的示例为 `{ field: 'F1', indicatorCode: 'is_op_rev', parameters: [{ paramKey: 'reportDate', … }] }`——`F1` 是变量名，填在 `field` 上；`date` 的说明写明标了 `noQueryDate` 的变量不下发。
- **`gangtise_indicator_search`**：「个股资金流向用 `gangtise_fund_flow`」与「所属行业用 `scr_indu`」拆成两句，各说各的。
- **`gangtise_read_response`**：`offset` / `limit` 的说明写明读纯文本与大对象时按字符偏移、续读用 `next_offset`，`limit` 只对列表有效。

### 0.3.2 (2026-09-27)

默认列出全部 96 个工具；债券评级超过 10 只自动分批，债券公告可自动翻页；债券三个评级接口的积分标签改为按条 / 只 / 发行人；证券级指标缺 `fiscalYear` 的说明更正；观点正文某批返回异常时保留同批已计费的正文。

**⚠️ 默认工具变化**

- **默认列出全部 96 个工具**（0.3.1 为 89 个）：不设 `GANGTISE_MCP_TOOLS` 时等同 `all`，新增默认可见的有债券发行明细 / 利率债发行计划 / 行权安排、云盘管理（新建 / 改名 / 移动 / 复制 / 删除，删除须显式确认）与上传、文件解析与取结果。云盘管理与上传会改动账号数据，上传与文件解析会把本机文件发送到 Gangtise 平台。只要精简档时设 `GANGTISE_MCP_TOOLS=core`（工具定义约少 8KB）；只写禁用项时以 `all` 为底（如 `-vault`）；要旧工具名设 `all,legacy`。

**新增**

- **债券评级分批**：`gangtise_bond_rating_overview` / `gangtise_bond_rating_change` 超过 10 只时按 10 只一批请求、按传入顺序合并，单次最多 1800 只；评级一览分批时 `fieldList` 自动补 `securityCode`。某一批因代码无效整批失败时逐只重试，失败的代码记进 `_failed_securities`。计费与手动分批相同。
- **债券公告自动翻页**：`gangtise_bond_announcement_list` 加 `fetchAll`，从 `pageNo` 起取到空页为止（`pageSize` 缺省 200），单次最多 1000 页。结果带 `pages`（实际请求的页数，每页按次计费；并发翻页时末尾可能多请求几个空页）。有页失败时记进 `_failed_pages` 并继续往后取；一整轮都失败时停下，`_failed_pages` 写明从哪一页起续取。

**计费标签**

- 债券三个评级接口各 0.4 积分，计量单位不同：`gangtise_bond_rating_overview` 按条（除代码外全为 `null` 的行不计），`gangtise_bond_rating_change` 按有数据的债券只数（与变动记录条数无关），`gangtise_bond_issuer_rating_change` 按命中的发行人（与记录条数无关）。每次最多 10 个单位，被错误码拒绝或全部无数据时不计费。

**行为修正**

- **`gangtise_opinion_detail` 某批返回里有异常元素**：`null` 按该 ID 没有正文处理（记进 `missingIds`）；混进数字、字符串这类非对象元素时，同批能认出 ID 的正文照常返回，这一批其余的 ID 与后面各批记进 `unfetchedIds`，`unfetchedError` 带 traceId。两种情况下同批已计费的正文都不会丢，按 `unfetchedIds` 重取不会重复计费。

**说明更正**

- **证券级指标（EDE）缺 required 键**：`fiscalYear` 缺失不报错，按默认年度取数（不随查询日期变）——拿到的是那个年度的数值，该年度没有数据时为 `null`，HTTP 200、不标 `_partial`；其他 required 键缺失一般报 `100001` 并指名（`industryType`、`periodNum` 这类非日期键也报）。`noQueryDate` 参数说明与 999999 提示已按此更正。凡是 `parameterList` 里有 `fiscalYear` 的指标，请显式传它。

### 0.3.1 (2026-09-27)

新增文件解析（点名加载）；修正 legacy 港美股日 K 多只长区间查询丢数据；多证券行情的单次拆分请求数加上限；估值分析校验返回结构。

**🔴 会拿到错数据或漏数据的**

- **legacy 港美股日 K 多只长区间、`fieldList` 不含 `securityCode` 时逐只请求**：`gangtise_day_kline_hk` / `_us` 不自动补身份列。0.3.0 在单请求装不下、需要分组时把多只合在一个请求里，各只的行分不清，整组结果被丢弃；现在逐只请求，返回与 0.2.x 相同。0.3.0 下用 `core,legacy` 调这两个工具的，请升级后重查。

**新增**

- **`gangtise_file_parse` / `gangtise_file_parse_check`**（点名加载：`GANGTISE_MCP_TOOLS=all`，或在组合里加 `tool` 组）：把本机 PDF 解析成 Markdown 正文与图片，结果为 ZIP（`file.md` + `images/`），落盘后返回路径。提交时按实际页数计费（0.8 积分/页），单文件最多 100MB、500 页；取结果免费。提交后没等到结果时返回 `taskId`，用 `gangtise_file_parse_check` 取，不要重新提交（会再计费）。

**行为修正**

- **多证券拆分请求数加上限**：显式多证券的日 K、指数日 K 与分钟 K，拆出的请求数超过单次调用上限 180（与全市场分片相同）时本地拒绝，报错写明每批最多多少只；证券代码无效时的逐只重试与首轮合计计入这个上限，超出时不拆开，报错与失败明细里写明原因。
- **`gangtise_download` 只拒绝被显式禁用的资源**：来源列表工具被 `-组名` / `-工具名` 禁用时不下载对应资源；只是没选中来源工具时照常下载（如 `GANGTISE_MCP_TOOLS=gangtise_download`）。
- **`gangtise_valuation_analysis` 校验返回结构**：响应不是列表结构时报错，不当成空结果。
- **提交型工具的 annotations**：业绩点评、观点辩证与文件解析的提交工具补 `destructiveHint: false`、`idempotentHint: false`（新建计费任务、不改动已有数据，重复提交会再计费）。

### 0.3.0 (2026-09-27)

默认工具面重组：同类工具合并，新增债券、会议线索、联网搜索与云盘管理共 17 个工具（另有统一下载工具 `gangtise_download`），按条计费的多页拉取加积分预估保护。默认列出 89 个工具（0.2.11 为 103 个）。**含破坏性变更，升级前请看 README「从 0.2.x 升级」的对照表。**

**⚠️ 破坏性变更**

- **合并后的工具**：
  - 三张财报表：`gangtise_income_statement` / `_balance_sheet` / `_cash_flow` 按代码后缀选择 A 股、港股或美股，A 股单季口径传 `quarterly: true`。
  - 公告：`gangtise_announcement_list` 覆盖 A 股、港股、美股，按 `securityList` 的后缀选市场，一次只查一个市场；**不传证券时必须传 `market`**（A 股用 `aShares`）。
  - 下载：15 个 `*_download` 工具合为 `gangtise_download`。`kind` 取原工具名去掉前缀 `gangtise_` 与后缀 `_download`（如 `research`、`announcement_hk`、`record`），原来的 ID 参数统一传 `id`，`fileType` / `contentType` / `resourceType` 的取值不变。
  - `gangtise_day_kline_hk` / `_us` 改用 `gangtise_day_kline`（`'all'` 对应 `'hkStocks'` / `'usStocks'`）。
- **legacy 档**：被合并的 27 个旧工具不再默认列出，`GANGTISE_MCP_TOOLS` 含 `legacy` 时列出（如 `core,legacy`），0.4.0 删除。它们同样受下面的积分预估保护与全市场双日期约束；两个旧日 K 工具不自动补身份列。
- **观点与题材默认走低价档**：`gangtise_opinion_list` / `gangtise_foreign_opinion_list` 的 `withContent` 缺省为 `false`（只回标题与 200 字摘要，1 积分/条），要正文传 `true`（30 积分/条）或用 `gangtise_opinion_detail` 按 ID 取。`gangtise_concept_info` / `gangtise_concept_securities` 的 `full` 缺省为 `false`（50 积分/次），要催化事件、重点标记与纳入理由传 `true`（500 积分/次）。
- **积分预估保护**：按条计费的列表一次要拉多页时（`fetchAll`，或 `size` 超过单页上限），先按计划行数 × 单价估算；超过 `GANGTISE_MCP_COST_LIMIT`（默认 1000，`0` 关闭）且未传 `confirmCost: true` 时拒绝，报错写明预计行数与积分。一整页就超过 50 积分的列表先取 1 条获知总数：被拒时只花这 1 条，放行时这 1 条会再计一次（估算已含这一条），结果带 `_cost_probe`。`gangtise_opinion_detail` 按去重后的 ID 数 × 30 估算，超过阈值时不发请求。单页请求不在保护范围内。
- **全市场日 K 必须同时给 `startDate` 与 `endDate`**（`aShares` / `hkStocks` / `usStocks`，含旧工具的 `all`），缺一个即本地拒绝。
- **多只或全市场时 `fieldList` 自动补身份列**：日 K、指数日 K 补 `securityCode` / `tradeDate`，分钟 K 补 `securityCode` / `tradeTime`，实时行情补 `securityCode`，补在最前，结果带 `_note`。单只不补；只点了一列的调用方会多拿到这几列。

**🔴 会拿到错数据或漏数据的**

- **行情结果标注首行晚于起点**：日 K、分钟 K、资金流的最早一行比请求起点晚 14 天以上时带 `_note`——可能上市或复牌晚于起点，也可能区间超出了账号对这类数据的可查窗口，窗口外的部分不报错、直接不返回。显式多只时逐只判断，并列出一行都没返回的代码。分钟 K 在给定区间内为空时，提示分钟线可查的历史比日线短。
- **美股多股份类别的写法提醒**放在 `gangtise_day_kline` 与 `gangtise_realtime` 上：写法不统一（`FOXA.O` / `FOX.O`、`BRK_A.N` / `BRK_B.N`，Bio-Rad A 类就是 `BIO.N`），拼错可能命中同一公司的另一类别，拿到看着合理的错数。

**新增**

- **债券**（12 个，工具组 `bond`）：基本资料、日行情（交易所 + 银行间）、上清所估值、现金流、评级一览、公告、发行人资料、债项与主体评级变动默认列出；发行明细、利率债发行计划、行权安排点名加载。只收标准代码（如 `019742.SH` / `220205.IB`）；多数 0.4 积分/次，评级一览与两类评级变动按返回条数 / 债券只数 / 发行人数计。查询条件下全部没有数据时返回空结果；基本资料、评级一览与按代码查的发行人资料对没有数据的代码仍占一行（代码之外全为 null），其余工具没有数据的代码不出行——行数不等于有数据的只数。
- **`gangtise_highlight_list`**：会议线索（会议核心要点信息流），5 积分/条，按偏移最多取到第 10000 条。
- **`gangtise_web_search`**：投研定向的联网搜索（转载去重、信源分级 T0–T3、内容打标），1 积分/次，`includeContent` 可取网页正文。annotations 标 `openWorldHint: true`。
- **云盘**：`gangtise_drive_folder_list` 逐层查看文件夹（免费，默认列出）；`gangtise_drive_manage`（新建、改名、移动、跨空间复制、删除，删除须 `confirm: true`）与 `gangtise_drive_upload`（单个文件最多 100MB）点名加载。
- **工具分档**：`GANGTISE_MCP_TOOLS` 新增 `legacy`；`all` 在默认档之外加上点名加载的 5 个工具（债券事件三个、云盘管理与上传）；新工具组 `bond`、`download`、`tool`。`gangtise_download` 只下载来源列表工具已启用的资源：只选部分组时把 `download` 一并写上（如 `insight,download`）；禁用一组后也不下载这一组的资源（如 `core,-vault` 时的云盘、录音、会议）。
- **`GANGTISE_MCP_COST_LIMIT`**：积分预估保护的阈值。

**性能**

- **多证券日 K 按单请求行数上限分组请求**，组内按传入顺序合并：20 只 × 约 6.5 年由 20 次请求降到 4 次。某组因证券代码无效失败时逐只重试，只标出无效的那只。
- **全市场分片按工作日装满**：港股两日一片不再为周末单独请求，一个月约少四分之一请求。
- **云盘上传按需从磁盘读取文件**，不把整个文件读入内存；上传与下载共用一组并发名额，不占查询名额。

### 0.2.11 (2026-09-26)

内部重构，**无工具 / 参数增删**：默认的 `tools/list` 与 `instructions` 与 0.2.10 逐字节相同，发出的请求不变。

**性能**

- **列式行情结果整理更快**：日 K、分钟 K、资金流等按列返回的结果，逐行整理与落盘提速约四分之一（多证券日 K、全市场分片）；整理后每行留存的内存约为原来的三成，全市场分片的内存峰值下降约四成。
- **翻页去重只在同一 ID 再次出现时才计算整行摘要**：结果不变；ID 不重复的常见情形下，去重开销降到原来的一成以下。
- **启动约快 5%**。

**改进**

- 大结果落盘成指针时，保留全部不完整标记的明细（如首包不是分页结构的说明、`total` 封顶的依据）。

**新增（可选配置，不设置时与 0.2.10 相同）**

- **`GANGTISE_MCP_TOOLS`**：选择列出并启用哪些工具。逗号分隔、取并集：`core`（默认）、`all`、工具组名（`context` / `lookup` / `reference` / `insight` / `quote` / `fundamental` / `ai` / `vault` / `alternative` / `indicator` / `response`）或工具名；前加 `-` 禁用该组或该工具，被禁用的工具既不列出、也调不到。`gangtise_current_date`、`gangtise_read_response`、`gangtise_securities_search` 是基础工具，始终启用（大结果回读、日期换算、按名称查代码都靠它们）；选了异步提交工具时，对应的 `*_check` 一并启用。`instructions` 只点名已启用的工具。写错名字、禁用基础工具或被依赖的工具时启动即报错，不会静默变成另一套工具。目前全部工具都在 `core`，`core` 与 `all` 相同。
- **`GANGTISE_MCP_GLOBAL_CONCURRENCY`**：同时在飞的请求总数上限，跨所有调用共享，查询与下载各自计数（默认 `max(16, GANGTISE_PAGE_CONCURRENCY)`，与连接池同大，单次调用的行为不变；1–64）。多个调用同时进来、各自分页或分片时，总量由它封顶；慢下载不会占住查询的名额。

### 0.2.10 (2026-09-26)

部分同步 gangtise-openapi-cli v0.41.1–v0.43.0。**新增 1 个工具**（`gangtise_opinion_detail`），观点、题材工具各加一个低价档开关；**不传新参数时的返回与价格不变**。

**🔴 会拿到错数据或漏数据的**

- **翻页结果去掉跨页重复行，并标出重复与变动**：按非唯一键（如发布时间）排序的列表，同一时间点的一组行会在两次翻页请求之间换顺序，于是相邻两页各拿到其中一部分——有的行出现两次、有的一次都没出现，总行数却仍等于 `total`。现在重复的整行会被去掉，结果标 `_partial` + `duplicate_rows` 与 `_duplicate_rows`（去掉了几行，就漏掉了几行，缩短时间范围重查可以取全）；同一 ID 在后面的页上内容变了则两版都保留，标 `changed_rows`。适用于研报、纪要、公告、独立观点、公众号、财报日历、日程、云盘、录音、会议与群消息的列表，以及两个观点列表的 brief 档（`withContent: false`）。
- **`total` 封顶判定补两种情形**：群消息列表只能按偏移取到前 10000 行，`total` 触及这个窗口时直接标 `total_capped`（`_total_capped` 附 `maxWindow`）；其他列表在越过 `total` 的那一行被接口拒绝（`140002` / `100006`）时同样按封顶处理。请求的行越过偏移窗口时只取窗口内的并标 `window_cut`，`from` 本身越过窗口则在本地拒绝。
- **`gangtise_valuation_analysis` 显式下发 `limit`（默认 2000）**：本接口每个自然日一行（含周末），行数超过 `limit` 时保留的是**最近**的部分、丢掉区间开头——省略 `limit` 时，长区间只会拿到最近 2000 天而看不出来。现在撞满即标 `_partial` + `limit_truncated`，`_hint` 说明缺的是区间开头；首行正好是 `startDate`（区间恰好 `limit` 天）时不标。序列比 `startDate` 晚开始（之后才上市，或区间超出账号可取的历史窗口）时加一条 `_note`。
- **`gangtise_index_day_kline` 不再收 `all`**：本接口对 `all` 返回空结果而不报错，读起来像「没有数据」。现在本地拒绝，多个指数请逐个列出代码。描述也不再说本工具返回指数名称——两个日 K 工具都不返回，名称用 `gangtise_securities_search`（`category: ['index']`）查 `gtsName`。

**新增**

- **观点低价档**：`gangtise_opinion_list` / `gangtise_foreign_opinion_list` 新增 `withContent`。缺省或 `true` 与此前相同（每条带正文，30 积分/条；内资的标题与正文在 `contentList.title` / `contentList.content`，顶层没有 `title` / `brief`；外资正文在顶层 `content` / `contentTranslate`）。传 `false` 只回标题与 200 字 `brief`（外资另有译文），**1 积分/条**。
- **`gangtise_opinion_detail`**：按 ID 取观点全文，30 积分/条，`kind` 选内资 / 外资，每 20 个一批串行请求。没有正文的 ID 会被跳过而不报错（ID 写错、超出取数窗口、刚发布都可能），结果标 `missing_ids` 并在 `missingIds` 列出；某一批失败时，已取到的正文照常返回，没取的列在 `unfetchedIds`（附 `unfetchedError`），只重跑这几个即可。
- **题材低价档**：`gangtise_concept_info` / `gangtise_concept_securities` 新增 `full`。缺省或 `true` 与此前相同（500 积分/次，含催化事件 `keyEvents`、重点标记 `isKey` 与纳入理由 `inclusionReason`）；传 `false` 不含这几项，**50 积分/次**。`securityCount` 是去重后的只数，逐组累加会多算。
- **`gangtise_constant_list` 的 `category` 不再限定取值**：常量接口现有 17 类（新增国民经济行业、债券类型、利率类型、付息频率、ABS 基础资产类型、评级类型、交易市场、基金分类、基金持仓券种类别），以 `gangtise_constant_category` 返回为准；非法取值由接口报 `100005`。

**行为修正**

- **不再自动重发**：`gangtise_stock_summary`、`gangtise_earning_forecast`、两个观点列表的带正文档与 `gangtise_opinion_detail` 遇到 5xx / 超时不再重发——它们按条计费，一次请求就可能扣上千积分，重发可能重复扣费。`gangtise_stock_summary` 的请求超时下限提到 120 秒，大批量不会在 30 秒处被截断。
- **行情类响应形状异常时带上 `trace`**：日 K、分钟 K、实时、资金流的响应里没有可读的 `list` 时，报错附 `trace`，便于报障。
- **`GANGTISE_TIMEOUT_MS` 只收十进制整数毫秒**：`30s`、`1e4`、小数与低于 1000 的值按无效处理、回退 30000（把秒当毫秒写的 `30` 会让每个请求都超时）；超过 3600000 的夹到上限；没有按原值生效时在 stderr 提示一次。
- **连接池随 `GANGTISE_PAGE_CONCURRENCY` 放大**（至少 16）：并发调大后不再在客户端内部排队。
- **错误码提示**：云盘管理的 `230004` / `230005` / `230008` 补上处置提示；`130002` 的提示覆盖云盘文件 / 文件夹已被删除的情形。
- 依赖：`undici` 7.29.0 → 7.29.1。

### 0.2.9 (2026-09-20)

健壮性修复，**无工具 / 参数 / 字段增删**，返回结构不变。四处都落在临时文件的生命周期上——并发下载、异步等待到期，以及磁盘写入失败这几条路径。

**🔴 并发下载不再被临时目录回收误删**

一份正在写入的下载，会被另一条并发路径触发的临时目录配额回收删掉，下载收尾报「文件不存在」。在按次计费的接口上，这意味着已经付过费的内容拿不到。现在只有写完的那些才参与回收，正在写的一律跳过；总占用因此可能短暂超出上限，各自写完时自行回落。

**🔴 异步生成等待到期后不再继续发请求**

`gangtise_earnings_review` / `gangtise_viewpoint_debate` 这类「提交 → 轮询」的工具，在等待到期、`dataId` 已交回调用方之后，底层的 HTTP 请求与重试退避仍按节奏继续重发。结果到不了调用方，而按次计费的接口上每一次都是实际消耗。现在等待到期会一并中止在飞的请求与尚未跑完的退避；`dataId` 不受影响，仍可用对应的 `*_check` 工具取回。

**临时文件清理失败不再连累结果**

清理临时目录本身也可能失败（目录被占用、权限不足）。两个后果都已消除：

- 走「返回直链」的下载，一次**本已成功**的调用会因为清理失败而整个报错；现在正常返回链接。
- 下载失败时，抛出的是清理的二次失败、而不是下载本身的错误，看不出真因；现在始终抛出下载本身的错误。

**大响应落盘失败后能正常回收**

超过 64KB 的响应会先落盘、再返回可用 `gangtise_read_response` 续读的指针。磁盘写满或临时区只读导致落盘失败时，那个目录会滞留在本进程的记账里；常驻运行久了会把回收配额占满，之后该清理的旧文件也清不掉。现在写入失败即回收。

### 0.2.8 (2026-09-19)

同步 gangtise-openapi-cli v0.40.0–v0.40.1。**新增 5 个自选股池写工具**，并把 token 缓存绑定到签发它的凭证。

**🔴 token 缓存绑定凭证**

缓存记录「凭证 + `baseUrl`」的不可逆指纹（**不含 key 本身**），凭证一换即重新登录。该缓存文件与 gangtise CLI 共用，两端任一方登录都会写入它。

⚠️ **在同一台机器上换过 `GANGTISE_ACCESS_KEY` 的，请复核换号前后取到的数据**：此前缓存只按过期时间判断可用性，于是换号后上一个账号尚未过期的 token 仍会被使用——请求带的是上一个账号的身份、取回的是它的数据，且不报错。

没有配 `GANGTISE_ACCESS_KEY` 时不做比对：那种部署下不存在第二个账号，拒绝缓存只会破坏「仅有 `GANGTISE_TOKEN`」的用法。写在该字段出现之前的缓存视为来源不明，重新登录。

**新增：自选股池的增删改（5 个工具）**

`gangtise_stock_pool_create` / `_rename` / `_add_stock` / `_remove_stock` / `_delete`。全部免费，只操作当前账号本人的自选股。这是本服务仅有的写操作——五个都不是 `readOnlyHint`，删池与移除证券另带 `destructiveHint`，客户端可据此在调用前要确认。

- **`gangtise_stock_pool_delete` 必须显式传 `confirm: true`**：删池会连带移除池内全部证券的关注关系且不可恢复（个股的投资笔记独立保留、不受影响）。没传或传 `false` 时在取得任何网络资源之前就被拒绝，**一个请求都不发**，拒绝信息里写明会丢什么。另外四个写操作都能靠跑一次相反的操作还原，所以只有这一个要确认。
- 🔴 **逐条失败藏在成功信封里**：`_add_stock` / `_remove_stock` / `_delete` 逐条处理，证券代码不存在这类单条失败仍返回成功信封，明细放在 `failList`。本服务在 `failList` 非空时标 `_partial` + `_partial_reason: "failed_items"` + `failedItems`（逐条点名并附原因）。**拿到结果先看有没有这个标记**，否则会以为传进去的都成功了。
- **`_create` 不重放**：池名不允许与已有池重复，所以超时或 5xx 之后自动重发会撞上重名，把一次**已经成功**的创建报成失败。本工具在这两种情形下不自动重发；超时后请先用 `gangtise_stock_pool_list` 查一眼池建成没有，不要直接重试。
- **规则**：池名上限 10 个字符（中文算 1 个，超出报 `230007`）、不可与已有池重名（`230006`，判重是整串精确比较，首尾空格不 trim、大小写不归一），每账号最多 30 个池（`230003`）；证券代码要带市场后缀且大小写敏感，单池上限 10000 只。三个错误码各有处置提示。

**🔴 `gangtise_indicator_time_series` 的日期轴**

`calendarType` 不传时由本服务按指标类型自动选：**全部指标都只吃 `tradeDate`、且都不吃 `reportDate` / `fiscalYear`** 才用 `TD`（交易日），其余一律交给接口默认的 `ND`（自然日，不是 `TD`）。显式传了就完全按给的发。

🔴 **不要给报告期类指标传 `TD`**：报告期末常落在非交易日（2024-03-31、2024-06-30 都是周日），`TD` 的日期轴里没有那一列。丢的不是一列，而是**仅有的那几列有值的**——请求照样成功，回来是一整片 `null`，读起来像「这家公司没有这项数据」。判错 `ND` 只多花单元格，判错 `TD` 是静默丢数，所以自动选择只往 `ND` 一侧兜底。

同一区间 `ND` 的日期列约是 `TD` 的 1.5 倍，多出来的全是非交易日 `null`——既进账单，也占下面那条单元格额度。

**🔴 EDE 截面 / 时序单次 3 万单元格上限**

`gangtise_indicator_cross_section` 与 `gangtise_indicator_time_series` 单次请求的返回矩阵元素数上限为 30000（截面 = 证券数 × 指标数，时序 = 序列数 × 日期数），超出报 `100006`，**不返回部分结果、不截断**。本服务按同一个数提前挡住并给出拆批建议，`100006` 的处置提示也补上了这一层。

⚠️ **`securityCodeList` 里传板块 ID 时会展开成全部成分股**，实际证券数远大于写进参数的条数，是最容易撞上限的一处。

本服务的提前拦截只用**算得准**的日期轴：`ND` 就是自然日数、`WD` 就是工作日数（只排周末，不排法定节假日），两者精确；`TD` 的日期列数本地无法预测，**不拿它做拒绝依据**，交给接口判——挡掉一个接口本会接受的查询，比让它到接口去失败更糟。条件选股不受这条上限约束。

### 0.2.7 (2026-09-13)

同步 gangtise-openapi-cli v0.39.0。**没有工具、参数或字段的增删**，只放宽了一处取值范围。

**`gangtise_stock_summary` 单次上限 5000 → 6000**

`securityList` 一次可提交 6000 个证券代码（接口上限），整个 A 股市场可一次提交完。无看点的证券不在返回列表里，所以**返回行数少于提交数是正常的**；整批返 0 行时，挑其中一两只单查确认后再下结论。本工具按条计费，成本随实际返回条数增长——别为了省调用次数一次性铺满代码。

**工程（不影响使用）**

`dist` 新增一个仅供测试的导出 `setMaxOwnedTempDirsForTests`（调整临时目录的数量配额），生产路径不调用它。

### 0.2.6 (2026-09-06)

同步 gangtise-openapi-cli v0.38.0，并修掉一批会**静默丢数据 / 静默错列**的路径。**没有删除任何工具或参数**；新增的都是可选项。

**🔴 会拿到错数据或少数据的六处**

- **`gangtise_valuation_analysis` 的 `skipNull` 与 `fieldList` 组合**：`fieldList` 把 `percentileRank` 投影掉之后，那一列在返回的行里根本不存在——旧实现把「没请求这一列」当成「这一列为空」，于是一份完全正常的估值序列被整个过滤成 **0 行且不报错**。现在只按**请求到的**列判空。
- **全市场分片按列名对齐**：合并时用第一份响应的 `fieldList` 解释全部分片，而各片的列顺序并不保证一致——一片把 `open`/`close` 调个位置，按位置并进来就是开盘价与收盘价互换：列数相同、长度校验发现不了、也不标 `_partial`。现在逐片按列名重排。
- **分片 / 逐只合并会丢掉多出来的列**：后一份响应比第一份**多**出来的列没有位置可放，此前被直接丢弃且无任何标记——那几天或那几只确实返回了这一列，而结果读起来完整。现在按列名记进 `_dropped_columns` 并标 `_partial`。列仍然丢（合并结果的 `fieldList` 取自第一份，这是既有契约），但看得见。列**对不上**（第一份有的列这一片没有）是另一回事，整片不并入并记进 `_malformed_shards`。
- **`_truncated` 正文的续读**：正文与 JSON 落盘时分成两种文件，回读却按「内容能不能 `JSON.parse`」判读法。一段本身就是合法 JSON 的正文（AI 返回的 JSON、下载的 `.json` 文本）因此被当成行列表：落盘给的 `next_offset` 是**字符**偏移，回读却拿它当**行**下标，返回 0 行 + `has_more:false`——后面的内容整段丢掉，而且读起来像「已经读完了」。现在按落盘时的类型决定读法。
- **数组行的列结构护栏**：`fieldList` 出现重复列名时，按位置拍平会让后一列覆盖前一列（长度对得上，结果里静默少一列）；数组行完全没有 `fieldList` 时无从知道各列含义。两种形态现在都直接报错，不输出。
- **`volume` 的单位是「股」**（ETF 为「份」），日 K / 实时 / 分钟 K 三处描述均已写明。A 股的习惯读法是「手」，按手换算差 100 倍，而算出来的数字看着仍像个成交量、不会报错。

**🔴 临时文件：回读不再被清理误删，配额不再失效**

大响应与下载会落到系统临时目录，由一套数量 + 字节配额管理。两类问题：

- **正在回读的文件会被清理删掉**。清理只在开始扫描时看一眼「有没有回读在进行」，而扫描到真正删除之间隔着逐目录测量；这中间新开始的回读看不到，它正在读的文件照样被删，`gangtise_read_response` 以「文件不存在」结束。现在每次动手删之前都重查，撞上回读就整轮让路，等回读结束再清理。
- **配额会长期低估实际占用，超额一直留在盘上**。把下载写到一半的大小缓存下来，或让交错扫描中的旧读数覆盖新读数，都会使配额失准。现在只缓存写入方已声明写完的目录，测量前后都要确认结算状态未变。目录释放时也同步清理全部登记信息，防止记录持续积累及在途扫描回填已删除目录的缓存。

**🔴 客户端取消后不再继续发请求**

工具调用被客户端取消（超时或主动中断）后，剩余的分页 / 分片 / 逐只请求不再派发，重试退避与异步轮询的等待也会立刻中断。此前这些请求会继续跑完——结果到不了调用方，而按行计费的端点上每一页都是实打实的消耗。已提交的异步任务不受影响：`dataId` 仍然有效，用对应 `*_check` 续查即可。

**新增：请求了却没回来的列会被点名**

行情类接口（日 K / 分钟 K / 实时 / 资金流）对不认识的字段名是**名和值一起丢**：不报错，结果里就是少一列。现在比对请求与返回的 `fieldList`，缺列标 `_partial` + `missingFields` 点名是哪几列（字段名写错或已下线）。另外 `fieldList` **只返回点名的列、不自动附带身份列**：日 K 要自己写上 `securityCode` / `tradeDate`，分钟 K 是 `securityCode` / `tradeTime`，实时是 `securityCode`；资金流会自动附带。

**新增：ETF 与 20 个全球指数**

`gangtise_day_kline` / `gangtise_realtime` / `gangtise_minute_kline` 三个工具支持沪深 ETF（如 `512800.SH`）与 20 个全球指数（`SPX.SPI` 标普500 / `N225.NKI` 日经225 / `HSI.HI` 恒生 / `GDAXI.FRA` 德国 DAX 等，代码照抄即可），可与个股混传。

- ⚠️ **全市场关键字只覆盖个股**：`aShares` **不含 ETF**，ETF 与各类指数都要逐个传代码。
- 为 `null` 的字段：美股实时的 `amount`；全球指数实时的 `volume` / `amount` / `amplitude`，分钟 K 的 `volume` / `amount`，日 K 的 `amount`。
- `tradeDate` / `tradeTime`：A 股 / 港股 / ETF / 沪深各类指数为北京时间，**美股与全球指数是交易所当地时间**（美股收盘快照的 `tradeTime` 是 `16:00`）。
- ETF 有 `adjustFactor`，`volume` 单位是「份」；指数无复权因子。

**`gangtise_realtime` 的字段集变了（15 个）**

新增 `tradeStatus`（未开市 / 连续竞价 / 收盘 / 停牌…，**仅 A 股与港股个股有值**，其余为 `null`）；**`turnoverRate` 与 `volumeRatio` 不再返回**——传了会连字段名一起被丢掉。换手率改用 `gangtise_indicator_cross_section` 的 `qte_turn`（A 股）；量比在指标库里没有对应项。

**多证券自动拆分**

- `gangtise_day_kline` 显式传多只证券、且「证券数 × 交易日数」超过 `limit` 时，自动逐只请求再按传入顺序合并（此前是一次请求，在窗口开头截断，只剩前几只的前几个月）。撞上限的证券记进 `_truncated_securities`，失败的记进 `_failed_securities`。
- `gangtise_minute_kline` 的 `security` 现在接受多只（接口本身一次只收一只，本工具逐只请求后合并）。

**其他行为修正**

- 证券级数据指标里的个股资金流向 `flow_*`（仅 A 股）与 `gangtise_fund_flow` 返回的是同一套数，`gangtise_indicator_search` 的描述已点名——后者还多给各档占比字段并支持全市场。
- `gangtise_stock_summary` 的 `securityList` 上限由 6000 收到 **5000**：更大的批次接口返回空列表、HTTP 200、无告警，读起来像「这批票都没看点」。全市场看点按 ≤5000 只/批分次提交。
- `gangtise_earning_forecast` 的 `roe` 单位是**百分比**（`35.6` = 35.6%），描述里写明——再做一次 ÷100 得到的数字看着仍像个 ROE，不会报错。
- EDE 的 `indicatorParamList[].paramValue`：`tradeDate` / `reportDate` / `sDate` 现在与顶层日期参数同样校验并归一（接受 `YYYY/MM/DD`、`YYYYMMDD`，拒绝不存在的日历日期与「年在后」写法）。
- 单个行情请求返回的载荷里没有可读的 `list` 时直接报错，不再原样交出一个既不是表、也不是错误的对象。
- 下载的 `text/markdown` 正文按正文返回，不再落盘成二进制文件后只给一个路径。
- 异步 AI 提交返回体里没有 `dataId` 时，报的是「返回结构可能已变更」，不再是一句读不懂的 JS 报错。

**大响应的字节预算**

- **零行结果也守字节预算**：分页 / 分片层挂上的诊断数组（每失败一页 / 一片一条）能把一份空表顶到预算的数倍，而空结果此前直接内联、绕过了整个上限。现在同样走落盘 + 采样，`_saved_to` 始终留得下。
- **溢出正文的预览按字节收敛**：此前按字符数切（4000 字），而中文一字 3 字节、控制字符转义后 6 字节——把 `GANGTISE_INLINE_MAX_BYTES` 调到下限 8KB 时，预览自己就超预算。
- **内存里的下载正文也受 `GANGTISE_MAX_DOWNLOAD_BYTES` 约束**（此前只有落盘的二进制受约束）。

**性能**

- 分页规划的上限改为在生成时生效：`total` 很大时不再先把整段区间的分页对象全部构造出来再截断，峰值内存不随 `total` 增长。
- `gangtise_read_response` 翻页时不再逐页重扫全表 / 重新序列化整个大对象；临时目录的字节配额不再每次落盘都递归 stat 全部目录。
- gzip 响应改为异步解压，扇出时不再串行卡住事件循环。

**依赖**

- 更新 lockfile 修掉两个传递依赖的告警（`fast-uri`、`qs`），`npm audit --omit=dev --audit-level=high` 恢复通过。

### 0.2.5 (2026-08-31)

同步 gangtise-openapi-cli v0.37.1。**没有增删任何工具、字段或参数**，改的是一条会把调用方支去绕远路的指引。

**🔴 `110003`（超出可查时间范围）的处置改了：换接口没有用**

这个时间窗口按**账号的数据权限**配，不按接口配。同一天、同一指标、同一只证券，EDE 的 `gangtise_indicator_cross_section` / `_time_series` / `_screener` 与 `gangtise_day_kline` 在**同一条边界**上——要么一起出数，要么一起报 `110003`。

- `110003` 的错误提示此前写着「可查范围随接口而异……撞界可改用范围更宽的同族工具」。照做会多发一次注定同样失败的请求（EDE 三个端点还按单元格计费）。新提示只给真正有用的两条：把日期移进范围内；要更长历史需联系客户经理开通。
- `gangtise_indicator_screener` 的描述删掉了「本端点的可回溯范围比同族的截面/时序窄……改用截面拉数再本地筛」整句（tools/list 省 346 字节）。**该工具的能力没有任何变化**——按静态属性（`pty_*` 经营范围/注册地、`scr_*` 上市板块/ISIN）配合 `noQueryDate` 直接选股，自 0.2.2 起就可用。
- 单元测试加了反向断言钉住这两处文案：`110003` 提示不得再出现「同族工具」「随接口而异」。

**取数窗口仍不做本地拦截**，与 `server.instructions` 一致：可回溯年限随账号服务等级而定，MCP 不硬编码任何具体年限。

### 0.2.4 (2026-08-30)

健壮性与开销修复。**没有增删任何字段**，但**输入校验收紧了**：以前能下发的空白值、重复字段名、同一指标的冲突参数现在会被本地拒绝，重复的证券/指标代码会被去重。升级前请对照下面「输入校验收紧」一节确认调用方不依赖这些旧行为。

**🔴 分页与全市场分片不再静默丢数据**

- **分页崩溃修复。** 部分端点用 `{total: 0, list: null}` 编码空结果（summary、三个公告列表、财报日历、热点话题等）。首页早已按这种写法归一，但**后续页没有**：翻页途中任何一页返回该形状，都会抛出一句读不懂的 `Cannot read properties of null` —— 已经取到的行连同 `_partial` 标记一起丢掉。现在每一页都归一。
- **形状漂移不再伪装成完整结果。** 分页首包若返回裸数组（而不是 `{total, list}`），此前原样交出、不带任何标记，读起来像一份完整数据；现在包成 `{list, _partial, _partial_reason: "unexpected_page_shape"}`，标记不会在序列化时消失。
- **全市场分片新增 `malformed_shards`。** 某个分片 HTTP 没报错、但载荷里没有可合并的 `list` 时，此前被静默跳过：那一天的全市场行情凭空消失而结果读起来完整。现在与 `_failed_shards` 对称地记名具体日期区间；若**所有**分片都是这种形状，直接报错而不是交出一张空表。`{total: 0, list: null}` 仍按合法零行处理。

**🔴 两处工具元数据的事实错误（会让模型绕开可用接口 / 抄到查不到的代码）**

- **中信行业指数 `.CI` 此前被四处文案声明为「本接口不支持，传了会报证券代码无效」——这不成立。** `gangtise_day_kline` 与 `gangtise_realtime` 都能正常返回 `.CI`（含与个股、与 `.SWI` 混传）。旧文案会把可用的日 K 查询绕去指数工具，而实时场景根本没有替代品，模型可能因此放弃实时数据或拿历史数据回答「现在」。`gangtise_index_day_kline` 保留的是它**真正**的独有价值：一次取回全部交易所指数、以及返回 `securityName`（日 K 工具查指数只返代码）。
- **申万行业代码的前缀写错了：是 `801xxx.SWI`，不是 `821xxx.SWI`**（`821xxx` 是中信 `.CI` 的前缀）。两处参数示例给的 `821035.SWI` 并不存在，照抄它会拿到 `total: 0` 的**空表且不报错**——比本地拒绝隐蔽得多。全部 31 个申万一级行业码可用 `gangtise_sector_constituents sectorId=2000000014` 取回。

**溢出指针本身收敛到字节预算内**

溢出指针此前只收缩 `list`，诊断元数据（`_failed_pages` 每页一条、`_failed_shards` / `_malformed_shards` 每片一条）原样带出——失败页多时，指针本身就能数倍于 64KB 预算。现在这几个诊断数组会被采样，并如实标注总数（`_..._sampled: {shown, total}`）；仍超预算时逐级退到只剩回读所必需的字段。**任何情况下 `_saved_to` 都留得下，完整内容始终在溢出文件里。** 收缩只动上述诊断字段，不改写 `_available_fields` 这类既有契约字段。

`gangtise_read_response` 的回读页同样适用：它会带上源响应的顶层元数据，失败页多时光元数据就能顶过预算——现在走同一套采样（留 `_..._sampled`），而不是静默截断或原样交出。

**财报日历：日期区间要「真的筛掉东西」才放开行数上限**

「给了一对日期」不等于「加了约束」——一个覆盖全库排期的完整区间在形式上无可挑剔，实际一条都没排除，却足以把行数闸门整个放开（可拉满 5 万行）。现在只在调用方要求超过默认上限时，先用一次 `size: 1` 探针问服务端要 `total`，收窄不到上限以内就拒绝并给出实际行数。⚠️ 这**不是**可查窗口限制：正常大小的查询一次探针都不会多花。

**证券级数据指标（EDE）新增单次请求上限**

本族按单元格计价（指标数 × 证券数 × 日期数），此前入参只有下限没有上限。现在 `indicatorCodeList` ≤ 200、`securityCodeList` ≤ 6000、条件选股 `indicatorList` ≤ 50，并设了 10 万单元格的单次上限——**时序按「指标 × 证券 × 日期数」计**（自然日为上界），截面/选股按「指标 × 证券」。正常批量（50 指标 × 300 证券 ≈ 1.5 万单元格）离它有 6 倍余量。⚠️ 板块 ID 由服务端展开成成分股，本地数不到展开后的数量，这条上限覆盖不了那一档。

**起止日期倒置改为发请求前拒绝**

`startDate > endDate`（及 `startTime/endTime`）此前只有 `gangtise_knowledge_batch` 一处校验，其余带区间的工具一律原样下发。服务端有 `110002`，但并非每个端点都用它——有的把倒置区间当成空条件、返回未经筛选的结果，按条计费且从结果里看不出来。现在全部带区间的工具都在本地拒绝并指名是哪一对。

**发布出去的 JSON Schema 改为自包含**

每个工具的 `inputSchema` 里不再出现 `$ref`。此前共享的字符串校验会被折成指向「它在本工具里第一次出现的位置」的指针，落点由属性声明顺序决定、语义并不相干（条件选股的 `securityCodeList.items` 指向的是某个指标参数键，日 K 的 `security` 指向的是 `fieldList` 的条目）。会解引用的客户端读到的是对的，但把 schema 原样送进模型上下文的客户端——这是多数——让模型读到的是错的对应关系。展开后 schema 体积增加约 3KB，换来的是不再对客户端提任何解引用要求。

**发版门禁进入 CI 与发布流水线**

32 项对外面自查（工具描述与错误提示的措辞、包内文档、`dist/` 是否残留源码注释、`package.json#files` 白名单、`tools/list` 字节预算与 `$ref`/`$schema` 残留）此前只能手工跑。现在是 `npm run check:release`，`ci.yml` 与 `npm-publish.yml` 的 verify job 都会执行——给一个没跑过门禁的提交打 tag 会在发布流水线里被拦下。

**输入校验收紧（唯一的兼容性影响面）**

- 全部列表/筛选参数的字符串条目现在要求非空：`securityList: [""]` 这类写法此前长度为 1、被计费护栏当成「有强约束」而放开行数上限，而空串对接口并不构成任何约束。必填 ID（`conceptId` / `fileId` / `recordId` / `conferenceId` / `themeId` / `dataId` / 各证券代码）与可选 `keyword` 同样收紧 —— 一个空串保证换来一次浪费的（有时计费的）往返。
- **全部顶层筛选 / ID / 字段数组**统一拒绝空数组（含闭集枚举类，如 `reportType` / `period` / `ratingList` / `source` / `questionCategory`）。⚠️ `indicatorParamList` 这类**嵌套**参数数组有意不收紧：那里 `[]` 与省略同为「没有分指标参数」，而调用方常是程序化拼出来的。
- 筛选/ID 列表拒绝**空数组**：`securityList: []` 与不传该参数是同一件事（都=不加这个条件），但写出 `[]` 的调用方通常以为自己加了约束，实际拿到的是未经筛选的全量并按条计费——与本版收紧空串是同一类问题的另一半。`fieldList: []` 同理。
- EDE 的 `paramValue` 与 `paramKey` 一样要求非空：空白值不构成取值，会被当成「没传这个参数」而静默用默认口径（没传 `adjustType` 就是不复权价），不报错但数是错的。
- `fieldList` 拒绝重复字段名：重名会在按位置拍平时相互覆盖，长度校验对得上而结果里**静默少一列**。
- `gangtise_indicator_*` 的证券码与指标码去重（EDE 按单元格计费，重复码会多算一份并生成重复行列）；同一指标下同名参数若被赋了**两个不同的值**（如 `adjustType` 同时传 2 和 3 = 前复权与后复权，同一只票能差出数倍）改为直接报错，值相同的重复静默去重。

**大响应回读**

- 非列表大对象的溢出指针此前写 `has_more: false`，与同一条里的 `_truncated: true` 自相矛盾 —— 调用方就此停手，整份载荷丢在盘上。现在给出 `has_more: true` + `next_offset: 0`。
- 文本/大对象分片改为按**实际序列化字节**收敛。`JSON.stringify` 把控制字符转义成六字符形式，是原先「每字符最多 3 字节」假设的两倍，控制字符密集的正文因此能把单片撑过字节预算，而 `next_offset` 仍按字符长度计算、导致续读错位。
- 翻页不再每次重读并重新解析整个文件（大文件多页回读此前是 O(文件大小 × 页数)）。

**其他**

- 鉴权自愈只采用**本次请求期间**被写入的共享令牌缓存。此前只比对「盘上的令牌与刚失败的那个不同」，于是一个早已失效、按本地时钟却还没过期的旧缓存也会被采用，把每次请求仅有的一次自愈名额烧掉，真正需要的重新登录再也不会发生。
- 溢出临时目录新增进程内保留上限：此前只在启动时清理超过 24 小时的目录，长驻进程因此永远等不到自己的清理。
- 常量列表响应里 `constants` 若不是数组也不是 `null`，改为报错而非折成空表 —— 返回结构变更此前会伪装成「这个分类下没有常量」。
- 下载类接口现在跟随 30x 重定向（最多 3 跳）。此前不跟随时会把 redirect 响应体当成正常文本结果交出去——既拿不到文件，报错也不指向真因。跨源跳转不会带上令牌。
- 溢出目录新增**总字节配额**（2 GiB）：此前只有「最多 200 个」的数量上限，少数几个大下载就能占满磁盘而数量远没到上限。配额在**每次写完之后**执行——创建目录那一刻它还是空的，只在那时统计等于完全不设防。
- 单个下载新增 1 GiB 上限（可用 `GANGTISE_MAX_DOWNLOAD_BYTES` 调整）：先看 `Content-Length`，声明就超限的在落盘前拒绝并**主动断开连接**（不断开的话 socket 不会归还连接池，连续几次超限下载就把池占满）；没有该头（chunked）时靠流式计数中止。总配额的淘汰只能删**别的**目录，删不掉正在写的这一份，所以这一档必须在落盘侧拦。
- 下载走「返回直链」或「文本正文」两条路径时，临时目录建了就删，但登记表里没摘除。留下的空条目占着进程内保留名额，攒够上限后会把**仍在等回读**的那份溢出挤掉、删掉，调用方随后回读得到文件不存在（若原结果来自计费端点，只能重新付费再查）。现在删除与摘除成对执行；字节配额的「保护刚写完的那一份」也改为由调用方显式点名，不再依赖「集合最后一项多半是它」这个在并发下不成立的假设。
- 下载遇到**非信封形态**的 HTTP 401（跟随 30x 落到对象存储域名后，对方返回自家的 HTML/XML；或网关直接挡下返回空体）时不再跳过令牌自愈。此前只有能解出错误码的信封才会触发续期，于是缓存里那个已失效的令牌会一直用到本地时钟判定它过期为止，期间每一次下载都失败，而 JSON 接口因为走信封反而正常——现象上像「只有下载坏了」。
- EDE 三个取数工具的描述里补上了**单次 10 万单元格**的上限。这条上限一直在生效，但只写在服务端拒绝的报错里——模型看不到，只能撞上去才知道。
- 计分未覆盖的工具，标签由「计分表未覆盖」改为「单价以平台计费为准」；`server.instructions` 里「未标注即免费」也补了「最终以账户权限与平台计费规则为准」。计费判定本身没变。
- 回读页的诊断采样与行预算改为同源。此前用**未采样**的元数据算行预算、却发**采样后**的载荷，请求 5 行只装得下 1 行而实到载荷才 1.4KB；另一边，采样按整份预算判定，元数据自身 65,358B「没超」、拼上信封 65,570B 已超，于是永远不触发采样、只落一个 `_oversized`。
- 溢出目录的淘汰改为真正的 LRU：回读会把该目录移到最近使用端。此前是 FIFO，一份**正在逐页回读**的大响应会被后续溢出挤掉并删除，后面的页永久取不回来（若原结果来自计费端点，只能重新付费再查）。
- 大响应回读的**纯文本**路径同样进缓存（此前只缓存 JSON，Markdown/HTML 仍每页整份重读）；解析成功后不再同时常驻源字符串，大文件的常驻内存约减半。
- 溢出目录在回读期间不再被并发淘汰：此前「移到最近使用端」这一步排在几个异步等待之后，并发产生的新溢出可以在这个窗口里把正在翻页的目录删掉。
- 新增 `npm run lint`（ESLint，只开能抓真缺陷的规则）与 `npm run coverage`（阈值按当前实测值设，作用是不许倒退）。

### 0.2.3 (2026-08-30)

同步 gangtise-openapi-cli v0.37.0，并撤除四类已不再成立的参数警示。**本版没有破坏性变更**，但有相当篇幅是「把此前劝你别用的功能重新交还给你」——如果你的调用链因为旧版文案绕开了某个筛选参数，这一版可以改回直接用。

**外资观点与独立观点的地区/行业筛选恢复可用**

`gangtise_foreign_opinion_list` 与 `gangtise_independent_opinion_list` 的 `industryList`、以及前者的 `regionList`，此前会被本工具的描述标为「当前不可用、请不带参数取回后本地筛」。现在两个筛选都正常工作，相关文案、零结果提示与 `null` 载荷的兼容渲染**全部撤除**。撤除的理由与当初加上它一样重要：留着一句劝退文案，等于让调用方持续拉全量再本地筛，多花几十倍积分。

两条仍需注意的取值约定：

- **`industryList` 在这两个端点上只认申万码**（`104xxxxxx`，来自 `gangtise_constant_list category=swIndustry`），中信码会被接口拒绝。⚠️ 返回行里的 `industryList` 字段中信码与申万码**都带**，但只有申万那条能拿回去当筛选条件用。
- **`gangtise_foreign_opinion_list` 的 `regionList` 只接受 6 个取值**（`cn` / `cnHk` / `cnTw` / `us` / `jp` / `uk`），已收成闭集；`regionCategory` 码表里的其余取值会被接口拒绝。要按别的地区筛，仍需不带本参数取回后本地筛。

**三个观点端点的 `total` 现在是真实计数**

`gangtise_opinion_list` / `gangtise_foreign_opinion_list` / `gangtise_independent_opinion_list` 的 `total` 不再被钉在一个上限值上，`from = total − 1` 有行、`from = total` 返 0 行。三处描述里「total 会封顶、不要把它当计数报给用户」的整段已撤掉——留着它，`total` 就永远没人敢用，而那是它现在唯一的用途。`_partial` / `total_capped` 的探针**保留**：它是纯增量信号，只可能给响应加元数据、不会拒绝查询。

**EDE 取不到数时的占位值统一为 `null`**

`gangtise_indicator_cross_section` / `_time_series` / `_screener` 此前有一档警示：占位值由指标决定，多数填 `null`，个别（如 `is_dnrpnp` 扣非归母净利润）填 `0`，而 `0` 会照常参与比较与比率计算。现已统一为 `null`，那一档连同「拿到 0 请交叉核验」的自查步骤一并撤除。

🔴 **但有两件事换了机制仍然成立，描述里保留并改写：**

1. **时序上报告期类指标的大部分行仍是占位。** `null` 通常会被聚合函数跳过，但**行数不变**——手工「整列求和 ÷ 行数」会把占位行算进分母（茅台 `is_dnrpnp` 五个月区间 104 行里只有 2 行有值：真值均值 361.2 亿，而整列求和 ÷ 104 得到 6.9 亿——差 52 倍，且看着像个正常数字）。
2. **条件选股的空集仍会出现，原因换了，而且不止一种。** 旧机制是「占位 `0` 让 `F1 < X` 恒真」；现在整列 `null` 让**任何数值比较都不成立**、条件恒假。走到这一步有两条同形的路，返回的载荷都与「确实没有股票符合条件」逐字相同：① 日期没落在报告期末；② 该指标不覆盖所查市场或证券类型（覆盖面见 `gangtise_indicator_search` 的 `scopeList`，如预测类 `frcst_*` 只覆盖 A 股）。描述里两种并列给出，并给了判别方法——**把表达式反向再跑一次**：`F1 > 0` 与 `F1 < 一个极大值` 同时返 0 行就是恒假，不是真无匹配。

此外，截面与时序描述补上了 `null` 的读法：它可能是「该证券确实没有这项数据」「日期或口径不对导致取不到」，也可能是「该指标不覆盖这个市场或证券类型」，从结果本身分不出来——结论要紧时请用专用报表工具单查核对。

**🔴 `gangtise_foreign_report_list` 的 `regionList` 收成闭集**

`regionCategory` 码表的 19 个取值全部合法，但**码表外**的取值（最常见的是把「中国香港」写成 `hk`、把欧洲写成 `eu`）不会报错——筛选条件被整个丢掉，返回的是未经筛选的全库结果，按条计费，从结果里看不出来。本参数现在只接受码表里的 19 个值，并在描述里写明取值须逐字匹配。

**`indicatorParamList` 引用未查询的指标代码改为发请求前报错**

`gangtise_indicator_cross_section` / `_time_series` 的 `indicatorParamList` 里若写了 `indicatorCodeList` 中没有的 `indicatorCode`（多为拼写错误），那条参数不会作用到任何被查询的指标。时序上这一路**全程无声**：那里不注入查询日期，没有任何东西会暴露它，调用方以为设上的参数根本没生效，而接口照常返回 200 和一批按默认口径算出的数。现改为在发请求前报错并点名是哪个代码。条件选股一直是这个行为。

**其他**

- `gangtise_wechat_message_list` 的 `industryIdList`：申万码现在会被接口拒绝，说明改为「本端点只认中信码，申万码会被拒绝」。
- `indicatorParamList` 描述里 `reportType` 的取值说明改为直接指向 `gangtise_indicator_search` 返回的 `enumList`；此前那句「不要读同一响应里的 `paramDescription`」已不再必要，随之收回。

### 0.2.2 (2026-08-18)

同步 gangtise-openapi-cli v0.36.0。日期入参放宽到三种「年在前」写法；条件选股放开无日期指标（订正 0.2.1 里「有意不提供」的说法）；`999006` 限流提示的措辞订正。无破坏性变更。

**日期入参接受三种「年在前」写法**

全部日期参数现在同时接受 `YYYY-MM-DD`、`YYYY/MM/DD`、`YYYYMMDD`，一律归一成 `YYYY-MM-DD` 再发出；datetime 参数只归一日期那一半，时间部分原样保留。三种写法对任何读者都指向同一天。

🔴 **「年在后」写法仍会被本地拒绝，这是有意的。** 接口本身会解析 `01-07-2026` / `07/01/2026`，且一律按美式「月在前」读——按国际习惯写 `01-07-2026` 表示「7 月 1 日」的调用方会拿到 **1 月 7 日**的数据：HTTP 200、行数看着正常、没有任何信号。本地拒掉才有信号，也省一次请求与计费；报错直接给出可用的写法。

**`gangtise_indicator_screener` 新增 `noQueryDate` 开关**

⬆️ **本条订正 0.2.1**：那一节写的「条件选股有意不提供这个开关，要按这批指标筛股请改用 `gangtise_indicator_cross_section` 取到该列后在本地筛」**已不适用**，现在可以直接筛。

`indicatorList` 的每一条绑定都可以带 `noQueryDate: true`，声明该变量对应的指标不接受查询日期，本工具就不再给它注入由 `date` 下发的 `tradeDate`。写法与截面只差一层——截面写在 `indicatorParamList` 里、按指标（`{ indicatorCode: 'scr_exchg_sctr', noQueryDate: true }`），选股写在该变量自己的绑定里（`{ field: 'F1', indicatorCode: 'scr_exchg_sctr', noQueryDate: true }`），两边同样可与真实参数共存。

这同时解锁了**按静态属性筛股**：`contains` / `notcontains` 配 `pty_*` / `scr_*` 这类字符串指标，可以直接筛上市板块、经营范围、注册地。适用名单与截面完全一致（`gangtise_indicator_search` 返回的 `parameterList` 里既没有 `tradeDate` 也没有 `reportDate` 的那批），🔴 **同样必须把该指标其余 required 键一并补齐**——`fiscalYear` 这类非日期必填键缺失不报错，返回的是 `null`，HTTP 200、不标 `_partial`，与「该证券没有这项数据」无法区分。

`100003「不支持参数 tradeDate」` 的报错提示随之改写：现在同时给出截面与选股两种写法，不再把选股调用方指向「先用截面取回该列、再在本地筛」这条已经不必要的路径。

**`999006`（限流）提示的措辞订正**

该提示把「仅在 HTTP 429 时重试、非 429 错误信封不重放」的那批端点称作「按次计费端点」，这个说法不准确：这批端点标记的是「**重放可能被重复扣分**」，与计费模型无关——其中 `gangtise_hot_topic` 按篇计费（一篇 = 一整份热点话题报告，按返回条数计），`gangtise_pamirs_summary_download` 单价未公布。提示改为「重放会重复扣分的端点仅在 HTTP 429 时重试」。**重试行为与端点名单均无变化。**

同一处订正适用于两条历史说明：0.1.43 的「按次计费的 no-replay 端点仅在 HTTP 429 时重试」、0.1.36–0.1.43 的「16 个按次计费端点改 no-replay 重试策略」——其中「按次计费」应读作「重放会重复扣分」。

### 0.2.1 (2026-08-16)

同步 gangtise-openapi-cli v0.35.0。新增一个参数开关，让 `parameterList` 里没有日期参数的那批指标可以经指标截面取数；EDE 日期参数的报错提示改为按报文形态分派。无破坏性变更。

**新增 `gangtise_indicator_cross_section` 的 `noQueryDate` 开关**

`indicatorParamList` 的每一条现在可以带 `noQueryDate: true`，声明「这个指标不接受查询日期」，本工具就不再把 `date` 作为 `tradeDate` 下发给它。

**判据是「`parameterList` 里既没有 `tradeDate` 也没有 `reportDate`」**：公司属性 `pty_*`（主营业务 / 经营范围 / 注册地 / 法定代表人 / 成立日期 / 注册资本…）与证券属性 `scr_*`（上市市场 / 上市板块 / 上市日期 / 退市日期 / ISIN / 交易状态…）两族，加上 `div_cash_paid_ratio`（股利支付率）与 `div_cash_yr`（年度现金分红总额）。不加这个开关时，它们会返回 `100003 指标 X 不支持参数 tradeDate`。名单以 `gangtise_indicator_search` 当下返回的 `parameterList` 为准。要按族列全，用指标代码当搜索词（`pty_` / `scr_` / `div_`…）——⚠️ 它是**子串匹配**，返回的是超集（搜 `scr_` 会捞进 `cf_recv_trade_scr_cash` 这类名字里含 `scr` 的），拿到后自己按前缀筛一遍。

开关可与真实参数共存，写在同一条里即可：`{ indicatorCode: 'div_cash_yr', parameters: [{ paramKey: 'fiscalYear', paramValue: '2025' }], noQueryDate: true }`。🔴 **加了开关就必须把该指标其余 required 键补齐**：日期键缺失会硬报错，而 `fiscalYear` 这类**非日期必填键缺失不报错**——返回 `null`（个别指标返回一个来自默认年份的合理数值），HTTP 200、不标 `_partial`，与「该证券没有这项数据」无法区分（`div_cash_yr` 漏传 `fiscalYear` 返 `null`，补上后才返真值）。⚠️ **只给确实不要日期的指标加**——加到要日期的指标上会变成「缺少必填参数 tradeDate」。哪些指标属于这一类以 `gangtise_indicator_search` 返回的 `parameterList` 为准，**不要按 code 前缀推断**：同一前缀下两类都有，且 `parameterList` 为空也不等于会被拒（如 `cdr_conv_ratio` 空参数表却照常接受日期）。

> ⬆️ **下面这段已被 0.2.2 取代**：`gangtise_indicator_screener` 现在同样支持 `noQueryDate`，可以直接按这批指标筛股，不必先用截面取回。保留原文以说明 0.2.1 当时的行为。

🔴 **`gangtise_indicator_screener` 有意不提供这个开关。** 条件选股接口对**没有任何参数**的指标绑定，会把整条绑定从结果里去掉：返回 200、不报错、`indicatorList` 里那一项直接消失。表达式筛的正是它时，这个条件等于没加、返回 0 行，而**返回的载荷与「确实没有股票符合条件」逐字相同**，调用方无从分辨。本工具对每个变量无条件下发 `tradeDate`，因此不会构造出这种请求。要按这批指标筛股，请用 `gangtise_indicator_cross_section` 取到该列后在本地筛。

**EDE 日期参数的报错提示按报文形态分派**

- 一条报错同时点名多个指标、而它们失败的方式不同时，不再给出只对其中一个成立的断言式建议；改为按「不支持 X 且缺 Y」「只说不支持 X」「只说缺 Y」分别说明，并建议把这批指标拆成几次单独查询——那样每条报错只对应一个指标。
- 只说「不支持参数 `tradeDate`」而没说缺什么的形态，现在指向上面的 `noQueryDate` 开关（时间序列工具那条路同样可用）。
- 只说「缺少必填参数 `tradeDate`」的形态，现在同时覆盖两种成因：该指标两个日期都必填，或者 `noQueryDate` 加到了不该加的指标上。

**其他**

- **`rankType` 的说明改写并统一到全部 11 个支持该参数的工具**：默认档（`1`）在有 `keyword` 时按相关度**挑条目**，取到的子集可能不含最新的；而两档返回的结果**都按时间倒序排列**，所以「看着是时间倒序」不代表拿到的是最新的——要「最新的 N 条」必须显式传 `2`。两档差别随关键词区分度而变，宽泛词下可能完全一致。另：`searchType` 不影响 `rankType=1` 取回哪些条目，要相关度不必改 `searchType`。

### 0.2.0 (2026-08-16)

同步 gangtise-openapi-cli v0.33.0–v0.34.1。**本版含破坏性变更**（全市场关键字、`gangtise_stock_summary` 的入参），下面逐条列出该怎么改。此外补充了四类「拿到错数据且不报错」的识别指引，并移除了若干已不再成立的参数警示。

**🔴 `gangtise_day_kline` 的全市场关键字换了（破坏性）**

日 K 线升级为统一接口，**不再支持 `security: 'all'`**，改为 `aShares` / `hkStocks` / `usStocks`，且市场关键字**只能单独传**（不能与证券代码或另一个关键字混填）。本工具在发请求前拦下 `all` 与混填两种写法，并直接给出该用哪个关键字——接口对这两种输入都回 `120001「证券代码无效」`，而代码本身完全正确，照着排查会一路走偏。

分片粒度随之改为按市场取：`aShares` / `usStocks` 1 天/片、`hkStocks` 2 天/片，均保证单请求不撞 10000 行上限。

**`gangtise_day_kline` 覆盖面扩大，港股/美股日 K 线工具建议改用它**

现在支持 A股/港股/美股个股 + 交易所指数（沪深京）+ 概念指数（`.GT`）+ 申万行业指数（`.SWI`），**可在一次请求里混着传**。⚠️ **中信行业指数 `.CI` 不在其中**——统一日 K 线与实时快照都对 `.CI` 回「证券代码无效」，而 `gangtise_securities_search` 会把 `.CI` 码当作合法指数返回，所以描述里明确写了这条边界并指向 `gangtise_index_day_kline`。（**0.2.4 订正：`.CI` 实际可用**，本段结论不再成立。）因此本工具原有的「A 股专用」后缀校验已移除——它会拒掉现在完全合法的港股/美股/指数查询。

`gangtise_day_kline_hk` / `gangtise_day_kline_us` 的描述改为建议改用统一工具（接口仍可调，但**没有必须用它们的场景**——统一工具的 `hkStocks` / `usStocks` 关键字与它们的 `all` 返回相同的行与字段）。**`gangtise_index_day_kline` 保持推荐**——有三件统一工具做不到的事：**查中信行业指数 `.CI`**（统一日 K 线对 `.CI` 报「证券代码无效」，而代码本身合法）、`security='all'` 一次取回全部交易所指数、以及返回指数名称 `securityName`。三个工具对无效代码返回空列表而不报错，这一点也写进了各自描述——同时写明统一工具**只对后缀不合法或与代码体不匹配的代码**报「证券代码无效」，后缀合法而标的不存在时（拼错的 ticker）它同样返空，所以空结果不等于「这只票没数据」。此外，三者的 `security` 示例改为各自市场真正收的代码——此前共用一套 A 股示例，而港股/美股工具会拒收 A 股代码，照着参数说明写必被拦下。

**🔴 `gangtise_index_day_kline` 的全市场分片 30 天 → 15 天**

全部交易所指数每交易日约 531 行，30 天窗口约 22 个交易日 ≈ 11.7K 行，**必然撞 10000 行上限**（同一区间实测正好返回 10000 行）；15 天窗口约 5.8K 行。旧粒度切出的每一片都在截断，虽有 `_truncated_shards` 兜底，但分片本就不该切出必然超限的窗口。这个数值此前零护栏，现已 pin 住分片数。

**证券代码歧义写进描述（这一批都是「拿到错数据且不报错」）**

统一日 K 线与实时快照的代码说明补了四类容易拿错标的的情形，每一类都有实测的失败形态：

- **港股人民币柜台**：代码首位换成 `8`、名字带 `-R`／`-WR`（中国移动港币 `00941.HK` / 人民币 `80941.HK`）。两者**后缀相同、`exchange` 字段也相同、返回里没有币种字段**，价差约等于汇率——看着完全正常。不是每只港股都有柜台。
- **A+H 两地上市名字逐字相同**（中国移动 = `600941.SH` 与 `00941.HK`），而证券搜索的返回里没有市场字段，**只有后缀能区分**；拿错一边就是错币种、错价格。
- **美股多股份类别的写法不统一**：有的把类别并进 ticker（`FOXA.O` / `FOX.O`），有的用下划线（`BRK_A.N` / `BRK_B.N`），还有的 A 类不带标记（`BIO.N` / `BIO_B.N`）——**别自己拼**，而且拼错**不一定返空**，也可能命中同一家公司的另一个类别。
- **搜得到 ≠ 查得到**：证券搜索的覆盖面比行情接口宽（B 股搜得到、日 K 线报「证券代码无效」），真正的判据是行情接口返不返数据。

**`gangtise_realtime` / `gangtise_fund_flow` 的关键字校验**

- `gangtise_realtime` 此前没有关键字校验：关键字与代码混传会得到 `120001`，报错指向代码。现已在本地拦下。
- `gangtise_fund_flow` 的混传比报错更糟——接口**静默丢掉关键字**、只返那几只显式代码，退出正常无告警。原有的混用拦截保留并接上统一实现。
- 市场关键字改为**大小写不敏感匹配后归一化下发**。这一步在 `gangtise_fund_flow` 上是「能跑」与「报错」的分界（该接口只认逐字 `aShares`），在其余接口上则是保证分片查表对得上、不会退化成一次不分片的 6000 行请求。

**🔴 `gangtise_stock_summary` 不再接受全市场关键字（破坏性）**

该接口仅支持按具体代码批量（A股/港股，单次最多 6000 个），传市场关键字会被判为无效证券代码。**按条计费**，所以拦截放在 schema 层、请求根本不会发出。

**EDE：报告期类指标现在是硬报错，不再静默取不到数**

- 吃 `reportDate` 的指标（营收/净利等）**拒收**由 `date` 下发的 `tradeDate` 并直接报错，**无论 `date` 取什么值**——旧描述里「只有日期正好落在报告期末才碰巧取到数，其余日期取不到数且不报错」已不成立，三个取数工具的日期说明全部改写为「必须在 `indicatorParamList` 里显式传 `reportDate`」。
- 少数指标**两个日期都必填**。声明 `reportDate` 会让本服务不再自动注入 `tradeDate`，这类指标因此会报「缺少必填参数 tradeDate」，补进同一条即可。
- 新增**按报错消息匹配**的提示层：`100001` / `100003` 是 EDE 所有入参错误的兜底码，按码只能给通用建议；日期类报错现在各自给出该怎么改。⚠️ 提示**刻意不做归纳**——吃哪个日期不按指标 code 前缀分，一律以 `gangtise_indicator_search` 的 `parameterList` 为准。
- 🔴 **少数指标（如上市日期、上市市场、主营业务这类静态属性，以及只要 `fiscalYear` 的股利支付率、年度现金分红总额）压根不接受 `tradeDate`。** 截面与条件选股会把 `date` 作为 `tradeDate` 下发给每个指标，所以这类指标**在这两个工具上取不到数**——请改用 `gangtise_indicator_time_series`（它不下发单日期参数，每行返回同一个值）。报错提示会直接点名这条路。
  > ⬆️ **这一条已被 0.2.1 / 0.2.2 取代**：`gangtise_indicator_cross_section` 自 0.2.1 起可以用 `noQueryDate` 开关直接取这批指标，不必改用时间序列；`gangtise_indicator_screener` 自 0.2.2 起同样支持，见那两节。
- 时序接口不受影响：报告期类指标仍按日返回，非报告期末的行是占位值。

**移除若干已不再成立的参数警示**（下表列出各自现在的行为）

- **参数名写错不再静默错数**：`adjustmentType`（正名 `adjustType`）、区间指标的 `startDate`（正名 `sDate`）、以及臆造键，现在一律报 `100003「指标 X 不支持参数 Y」`并指名该键。四个样本一致。旧描述里那两段「会被静默忽略并退回默认值 / 静默套用默认区间」及其对照数字整段删除——留着会让调用方以为写对了名字也可能悄悄取到错数。
- **报表两列不再互换**：`companyType` / `currency` 在一般企业、银行、保险、证券四类公司 × 资产负债表、现金流量表八格上逐一核对，各归各位。三处工具描述里的互换注记删除。
- **认不出的证券/指标代码不再让整行整列消失**，而是整条请求报错并指名（与合法代码混传时同样报错）。三个取数工具描述里「整行/整列消失 ≈ code 没被解析」的模型改写。**检测代码本身保留**：它是纯增量信号，只加元数据、不会拒掉任何查询，而它挡住的形态（HTTP 200 + 少一行一列）没有它就是隐形的。
- **同一指标传多套参数不再静默取最后一组**，改报「重复配置」。本包仍会把同一指标的多组参数合并成接口接受的一条再发出，**所以这种写法继续可用**。
- **微信群消息按中信行业码筛选已生效**，三个行业码各返一组互不相同的结果。⚠️ 传**申万码**仍会静默返回全量，该半句警示保留。

**🔴 新增：三大报表的时点对齐字段**

A 股报表新增 `earliestAnncDate`（首次公告日）。**做 point-in-time 对齐请用它**（⚠️ `category` 为「补充更正」「其他财务报告」的行除外，见下方「三大报表的时点对齐」）：`announcementDate` 在部分个股上会把同一财年各期都填成最后一期的披露日（同一家公司的一/中/三/年报四期全填年报披露日，而 `earliestAnncDate` 分别给出各期的真实披露日）。这是个股级现象，换一只两个字段一致的票当探针什么也测不出来。五个 A 股报表工具的描述已写明；港股/美股报表**没有**这个字段，因此有意不加。

**分页端点首包形状异常改为响亮标记**

分页端点的真实结果是 `{total, list}`。形状不对说明翻页根本没发生——拿到的只是首包，而调用方分不清「筛选确实没命中」和「筛选没生效」。最隐蔽的一档是 `total` 漂成字符串：`fetchAll` 被截断成第 1 页，结果看着却完整。这类一律标 `_partial` + `unexpected_page_shape`。

⚠️ **空结果有两种写法，两种都是合法空结果**：`{total: 0, list: []}`（研报/公众号/问答/云盘系）与 `{total: 0, list: null}`（纪要/三个公告 list/财报日历/热点话题等）。两者一律归一为空列表、**不做标记**——把后者当异形会在正常的零命中查询上打出「结果不完整」，而调用方对这句的自然反应是放宽条件重查，在按条计费的端点上就是钱。`total` 非 0 却没有 list 仍然响亮失败（那是真的丢了数据）。

**`gangtise_day_kline_us` 恢复返回 `securityCode`**

此前该工具在调用方不传 `fieldList` 时会注入一组固定字段，其中**不含 `securityCode`**——多票查询无法把行与代码对上，全市场查询就是数千行匿名数据。该注入已撤除，现在它与 `gangtise_day_kline` 对同一组美股返回的字段逐一相同。

**三大报表的时点对齐说明修正方向**

`announcementDate` 造成的是**扣住数据**：一/中/三季要等到年报日才显得可得，据此做的回测会漏掉整段区间。另一个方向也要留意：`category` 为「补充更正」「其他财务报告」的行，两个日期字段都不是安全的时点，需按 `category` 单独判断。

**错误码提示**

`100006` 补上「list 类接口单页上限为 50」；`130002` 去掉「非法 fileType 也归此码」的断言（已拆到 `130005`）；`130003` 从「该条记录可能未附带文件」扩为覆盖「资源未生成」。

**指标目录**

`gangtise_indicator_search` 的描述补上把体系写进编码、只需可选 `industryLevel` 的 `scr_indu_citic` / `scr_indu_sw` / `scr_indu_gics`；区间融资融券指标的 `changePeriod` 标注为可选。

**测试**：本版新增的护栏都有定向测试守着——市场关键字的接受/拒绝/大小写归一、四个分片粒度各自的分片数、分页首包形状、日期报错的五条消息路由、`.CI` 不支持这条声明本身、`gangtise_stock_summary` 的关键字拦截、时点对齐字段的覆盖面（A 股必须有、港美股必须没有）。其中分片粒度与关键字归一化两处此前**零护栏**——改回旧值全套测试照样绿。每条新护栏都做过变异验证：把它守的那件事改回去，只有目标那一条变红。

### 0.1.52 (2026-08-09)

打包与文案表述的统一。无取数逻辑或参数契约变更——但工具描述与错误提示本身是客户可见的 MCP 输出，本版有改动，见下。

- **`dist/` 不再输出源码注释**：体积由 383,186 B 降到 291,145 B（约 −24%）。npm 包的文件清单不变，仍包含 `README.md` / `CHANGELOG.md` / `LICENSE` / `package.json`。
- **参数说明与错误提示统一为接口视角**：`gangtise_day_kline*` 的 `security` / `limit` 说明，以及空响应体、`fieldList` 字段错位两条错误提示，统一用「本接口」表述其行为。
- **取数范围的表述与 `server.instructions` 对齐**：可回溯范围随账号权限档位变化，本包只陈述与档位无关的相对结论（如「`gangtise_indicator_screener` 的范围比截面窄，撞 `110003` 就改用截面」），不写具体年限——按具体年数写死逻辑会在换档位时失效。

### 0.1.51 (2026-08-09)
同步 gangtise-openapi-cli v0.32.0。本版几乎全是「服务端已修复，撤掉对应的本地拦截与过期警告」。每条都注明了当前行为；帕米尔方向码那条的来源已就地标注。

**新增：帕米尔专家纪要（2 个工具）**
- `gangtise_pamirs_summary_list` / `gangtise_pamirs_summary_download`（`/application/open-insight/pamirs-summary/*`）。这是一个**独立的专家纪要库**，不是 `gangtise_summary_list` 的筛选项，需单独购买该数据库。**不在此记录库容量**——它随该库的采购与更新而变，写死会被读成平台固定总量。
- 筛选项是 `summary` 的**真子集**：只有 `searchType` / `rankType` / `keyword` / `researchAreaList` / `securityList` / `categoryList` / `marketList`，**没有** `sourceList` / `institutionList` / `participantRoleList`。有意**不复用** `summary` 的 inputSchema——照搬那三个字段结果一定是错的，且三者错的方式还不一样（raw 直发实测，与不加该字段的基线逐位比较）：`participantRoleList` 被丢弃、返回与基线**逐位相同**的全量（对照：同一个值在 `summary` 上把 522172 筛到 15389，证明它本身是有效条件）；而 `sourceList` / `institutionList` 反而**被应用**、返回 0。所以「不认识的字段一律静默丢弃」并不成立，不能据此推断某个字段安全。测试钉住了那三个字段确实没被暴露。
- `researchAreaList` 与多数 insight list 不同：**中信码与申万码都生效**。
- download 归入 `no-replay`：spec 只写了权限门槛、没写单价，按其 `summary` 同类保守处理——万一计费，一次 5xx 重放就是双倍扣分，而判错的代价只是少一次重试。计费目录标 `unconfirmed`（未确认 ≠ 免费）。
- ⚠️ **标签字段稀疏，已写进工具描述**：`categoryList` / `marketList` / `conceptList` 是否回填**随记录而变、不保证完整**——**不是**「只在按其筛选时才返回」：不带筛选时同样有相当比例的记录带非空标签。所以别拉全量再按这些字段本地分组，要分类就直接传筛选。
  - ⚠️ **订正**：本条早期版本写作「`conceptList` 恒为空」，该结论不成立——这些字段是稀疏的，不是恒空。请按「不保证完整」使用。

**🔴 EDE 缺数据模型作废重写（本版最重要的一条）**
- 0.1.50 记录并据以写进工具描述的判据是：服务端不给缺数据补 `null`，某指标对全批证券无数据就**整列消失**、某证券对全批指标无数据就**整行消失**，还得靠「同批里还查了什么」推断落进四档中的哪一档。**2026-08-08 复验：这套模型没了。** 服务端现在**保留行列并填占位值**（`null` 或 `0`，取决于指标——见下方「占位形态由指标决定」一节），`finc_pb_mrq` × `09992.HK`（港股无 PB）单独查也返回一行 `null` 而不是空表。
- **仍然会整行/整列消失的，是服务端没解析/接受那个 code**：`not_a_real_code` 整列消失、`AAPL.US` 整行消失（美股后缀是 `.O`/`.N`）。⚠️ 本地只能证明「轴缺失」，证不出**为什么**——拼错和后缀错是最常见的两种，但权限或覆盖变化会产生同一形状（见下方「收紧一批过度归因的绝对措辞」）。
- 所以 **`_partial` / `omittedIndicators` / `omittedSecurities` 的语义反转了**：从「这批数据不完整，去查覆盖范围与日期语义」变成**「服务端没接受这个 code，优先查拼写、后缀与权限」**。这是净收益——拼错代码原本完全静默（表看着正常、少一列而已），而真实的覆盖缺口现在一眼可见（就是 `null`）。**检测代码本身没动**（同一份 diff 逻辑），改的是三个取数工具的描述、`999999` 提示文案，以及 `flagOmitted` / `droppedFromMatrix` / `isEmptyMatrix` / `checkScreenerBindings` 的注释。

**撤除已被服务端修复的绕行代码与警告**
- **`gangtise_indicator_screener` 不再拒绝「同一指标绑到多个变量」**。0.1.50 在本地硬拒这种输入（当时服务端会把所有重复绑定按其中最早的日期取数、值落到第一列、其余置 `null`，活下来的数字未必属于它标注的变量）。该行为已修复：`F1@08-07 + F2@08-06` 各自返回正确的值。拦截撤除，同名两列靠 `(F1)` / `(F2)` 后缀区分。**这曾是本仓与 CLI 唯一的有意分歧，现已归并。**
- **根级 `scale` 不再污染不声明 scale 的指标**。旧行为把 `qte_close` 的 1350.6 缩成 `0`，参数描述因此教用户「别用根级」。复验：`qte_close` + `qte_mkt_cptl` 同传 `scale=8`，收盘价照旧 1309.22、市值正确缩到 16366.3183 亿。描述已改写。
- ~~吃 `reportDate` 的指标收到 `tradeDate` 不再静默失败~~ —— **本版内撤回，服务端并未修复**。（取不到数时返回的是**占位值**：多数指标 `null`、个别 `0`，取决于指标——见下方「占位形态由指标决定」一节。）判据要用**非报告期末**的日期才成立——期末那天两种传法本来就一致，区分不出是否发生了归一。以非期末日期核对：`is_op_rev` 的 `reportDate=2025-03-31` → 50600957885.78、`reportDate=2025-06-30` → 89389354416.84，而夹在两期之间的 `tradeDate=2025-05-15` → **null**——两侧报告期都已披露且都有数，服务端既没归一到前一期也没归一到后一期。**服务端不归一。** 三个取数工具的日期描述因此改回强约束：吃 `reportDate` 的指标**必须**显式传 `reportDate`，date 不是报告期末（03-31/06-30/09-30/12-31）就取不到数且不报错——返回的是**取决于指标的占位值**（多数 `null`、个别 `0`），与本条前半句同一口径。教训：测「归一」必须用非期末日期，且该日期所在报告期已披露。

**枚举参数本地拦截（破坏性）**
- `searchType` / `rankType` 由 `z.number().int()` 收紧为闭集 `1 | 2`（insight 全族 17 处）。服务端对**非法枚举值**的处理和对未知字段一样——静默丢弃该条件、返回未过滤的全量、退出正常。最坏的一例是非法 `searchType` 会**连带吞掉 `keyword`**：`gangtise_summary_list keyword=茅台` 本应命中百余条，配 `searchType=99` 则返回**未经筛选的全库**（`research` 上同样如此）。调用方读到的是「搜索茅台的结果」、实得全库转储，且按条计费。schema 层的闭集是唯一防线，且必须在**发请求之前**拦下。
- **破坏性**：此前 `rankType: 3` 这类值能跑完（服务端静默忽略），现在直接报入参错误。合法值行为不变。

**错误码**
- `110003` 提示改写：旧文案「请缩小日期范围」被证伪——单个日期也会报此码（screener 传较早的 date），此时根本没有窗口可缩，照做会陷进一个永远返回同一个码的循环。新文案只写证据支持的两点：把日期改近、可查范围**按接口而异**。**有意不归因到「账号权限」**——原始报文只说「超出时间范围限制」，除 theme-tracking 外没有端点证过那个归因，这与 v0.1.44 round-3 的决定一致（`errors.ts` 注释与 `errors.test.ts` 的 `not.toContain("账号权限")` 双向钉住）。
- 新增 `230002`（微信账号未绑定）。该码属私域模块，而 `gangtise_wechat_*` 正在该模块下、明确要求「已绑定并激活群消息助理」——够得着，不能只登记不接提示。

**其他复验结论（写进描述，不改代码）**
- 🔴 **`gangtise_indicator_screener` 的可回溯范围比同族窄**：同一账号、同一天、同指标同证券，`@2020-01-02` 时 `cross_section` 正常返 1130，而 `screener` 直接 `110003`。撞界就改用截面拉数再本地筛。⚠️ **不写具体年限**：可回溯范围随账号权限档位变化，任何具体年数都不是通用口径；能复用的是这个**相对结论**（screener 比截面窄），不是某个年份。
- `gangtise_indicator_search` 描述补上两族只有 EDE 才有的指标：融资融券 `mgn_*`（两融余额/融资/融券及区间变体，**仅 A 股**，港/美股返 `null`）与所属行业 `scr_indu`（一个指标覆盖申万/中信/恒生/GICS 四套，必填 `industryType` + `industryLevel`，体系要与市场配对）。

**🔴 三个 opinion 端点的 `total` 是上限值，`fetchAll` 会静默截断**

`opinion` / `foreign-opinion` / `independent-opinion` 的 `total` 在**宽查询下会触顶**——只改 `from` 一直翻到 9 倍于该上限仍能取到真实记录、发布时间单调变老；**命中数低于上限时它是真实计数**（窄筛选给的就是真值）。对照组（summary / research / foreign-report / roadshow / official-account）都给真值，窄筛选也给真值。

**最隐蔽的后果是分页层**：`requestPaginated` 用 `total - startFrom` 定翻页目标，`total` 封顶时**正好取满、每页都是满页**——`short_page` / `page_cap` / `total_drift` 一个都不触发。调用方拿到的是一段截断数据，读起来却像完整集。其次是模型会把 `total` 当计数报出去（每个机构都「10000 篇」），以及 `fetchAll` 在 30/条 的端点上白烧几十万积分。

处置：
- **检测**——在「调用方以为自己取全了」时探一行 `from = total`，沿用既有的 loud-partial 契约。两个细节都不直观：
  - **触发条件是「本次请求已覆盖 reported end」，不是「没限 size」**：显式传 `size=200` 而 `total=100` 时调用方同样以为取全了；反过来 `size=20` 而 `total=10` 也会触发探针（它同样覆盖到了尾部）。只有**没覆盖到 reported end** 的请求不探。
  - **判据是两维、且先比 `total` 再看行数**：total 相同且上限外有行 → `total_capped`；total 相同且无行 → 干净；total 变了（涨或跌）→ `total_drift`。只看行数会把**增长**的数据集误标成封顶；而 total **下降**时探针必然返回 0 行，先按「0 行 = 干净」短路就漏报了。**判据有意不写死那个上限数字**：服务端换个配置就失效，也不该把某个具体数当契约——直接拿证据更稳。只有**没覆盖到 reported end** 的请求不探（如 `size=20` 而 `total=100`）。判据是 `from + size >= total`——不是 size 大小、也不是 `from` 是否为 0，`from=90 & size=20 & total=100` 同样要探。三档都有测试钉住。
- **文案**——三个工具描述注明「total 会封顶，达到上限时表示『至少这么多』而非精确计数；需要精确数或完整覆盖请按日期区间分段查（窄区间的 total 是真值）」。按对外口径规则**不写具体数字**，只留相对结论。

**🔴 嵌套对象同样收成 strict（上一条只覆盖了根对象）**

根级 strict 只管最外层：`indicatorParamList` / screener `indicatorList` 的**元素对象**、以及 `parameters` 里的键值对，未知键仍会被静默剥掉。实测把 screener 的 `parameters` 误写成 `parameterList`——`isError=false`，请求照发，而 body 里 `adjustType` **整个消失**，只剩自动注入的 `tradeDate`。客户要后复权价、拿到不复权价，与 `adjustmentType` 写错名是同一类静默错数。

三处嵌套 `z.object` 全部加 `.strict()`，验过：误写 `parameterList` / `paramList`、以及键值对里多一个键，都在**发请求之前**被拒；合法写法照常通过。

**闭集收紧补齐**

扫描分三轮才收干净，每轮漏的都是上一轮匹配模式覆盖不到的：字符串型 15 处 → **数字型** 7 处（云盘/录音的 `fileTypeList`、`spaceTypeList`、`sourceList`，知识库 `resourceTypes`，日程 `permission`，纪要 `sourceList`）+ `research_list.sourceList`（数字字符串）+ `knowledgeNames` → 最后一轮 **14 处**（外资研报/观点的评级、评级变动、LLM 标签，路演/调研的 `categoryList`/`marketList`，公众号文章类型，个股线索 `source`，群消息 `tagList`，观点 `sourceList`/`llmTagList`）。

日程类的 `categoryList`/`marketList` 需要改 `ScheduleFields` 的类型来携带取值（各端点闭集不同），不是简单替换。

**补了负向测试**：用例由 `tools/list` 的 live schema **自动生成**——遍历每一个闭集参数（数组元素 enum、标量 enum、字面量联合），逐个断言非法值在**发请求之前**被拒；现有闭集字段清单由 `CLOSED_SET_SNAPSHOT` **快照维护**，新增或消失都会响亮失败。当前覆盖 **120 个参数**。

生成与清单是两层：新增参数由 live schema **当场纳入**测试，快照则负责在参数**从闭集退回自由类型**时点名报出（`z.enum` → `z.string` 后它会从遍历结果里消失，只看数量挡不住）。快照仍需手工补行，不是零维护。

每个参数都配**正向对照**（同一组入参、只把被测字段换成合法值 → 必须打通），否则用例会因为缺必填参数而红、看着是绿的却根本没测到枚举。对照未通过记为 `skipped` 并**硬失败**，不降级成警告。

**🔴 未知入参改为报错，不再被静默剥掉（影响全部 97 个工具）**

SDK 用工具的 `inputSchema` 解析入参，非 strict 时**未声明的键在进 handler 之前就被 strip 掉**——于是「传了个没人认识的参数」变成一次**没有该筛选条件的正常调用**：`isError=false`、按条计费、返回全量。而我们发布的 JSON Schema 里写的是 `additionalProperties: false`，**契约声明拒绝、行为却静默接受**。

这不是假想：财报日历的日期入参本版从 `startTime`/`endTime` 改成 `startDate`/`endDate`（服务端换了它接受的字段名），沿用旧名的调用方因此静默拿到全库切片而不是一周排期。

修法是在 **server 层拦一次**（`enforceStrictInput`）把 raw shape 收成 strict ZodObject，而不是逐个注册点改：直接 `server.registerTool` 的调用点有 27 个、分散在 12 个文件，漏一个就是一个静默剥参的工具，且将来新增工具还会再漏。对已发布的 tools/list schema 表面无影响——strict 只改解析行为、不加字段。三条注册路径（`registerJsonTool` / `registerDownloadTool` / 直接注册）都验过：未知键在**发请求之前**被拒，合法入参照常通过。

> `registerTool` 的 `inputSchema` 接受 `ZodRawShapeCompat | AnySchema`——**1.29.0 起就是这个签名**（核对过其类型定义）。升级到 1.30 是为了修 audit 漏洞，与本项能力无关。

**🔴 修复 CI 发布门禁会被依赖漏洞卡住**

官方 registry 上 `npm audit --omit=dev --audit-level=high`（`.github/workflows/ci.yml` 的门禁）返回 **exit 1**：7 个生产依赖漏洞、3 个 high，直接依赖 `undici@7.28.0` 受影响。升级 `undici@^7.29.0` + `@modelcontextprotocol/sdk@^1.30.0` 并 `npm audit fix` 后，门禁 **exit 0 / found 0 vulnerabilities**。

> `undici` 仍锁在 7.x：8.x 要求 Node ≥22.19，与本包 `engines: >=20.18.1` 冲突。

**🔴 修复财报日历把真实筛选误报成「无筛选」**

此前把「够不够放开行数」和「结果筛没筛过」当成同一件事，于是单边日期、`marketList`、`categoryList` 都被贴上「未加任何生效的筛选」的全库切片警告。但它们**都真实过滤**（相对无筛选基线，单 `startDate` 收窄到约 1/13、`aShares` 约 1/2、业绩预告约 1/11），警告是**误报**，会让调用方怀疑一份好数据。

拆成两个概念：`hasStrongBound`（完整日期区间或 `securityList`）管行数闸门——`marketList`/`categoryList` 筛完仍是万级，按 0.1/条放开上限依然是几千积分，所以不算数；`hasAnyEffectiveFilter`（再加上单边日期与这两者）管提示，只有真的一个筛选都没有才提示。闸门文案也从「无筛选」改为「缺少强约束」。此前锁住错误结论的测试已按新语义重写。

⚠️ **订正一处历史**：本版曾写「旧的 `startTime`/`endTime` 根本不工作」，与本文件 0.1.49 的记录矛盾——2026-07-26 的探测明确记着当时**只有** `startTime`/`endTime` 有效（07-20~07-25 → 517），`startDate`/`endDate` 才是被静默忽略的那个。**服务端在这两个时点之间把接受的字段名对调了。**

**SDK 改回精确锁 `1.30.0`（不用 caret）**

`enforceStrictInput` 是对 SDK 的猴补丁，而发布的 tarball 不含 lockfile——客户 `npx` 装到的是他安装那一刻的最新 1.x，按定义就不是我们测过的版本。将来某个 1.x 若改了 `inputSchema` 的消费方式，补丁会**静默失灵**，工具退回静默剥参、`isError=false`、按条计费拉全量——正是它被写出来要防的那个 bug，而 CI 抓不到（`npm ci` 装的是 lock 里的版本）。caret 在这里不带来任何收益。理由已写进 `server.ts` 的注释，避免将来被当成「不一致」清理掉。`undici` 保持 caret：它没被打补丁。

拦截函数同时改用 rest 参数、只重写 `args[1]`，不再写死 3 参 arity——将来 SDK 加重载或补参数时，写死会把多出来的参数悄悄吃掉。

**其余对外可见修正（本轮追加）**

- `gangtise_research_list` 的 `minReportPages` / `maxReportPages` 补 `.min(0)`（相邻的 `foreign_report` 本来就有，这里是漏了）。负数不报错而是**静默错数**：`minReportPages=-1` 返回与无筛选**逐位相同**的全量（筛选被忽略），`maxReportPages=-1` 返回 **0 条**——后者读起来像「没有符合的研报」。
- `gangtise_foreign_opinion_list` 的 `regionList` 描述订正：不是「任何合法值都返回空」。逐值复验——`cn`/`cnHk`/`cnTw`/`us`/`jp`/`uk` 返 `null`，而**全局值 `gl` 返数据但不收窄**（ID 集合与不传逐位相同）。改成「按具体地区筛选不可用；`gl` 是全局值、不会收窄」。
- `gangtise_pamirs_summary_list` 的 `researchAreaList` 从「研究方向 ID」改称「**行业 ID**」，并注明不要传 `122000xxx` 方向码（本端点返 0 且不报错）。⚠️ 方向码那半的来源是 gangtise-openapi-cli v0.32.0，源码注释里标了出处。

**其余对外可见修正**

- `999999` 提示不再说「参数写错表现为空表」——按指标不同它表现为 `null` 单元格、`0`、或一个来自默认区间的合理错数；README 的 EDE 摘要同步改为「占位值（`null` 或 `0`，取决于指标）」；`indicatorMatrix.ts` 里把「参数名写错」列为空表原因的注释一并订正。
- `gangtise_my_conference_list` 的 `researchAreaList` 仍指向 `gangtiseIndustry` 找行业码（前面修了三处、漏了这处），已改为「行业码用 `citicIndustry`、方向码用 `gangtiseIndustry`」。
- **非 opt-in 端点收到 `null` 改为响亮失败**：此前会被渲染成字面量 `"null"` 且 `isError=false`，调用方分不清「报错 / 无数据 / 坏了」。只有确认以 `null` 表示零行的列表端点才 opt-in。
- `999004` 提示改写：list 类接口报此码通常是**整个库没开通**（如帕米尔专家纪要需单独购买），旧文案让调用方「换一条可见的记录重试」，对列表调用根本不成立——没有记录可换。
- **15 处稳定闭集从自由字符串收成 `z.enum`**（描述里已逐个列出取值的那些：主营/预测口径、云盘与录音类别、路演参与方、评级与评级变动、LLM 标签、市场、来源等）。服务端对非法枚举静默 no-op 返回全量，schema 层是唯一防线。动态 ID 类参数保持 `string` 不动。

**🔴 修复财报日历的日期筛选完全失效**

`gangtise_performance_calendar_list` 发出的日期字段是 `startTime`/`endTime`，而该端点只认 **`startDate`/`endDate`** —— 传错名时服务端静默忽略并返回全库。危害被本工具自己的行数闸门放大：`hasDateRange` 认为「给了日期区间就是有约束」于是放开行数上限，所以「查一周日程」实际变成按 **0.1/条**无筛选翻遍全库。

五个维度交叉验证（2026-08-08，各连跑 2 次一致）：

| 发出的 body 字段 | 07-20~07-25 | 08-01~08-07 | 单日 07-20 | 无筛选基线 |
|---|---:|---:|---:|---:|
| `startDate`/`endDate` | **537** | **1756** | **55** | 128414 |
| `startTime`/`endTime` | **128414**（与基线逐位相同） | — | — | 128414 |

入参名同步改为 `startDate`/`endDate`（**订正**：旧名并非「从来没工作过」——0.1.49 时期只有它有效，服务端后来对调了接受的字段名，见本条下方的历史订正），闸门判定与相关文案一并跟上。补三条回归测试：body 必须发 `startDate`/`endDate` 且不得出现 `startTime`/`endTime`、闸门必须认 `startDate`+`endDate` 为真实约束、只给旧名时闸门**不把它当约束**（于是 `fetchAll`/超大 size 这类危险用法仍被拒）。⚠️ **加根级 strict 之后，旧名会被直接拒**（`Unrecognized key(s)`、`isError=true`、不发请求）；下面这条提示因此只覆盖「真的没传筛选」与「只给了弱筛选」两种路径，闸门那层保护退居其次。

⚠️ **本端点是特例**：其余 insight list（qa / summary / research / announcement…）用的确实是 `startTime`/`endTime`。当初写错正是因为按「和邻居一致」推断。另注意这个契约变过——代码里 2026-07-26 的旧探测记录 `startTime` 当时是生效的，别假定它稳定。

**修正 `researchAreaList` 的行业码来源（3 处，客户可见）**

描述原本写「研究方向 ID，来自 `constant_list category=gangtiseIndustry`（行业 1008001xx + 方向 122000xxx）」。但 `gangtiseIndustry` 实测只有 **6 条、全是 122000xxx 方向码**，不含任何 `1008001xx`——行业码在 `citicIndustry`（30 条）。客户按描述照做，永远找不到「食品饮料」。已改为分别指明两个 category，并按端点标注申万码是否可用（`summary` 可用；opinion / roadshow / site-visit / forum 传了返 0 且不报错）。

依据是服务端 `reference constant-category` 响应里自带的 **`usageScopes`**（声明每个码系可用于哪个接口的哪个参数），与 6 端点 × 2 码系的全量实测逐条吻合。顺带纠正一条 gangtise-openapi-cli 的结论：「申万码不能用于 research-area」不是一刀切，`summary` 上完全正常（申万 16016 / 中信 15678）。

**🔴 报告期类指标的占位值：个别指标返 `0` 而不是 `null`**

修完 reportDate 那条后做泛化校验，挖出一个比原问题更危险的情况：非报告期末日期时，**占位形态因指标而异**。`is_op_rev` / `is_op_rev_mom` 返 `null`，而 **`is_dnrpnp`（扣非归母净利润）返 `0`**。

排除「真值恰好为 0」：茅台 / 五粮液 / 平安同一天扣非净利同时为 0，而各自真实期末值是 268.5 亿 / 453.9 亿 / 646.8 亿；复跑 3 次、换 4 个日期全为 0；把非期末日期传给 `reportDate` 同样返 0（所以规则是「**日期的值必须是报告期末**」，与用哪个 key 无关）。同日期对照组里 `finc_pe_ttm`（日频指标）返 23.0325 正常值，证明请求本身没问题。

**`0` 比 `null` 危险一档**——`null` 在宽表里一眼可见，`0` 会照常参与比较与比率计算。screener 实测（universe = 那三只，F1 = `is_dnrpnp`）：

| 表达式 | 非期末 2025-05-15 | 真实期末 2025-06-30 |
|---|---|---|
| `F1 > 0` | **命中 0 只** | 命中 3 只 |
| `F1 < 50 亿` | **命中 3 只**（值全 0） | 命中 1 只 |

同样两个条件换个日期结果完全反转，全程 HTTP 200。「扣非净利 > 0」筛出空集会被读成「没有盈利的股票」。

因此三处文案改为**不承诺占位形态**（原先写「其余日期一律静默返 null」是站不住的绝对表述），screener 的描述单独标 🔴。⚠️ 这一档 **EDE 空表提示覆盖不到**——表里有行有列，`isEmptyMatrix` 为假，唯一防线是工具描述。

**订正 EDE 空表提示的一处误导**：原文案末尾写「或日期字段用错（吃 reportDate 的指标只传 tradeDate 会返空）」。这是错的——日期用错返回的是 `[[null]]`，行列俱在、表不空，根本走不到这条提示。写进来只会把人引向错误的排查方向，已删。该提示现在有回归测试钉住（此前它是纯 runtime 行为，不进 schema、自查脚本也扫不到，最容易被静默改掉）。

**财报日历：无生效筛选时给出提示**

没有任何生效筛选时，本工具返回的是全库日历的头几行任意切片——它长得和一份真正的排期查询一模一样，模型据此答「本周这些公司披露」就是错的。只有**一条**路径会落到这里：调用方一个筛选都没传。`marketList`/`categoryList` **不会**触发它——它们确实在筛，只是不够强、进不了行数闸门，那是两件事。⚠️ **旧参数名 `startTime`/`endTime` 不在其中**——本版加了根级 strict 之后它们会被**直接拒**（`Unrecognized key(s)`、不发请求）；本节写于加 strict 之前，那时它们会被静默 strip 成「无筛选」。

现在这种结果会带 `_hint`，说明**不代表某段时间的排期、也不代表某家公司的日程**，并指出正确参数是 `startDate`/`endDate`、且**本工具用 `*Date` 而非其他 insight 工具的 `startTime`/`endTime`**。

有意**不**把旧名写进 public schema（无论是做成必然失败的参数还是做成 alias）：那会让**全部**客户的模型看见两组日期参数。⚠️ **此处曾写「旧名从来就没工作过」，是错的**——0.1.49 时期**只有** `startTime`/`endTime` 有效，服务端后来才对调了接受的字段名（见本文件下方的历史订正）。真正让旧名响亮失败的是本版新加的根级 strict，不是这条提示；提示现在只负责「真的没传筛选」那一档。

**🔴 区间类指标写错参数名 → 静默套默认区间，给出一个合理但错误的数**

此前只写「写 `startDate` 会被静默忽略」——漏掉了最关键的后果：**忽略之后你会拿到一个数，而且它看着完全正常**。茅台，终点 `2026-08-07`：

| 传法 | `qte_amp_intvl` 区间振幅 | `qte_vol_intvl` 区间成交量 |
|---|---:|---:|
| 正确 `sDate=2026-07-01` | **16.6193** | **133079011** |
| 错名 `startDate=2026-07-01` | 23.1634 | 399091166 |
| 臆造 `bogusKey` | 23.1634 | — |
| 完全不传起点 | 23.1634 | 399091166 |

错名 / 臆造 / 不传三者逐位相同 → 参数被整个丢弃、套用默认区间；换 `sDate` 值结果跟着变（`2026-01-02` → 30.2785）→ 证明 `sDate` 确实在移窗口。**16.6% 和 23.2% 都是合理振幅，从结果里看不出用错了**——这比 `0` 占位更难发现（0 至少反常）。描述已补上这层后果与对照数字。

**订正一处文件内自相矛盾**：头部注释曾说参数名/日期写错「会表现为 null 单元格、0 单元格**或空表**」，并据此指示后人「别把排查清单收窄到空表」——方向反了。逐一试遍五种日期错法、臆造键名、错名、缺必填、非法枚举，**没有一种产生空表**（要么保留行列给占位/默认值，要么硬报 110003/140002）。本轮参数错误探针里，**只有无法识别的 code** 产生了空表——而那一档 `EDE_EMPTY_HINT` 已经覆盖。「或空表」已删，并注明「没有探针支持前不要加回来」。

**🔴 占位形态由指标决定，与日期无关（改述 + 覆盖面补齐）**

上面那条把 `0` 占位归因成「非报告期末日期的后果」，**归因错了**。判别性实测（日期完全正确、报告期末）：

| 查询 @2025-06-30 | AAPL.O | MSFT.O | TSLA.O | NVDA.O | 600519.SH | 09992.HK |
|---|---|---|---|---|---|---|
| `is_dnrpnp` | **0** | **0** | **0** | **0** | 45390247623.82 | 4574368000 |
| `is_op_rev` | null | null | null | null | 89389354416.84 | 13876276000 |

同指标同日期换市场 → A/港股出真值，证明请求和日期都对；同证券同日期换指标 → 全 null，证明这些美股本身能被解析（行都在）。复跑 3 次、换 3 个报告期全为 0。

**所以占位形态是指标的属性，不是场景的后果**：已验证的样本里，`is_dnrpnp` 在非期末日期与跨市场覆盖缺口下都填 `0`，`is_op_rev`/`finc_pb_mrq` 都填 `null`。未覆盖到的指标可能还有别的占位形态，拿到 `0` 请交叉核验。 危害在于此前所有 `0` 警告都挂在「非报告期末日期」前提下，**覆盖不到本工具最主推的用法**（多证券批量取财务指标，日期完全正确）：模型会读到「苹果扣非归母净利润 = 0」并写进投研结论，全程无 `_partial`、无报错。

因此：截面描述里被证伪的「**缺数据一律补 null**（港股无 PB、未来日期、跨市场不覆盖都是 null）」整段删掉——括号里举的「跨市场不覆盖」正好是它自己的反例。改述为「保留行列填占位值，`null` 还是 `0` **取决于指标本身**，与你查得对不对无关」，并给出一个快速的交叉检查：换一个同族指标（如 `is_op_rev`）查同一格，它返 null **提示这一格可能是占位**——但这只是信号不是证明，结论要紧时请用专用报表工具单查该证券核对。三处客户可见提示与 5 处内部注释一并收干净，回归测试钉住那句绝对断言不能回来。

**时序端点补上占位值警告（同一根因的最重一档）**

上一处修复只落在 `PARAM_GUIDANCE_DATED`（截面+选股）与截面 `date` 描述上，**时序走的是 `PARAM_GUIDANCE_RANGE`，没拿到警告**，其工具描述还留着刚被证伪的绝对承诺「缺数据同截面：无数据补 null 保留行列」——而这恰恰是后果最重的地方。茅台 `2025-03-01→07-31`（104 行）：

| 指标 | 占位行 | 真值行 | 正确均值 | 整列直接求均值 |
|---|---|---|---:|---:|
| `is_op_rev` | 102 × `null` | 506.0亿 / 893.9亿 | 700.0 亿 | null 通常被聚合跳过 → 仍是 700.0 亿 |
| `is_dnrpnp` | **102 × `0`** | 268.5亿 / 453.9亿 | 361.2 亿 | **6.9 亿** ← 差 52 倍 |

与截面那一档的关键区别是**调用方无法规避**：时序的 `parameters` 里传 `tradeDate` 或 `reportDate` 都被硬拒（`100003`），`calendarType` 只有 ND/TD/WD，没有任何参数能只取报告期末。所以措辞不是「显式传 reportDate」，而是「**不要对整列直接做均值/求和/比率**，null 通常被聚合跳过、0 不会」，并指向改用截面按报告期逐期取。

**外资观点 / 独立观点：主描述不再宣传做不到的行业筛选**

两个工具的主描述仍写着「支持按证券、地区、**行业**、券商、评级、时间范围筛选」，而这两个筛选实际不可用——复核后确认坏掉的是 **`regionList` 与 `industryList`**（不止行业一个）；`brokerList` **可正常使用**。模型选工具读的是**主描述**，它排在参数说明和空结果提示之前——链路就成了：主描述说支持按行业筛 → 模型选中并传 `industryList` → 拿到空结果 → 才读到真因。好的情况浪费一次调用（`gangtise_foreign_opinion_list` 是 **30/条、单次约 600 积分**），差的情况提示被略过、得出「该行业没有外资观点」。两处主描述已改为只列真正可用的筛选，并明标那两个筛选当前不可用；参数描述与空结果提示同向，回归测试钉住（含反向断言：`brokerList` 不得被列为不可用）。⚠️ **一度把 `brokerList` 也判成坏的**——只用编造 ID 和错码系 ID 测出 `null` 就下结论，没有正向对照。用真实 `foreignOpinionInstitution` ID 复测，高盛与摩根士丹利各返回互不相交、也与基线不相交的结果集。该端点在宽查询下 `total` 会触顶（见下方 A 类那节），所以判别只能靠返回的 ID 集合、不能看 total。

**外资观点 / 独立观点：零行结果给出真因，不再指错方向**

上一处只把 `null` 渲染成了空列表，用的还是**通用**零行文案——而它以「可能该条件下确无数据」开头，接着让人去查证券代码后缀、日期区间、市场，**没有一条是真因**。模型会把「食品饮料行业没有外资观点」当成结论。这和本版给 `EDE_EMPTY_HINT` 修的是同一个毛病。

`JsonToolSpec` 增加 `emptyHint`，这两个端点直接给出真因：行业筛选当前不可用，返空不代表该行业没有观点，请去掉 `industryList` 后取回本地筛；并说明未传该参数时本条不适用。其余 list 工具不受影响，仍用通用文案（有回归测试分别钉住）。

证据补齐到这一步：**连服务端 `usageScopes` 自己声明支持的码系也返 null**（foreign-opinion 声明 `swIndustry`+`gangtiseIndustry`，independent-opinion 声明 `citicIndustry`+`swIndustry`，全部返 null），而 `keyword=贵州茅台` → 302、`securityList` → 105、基线 10000——该端点的筛选机制本身正常，坏的只是 `industryList` 这一个参数。（取对照词要避开 10000 这个封顶值：`keyword=AI` 返 10000 与基线同，看着像筛选失效，其实是撞顶。）

**`null` → 空列表的转换收窄为端点级 opt-in**

上一轮为修「外资观点传 `industryList` 返回字面 `null`」，在 `emptyResultHint` 里加了全局的 null 分支。但 `buildToolContent` 是所有 JSON 工具共用的，`concept-info` / `edb-data` / AI 内容 / lookup 这些**单对象**工具的 `null` 也会被改写成 `{list: [], _hint: "…证券代码…日期区间…"}`——既用列表回答了非列表的问题，又把协议异常伪装成正常空结果。现改为 `JsonToolSpec.nullMeansEmpty` 显式开启，目前只有那两个观点列表打开，其余保持原样响亮暴露。

**收紧一批过度归因的绝对措辞**

`_partial`（响应缺轴）此前写成「只有一个原因：code 写错了」。本地代码实际只能证明「请求的轴没出现在响应里」，证不出成因一定是拼写——权限、口径或将来的服务端变更都可能产生同一形状。三处改为「**通常**是服务端没解析/接受该 code，优先核对拼写、后缀与权限」，README 摘要同步。

**对外描述口径整理**

工具描述会原样进客户模型的上下文，本版按「描述当前行为，不描述我们的排查过程」统一过了一遍：

- 🔴 **删掉一处会误导客户的绝对时间边界**。`gangtise_indicator_screener` 一度写着「仍卡 today−3 年滚动窗口」——那个数字取决于账号权限档位，不是平台通用口径，且与 `server.instructions` 里「取数窗口随账号权限变化，MCP 不硬编码拦截」自相矛盾。按它写死逻辑必错。改为只陈述与账号档位无关的相对结论：本端点范围比截面/时序窄，撞 `110003` 就改用截面。
- 移除工具描述里的变更日志式措辞（「服务端 2026-08-07 修好了 X，旧行为是 Y」共 8 处日期戳）。客户只需要当前行为；描述一个已经不存在的旧行为既占上下文预算，也会让模型不敢用本来正常的参数（`scale` 就是这样）。
- 缺陷判定改为行为陈述：帕米尔的「服务端标签字段大面积不回填」→「标签字段**稀疏且不保证完整**」（该说法后续订正过一次，以「稀疏且不保证完整」为准）；资产负债表/现金流量表的列名互换说明同样改写。信息量不变，可执行性不变。
- 保留全部**仍会导致错数**的具体警示（`adjustmentType` 静默退回不复权、screener 量纲写错导致筛选恒真、`fieldList` 传错字段整行错位、报表两列取值互换），只去掉「实测 + 日期」的流水账框架。

工具数 95 → 97，测试 603 → 670（负向表由 40 余条手工用例合并为 1 条覆盖 120 参数的生成式用例），tools/list 141,016 B（两次测量一致）。依赖：undici 7.28→7.29、MCP SDK 1.29→1.30，`npm audit --omit=dev --audit-level=high` 归零。

### 0.1.50 (2026-08-03)
同步 gangtise-openapi-cli v0.30.0 / v0.30.1 / v0.31.0。所有结论均在本机对真实 API 复验，与 CLI 结论不符处以复验为准。

- 🔴 **修复三个 EDE 取数工具全线不可用**（服务端 2026-08-01 重构了取数接口，0.1.49 的请求体已被拒）。修前实测：旧 body 一律 `100001 缺少必填参数`（trace 825821497933852672），即 `gangtise_indicator_cross_section` / `_time_series` **自 08-01 起就是死的**，且因为报的是「缺少必填参数」而不是「接口变了」，从错误信息完全看不出真因。对齐后的新契约：
  - **请求体 `securityCodeList` → `universe`**（截面/时序都改）。MCP 面向模型的入参名仍保留 `securityCodeList`（更自解释，且不破坏既有提示词），只在组装 body 时映射为 `universe`。
  - **根级 `date` 已废弃**，改为下发给**每个指标各自的 `tradeDate`**。吃 `reportDate` 的指标须显式传（收到 `tradeDate` 会**静默返回空结果**）；已声明 `tradeDate`/`reportDate` 的指标保留自己的。⚠️ **`sDate` 有意不算「已声明」**——它是区间**起点**、`tradeDate` 才是 required 的区间**终点**，当替代品会吞掉终点让区间静默漂移（CLI v0.30.1 实测茅台 `qte_vol_intvl`：2,265,873,849 vs 正确的 65,687,435，两次都是 HTTP 200）。
  - **响应结构重写**：`indicatorCodeList`/`indicatorNameList` 两个平行数组 → 单个结构化 `indicatorList: [{code, name, dataType}]`；**截面 `values` 矩阵转置**成 `[证券][指标]`（旧逻辑按 `[指标][证券]` 读会整表错位）；时序仍是 `[序列][日期]`。
  - **截面输出不再有 `date` 列**：查询日期现在挂在每个指标自己的参数上、各列可以是不同日期，行级单一 `date` 会误导。
  - 服务端**会重排**返回顺序（实测请求 `qte_close,finc_pe_ttm` 回来是 `市盈率,收盘价`；请求 `600519,00700` 回来是 `00700,600519`），拍平一律按返回的 `indicatorList`/`securityCodeList` 对齐。
- 🔴 **修正复权参数名 `adjustmentType` → `adjustType`**（旧名会静默取到错数据）。服务端对错误参数名**静默忽略并退回不复权**，照抄旧描述拿到的数看着正常实则错。本机实测茅台 `2024-01-02`：`adjustType=3` → **13609.6168**（真后复权），而 `adjustmentType=3` → 1685.01（= 不复权）。0.1.49 的 `indicatorParamList` 描述举的正是错名，等于主动教模型取错数。
- 🔴 **修复同一 `indicatorCode` 的多组参数被静默丢弃——截面与时序两条路径都修**。机制不同、后果相同且都静默：
  - **截面**：`withQueryDate` 用裸 `Map.set()` 归组，`[{qte_close, adjustType:3}, {qte_close, currency:USD}]` 在**本地**就只剩后一组；
  - **时序**：原样透传两组，由**服务端**只取最后一组（第一轮修复漏了这条，因为合并逻辑当时嵌在 `withQueryDate` 里、而时序不走它）。
  - 现已抽出 `mergeParamGroups`，两个端点共用；时序仍**不**注入每指标 `tradeDate`（它的区间由 `startDate`/`endDate` 统管）。实测茅台 `2024-01-02` 闭环，**两个端点数值一致**：无参 1685.01（不复权 CNY）/ 仅 `adjustType=3` 13609.6168 / 仅 `currency=USD` 238.0967 / **两组同传 1923.0771**（= 后复权 × 汇率，两参数都生效）——修前两个端点这一格都返回 238.0967，即 `adjustType` 被丢掉、要后复权的调用方拿到不复权数据。
  - ⚠️ 这是 **MCP 独有的坑，没有「CLI 也这样」可援引**：CLI 的 `--indicator-param` 语法产生不出同 code 两组（`parseParamSpecs` 把重复 spec 累加进同一组），所以合并不是对齐 CLI 而是「不丢弃调用方明确要求的参数」的唯一读法。回归测试对**两个端点**各跑一遍（第一版只测了截面，正是它放过了时序）。
- 🔴 **`gangtise_indicator_screener` 移除根级 `currency`/`scale`**（一处静默错数）。CLI 的 screener body 没有这两个字段，MCP 自行加上且原样下发——但**服务端在本端点完全忽略它们**：实测 2026-08-03 茅台 `qte_mkt_cptl` 加根级 `scale=8` 仍返 `1688360210310.6`，与不传**逐位相同**；根级 `currency=USD` 同样逐位相同。而表达式是拿这个原始值去比的，于是「市值≥500亿」写成根级 scale 就静默变成「≥500 元」恒真——中信白酒板块从 5 只筛成 **14 只**（含 PE −29 的金种子酒、PE −224 的天佑德酒），HTTP 200、无 `_partial`、照常计费。按变量传 `scale=8` 才得到 16883.6021 / 5 只。已从 schema 与 body 删除，并在绑定参数描述里明写「量纲与币种只能按变量传」。**没有改成「把根级值塞进每个绑定」**——那会复刻截面根级 `scale` 把 `qte_close` 缩成 0 的污染语义。
  - 同时**在 `expression` 描述里就地写清量纲**：示例 `F1 >= 500` 本身隐含「亿」，模型照抄而不给变量配 `scale=8` 就是在比「≥500 元」。这是删掉根级参数后剩下的那半个坑，schema 层拦不住，只能靠描述。
- **拆分日期类参数说明：时序与截面/选股的日期语义相反，共用一段必然对其中一个是错的**（发版前复审发现）。`indicatorParamList` 的说明原是一段共享文案，写着「区间终点是 required 的 tradeDate、**由本工具的 date 下发**」——这对截面/选股成立（两者都有 `date` 且会注入），但**时序根本没有 `date` 入参**，而且照它传单日期参数会被服务端**硬拒**：实测 2026-08-03 时序 parameters 里传 `tradeDate` 或 `reportDate` 都报 `100003`「parameters不得传入单日期参数，时间范围由startDate与endDate控制」。也就是说旧文案在时序上不只是措辞不符，而是会把调用引向一个必然失败的写法。现拆成两套：
  - 截面/选股（`PARAM_GUIDANCE_DATED`）：日期由本工具的 `date` 自动下发为 `tradeDate`；吃 `reportDate` 的指标要显式传；N期统计→`periodNum`+`reportDate`；区间指标的终点就是注入的 `tradeDate`、`sDate` 只是起点。
  - 时序（`PARAM_GUIDANCE_RANGE`）：**禁止传 `tradeDate`/`reportDate`**，范围一律由 `startDate`/`endDate` 决定；N期统计**只**传 `periodNum`（实测单传 `periodNum` 正常返回逐日序列）；区间指标只传 `sDate`，终点是每行自己的日期（实测茅台 `qte_vol_intvl` + `sDate=2024-01-02` 在时序上逐日给出 59635890/62722523/**65687435**，末值与截面「`sDate` + 注入 `tradeDate=2024-01-31`」的 65687435 一致，两个端点互相印证）。
  - 补反向测试：时序 schema 不得出现 `date` 入参、不得出现「由本工具的 date 下发」、必须正面写出禁令；截面/选股必须保留注入说明且不得带时序的禁令。
- **修正 `startDate` 这个根本不存在的参数名**（发版前复审发现）。旧描述教模型「qte 周期变体→`startDate`(整数YYYYMMDD)」，同一段后文却又说起始日是 `sDate`，自相矛盾；实测 2026-08-03 **全部区间指标只声明 `sDate` / `changePeriod` / `tradeDate`**（`qte_vol_intvl`/`qte_avg_vol`/`qte_amp_intvl` 等一致），`startDate` 在 EDE 指标上不存在、传了被静默忽略。改为只讲 `sDate`（并明写「没有 startDate」），required 举例改为实测确认的 `periodNum`+`reportDate`（N期统计）与 `fiscalYear`+`tradeDate`（预测/分红）。`errors.ts` 的 `410106` 提示同步订正——它此前也举 `startDate`，照它排查会走进死胡同。测试原本还**主动锁定**旧名，已翻成「必须含『没有 startDate』且不得含 `→startDate`」。
- **收紧空结果判据，不让畸形载荷借空结果绕过形状校验**（发版前复审发现）：
  - screener 此前按 `securityCodeList.length` 判零命中，于是缺失或非数组的身份轴也被当成「零命中」并返回干净空表。改为按结构性全空判据（`isEmptyMatrix`）——实测零命中应答是四个空数组，故新判据严格更紧且不损失正常路径；零证券但仍回显 `indicatorList` 的应答会落到拍平函数、同样得到空表但形状已被校验。
  - 时序的 `dates` 是**必需轴**，丢了它的应答是畸形而非空结果。`isEmptyMatrix` 新增 `requireDates`，时序走它，这类载荷现在会到 `flattenTimeSeries` 硬失败而不是返回空表（截面/screener 本就不带 `dates` 键，仍走宽松判据）。
- **新增 `gangtise_indicator_screener` 条件选股**（工具数 94 → 95）：`indicatorList` 把变量绑到指标（`F1`=某指标、`F2`=另一指标），`expression` 用 `&& || ()` 组合筛选，从证券/板块范围里筛出命中的股票；支持 `contains`/`notcontains` 文本匹配（仅 `dataType: string` 指标）。这是唯一能按指标数值筛股的工具（专用工具都不支持）。⚠️ **量纲与币种只能按变量传**（见上条）。实测中信白酒板块 19 只 → 市值≥500亿 且 PE≤30 筛出 5 只（山西汾酒/五粮液/贵州茅台/泸州老窖/古井贡酒），与 CLI 结论一致；官方文档招牌示例 `F1 contains '酒'` 亦实测可用。
  - **本地拦截三类必错请求，不白烧积分**：变量重复绑定；`expression` 引用未绑定的变量（服务端要跑一趟才报 `100003`；字符串字面量里的 `F2` 不会误判）；以及↓
  - ⚠️ **同一指标绑到多个变量：MCP 选择本地拒绝，与 CLI 的「只警告」有意不同**。API 规格允许这样用（同指标不同参数，如比较两个日期的收盘价），但服务端当前会把这些绑定**全部按其中最早的日期**取数、该值落到第一列、其余列返 `null`——**活下来的数字未必属于它标注的变量**（CLI 实测 `F1@07-31 + F2@07-30` 的 F1 列返回的是 07-30 的值），命中的证券集合同样不可信，且同一请求约 1/3 概率整体返空。CLI 只警告是因为它有 stderr 旁路且能力是设计内的；**MCP 没有旁路通道**——模型只看得到那张表，而「一张看着正常、值却归属错了的表」正是本仓一贯在发请求前挡下的最危险失败类型（同 0.1.48 的 `fieldList` 静默错列）。服务端修好后撤除此拦截。
- **新增缺数据的响亮部分结果**：服务端**不给缺失数据补 `null`**——某指标对 universe 内所有证券无数据就**整列**从 `indicatorList` 消失，某证券对所有指标无数据就**整行**从 `securityCodeList` 消失，两者都是 HTTP 200 的短结果、载荷里没有任何东西说明这件事。现在这两种会标 `_partial` + `_partial_reason: omitted_indicators/omitted_securities` + 附 `omittedIndicators`/`omittedSecurities` 清单，复用本仓分页/分片同一套信号。本机实测四档口径：
  | 查法 | 结果 |
  | :--- | :--- |
  | `finc_pb_mrq` + `qte_close` × 泡泡玛特 | PB **整列**消失 → `omittedIndicators` |
  | 仅 `finc_pb_mrq` × 茅台 + 泡泡玛特 | 泡泡玛特**整行**消失 → `omittedSecurities` |
  | 两指标 × 茅台 + 腾讯（都有数） | 满表，不标 partial |
  | 纯周末区间 TD 查询 | 空表，**不标 partial** |
  - **合法的全空结果坚决不标**：整个查询无数据时「请求 vs 响应」的差集按构造就是全部，把每个请求的 code 都列进 `omitted` 是假元数据。实测纯周末 TD 区间返回干净空表（CLI v0.31.0 修前会误标 partial + 全量 omitted）。
  - 判据是两个维度而非一个：单元格 `null` ⟺ 该**证券**在同批还有别的指标有数 **且** 该**指标**对同批还有别的证券有数。要把「整行消失」降级成 `null`，得**加有覆盖的指标**（如 `qte_close`），加证券没用——这一点写进了截面工具描述。
  - 筛掉的证券**永远不算** `omittedSecurities`：那是选股的目的，不是数据缺口。板块 ID 同理跳过（服务端展开成成分股，它本身不出现在响应里是正常的）。
- **矩阵形状与身份轴守卫**（此前异形载荷会被原样透传成「成功结果」）：
  - **两个维度都校验**：`values` 行数须等于行轴长度、且每行单元格数须等于列轴长度（截面=指标数、时序=日期数）。2026-08-01 的转置是无版本标记发生的，再转一次必须炸出来而不是静默错位贴值；实测服务端**恒定按 `null` 补齐行内单元格**、从不返回不等长行，故按精确相等校验安全。⚠️ 只能抓非方阵的变化——2×2、1×1 转置后维度不变，载荷里没有任何东西能区分。
  - **身份轴一律不许强转**：`securityCodeList` / `dates` 的元素必须是非空字符串，`indicatorList` 条目必须带非空 `code`。此前走 `String()`，`null` 会变成字面量 `"null"` 并作为一个看着完全正常的标签打出去。**捏造出来的身份比缺数据更危险**——它看起来是有效答案。
  - **异形载荷硬失败**：`null`、数组、以及不含任何矩阵字段的对象，此前都会被当成功结果返回。校验发生在**丢弃信封之前**——`data: null` 承载不了那个不可枚举的 traceId，拿内层信封当 details 是让这类失败仍可追踪的唯一办法。
  - **时序响应同时出现多证券和多指标 → 硬失败**：接口明确不支持的形态（作为**请求**服务端自己报 `100003`），作为**响应**则无法归属——无论哪个轴当列，另一个轴的身份都会被静默丢掉，而请求与响应的差集又是空的，连 partial 都不会标。
  - **`securityNameList` 异常改为丢标题保数据**：名称是**按位置**消费的，长度不符会把甲的序列标成乙的名字、`null` 元素会渲染出一个字面量叫 `"null"` 的列。现在长度不符→整份丢弃名称、列头回落证券代码；单个元素为空→该列回落代码。**有意与本模块其他守卫不对称**（那些拦的是「值被错误归属」必须致命，这一条拦的只是标题，而 `securityCodeList` 本身就承载身份），也**有意不标 `_partial`**——每个值都在且归属正确，假 partial 只会让模型怀疑正确的数字。
  - **截面没有名称列表时不再建 `name` 键**（此前是 `name: undefined`——JSON 里看不见，表格里却实打实多一列空的）。
- **时序列轴改为「响应优先、请求兜底」**，修掉板块 ID 会被判错轴的问题：响应有多个指标→指标轴；响应有多只证券→证券轴（**板块展开走这条**）；两边都是 1 才回落到请求（含板块 ID 一律优先证券轴；请求条目**先去重**，同一证券传两次此前会被当成双证券）。板块 ID 在时序上是「请求 1 条、响应 N 只」，按请求条数判轴会判成指标轴、输出一个裸的指标名列，看不出是哪只证券的序列——而这恰是板块在时序接口上**唯一合法**的用法。实测中信白酒板块单指标时序正确输出 19 只成分股列。
  - 并补**本地拦截**：`securityCodeList` 含板块 ID 时不许配多指标（板块=多证券，与多指标同时用不被支持），拦在发请求前。
- **关闭 EDE `reportType` 悬案，撤除 0.1.49 的「尚未定论 + 需交叉核对」**：服务端 2026-08-01 改正了 enum label，label 与实际取数**已一致**，直接按 label 传即可（`1`=合并 `2`=合并(调整) `3`=母公司 `4`=母公司(调整)）。CLI v0.30.0 实测闭环：中信证券 `600030.SH` FY2024 营收四值 637.8922/581.19/321.924/321.924 亿，与三大报表「合并报表」在 `1` 上吻合。⚠️ 但同一份 `search` 响应的 `paramDescription` 仍留着相反的旧映射文字——描述改为明写「以 enumList 和实测为准，别读 paramDescription」。
- **`scale` 是根级参数、会污染不声明它的指标**（写进参数描述）：实测 `qte_close` 的 `parameterList` 里没有 `scale`，根级 `scale=8` 把收盘价 1350.6 缩成 `0`。价格与金额混查改在 `indicatorParamList` 里按指标传——本机实测「`qte_mkt_cptl` 按指标 scale=8 + `qte_close` 不缩放」同批返回 16883.6021 亿与 1350.6，两者都对。
- **`999999` 的提示改写**：自 2026-08-01 起查询无数据返回**空表**而不是此码，所以旧文案「多为查询无数据」会把真故障误导成无数据。改为「基本只剩真故障」+ 保留参数排查清单（参数名以 `parameterList` 为准 / 日期匹配指标周期 / `scopeList` / required）——因为**参数写错恰恰也表现为空表**，清单才是调用方两种情形下都需要的。`search` 的 `999999` 仍回落通用提示（零命中本就返 `[]`）。
- **港/美股覆盖订正（最难发现的一类文档过期）**：`qte_mkt_cptl`（总市值）与 `shr_tot`（总股本）**A/港/美股均已有数**、`finc_pe_ttm`（PE TTM）**港股已有数**（本机实测腾讯 PE 16.1532、总市值 43207.6374 亿），`finc_pb_mrq`（PB MRQ）仍只有 A 股。**否定结论过期不报错、不告警，只会让模型拒掉一个现在能跑的查询**——旧描述写「总市值仅 A 股」，模型据此回报「无可用口径」，实际有数。`indicator_search` 描述已订正。
- **`scopeList` 是声明不是保证、`usageRestriction` 不是硬约束**（写进 `indicator_search` 描述）：后者标着「不支持指标时间序列接口」的 `qte_vol_intvl` 调时序照样返数据，按「口径可能不对」理解，别当成会报错。
- **`securityCodeList` 接受 10 位 `sectorId`**（来自 `gangtise_sector_search`，与证券代码混传取并集去重）；⚠️ 中信行业码那类 9 位 ID（`100800109`，官方文档示例用的就是它）**不是** `sectorId`，传了返 0 只。
- **币种描述补跨市场陷阱**：同一只港股**行情类原始币种是 HKD、财务类可能是 CNY**（泡泡玛特财报以人民币计），跨市场比财务数据须显式传 `currency`。
- **订正两处与新结论冲突的旧文案**：`gangtise_realtime` 描述里「总市值 `qte_mkt_cptl`（**仅 A 股**）」改为「A/港/美股均有数」（与本版 `indicator_search` 的覆盖订正冲突，留着会互相矛盾）；`errors.ts` 的 `140002` 提示此前只讲异步生成的 `dataId`，而服务端现在把 EDE 的入参/表达式错也归到此码（EDE 这条路径根本没有 `dataId`，旧文案会把用户引去查一个不存在的东西）——改为兼容两类的通用终态提示。
- **未移植**：CLI 的退出码语义（`0` 完整 / `3` 不完整或不可信 / `1` 硬失败）——MCP 没有退出码，等价物是 `_partial` + `isError`，已按上述映射落地。CLI 的 `--key-by name|code` 仍不移植（沿用 0.1.47 的判断：本仓拍平按响应共同索引对齐 + 同名列加 code 后缀，无 CLI 那个按名/位置错位的问题）。
- **已知边界（有意接受，勿当 bug 重报）**：
  - `indicatorParamList` 里出现不在 `indicatorCodeList` 中的 code，会照发再被服务端 `100003` 打回（白跑一趟计费请求）——CLI 行为相同，属持平不是回归。
  - 矩阵形状校验抓不到**方阵**（1×1、2×2）转置，载荷里没有任何东西能区分两种读法。
  - screener 硬传根级 `scale`/`currency` 不会报错，被 zod 按本仓一贯的宽松模式静默 strip（body 干净、不会下发）。残留危害是模型可能以为设了量纲实则没设——但比修前低一个量级（修前是 schema 主动引导 + 真下发），且 `expression` 描述已就地写清量纲。彻底堵需要给 inputSchema 加严格模式，那是全仓行为改动，不在本版顺手做。
- `tools/list` 实测 116,167B → 125,601B（+9,434B，工具数 94 → 95）
- 测试 533 → 603（EDE 新契约：`universe` 必须在场且 `securityCodeList` 必须不在场、根级 date 下发为每指标 tradeDate、`reportDate` 不被覆盖、`sDate` 不抑制注入、**截面与时序各自**钉住同 code 多组参数必须合并且时序不得注入 tradeDate；四档缺数据与「合法空结果不标 partial」；矩阵两维校验 / 身份轴不强转 / 异形载荷硬失败 / 多×多时序响应硬失败 / 时序丢 `dates` 硬失败 / `securityNameList` 降级；时序轴响应优先 + 板块 + 去重；screener 绑定校验按表达式布尔结构分三档 + 三类本地拦截 + 根级 currency/scale 既不暴露也不下发 + 畸形身份轴不当零命中 + 筛掉的证券不算 omitted；`999999` 新文案取数端点专属、search 回落通用；`startDate` 反向钉住；时序/截面日期说明各自钉住且互不串味）

### 0.1.49 (2026-07-26)
同步 gangtise-openapi-cli v0.28.3 / v0.29.0。所有结论均在本机对真实 API 复验，与 CLI 结论不符处以复验为准。

- **新增财报日历 2 个工具**（`gangtise_performance_calendar_list` / `_download`，工具数 92 → 94）：业绩预告 / 业绩快报 / 业绩公告三类事件的发布日程（含未来已排期）。返回 `performanceReportId`（下载用）/ `securityCodeList`（A+H 会有多个码）/ `securityName` / `category` / `publishDate` / `title` / `hasAttachment`；仅 `hasAttachment: true` 可下载（A股 10 积分 / 港美股 20）。
  - ⚠️ **日期参数用 `startTime`/`endTime`，不是 CLI v0.29.0 写的 `startDate`/`endDate`**。实测 2026-07-26：`startDate`/`endDate` 被服务端**静默忽略**（单日区间、六日区间、单边区间的 `total` 全部等于不加筛选的 126683，且 HTTP 200）；`startTime`/`endTime` 才真正过滤 `publishDate`（07-20~07-25 → 517 条、2024-01 → 674 条、单日 07-25 → 12 条，返回行的日期均落在区间内）。两种写法都返回 200 且不回显服务端实际采用的区间，静默失效不可察觉。**gangtise-openapi-cli 侧同名 bug 尚未修复**（v0.29.0 的 `insight performance-calendar list --start-date/--end-date` 实际不过滤，且其「日期区间算一个约束」的护栏因此会放行整本日历的 fetch-all）。两端都含端点，`YYYY-MM-DD` 与 `YYYY-MM-DD HH:mm:ss` 实测等价，故两者皆放行。
  - **按「实际要取多少行」设闸，而不是只看 `fetchAll`**：`client.requestPaginated` 把 `size` 当作**总目标行数**按 `total` 自动翻页，所以 `size:50000` 和 `fetchAll` 是同一件事（都能拉满 `MAX_PAGES × 50` = 5 万行 ≈ 5000 积分）。无筛选时 `total` 远大于闸门上限（含未来排期）、按 0.1/条计费，故：完全无筛选时请求行数超过 1000 直接本地 `ValidationError`、不发请求（拒而不静默截断——加个筛选就能解决，返 1000 行会被读成全部）。`marketList`/`categoryList` **不算约束**（单个 `aShares` 仍是万级量）；常规路径（默认 `size=20`）不受影响。
  - **`securityList` 单约束时另加 1000 行隐式上限**（`fetchAll` 与显式大 `size` 一视同仁）：实测服务端确实按 `securityList` 过滤（无效码返 `total=0`），单只证券整段日历只有几十条（茅台 `total=10`），上限正常使用感知不到；筛选一旦失效，结果在此截断并标 `_partial`，而不是闷头翻完全表。判据是 `total` 而非行数——恰好取满 1000 行且 `from+行数 >= total` 是完整结果，不误标。`_partial_reason` 是**逗号拼接的多原因列表**（分页层会写入 `page_cap`/`total_drift`/`failed_pages`），本工具**追加** `security_only_row_cap` 而不是覆盖，不吞掉分页层的诊断。
  - **`marketList`/`categoryList` 收紧为 `z.enum`**：实测枚举拼错时服务端**静默返回全量**（`categoryList:["bogusCategory"]` 与不传筛选同为 `total=126683`、`code` 仍是 `000000`）且照常按 0.1/条计费，schema 层是唯一防线。
- **`gangtise_valuation_analysis` / `gangtise_main_business` 的 `fieldList` 收成 `z.enum` 闭集**（不只是写进描述——描述是建议，schema 才会拒；等长错列既拦不住又不报错，是本仓最危险的一类失败，必须在发请求前挡下）：
  - `valuation-analysis` 全表 7 列、**没有 `securityCode`**：传 `['securityCode','tradeDate','value']` 时服务端把相邻列的值复制进该槽位、**字段数与行长仍然相等**，返回 `{tradeDate:'2026-07-20', securityCode:'2026-07-20', value:20.06}`——`securityCode` 拿到的是日期，等长错列长度校验发现不了。
  - 且 `tradeDate` **总是自动前置到每一行**，显式请求它会让值多一个而字段名不多（请求 `['tradeDate','value']` 实到 2 名 3 值），反倒把长度校验撞红——所以可选字段是**除 `tradeDate` 外的 6 个**（`value` / `percentileRank` / `average` / `median` / `upper1Std` / `lower1Std`），`tradeDate` 传不传都会返回。这条是收 `z.enum` 时才发现的：原先照 CLI 记的「7 字段」清单本身就是错的。
  - `main-business` 的真实字段是 `periodName` / `periodEndDate` / `categoryName` / `opRevenue…` 共 15 个（旧文档记的 `endDate` / `breakdownName` / `revenue` 实测均不存在）。它同样固定前置 `periodName`/`periodEndDate`/`categoryName`，但**会正确去重**（显式请求仍是 4 名 4 值），故 15 个都可选；只有真正不存在的字段名会让字段数比行长多 1 而报错——不静默错列，但等于白跑一次。
- **`gangtise_balance_sheet` / `gangtise_cash_flow` 标注服务端两列错位**：实测（工行 / 茅台 / 中信证券一致）A股**累计口径**的资产负债表与现金流量表，`companyType` 与 `currency` 两列的值互换（`companyType='人民币'`、`currency='银行'`/`'一般企业'`）。A股利润表（累计）正确、不带此注记；A股单季表则是 `companyType` 返回未映射的数字码（如 `102110100`）、`currency` 正确。科目数字不受影响。
- **`gangtise_edb_data` 的列式拍平并入同一道校验**：它返回 `{fieldList, dataList}`，此前自己 zip、绕过了 `normalizeRows` 的长度校验，等于留了第二条未校验的拍平路径。该工具不暴露 `fieldList` 入参（字段名由服务端给），今天不会错列——纯防御对齐。
- **EDE `reportType` 改为「未定论 + 需交叉核对」，撤除 0.1.47 的「勿传」**：CLI v0.28.3 复测推翻了「`2`/`4` 必报错、要指定口径改用 `fundamental`」的旧结论，给出的映射是 `1`=合并 / `3`=母公司；但服务端 `indicator.search` 自己声明的 enum 恰好相反（`1`=母公司报表 / `2`=合并报表）。2026-07-26 复验时 **EDE 取数端全线故障**（缺参仍正常返 `400`/`100001`，任何合法查询一律 `500`/`999999`，`search` 端点正常），无法裁决。因此描述改为：参数可传、但 label↔value 对应尚未定论，省略即默认合并口径，确需母公司口径时取完必须用三大报表工具交叉核对——不写任何一方的单边断言。
- **未移植**：v0.29.0 的 PDF 解析（`tool file-parse`）。需要给 MCP 引入读本地文件的能力（现有 94 个工具全是只读查询）、`kind:"upload"` 端点类型、`client.uploadFile()` 与 POST-body 型 download，而平台自有研报走 `gangtise_research_download --fileType 2` 已直出 Markdown、无需 0.8/页解析费。v0.29.0 群消息新增的 `quoteMsg` 无需改动（响应原样透传，新字段自动出现）；CLI 侧写错的 `msgContent`/`contentUrl` 字段名 MCP 从未使用。v0.29.0 的 `bigIntFields` 防护也不需要——实测 `performanceReportId` 返回的是字符串（`"33752980"`）。
- `tools/list` 实测 111,567B → 116,177B（+4,610B，工具数 92 → 94）
- 测试 510 → 533（财报日历：无约束的 `fetchAll` 与超大 `size` 都拒、`securityList` 单约束两条路径都封顶、有日期区间则不封顶、`_partial_reason` 追加不覆盖、枚举本地拦截；`edb_data` 错列必须报错；`valuation_analysis`/`main_business` 的非法字段名**本地拒绝且不调 API**、`tradeDate` 禁传；两表错位注记的范围）

### 0.1.48 (2026-07-24)
- **修复取数路由盲区：单票总市值被推去 `realtime`、却查不到**。`qte_mkt_cptl`（总市值）是 `qte_` 族里唯一「专用工具没有」的指标——实测 `realtime` 只有开高低 / 最新价 / 昨收 / 涨跌 / 成交量额 / 换手 / 振幅 / 量比（**无 `close`**），`day_kline` 只有 OHLCV + 复权因子，**都不含市值**；而 0.1.46 起 `indicator_search` 的 carve-out 笼统写「基础行情虽可搜到仍优先 realtime/day_kline」，把整个 `qte_` 族推离 EDE，单票市值于是掉进空档（既不走专用工具、也不触发「多证券→EDE」批量规则）：
  - **`indicator_search` 的 carve-out 收窄**为「开高低收 / 成交量额 / 换手 / 涨跌幅」，并点名例外：**总市值 `qte_mkt_cptl` 单票也走 EDE**（仅 A 股，默认返「元」，用 `scale` 缩放，如 `scale=8` → 亿元）
  - **`gangtise_realtime` 描述明写「不含市值」**并指向 `qte_mkt_cptl`——realtime 是模型查市值的落点，在这里就掉头
- **修复无效字段名导致的静默错列（数据污染，影响所有带 `fieldList` 的接口）**：服务端对 `fieldList` 里不存在的字段，**只返有效字段的值、字段名却按请求原样回显**，`normalizeRows` 按位置拍平就把值贴到了错误的字段上——实测传 `['securityCode','close','turnoverRate']`（realtime **没有** `close`）会把换手率 `28.5573` 贴成 `close`，读起来就是「茅台收盘价 28.56」（真实价 ~1297）。现在 `normalizeRows` 在 `fieldList` 项数与该行返回值个数不等时**直接报错拒绝**，绝不输出错位数据；`realtime` 描述改列全部真实字段名（明写「没有 close」）、`fieldList` 参数补上该风险说明
- `tools/list` 实测 110,648B → 111,567B（+919B，工具数仍 92）
- 测试 508 → 510（钉住总市值路由：`realtime` 描述列全真实字段+「没有 close」+ `qte_mkt_cptl`、`indicator_search` carve-out 点名 `qte_mkt_cptl`；+ `normalizeRows` 字段数不匹配必须报错而非错位拍平）

### 0.1.47 (2026-07-24)
- **EDE 取数参数配方写进工具描述**（纯 guidance，无新工具 / 无 schema 变更 / 向后兼容）。基于对服务端全部 990 个指标的实测（raw API 按 code 精确回填 + 4 公司面板 + 补必填参 + 年报回退，786/990 可取），把「怎么填参数才不撞 410106/999999」固化进 `indicator_cross_section` / `time_series` 的 `date`、`indicatorParamList` 与工具描述，让模型自动填对：
  - **日期按类目**（`date` 描述）：财务指标填报告期末季末，现金流附注 / N期统计填年报（如 `2025-12-31`），行情填交易日；日期语义不符整批报 `999999`。
  - **必填参数填法**（`indicatorParamList` 描述）：`parameterList` 标 `required` 的必须补——qte 周期变体→`startDate`(整数 YYYYMMDD)、N期统计→`periodNum`(如 4)、分红 / 预测→`fiscalYear`(年份)。
  - **`reportType` 勿传（截至 2026-07-24）**：EDE 该枚举与实际不符（`2/4` 常直接 `999999`、省略即合并口径已有数）；要指定合并 / 母公司口径改用 `fundamental` 三大报表的 `--report-type`。（问题已反馈服务端，修复后应撤除工具描述里的「勿传」提示——非删本 changelog）
  - **公司类型 + 时序兜底**（`cross_section` 描述）：财务科目分公司类型、公司类型不匹配时返 `null`（≠ 指标坏）；整批无数据报 `999999` 时改用 `time_series`（对缺值返 `null` 不报错）。
- **修正 `999999`「无数据」提示**（与 CLI 0.28.2 同步）：旧文案「日期是否为交易日」与财务/MRQ 指标「报告期末」语义自相矛盾——改为「多为无数据，确认应有数据再重试」+ 按指标周期路由（财务/MRQ→报告期末如 `2025-12-31`、日频估值→交易日）+ 补 `scopeList` / `required` 参数检查；且**只对取数端点（截面/时序）套用**，`search` 的 999999 **回落通用提示**（其 999999 是真系统错误——零命中本就返 `[]`、非无数据，date/scope/param 提示对它无意义）。（`indicatorMatrix.ts` 的批量映射本就**按响应数组共同索引对齐**〔`values[i]` 配 `name[i]`/`code[i]`〕+ 同名列加 code 后缀，无 CLI 那个「按名/位置错位」问题，无需 `--key-by`；但这**不等于 code-keyed 输出**——唯一名与首个同名列仍不带 code。）
- `tools/list` 实测 109,538B → 110,648B（+1,110B，工具数仍 92）
- 测试 507 → 508（新增 EDE 参数配方断言：日期路由 / `startDate`·`periodNum`·`fiscalYear` 填法 / `reportType` 勿传（时间限定）/ 公司类型 / `999999`→时序；+ 999999 端点专属：取数端点=多为无数据 / 报告期末 / scope / required、`search`=回落通用；+ flatten 重排+同名不丢值）

### 0.1.46 (2026-07-23)
- **取数路由调整：多证券财务/估值批量优先走 EDE 指标接口**（纯 guidance 文案，无新工具 / 无 schema 变更 / 向后兼容）。旧路由总则一律「行情/估值/财务/盈利预测优先专用工具」，模型查「一堆股票」的估值/财务时会逐只调用单证券工具（N 次往返、易截断放弃）。现改为：多证券取一批已实现财务/估值指标 → `gangtise_indicator_cross_section` / `_time_series` 一次拉，替代逐只调用：
  - **明确排除、仍走专用工具**（2026-07-23 用免费 `indicator_search` 探针实测，非永久契约）：**盈利预测 / 一致预期**（搜「一致预期 / 盈利预测 / 预期 / 目标价」= 0 条，`预测EPS` 模糊命中的是已实现值）与**估值历史分位**（搜「分位」= 0 条）EDE 未覆盖，仍用 `gangtise_earning_forecast` / `gangtise_valuation_analysis`；**行情 / K 线**由 `realtime` / `day_kline*` 免费多证券一次拉，不进按单元格计费的 EDE；**单票完整报表**仍用三大报表工具（期间 / 合并口径语义更清晰）
  - **`indicator_search` 描述补取数纪律**：返回值列出 `scopeList`（覆盖市场），要求核对 indicatorName/description 语义 + scopeList 是否覆盖目标市场 + parameterList，任一不符即回退专用工具（覆盖按指标而异，如 `finc_pe_ttm` 仅 A 股）；删去旧的「覆盖 A/港/美股」笼统表述
  - **计费总则补批量例外** `除①批量外，优先免费/低价`——EDE 按单元格计费而估值 / 报表专用工具多免费，避免「优先免费专用工具」与新批量路由自相矛盾
- 路由总则 1,751B → 1,793B（含日期前缀，门禁 ≤ 1,800B，余 7B）
- `tools/list` 实测 109,538B（三处 indicator 描述净增 519B，工具数仍 92）
- 测试 505 → 507（新增 EDE 批量路由断言：`indicator_*(EDE) 截面/时序` 优先 + 计费例外 + `scopeList` 核对 + 时序多×多需拆分 + 描述用「一批」而非「同一」）

### 0.1.45 (2026-07-22)
- 同步 gangtise-openapi-cli v0.28.0（对齐服务端 2026-07-17 更新：内资研报下载调价 + 41 个公开错误码三层重排）。服务端 41 个码逐个打过线上探针，结论是迁移按「错误处理层」而非按业务模块进行——同一接口内参数校验层已发新码、方法路由层与 token 过滤器仍发旧码，故本版两代都识别：
  - **计费修正：`gangtise_research_download` 20 → 10 积分/篇**（服务端 2026-07-17 调价）。积分目录是模型看到的唯一价签，虚高一倍会让模型无谓回避该工具
  - **错误码表按三层结构重写**（`999xxx` 服务统一层 / `1xxxxx` 业务通用层 / `2xxxxx` 接口专有层）：24 条 → 覆盖 41 个新码 + 实测仍在线的旧码。补齐整个 `1xxxxx` 层（`100001~100006` / `110001~110003` / `120001` / `130001~130005` / `140001~140002`）、`2xxxxx` 层与 `999001~999016`
  - **修正 `900002` 的错误释义**：实测服务端用它表示「请求方法不正确」(HTTP 405)，旧文档写作「请求缺少 uid」，据此排查会走错方向
  - **补 `410106`**（EDE 漏传 `periodNum` 等 required 参数）——与 `410001` 并列 indicator 取数最常见的两个报错，此前完全无提示；`410004` 提示补上「多为未开通该指标权限」，只说「数据未找到」会让人一直换日期
  - **提示改为只给下一步动作**，不再复述服务端 msg——提示拼在 msg 之后，复述会读成叠字（`999997` / `903301` / `8000016` / `8000018` / `110003` 等原本逐字重复）
- **行为：异步状态码两代并存识别**（`410110`/`140001` 生成中、`410111`/`140002` 终态失败），覆盖轮询循环与 `*_check` 工具。实测服务端仍在用旧码，新码为预置——切换那天不会在首次轮询就把「生成中」当硬错抛出、作废一个已扣 50 积分的任务
- **行为：按 API code 禁止重试的集合 `NON_RETRYABLE_API_CODES`，任何 HTTP 状态下都不重放**——`999011`（AK/SK 不匹配，凭证错不会自己好）、`140002` / `410111`（异步生成失败，按定义即终态）、`410106` / `410001`（EDE 缺必填参数，同参重放结果不会变）。异步 `*_check` 端点无 retry 声明、走默认策略，`140002@500` 原本会被白重试 2 次才轮到 `asyncContent` 认它是终态（后者在 `withRetry` 之上、拦不到重试）。**未观测到服务端以 5xx 返回这几个码**，此处按形状设防而非按目击设防：这些确定性错误一旦以可重试的 5xx 返回，状态码规则就会为一个不可能改变的结论重放 2 次，而指标端点按单元格计费、这些重放还可能产生额外消耗；按 code 拦掉就不必去赌
- **行为：token 自愈补上 `999002`**（`0000001008` 的新码）。切码后自愈会静默停摆，用户直接撞上硬认证失败；`999011` 刻意不进自愈表（凭证写错刷 token 无用），改由终态码拦住
- **可观测性：透出服务端 `traceId`**——报错行形如 `资源不存在（错误码 130002，trace 830965044897325056）— …`，这是 Gangtise 侧唯一能回溯一次失败的抓手。EDE 双层信封的内层报错此前**永远拿不到 traceId**（`traceId` 只挂外层，外层解包即丢弃）：现在外层 id 以不可枚举属性随 payload 带下去（不进 JSON/工具输出），`ApiError.traceId` 兜底读它
- **修复：非 429 形态的限流（`999006`）现在真的退避重试**。此前只有 HTTP 429 走状态码规则，信封形态的 `999006` 一次即败——`Retry-After` 解析出来了却无人使用，退避窗口等于丢失。现纳入重试并享受与 429 同款的耐心退避（尊重服务端 `Retry-After`，封顶 15s）；**按次计费的 no-replay 端点仅在 HTTP 429 时重试、非 429 形态不重放**——429 由服务端在处理前拒绝、重放不会重复计费，而信封形态无法证明限流一定发生在执行之前，猜错就是重复扣费。`999006` 的错误提示与该策略有测试双向钉住，防止再次反向漂移
- **修复：`Retry-After` 不再只在 `statusCode >= 400` 时解析**，主 JSON 路径与下载 JSON 路径两处都已补上，HTTP 200 错误信封的退避窗口得以保留
- **修复：EDE 内层信封抛出的 `999999` 不再拿到反向提示**。`indicator` 的双层信封在解**内层**时才报 999999，而改写提示的 try/catch 只裹住 `client.call()`，这条路径会绕过去、给出与工具本意相反的「稍后重试」。内层解包已移入同一个 try
- **修复：`gangtise_knowledge_batch` 的 epoch 参数只收 10 位（秒）或 13 位（毫秒）**，10 位在转换时补到毫秒。此前收任意非负整数并一律当毫秒，秒级时间戳会被读成 1970 年——服务端照单全收返回空结果，看不出是时间界错了
- 新增 `ApiError` 的 `hintOverride`：`indicator` 的 999999「无数据」改写提示时不再丢掉 code / statusCode / details（连带 traceId）
- 说明：CLI v0.28 的另一大项「date/datetime 严格校验」MCP 早已具备（`dateString`/`dateTimeString` 的正则 + 日历 round-trip 覆盖全部日期参数），且因用 UTC 构造，天然免疫 CLI 这次修的 `new Date(50,…)→1950` 与 DST 塌陷两个坑，无需改动
- `tools/list` 实测 108,961B → 109,029B（+68B，工具数仍 92）
- 测试 399 → 505（41 个公开错误码全量枚举钉住覆盖；禁重试码与限流改用 `withRetry` 实际调用次数断言，而非只测分类函数；`999006` 提示与 transport 策略双向钉住）

### 0.1.44 (2026-07-21)
- **工具发现 / 计费透明 / 大响应消费**（向后兼容，工具数仍 92）：
  - **`server.instructions` 重写为路由层**（429B → 1,583B 静态，含日期前缀合计 1,751B，门禁 ≤1,800B）：修掉旧文案里 `vault_*` / `reference_*` 这类**并不存在的工具前缀**（那是 src 文件名，模型照此检索必扑空），补齐四大族（行情财务 / 内容 / AI / 私域参考）的路由与市场变体规则
  - **新增积分目录 `src/tools/billing.ts`**：92 个工具全部归档（free 34 / fixed 43 / downstream 1 / variable 2 / unconfirmed 9 / local 3），由注册器自动把 `【积分：50/次】` 这类紧凑标签追加到描述尾，并清掉 7 处与计分表不符或会与标签叠字的手写计费文案。免费档不打标签（instructions 末行已声明「未标注即免费」，省 714B）。**积分与 retry 策略、MCP annotations 三者独立建模，互不推导**；目录键集合 == 注册工具名集合有测试钉住防漂移
  - **分页参数文案单点缩短** 223B → 120B/工具（×21 = −2,163B）；18 个付费分页工具补 `fetchAll` 计费警示（不改默认 size、不自动开 fetchAll）
  - **`gangtise_theme_tracking` 取消本地 30 天窗口拦截**：取数窗口随账号权限变化（标称窗口不等于实际拦截线，实际以账号权限为准），超范围交由服务端报错；错误码 `110003` 补中文提示。**未来日期的本地拒绝保留** —— 没有账号能拿到明天的早报，50 积分/次不值得赌
  - **`gangtise_knowledge_batch` 时间参数收字符串**：`startTime`/`endTime` 接受 `YYYY-MM-DD HH:mm:ss`（按固定 +08:00 转毫秒，不依赖机器时区）或原有 epoch 毫秒；不收纯日期（`endTime` 会被当 00:00 静默丢当天数据）
  - **`gangtise_read_response` 新增 `fields` 顶层投影**：宽表按需取列，投影先于字节预算计算，故每页装更多行。部分字段拼错会以 `_unknown_fields` 回显而非静默丢弃，全部拼错则报错并回列可用字段；未知字段判定扫全部行（只出现在第 21 行的稀疏字段不会被误杀）
  - **分页字节预算修正**：原先只累加行字节、未计入 `_saved_to`/`_total_items`/`_note` 等信封字段，导致「行贴边不超限、拼上信封就超限」的载荷溜过检查（实测单行 65,509B → 完整 payload 65,779B）。现按行+信封计；信封与最小一行仍超预算时返回该行并标 `_oversized: true`，翻页不卡死
  - **溢出指针增 `_local_hint` 与 `_available_fields`**：同机可读文件的客户端可在本地投影/过滤后只取所需结果；`_available_fields` 采样前 20 行并附 `_available_fields_sampled`（实际扫描行数，可与 `_total_items` 比对判断清单是否完整），字段超 50 个截断并标 `_available_fields_truncated`。**远程 MCP / 容器隔离 / 无文件权限的客户端必须继续用 `gangtise_read_response`**。metadata-only 回退（单行即超预算）的字段名改由封顶的 `_available_fields` 提供，移除旧的无上限 `_first_item_keys`（后者在超宽行上可自身撑爆预览指针字节预算）
  - 3 个 AI 工具描述「生成」改「获取」与 instructions ③「均取预生成内容」对齐；`indicator_search`/`opinion_list`/`foreign_opinion_list`/`stock_summary` 补路由边界句
  - `tools/list` 实测 107,201B → 108,961B（+1,760B，+1.64%）
- 测试 332 → 399

### 0.1.43 (2026-07-11)
- 同步 gangtise-openapi-cli v0.24–v0.27：
  - **资金安全：16 个按次计费端点改 no-replay 重试策略**（一页通/投资逻辑/同业对比/研究提纲/主题跟踪/管理层讨论×2/热点话题/知识库批量/业绩点评提交/观点辩证提交/题材信息/题材成分股 + 纪要/外资研报/我的会议三个下载）——gangtise-openapi-cli 的实测（2026-07-11）显示按次计费且缓存命中不豁免，5xx/响应超时/999999 不再自动重放（此前一次超时最多三连扣）；仅连接期错误（ECONNREFUSED/DNS 类，请求未发出）、429 与 token 自愈仍重试，连接期错误同时纳入默认重试范围；精确集合守卫测试钉住注解清单（`gangtise_qa_list`/`gangtise_report_image_download` 经复核维持默认重试：按条计费失败响应不扣费 / 0.1 积分档风险接受，依据见 `tests/unit/core/endpoints.test.ts` 注释）
  - **7 个同步 AI 生成端点 120s 超时下限**（生效值 = max(`GANGTISE_TIMEOUT_MS`, 120s)）——生成慢不再撞 30s 默认超时→重试→重复计费
  - **EDE 指标 999999 不再重试**——实测 999999 + HTTP 500 = 查询无数据（节假日/未来日期/未覆盖标的），此前每次空查询白烧 3 个请求 ~4 秒；错误提示改为指向检查查询条件而非「稍后重试」
  - **新增 4 个工具**：`gangtise_qa_list` 投资者问答（互动平台/电话会议/调研纪要的提问与回答，0.1 积分/条，自动翻页）；`gangtise_report_image_list`（免费）+ `gangtise_report_image_download`（0.1 积分/张，JPEG）研报图表按关键词搜索与下载；`gangtise_official_account_search` 公众号 ID 搜索（免费，结果喂 `gangtise_official_account_list`；注意未分类公众号 category 为 null，传 category 过滤会漏掉）
  - **indicator 三工具覆盖扩展至 A/港/美股**（服务端变更）——描述补美股交易所后缀 `.O`(NASDAQ)/`.N`(NYSE) 说明（官方示例的 `.US` 查不到数据）
  - **正确性**：EDE 矩阵中与 `date`/`security`/`name` 同名的指标列自动加代码后缀，不再覆盖元数据列；错误码 `100003`（参数值非法）补中文提示（服务端不指明参数，提示对照枚举拼写）；异步轮询容忍瞬态 5xx/网络错误——只消耗一次尝试继续等待，不再作废整段计费等待（410111 终态仍立即失败）
  - **性能**：JSON 请求启用 gzip（gangtise-openapi-cli 实测 3.6x，K 线类更高；损坏 gzip 包装为带请求上下文的 ApiError）；全市场 1 天/片分片跳过周六日（闭市必空，省 ~28% 请求与每日配额；含单日快速路径，纯周末区间零请求直接返空）；撞行数上限的分片以 `_truncated_shards` 输出具体日期区间（与 `_failed_shards` 对称，可定向缩窗补拉）
- GPT-5.6 review 批次（0.1.42 后未发版部分）：
  - **异步等待预算从工具调用起点计时**——submit 耗时计入 `waitSeconds`，预算耗尽即刻返回 dataId 不再多打一次计费轮询；单次轮询调用同样受剩余预算约束（防止卡到 MCP 客户端 ~60s 截止丢失已计费 dataId）
  - **入参校验收紧**——新增共享 `nonEmptyString` / `intLiteralEnum`（`schemas.ts`）：AI/insight/fundamental 的 ID/代码类必填参数拒绝空白，8 个下载工具 `fileType` 改字面量枚举，知识库 `securityList` 上限 6000 等
  - **`GANGTISE_PAGE_CONCURRENCY` 上限钳制 32**——超大值不再打爆 socket/触发限流；非法值仍回退默认 5
  - **CI 发布加固**——npm-publish workflow 拆分 verify（运行依赖代码、无 OIDC token）与 publish（仅持 token 发布已验证 tarball，不运行任何包代码）两个 job；tag 必须在 origin/main 上才允许发布
- undici 版本下限 `^7.16.0` → `^7.28.0`（GHSA-35p6-xmwp-9g52 keep-alive 队列污染；lockfile 早已解析到 7.28.0）
- 测试 272 → 332

### 0.1.42 (2026-07-06)
- 质量护栏与内部重构（无对外行为变化，除并发负值修正）：
  - **新增 spec↔ENDPOINTS 交叉校验测试**——遍历所有 spec 驱动工具，钉住每个 `endpointKey` 存在于 `ENDPOINTS`、json/download 种类匹配、`paginated` 与端点 `pagination.enabled` 双向一致、工具名唯一且 `gangtise_` 前缀；另一条 spec-liveness 测试启动整个 server 断言每个 spec 都真实注册（自适应，取代集成测试里需手工维护的工具名单）。挡住跟 gangtise-openapi-cli 同步时易引入的 endpoint/参数错配类 bug
  - **`GANGTISE_PAGE_CONCURRENCY` 收口到 `config.ts`**——原先 `client.ts`（分页扇出）与 `quoteSharding.ts`（分片扇出）各自在模块加载期读一次 env，现统一为 `config.ts` 的 `PAGE_CONCURRENCY`（经可测的 `resolvePageConcurrency`，与 `INLINE_MAX_BYTES` 同款）；顺带修掉旧 `Number(x)||5` 放行负数并发的潜在 bug（0/负/NaN 回退默认、小数向下取整）
  - **`gangtise_fund_flow` 市场校验复用 `assertMarketMatch`**——去掉内联重复的后缀→市场检查（`assertMarketMatch` 加可选 `sentinel`/`message`），保留其「资金流向仅支持 A 股」专属提示与 `aShares` 哨兵
  - **`gangtise_read_response` 分页提示文案修正**——`_note` 里过期的「256KB」改为动态引用实际 `INLINE_MAX_BYTES`（0.1.40 起默认 64KB、可 env 覆盖）
  - 删除 `gangtise_security_clue_list` / `gangtise_hot_topic` spec 里冗余的 `from` 字段（分页工具的 `from`/`size`/`fetchAll` 由注册器统一注入）
- 测试 265 → 272

### 0.1.41 (2026-07-06)
- 同步 gangtise-openapi-cli v0.23：
  - **默认 API 域名迁移** `open.gangtise.com` → `openapi.gangtise.com`（新旧域名多接口实测等价、旧域名仍可用；固定旧域名设 `GANGTISE_BASE_URL=https://open.gangtise.com`）
  - **新增 `gangtise_fund_flow`**（A 股个股日资金流向，沪深北）——含小/中/大/特大单流入流出金额及占比、主力净流入等字段；免费。`security` 传单/多只代码（仅 A 股沪深北，传港/美股代码本地即报错，不静默返空），或 `'aShares'` 配合 `startDate`/`endDate` 拉全市场（自动按 1 天/片分片合并，缺日期本地报错）
  - **新增 `gangtise_institution_search`**（机构 ID 搜索）——按机构名/简称返回 `institutionId` 及 `usageScopes`（标明用于哪个接口的哪个参数），覆盖内资券商/外资/牵头/观点/外资观点机构，供各 list 工具 `institutionList`/`brokerList` 等参数使用；免费
  - **`gangtise_my_conference_list` 新增 `sourceList`**——按录制来源筛选（1=企微会议助理 | 2=会议服务微信群，可多选）
  - **`gangtise_wechat_chatroom_list` 适配服务端改版**——服务端改返 `{total, list}`（原 `chatRoomList` 且无 total），改为标准分页端点按 `total` 并发翻页（旧的 `chatRoomList` 串行翻页对新结构会漏读）；省略 `size` 拉全部群、传 `size` 取前 N 条，`roomName` 多值仍以逗号拼接为标量下发
  - **行情截断防静默**——无翻页行情端点（`gangtise_fund_flow` / `gangtise_minute_kline` / 显式多标的日 K〔A/港/美〕/ 指数日 K）单次请求返回行数达到 `limit`（默认 6000 / 上限 10000）时标 `_partial`（`limit_truncated`）；默认 `limit=6000` 现显式写入请求体，令截断判定不受服务端默认值漂移影响（分钟 K `limit` 描述笔误 5000→6000 一并修正）。`security='all'` 全市场分片路径同样在分片失败或单片撞行数上限时标 `_partial`（`failed_shards` / `limit_truncated`），不再只标失败。混用 `'all'`/`'aShares'` 与具体代码本地即报错（避免落到无 limit 注入/不标截断的裸请求）
- 对齐 CLI v0.23 源码：清理 `normalize.ts` 已失效的 `chatRoomList` 分支（服务端改返 `list`）；各 list 工具的 broker/institution ID 参数描述改为优先引导 `gangtise_institution_search`，并按接口标注对应机构分类（内资研报=`domesticBroker` / 外资研报=`foreignInstitution` / 内资观点=`opinionInstitution` / 外资观点=`foreignOpinionInstitution` / 纪要·路演·调研·策略=`leadInstitution`），模型可直接带 `categoryList` 精确搜；本地静态表仅作全量枚举兜底
- 测试 250 → 265

### 0.1.40 (2026-07-05)
- 对抗式审查 batch 3 收尾（健壮性 / 参数一致性 / 描述路由 / 工具注解，逐条单独核实）：
  - **健壮性修复（3 个真行为 bug）**：
    - token 缓存写失败不再连累当前请求（#35）——token 已在内存中有效、落盘仅是跨进程缓存优化；此前只读 home / ENOSPC 写盘抛错会让触发刷新的在途请求（及并发等待者）一起失败，现在吞掉写错误（`verbose` 记日志）、请求照常返回数据
    - 超大截断预览收缩为样本而非清空（#33）——20 行预览本身超内联预算时（大行如公告全文），此前整份 list 被丢、模型拿到零示例行无从得知字段；现在样本逐级减半（20→10→5→2→1）直到装下、保留几行真数据，单行都装不下才退回 metadata-only 并以 `_first_item_keys` 暴露首行字段名（落盘文件不变，`has_more`/`next_offset` 指向样本之后供续读）
    - async `_check` 终态失败带出原因（#36）——`410111`（失败）分支此前只返回 `{status,dataId}` 丢了 reason，模型无从判断为何失败或是否该重提；现补 `error`（错误码 + 可操作提示），与 submit 路径一致
  - **K 线/实时字段参数统一为 `fieldList`（#32）**：quote 工具原用 `field`，而 13 个基本面工具及服务端 body key 都用 `fieldList`；zod v3 strip 静默丢弃未知 key，习惯性给 K 线/实时工具传 `fieldList` 会被无声丢弃、拿回未过滤全字段数据。跨 `commonKlineSchema` / 分钟线 / 实时 / `buildKlineBody` / 美股默认字段回退统一改名，不设别名（两个同义词只会误导模型）
  - **内联阈值可配置，默认 256KB → 64KB（#16）**：`INLINE_MAX_BYTES` 原在 `registry.ts` + `response.ts` 硬编码两处，统一到 `config.ts` 单一来源、env 可覆盖 `GANGTISE_INLINE_MAX_BYTES`（下限 8KB）。降到 64KB（约 15-20K token）——单个结果落入客户端典型显示预算内，且落盘结果总留可分页预览指针，64-256KB 响应从「整块 dump 无分页退路」变为可经 `gangtise_read_response` 续读（批量导出会话可调高）
  - **工具描述 / 路由指引**：
    - 重叠工具补「何时用我 vs 另一个」路由指引（#28）——`gangtise_knowledge_batch` / `gangtise_edb_search` / `gangtise_indicator_search`（语义搜索 vs 结构化 `*_list`；EDB 宏观/行业 vs EDE 证券级）
    - async submit describe 警告任务计费且非幂等（用返回的 `dataId` 配 `*_check`、勿重提），`_check` describe 说明 `dataId` 来源及 pending=继续轮询（#29）
    - `gangtise_securities_search` category `z.string()`→`z.enum`（stock/dr/index/fund）非法值边界拒绝、不再静默 no-op；补 `research_list` rankType（1=综合默认 | 2=时间倒序）、top gains `.max(10)` 等 X5 schema 收紧漏网 describe（#30/#31）
  - **全工具声明 `openWorldHint: false`（#37）**：每个工具只触达单一封闭域 API（Gangtise）或纯本地数据、从不触达开放世界，MCP 把缺失的 `openWorldHint` 当 true，故 26 个工具注解全部显式置 false（async submit 保持 `readOnlyHint:false`，其余 `readOnlyHint:true`），集成测试钉住该不变式
- 测试 246 → 250

### 0.1.39 (2026-07-03)
- 对抗式审查后续（性能 / 健壮性 / 可用性，逐条单独核实实现）：
  - **响应 JSON 改紧凑序列化**：去掉模型可见输出与落盘文件的 2 空格缩进——实测日 K 载荷 -38% 字节（59KB→36.8KB），纯 token 节省；256KB 内联阈值 / 落盘 / `gangtise_read_response` 分页字节预算全部按紧凑字节统一度量，更多数据得以内联、减少续读往返（`context.ts` 小日期载荷与 `auth.ts` 令牌缓存保留原格式）
  - **异步 AI 默认等待 180s→55s**：原 180s 超过 MCP 客户端约 60s 请求超时，客户端在服务端返回 `{dataId, status:"timeout"}` 前即断开，计费任务的 dataId 丢失、无从 `*_check` 续查；55s 让超时响应及时返回。`GANGTISE_MCP_ASYNC_TIMEOUT_MS` 语义不变（可调高，或按调用传 `waitSeconds` 最大 180）
  - **K 线市场/工具错配预校验**：`.HK`/`.O` 代码传给 A 股 `gangtise_day_kline`（或 A 股代码传 `_hk`/`_us`）此前打到服务端返回静默空列表、与「区间无数据」难辨；现在明显跨市场错配在请求前抛错并点名正确工具、不花 API（跳过 `security:'all'` 与未知后缀防误伤；指数 / 分钟 / 实时接口不校验）
  - **429 限流退避尊重 Retry-After**：429 此前与 5xx 共用 400ms/4s 退避且丢弃 `Retry-After` 头（狂敲已限流的接口）；现 429 走更狠的 2s 基 / 15s 顶退避，服务端 `Retry-After`（429 或 503）更长时采纳并封顶 15s（防超大/恶意值卡死），JSON 与下载两条请求路径均覆盖；5xx / 网络退避逐字节不变，重试次数仍为 2
- 测试 234 → 246

### 0.1.38 (2026-07-03)
- 对抗式审查（6 维度并行 + 逐条对抗核实）后的工具描述 / schema 收紧：
  - **枚举收紧防静默 no-op**：`gangtise_summary_list` 会议纪要类别修正为实测有效的 9 值集（删无效的 `expertInterview`/`fieldResearch`/`industryConference`——对未知值静默忽略过滤、返回未经筛选的全量）；`gangtise_research_list` / `gangtise_foreign_report_list` 修正 `quantitative`→`quant` 并补齐 15 值集；连同 fundamental / ai / vault / indicator 共 18 组闭集参数（报告期、报表类型、拆分、股东类型、估值指标、查询模式、管理层讨论维度、内容类型、币种、量纲、日历类型等）从宽松 `string` 收紧为 `z.enum`——非法值在 MCP schema 层即拒绝，不再打到服务端得静默 no-op 或不透明错误（取值全部对 CLI 文档闭集核实）
  - **错误可诊断**：未知服务端错误码始终带出「（错误码 X）」，补 `999994`（vault 权限/配额）、`0000001008`（令牌失效/被顶号）提示；下载失败带 HTTP 状态码 + 响应体片段（区分 404 失效 ID / 403 权限）
  - **选对工具/参数**：server instructions 补证券代码后缀约定（`.SH/.SZ/.BJ`=A股 / `.HK`=港股 / `.O/.N/.A`=美股）与「只知名称先 `gangtise_securities_search`」；4 个日程工具与会议纪要工具双向消歧；补港/美股 `securityCode` 格式示例、港股/指数 K 线 `'all'` 全市场能力、`period` 标注修正（`h2`=下半年报，原误标年报）、`conceptList`/`institutionList`/`brokerList` ID 来源、外资研报评级枚举、`hot_topic` 布尔参数、分页 `from`/`size`/`fetchAll` 说明
  - **空结果 / 续读**：空列表结果附 `_hint` 区分「真无数据」与「参数不匹配」（漏交易所后缀等）；截断预览补 `next_offset` 对齐 `gangtise_read_response` 续读契约，不再重复拉取预览项
  - `gangtise_earnings_review` 的 `period` 加正则校验（计费且不可重试的提交，防畸形格式白扣一次费）
- 测试 227 → 234

### 0.1.37 (2026-07-02)
- Schema 全面收紧（原审查搁置项 X5）：畸形日期/时间在本地 schema 层快速失败，不再透传给服务端被静默改写（JS Date 会把 2026-02-30 滚成 2026-03-02）或返回不透明错误
  - `dateString`（YYYY-MM-DD + 日历 round-trip 校验，原 quote.ts 私有实现）与新增 `dateTimeString`（YYYY-MM-DD HH:mm:ss，时分秒范围 + 日历校验）、`quarterEndDate`（季末报告期）提取至 `dateContext.ts` 统一导出
  - 覆盖全部日期/时间参数：fundamental（三大报表 startDate/endDate）、alternative（EDB）、indicator（截面 date / 时序 startDate/endDate）、insight（日程类 4 组 startTime/endTime）、vault（云盘/录音/会议/微信 4 组 startTime/endTime）、ai（线索 startTime/endTime、热点 startDate/endDate、主题跟踪 date、管理层讨论 reportDate——后者按接口限定 中报/年报 或 四季末）、quote（分钟线 startTime/endTime）
  - `gangtise_stock_pool_stocks` 的 `poolIdList` 拒绝空数组（实测服务端对 `[]` 返回空列表而非文档承诺的"所有池"默认值，静默错答案）——查所有池请省略该参数
- 测试 210 → 227（schema 边界单元测试 + 工具级拒绝/通过用例；已对真实 API 冒烟验证合法值不受影响）

### 0.1.36 (2026-07-02)
- 对抗式审查第三批（工程加固）+ 补测试时发现的真 bug：
  - **修复 indicator（EDE）内层失败信封漏判**：失败信封不带 `data` 键（`{code,status:false,msg}`）时，`unwrapIndicatorData` 因判定条件要求 `data` 存在而原样放行，三个 indicator 工具把权限/配额错误当"成功数据"返回。现按 `code`/`status` 判定失败（补齐信封证据守卫防误伤）。注：同门 CLI 同款实现有同样问题，待同步
  - 全市场 K 线分片合并后 `total` 重算为合并行数，不再泄漏第一个分片的 `total`（此前 total=单日行数 + 全量 list，误导完整性判断）
  - token 缓存目录以 `0700` 创建（对齐文件 0600 策略；此前按 umask 落成 755，同机其他用户可列目录）
- CI/发布链加固：
  - `ci.yml` 增加 `permissions: contents: read`（此前默认 token 权限暴露给依赖安装脚本）+ `npm audit --omit=dev` 步骤（CI 走官方 registry，本地 npmmirror 无法 audit）
  - 两个 workflow 的 `actions/checkout`、`actions/setup-node` pin 到 commit SHA；`npm ci --ignore-scripts`（发布 job 持有 OIDC id-token，不给依赖生命周期脚本执行机会）
  - 移除 `workflow_dispatch` 触发器——手动触发会跳过 tag↔版本一致性校验、从分支直接发版
- 测试补盲区（210 个）：token 刷新 single-flight 并发去重、`gangtise_read_response` 拒绝他进程创建的同前缀目录（钉住 0.1.28 的进程隔离语义）、港股 2 天/片分片边界（无重叠无缺日+尾片截断）、indicator 内层失败信封 → `isError`（上述真 bug 即由此测试暴露）
- README 修正：大响应章节改为真实路径与 `gangtise_read_response` 续读指引（此前写 `/tmp/...` 且教直接读文件，无文件能力的客户端走不通）、字段表补 `_read_with`、前置要求改 Node ≥ 20.18.1（对齐 engines）

### 0.1.35 (2026-07-02)
- 对抗式审查第二批修复（防线加固）：
  - `gangtise_read_response`：list 分页新增 256KB 字节预算——单行巨大（公告全文等）时按字节截短本页并给 `next_offset` 指引，不再一次内联数 MB 击穿截断契约
  - 全市场 K 线：分片数护栏（>180 片直接拒绝并提示缩小区间）——此前多年区间会先成功拉完全部分片、再在合并序列化时撞 V8 字符串上限（RangeError），数分钟抓取全部作废
  - 文本切片（read_response 文本/大对象分片、大文本预览）不再切开 surrogate pair——70K 字符边界落在 emoji 等 4 字节字符中间时产生孤立代理项，严格 UTF-8 消费端会拒收
  - `gangtise_read_response` 读取时刷新落盘目录 mtime——防第二个实例的 24h 启动清扫误删仍在使用的长会话（Claude Desktop 常驻场景）落盘文件
  - auth 自愈：`noRetry` 端点（计费 submit）刷新 token 成功后现在会重放一次请求（auth 被拒的请求未到达后端处理器，重放不会重复扣费；此前刷新成功但直接把 auth 错误抛给用户）
  - auth 自愈：强制刷新前先重读共享 token 缓存文件——若同机 gangtise CLI 已刷新，直接采纳其 token，不再重复登录互相顶号
  - 分页：首页短返回/中间页欠填但 `total` 表明还有数据时，标记 `_partial` + `short_page`（对齐 loud-partial 契约，此前是无标记的静默数据空洞）
  - K 线 `limit`/`security` 参数描述补关键语义：服务端从窗口开头截取（取「最近 N 条」须传日期区间）；`security:'all'` 须同时传两个日期
- 测试 195 → 203

### 0.1.34 (2026-07-02)
- 对抗式审查（7 路并行审查 + 反驳式验证）第一批修复：
  - 下载：文件名含字面 `%`（如「盈利增长50%点评.pdf」，研报标题常见）不再抛 `URIError` 令整个下载失败；decode 失败回退原始文件名
  - 下载：带 `content-disposition` 的 JSON 文件附件按原始字节返回，不再被误当 API 信封剥壳（内容改写）或误判为 API 错误（云盘自存 `.json` 场景）
  - 异步 AI：`*_check` 对「已完成但内容为空」的任务不再永远返回 pending（truthiness 判断改 `!= null`）；submit→poll 路径空内容同样返回「内容为空」提示而非空白文本块
  - 大响应：预览超限降级为 metadata-only 时 `has_more` 按 `_total_items` 重算，不再误报 `false` 误导调用方跳过整份落盘数据
  - 全市场 K 线：缺任一日期时同样注入 10000 行上限（对齐 CLI 行为；实测服务端当前对开区间全市场返回空数据或「行情查询超出限制」，此为防御性对齐，防服务端语义变化后出现 6000 行静默截断）
- 测试 189 → 195

### 0.1.33 (2026-06-29)
- 数据可靠性硬化（来自多轮审计）：
  - 分页：后续页失败返回已取页 + `_partial` / `_failed_pages`，不再整批作废（对齐分片的 loud-partial 契约）
  - 异步 AI：轮询中途失败（超时 / 410111 / 其他）保留 `dataId`，已扣费任务可经 `*_check` 找回
  - 全市场日 K 线：schema 拒绝畸形或不存在的日历日期（`2026-4-1` / `2026-13-45` / `2026-02-30`），避免 `security:'all'` 静默降级为单次截断或日期被改写
  - 指标时序：拒绝「多指标 × 多证券」歧义矩阵（此前静默丢一个维度）
- 同步 CLI v0.21.0：
  - `gangtise_wechat_chatroom_list` 省略 `size` 改为自动翻页拉取全部群（接口无 `total`，按页上限 50 串行翻页；传 `size` 为跨页总量上限），不再静默只返 20 条；后续页失败 fail-soft
  - token 缓存改为临时文件 + 原子 `rename` 写入（0600 从第一字节），消除旧文件宽松权限残留与崩溃截断
- 审计跟进修复：
  - `gangtise_read_response` 大对象按字节预算分片，不再整坨内联回上下文（续读不再绕过 256KB 截断）
  - `gangtise_earnings_review` / `gangtise_viewpoint_debate` 提交工具去除 `readOnlyHint`（计费、不可重试，客户端不应免确认自动调用）；对应 `_check` 仍只读
  - `engines.node` 提升至 `>=20.18.1`（匹配 undici 7.27.2）
- 测试扩展：新增日期校验、指标互斥守卫、chatroom 翻页 / fail-soft、token 原子写、异步 submit→poll 对、大响应字节分片等单测（共 189）

### 0.1.32 (2026-06-27)
- 修复 `gangtise_independent_opinion_download`：参数名 `opinionId` → `independentOpinionId`（服务端 API 与 `gangtise_independent_opinion_list` 返回字段均为 `independentOpinionId`；旧名导致任何调用都返回 HTTP 400，该工具自注册起即不可用）。已对真实 API 端到端验证修复。
- `gangtise_one_pager` / `gangtise_investment_logic` / `gangtise_peer_comparison` / `gangtise_research_outline`：后端返回空内容时给出「该证券暂无相关 AI 生成内容」提示，替代此前的空白文本块。
- 全量接口真实联调：86 个 MCP 工具端到端真跑（上述 download 参数名 bug 即由此发现并修复）。

### 0.1.31 (2026-06-27)
- 同步 CLI v0.19.0 + v0.20.0：新增 10 个工具，覆盖证券级数据指标（EDE）、美股财报/公告、个股看点、首席搜索
  - **证券级数据指标（EDE）** 3 工具：`gangtise_indicator_search`（按名称搜指标 code 及可传参数 `parameterList`，取数前必先 search，勿猜编码）/ `gangtise_indicator_cross_section`（多指标 × 多证券，单日截面）/ `gangtise_indicator_time_series`（多指标 × 单证券 或 单指标 × 多证券，按区间）；复权等分指标参数用 `indicatorParamList`（`adjustmentType` 1=不复权 | 2=前复权 | 3=后复权）；EDE 双层信封自动剥离（含内层错误码透出），二维矩阵展平为 `{date, security, 指标:值}` 宽表
  - **美股财报** 3 工具：`gangtise_income_statement_us` / `gangtise_balance_sheet_us` / `gangtise_cash_flow_us`（参数同 A 股/港股财报）
  - **美股公告** 2 工具：`gangtise_announcement_us_list`（按证券/类别 `usShareAnnouncementCategory`/时间筛选）/ `gangtise_announcement_us_download`（`fileType` 1=原始 PDF（默认）| 2=Markdown）
  - **个股看点** `gangtise_stock_summary`：按证券返回精炼投研总结，`securityList` 必填（A 股/港股代码，或市场关键词 `aShares`/`hkStocks`），空列表本地拦截防全市场误扣分
  - **首席搜索** `gangtise_chiefs_search`：按姓名/机构/团队搜首席分析师 ID，供 `gangtise_opinion_list.chiefList` 使用
- `gangtise_announcement_hk_download` 新增 `fileType`（1=原始（默认）| 2=Markdown），此前无格式选项
- `gangtise_constant_list` 的 `category` 枚举补 `usShareAnnouncementCategory`（美股公告分类，`103980xxx` 段）
- CLI v0.20.0 的几项修复 MCP 早有等价实现或语义不适用：分页 fail-soft 见 0.1.28 的 `_partial` 标记；`gangtise_hot_topic` 的 `withRelatedSecurities`/`withCloseReading` 本就是显式可选布尔；`gangtise_knowledge_batch.queries` 已 `min(1)` 强制非空；MCP 不导出 CSV
- 扩展测试覆盖：新增 EDE 矩阵展平单测 + 美股/指标/个股看点集成测试（共 154）

### 0.1.30 (2026-06-17)
- 同步 CLI v0.18.0：新增「产业公众号资讯」2 个工具
  - `gangtise_official_account_list`：查询公众号资讯列表，支持 `keyword`（需用数据中的具体词，非整句白话）/ `accountIdList`（公众号 ID）/ `securityList` / `categoryList`（文章类型枚举：news / law / report / view / data / event / meeting / notice / recruit / investEdu / brand / notes / other）/ `industryList`（citicIndustry）/ `searchType`（1=标题 | 2=全文）/ `rankType`（1=综合 | 2=时间倒序）；返回含模型生成摘要 `summary` 及关联行业/题材/证券列表
  - `gangtise_official_account_download`：按 `articleId` 下载公众号文章，`fileType` 1=txt（默认）| 2=HTML
- 修复：下载流式写盘中途失败时，清理残缺临时文件与整个临时目录（对齐 CLI v0.17.1；此前遗漏，失败的下载会残留 temp 目录直到下次启动清扫）
- CLI v0.17.1 的分页 cap 警告，MCP 早有等价且更优实现（结构化 `_partial` / `_page_cap` 字段，而非 stderr 警告）；token 服务端失效自愈 `0000001008` 已在 0.1.29 同步

### 0.1.29 (2026-06-16)
- token 自动续期覆盖「服务端失效」场景：缓存 token 被服务端判失效（HTTP 401，错误码 `0000001008`，常见于在别处重新登录挤掉了原会话）时，客户端自动重新登录并重试一次。此前仅 `8000014/8000015`（HTTP 200 信封）会触发续期，而 4xx 响应在进入续期逻辑前就抛错，导致 Cherry Studio 等 MCP 客户端遇到 token 失效只能手动重登；现在会自愈。

### 0.1.28 (2026-06-16)
内部健壮性与发布链路加固（无 CLI 同步，无工具入参变更）：
- 分页：某页返回异常结构或 `total` 中途漂移时，响应标记 `_partial` + `_partial_reason`（此前静默返回不完整列表，仅 verbose 日志）
- AI 异步提交（`gangtise_earnings_review` / `gangtise_viewpoint_debate`）遇 5xx 不再自动重试，避免重复建任务、重复扣分
- 修复 auth 刷新失败掩盖原始 API 错误：重新登录失败时抛出原始请求错误而非次生错误
- `gangtise_read_response` 仅允许读取本进程生成的临时文件（此前只校验目录名前缀，与工具描述不符）
- 并发请求首个失败即停止后续取数并消除潜在未捕获拒绝；下载写盘失败时清理临时目录；`gangtise_lookup` 统一走大响应截断保护
- CI 增加 Node 20/22/24 矩阵；发布流程校验 git tag 与 `package.json` 版本一致并启用 npm provenance；`build` 先清理 `dist/`
- 新增 config / auth / 分页 partial / 并发失败 等单测（115 → 133）

### 0.1.25–0.1.27 (2026-06-15)
- 同步 CLI v0.17.0：日程类 4 工具各自只暴露 API spec 支持的字段（之前共享 11 字段大 schema，传不支持字段静默无效）
  - `gangtise_roadshow_list`：researchArea / institution / security / location / category / market / participantRole / brokerType / permission
  - `gangtise_site_visit_list`：同上去掉 participantRole/brokerType，加 object；market 范围排除美股
  - `gangtise_strategy_list`：仅 institution / location
  - `gangtise_forum_list`：仅 researchArea / location
- `gangtise_announcement_list` 移除服务端忽略的 `announcementTypeList`（A 股公告分类筛选用 `categoryList`）
- 对齐 CLI v0.17.0 路由建议：`industryList` / `industryIdList` 统一用 `category=citicIndustry`（`1008001xx`）；`researchAreaList` 统一用 `category=gangtiseIndustry`（行业 + 宏观/策略/固收等方向 `122000xxx`）
- 修复 `gangtise_knowledge_resource_download` query param：`resourceId` → `resourceType`(int) + `sourceId`(str)（原字段名打错，下载必然失败）
- 修复 `gangtise_security_clue_list` 的 `source` 类型：`string` → `string[]`，与 CLI 及 API 对齐
- 补全 `gangtise_knowledge_batch` 的 `startTime` / `endTime` 参数（epoch 毫秒，CLI 有 MCP 之前缺失）
- 补全 `gangtise_opinion_list.researchAreaList` 描述，对齐 `category=gangtiseIndustry`（其他工具已在 v0.1.24 更新，此处遗漏）

### 0.1.24 (2026-06-13)
- 接口路由审计后的校验与指路加固（无新增/删除工具，仍 74 个）：
  - `gangtise_constant_list` 的 `category` 收窄为枚举：传错在本地即拦截并回显 7 个合法值，不再静默返回 `null`
  - 服务端返回空数据时归一化为稳定的 `list: []`（此前键名在 `list` 与 `constants: null` 间漂移）
  - `gangtise_concept_search` / `gangtise_securities_search` 的 `keyword` 与 `gangtise_sector_constituents` 的 `sectorId` 加非空校验，空串/纯空白本地拦截
  - 新增错误码 `410001` 提示，按 ID 来源引导改用对应 reference 工具
  - 补全 `industryList` / `researchAreaList` / `industryIdList` 参数描述，写明 ID 来源分类
  - `gangtise_sector_search` 描述澄清拼音首字母仅对概念类板块有效，申万/指数类请用中文

### 0.1.22–0.1.23 (2026-06-12)
- 同步 CLI v0.16.0：移除申万行业代码本地表，`gangtise_lookup` 仅剩券商机构 / 会议机构
  - 31 个申万行业指数代码（`801xxx.SWI`）改走板块 API：`gangtise_sector_search`（取「指数数据板块」层级节点 `2000000014`）→ `gangtise_sector_constituents`；单个行业也可直接 `gangtise_securities_search`（如 `keyword=申万银行 category=['index']`）
- 同步 CLI reference 常量/题材/板块 API：
  - 新增 `gangtise_constant_category` / `gangtise_constant_list`：行业、城市、公告分类、区域等常量（树形分类含 `children`，`constants` 自动归一化为 `list`）
  - 新增 `gangtise_concept_search`：按中文名/拼音/分组名搜索题材 ID
  - 新增 `gangtise_sector_search` / `gangtise_sector_constituents`：板块 ID 搜索与全量成分股
  - `gangtise_lookup` 退出研究方向/行业/地区/公告类别/主题 ID 本地数据（-2700 行静态表，改由上述 API 实时提供）
  - 日程类工具新增 `locationList` 筛选（domesticCity 常量 ID）
- 同步 CLI v0.15.1 错误码提示（410110/410111/410004/430004/430007/433007/10011401）

### 0.1.20–0.1.21 (2026-06-10)
- 全部工具声明 `annotations: { readOnlyHint: true }`，支持该注解的客户端（如 VS Code Copilot）可跳过确认弹窗
- 补齐核心模块单测：`pollAsyncContent` 轮询、`normalizeRows` 矩阵转换、异步工具 submit→poll，测试 85 → 98
- 下载类工具补 256KB 截断防护：超大载荷写临时文件，返回 `_truncated` 预览指针，配合 `gangtise_read_response` 续读
- 日期指引去重：通过 MCP server instructions 全局声明，工具列表体积 79.6KB → 58.2KB（-27%）
- `gangtise_theme_tracking` 对无效 `date` 直接报参数错误；异步轮询超时与 `GANGTISE_MCP_ASYNC_TIMEOUT_MS` 对齐


### 0.1.18–0.1.19 (2026-06-09)
- 新增 `gangtise_current_date`：运行时查询当前日期/时间/时区，供相对日期换算
- 修复 `gangtise_theme_tracking` 的 `type` 参数：可传单字符串或数组，内部统一转数组
- 修复显式配置 `GANGTISE_TOKEN` 时认证恢复逻辑：刷新后重试使用新 token
- `fetchAll` 命中分页上限时返回 `_partial` / `_page_cap` 元数据，避免静默截断
- K 线工具 `limit` 参数增加 `1..10000` 校验；加强下载文件名清洗；忽略本地 `.mcp.json`

### 0.1.15–0.1.17 (2026-05-29)
- 同步 CLI v0.15.0：新增 `gangtise_concept_info`（题材指数画像）/ `gangtise_concept_securities`（题材 F8 成分股）；`gangtise_index_day_kline` 新增 `securityName` 返回字段
- 同步 CLI v0.14.3：下载类工具 token 过期自动刷新重试；全市场 K 线分片并发改用 `GANGTISE_PAGE_CONCURRENCY`
- 大响应截断扩展到行情/AI 工具（`day_kline*` / `realtime` / `securities_search` / `theme_tracking`）
- 修复 MCP 上报版本号固定为 `0.1.0` 的问题
- `security='all'` K 线分片改为容错：部分分片失败返回成功数据 + `_partial`/`_failed_shards` 标记
- 异步 AI 工具默认等待时间统一为 180s；启动时自动清理 24h+ 临时目录

### 0.1.14 (2026-05-26)
- 新增 `gangtise_read_response`：当其他工具返回 `_truncated: true` 时，按 `offset`/`limit` 分片续读完整数据；截断响应追加 `_read_with` 字段；仅允许读取本进程 `gangtise-mcp-*` 临时产物

### 0.1.8–0.1.9 (2026-05-22)
- 同步 CLI v0.14.0：新增 `gangtise_day_kline_us`（美股日 K）/ `gangtise_realtime`（A/港/美实时快照）
- 修复 `security='all'` 全市场日 K 分片内静默截断（A/美股改 1 天/片，港股改 2 天/片）

### 0.1.7 (2026-05-18)
- 修复一批入参字段名与后端不一致（`securityList→securityCode`、`queryList→queries`、`dimension→discussionDimension`、多工具单数 filter→数组 `*List` 等）
- 修复 `gangtise_valuation_analysis` 的 `skipNull` 参数未生效问题
- 同步 CLI v0.13.x 完整入参集

### 0.1.6 (2026-05-16)
- 新增港股三大报表（`income_statement_hk`/`balance_sheet_hk`/`cash_flow_hk`）、自选股池（`stock_pool_list`/`stock_pool_stocks`）、EDB 另类数据（`edb_search`/`edb_data`）
- 修复财报工具 `field` → `fieldList`；补充 `gangtise_management_discuss_announcement` dimension `all` 选项

### 0.1.3–0.1.5
- `0.1.5` 修复群消息分页
- `0.1.4` 新增大响应截断与本地文件保存（超 256 KB 写临时文件，内联前 20 条预览）
- `0.1.3` 工具元数据注入当前日期上下文
