/**
 * Flowise 后续提示词生成模块
 * 
 * @module @flowise/components/followUpPrompts
 * @description 基于对话历史生成后续问题
 * 
 * 该模块负责：
 * - 使用 LLM 基于对话历史生成后续问题
 * - 支持多个 LLM 提供商（Anthropic、OpenAI、Google、Mistral、Groq、Ollama）
 * - 使用结构化输出解析器确保返回格式正确
 * - 处理不同 LLM 的 API 调用差异
 * 
 * @dependencies
 * - @langchain/anthropic: Anthropic Claude 模型
 * - @langchain/google-genai: Google Gemini 模型
 * - @langchain/mistralai: Mistral AI 模型
 * - @langchain/openai: OpenAI 和 Azure OpenAI 模型
 * - @langchain/groq: Groq 模型
 * - ollama: Ollama 本地模型
 * - @langchain/core/prompts: 提示词模板
 * - @langchain/core/output_parsers: 结构化输出解析器
 * - zod: 数据验证库
 * - ./Interface: 类型定义
 * - ./utils: 凭据获取工具
 * 
 * @usage
 * ```typescript
 * import { generateFollowUpPrompts } from '@flowise/components'
 * 
 * const config: FollowUpPromptConfig = {
 *   status: true,
 *   selectedProvider: FollowUpPromptProvider.OPENAI,
 *   [FollowUpPromptProvider.OPENAI]: {
 *     credentialId: 'cred-123',
 *     modelName: 'gpt-4',
 *     baseUrl: 'https://api.openai.com/v1',
 *     prompt: 'Based on this conversation history: {history}\n\nGenerate 3 follow-up questions.',
 *     temperature: '0.7'
 *   }
 * }
 * 
 * const result = await generateFollowUpPrompts(
 *   config,
 *   'User: Hello\nAssistant: Hi there!',
 *   { chatId: 'chat-123' }
 * )
 * console.log(result.questions)  // ['How are you?', 'What can you do?', 'Tell me more']
 * ```
 */

import { FollowUpPromptConfig, FollowUpPromptProvider, ICommonObject } from './Interface'
import { getCredentialData } from './utils'
import { ChatAnthropic } from '@langchain/anthropic'
import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { ChatMistralAI } from '@langchain/mistralai'
import { ChatOpenAI, AzureChatOpenAI } from '@langchain/openai'
import { z } from 'zod'
import { PromptTemplate } from '@langchain/core/prompts'
import { StructuredOutputParser } from '@langchain/core/output_parsers'
import { ChatGroq } from '@langchain/groq'
import { Ollama } from 'ollama'

/**
 * 后续提示词类型定义
 * 
 * 使用 Zod 定义结构化输出格式
 * 
 * @example
 * const result = {
 *   questions: [
 *     'How can I help you today?',
 *     'What would you like to know?',
 *     'Do you have any other questions?'
 *   ]
 * }
 */
const FollowUpPromptType = z
    .object({
        questions: z.array(z.string())
    })
    .describe('Generate Follow Up Prompts')

/**
 * 生成后续提示词函数
 * 
 * 基于对话历史使用配置的 LLM 生成后续问题
 * 
 * @param followUpPromptsConfig - 后续提示词配置
 * @param apiMessageContent - API 消息内容（对话历史）
 * @param options - 选项对象（包含 chatId 等）
 * @returns 包含问题列表的对象，如果配置未启用则返回 undefined
 * 
 * @example
 * const config: FollowUpPromptConfig = {
 *   status: true,
 *   selectedProvider: FollowUpPromptProvider.OPENAI,
 *   [FollowUpPromptProvider.OPENAI]: {
 *     credentialId: 'cred-123',
 *     modelName: 'gpt-4',
 *     baseUrl: 'https://api.openai.com/v1',
 *     prompt: 'Based on this conversation history: {history}\n\nGenerate 3 follow-up questions.',
 *     temperature: '0.7'
 *   }
 * }
 * 
 * const result = await generateFollowUpPrompts(
 *   config,
 *   'User: Hello\nAssistant: Hi there!',
 *   { chatId: 'chat-123' }
 * )
 * console.log(result.questions)
 */
export const generateFollowUpPrompts = async (
    followUpPromptsConfig: FollowUpPromptConfig,
    apiMessageContent: string,
    options: ICommonObject
) => {
    // 检查配置是否存在
    if (followUpPromptsConfig) {
        // 如果未启用，返回 undefined
        if (!followUpPromptsConfig.status) return undefined
        
        // 获取选定提供者的配置
        const providerConfig = followUpPromptsConfig[followUpPromptsConfig.selectedProvider]
        if (!providerConfig) return undefined
        
        // 获取凭据数据
        const credentialId = providerConfig.credentialId as string
        const credentialData = await getCredentialData(credentialId ?? '', options)
        
        // 替换提示词中的 {history} 占位符
        const followUpPromptsPrompt = providerConfig.prompt.replace('{history}', apiMessageContent)
        
        // 根据选定的提供者调用相应的 LLM
        switch (followUpPromptsConfig.selectedProvider) {
            case FollowUpPromptProvider.ANTHROPIC: {
                // Anthropic Claude 模型
                const llm = new ChatAnthropic({
                    apiKey: credentialData.anthropicApiKey,
                    model: providerConfig.modelName,
                    temperature: parseFloat(`${providerConfig.temperature}`)
                })
                // @ts-ignore
                const structuredLLM = llm.withStructuredOutput(FollowUpPromptType)
                const structuredResponse = await structuredLLM.invoke(followUpPromptsPrompt)
                return structuredResponse
            }
            case FollowUpPromptProvider.AZURE_OPENAI: {
                // Azure OpenAI 模型
                const azureOpenAIApiKey = credentialData['azureOpenAIApiKey']
                const azureOpenAIApiInstanceName = credentialData['azureOpenAIApiInstanceName']
                const azureOpenAIApiDeploymentName = credentialData['azureOpenAIApiDeploymentName']
                const azureOpenAIApiVersion = credentialData['azureOpenAIApiVersion']
                
                const llm = new AzureChatOpenAI({
                    azureOpenAIApiKey,
                    azureOpenAIApiInstanceName,
                    azureOpenAIApiDeploymentName,
                    azureOpenAIApiVersion,
                    model: providerConfig.modelName,
                    temperature: parseFloat(`${providerConfig.temperature}`)
                })
                // use structured output parser because withStructuredOutput is not working
                const parser = StructuredOutputParser.fromZodSchema(FollowUpPromptType as any)
                const formatInstructions = parser.getFormatInstructions()
                const prompt = PromptTemplate.fromTemplate(`
                    ${providerConfig.prompt}
                                    
                    {format_instructions}
                `)
                const chain = prompt.pipe(llm).pipe(parser)
                const structuredResponse = await chain.invoke({
                    history: apiMessageContent,
                    format_instructions: formatInstructions
                })
                return structuredResponse
            }
            case FollowUpPromptProvider.GOOGLE_GENAI: {
                // Google Gemini 模型
                const model = new ChatGoogleGenerativeAI({
                    apiKey: credentialData.googleGenerativeAPIKey,
                    model: providerConfig.modelName,
                    temperature: parseFloat(`${providerConfig.temperature}`)
                })
                const structuredLLM = model.withStructuredOutput(FollowUpPromptType)
                const structuredResponse = await structuredLLM.invoke(followUpPromptsPrompt)
                return structuredResponse
            }
            case FollowUpPromptProvider.MISTRALAI: {
                // Mistral AI 模型
                const model = new ChatMistralAI({
                    apiKey: credentialData.mistralAIAPIKey,
                    model: providerConfig.modelName,
                    temperature: parseFloat(`${providerConfig.temperature}`)
                })
                // @ts-ignore
                const structuredLLM = model.withStructuredOutput(FollowUpPromptType)
                const structuredResponse = await structuredLLM.invoke(followUpPromptsPrompt)
                return structuredResponse
            }
            case FollowUpPromptProvider.OPENAI: {
                // OpenAI 模型
                const model = new ChatOpenAI({
                    apiKey: credentialData.openAIApiKey,
                    model: providerConfig.modelName,
                    temperature: parseFloat(`${providerConfig.temperature}`),
                    useResponsesApi: true
                })
                // @ts-ignore
                const structuredLLM = model.withStructuredOutput(FollowUpPromptType)
                const structuredResponse = await structuredLLM.invoke(followUpPromptsPrompt)
                return structuredResponse
            }
            case FollowUpPromptProvider.GROQ: {
                // Groq 模型
                const llm = new ChatGroq({
                    apiKey: credentialData.groqApiKey,
                    model: providerConfig.modelName,
                    temperature: parseFloat(`${providerConfig.temperature}`)
                })
                const structuredLLM = llm.withStructuredOutput(FollowUpPromptType)
                const structuredResponse = await structuredLLM.invoke(followUpPromptsPrompt)
                return structuredResponse
            }
            case FollowUpPromptProvider.OLLAMA: {
                // Ollama 本地模型
                const ollamaClient = new Ollama({
                    host: providerConfig.baseUrl || 'http://127.0.0.1:11434'
                })
                
                // Ollama 使用不同的 API 格式
                const response = await ollamaClient.chat({
                    model: providerConfig.modelName,
                    messages: [
                        {
                            role: 'user',
                            content: followUpPromptsPrompt
                        }
                    ],
                    format: {
                        type: 'object',
                        properties: {
                            questions: {
                                type: 'array',
                                items: {
                                    type: 'string'
                                },
                                minItems: 3,
                                maxItems: 3,
                                description: 'Three follow-up questions based on the conversation history'
                            }
                        },
                        required: ['questions'],
                        additionalProperties: false
                    },
                    options: {
                        temperature: parseFloat(`${providerConfig.temperature}`)
                    }
                })
                const result = FollowUpPromptType.parse(JSON.parse(response.message.content))
                return result
            }
        }
    } else {
        // 如果没有配置，返回 undefined
        return undefined
    }
}
