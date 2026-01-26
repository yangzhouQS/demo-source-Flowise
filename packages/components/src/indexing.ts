/**
 * Flowise 文档索引模块
 * 
 * @module @flowise/components/indexing
 * @description 提供文档索引功能，支持增量更新、去重、清理等操作
 * 
 * 该模块负责：
 * - 将文档加载器或文档数组索引到向量存储中
 * - 使用哈希值跟踪文档变化，避免重复索引
 * - 支持增量清理和全量清理模式
 * - 批量处理文档以提高性能
 * 
 * @dependencies
 * - @langchain/core/vectorstores: 向量存储接口
 * - @langchain/community/indexes/base: 记录管理器接口
 * - @langchain/core/utils/hash: 不安全哈希函数
 * - @langchain/core/documents: 文档接口
 * - langchain/document_loaders/base: 文档加载器基类
 * - uuid: UUID 生成库（v5 用于基于哈希生成 UUID）
 * 
 * @usage
 * ```typescript
 * import { index } from '@flowise/components'
 * import { MyRecordManager } from './MyRecordManager'
 * import { MyVectorStore } from './MyVectorStore'
 * 
 * const result = await index({
 *   docsSource: new MyDocumentLoader(),
 *   recordManager: new MyRecordManager(),
 *   vectorStore: new MyVectorStore(),
 *   options: {
 *     batchSize: 100,
 *     cleanup: 'incremental',
 *     sourceIdKey: 'source'
 *   }
 * })
 * console.log(`Added: ${result.numAdded}, Deleted: ${result.numDeleted}`)
 * ```
 */

import { VectorStore } from '@langchain/core/vectorstores'
import { v5 as uuidv5 } from 'uuid'
import { RecordManagerInterface, UUIDV5_NAMESPACE } from '@langchain/community/indexes/base'
import { insecureHash } from '@langchain/core/utils/hash'
import { Document, DocumentInterface } from '@langchain/core/documents'
import { BaseDocumentLoader } from 'langchain/document_loaders/base.js'
import { IndexingResult } from './Interface'

/**
 * 元数据类型定义
 * 
 * @example
 * const metadata: Metadata = {
 *   source: 'example.pdf',
 *   page: 1,
 *   author: 'John Doe'
 * }
 */
type Metadata = Record<string, unknown>

/**
 * 扩展的记录管理器接口
 * 
 * 添加了更新方法，用于批量更新记录
 * 
 * @example
 * class MyRecordManager extends ExtendedRecordManagerInterface {
 *   async update(keys, updateOptions) {
 *     // 实现更新逻辑
 *   }
 * }
 */
export interface ExtendedRecordManagerInterface extends RecordManagerInterface {
    /**
     * 更新记录
     * 
     * @param keys - 要更新的键列表，可以是对象数组或字符串数组
     * @param updateOptions - 更新选项
     */
    update(keys: Array<{ uid: string; docId: string }> | string[], updateOptions?: Record<string, any>): Promise<void>
}

/**
 * 字符串或文档函数类型
 * 
 * 用于表示源 ID 的获取方式
 * 
 * @example
 * // 使用字符串键
 * const sourceIdKey: StringOrDocFunc = 'source'
 * 
 * // 使用函数
 * const sourceIdKey: StringOrDocFunc = (doc) => doc.metadata.source
 */
type StringOrDocFunc = string | ((doc: DocumentInterface) => string)

/**
 * 哈希文档接口
 * 
 * 扩展了 LangChain 的 DocumentInterface，添加了哈希相关属性
 * 
 * @example
 * const hashedDoc: HashedDocumentInterface = {
 *   uid: 'uuid-v5-hash',
 *   hash_: 'combined-hash',
 *   contentHash: 'content-hash',
 *   metadataHash: 'metadata-hash',
 *   pageContent: 'Document content',
 *   metadata: { source: 'example.pdf' },
 *   calculateHashes() { /* 计算哈希 */ },
 *   toDocument() { /* 转换为文档 */ }
 * }
 */
export interface HashedDocumentInterface extends DocumentInterface {
    uid: string              // 唯一标识符
    hash_?: string           // 组合哈希（内容哈希 + 元数据哈希）
    contentHash?: string     // 内容哈希
    metadataHash?: string    // 元数据哈希
    pageContent: string      // 页面内容
    metadata: Metadata       // 元数据
    calculateHashes(): void  // 计算哈希值
    toDocument(): DocumentInterface  // 转换为标准文档
}

/**
 * 哈希文档构造参数接口
 * 
 * @example
 * const args: HashedDocumentArgs = {
 *   pageContent: 'Hello, world!',
 *   metadata: { source: 'example.txt' },
 *   uid: 'unique-id'
 * }
 */
interface HashedDocumentArgs {
    pageContent: string      // 页面内容
    metadata: Metadata       // 元数据
    uid: string            // 唯一标识符
}

/**
 * 哈希文档类
 * 
 * 实现了带哈希计算的文档类，用于文档索引和去重
 * 
 * @description
 * HashedDocument 是一个带有计算哈希的文档。
 * 哈希基于页面内容和元数据计算。
 * 它用于索引。
 * 
 * @example
 * const hashedDoc = new _HashedDocument({
 *   pageContent: 'Hello, world!',
 *   metadata: { source: 'example.txt' },
 *   uid: 'unique-id'
 * })
 * hashedDoc.calculateHashes()
 * console.log(hashedDoc.hash_)  // 输出组合哈希
 */
export class _HashedDocument implements HashedDocumentInterface {
    uid: string              // 唯一标识符
    hash_?: string           // 组合哈希（内容哈希 + 元数据哈希）
    contentHash?: string     // 内容哈希
    metadataHash?: string    // 元数据哈希
    pageContent: string      // 页面内容
    metadata: Metadata       // 元数据

    /**
     * 构造函数
     * 
     * @param fields - 文档字段
     */
    constructor(fields: HashedDocumentArgs) {
        this.uid = fields.uid
        this.pageContent = fields.pageContent
        this.metadata = fields.metadata
    }

    /**
     * 计算哈希值
     * 
     * 计算内容哈希、元数据哈希和组合哈希
     * 
     * @throws Error - 如果元数据包含保留键
     * @throws Error - 如果元数据序列化失败
     * 
     * @example
     * hashedDoc.calculateHashes()
     * console.log(hashedDoc.contentHash)    // 内容哈希
     * console.log(hashedDoc.metadataHash)   // 元数据哈希
     * console.log(hashedDoc.hash_)          // 组合哈希
     */
    calculateHashes(): void {
        // 禁止在元数据中使用保留键
        const forbiddenKeys = ['hash_', 'content_hash', 'metadata_hash']

        for (const key of forbiddenKeys) {
            if (key in this.metadata) {
                throw new Error(
                    `Metadata cannot contain key ${key} as it is reserved for internal use. Restricted keys: [${forbiddenKeys.join(', ')}]`
                )
            }
        }

        // 计算内容哈希
        const contentHash = this._hashStringToUUID(this.pageContent)

        try {
            // 计算元数据哈希
            const metadataHash = this._hashNestedDictToUUID(this.metadata)
            this.contentHash = contentHash
            this.metadataHash = metadataHash
        } catch (e) {
            throw new Error(`Failed to hash metadata: ${e}. Please use a dict that can be serialized using json.`)
        }

        // 计算组合哈希（内容哈希 + 元数据哈希）
        this.hash_ = this._hashStringToUUID(this.contentHash + this.metadataHash)

        // 如果没有提供 uid，使用组合哈希作为 uid
        if (!this.uid) {
            this.uid = this.hash_
        }
    }

    /**
     * 转换为标准文档
     * 
     * @returns LangChain 文档接口
     * 
     * @example
     * const doc = hashedDoc.toDocument()
     * console.log(doc.pageContent)  // 页面内容
     */
    toDocument(): DocumentInterface {
        return new Document({
            pageContent: this.pageContent,
            metadata: this.metadata
        })
    }

    /**
     * 从标准文档创建哈希文档
     * 
     * @param document - 标准文档
     * @param uid - 可选的唯一标识符
     * @returns 哈希文档
     * 
     * @example
     * const doc = new Document({ pageContent: 'Hello', metadata: { source: 'example.txt' } })
     * const hashedDoc = _HashedDocument.fromDocument(doc)
     * console.log(hashedDoc.hash_)  // 输出哈希值
     */
    static fromDocument(document: DocumentInterface, uid?: string): _HashedDocument {
        const doc = new this({
            pageContent: document.pageContent,
            metadata: document.metadata,
            uid: uid || (document as DocumentInterface & { uid: string }).uid
        })
        doc.calculateHashes()
        return doc
    }

    /**
     * 将字符串哈希为 UUID v5
     * 
     * @param inputString - 输入字符串
     * @returns UUID v5
     * 
     * @private
     */
    private _hashStringToUUID(inputString: string): string {
        const hash_value = insecureHash(inputString)
        return uuidv5(hash_value, UUIDV5_NAMESPACE)
    }

    /**
     * 将嵌套字典哈希为 UUID v5
     * 
     * @param data - 嵌套字典
     * @returns UUID v5
     * 
     * @private
     */
    private _hashNestedDictToUUID(data: Record<string, unknown>): string {
        const serialized_data = JSON.stringify(data, Object.keys(data).sort())
        const hash_value = insecureHash(serialized_data)
        return uuidv5(hash_value, UUIDV5_NAMESPACE)
    }
}

/**
 * 清理模式类型
 * 
 * 定义了文档清理的两种模式
 * 
 * @example
 * // 增量清理：在索引过程中持续清理
 * const mode: CleanupMode = 'incremental'
 * 
 * // 全量清理：在所有文档索引完成后清理
 * const mode: CleanupMode = 'full'
 */
export type CleanupMode = 'full' | 'incremental'

/**
 * 索引选项接口
 * 
 * 定义了文档索引的可配置选项
 * 
 * @example
 * const options: IndexOptions = {
 *   batchSize: 100,
 *   cleanup: 'incremental',
 *   sourceIdKey: 'source',
 *   cleanupBatchSize: 1000,
 *   forceUpdate: false,
 *   vectorStoreName: 'my-store'
 * }
 */
export type IndexOptions = {
    /**
     * 一次索引的文档数量
     * 
     * @default 100
     * 
     * @example
     * batchSize: 50  // 每批处理 50 个文档
     */
    batchSize?: number
    
    /**
     * 清理模式
     * 
     * - **Incremental**: 清理所有未更新且与索引期间看到的源 ID 关联的文档。
     *   清理在索引过程中持续进行，有助于最小化用户看到重复内容的概率。
     * - **Full**: 删除所有加载器未返回的文档。
     *   清理在所有文档索引完成后运行。
     *   这意味着用户在索引期间可能会看到重复内容。
     * - **undefined**: 不删除任何文档。
     * 
     * @example
     * cleanup: 'incremental'  // 增量清理
     * cleanup: 'full'  // 全量清理
     * cleanup: undefined  // 不清理
     */
    cleanup?: CleanupMode
    
    /**
     * 帮助识别文档原始源的可选键
     * 
     * 必须是元数据中表示源的字符串键，或返回表示源的字符串的函数。
     * **当清理模式为增量时必需**。
     * 
     * @example
     * // 使用字符串键
     * sourceIdKey: 'source'
     * 
     * // 使用函数
     * sourceIdKey: (doc) => doc.metadata.source
     */
    sourceIdKey?: StringOrDocFunc
    
    /**
     * 清理文档时使用的批量大小
     * 
     * @default 1000
     * 
     * @example
     * cleanupBatchSize: 500  // 每批清理 500 个文档
     */
    cleanupBatchSize?: number
    
    /**
     * 即使文档存在于记录管理器中也强制更新
     * 
     * 如果使用更新的嵌入重新索引，这很有用。
     * 
     * @default false
     * 
     * @example
     * forceUpdate: true  // 强制更新所有文档
     */
    forceUpdate?: boolean

    /**
     * 向量存储名称（用于命名空间）
     * 
     * @example
     * vectorStoreName: 'my-store'
     */
    vectorStoreName?: string
}

/**
 * 批量处理函数
 * 
 * 将数组分割为指定大小的批次
 * 
 * @param size - 每批的大小
 * @param iterable - 要分割的数组
 * @returns 批次数组
 * 
 * @example
 * const items = [1, 2, 3, 4, 5, 6, 7]
 * const batches = _batch(3, items)
 * console.log(batches)  // [[1, 2, 3], [4, 5, 6], [7]]
 */
export function _batch<T>(size: number, iterable: T[]): T[][] {
    const batches: T[][] = []
    let currentBatch: T[] = []

    iterable.forEach((item) => {
        currentBatch.push(item)

        // 当当前批次达到指定大小时，添加到批次数组并重置
        if (currentBatch.length >= size) {
            batches.push(currentBatch)
            currentBatch = []
        }
    })

    // 添加剩余的项
    if (currentBatch.length > 0) {
        batches.push(currentBatch)
    }

    return batches
}

/**
 * 去重函数
 * 
 * 按顺序对哈希文档进行去重，保留第一次出现的文档
 * 
 * @param hashedDocuments - 哈希文档数组
 * @returns 去重后的哈希文档数组
 * 
 * @throws Error - 如果文档没有哈希值
 * 
 * @example
 * const docs = [
 *   { hash_: 'abc', ... },
 *   { hash_: 'def', ... },
 *   { hash_: 'abc', ... }  // 重复
 * ]
 * const deduplicated = _deduplicateInOrder(docs)
 * console.log(deduplicated.length)  // 2
 */
export function _deduplicateInOrder(hashedDocuments: HashedDocumentInterface[]): HashedDocumentInterface[] {
    const seen = new Set<string>()
    const deduplicated: HashedDocumentInterface[] = []

    for (const hashedDoc of hashedDocuments) {
        if (!hashedDoc.hash_) {
            throw new Error('Hashed document does not have a hash')
        }

        // 只保留第一次出现的哈希
        if (!seen.has(hashedDoc.hash_)) {
            seen.add(hashedDoc.hash_)
            deduplicated.push(hashedDoc)
        }
    }
    return deduplicated
}

/**
 * 获取源 ID 分配器函数
 * 
 * 根据 sourceIdKey 类型返回相应的源 ID 获取函数
 * 
 * @param sourceIdKey - 源 ID 键或函数
 * @returns 源 ID 获取函数
 * 
 * @throws Error - 如果 sourceIdKey 类型无效
 * 
 * @example
 * // 使用字符串键
 * const assigner1 = _getSourceIdAssigner('source')
 * const sourceId1 = assigner1(doc)
 * 
 * // 使用函数
 * const assigner2 = _getSourceIdAssigner((doc) => doc.metadata.source)
 * const sourceId2 = assigner2(doc)
 * 
 * // 不使用源 ID
 * const assigner3 = _getSourceIdAssigner(null)
 * const sourceId3 = assigner3(doc)  // null
 */
export function _getSourceIdAssigner(sourceIdKey: StringOrDocFunc | null): (doc: DocumentInterface) => string | null {
    if (sourceIdKey === null) {
        return (_doc: DocumentInterface) => null
    } else if (typeof sourceIdKey === 'string') {
        return (doc: DocumentInterface) => doc.metadata[sourceIdKey]
    } else if (typeof sourceIdKey === 'function') {
        return sourceIdKey
    } else {
        throw new Error(`sourceIdKey should be null, a string or a function, got ${typeof sourceIdKey}`)
    }
}

/**
 * 检查是否为基础文档加载器
 * 
 * 类型守卫函数，用于检查对象是否实现了 BaseDocumentLoader 接口
 * 
 * @param arg - 要检查的对象
 * @returns 是否为基础文档加载器
 * 
 * @example
 * const loader = new PDFLoader('example.pdf')
 * if (_isBaseDocumentLoader(loader)) {
 *   const docs = await loader.load()
 * }
 */
export const _isBaseDocumentLoader = (arg: any): arg is BaseDocumentLoader => {
    if ('load' in arg && typeof arg.load === 'function' && 'loadAndSplit' in arg && typeof arg.loadAndSplit === 'function') {
        return true
    }
    return false
}

/**
 * 索引参数接口
 * 
 * 定义了索引函数的输入参数
 * 
 * @example
 * const args: IndexArgs = {
 *   docsSource: new PDFLoader('example.pdf'),
 *   recordManager: new MyRecordManager(),
 *   vectorStore: new PineconeStore(),
 *   options: {
 *     batchSize: 100,
 *     cleanup: 'incremental'
 *   }
 * }
 */
interface IndexArgs {
    docsSource: BaseDocumentLoader | DocumentInterface[]  // 文档源：加载器或文档数组
    recordManager: ExtendedRecordManagerInterface             // 记录管理器
    vectorStore: VectorStore                             // 向量存储
    options?: IndexOptions                               // 索引选项
}

/**
 * 索引数据函数
 * 
 * 将文档源中的数据索引到向量存储中。
 * 
 * 索引功能使用管理器来跟踪向量存储中的文档。
 * 
 * 这使我们能够跟踪哪些文档已更新，哪些文档已删除，
 * 以及应该跳过哪些文档。
 * 
 * 目前，文档使用其哈希值进行索引，用户无法指定文档的 uid。
 * 
 * @param args - 索引参数
 * @param args.docsSource - 要索引的文档源。可以是 DocumentLoader 或文档列表。
 * @param args.recordManager - 用于跟踪索引文档的记录管理器。
 * @param args.vectorStore - 用于存储文档的向量存储。
 * @param args.options - 索引选项。
 * @returns 索引结果，包含添加、删除、更新、跳过的文档数量
 * 
 * @throws Error - 如果清理模式为增量但未提供 sourceIdKey
 * 
 * @example
 * const result = await index({
 *   docsSource: new PDFLoader('example.pdf'),
 *   recordManager: new MyRecordManager(),
 *   vectorStore: new PineconeStore(),
 *   options: {
 *     batchSize: 100,
 *     cleanup: 'incremental',
 *     sourceIdKey: 'source'
 *   }
 * })
 * console.log(`Added: ${result.numAdded}`)
 * console.log(`Deleted: ${result.numDeleted}`)
 * console.log(`Updated: ${result.numUpdated}`)
 * console.log(`Skipped: ${result.numSkipped}`)
 */
export async function index(args: IndexArgs): Promise<IndexingResult> {
    const { docsSource, recordManager, vectorStore, options } = args
    const { batchSize = 100, cleanup, sourceIdKey, cleanupBatchSize = 1000, forceUpdate = false, vectorStoreName } = options ?? {}

    // 验证：增量清理需要 sourceIdKey
    if (cleanup === 'incremental' && !sourceIdKey) {
        throw new Error("sourceIdKey is required when cleanup mode is incremental. Please provide through 'options.sourceIdKey'.")
    }

    // 如果指定了向量存储名称，更新命名空间
    if (vectorStoreName) {
        ;(recordManager as any).namespace = (recordManager as any).namespace + '_' + vectorStoreName
    }

    // 加载文档
    const docs = _isBaseDocumentLoader(docsSource) ? await docsSource.load() : docsSource

    // 获取源 ID 分配器
    const sourceIdAssigner = _getSourceIdAssigner(sourceIdKey ?? null)

    // 获取索引开始时间
    const indexStartDt = await recordManager.getTime()
    
    // 初始化计数器
    let numAdded = 0
    let addedDocs: Document[] = []
    let numDeleted = 0
    let numUpdated = 0
    let numSkipped = 0
    let totalKeys = 0

    // 将文档分割为批次
    const batches = _batch<DocumentInterface>(batchSize ?? 100, docs)

    // 处理每个批次
    for (const batch of batches) {
        // 去重哈希文档
        const hashedDocs = _deduplicateInOrder(batch.map((doc) => _HashedDocument.fromDocument(doc)))

        // 获取源 ID
        const sourceIds = hashedDocs.map((doc) => sourceIdAssigner(doc))

        // 验证：增量清理需要源 ID
        if (cleanup === 'incremental') {
            hashedDocs.forEach((_hashedDoc, index) => {
                const source = sourceIds[index]
                if (source === null) {
                    throw new Error('sourceIdKey must be provided when cleanup is incremental')
                }
            })
        }

        // 检查文档是否已存在
        const batchExists = await recordManager.exists(hashedDocs.map((doc) => doc.uid))

        // 准备索引数据
        const uids: string[] = []
        const docsToIndex: DocumentInterface[] = []
        const docsToUpdate: Array<{ uid: string; docId: string }> = []
        const seenDocs = new Set<string>()
        
        hashedDocs.forEach((hashedDoc, i) => {
            const docExists = batchExists[i]
            if (docExists) {
                // 文档已存在
                if (forceUpdate) {
                    // 强制更新：标记为已见
                    seenDocs.add(hashedDoc.uid)
                } else {
                    // 不强制更新：跳过
                    docsToUpdate.push({ uid: hashedDoc.uid, docId: hashedDoc.metadata.docId as string })
                    return
                }
            }
            // 新文档：添加到索引列表
            uids.push(hashedDoc.uid)
            docsToIndex.push(hashedDoc.toDocument())
        })

        // 更新已存在的文档（跳过）
        if (docsToUpdate.length > 0) {
            await recordManager.update(docsToUpdate, { timeAtLeast: indexStartDt })
            numSkipped += docsToUpdate.length
        }

        // 索引新文档
        if (docsToIndex.length > 0) {
            await vectorStore.addDocuments(docsToIndex, { ids: uids })
            const newDocs = docsToIndex.map((docs) => ({
                pageContent: docs.pageContent,
                metadata: docs.metadata
            }))
            addedDocs.push(...newDocs)
            numAdded += docsToIndex.length - seenDocs.size
            numUpdated += seenDocs.size
        }

        // 更新记录管理器
        await recordManager.update(
            hashedDocs.map((doc) => ({ uid: doc.uid, docId: doc.metadata.docId as string })),
            { timeAtLeast: indexStartDt, groupIds: sourceIds }
        )

        // 增量清理：删除旧文档
        if (cleanup === 'incremental') {
            sourceIds.forEach((sourceId) => {
                if (!sourceId) throw new Error('Source id cannot be null')
            })
            const uidsToDelete = await recordManager.listKeys({
                before: indexStartDt,
                groupIds: sourceIds
            })
            await vectorStore.delete({ ids: uidsToDelete })
            await recordManager.deleteKeys(uidsToDelete)
            numDeleted += uidsToDelete.length
        }
    }

    // 全量清理：删除所有旧文档
    if (cleanup === 'full') {
        let uidsToDelete = await recordManager.listKeys({
            before: indexStartDt,
            limit: cleanupBatchSize
        })
        while (uidsToDelete.length > 0) {
            await vectorStore.delete({ ids: uidsToDelete })
            await recordManager.deleteKeys(uidsToDelete)
            numDeleted += uidsToDelete.length
            uidsToDelete = await recordManager.listKeys({
                before: indexStartDt,
                limit: cleanupBatchSize
            })
        }
    }

    // 获取总键数
    totalKeys = (await recordManager.listKeys({})).length

    return {
        numAdded,
        numDeleted,
        numUpdated,
        numSkipped,
        totalKeys,
        addedDocs
    }
}
