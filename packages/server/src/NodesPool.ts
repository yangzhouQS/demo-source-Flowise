/**
 * 节点池管理模块
 *
 * @module flowise-server
 * @description 动态加载和管理所有可用的 Flowise 节点和凭证
 * @version 3.0.12
 *
 * 该模块负责：
 * 1. 从 flowise-components 包中动态加载所有节点类
 * 2. 加载所有凭证类
 * 3. 管理节点的图标路径
 * 4. 支持节点禁用和社区节点过滤
 *
 * @dependencies
 * - flowise-components: 组件包（包含所有节点定义）
 * - fs: Node.js 文件系统
 * - path: 路径处理
 *
 * @usage
 * 该模块在应用启动时被 App.initDatabase() 调用
 * 所有加载的节点都存储在 componentNodes 对象中
 * 所有加载的凭证都存储在 componentCredentials 对象中
 */

import { IComponentNodes, IComponentCredentials } from './Interface'
import path from 'path'
import { Dirent } from 'fs'
import { getNodeModulesPackagePath } from './utils'
import { promises } from 'fs'
import { ICommonObject } from 'flowise-components'
import logger from './utils/logger'
import { appConfig } from './AppConfig'

/**
 * 节点池类
 *
 * @description 管理所有可用的组件节点和凭证
 *
 * @properties
 * - componentNodes: 已加载的节点对象映射（节点名 -> 节点实例）
 * - componentCredentials: 已加载的凭证对象映射（凭证名 -> 凭证实例）
 * - credentialIconPath: 凭证图标路径映射
 *
 * @methods
 * - initialize(): 初始化节点池，加载所有节点和凭证
 * - initializeNodes(): 加载所有节点
 * - initializeCredentials(): 加载所有凭证
 * - getFiles(): 递归获取目录中的文件
 */
export class NodesPool {
    componentNodes: IComponentNodes = {}
    componentCredentials: IComponentCredentials = {}
    private credentialIconPath: ICommonObject = {}

    /**
     * 初始化节点池
     *
     * @description 异步加载所有节点和凭证
     *
     * @async
     * @returns {Promise<void>}
     *
     * @process
     * 1. 调用 initializeNodes() 加载所有节点
     * 2. 调用 initializeCredentials() 加载所有凭证
     */
    async initialize() {
        await this.initializeNodes()
        await this.initializeCredentials()
    }

    /**
     * 初始化节点
     *
     * @description 从 flowise-components 包中加载所有节点类
     *
     * @private
     * @async
     * @returns {Promise<void>}
     *
     * @process
     * 1. 读取 DISABLED_NODES 环境变量，获取禁用的节点列表
     * 2. 定位 flowise-components 包的 dist/nodes 目录
     * 3. 递归获取所有 .js 节点文件
     * 4. 对每个节点文件：
     *    - 动态 require 加载节点模块
     *    - 实例化节点类
     *    - 替换相对图标路径为绝对路径
     *    - 为凭证节点存储图标路径
     * 5. 应用过滤条件：
     *       - 跳过 Analytic 和 SpeechToText 类别
     *       - 如果 showCommunityNodes 为 false 且节点有作者，则跳过
     *       - 如果节点在 DISABLED_NODES 列表中，则跳过
     *    - 满足条件的节点添加到 componentNodes
     *
     * @environmentVariables
     * - DISABLED_NODES: 逗号分隔的禁用节点列表
     * - SHOW_COMMUNITY_NODES: 是否显示社区节点
     */
    private async initializeNodes() {
        const disabled_nodes = process.env.DISABLED_NODES ? process.env.DISABLED_NODES.split(',') : []
        const packagePath = getNodeModulesPackagePath('flowise-components')
        const nodesPath = path.join(packagePath, 'dist', 'nodes')
        const nodeFiles = await this.getFiles(nodesPath)
        return Promise.all(
            nodeFiles.map(async (file) => {
                if (file.endsWith('.js')) {
                    try {
                        const nodeModule = await require(file)
                        if (nodeModule.nodeClass) {
                            const newNodeInstance = new nodeModule.nodeClass()
                            newNodeInstance.filePath = file
                            
                            /**
                             * 替换相对图标路径为绝对路径
                             *
                             * @description
                             * 如果节点图标是 SVG、PNG 或 JPG 格式，则将相对路径转换为绝对路径
                             * 这确保图标在 UI 中可以正确显示
                             */
                            if (
                                newNodeInstance.icon &&
                                (newNodeInstance.icon.endsWith('.svg') ||
                                    newNodeInstance.icon.endsWith('.png') ||
                                    newNodeInstance.icon.endsWith('.jpg'))
                            ) {
                                const filePath = file.replace(/\\/g, '/').split('/')
                                filePath.pop()
                                const nodeIconAbsolutePath = `${filePath.join('/')}/${newNodeInstance.icon}`
                                newNodeInstance.icon = nodeIconAbsolutePath
                                
                                /**
                                 * 存储图标路径用于凭证
                                 *
                                 * @description
                                 * 如果节点定义了凭证，则存储其图标路径
                                 * 这样凭证 UI 可以显示正确的图标
                                 */
                                if (newNodeInstance.credential) {
                                    for (const credName of newNodeInstance.credential.credentialNames) {
                                        this.credentialIconPath[credName] = nodeIconAbsolutePath
                                    }
                                }
                            }
                            
                            /**
                             * 节点过滤条件
                             *
                             * @description
                             * 以下类别的节点会被跳过：
                             * - Analytic: 分析类节点
                             * - SpeechToText: 语音转文本节点
                             *
                             * 其他过滤条件：
                             * - 如果 showCommunityNodes 为 false 且节点有作者，则跳过
                             * - 如果节点在 DISABLED_NODES 环境变量中，则跳过
                             * 满足条件的节点添加到 componentNodes
                             */
                            const skipCategories = ['Analytic', 'SpeechToText']
                            const conditionOne = !skipCategories.includes(newNodeInstance.category)
                            
                            const isCommunityNodesAllowed = appConfig.showCommunityNodes
                            const isAuthorPresent = newNodeInstance.author
                            let conditionTwo = true
                            if (!isCommunityNodesAllowed && isAuthorPresent) conditionTwo = false
                            
                            const isDisabled = disabled_nodes.includes(newNodeInstance.name)
                            
                            if (conditionOne && conditionTwo && !isDisabled) {
                                this.componentNodes[newNodeInstance.name] = newNodeInstance
                            }
                        }
                    } catch (err) {
                        logger.error(`❌ [server]: Error during initDatabase with file ${file}:`, err)
                    }
                }
            })
        )
    }

    /**
     * 初始化凭证
     *
     * @description 从 flowise-components 包中加载所有凭证类
     *
     * @private
     * @async
     * @returns {Promise<void>}
     *
     * @process
     * 1. 定位 flowise-components 包的 dist/credentials 目录
     * 2. 递归获取所有 .credential.js 凭证文件
     * 3. 对每个凭证文件：
     *    - 动态 require 加载凭证模块
     *    - 实例化凭证类
     *    - 设置图标路径（从 credentialIconPath 获取）
     *    - 添加到 componentCredentials
     */
    private async initializeCredentials() {
        const packagePath = getNodeModulesPackagePath('flowise-components')
        const nodesPath = path.join(packagePath, 'dist', 'credentials')
        const nodeFiles = await this.getFiles(nodesPath)
        return Promise.all(
            nodeFiles.map(async (file) => {
                if (file.endsWith('.credential.js')) {
                    const credentialModule = await require(file)
                    if (credentialModule.credClass) {
                        const newCredInstance = new credentialModule.credClass()
                        newCredInstance.icon = this.credentialIconPath[newCredInstance.name] ?? ''
                        this.componentCredentials[newCredInstance.name] = newCredInstance
                    }
                }
            })
        )
    }

    /**
     * 递归获取节点文件
     *
     * @description 递归遍历目录，获取所有文件（包括子目录）
     *
     * @param {string} dir - 要遍历的目录路径
     * @returns {Promise<string[]>} 所有文件路径的数组
     *
     * @algorithm
     * 1. 使用 fs.promises.readdir 读取目录内容（返回 Dirent 数组）
     * 2. 对每个 Dirent：
     *    - 如果是目录，递归调用 getFiles()
     *    - 如果是文件，直接返回文件路径
     * 3. 使用 Array.prototype.concat 将所有结果合并成一个数组
     */
    private async getFiles(dir: string): Promise<string[]> {
        const dirents = await promises.readdir(dir, { withFileTypes: true })
        const files = await Promise.all(
            dirents.map((dirent: Dirent) => {
                const res = path.resolve(dir, dirent.name)
                return dirent.isDirectory() ? this.getFiles(res) : res
            })
        )
        return Array.prototype.concat(...files)
    }
}
    componentNodes: IComponentNodes = {}
    componentCredentials: IComponentCredentials = {}
    private credentialIconPath: ICommonObject = {}

    /**
     * Initialize to get all nodes & credentials
     */
    async initialize() {
        await this.initializeNodes()
        await this.initializeCredentials()
    }

    /**
     * Initialize nodes
     */
    private async initializeNodes() {
        const disabled_nodes = process.env.DISABLED_NODES ? process.env.DISABLED_NODES.split(',') : []
        const packagePath = getNodeModulesPackagePath('flowise-components')
        const nodesPath = path.join(packagePath, 'dist', 'nodes')
        const nodeFiles = await this.getFiles(nodesPath)
        return Promise.all(
            nodeFiles.map(async (file) => {
                if (file.endsWith('.js')) {
                    try {
                        const nodeModule = await require(file)

                        if (nodeModule.nodeClass) {
                            const newNodeInstance = new nodeModule.nodeClass()
                            newNodeInstance.filePath = file

                            // Replace file icon with absolute path
                            if (
                                newNodeInstance.icon &&
                                (newNodeInstance.icon.endsWith('.svg') ||
                                    newNodeInstance.icon.endsWith('.png') ||
                                    newNodeInstance.icon.endsWith('.jpg'))
                            ) {
                                const filePath = file.replace(/\\/g, '/').split('/')
                                filePath.pop()
                                const nodeIconAbsolutePath = `${filePath.join('/')}/${newNodeInstance.icon}`
                                newNodeInstance.icon = nodeIconAbsolutePath

                                // Store icon path for componentCredentials
                                if (newNodeInstance.credential) {
                                    for (const credName of newNodeInstance.credential.credentialNames) {
                                        this.credentialIconPath[credName] = nodeIconAbsolutePath
                                    }
                                }
                            }

                            const skipCategories = ['Analytic', 'SpeechToText']
                            const conditionOne = !skipCategories.includes(newNodeInstance.category)

                            const isCommunityNodesAllowed = appConfig.showCommunityNodes
                            const isAuthorPresent = newNodeInstance.author
                            let conditionTwo = true
                            if (!isCommunityNodesAllowed && isAuthorPresent) conditionTwo = false

                            const isDisabled = disabled_nodes.includes(newNodeInstance.name)

                            if (conditionOne && conditionTwo && !isDisabled) {
                                this.componentNodes[newNodeInstance.name] = newNodeInstance
                            }
                        }
                    } catch (err) {
                        logger.error(`❌ [server]: Error during initDatabase with file ${file}:`, err)
                    }
                }
            })
        )
    }

    /**
     * Initialize credentials
     */
    private async initializeCredentials() {
        const packagePath = getNodeModulesPackagePath('flowise-components')
        const nodesPath = path.join(packagePath, 'dist', 'credentials')
        const nodeFiles = await this.getFiles(nodesPath)
        return Promise.all(
            nodeFiles.map(async (file) => {
                if (file.endsWith('.credential.js')) {
                    const credentialModule = await require(file)
                    if (credentialModule.credClass) {
                        const newCredInstance = new credentialModule.credClass()
                        newCredInstance.icon = this.credentialIconPath[newCredInstance.name] ?? ''
                        this.componentCredentials[newCredInstance.name] = newCredInstance
                    }
                }
            })
        )
    }

    /**
     * Recursive function to get node files
     * @param {string} dir
     * @returns {string[]}
     */
    private async getFiles(dir: string): Promise<string[]> {
        const dirents = await promises.readdir(dir, { withFileTypes: true })
        const files = await Promise.all(
            dirents.map((dirent: Dirent) => {
                const res = path.resolve(dir, dirent.name)
                return dirent.isDirectory() ? this.getFiles(res) : res
            })
        )
        return Array.prototype.concat(...files)
    }
}
