/**
 * Flowise 评估相关接口定义模块
 * 
 * @module @flowise/components/Interface.Evaluation
 * @description 定义了评估系统的数据结构和接口
 * 
 * 该模块负责：
 * - 定义数据集（Dataset）的数据结构
 * - 定义评估（Evaluation）的数据结构
 * - 定义评估运行（Evaluation Run）的数据结构
 * - 定义评估状态枚举
 * 
 * @dependencies
 * - 无外部依赖
 * 
 * @usage
 * ```typescript
 * import { IDataset, IDatasetRow, EvaluationStatus, IEvaluation, IEvaluationRun } from '@flowise/components'
 * 
 * // 创建数据集
 * const dataset: IDataset = {
 *   id: 'dataset-123',
 *   name: 'My Dataset',
 *   createdDate: new Date(),
 *   updatedDate: new Date()
 * }
 * 
 * // 创建评估
 * const evaluation: IEvaluation = {
 *   id: 'eval-456',
 *   name: 'My Evaluation',
 *   chatflowId: 'flow-789',
 *   chatflowName: 'My Chatflow',
 *   datasetId: 'dataset-123',
 *   datasetName: 'My Dataset',
 *   evaluationType: 'rag',
 *   average_metrics: '{"accuracy": 0.85}',
 *   status: EvaluationStatus.COMPLETED,
 *   runDate: new Date()
 * }
 * 
 * // 创建评估运行
 * const evaluationRun: IEvaluationRun = {
 *   id: 'run-012',
 *   evaluationId: 'eval-456',
 *   input: 'What is the capital of France?',
 *   expectedOutput: 'Paris',
 *   actualOutput: 'Paris',
 *   metrics: '{"correctness": 1}',
 *   runDate: new Date(),
 *   reasoning: 'The answer is correct.',
 *   score: 1.0
 * }
 * ```
 */

// Evaluation Related Interfaces

/**
 * 数据集接口
 * 
 * 表示一个评估数据集，包含多个测试用例
 * 
 * @example
 * const dataset: IDataset = {
 *   id: 'dataset-123',
 *   name: 'RAG Evaluation Dataset',
 *   createdDate: new Date('2024-01-01'),
 *   updatedDate: new Date('2024-01-15')
 * }
 */
export interface IDataset {
    id: string           // 数据集唯一标识符
    name: string         // 数据集名称
    createdDate: Date    // 创建日期
    updatedDate: Date    // 最后更新日期
}

/**
 * 数据集行接口
 * 
 * 表示数据集中的单个测试用例
 * 
 * @example
 * const datasetRow: IDatasetRow = {
 *   id: 'row-456',
 *   datasetId: 'dataset-123',
 *   input: 'What is the capital of France?',
 *   output: 'Paris',
 *   updatedDate: new Date('2024-01-15')
 * }
 */
export interface IDatasetRow {
    id: string           // 行唯一标识符
    datasetId: string    // 所属数据集 ID
    input: string        // 输入问题/提示词
    output: string       // 预期输出（答案）
    updatedDate: Date    // 最后更新日期
}

/**
 * 评估状态枚举
 * 
 * 定义评估任务的可能状态
 * 
 * @example
 * // 待处理的评估
 * const status = EvaluationStatus.PENDING
 * 
 * // 已完成的评估
 * const status = EvaluationStatus.COMPLETED
 */
export enum EvaluationStatus {
    PENDING = 'pending',      // 等待处理
    COMPLETED = 'completed'    // 已完成
}

/**
 * 评估接口
 * 
 * 表示一个完整的评估任务，包含多个评估运行
 * 
 * @example
 * const evaluation: IEvaluation = {
 *   id: 'eval-789',
 *   name: 'RAG Accuracy Test',
 *   chatflowId: 'flow-012',
 *   chatflowName: 'Customer Support Bot',
 *   datasetId: 'dataset-123',
 *   datasetName: 'RAG Evaluation Dataset',
 *   evaluationType: 'rag',
 *   average_metrics: '{"accuracy": 0.85, "f1": 0.82}',
 *   status: EvaluationStatus.COMPLETED,
 *   runDate: new Date('2024-01-15T10:30:00Z')
 * }
 */
export interface IEvaluation {
    id: string              // 评估唯一标识符
    name: string            // 评估名称
    chatflowId: string      // 关联的聊天流 ID
    chatflowName: string    // 关联的聊天流名称
    datasetId: string       // 关联的数据集 ID
    datasetName: string     // 关联的数据集名称
    evaluationType: string  // 评估类型（如 'rag', 'qa' 等）
    average_metrics: string // 平均指标（JSON 字符串）
    status: string          // 评估状态（使用 EvaluationStatus 枚举）
    runDate: Date          // 评估运行日期
}

/**
 * 评估运行接口
 * 
 * 表示评估任务中的单个测试运行
 * 
 * @example
 * const evaluationRun: IEvaluationRun = {
 *   id: 'run-345',
 *   evaluationId: 'eval-789',
 *   input: 'What is the capital of France?',
 *   expectedOutput: 'Paris',
 *   actualOutput: 'Paris',
 *   metrics: '{"correctness": 1, "relevance": 1}',
 *   runDate: new Date('2024-01-15T10:31:00Z'),
 *   reasoning: 'The model correctly identified Paris as the capital of France.',
 *   score: 1.0
 * }
 */
export interface IEvaluationRun {
    id: string              // 运行唯一标识符
    evaluationId: string   // 所属评估 ID
    input: string          // 输入问题/提示词
    expectedOutput: string // 预期输出
    actualOutput: string   // 实际输出
    metrics: string        // 运行指标（JSON 字符串）
    runDate: Date          // 运行日期
    reasoning: string       // 推理过程/解释
    score: number          // 得分（0-1 或其他评分标准）
}
