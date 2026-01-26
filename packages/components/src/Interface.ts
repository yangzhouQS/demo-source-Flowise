/**
 * Flowise 组件库核心接口定义模块
 * 
 * @module @flowise/components
 * @description 定义了 Flowise 组件系统的所有核心类型、接口和抽象类
 * 
 * 该模块负责：
 * - 定义节点（Node）的输入输出接口规范
 * - 定义内存（Memory）系统的抽象类和接口
 * - 定义多代理（Multi-Agent）系统的数据结构
 * - 定义服务器端事件流（SSE）接口
 * - 定义文档索引和检索相关的类型
 * 
 * @dependencies
 * - @langchain/core: LangChain 核心库（消息、提示词、向量存储、文档）
 * - langchain/memory: LangChain 内存模块（BufferMemory 等）
 * - ../nodes/moderation/Moderation: 内容审核模块
 * 
 * @usage
 * 该模块主要被以下模块使用：
 * - packages/components/src/handler.ts: 节点处理器
 * - packages/components/src/agents.ts: Agent 执行器
 * - packages/components/src/indexing.ts: 文档索引器
 * - packages/server: 服务器端实现
 */

import { BaseMessage } from '@langchain/core/messages'
import { BufferMemory, BufferWindowMemory, ConversationSummaryMemory, ConversationSummaryBufferMemory } from 'langchain/memory'
import { Moderation } from '../nodes/moderation/Moderation'

/**
 * 类型定义区域
 * Types
 */

/**
 * 节点参数类型枚举
 * 
 * 定义了节点配置参数支持的所有输入类型
 * 
 * @example
 * // 在节点配置中使用
 * {
 *   label: '模型名称',
 *   name: 'modelName',
 *   type: 'string'  // 使用 NodeParamsType
 * }
 */
export type NodeParamsType =
    | 'asyncOptions'      // 异步选项（动态加载）
    | 'asyncMultiOptions' // 异步多选项
    | 'options'           // 下拉选项
    | 'multiOptions'      // 多选下拉选项
    | 'datagrid'          // 数据网格（表格编辑器）
    | 'string'            // 文本输入
    | 'number'            // 数字输入
    | 'boolean'           // 布尔开关
    | 'password'          // 密码输入
    | 'json'              // JSON 编辑器
    | 'code'              // 代码编辑器
    | 'date'              // 日期选择器
    | 'file'              // 文件上传
    | 'folder'            // 文件夹选择
    | 'tabs'              // 标签页

/**
 * 通用基础类型
 * 
 * 定义了参数值支持的原始类型
 */
export type CommonType = string | number | boolean | undefined | null

/**
 * 消息类型枚举
 * 
 * 定义了对话消息的类型
 */
export type MessageType = 'apiMessage' | 'userMessage'

/**
 * 图像细节级别
 * 
 * 用于多模态模型中图像的详细程度
 * 
 * @example
 * // 在图像 URL 配置中使用
 * {
 *   type: 'image_url',
 *   image_url: {
 *     url: 'https://example.com/image.jpg',
 *     detail: 'high'  // 使用 ImageDetail
 *   }
 * }
 */
export type ImageDetail = 'auto' | 'low' | 'high'

/**
 * 其他接口定义区域
 * Others
 */

/**
 * 通用对象接口
 * 
 * 用于表示键值对集合，支持嵌套结构
 * 
 * @example
 * const config: ICommonObject = {
 *   apiKey: 'sk-xxx',
 *   model: {
 *     name: 'gpt-4',
 *     temperature: 0.7
 *   }
 * }
 */
export interface ICommonObject {
    [key: string]: any | CommonType | ICommonObject | CommonType[] | ICommonObject[]
}

/**
 * 变量接口
 * 
 * 用于表示工作流中的变量定义
 * 
 * @example
 * const variable: IVariable = {
 *   name: 'userName',
 *   value: 'John Doe',
 *   type: 'string'
 * }
 */
export interface IVariable {
    name: string      // 变量名
    value: string     // 变量值
    type: string      // 变量类型
}

/**
 * 数据库实体类型
 * 
 * 用于表示数据库中的任意实体记录
 * 
 * @example
 * const entity: IDatabaseEntity = {
 *   id: '123',
 *   name: 'Flowise',
 *   createdAt: new Date()
 * }
 */
export type IDatabaseEntity = {
    [key: string]: any
}

/**
 * 附件接口
 * 
 * 用于表示文件附件信息
 * 
 * @example
 * const attachment: IAttachment = {
 *   content: 'base64_encoded_content',
 *   contentType: 'image/png',
 *   size: 1024,
 *   filename: 'example.png'
 * }
 */
export interface IAttachment {
    content: string           // 附件内容（通常是 base64 编码）
    contentType: string       // 内容类型（MIME 类型）
    size?: number            // 文件大小（字节）
    filename?: string        // 文件名
}

/**
 * 节点选项值接口
 * 
 * 用于表示下拉选项的值
 * 
 * @example
 * const option: INodeOptionsValue = {
 *   label: 'GPT-4',
 *   name: 'gpt-4',
 *   description: 'OpenAI 最先进的模型',
 *   imageSrc: '/icons/openai.svg'
 * }
 */
export interface INodeOptionsValue {
    label: string            // 显示标签
    name: string            // 选项名称（实际值）
    description?: string    // 选项描述
    imageSrc?: string       // 选项图标
}

/**
 * 节点输出值接口
 * 
 * 用于表示节点的输出端口定义
 * 
 * @example
 * const output: INodeOutputsValue = {
 *   label: 'Output',
 *   name: 'output',
 *   baseClasses: ['BaseLanguageModel'],
 *   description: 'LLM 实例',
 *   hidden: false,
 *   isAnchor: true
 * }
 */
export interface INodeOutputsValue {
    label: string                // 输出标签
    name: string                // 输出名称
    baseClasses?: string[]      // 支持的基础类（用于类型检查）
    description?: string        // 输出描述
    hidden?: boolean            // 是否隐藏输出
    isAnchor?: boolean          // 是否为锚点（可连接其他节点）
}

/**
 * 节点参数接口
 * 
 * 定义了节点配置参数的完整结构
 * 
 * @example
 * const param: INodeParams = {
 *   label: 'API Key',
 *   name: 'apiKey',
 *   type: 'password',
 *   description: 'OpenAI API 密钥',
 *   optional: false,
 *   placeholder: 'sk-...'
 * }
 */
export interface INodeParams {
    label: string                                    // 参数标签
    name: string                                    // 参数名称
    type: NodeParamsType | string                   // 参数类型
    default?: CommonType | ICommonObject | ICommonObject[]  // 默认值
    description?: string                            // 参数描述
    warning?: string                               // 警告信息
    options?: Array<INodeOptionsValue>            // 下拉选项列表
    datagrid?: Array<ICommonObject>               // 数据网格数据
    credentialNames?: Array<string>               // 关联的凭据名称
    optional?: boolean | INodeDisplay             // 是否可选
    step?: number                                  // 数字步长
    rows?: number                                  // 文本域行数
    list?: boolean                                 // 是否为列表
    acceptVariable?: boolean                       // 是否接受变量引用
    acceptNodeOutputAsVariable?: boolean           // 是否接受节点输出作为变量
    placeholder?: string                           // 占位符文本
    fileType?: string                              // 文件类型限制
    additionalParams?: boolean                     // 是否有额外参数
    loadMethod?: string                            // 加载方法名称
    loadConfig?: boolean                           // 是否加载配置
    hidden?: boolean                               // 是否隐藏参数
    hideCodeExecute?: boolean                      // 是否隐藏代码执行按钮
    codeExample?: string                           // 代码示例
    hint?: Record<string, string>                 // 提示信息
    tabIdentifier?: string                         // 标签页标识符
    tabs?: Array<INodeParams>                      // 子标签页参数
    refresh?: boolean                              // 是否需要刷新
    freeSolo?: boolean                             // 是否允许自由输入
    loadPreviousNodes?: boolean                    // 是否加载前置节点
    array?: Array<INodeParams>                     // 数组参数
    show?: INodeDisplay                            // 显示条件
    hide?: INodeDisplay                            // 隐藏条件
    generateDocStoreDescription?: boolean          // 是否生成文档存储描述
    generateInstruction?: boolean                 // 是否生成指令
}

/**
 * 节点执行数据接口
 * 
 * 用于表示节点执行时的输入输出数据
 * 
 * @example
 * const execData: INodeExecutionData = {
 *   input: 'Hello, world!',
 *   config: { temperature: 0.7 },
 *   history: [...]
 * }
 */
export interface INodeExecutionData {
    [key: string]: CommonType | CommonType[] | ICommonObject | ICommonObject[]
}

/**
 * 节点显示条件接口
 * 
 * 用于控制节点或参数的显示/隐藏条件
 * 
 * @example
 * const display: INodeDisplay = {
 *   show: ['option1', 'option2'],  // 在这些选项下显示
 *   hide: ['option3']              // 在这些选项下隐藏
 * }
 */
export interface INodeDisplay {
    [key: string]: string[] | string | boolean | number | ICommonObject
}

/**
 * 节点属性接口
 * 
 * 定义了节点的基本属性信息
 * 
 * @example
 * const properties: INodeProperties = {
 *   label: 'OpenAI Chat Model',
 *   name: 'openAI',
 *   type: 'LLM',
 *   icon: 'openai.svg',
 *   version: 1.0,
 *   category: 'LLMs',
 *   baseClasses: ['BaseLanguageModel'],
 *   description: 'OpenAI GPT 模型'
 * }
 */
export interface INodeProperties {
    label: string              // 节点标签
    name: string              // 节点名称（唯一标识）
    type: string              // 节点类型
    icon: string              // 节点图标
    version: number           // 节点版本
    category: string          // 节点分类（TODO: 应使用枚举）
    baseClasses: string[]     // 支持的基础类（用于类型检查）
    tags?: string[]           // 节点标签
    description?: string      // 节点描述
    filePath?: string         // 节点文件路径
    badge?: string            // 节点徽章
    deprecateMessage?: string // 弃用消息
    hideOutput?: boolean      // 是否隐藏输出
    hideInput?: boolean       // 是否隐藏输入
    author?: string           // 作者信息
    documentation?: string    // 文档链接
    color?: string           // 节点颜色
    hint?: string            // 提示信息
    warning?: string         // 警告信息
}

/**
 * 节点接口
 * 
 * 扩展了节点属性，添加了节点的输入输出和方法定义
 * 
 * @example
 * const node: INode = {
 *   label: 'OpenAI',
 *   name: 'openAI',
 *   type: 'LLM',
 *   icon: 'openai.svg',
 *   version: 1.0,
 *   category: 'LLMs',
 *   baseClasses: ['BaseLanguageModel'],
 *   inputs: [...],
 *   output: [...],
 *   credential: {...},
 *   loadMethods: {...},
 *   vectorStoreMethods: {...},
 *   init: async (nodeData, input, options) => { ... },
 *   run: async (nodeData, input, options) => { ... }
 * }
 */
export interface INode extends INodeProperties {
    credential?: INodeParams                                        // 凭据配置
    inputs?: INodeParams[]                                         // 输入参数列表
    output?: INodeOutputsValue[]                                   // 输出端口列表
    loadMethods?: {                                                // 异步加载方法
        [key: string]: (nodeData: INodeData, options?: ICommonObject) => Promise<INodeOptionsValue[]>
    }
    vectorStoreMethods?: {                                          // 向量存储方法
        upsert: (nodeData: INodeData, options?: ICommonObject) => Promise<IndexingResult | void>
        search: (nodeData: INodeData, options?: ICommonObject) => Promise<any>
        delete: (nodeData: INodeData, ids: string[], options?: ICommonObject) => Promise<void>
    }
    init?(nodeData: INodeData, input: string, options?: ICommonObject): Promise<any>  // 初始化方法
    run?(nodeData: INodeData, input: string, options?: ICommonObject): Promise<string | ICommonObject>  // 执行方法
}

/**
 * 节点数据接口
 * 
 * 扩展了节点属性，添加了运行时数据
 * 
 * @example
 * const nodeData: INodeData = {
 *   id: 'node_123',
 *   label: 'OpenAI',
 *   name: 'openAI',
 *   type: 'LLM',
 *   icon: 'openai.svg',
 *   version: 1.0,
 *   category: 'LLMs',
 *   baseClasses: ['BaseLanguageModel'],
 *   inputs: { apiKey: 'sk-...', model: 'gpt-4' },
 *   outputs: { result: '...' },
 *   credential: 'cred_456',
 *   instance: new OpenAI(...),
 *   loadMethod: 'loadModels'
 * }
 */
export interface INodeData extends INodeProperties {
    id: string                      // 节点 ID
    inputs?: ICommonObject         // 输入值
    outputs?: ICommonObject        // 输出值
    credential?: string            // 凭据 ID
    instance?: any                 // 节点实例
    loadMethod?: string            // 加载方法名称
}

/**
 * 节点凭据接口
 * 
 * 定义了节点所需的凭据配置
 * 
 * @example
 * const credential: INodeCredential = {
 *   label: 'OpenAI API Key',
 *   name: 'openAIApiKey',
 *   description: '用于访问 OpenAI API 的密钥',
 *   inputs: [
 *     {
 *       label: 'API Key',
 *       name: 'apiKey',
 *       type: 'password'
 *     }
 *   ]
 * }
 */
export interface INodeCredential {
    label: string              // 凭据标签
    name: string              // 凭据名称
    description?: string      // 凭据描述
    inputs?: INodeParams[]    // 凭据输入参数
}

/**
 * 消息接口
 * 
 * 定义了对话消息的基本结构
 * 
 * @example
 * const message: IMessage = {
 *   message: 'Hello, how are you?',
 *   type: 'userMessage',
 *   role: 'userMessage',
 *   content: 'Hello, how are you?'
 * }
 */
export interface IMessage {
    message: string          // 消息内容
    type: MessageType        // 消息类型
    role?: MessageType      // 消息角色
    content?: string        // 消息详细内容
}

/**
 * 使用的工具接口
 * 
 * 用于记录 Agent 执行过程中使用的工具
 * 
 * @example
 * const usedTool: IUsedTool = {
 *   tool: 'Calculator',
 *   toolInput: { expression: '2 + 2' },
 *   toolOutput: '4',
 *   sourceDocuments: [...],
 *   error: undefined
 * }
 */
export interface IUsedTool {
    tool: string                        // 工具名称
    toolInput: object                  // 工具输入
    toolOutput: string | object        // 工具输出
    sourceDocuments?: ICommonObject[]  // 源文档（用于检索增强）
    error?: string                     // 错误信息
}

/**
 * 多代理节点接口
 * 
 * 用于表示多代理系统中的节点（Supervisor 或 Worker）
 * 
 * @example
 * const multiAgentNode: IMultiAgentNode = {
 *   node: { ... },
 *   name: 'supervisor_1',
 *   label: 'Supervisor',
 *   type: 'supervisor',
 *   llm: new ChatOpenAI(...),
 *   parentSupervisorName: undefined,
 *   workers: ['worker_1', 'worker_2'],
 *   workerPrompt: 'You are a helpful assistant.',
 *   workerInputVariables: ['input'],
 *   recursionLimit: 10,
 *   moderations: [...],
 *   multiModalMessageContent: [...],
 *   checkpointMemory: new MemorySaver()
 * }
 */
export interface IMultiAgentNode {
    node: any                                          // 节点实例
    name: string                                       // 节点名称
    label: string                                      // 节点标签
    type: 'supervisor' | 'worker'                     // 节点类型
    llm?: any                                          // LLM 实例
    parentSupervisorName?: string                     // 父级 Supervisor 名称
    workers?: string[]                                // Worker 列表
    workerPrompt?: string                              // Worker 提示词
    workerInputVariables?: string[]                    // Worker 输入变量
    recursionLimit?: number                           // 递归限制
    moderations?: Moderation[]                        // 内容审核器列表
    multiModalMessageContent?: MessageContentImageUrl[] // 多模态消息内容
    checkpointMemory?: any                             // 检查点内存
}

/**
 * 顺序代理类型枚举
 * 
 * 定义了顺序代理系统中支持的节点类型
 */
type SeqAgentType = 'agent' | 'condition' | 'end' | 'start' | 'tool' | 'state' | 'llm' | 'utilities'

/**
 * 对话历史选择类型
 * 
 * 定义了 Agent 可以选择的对话历史范围
 */
export type ConversationHistorySelection = 'user_question' | 'last_message' | 'all_messages' | 'empty'

/**
 * 顺序代理节点接口
 * 
 * 用于表示顺序代理系统中的节点
 * 
 * @example
 * const seqAgentNode: ISeqAgentNode = {
 *   id: 'agent_1',
 *   node: { ... },
 *   name: 'agent_1',
 *   label: 'Agent 1',
 *   type: 'agent',
 *   output: 'output',
 *   llm: new ChatOpenAI(...),
 *   startLLM: undefined,
 *   predecessorAgents: [],
 *   recursionLimit: 10,
 *   moderations: [...],
 *   multiModalMessageContent: [...],
 *   checkpointMemory: new MemorySaver(),
 *   agentInterruptToolNode: undefined,
 *   agentInterruptToolFunc: undefined
 * }
 */
export interface ISeqAgentNode {
    id: string                                          // 节点 ID
    node: any                                          // 节点实例
    name: string                                       // 节点名称
    label: string                                      // 节点标签
    type: SeqAgentType                                 // 节点类型
    output: string                                     // 输出
    llm?: any                                          // LLM 实例
    startLLM?: any                                     // 起始 LLM
    predecessorAgents?: ISeqAgentNode[]                // 前置代理节点
    recursionLimit?: number                           // 递归限制
    moderations?: Moderation[]                        // 内容审核器列表
    multiModalMessageContent?: MessageContentImageUrl[] // 多模态消息内容
    checkpointMemory?: any                             // 检查点内存
    agentInterruptToolNode?: any                       // 中断工具节点
    agentInterruptToolFunc?: any                       // 中断工具函数
}

/**
 * 团队状态接口
 * 
 * 用于表示多代理团队的状态
 * 
 * @example
 * const teamState: ITeamState = {
 *   messages: {
 *     value: (x, y) => [...x, ...y],
 *     default: () => []
 *   },
 *   team_members: ['agent1', 'agent2'],
 *   next: 'agent1',
 *   instructions: 'You are a helpful team.',
 *   summarization: 'Summary of the conversation'
 * }
 */
export interface ITeamState {
    messages: {
        value: (x: BaseMessage[], y: BaseMessage[]) => BaseMessage[]  // 消息合并函数
        default: () => BaseMessage[]                                  // 默认消息
    }
    team_members: string[]      // 团队成员列表
    next: string               // 下一个执行的 Agent
    instructions: string       // 团队指令
    summarization?: string     // 对话摘要
}

/**
 * 顺序代理状态接口
 * 
 * 用于表示顺序代理系统的状态
 */
export interface ISeqAgentsState {
    messages: {
        value: (x: BaseMessage[], y: BaseMessage[]) => BaseMessage[]  // 消息合并函数
        default: () => BaseMessage[]                                  // 默认消息
    }
}

/**
 * Agent 推理接口
 * 
 * 用于记录 Agent 的推理过程
 * 
 * @example
 * const reasoning: IAgentReasoning = {
 *   agentName: 'agent1',
 *   messages: ['I need to search for information'],
 *   next: 'agent2',
 *   instructions: 'Continue with the task',
 *   usedTools: [...],
 *   sourceDocuments: [...],
 *   state: { ... },
 *   nodeName: 'agent_1'
 * }
 */
export interface IAgentReasoning {
    agentName: string              // Agent 名称
    messages: string[]            // 推理消息
    next?: string                 // 下一个 Agent
    instructions?: string        // 指令
    usedTools?: IUsedTool[]       // 使用的工具
    sourceDocuments?: ICommonObject[]  // 源文档
    state?: ICommonObject         // 状态
    nodeName?: string             // 节点名称
}

/**
 * 动作接口
 * 
 * 用于表示 Agent 执行的动作
 * 
 * @example
 * const action: IAction = {
 *   id: 'action_1',
 *   elements: [
 *     { type: 'approve', label: 'Approve' },
 *     { type: 'reject', label: 'Reject' }
 *   ],
 *   mapping: {
 *     approve: 'node_1',
 *     reject: 'node_2',
 *     toolCalls: [...]
 *   }
 * }
 */
export interface IAction {
    id?: string                                           // 动作 ID
    elements?: Array<{ type: string; label: string }>   // 动作元素
    mapping?: { approve: string; reject: string; toolCalls: any[] }  // 动作映射
}

/**
 * 文件上传接口
 * 
 * 用于表示上传的文件信息
 * 
 * @example
 * const fileUpload: IFileUpload = {
 *   data: 'base64_encoded_data',
 *   type: 'image',
 *   name: 'example.jpg',
 *   mime: 'image/jpeg'
 * }
 */
export interface IFileUpload {
    data?: string    // 文件数据（base64）
    type: string     // 文件类型
    name: string     // 文件名
    mime: string     // MIME 类型
}

/**
 * 多模态选项接口
 * 
 * 用于表示多模态输入的选项
 * 
 * @example
 * const multiModalOption: IMultiModalOption = {
 *   image: { url: 'https://example.com/image.jpg', detail: 'high' },
 *   audio: { url: 'https://example.com/audio.mp3' }
 * }
 */
export interface IMultiModalOption {
    image?: Record<string, any>   // 图像选项
    audio?: Record<string, any>   // 音频选项
}

/**
 * 消息内容文本类型
 * 
 * 用于表示纯文本消息内容
 * 
 * @example
 * const textContent: MessageContentText = {
 *   type: 'text',
 *   text: 'Hello, world!'
 * }
 */
export type MessageContentText = {
    type: 'text'
    text: string
}

/**
 * 消息内容图像 URL 类型
 * 
 * 用于表示图像消息内容
 * 
 * @example
 * const imageContent: MessageContentImageUrl = {
 *   type: 'image_url',
 *   image_url: {
 *     url: 'https://example.com/image.jpg',
 *     detail: 'high'
 *   }
 * }
 */
export type MessageContentImageUrl = {
    type: 'image_url'
    image_url:
        | string
        | {
              url: string
              detail?: ImageDetail
          }
}

/**
 * 文档接口
 * 
 * 扩展了 LangChain 的 Document 类型，支持泛型元数据
 * 
 * @example
 * const document: IDocument<{ source: string; page: number }> = {
 *   pageContent: 'Document content...',
 *   metadata: {
 *     source: 'example.pdf',
 *     page: 1
 *   }
 * }
 */
export interface IDocument<Metadata extends Record<string, any> = Record<string, any>> {
    pageContent: string      // 文档内容
    metadata: Metadata       // 元数据
}

/**
 * 类定义区域
 * Classes
 */

import { PromptTemplate as LangchainPromptTemplate, PromptTemplateInput } from '@langchain/core/prompts'
import { VectorStore } from '@langchain/core/vectorstores'
import { Document } from '@langchain/core/documents'

/**
 * 提示词模板类
 * 
 * 扩展了 LangChain 的 PromptTemplate，添加了 promptValues 属性
 * 用于存储提示词的变量值
 * 
 * @example
 * const template = new PromptTemplate({
 *   template: 'Hello {name}!',
 *   inputVariables: ['name']
 * })
 * template.promptValues = { name: 'World' }
 * const prompt = await template.format(template.promptValues)
 */
export class PromptTemplate extends LangchainPromptTemplate {
    promptValues: ICommonObject  // 提示词变量值

    constructor(input: PromptTemplateInput) {
        super(input)
    }
}

/**
 * 提示词检索器输入接口
 * 
 * 定义了提示词检索器的配置
 */
export interface PromptRetrieverInput {
    name: string           // 检索器名称
    description: string   // 检索器描述
    systemMessage: string // 系统消息
}

/**
 * 固定模板
 * 
 * 用于提示词检索器的固定后缀模板
 */
const fixedTemplate = `Here is a question:
{input}
`

/**
 * 提示词检索器类
 * 
 * 用于检索提示词模板
 * 
 * @example
 * const retriever = new PromptRetriever({
 *   name: 'question_retriever',
 *   description: 'Retrieves questions',
 *   systemMessage: 'You are a helpful assistant.'
 * })
 */
export class PromptRetriever {
    name: string           // 检索器名称
    description: string   // 检索器描述
    systemMessage: string // 系统消息（包含固定模板）

    constructor(fields: PromptRetrieverInput) {
        this.name = fields.name
        this.description = fields.description
        this.systemMessage = `${fields.systemMessage}\n${fixedTemplate}`
    }
}

/**
 * 向量存储检索器输入接口
 * 
 * 定义了向量存储检索器的配置
 */
export interface VectorStoreRetrieverInput {
    name: string         // 检索器名称
    description: string // 检索器描述
    vectorStore: VectorStore  // 向量存储实例
}

/**
 * 向量存储检索器类
 * 
 * 用于基于向量存储的检索
 * 
 * @example
 * const retriever = new VectorStoreRetriever({
 *   name: 'document_retriever',
 *   description: 'Retrieves documents',
 *   vectorStore: new PineconeStore(...)
 * })
 */
export class VectorStoreRetriever {
    name: string         // 检索器名称
    description: string // 检索器描述
    vectorStore: VectorStore  // 向量存储实例

    constructor(fields: VectorStoreRetrieverInput) {
        this.name = fields.name
        this.description = fields.description
        this.vectorStore = fields.vectorStore
    }
}

/**
 * 实现内存的抽象类和接口
 * Implement abstract classes and interface for memory
 */

/**
 * 内存方法接口
 * 
 * 定义了 Flowise 内存系统必须实现的方法
 * 
 * @example
 * class MyMemory extends BufferMemory implements MemoryMethods {
 *   async getChatMessages(overrideSessionId, returnBaseMessages, prependMessages) {
 *     // 实现获取消息的逻辑
 *   }
 *   async addChatMessages(msgArray, overrideSessionId) {
 *     // 实现添加消息的逻辑
 *   }
 *   async clearChatMessages(overrideSessionId) {
 *     // 实现清除消息的逻辑
 *   }
 * }
 */
export interface MemoryMethods {
    /**
     * 获取聊天消息
     * 
     * @param overrideSessionId - 覆盖的会话 ID
     * @param returnBaseMessages - 是否返回 BaseMessage 类型
     * @param prependMessages - 要前置的消息
     * @returns 消息数组
     */
    getChatMessages(
        overrideSessionId?: string,
        returnBaseMessages?: boolean,
        prependMessages?: IMessage[]
    ): Promise<IMessage[] | BaseMessage[]>
    
    /**
     * 添加聊天消息
     * 
     * @param msgArray - 要添加的消息数组
     * @param overrideSessionId - 覆盖的会话 ID
     */
    addChatMessages(msgArray: { text: string; type: MessageType }[], overrideSessionId?: string): Promise<void>
    
    /**
     * 清除聊天消息
     * 
     * @param overrideSessionId - 覆盖的会话 ID
     */
    clearChatMessages(overrideSessionId?: string): Promise<void>
}

/**
 * Flowise 缓冲内存抽象类
 * 
 * 扩展了 LangChain 的 BufferMemory，实现了 Flowise 的内存方法
 * 
 * @example
 * class CustomBufferMemory extends FlowiseMemory {
 *   async getChatMessages(overrideSessionId, returnBaseMessages, prependMessages) {
 *     // 自定义实现
 *   }
 *   async addChatMessages(msgArray, overrideSessionId) {
 *     // 自定义实现
 *   }
 *   async clearChatMessages(overrideSessionId) {
 *     // 自定义实现
 *   }
 * }
 */
export abstract class FlowiseMemory extends BufferMemory implements MemoryMethods {
    abstract getChatMessages(
        overrideSessionId?: string,
        returnBaseMessages?: boolean,
        prependMessages?: IMessage[]
    ): Promise<IMessage[] | BaseMessage[]>
    abstract addChatMessages(msgArray: { text: string; type: MessageType }[], overrideSessionId?: string): Promise<void>
    abstract clearChatMessages(overrideSessionId?: string): Promise<void>
}

/**
 * Flowise 窗口内存抽象类
 * 
 * 扩展了 LangChain 的 BufferWindowMemory，实现了 Flowise 的内存方法
 * 只保留最近 N 条消息
 * 
 * @example
 * class CustomWindowMemory extends FlowiseWindowMemory {
 *   async getChatMessages(overrideSessionId, returnBaseMessages, prependMessages) {
 *     // 自定义实现
 *   }
 *   async addChatMessages(msgArray, overrideSessionId) {
 *     // 自定义实现
 *   }
 *   async clearChatMessages(overrideSessionId) {
 *     // 自定义实现
 *   }
 * }
 */
export abstract class FlowiseWindowMemory extends BufferWindowMemory implements MemoryMethods {
    abstract getChatMessages(
        overrideSessionId?: string,
        returnBaseMessages?: boolean,
        prependMessages?: IMessage[]
    ): Promise<IMessage[] | BaseMessage[]>
    abstract addChatMessages(msgArray: { text: string; type: MessageType }[], overrideSessionId?: string): Promise<void>
    abstract clearChatMessages(overrideSessionId?: string): Promise<void>
}

/**
 * Flowise 摘要内存抽象类
 * 
 * 扩展了 LangChain 的 ConversationSummaryMemory，实现了 Flowise 的内存方法
 * 将对话历史总结为摘要
 * 
 * @example
 * class CustomSummaryMemory extends FlowiseSummaryMemory {
 *   async getChatMessages(overrideSessionId, returnBaseMessages, prependMessages) {
 *     // 自定义实现
 *   }
 *   async addChatMessages(msgArray, overrideSessionId) {
 *     // 自定义实现
 *   }
 *   async clearChatMessages(overrideSessionId) {
 *     // 自定义实现
 *   }
 * }
 */
export abstract class FlowiseSummaryMemory extends ConversationSummaryMemory implements MemoryMethods {
    abstract getChatMessages(
        overrideSessionId?: string,
        returnBaseMessages?: boolean,
        prependMessages?: IMessage[]
    ): Promise<IMessage[] | BaseMessage[]>
    abstract addChatMessages(msgArray: { text: string; type: MessageType }[], overrideSessionId?: string): Promise<void>
    abstract clearChatMessages(overrideSessionId?: string): Promise<void>
}

/**
 * Flowise 摘要缓冲内存抽象类
 * 
 * 扩展了 LangChain 的 ConversationSummaryBufferMemory，实现了 Flowise 的内存方法
 * 结合了摘要和缓冲两种方式
 * 
 * @example
 * class CustomSummaryBufferMemory extends FlowiseSummaryBufferMemory {
 *   async getChatMessages(overrideSessionId, returnBaseMessages, prependMessages) {
 *     // 自定义实现
 *   }
 *   async addChatMessages(msgArray, overrideSessionId) {
 *     // 自定义实现
 *   }
 *   async clearChatMessages(overrideSessionId) {
 *     // 自定义实现
 *   }
 * }
 */
export abstract class FlowiseSummaryBufferMemory extends ConversationSummaryBufferMemory implements MemoryMethods {
    abstract getChatMessages(
        overrideSessionId?: string,
        returnBaseMessages?: boolean,
        prependMessages?: IMessage[]
    ): Promise<IMessage[] | BaseMessage[]>
    abstract addChatMessages(msgArray: { text: string; type: MessageType }[], overrideSessionId?: string): Promise<void>
    abstract clearChatMessages(overrideSessionId?: string): Promise<void>
}

/**
 * 索引结果类型
 * 
 * 用于表示文档索引操作的结果
 * 
 * @example
 * const result: IndexingResult = {
 *   numAdded: 10,
 *   numDeleted: 2,
 *   numUpdated: 3,
 *   numSkipped: 5,
 *   totalKeys: 20,
 *   addedDocs: [...]
 * }
 */
export type IndexingResult = {
    numAdded: number          // 添加的文档数
    numDeleted: number        // 删除的文档数
    numUpdated: number        // 更新的文档数
    numSkipped: number        // 跳过的文档数
    totalKeys: number         // 总键数
    addedDocs: Document[]     // 添加的文档列表
}

/**
 * 视觉聊天模型接口
 * 
 * 定义了支持视觉输入的聊天模型接口
 * 
 * @example
 * const visionModel: IVisionChatModal = {
 *   id: 'gpt-4-vision',
 *   configuredModel: 'gpt-4-vision-preview',
 *   multiModalOption: { image: { url: '...', detail: 'high' } },
 *   configuredMaxToken: 4096,
 *   setVisionModel() { /* 切换到视觉模型 */ },
 *   revertToOriginalModel() { /* 恢复原始模型 */ },
 *   setMultiModalOption(option) { /* 设置多模态选项 */ }
 * }
 */
export interface IVisionChatModal {
    id: string                                      // 模型 ID
    configuredModel: string                        // 配置的模型
    multiModalOption: IMultiModalOption           // 多模态选项
    configuredMaxToken?: number                   // 配置的最大 Token 数
    setVisionModel(): void                         // 设置视觉模型
    revertToOriginalModel(): void                  // 恢复原始模型
    setMultiModalOption(multiModalOption: IMultiModalOption): void  // 设置多模态选项
}

/**
 * 带有消息的状态接口
 * 
 * 用于表示包含消息的状态对象
 * 
 * @example
 * const state: IStateWithMessages = {
 *   messages: [...],
 *   input: 'Hello',
 *   output: 'World'
 * }
 */
export interface IStateWithMessages extends ICommonObject {
    messages: BaseMessage[]  // 消息列表
    [key: string]: any       // 其他状态属性
}

/**
 * 导出评估相关接口
 */
export * from './Interface.Evaluation'

/**
 * 服务器端事件流接口
 * 
 * 定义了服务器端事件（SSE）的流式接口
 * 用于实时推送执行过程中的各种事件
 * 
 * @example
 * class MyStreamer implements IServerSideEventStreamer {
 *   streamStartEvent(chatId, data) {
 *     // 发送开始事件
 *   }
 *   streamTokenEvent(chatId, token) {
 *     // 发送 Token 事件
 *   }
 *   streamEndEvent(chatId) {
 *     // 发送结束事件
 *   }
 *   // ... 其他事件方法
 * }
 */
export interface IServerSideEventStreamer {
    /**
     * 发送流开始事件
     * @param chatId - 聊天 ID
     * @param data - 事件数据
     */
    streamStartEvent(chatId: string, data: any): void
    
    /**
     * 发送流 Token 事件
     * @param chatId - 聊天 ID
     * @param data - Token 数据
     */
    streamTokenEvent(chatId: string, data: string): void
    
    /**
     * 发送自定义事件
     * @param chatId - 聊天 ID
     * @param eventType - 事件类型
     * @param data - 事件数据
     */
    streamCustomEvent(chatId: string, eventType: string, data: any): void
    
    /**
     * 发送源文档事件
     * @param chatId - 聊天 ID
     * @param data - 源文档数据
     */
    streamSourceDocumentsEvent(chatId: string, data: any): void
    
    /**
     * 发送已使用的工具事件
     * @param chatId - 聊天 ID
     * @param data - 工具数据
     */
    streamUsedToolsEvent(chatId: string, data: any): void
    
    /**
     * 发送已调用的工具事件
     * @param chatId - 聊天 ID
     * @param data - 工具调用数据
     */
    streamCalledToolsEvent(chatId: string, data: any): void
    
    /**
     * 发送文件标注事件
     * @param chatId - 聊天 ID
     * @param data - 文件标注数据
     */
    streamFileAnnotationsEvent(chatId: string, data: any): void
    
    /**
     * 发送工具事件
     * @param chatId - 聊天 ID
     * @param data - 工具数据
     */
    streamToolEvent(chatId: string, data: any): void
    
    /**
     * 发送 Agent 推理事件
     * @param chatId - 聊天 ID
     * @param data - 推理数据
     */
    streamAgentReasoningEvent(chatId: string, data: any): void
    
    /**
     * 发送 Agent Flow 执行数据事件
     * @param chatId - 聊天 ID
     * @param data - 执行数据
     */
    streamAgentFlowExecutedDataEvent(chatId: string, data: any): void
    
    /**
     * 发送 Agent Flow 事件
     * @param chatId - 聊天 ID
     * @param data - Flow 数据
     */
    streamAgentFlowEvent(chatId: string, data: any): void
    
    /**
     * 发送下一个 Agent 事件
     * @param chatId - 聊天 ID
     * @param data - Agent 数据
     */
    streamNextAgentEvent(chatId: string, data: any): void
    
    /**
     * 发送下一个 Agent Flow 事件
     * @param chatId - 聊天 ID
     * @param data - Flow 数据
     */
    streamNextAgentFlowEvent(chatId: string, data: any): void
    
    /**
     * 发送动作事件
     * @param chatId - 聊天 ID
     * @param data - 动作数据
     */
    streamActionEvent(chatId: string, data: any): void
    
    /**
     * 发送工件事件
     * @param chatId - 聊天 ID
     * @param data - 工件数据
     */
    streamArtifactsEvent(chatId: string, data: any): void
    
    /**
     * 发送中止事件
     * @param chatId - 聊天 ID
     */
    streamAbortEvent(chatId: string): void
    
    /**
     * 发送流结束事件
     * @param chatId - 聊天 ID
     */
    streamEndEvent(chatId: string): void
    
    /**
     * 发送使用量元数据事件
     * @param chatId - 聊天 ID
     * @param data - 元数据
     */
    streamUsageMetadataEvent(chatId: string, data: any): void
    
    /**
     * 发送 TTS 开始事件
     * @param chatId - 聊天 ID
     * @param chatMessageId - 聊天消息 ID
     * @param format - 音频格式
     */
    streamTTSStartEvent(chatId: string, chatMessageId: string, format: string): void
    
    /**
     * 发送 TTS 数据事件
     * @param chatId - 聊天 ID
     * @param chatMessageId - 聊天消息 ID
     * @param audioChunk - 音频数据块
     */
    streamTTSDataEvent(chatId: string, chatMessageId: string, audioChunk: string): void
    
    /**
     * 发送 TTS 结束事件
     * @param chatId - 聊天 ID
     * @param chatMessageId - 聊天消息 ID
     */
    streamTTSEndEvent(chatId: string, chatMessageId: string): void
}

/**
 * 后续提示词提供者枚举
 * 
 * 定义了支持生成后续提示词的 LLM 提供者
 * 
 * @example
 * const provider = FollowUpPromptProvider.OPENAI
 */
export enum FollowUpPromptProvider {
    ANTHROPIC = 'chatAnthropic',           // Anthropic Claude
    AZURE_OPENAI = 'azureChatOpenAI',      // Azure OpenAI
    GOOGLE_GENAI = 'chatGoogleGenerativeAI', // Google Gemini
    MISTRALAI = 'chatMistralAI',           // Mistral AI
    OPENAI = 'chatOpenAI',                 // OpenAI
    GROQ = 'groqChat',                     // Groq
    OLLAMA = 'ollama'                      // Ollama
}

/**
 * 后续提示词提供者配置类型
 * 
 * 定义了每个提供者的配置结构
 * 
 * @example
 * const config: FollowUpPromptProviderConfig = {
 *   [FollowUpPromptProvider.OPENAI]: {
 *     credentialId: 'cred_123',
 *     modelName: 'gpt-4',
 *     baseUrl: 'https://api.openai.com/v1',
 *     prompt: 'Generate a follow-up question',
 *     temperature: '0.7'
 *   },
 *   // ... 其他提供者配置
 * }
 */
export type FollowUpPromptProviderConfig = {
    [key in FollowUpPromptProvider]: {
        credentialId: string   // 凭据 ID
        modelName: string     // 模型名称
        baseUrl: string       // API 基础 URL
        prompt: string        // 提示词模板
        temperature: string   // 温度参数
    }
}

/**
 * 后续提示词配置类型
 * 
 * 定义了完整的后续提示词配置
 * 
 * @example
 * const followUpConfig: FollowUpPromptConfig = {
 *   status: true,
 *   selectedProvider: FollowUpPromptProvider.OPENAI,
 *   [FollowUpPromptProvider.OPENAI]: {
 *     credentialId: 'cred_123',
 *     modelName: 'gpt-4',
 *     baseUrl: 'https://api.openai.com/v1',
 *     prompt: 'Generate a follow-up question',
 *     temperature: '0.7'
 *   },
 *   // ... 其他提供者配置
 * }
 */
export type FollowUpPromptConfig = {
    status: boolean                                   // 是否启用
    selectedProvider: FollowUpPromptProvider          // 选中的提供者
} & FollowUpPromptProviderConfig

/**
 * 条件接口
 * 
 * 用于表示条件判断
 * 
 * @example
 * const condition: ICondition = {
 *   type: 'string',
 *   value1: 'hello',
 *   operation: 'equals',
 *   value2: 'hello',
 *   isFulfilled: true
 * }
 */
export interface ICondition {
    type: string            // 值类型
    value1: CommonType     // 第一个值
    operation: string     // 操作符（equals, contains, greaterThan 等）
    value2: CommonType     // 第二个值
    isFulfilled?: boolean  // 是否满足条件
}

/**
 * 人工输入接口
 * 
 * 用于表示需要人工确认的输入
 * 
 * @example
 * const humanInput: IHumanInput = {
 *   type: 'proceed',
 *   startNodeId: 'node_123',
 *   feedback: 'Looks good!'
 * }
 */
export interface IHumanInput {
    type: 'proceed' | 'reject'  // 输入类型：继续或拒绝
    startNodeId: string          // 起始节点 ID
    feedback?: string           // 反馈信息
}
