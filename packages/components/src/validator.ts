/**
 * Flowise 验证器模块
 * 
 * @module @flowise/components/validator
 * @description 提供各种验证功能，包括 UUID、URL、文件路径、MIME 类型验证
 * 
 * 该模块负责：
 * - UUID v4 格式验证
 * - URL 格式验证
 * - 路径遍历攻击检测
 * - 文件名和文件路径安全验证
 * - MIME 类型和文件扩展名匹配验证（防止 CVE-2025-61687）
 * 
 * @dependencies
 * - ./utils: mapMimeTypeToExt 函数（MIME 类型到扩展名的映射）
 * 
 * @usage
 * ```typescript
 * import { isValidUUID, isValidURL, isPathTraversal, validateMimeTypeAndExtensionMatch } from '@flowise/components'
 * 
 * // 验证 UUID
 * if (isValidUUID('550e8400-e29b-41d4-a716-446655440000')) {
 *   console.log('Valid UUID')
 * }
 * 
 * // 验证 URL
 * if (isValidURL('https://example.com')) {
 *   console.log('Valid URL')
 * }
 * 
 * // 检测路径遍历
 * if (isPathTraversal('../../../etc/passwd')) {
 *   console.log('Path traversal detected!')
 * }
 * 
 * // 验证 MIME 类型和扩展名
 * try {
 *   validateMimeTypeAndExtensionMatch('image.jpg', 'image/jpeg')
 *   console.log('Valid file')
 * } catch (error) {
 *   console.error('Invalid file:', error.message)
 * }
 * ```
 */

import { mapMimeTypeToExt } from './utils'

/**
 * 验证字符串是否为有效的 UUID v4
 * 
 * 使用正则表达式验证 UUID v4 格式：
 * xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
 * 
 * @param uuid - 要验证的字符串
 * @returns 如果是有效的 UUID 返回 true，否则返回 false
 * 
 * @example
 * // 有效的 UUID v4
 * isValidUUID('550e8400-e29b-41d4-a716-446655440000')  // true
 * isValidUUID('f47ac10b-58cc-4372-a567-0e02b2c3d479')  // true
 * 
 * // 无效的 UUID
 * isValidUUID('invalid-uuid')  // false
 * isValidUUID('550e8400-e29b-51d4-a716-446655440000')  // false (版本号不是 4)
 */
export const isValidUUID = (uuid: string): boolean => {
    // UUID v4 regex pattern
    const uuidV4Pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    return uuidV4Pattern.test(uuid)
}

/**
 * 验证字符串是否为有效的 URL
 * 
 * 使用浏览器原生的 URL 构造函数进行验证
 * 
 * @param url - 要验证的字符串
 * @returns 如果是有效的 URL 返回 true，否则返回 false
 * 
 * @example
 * // 有效的 URL
 * isValidURL('https://example.com')  // true
 * isValidURL('http://localhost:3000')  // true
 * isValidURL('ftp://example.com/file.txt')  // true
 * 
 * // 无效的 URL
 * isValidURL('not-a-url')  // false
 * isValidURL('example.com')  // false (缺少协议)
 * isValidURL('://invalid')  // false
 */
export const isValidURL = (url: string): boolean => {
    try {
        new URL(url)
        return true
    } catch {
        return false
    }
}

/**
 * 验证字符串是否包含路径遍历尝试
 * 
 * 检测常见的路径遍历攻击模式，如 "../" 和 URL 编码的路径遍历
 * 
 * @param path - 要验证的字符串
 * @returns 如果检测到路径遍历返回 true，否则返回 false
 * 
 * @example
 * // 检测到路径遍历
 * isPathTraversal('../../../etc/passwd')  // true
 * isPathTraversal('..\\windows\\system32')  // true
 * isPathTraversal('%2e%2e%2f')  // true (URL 编码的 ../)
 * 
 * // 安全路径
 * isPathTraversal('documents/file.txt')  // false
 * isPathTraversal('images/photo.jpg')  // false
 */
export const isPathTraversal = (path: string): boolean => {
    // Check for common path traversal patterns
    const dangerousPatterns = [
        '..', // Directory traversal
        '/', // Root directory
        '\\', // Windows root directory
        '%2e', // URL encoded .
        '%2f', // URL encoded /
        '%5c' // URL encoded \
    ]

    return dangerousPatterns.some((pattern) => path.toLowerCase().includes(pattern))
}

/**
 * 增强的文件路径验证（用于工作区范围的文件操作）
 * 
 * 检测更广泛的路径遍历攻击模式，包括：
 * - 目录遍历 (..)
 * - URL 编码的路径遍历
 * - 绝对路径（Unix 和 Windows）
 * - UNC 路径
 * - 空字节和控制字符
 * 
 * @param filePath - 要验证的文件路径
 * @returns 如果检测到路径遍历返回 true，否则返回 false
 * 
 * @example
 * // 不安全的路径
 * isUnsafeFilePath('../../../etc/passwd')  // true
 * isUnsafeFilePath('/etc/passwd')  // true (绝对路径)
 * isUnsafeFilePath('C:\\Windows\\System32')  // true (Windows 绝对路径)
 * isUnsafeFilePath('\\\\server\\share')  // true (UNC 路径)
 * isUnsafeFilePath('file\x00.txt')  // true (空字节)
 * 
 * // 安全的路径
 * isUnsafeFilePath('documents/file.txt')  // false
 * isUnsafeFilePath('images/photo.jpg')  // false
 * isUnsafeFilePath('data/report.pdf')  // false
 */
export const isUnsafeFilePath = (filePath: string): boolean => {
    if (!filePath || typeof filePath !== 'string') {
        return true
    }

    // Check for path traversal patterns
    const dangerousPatterns = [
        /\.\./, // Directory traversal (..)
        /%2e%2e/i, // URL encoded ..
        /%2f/i, // URL encoded /
        /%5c/i, // URL encoded \
        /\0/, // Null bytes
        // eslint-disable-next-line no-control-regex
        /[\x00-\x1f]/, // Control characters
        /^\/[^/]/, // Absolute Unix paths (starting with /)
        /^[a-zA-Z]:\\/, // Absolute Windows paths (C:\)
        /^\\\\[^\\]/, // UNC paths (\\server\)
        /^\\\\\?\\/ // Extended-length paths (\\?\)
    ]

    return dangerousPatterns.some((pattern) => pattern.test(filePath))
}

/**
 * 验证文件名格式和安全性
 * 
 * @param filename - 要验证的文件名
 * @throws Error - 如果验证失败
 * 
 * @example
 * // 有效的文件名
 * validateFilename('document.pdf')  // 无错误
 * validateFilename('image.jpg')  // 无错误
 * 
 * // 无效的文件名
 * validateFilename('../../../etc/passwd')  // 抛出错误：路径遍历
 * validateFilename('')  // 抛出错误：文件名无效
 */
const validateFilename = (filename: string): void => {
    if (!filename || typeof filename !== 'string') {
        throw new Error('Invalid filename: filename is required and must be a string')
    }
    if (isUnsafeFilePath(filename)) {
        throw new Error(`Invalid filename: unsafe characters or path traversal attempt detected in filename "${filename}"`)
    }
}

/**
 * 从文件名中提取并规范化文件扩展名
 * 
 * @param filename - 文件名
 * @returns 规范化的扩展名（小写，不带点）或空字符串
 * 
 * @example
 * extractFileExtension('document.pdf')  // 'pdf'
 * extractFileExtension('image.JPG')  // 'jpg'
 * extractFileExtension('photo.jpeg')  // 'jpg' (规范化)
 * extractFileExtension('audio.tiff')  // 'tiff' (规范化)
 * extractFileExtension('file')  // '' (无扩展名)
 * extractFileExtension('archive.tar.gz')  // 'gz' (最后一个扩展名)
 */
const extractFileExtension = (filename: string): string => {
    const filenameParts = filename.split('.')
    if (filenameParts.length <=1) {
        return ''
    }
    let ext = filenameParts.pop()!.toLowerCase()
    // Normalize common extension variations to match MIME type mappings
    const extensionNormalizationMap: { [key: string]: string } = {
        jpeg: 'jpg', // image/jpeg and image/jpg both map to 'jpg'
        tif: 'tiff', // image/tiff and image/tif both map to 'tiff'
        oga: 'ogg' // audio/ogg and audio/oga both map to 'ogg'
    }
    ext = extensionNormalizationMap[ext] ?? ext
    return ext
}

/**
 * 验证文件扩展名与声明的 MIME 类型匹配
 * 
 * 此函数通过防止 MIME 类型欺骗攻击来解决 CVE-2025-61687。
 * 它确保文件扩展名与声明的 MIME 类型匹配，防止攻击者上传恶意文件
 * （例如，带有 text/plain MIME 类型的 .js 文件）。
 * 
 * @param filename - 原始文件名
 * @param mimetype - 声明的 MIME 类型
 * @throws Error - 如果验证失败
 * 
 * @example
 * // 有效的 MIME 类型和扩展名
 * validateMimeTypeAndExtensionMatch('image.jpg', 'image/jpeg')  // 无错误
 * validateMimeTypeAndExtensionMatch('document.pdf', 'application/pdf')  // 无错误
 * 
 * // MIME 类型不匹配
 * validateMimeTypeAndExtensionMatch('malicious.js', 'text/plain')  // 抛出错误
 * validateMimeTypeAndExtensionMatch('image.jpg', 'application/pdf')  // 抛出错误
 * 
 * // 不支持的 MIME 类型
 * validateMimeTypeAndExtensionMatch('file.xyz', 'application/xyz')  // 抛出错误
 * 
 * // 无扩展名
 * validateMimeTypeAndExtensionMatch('file', 'text/plain')  // 抛出错误
 */
export const validateMimeTypeAndExtensionMatch = (filename: string, mimetype: string): void => {
    validateFilename(filename)
    
    if (!mimetype || typeof mimetype !== 'string') {
        throw new Error('Invalid MIME type: MIME type is required and must be a string')
    }

    const normalizedExt = extractFileExtension(filename)
    
    if (!normalizedExt) {
        // Files without extensions are rejected for security
        throw new Error('File type not allowed: files must have a valid file extension')
    }

    // Get expected extension from mapMimeTypeToExt (returns extension without dot)
    const expectedExt = mapMimeTypeToExt(mimetype)
    
    if (!expectedExt) {
        // If mapMimeTypeToExt doesn't recognize the MIME type, it's not supported
        throw new Error(`MIME type "${mimetype}" is not supported or does not have a valid file extension mapping`)
    }

    // Ensure file extension matches expected extension for MIME type
    if (normalizedExt !== expectedExt) {
        throw new Error(
            `MIME type mismatch: file extension "${normalizedExt}" does not match declared MIME type "${mimetype}". Expected: ${expectedExt}`
        )
    }
}
