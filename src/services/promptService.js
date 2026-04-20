/**
 * Prompt Refinement Service
 * 
 * This is a mock service that simulates the backend API.
 * Your backend team should replace the refinePrompt function
 * with an actual API call to your backend service.
 */

// Simulated delay to mimic API call
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Refines a user prompt using AI
 * 
 * @param {string} prompt - The original user prompt
 * @returns {Promise<string>} - The refined prompt
 * 
 * TODO: Backend Integration
 * Replace this mock implementation with your actual API call:
 * 
 * export async function refinePrompt(prompt) {
 *   const response = await fetch('YOUR_API_ENDPOINT', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ prompt })
 *   });
 *   const data = await response.json();
 *   return data.refinedPrompt;
 * }
 */
export async function refinePrompt(prompt) {
    // Simulate network delay (1.5 - 3 seconds)
    await delay(1500 + Math.random() * 1500);

    // Mock refinement logic - demonstrates the kind of improvements
    // your backend AI would make
    const refinements = [
        // Add context and role
        {
            pattern: /^(write|create|make)/i,
            replacement: "Acting as an expert software developer, $1"
        },
        // Add specificity
        {
            pattern: /function/i,
            replacement: "well-documented function with proper error handling"
        },
        // Add output format
        {
            pattern: /(\.)$/,
            replacement: ". Please include:\n- Clear code comments\n- Example usage\n- Edge case handling"
        },
        // Improve clarity
        {
            pattern: /sort/i,
            replacement: "efficiently sort (with O(n log n) time complexity)"
        },
        // Add constraints
        {
            pattern: /array/i,
            replacement: "array (handling empty arrays and null values gracefully)"
        }
    ];

    let refined = prompt;

    // Apply refinements
    refinements.forEach(({ pattern, replacement }) => {
        refined = refined.replace(pattern, replacement);
    });

    // If no patterns matched, provide a generic enhancement
    if (refined === prompt) {
        refined = `Please provide a detailed and comprehensive response to the following request:\n\n${prompt}\n\nEnsure your response is:\n- Well-structured and organized\n- Thoroughly explained with examples where applicable\n- Considering edge cases and best practices`;
    }

    return refined;
}

/**
 * Validates a prompt before refinement
 * 
 * @param {string} prompt - The prompt to validate
 * @returns {{ valid: boolean, error?: string }}
 */
export function validatePrompt(prompt) {
    if (!prompt || typeof prompt !== 'string') {
        return { valid: false, error: 'Prompt is required' };
    }

    const trimmed = prompt.trim();

    if (trimmed.length < 10) {
        return { valid: false, error: 'Prompt must be at least 10 characters' };
    }

    if (trimmed.length > 5000) {
        return { valid: false, error: 'Prompt must be less than 5000 characters' };
    }

    return { valid: true };
}
