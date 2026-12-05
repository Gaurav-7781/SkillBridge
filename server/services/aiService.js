const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const REQUEST_TIMEOUT_MS = 20000;

const QUIZ_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    questions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          questionText: { type: 'STRING' },
          options: { type: 'ARRAY', items: { type: 'STRING' } },
          correctAnswer: { type: 'STRING' },
          explanation: { type: 'STRING' },
        },
        required: ['questionText', 'options', 'correctAnswer', 'explanation'],
      },
    },
  },
  required: ['questions'],
};

const EXPLAIN_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    explanation: { type: 'STRING' },
    whySelected: { type: 'STRING' },
    takeaway: { type: 'STRING' },
  },
  required: ['explanation', 'whySelected', 'takeaway'],
};

class AiServiceError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AiServiceError';
    this.statusCode = statusCode;
  }
}

/**
 * Strips any potential key query parameter from error strings before logging.
 */
function sanitizeUpstreamMessage(msg) {
  if (!msg || typeof msg !== 'string') return 'Unknown upstream error';
  return msg.replace(/key=[^&\s]+/gi, 'key=[REDACTED]').slice(0, 200);
}

/**
 * Extracts and parses JSON from Gemini text output (handling optional markdown fences).
 */
function parseJsonResponse(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    console.warn('[AI] Empty text content in Gemini candidate response.');
    throw new AiServiceError('AI returned an empty response.', 502);
  }

  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.warn(`[AI] JSON parse failed: ${err.message}`);
    throw new AiServiceError('AI returned an invalid JSON response. Please try again.', 502);
  }
}

/**
 * Calls the Gemini generateContent REST API from the backend only.
 */
async function callGeminiJson(prompt, responseSchema, fetcher = fetch) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new AiServiceError(
      'AI service is not configured on the server (missing GEMINI_API_KEY).',
      503
    );
  }

  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const generationConfig = {
      responseMimeType: 'application/json',
      temperature: 0.4,
    };
    if (responseSchema) {
      generationConfig.responseSchema = responseSchema;
    }

    const response = await fetcher(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig,
      }),
    });

    if (response.status === 429) {
      console.warn(`[AI] Gemini rate limit hit (429) for model=${model}`);
      throw new AiServiceError(
        'AI service rate limit reached. Please wait a moment and try again.',
        429
      );
    }

    if (!response.ok) {
      let upstreamMsg = '';
      try {
        const errBody = await response.json();
        upstreamMsg = sanitizeUpstreamMessage(errBody?.error?.message || '');
      } catch {
        upstreamMsg = '';
      }

      console.error(
        `[AI] Gemini upstream error: status=${response.status} model=${model} message=${upstreamMsg || 'none'}`
      );

      if (response.status === 401 || response.status === 403) {
        throw new AiServiceError(
          'AI service authentication failed. Please verify the server GEMINI_API_KEY.',
          502
        );
      }

      if (response.status === 404) {
        throw new AiServiceError(
          `Configured AI model (${model}) is unavailable or unsupported.`,
          502
        );
      }

      if (response.status === 400) {
        throw new AiServiceError(
          `AI service rejected the request${upstreamMsg ? `: ${upstreamMsg}` : '.'}`,
          502
        );
      }

      throw new AiServiceError(
        `AI service request failed with status ${response.status}. Please try again later.`,
        502
      );
    }

    const payload = await response.json();
    const candidate = payload?.candidates?.[0];
    const parts = candidate?.content?.parts;

    if (!Array.isArray(parts) || parts.length === 0) {
      const blockReason = payload?.promptFeedback?.blockReason || 'none';
      const finishReason = candidate?.finishReason || 'unknown';
      console.warn(
        `[AI] Missing candidate content: model=${model} finishReason=${finishReason} blockReason=${blockReason}`
      );
      throw new AiServiceError('AI returned no candidate content. Please try again.', 502);
    }

    // Prefer non-thought text part for thinking-capable Gemini models
    const textPart =
      parts.find((p) => !p.thought && typeof p.text === 'string' && p.text.trim()) ||
      parts.find((p) => typeof p.text === 'string' && p.text.trim());

    return parseJsonResponse(textPart?.text);
  } catch (error) {
    if (error instanceof AiServiceError) {
      throw error;
    }
    if (error.name === 'AbortError') {
      console.warn(`[AI] Gemini request timed out after ${REQUEST_TIMEOUT_MS}ms (model=${model})`);
      throw new AiServiceError('AI service request timed out. Please try again.', 504);
    }
    console.error(`[AI] Network error calling Gemini: ${sanitizeUpstreamMessage(error.message)}`);
    throw new AiServiceError('Unable to reach AI service due to a network error.', 502);
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Validates that AI-generated quiz output matches strict structural rules.
 */
function validateGeneratedQuiz(parsed, expectedCount) {
  const rawQuestions = Array.isArray(parsed) ? parsed : parsed?.questions;

  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
    console.warn('[AI] Quiz validation failed: empty questions array.');
    throw new AiServiceError('AI generated no questions. Please try again.', 502);
  }

  const validated = [];

  for (let i = 0; i < Math.min(rawQuestions.length, expectedCount); i += 1) {
    const item = rawQuestions[i];
    if (!item || typeof item !== 'object') {
      console.warn(`[AI] Quiz validation failed: item ${i} is not an object.`);
      throw new AiServiceError('AI returned a malformed question item.', 502);
    }

    const questionText = typeof item.questionText === 'string' ? item.questionText.trim() : '';
    const explanation = typeof item.explanation === 'string' ? item.explanation.trim() : '';
    const correctAnswer = typeof item.correctAnswer === 'string' ? item.correctAnswer.trim() : '';
    const options = Array.isArray(item.options)
      ? item.options.map((o) => (typeof o === 'string' ? o.trim() : '')).filter(Boolean)
      : [];

    const uniqueOptions = Array.from(new Set(options));

    if (!questionText || !explanation || uniqueOptions.length !== 4 || !uniqueOptions.includes(correctAnswer)) {
      console.warn(
        `[AI] Quiz validation failed at item ${i}: hasText=${Boolean(questionText)} hasExp=${Boolean(
          explanation
        )} uniqueOpts=${uniqueOptions.length} answerInOpts=${uniqueOptions.includes(correctAnswer)}`
      );
      throw new AiServiceError(
        'AI returned an incomplete or malformed question structure. Please try again.',
        502
      );
    }

    validated.push({
      questionText,
      options: uniqueOptions,
      correctAnswer,
      explanation: explanation.slice(0, 500),
    });
  }

  if (validated.length !== expectedCount) {
    console.warn(
      `[AI] Quiz validation failed: expected ${expectedCount} questions, got ${validated.length}.`
    );
    throw new AiServiceError(
      `AI returned ${validated.length} of ${expectedCount} requested questions. Please try again.`,
      502
    );
  }

  return validated;
}

/**
 * Generates structured practice quiz questions for a skill, topic, and difficulty.
 */
async function generatePracticeQuiz({ skill, topic, difficulty, numberOfQuestions }, fetcher) {
  const prompt = [
    `Generate exactly ${numberOfQuestions} multiple-choice technical practice questions.`,
    `Skill: ${skill}`,
    `Topic: ${topic}`,
    `Difficulty: ${difficulty}`,
    'Rules:',
    '- Each question must have exactly 4 distinct answer options.',
    '- correctAnswer must be an exact character-for-character copy of one of the 4 options.',
    '- explanation must be concise (1-2 sentences).',
  ].join('\n');

  const parsed = await callGeminiJson(prompt, QUIZ_RESPONSE_SCHEMA, fetcher);
  return validateGeneratedQuiz(parsed, numberOfQuestions);
}

/**
 * Generates a concise explanation, answer feedback, and learning takeaway.
 */
async function explainPracticeAnswer(
  { question, options, selectedAnswer, correctAnswer, topic },
  fetcher
) {
  const prompt = [
    'You are a concise technical tutor.',
    `Topic: ${topic}`,
    `Question: ${question}`,
    `Options: ${options.join(' | ')}`,
    `Student Selected Answer: ${selectedAnswer || 'None'}`,
    `Correct Answer: ${correctAnswer}`,
    'Keep each field concise (under 300 characters):',
    '- explanation: simple explanation of the concept',
    '- whySelected: why the student selected answer is correct or incorrect',
    '- takeaway: one short actionable learning takeaway',
  ].join('\n');

  const parsed = await callGeminiJson(prompt, EXPLAIN_RESPONSE_SCHEMA, fetcher);

  const explanation = typeof parsed?.explanation === 'string' ? parsed.explanation.trim() : '';
  const whySelected = typeof parsed?.whySelected === 'string' ? parsed.whySelected.trim() : '';
  const takeaway = typeof parsed?.takeaway === 'string' ? parsed.takeaway.trim() : '';

  if (!explanation || !whySelected || !takeaway) {
    console.warn('[AI] Explanation validation failed: missing required fields.');
    throw new AiServiceError('AI returned an incomplete explanation. Please try again.', 502);
  }

  return {
    explanation: explanation.slice(0, 450),
    whySelected: whySelected.slice(0, 450),
    takeaway: takeaway.slice(0, 250),
  };
}

module.exports = {
  AiServiceError,
  generatePracticeQuiz,
  explainPracticeAnswer,
  validateGeneratedQuiz,
};
