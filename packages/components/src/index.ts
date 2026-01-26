/**
 * Flowise Components 核心模块入口文件
 * 
 * @module flowise-components
 * @description 导出所有核心组件、工具函数和接口定义
 * @version 3.0.12
 * 
 * 该模块是 Flowise 项目的核心组件库，提供：
 * 1. 所有节点类型和接口定义
 * 2. Agent 执行器和处理逻辑
 * 3. 文档索引功能
 * 4. 通用工具函数
 * 5. 回调和追踪处理器
 * 6. 语音转文本/文本转语音功能
 * 7. HTTP 安全处理
 * 8. 后续提示词生成
 * 9. Agent Flow v2 生成器
 * 10. 验证器
 * 11. 评估运行器
 * 
 * @dependencies
 * - dotenv: 环境变量加载
 * - LangChain 生态: @langchain/core, @langchain/community, langchain
 * - LLM 提供商: OpenAI, Anthropic, Google, Cohere 等
 * - 向量数据库: Pinecone, Qdrant, Weaviate 等
 * - 监控追踪: LangSmith, LangFuse, Lunary, LangWatch 等
 * - 工具库: axios, cheerio, pdf-parse 等
 * 
 * @usage
 * 该模块被 server 和其他模块导入使用
 * 所有导出的内容都可以通过以下方式导入：
 * import { INode, INodeData, AgentExecutor } from 'flowise-components'
 * import { getBaseClasses, getCredentialData } from 'flowise-components'
 */

import dotenv from 'dotenv'
import path from 'path'

/**
 * 加载环境变量
 * 
 * @description 从项目根目录加载 .env 文件
 * @path 相对于当前模块的 .env 文件路径
 * @override true - 覆盖已存在的环境变量
 */
const envPath = path.join(__dirname, '..', '..', '.env')
dotenv.config({ path: envPath, override: true })

/**
 * 导出所有核心接口和类型定义
 * 
 * @exports
 * - INode, INodeData: 节点接口和数据结构
 * - ICommonObject: 通用对象类型
 * - INodeParams: 节点参数定义
 * - INodeProperties: 节点属性
 * - IMessage: 消息接口
 * - IFileUpload: 文件上传接口
 * - IAction: 操作接口
 * - IHumanInput: 人工输入接口
 * - IAgentReasoning: Agent 推理接口
 * - IServerSideEventStreamer: SSE 流事件接口
 * - FlowiseMemory, FlowiseWindowMemory: 记忆类
 * - PromptTemplate, PromptRetriever: 提示词模板
 * - VectorStoreRetriever: 向量存储检索器
 * - IndexingResult: 索引结果
 * - IVisionChatModal: 视觉聊天模型接口
 * - IStateWithMessages: 带消息的状态接口
 * - ICondition: 条件接口
 * - FollowUpPromptProvider, FollowUpPromptConfig: 后续提示词配置
 */
export * from './Interface'

/**
 * 导出所有通用工具函数
 * 
 * @exports
 * - getBaseClasses: 获取类的基类列表
 * - serializeQueryParams: 序列化查询参数
 * - handleErrorMessage: 处理错误消息
 * - getNodeModulesPackagePath: 获取 node_modules 包路径
 * - getInputVariables: 获取输入变量
 * - transformBracesWithColon: 转换带冒号的花括号
 * - getAvailableURLs: 获取可用的 URL
 * - webCrawl: 网页爬虫
 * - xmlScrape: XML 抓取
 * - getEnvironmentVariable: 获取环境变量
 * - getEncryptionKeyPath: 获取加密密钥路径
 * - getCredentialData: 获取凭证数据
 * - getCredentialParam: 获取凭证参数
 * - handleEscapeCharacters: 处理转义字符
 * - getUserHome: 获取用户主目录
 * - mapChatMessageToBaseMessage: 映射聊天消息到 BaseMessage
 * - convertChatHistoryToText: 转换聊天历史到文本
 * - serializeChatHistory: 序列化聊天历史
 * - convertSchemaToZod: 转换 schema 到 Zod
 * - flattenObject: 展平对象
 * - convertBaseMessagetoIMessage: 转换 BaseMessage 到 IMessage
 * - convertMultiOptionsToStringArray: 转换多选项到字符串数组
 * - getVars: 获取变量
 * - prepareSandboxVars: 准备沙箱变量
 * - getVersion: 获取版本号
 * - mapExtToInputField: 映射扩展名到输入字段
 * - mapMimeTypeToInputField: 映射 MIME 类型到输入字段
 * - mapMimeTypeToExt: 映射 MIME 类型到扩展名
 * - stripHTMLFromToolInput: 从工具输入中移除 HTML
 * - executeJavaScriptCode: 执行 JavaScript 代码
 * - createCodeExecutionSandbox: 创建代码执行沙箱
 * - processTemplateVariables: 处理模板变量
 * - parseJsonBody: 解析 JSON 主体
 * - parseWithTypeConversion: 带类型转换的解析
 * - configureStructuredOutput: 配置结构化输出
 * - createZodSchemaFromJSON: 从 JSON 创建 Zod schema
 * - refreshOAuth2Token: 刷新 OAuth2 令牌
 * - removeInvalidImageMarkdown: 移除无效的图片 Markdown
 * - extractOutputFromArray: 从数组中提取输出
 * - resolveFlowObjValue: 解析流程对象值
 * - handleDocumentLoaderOutput: 处理文档加载器输出
 * - parseDocumentLoaderMetadata: 解析文档加载器元数据
 * - handleDocumentLoaderMetadata: 处理文档加载器元数据
 * - handleDocumentLoaderDocuments: 处理文档加载器文档
 * - normalizeSpecialChars: 规范化特殊字符
 * - normalizeKeysRecursively: 递归规范化键
 * - defaultChain: 获取第一个非假值
 * - handleEscapesJSONParse: 处理转义的 JSON 解析
 * - iterateEscapesJSONParse: 迭代处理转义的 JSON 解析
 * - handleEscapeCharacters: 处理转义字符
 */
export * from './utils'

/**
 * 导出语音转文本功能
 * 
 * @exports
 * - speechToText: 将语音转换为文本
 * 
 * @dependencies
 * - AssemblyAI: 语音识别服务
 * 
 * @usage
 * 用于处理音频输入并转换为文本格式
 */
export * from './speechToText'

/**
 * 导出文本转语音功能
 * 
 * @exports
 * - textToSpeech: 将文本转换为语音
 * 
 * @dependencies
 * - ElevenLabs: 文本转语音服务
 * 
 * @usage
 * 用于生成音频响应
 */
export * from './textToSpeech'

/**
 * 导出存储工具函数
 * 
 * @exports
 * - getFileFromStorage: 从存储获取文件
 * - deleteFileFromStorage: 从存储删除文件
 * - saveFileToStorage: 保存文件到存储
 * - getUploadsConfig: 获取上传配置
 * 
 * @dependencies
 * - AWS S3: 云存储
 * - 本地文件系统
 * 
 * @usage
 * 用于管理文件上传和存储
 */
export * from './storageUtils'

/**
 * 导出回调和追踪处理器
 * 
 * @exports
 * - ConsoleCallbackHandler: 控制台回调处理器
 * - CustomChainHandler: 自定义链处理器（用于流式输出）
 * - ExtendedLunaryHandler: 扩展的 Lunary 处理器
 * - CustomStreamingHandler: 自定义流式处理器
 * - AnalyticHandler: 分析处理器（用于多种追踪平台）
 * - additionalCallbacks: 获取额外的回调函数
 * - getArizeTracer: 获取 Arize 追踪器
 * - getPhoenixTracer: 获取 Phoenix 追踪器
 * - getOpikTracer: 获取 Opik 追踪器
 * 
 * @dependencies
 * - LangSmith: LangChain 追踪
 * - LangFuse: LangFuse 追踪
 * - Lunary: Lunary 追踪
 * - LangWatch: LangWatch 追踪
 * - Arize AI: Arize 追踪
 * - Phoenix: Phoenix 追踪
 * - Opik: Opik 追踪
 * - OpenTelemetry: OpenTelemetry 追踪
 * 
 * @usage
 * 用于监控和调试 AI 应用执行过程
 * 支持 Chain、LLM、Tool 等事件的追踪
 */
export * from './handler'

/**
 * 导出评估运行器
 * 
 * @exports
 * - EvaluationRunner: 评估运行器
 * - EvaluationRunnerLlama: LlamaIndex 评估运行器
 * 
 * @dependencies
 * - LangChain: 评估框架
 * 
 * @usage
 * 用于评估 AI 应用的性能和质量
 */
export * from '../evaluation/EvaluationRunner'

/**
 * 导出后续提示词功能
 * 
 * @exports
 * - generateFollowUpPrompts: 生成后续提示词
 * 
 * @dependencies
 * - 多个 LLM 提供商
 * 
 * @usage
 * 自动生成与对话相关的后续问题
 */
export * from './followUpPrompts'

/**
 * 导出验证器
 * 
 * @exports
 * - validateChain: 验证链配置
 * - validateNode: 验证节点配置
 * - validateTool: 验证工具配置
 * 
 * @dependencies
 * - Zod: 数据验证库
 * 
 * @usage
 * 用于验证用户输入和配置的正确性
 */
export * from './validator'

/**
 * 导出 Agent Flow v2 生成器
 * 
 * @exports
 * - generateAgentFlowV2: 生成 Agent Flow v2
 * 
 * @dependencies
 * - LangChain: Agent 框架
 * 
 * @usage
 * 用于生成顺序 Agent 工作流
 */
export * from './agentflowv2Generator'

/**
 * 导出 HTTP 安全处理
 * 
 * @exports
 * - secureFetch: 安全的 HTTP 请求
 * - checkDenyList: 检查拒绝列表
 * - secureAxiosRequest: 安全的 Axios 请求
 * 
 * @dependencies
 * - Node.js 内置 fetch
 * - Axios: HTTP 客户端
 * 
 * @usage
 * 用于防止 SSRF 和其他安全漏洞
 */
export * from './httpSecurity'
