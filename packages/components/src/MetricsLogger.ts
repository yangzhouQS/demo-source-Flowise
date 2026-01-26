/**
 * Flowise 指标日志记录器模块
 * 
 * @module @flowise/components/MetricsLogger
 * @description 提供基于 Winston 的指标日志记录功能
 * 
 * 该模块负责：
 * - 扩展 LangChain 的 BaseTracer 以记录执行指标
 * - 记录 Chain、LLM、Tool 和 Agent 的执行事件
 * - 提供面包屑导航以跟踪执行上下文
 * - 计算和显示执行时间
 * 
 * @dependencies
 * - @langchain/core/tracers/base: LangChain 基础追踪器
 * - winston: 日志记录库
 * - ./handler: AgentRun 类型、elapsed 函数、tryJsonStringify 函数
 * 
 * @usage
 * ```typescript
 * import { MetricsLogger } from '@flowise/components'
 * import { Logger } from 'winston'
 * 
 * const logger = new Logger({ ... })
 * const metricsLogger = new MetricsLogger(logger, 'org-123')
 * 
 * // 在 LangChain 执行中使用
 * const chain = new MyChain({ callbacks: [metricsLogger] })
 * await chain.invoke({ input: 'Hello' })
 * ```
 */

import { BaseTracer, Run } from '@langchain/core/tracers/base'
import { Logger } from 'winston'
import { AgentRun, elapsed, tryJsonStringify } from './handler'

/**
 * 指标日志记录器类
 * 
 * 扩展了 LangChain 的 BaseTracer，提供基于 Winston 的日志记录功能
 * 
 * @description
 * 记录 Chain、LLM、Tool 和 Agent 执行的详细指标。
 * 使用面包屑导航显示执行上下文和层次结构。
 * 
 * @example
 * const logger = new Logger({ ... })
 * const metricsLogger = new MetricsLogger(logger, 'org-123')
 * 
 * // 输出示例：
 * // [org-123]: [chain/start] [1:chain:MyChain] Entering Chain run with input: {"input":"Hello"}
 * // [org-123]: [llm/start] [1:chain:MyChain > 2:llm:OpenAI] Entering LLM run with input: {"prompts":["Hello"]}
 * // [org-123]: [llm/end] [1:chain:MyChain > 2:llm:OpenAI] [1.23s] Exiting LLM run with output: {"generations":[...]}
 * // [org-123]: [chain/end] [1:chain:MyChain] [1.45s] Exiting Chain run with output: {"output":"Hi there!"}
 */
export class MetricsLogger extends BaseTracer {
    name = 'console_callback_handler' as const  // 追踪器名称
    logger: Logger                           // Winston 日志记录器实例
    orgId?: string                          // 组织 ID（用于日志前缀）

    /**
     * 持久化运行（空实现）
     * 
     * @param _run - 运行对象
     * @returns Promise<void>
     */
    protected persistRun(_run: Run) {
        return Promise.resolve()
    }

    /**
     * 构造函数
     * 
     * @param logger - Winston 日志记录器实例
     * @param orgId - 可选的组织 ID
     * 
     * @example
     * const logger = new Logger({ ... })
     * const metricsLogger = new MetricsLogger(logger, 'org-123')
     */
    constructor(logger: Logger, orgId?: string) {
        super()
        this.logger = logger
        this.orgId = orgId
    }

    // utility methods

    /**
     * 获取父运行列表
     * 
     * 从当前运行向上遍历，收集所有父运行
     * 
     * @param run - 当前运行对象
     * @returns 父运行数组（从直接父到最顶层）
     * 
     * @example
     * // 假设运行层次结构为：Chain -> LLM -> Token
     * const parents = getParents(tokenRun)
     * console.log(parents)  // [llmRun, chainRun]
     */
    getParents(run: Run) {
        const parents: Run[] = []
        let currentRun = run
        while (currentRun.parent_run_id) {
            const parent = this.runMap.get(currentRun.parent_run_id)
            if (parent) {
                parents.push(parent)
                currentRun = parent
            } else {
                break
            }
        }
        return parents
    }

    /**
     * 获取面包屑导航字符串
     * 
     * 生成表示执行路径的字符串，格式为：
     * "execution_order:run_type:name > execution_order:run_type:name > ..."
     * 
     * @param run - 当前运行对象
     * @returns 面包屑字符串
     * 
     * @example
     * // 假设运行层次结构为：Chain(1) -> LLM(2) -> Token(3)
     * const crumbs = getBreadcrumbs(tokenRun)
     * console.log(crumbs)  // "1:chain:MyChain > 2:llm:OpenAI > 3:llm:Token"
     */
    getBreadcrumbs(run: Run) {
        const parents = this.getParents(run).reverse()
        const string = [...parents, run]
            .map((parent) => {
                const name = `${parent.execution_order}:${parent.run_type}:${parent.name}`
                return name
            })
            .join(' > ')
        return string
    }

    // logging methods

    /**
     * 处理 Chain 开始事件
     * 
     * @param run - 运行对象
     * 
     * @example
     * // 输出示例：
     * // [org-123]: [chain/start] [1:chain:MyChain] Entering Chain run with input: {"input":"Hello"}
     */
    onChainStart(run: Run) {
        const crumbs = this.getBreadcrumbs(run)
        this.logger.verbose(
            `[${this.orgId}]: [chain/start] [${crumbs}] Entering Chain run with input: ${tryJsonStringify(run.inputs, '[inputs]')}`
        )
    }

    /**
     * 处理 Chain 结束事件
     * 
     * @param run - 运行对象
     * 
     * @example
     * // 输出示例：
     * // [org-123]: [chain/end] [1:chain:MyChain] [1.45s] Exiting Chain run with output: {"output":"Hi there!"}
     */
    onChainEnd(run: Run) {
        const crumbs = this.getBreadcrumbs(run)
        this.logger.verbose(
            `[${this.orgId}]: [chain/end] [${crumbs}] [${elapsed(run)}] Exiting Chain run with output: ${tryJsonStringify(
                run.outputs,
                '[outputs]'
            )}`
        )
    }

    /**
     * 处理 Chain 错误事件
     * 
     * @param run - 运行对象
     * 
     * @example
     * // 输出示例：
     * // [org-123]: [chain/error] [1:chain:MyChain] [0.23s] Chain run errored with error: {"error":"API Error"}
     */
    onChainError(run: Run) {
        const crumbs = this.getBreadcrumbs(run)
        this.logger.verbose(
            `[${this.orgId}]: [chain/error] [${crumbs}] [${elapsed(run)}] Chain run errored with error: ${tryJsonStringify(
                run.error,
                '[error]'
            )}`
        )
    }

    /**
     * 处理 LLM 开始事件
     * 
     * @param run - 运行对象
     * 
     * @example
     * // 输出示例：
     * // [org-123]: [llm/start] [1:chain:MyChain > 2:llm:OpenAI] Entering LLM run with input: {"prompts":["Hello"]}
     */
    onLLMStart(run: Run) {
        const crumbs = this.getBreadcrumbs(run)
        const inputs = 'prompts' in run.inputs ? { prompts: (run.inputs.prompts as string[]).map((p) => p.trim()) } : run.inputs
        this.logger.verbose(`[${this.orgId}]: [llm/start] [${crumbs}] Entering LLM run with input: ${tryJsonStringify(inputs, '[inputs]')}`)
    }

    /**
     * 处理 LLM 结束事件
     * 
     * @param run - 运行对象
     * 
     * @example
     * // 输出示例：
     * // [org-123]: [llm/end] [1:chain:MyChain > 2:llm:OpenAI] [1.23s] Exiting LLM run with output: {"generations":[...]}
     */
    onLLMEnd(run: Run) {
        const crumbs = this.getBreadcrumbs(run)
        this.logger.verbose(
            `[${this.orgId}]: [llm/end] [${crumbs}] [${elapsed(run)}] Exiting LLM run with output: ${tryJsonStringify(
                run.outputs,
                '[response]'
            )}`
        )
    }

    /**
     * 处理 LLM 错误事件
     * 
     * @param run - 运行对象
     * 
     * @example
     * // 输出示例：
     * // [org-123]: [llm/error] [1:chain:MyChain > 2:llm:OpenAI] [0.12s] LLM run errored with error: {"error":"Rate limit exceeded"}
     */
    onLLMError(run: Run) {
        const crumbs = this.getBreadcrumbs(run)
        this.logger.verbose(
            `[${this.orgId}]: [llm/error] [${crumbs}] [${elapsed(run)}] LLM run errored with error: ${tryJsonStringify(
                run.error,
                '[error]'
            )}`
        )
    }

    /**
     * 处理 Tool 开始事件
     * 
     * @param run - 运行对象
     * 
     * @example
     * // 输出示例：
     * // [org-123]: [tool/start] [1:chain:MyChain > 3:tool:Calculator] Entering Tool run with input: "2 + 2"
     */
    onToolStart(run: Run) {
        const crumbs = this.getBreadcrumbs(run)
        this.logger.verbose(`[${this.orgId}]: [tool/start] [${crumbs}] Entering Tool run with input: "${run.inputs.input?.trim()}"`)
    }

    /**
     * 处理 Tool 结束事件
     * 
     * @param run - 运行对象
     * 
     * @example
     * // 输出示例：
     * // [org-123]: [tool/end] [1:chain:MyChain > 3:tool:Calculator] [0.05s] Exiting Tool run with output: "4"
     */
    onToolEnd(run: Run) {
        const crumbs = this.getBreadcrumbs(run)
        this.logger.verbose(
            `[${this.orgId}]: [tool/end] [${crumbs}] [${elapsed(run)}] Exiting Tool run with output: "${run.outputs?.output?.trim()}"`
        )
    }

    /**
     * 处理 Tool 错误事件
     * 
     * @param run - 运行对象
     * 
     * @example
     * // 输出示例：
     * // [org-123]: [tool/error] [1:chain:MyChain > 3:tool:Calculator] [0.02s] Tool run errored with error: {"error":"Invalid expression"}
     */
    onToolError(run: Run) {
        const crumbs = this.getBreadcrumbs(run)
        this.logger.verbose(
            `[${this.orgId}]: [tool/error] [${crumbs}] [${elapsed(run)}] Tool run errored with error: ${tryJsonStringify(
                run.error,
                '[error]'
            )}`
        )
    }

    /**
     * 处理 Agent 动作事件
     * 
     * @param run - 运行对象
     * 
     * @example
     * // 输出示例：
     * // [org-123]: [agent/action] [1:chain:MyChain > 4:agent:ReActAgent] Agent selected action: {"tool":"Calculator","toolInput":{"expression":"2 + 2"}}
     */
    onAgentAction(run: Run) {
        const agentRun = run as AgentRun
        const crumbs = this.getBreadcrumbs(run)
        this.logger.verbose(
            `[${this.orgId}]: [agent/action] [${crumbs}] Agent selected action: ${tryJsonStringify(
                agentRun.actions[agentRun.actions.length - 1],
                '[action]'
            )}`
        )
    }
}
