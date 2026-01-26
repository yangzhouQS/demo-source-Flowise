/**
 * 数据源配置模块
 * 
 * @module flowise-server
 * @description 管理数据库连接和迁移
 * @version 3.0.12
 * 
 * 该模块负责：
 * 1. 根据环境变量初始化数据库连接
 * 2. 支持多种数据库类型（SQLite、MySQL、MariaDB、PostgreSQL）
 * 3. 配置数据库迁移
 * 4. 处理 SSL 连接配置
 * 
 * @dependencies
 * - reflect-metadata: TypeORM 元数据反射
 * - typeorm: ORM 框架
 * 
 * @usage
 * 该模块在应用启动时被调用，初始化数据库连接
 * 所有数据库操作都通过 getDataSource() 获取数据源实例
 */

import 'reflect-metadata'
import path from 'path'
import * as fs from 'fs'
import { DataSource } from 'typeorm'
import { getUserHome } from './utils'
import { entities } from './database/entities'
import { sqliteMigrations } from './database/migrations/sqlite'
import { mysqlMigrations } from './database/migrations/mysql'
import { mariadbMigrations } from './database/migrations/mariadb'
import { postgresMigrations } from './database/migrations/postgres'
import logger from './utils/logger'

/**
 * 数据源实例
 * @description 全局变量，保存已初始化的 DataSource 实例
 */
let appDataSource: DataSource

/**
 * 初始化数据库连接
 * 
 * @description
 * 根据环境变量 DATABASE_TYPE 选择对应的数据库类型
 * 支持的数据库类型：
 * - sqlite: 轻量级文件数据库（默认，适合开发和小型部署）
 * - mysql: 关系型数据库（适合中小型部署）
 * - mariadb: 关系型数据库（MySQL 的分支）
 * - postgres: 高级关系型数据库（适合大型部署和生产环境）
 * 
 * 数据库路径：
 * - SQLite: 默认为 ~/.flowise/database.sqlite
 * - MySQL/MariaDB/PostgreSQL: 通过环境变量配置
 * 
 * 迁移配置：
 * - synchronize: false（禁用自动同步，使用迁移）
 * - migrationsRun: false（运行迁移）
 * 
 * @throws {Error} 当数据库配置无效或连接失败时抛出异常
 */
export const init = async (): Promise<void> => {
    let homePath
    let flowisePath = path.join(getUserHome(), '.flowise')
    
    /**
     * 创建 Flowise 目录（如果不存在）
     * @description 在用户主目录下创建 .flowise 目录用于存储数据
     */
    if (!fs.existsSync(flowisePath)) {
        fs.mkdirSync(flowisePath)
    }
    
    /**
     * 根据数据库类型初始化数据源
     */
    switch (process.env.DATABASE_TYPE) {
        /**
         * SQLite 配置
         * @description 适合开发和小型部署，无需额外配置
         */
        case 'sqlite':
            homePath = process.env.DATABASE_PATH ?? flowisePath
            appDataSource = new DataSource({
                type: 'sqlite',
                database: path.resolve(homePath, 'database.sqlite'),
                synchronize: false,
                migrationsRun: false,
                entities: Object.values(entities),
                migrations: sqliteMigrations
            })
            break
        
        /**
         * MySQL 配置
         * @description 适合中小型部署，需要配置主机、端口、用户名和密码
         */
        case 'mysql':
            appDataSource = new DataSource({
                type: 'mysql',
                host: process.env.DATABASE_HOST,
                port: parseInt(process.env.DATABASE_PORT || '3306'),
                username: process.env.DATABASE_USER,
                password: process.env.DATABASE_PASSWORD,
                database: process.env.DATABASE_NAME,
                charset: 'utf8mb4',
                synchronize: false,
                migrationsRun: false,
                entities: Object.values(entities),
                migrations: mysqlMigrations,
                ssl: getDatabaseSSLFromEnv()
            })
            break
        
        /**
         * MariaDB 配置
         * @description MySQL 的分支，配置与 MySQL 相同
         */
        case 'mariadb':
            appDataSource = new DataSource({
                type: 'mariadb',
                host: process.env.DATABASE_HOST,
                port: parseInt(process.env.DATABASE_PORT || '3306'),
                username: process.env.DATABASE_USER,
                password: process.env.DATABASE_PASSWORD,
                database: process.env.DATABASE_NAME,
                charset: 'utf8mb4',
                synchronize: false,
                migrationsRun: false,
                entities: Object.values(entities),
                migrations: mariadbMigrations,
                ssl: getDatabaseSSLFromEnv()
            })
            break
        
        /**
         * PostgreSQL 配置
         * @description 适合大型部署和生产环境，提供更多高级特性
         * @advanced
         * - idleTimeoutMillis: 空闲连接超时时间（120秒）
         * - logging: 详细的日志级别
         * - logger: 使用 advanced-console 日志器
         * - logNotifications: 启用日志通知
         * - poolErrorHandler: 自定义连接池错误处理器
         * - applicationName: 应用名称
         */
        case 'postgres':
            appDataSource = new DataSource({
                type: 'postgres',
                host: process.env.DATABASE_HOST,
                port: parseInt(process.env.DATABASE_PORT || '5432'),
                username: process.env.DATABASE_USER,
                password: process.env.DATABASE_PASSWORD,
                database: process.env.DATABASE_NAME,
                ssl: getDatabaseSSLFromEnv(),
                synchronize: false,
                migrationsRun: false,
                entities: Object.values(entities),
                migrations: postgresMigrations,
                extra: {
                    idleTimeoutMillis: 120000
                },
                logging: ['error', 'warn', 'info', 'log'],
                logger: 'advanced-console',
                logNotifications: true,
                poolErrorHandler: (err) => {
                    logger.error(`Database pool error: ${JSON.stringify(err)}`)
                },
                applicationName: 'Flowise'
            })
            break
        
        /**
         * 默认配置（SQLite）
         * @description 当 DATABASE_TYPE 未设置时，默认使用 SQLite
         */
        default:
            homePath = process.env.DATABASE_PATH ?? flowisePath
            appDataSource = new DataSource({
                type: 'sqlite',
                database: path.resolve(homePath, 'database.sqlite'),
                synchronize: false,
                migrationsRun: false,
                entities: Object.values(entities),
                migrations: sqliteMigrations
            })
            break
    }
}

/**
 * 获取数据源实例
 * 
 * @description
 * 单例模式获取 DataSource 实例
 * 如果实例未初始化，则先调用 init()
 * 
 * @returns {DataSource} TypeORM DataSource 实例
 * 
 * @usage
 * ```typescript
 * const dataSource = getDataSource();
 * const repository = dataSource.getRepository(ChatFlow);
 * const chatFlows = await repository.find();
 * ```
 */
export function getDataSource(): DataSource {
    if (appDataSource === undefined) {
        init()
    }
    return appDataSource
}

/**
 * 获取数据库 SSL 配置
 * 
 * @description
 * 从环境变量读取 SSL 配置
 * 支持两种配置方式：
 * 1. DATABASE_SSL_KEY_BASE64: Base64 编码的 CA 证书
 * 2. DATABASE_SSL: 布尔值，启用 SSL
 * 
 * @returns {Object | undefined} SSL 配置对象或 undefined
 * 
 * @configuration
 * - rejectUnauthorized: 拒绝未授权的连接
 * - ca: CA 证书（Buffer）
 * 
 * @environmentVariables
 * - DATABASE_SSL_KEY_BASE64: Base64 编码的 SSL 证书
 * - DATABASE_REJECT_UNAUTHORIZED: 是否拒绝未授权连接
 * - DATABASE_SSL: 是否启用 SSL（布尔值）
 */
export const getDatabaseSSLFromEnv = () => {
    if (process.env.DATABASE_SSL_KEY_BASE64) {
        return {
            rejectUnauthorized: process.env.DATABASE_REJECT_UNAUTHORIZED === 'true',
            ca: Buffer.from(process.env.DATABASE_SSL_KEY_BASE64, 'base64')
        }
    } else if (process.env.DATABASE_SSL === 'true') {
        return true
    }
    return undefined
}
