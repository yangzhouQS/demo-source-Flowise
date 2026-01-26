# Flowise 项目架构设计文档

## 项目概述

Flowise 是一个基于 LangChain 的拖拽式 AI 工作流构建平台，允许用户通过可视化界面创建、部署和管理 AI 应用。

## 项目结构

```
flowise/
├── packages/
│   ├── api-documentation/    # API 文档服务
│   ├── components/           # 核心组件库
│   ├── server/              # 后端服务器
│   └── ui/                  # 前端用户界面
├── Dockerfile
├── docker/
├── i18n/
├── images/
├── metrics/
└── package.json
```

## 核心模块详解

### 1. api-documentation (API 文档模块)

**职责**: 提供 Swagger UI 自动生成的 API 文档

**关键文件**:
- `src/index.ts` - Express 服务器入口，托管 Swagger UI
- `src/configs/swagger.config.ts` - Swagger 配置

**依赖**:
- `swagger-jsdoc` - 从 JSDoc 注释生成 OpenAPI 规范
- `swagger-ui-express` - Swagger UI 中间件

**端口**: 6655

---

### 2. components (核心组件库)

**职责**: 提供所有可用的 AI 节点、工具、向量存储、LLM 集成等

**目录结构**:
```
components/
├── nodes/                  # 各类节点实现
│   ├── agents/             # Agent 节点
│   ├── cache/              # 缓存节点 (Redis 等)
│   ├── chains/             # LangChain 链节点
│   ├── chatmodels/         # 聊天模型节点 (OpenAI, Anthropic 等)
│   ├── documentloaders/    # 文档加载器 (PDF, CSV, Web 等)
│   ├── embeddings/          # 嵌入模型节点
│   ├── engine/             # LlamaIndex 引擎节点
│   ├── graphs/             # 图数据库节点 (Neo4j)
│   ├── llms/               # LLM 节点
│   ├── memory/             # 记忆节点 (Buffer, Summary 等)
│   ├── moderation/         # 内容审核节点
│   ├── multiagents/        # 多智能体节点
│   ├── outputparsers/      # 输出解析器节点
│   ├── prompts/            # 提示词模板节点
│   ├── retrievers/         # 检索器节点
│   ├── sequentialagents/   # 顺序智能体节点
│   ├── speechtotext/      # 语音转文本节点
│   ├── textsplitters/      # 文本分割器节点
│   ├── tools/              # 工具节点 (搜索、计算器等)
│   ├── utilities/          # 实用工具节点
│   └── vectorstores/       # 向量存储节点 (Pinecone, Qdrant 等)
├── credentials/            # 凭证定义
├── evaluation/             # 评估功能
└── src/                   # 核心工具函数
    ├── Interface.ts           # 类型定义
    ├── Interface.Evaluation.ts # 评估接口
    ├── agents.ts            # Agent 执行器
    ├── handler.ts           # 回调和追踪处理器
    ├── indexing.ts          # 文档索引
    ├── utils.ts             # 通用工具函数
    ├── modelLoader.ts       # 模型加载器
    ├── validator.ts         # 验证器
    ├── speechToText.ts      # 语音转文本
    ├── textToSpeech.ts      # 文本转语音
    ├── storageUtils.ts      # 存储工具
    ├── httpSecurity.ts      # HTTP 安全
    ├── secureZodParser.ts  # 安全解析器
    ├── followUpPrompts.ts  # 后续提示词
    ├── agentflowv2Generator.ts # Agent Flow v2 生成器
    ├── error.ts            # 错误处理
    └── MetricsLogger.ts     # 指标日志
```

**核心依赖**:
- **LangChain 生态**: `@langchain/core`, `@langchain/community`, `langchain`
- **LLM 提供商**: OpenAI, Anthropic, Google, Cohere, Groq, MistralAI 等
- **向量数据库**: Pinecone, Qdrant, Weaviate, Chroma, Milvus, Elasticsearch 等
- **其他 AI 服务**: LangSmith, LangFuse, Lunary, LangWatch, Arize, Phoenix, Opik
- **数据库**: TypeORM, MongoDB, MySQL, PostgreSQL
- **工具库**: axios, cheerio, puppeteer, playwright, pdf-parse 等

---

### 3. server (后端服务器)

**职责**: 提供 REST API、处理请求、管理数据库、执行工作流

**目录结构**:
```
server/
├── src/
│   ├── index.ts                    # 应用入口
│   ├── Interface.ts                # 服务器接口定义
│   ├── Interface.DocumentStore.ts   # 文档存储接口
│   ├── Interface.Evaluation.ts      # 评估接口
│   ├── Interface.Metrics.ts         # 指标接口
│   ├── DataSource.ts               # 数据源配置
│   ├── NodesPool.ts               # 节点池管理
│   ├── AbortControllerPool.ts      # 中断控制器池
│   ├── CachePool.ts                # 缓存池
│   ├── IdentityManager.ts           # 身份管理器
│   ├── UsageCacheManager.ts        # 使用量缓存管理
│   ├── StripeManager.ts            # Stripe 支付管理
│   ├── AppConfig.ts               # 应用配置
│   ├── MetricsLogger.ts            # 指标日志记录
│   ├── controllers/                # API 控制器
│   ├── routes/                    # 路由定义
│   ├── services/                  # 业务服务
│   ├── middlewares/               # 中间件
│   ├── utils/                     # 工具函数
│   ├── queue/                     # 队列管理 (BullMQ)
│   ├── database/                  # 数据库实体和迁移
│   └── enterprise/                # 企业版功能
│       ├── controllers/            # 企业控制器
│       ├── database/               # 企业数据库
│       ├── middleware/             # 企业中间件
│       ├── routes/                 # 企业路由
│       ├── services/               # 企业服务
│       ├── rbac/                   # 权限控制
│       ├── sso/                    # 单点登录
│       └── utils/                  # 企业工具
├── bin/                          # CLI 入口
├── marketplaces/                  # 市场模板
├── cypress/                      # E2E 测试
└── test/                         # 单元测试
```

**核心依赖**:
- **Web 框架**: Express, cors, cookie-parser, express-session
- **数据库**: TypeORM, SQLite3, MySQL2, pg
- **认证**: Passport, JWT, bcryptjs
- **队列**: BullMQ (Redis 队列)
- **监控**: OpenTelemetry, Prometheus
- **文件存储**: Multer, AWS S3
- **支付**: Stripe
- **其他**: Winston (日志), Axios (HTTP)

---

### 4. ui (前端用户界面)

**职责**: 提供可视化工作流编辑器、聊天界面、管理界面

**技术栈**:
- React
- Material-UI (MUI)
- React Flow (流程图)
- Redux (状态管理)

**主要功能**:
- 工作流画布编辑器
- 聊天界面
- Agent Flow 编辑器
- 文档存储管理
- 凭证管理
- 变量管理
- 工具管理
- 评估和测试

---

## 数据流架构

### 1. 工作流执行流程

```
用户输入 (聊天/表单)
    ↓
UI (React)
    ↓
HTTP API (Express)
    ↓
Server (NodePool + Handler)
    ↓
Components (LangChain + 各种集成)
    ↓
LLM / Vector Store / Tools
    ↓
响应 (SSE 流式输出)
    ↓
UI 实时显示
```

### 2. 文档索引流程

```
文档上传
    ↓
Document Loader (PDF, CSV, Web 等)
    ↓
Text Splitter
    ↓
Embedding Model
    ↓
Vector Store (Pinecone, Qdrant 等)
    ↓
Record Manager (跟踪已索引文档)
```

### 3. Agent 执行流程

```
用户查询
    ↓
Agent Executor
    ↓
LLM (规划)
    ↓
Tool 调用 (搜索、计算等)
    ↓
观察结果
    ↓
LLM (继续规划或最终回答)
    ↓
最终响应
```

---

## 关键设计模式

### 1. 节点系统 (Node System)

**目的**: 可扩展的组件架构

**实现**:
- 每个节点实现 `INode` 接口
- 节点包含输入参数、输出定义、图标、类别等元数据
- 节点通过 `NodesPool` 动态加载
- 支持自定义节点

**示例节点类型**:
- LLM 节点 (OpenAI, Anthropic)
- 工具节点 (Calculator, Web Search)
- 向量存储节点 (Pinecone, Qdrant)
- 记忆节点 (Buffer Memory, Summary Memory)

### 2. 工作流引擎 (Workflow Engine)

**目的**: 执行节点图

**实现**:
- 基于图拓扑排序执行节点
- 处理节点间依赖关系
- 支持循环和条件分支
- 错误处理和重试机制

### 3. 回调和追踪系统 (Callback & Tracing)

**目的**: 监控和调试 AI 应用

**支持的平台**:
- LangSmith
- LangFuse
- Lunary
- LangWatch
- Arize AI
- Phoenix
- Opik
- OpenTelemetry
- Prometheus

**事件类型**:
- Chain Start/End
- LLM Start/End/NewToken
- Tool Start/End/Error
- Agent Action

### 4. 流式输出 (Streaming)

**目的**: 实时响应

**实现**:
- Server-Sent Events (SSE)
- 自定义回调处理器
- 支持源文档、工具调用、推理过程等事件

### 5. 安全和认证

**安全特性**:
- 凭证加密存储 (AES)
- API Key 验证
- 速率限制
- CORS 配置
- XSS 防护
- HTTP 请求白名单/黑名单

**认证方式**:
- JWT Token
- API Key
- SSO (Google, GitHub, Auth0, Azure)

---

## 数据库架构

### 支持的数据库

1. **SQLite** (默认)
   - 文件: `database.sqlite`
   - 适合: 开发、小型部署

2. **MySQL**
   - 端口: 3306
   - 适合: 中小型部署

3. **MariaDB**
   - 端口: 3306
   - 适合: 中小型部署

4. **PostgreSQL**
   - 端口: 5432
   - 适合: 大型部署、生产环境

### 核心实体

- `ChatFlow` - 工作流定义
- `ChatMessage` - 聊天消息
- `Tool` - 工具定义
- `Credential` - 凭证
- `Variable` - 变量
- `Assistant` - AI 助手
- `Lead` - 潜在客户
- `Execution` - 执行记录
- `DocumentStore` - 文档存储
- `Evaluation` - 评估结果

---

## 部署模式

### 1. 单机模式 (Main Mode)

- 所有组件在同一进程
- 适合: 开发、小型部署
- 配置: `MODE=main` (默认)

### 2. 队列模式 (Queue Mode)

- 工作流在 Worker 进程执行
- 使用 BullMQ + Redis
- 适合: 高并发、生产环境
- 配置: `MODE=queue`

---

## 扩展性设计

### 1. 自定义节点

开发者可以通过以下方式扩展:
- 创建新节点类
- 实现 `INode` 接口
- 添加到 `nodes/` 目录
- 节点自动被 `NodesPool` 发现

### 2. MCP (Model Context Protocol)

支持 MCP 服务器:
- GitHub MCP
- PostgreSQL MCP
- Brave Search MCP
- Slack MCP
- Sequential Thinking MCP

### 3. 自定义工具

- 工具节点
- 函数节点
- HTTP 请求节点

---

## 监控和可观测性

### 1. 指标收集

- OpenTelemetry (分布式追踪)
- Prometheus (指标)
- 自定义 MetricsLogger

### 2. 日志

- Winston (结构化日志)
- 不同级别 (error, warn, info, verbose)
- 集成 LangChain 回调

### 3. 使用量追踪

- Token 使用量
- API 调用次数
- 存储使用量

---

## 配置管理

### 环境变量

**数据库**:
- `DATABASE_TYPE` - 数据库类型
- `DATABASE_HOST` - 数据库主机
- `DATABASE_PORT` - 数据库端口
- `DATABASE_USER` - 数据库用户
- `DATABASE_PASSWORD` - 数据库密码
- `DATABASE_NAME` - 数据库名称
- `DATABASE_PATH` - SQLite 数据库路径

**服务器**:
- `PORT` - 服务器端口 (默认 3000)
- `HOST` - 服务器主机
- `MODE` - 运行模式 (main/queue)
- `FLOWISE_FILE_SIZE_LIMIT` - 文件大小限制

**功能**:
- `ENABLE_METRICS` - 启用指标
- `METRICS_PROVIDER` - 指标提供商
- `ENABLE_BULLMQ_DASHBOARD` - 启用 BullMQ 仪表板
- `SECRETKEY_STORAGE_TYPE` - 密钥存储类型
- `SECRETKEY_AWS_REGION` - AWS 区域
- `DISABLED_NODES` - 禁用的节点

**安全**:
- `FLOWISE_SECRETKEY_OVERWRITE` - 覆盖加密密钥
- `DENYLIST_URLS` - URL 黑名单
- `ALLOW_BUILTIN_DEP` - 允许内置依赖

---

## 性能优化

### 1. 缓存

- `CachePool` - 内存缓存
- Redis 缓存 (可选)
- 向量存储缓存

### 2. 批处理

- 文档索引批处理
- 数据库批量操作
- 向量存储批量插入

### 3. 流式处理

- LLM Token 流式输出
- SSE 实时传输
- 减少首字节时间 (TTFB)

---

## 安全考虑

### 1. 数据保护

- 凭证 AES 加密
- 敏感数据环境变量
- SQL 注入防护 (TypeORM)

### 2. 访问控制

- API Key 验证
- 工作空间隔离
- 组织权限管理 (RBAC)
- 速率限制

### 3. 内容安全

- XSS 防护
- 内容审核 (Moderation 节点)
- 文件类型验证

---

## 总结

Flowise 是一个模块化、可扩展的 AI 工作流平台，具有以下特点:

1. **模块化架构**: 清晰的组件、服务器、UI 分离
2. **丰富的集成**: 支持 50+ LLM、20+ 向量存储、100+ 工具
3. **可观测性**: 完整的追踪、监控、日志系统
4. **灵活部署**: 支持单机和队列模式
5. **企业特性**: 认证、授权、多租户支持
6. **开发者友好**: 自定义节点、工具、MCP 集成
