/**
 * Flowise API 文档服务器入口文件
 * 
 * @module api-documentation
 * @description 提供 Swagger UI 自动生成的 API 文档服务
 * @version 1.0.3
 * 
 * 该模块负责：
 * 1. 启动 Express 服务器
 * 2. 配置 Swagger UI 中间件
 * 3. 从 JSDoc 注释生成 OpenAPI 规范文档
 * 4. 提供 API 文档的交互式界面
 * 
 * @dependencies
 * - express: Web 框架
 * - swagger-ui-express: Swagger UI 中间件
 * - swagger-jsdoc: 从 JSDoc 生成 OpenAPI 规范
 * 
 * @usage
 * 启动服务: npm run build && npm start
 * 访问文档: http://localhost:6655/api-docs
 */

import express, { Request, Response } from 'express'
import swaggerUi from 'swagger-ui-express'
import { swaggerDocs, swaggerExplorerOptions } from './configs/swagger.config'

/**
 * 创建 Express 应用实例
 * @description 用于处理 HTTP 请求和响应
 */
const app = express()

/**
 * API 文档服务器监听端口
 * @default 6655
 * @description 可通过环境变量 FLOWISE_PORT 覆盖
 */
const port = 6655

/**
 * 根路径重定向到 API 文档
 * @route GET /
 * @description 将根路径请求重定向到 /api-docs
 */
app.get('/', (req: Request, res: Response) => {
    res.redirect('/api-docs')
})

/**
 * 配置 Swagger UI 路由
 * @route GET /api-docs/*
 * @description 
 * - 使用 swaggerUi.serve 提供静态资源
 * - 使用 swaggerUi.setup 配置 Swagger UI
 * - swaggerDocs: 从 JSDoc 生成的 OpenAPI 规范
 * - swaggerExplorerOptions: Swagger UI 配置选项
 * 
 * Swagger UI 功能：
 * - 交互式 API 文档浏览
 * - 在线 API 测试
 * - 请求/响应示例
 * - 认证配置
 */
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs, swaggerExplorerOptions))

/**
 * 启动服务器
 * @description 
 * - 在指定端口监听连接
 * - 打印启动日志
 * 
 * 服务器启动后可通过以下方式访问：
 * - API 文档: http://localhost:6655/api-docs
 * - Swagger JSON: http://localhost:6655/api-docs/swagger.json
 */
app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Flowise API documentation server listening on port ${port}`)
})
