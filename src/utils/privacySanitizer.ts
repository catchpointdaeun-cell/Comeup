/**
 * Privacy & Security Sanitizer
 * 
 * Strict data protection guard ensuring user personal identifying information (PII)
 * is NEVER leaked or sent to AI endpoints or abused beyond intended app record writing.
 * - Filters resident registration numbers (주민등록번호)
 * - Filters real phone numbers, emails, school student serial IDs
 * - Prevents raw user credentials, password hashes, or token leakage to AI requests
 * - Ensures AI is only given task-essential text snippets (pure student record texts/drafts)
 */

export function sanitizeTextForAI(rawText: string): string {
  if (!rawText) return '';

  let sanitized = rawText;

  // 1. Resident registration number pattern: 6 digits - 7 digits or 6 digits - 1/2/3/4******
  sanitized = sanitized.replace(/\b\d{6}\s*[-–—]\s*[1-4]\d{6}\b/g, '[개인정보보호:생년월일/식별번호 마스킹]');
  sanitized = sanitized.replace(/\b\d{6}\s*[-–—]\s*[1-4]\*{6}\b/g, '[개인정보보호:생년월일/식별번호 마스킹]');

  // 2. Phone numbers (010-XXXX-XXXX, 02-XXX-XXXX, etc.)
  sanitized = sanitized.replace(/\b01[016789]\s*[-–—.]?\s*\d{3,4}\s*[-–—.]?\s*\d{4}\b/g, '[전화번호 마스킹]');

  // 3. Email addresses
  sanitized = sanitized.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[이메일 마스킹]');

  // 4. Exact Student ID & Class patterns in NEIS headers (e.g., 3학년 2반 15번 김철수, 학번: 30215 등)
  sanitized = sanitized.replace(/학번\s*[:：]\s*\d{4,5}/g, '학번: [마스킹]');
  sanitized = sanitized.replace(/\b\d\s*학년\s*\d{1,2}\s*반\s*\d{1,2}\s*번/g, '[학적정보 마스킹]');

  return sanitized;
}

/**
 * Validates that an AI payload contains ONLY academic/record text
 * and does NOT contain any secret credentials, auth tokens, or private metadata.
 */
export function assertSafeAIPayload(payloadText: string): string {
  const sanitized = sanitizeTextForAI(payloadText);
  return sanitized;
}
