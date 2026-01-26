/**
 * Flowise 错误处理工具模块
 * 
 * @module @flowise/components/error
 * @description 提供错误消息提取和类型安全的错误处理工具
 * 
 * 该模块负责：
 * - 类型安全的错误消息提取
 * - 处理各种类型的错误对象
 * - 支持循环引用等特殊情况的错误处理
 * 
 * @dependencies
 * - 无外部依赖
 * 
 * @usage
 * ```typescript
 * import { getErrorMessage } from '@flowise/components'
 * 
 * try {
 *   // 可能抛出错误的代码
 * } catch (error) {
 *   const message = getErrorMessage(error)
 *   console.error('Error:', message)
 * }
 * ```
 */

/**
 * 带有消息的错误对象类型
 * 
 * 用于类型守卫，确保对象具有 message 属性
 * 
 * @example
 * const error: ErrorWithMessage = {
 *   message: 'Something went wrong'
 * }
 */
type ErrorWithMessage = {
    message: string
}

/**
 * 检查对象是否为带有消息的错误
 * 
 * 类型守卫函数，用于在运行时检查对象是否具有 message 属性
 * 
 * @param error - 要检查的对象
 * @returns 是否为带有消息的错误
 * 
 * @example
 * const error = new Error('test')
 * if (isErrorWithMessage(error)) {
 *   console.log(error.message)  // 'test'
 * }
 */
const isErrorWithMessage = (error: unknown): error is ErrorWithMessage => {
    return (
        typeof error === 'object' && error !== null && 'message' in error && typeof (error as Record<string, unknown>).message === 'string'
    )
}

/**
 * 将未知值转换为带有消息的错误
 * 
 * 尝试将任何值转换为 Error 对象，优先使用现有的 message 属性
 * 
 * @param maybeError - 可能是错误的值
 * @returns 带有消息的错误对象
 * 
 * @example
 * // 标准错误
 * const error1 = toErrorWithMessage(new Error('test'))
 * console.log(error1.message)  // 'test'
 * 
 * // 带有 message 的对象
 * const error2 = toErrorWithMessage({ message: 'custom error' })
 * console.log(error2.message)  // 'custom error'
 * 
 * // 其他类型
 * const error3 = toErrorWithMessage(123)
 * console.log(error3.message)  // '123'
 * 
 * // 循环引用
 * const obj: any = {}
 * obj.self = obj
 * const error4 = toErrorWithMessage(obj)
 * console.log(error4.message)  // '[object Object]'
 */
const toErrorWithMessage = (maybeError: unknown): ErrorWithMessage => {
    // 如果已经是带有消息的错误，直接返回
    if (isErrorWithMessage(maybeError)) return maybeError

    try {
        // 尝试将值序列化为 JSON 字符串
        return new Error(JSON.stringify(maybeError))
    } catch {
        // 如果序列化失败（例如循环引用），使用 String() 转换
        // fallback in case there's an error stringifying maybeError
        // like with circular references for example.
        return new Error(String(maybeError))
    }
}

/**
 * 获取错误消息
 * 
 * 从任何类型的错误或对象中提取错误消息
 * 
 * @param error - 错误对象或任何值
 * @returns 错误消息字符串
 * 
 * @example
 * // 标准错误
 * try {
 *   throw new Error('Something went wrong')
 * } catch (error) {
 *   const message = getErrorMessage(error)
 *   console.log(message)  // 'Something went wrong'
 * }
 * 
 * // 字符串
 * const message1 = getErrorMessage('Custom error message')
 * console.log(message1)  // 'Custom error message'
 * 
 * // 对象
 * const message2 = getErrorMessage({ message: 'Object error' })
 * console.log(message2)  // 'Object error'
 * 
 * // 数字
 * const message3 = getErrorMessage(404)
 * console.log(message3)  // '404'
 */
export const getErrorMessage = (error: unknown) => {
    return toErrorWithMessage(error).message
}
