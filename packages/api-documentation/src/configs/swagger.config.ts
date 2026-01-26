/**
 * Swagger 配置文件
 * 
 * @module api-documentation
 * @description 配置 Swagger JSDoc 以生成 OpenAPI 规范文档
 * @version 1.0.3
 * 
 * 该文件负责：
 * 1. 定义 Swagger UI 的配置选项
 * 2. 指定 API 文档的元信息（标题、版本、描述等）
 * 3. 配置服务器列表和 API 路由
 * 4. 设置 Swagger Explorer 选项
 * 
 * @dependencies
 * - swagger-jsdoc: 从 JSDoc 注释生成 OpenAPI 规范
 * 
 * @usage
 * 该配置被 src/index.ts 导入并用于初始化 Swagger UI
 */

import swaggerJSDoc from 'swagger-jsdoc'

/**
 * Swagger UI 基础配置选项
 * 
 * @property {boolean} failOnErrors - 解析错误时是否抛出异常，默认为 true
 * @property {string} baseDir - JSDoc 文件的基础目录，默认为当前文件目录
 * @property {boolean} exposeApiDocs - 是否暴露 API 文档，默认为 true
 */
const swaggerUiOptions = {
    failOnErrors: true, // Throw when parsing errors
    baseDir: __dirname, // Base directory which we use to locate your JSDOC files
    exposeApiDocs: true,
    
    /**
     * OpenAPI 规范定义
     * @see https://swagger.io/specification/
     */
    definition: {
        openapi: '3.0.3', // OpenAPI 规范版本
        
        /**
         * API 信息元数据
         */
        info: {
            title: 'Flowise APIs', // API 标题
            summary: 'Interactive swagger-ui auto-generated API docs from express, based on a swagger.yml file', // API 摘要
            version: '1.0.0', // API 版本
            description:
                'This module serves auto-generated swagger-ui generated API docs from Flowise express backend, based on a swagger.yml file. Swagger is available on: http://localhost:6655/api-docs', // API 详细描述
            
            /**
             * 许可证信息
             */
            license: {
                name: 'Apache 2.0', // 许可证名称
                url: 'https://github.com/FlowiseAI/Flowise/blob/main/LICENSE.md' // 许可证 URL
            },
            
            /**
             * 联系信息
             */
            contact: {
                name: 'FlowiseAI', // 联系人/组织名称
                email: 'support@flowiseai.com' // 联系邮箱
            }
        },
        
        /**
         * API 服务器列表
         * 定义可用的 API 服务器端点
         */
        servers: [
            {
                url: 'http://localhost:3000/api/v1', // API 服务器 URL
                description: 'Flowise Server' // 服务器描述
            }
        ]
    },
    
    /**
     * API 路径配置
     * 指定 JSDoc 扫描的文件路径
     * 
     * @description
     * - dist/routes/**/*.js: 扫描编译后的路由文件
     * - src/yml/swagger.yml: 扫描 Swagger YAML 配置文件
     */
    apis: [`${process.cwd()}/dist/routes/**/*.js`, `${process.cwd()}/src/yml/swagger.yml`]
}

/**
 * Swagger Explorer 配置选项
 * 
 * @description Swagger Explorer 是一个增强的 Swagger UI，提供更好的文档浏览体验
 * @see https://github.com/swagger-api/swagger-ui/blob/master/docs/usage/configuration.md
 */
const swaggerExplorerOptions = {
    swaggerOptions: {
        validatorUrl: '127.0.0.1', // Swagger 验证器 URL，使用本地验证器
    },
    explorer: true // 启用 Swagger Explorer 模式
}

/**
 * 生成 Swagger 文档对象
 * 
 * @description 使用 swaggerJSDoc 根据 swaggerUiOptions 生成 OpenAPI 文档
 * @returns {Object} Swagger 文档对象，包含所有 API 端点、模型、参数等信息
 */
const swaggerDocs = swaggerJSDoc(swaggerUiOptions)

/**
 * 导出配置对象
 * 
 * @exports
 * - swaggerDocs: 完整的 Swagger/OpenAPI 文档对象
 * - swaggerExplorerOptions: Swagger UI 配置选项
 */
export { swaggerDocs, swaggerExplorerOptions }
