/**
 * HTML Parser Utility for Assessment Instructions
 * Extracts structured data from HTML including nested lists
 */

export interface InstructionItem {
    text: string;
    subItems?: string[];
}

export interface ParsedInstructions {
    aboutItems?: InstructionItem[];
    instructions?: InstructionItem[];
    procedureItems?: InstructionItem[];
}

/**
 * Extracts text content from HTML, handling nested structures
 */
const extractTextFromHTML = (html: string): string => {
    // Remove HTML tags but preserve text content
    return html
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .trim();
};

/**
 * Parses a list item and extracts text and nested sub-items
 */
const parseListItem = (liHTML: string): InstructionItem | null => {
    const textMatch = liHTML.match(/<li[^>]*>([\s\S]*?)<\/li>/i);
    if (!textMatch || !textMatch[1]) return null;

    const content = textMatch[1];

    // Check for nested lists
    const nestedListMatch = content.match(/<ul[^>]*>([\s\S]*?)<\/ul>/i);

    if (nestedListMatch) {
        // Has nested list - extract main text and sub-items
        const mainText = extractTextFromHTML(content.replace(/<ul[^>]*>[\s\S]*?<\/ul>/i, ''));
        const nestedListContent = nestedListMatch[1];

        // Extract sub-items
        const subItemMatches = nestedListContent.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi);
        const subItems: string[] = [];

        for (const match of subItemMatches) {
            if (match[1]) {
                const subText = extractTextFromHTML(match[1]);
                if (subText.length > 0) {
                    subItems.push(subText);
                }
            }
        }

        return {
            text: mainText,
            subItems: subItems.length > 0 ? subItems : undefined,
        };
    } else {
        // Regular list item
        let text = extractTextFromHTML(content);
        let subItems: string[] | undefined;

        // Special handling for fused "There are following sections..." text from API
        // Pattern: "There are following sections in the test:Section 1 is..."
        if (text.includes('There are following sections in the test:') || text.includes('There are following sections in the test')) {
            const splitPattern = /(Section \d+ is)/;
            const parts = text.split(splitPattern);

            // parts[0] is the main intro text
            // parts[1] is "Section 1 is", parts[2] is remainder...
            // We want to reconstruct logical sub-items

            if (parts.length > 1) {
                // Heuristic: The text is fused. Let's try to extract sections.
                // Re-match using a global regex to capture full section descriptions

                // Matches "Section X is Y consisting of Z questions." (Lazy match until next Section or End)
                // Note: The structure seems to be "Section \d is ... consisting of \d+ questions." repeated?
                // Or "Section 1 is X consisting of Y questions. Section 2 is..."

                // Better approach: Split by the start of "Section \d is" but keep delimiter
                const sections: string[] = [];
                // Find all indices of "Section \d is"
                const matches = [...text.matchAll(/Section \d+ is/gi)];

                if (matches.length > 0) {
                    // Main text is everything before the first section match
                    const firstMatchIndex = matches[0].index!;
                    const mainIntro = text.substring(0, firstMatchIndex).trim();
                    if (mainIntro.endsWith(':')) {
                        text = mainIntro;
                    } else {
                        text = mainIntro + ':';
                    }

                    // Extract each section
                    const fullOriginalText = extractTextFromHTML(content);
                    for (let i = 0; i < matches.length; i++) {
                        const start = matches[i].index!;
                        const end = (i + 1 < matches.length) ? matches[i + 1].index! : fullOriginalText.length;

                        // Original logic extracted "Section 1 is..." which caused "Section is Section 1" if user's perception matched that.
                        // We will try to clean "Section X is" to "Section X consisting of" if possible, or just output as is but ensure no "Section is Section 1".

                        let sectionText = fullOriginalText.substring(start, end).trim();

                        // Fix: If text starts with "Section X is", replace " is" with nothing or normalize
                        // Actually, if sectionText is "Section 1 is consisting of...", we want "Section 1 consisting of..."
                        sectionText = sectionText.replace(/^(Section \d+)\s+is\s+/i, '$1 ');

                        // Split phrases safety
                        const splitPhrases = ['There will be', 'No Marks', 'You are advised'];
                        for (const phrase of splitPhrases) {
                            const idx = sectionText.indexOf(phrase);
                            if (idx !== -1) {
                                sectionText = sectionText.substring(0, idx).trim();
                                break;
                            }
                        }

                        // User specifically asked for "list items of Section 1 is..." -> "Section 1 consisting of..."
                        // We will try to map common "is" to "" or ensure format.

                        sections.push(sectionText.replace(/\.$/, '') + '.');
                    }
                    subItems = sections;
                }
            }
        }

        return text.length > 0 ? { text, subItems } : null;
    }
};

/**
 * Parses HTML to extract instruction sections
 * Handles nested lists and various HTML structures
 */
const postProcessItems = (items: InstructionItem[]): InstructionItem[] => {
    const processed: InstructionItem[] = [];

    for (const item of items) {
        // Check if this item contains multiple Bullet Point phrases fused together
        // Common phrases to split on:
        // "There will be a sectional cutoff"
        // "No Marks will be deducted"
        // "You are advised to not close"

        let currentText = item.text;
        const subItems = item.subItems; // Keep subItems with the first part (usually "Following sections")

        // We will extract the "Tail" instructions systematically
        const tailInstructions: string[] = [];

        const splitPhrases = [
            'There will be a sectional cutoff',
            'No Marks will be deducted',
            'You are advised to not close',
            'You are advised not to close'
        ];

        // Find positions of these phrases
        // Sort by index to split in order
        interface SplitPoint { index: number; phrase: string; }
        let points: SplitPoint[] = [];

        for (const phrase of splitPhrases) {
            const idx = currentText.indexOf(phrase);
            if (idx > 0) { // If it starts at 0, it IS the item, no split needed (unless there are others later)
                points.push({ index: idx, phrase });
            }
        }
        points.sort((a, b) => a.index - b.index);

        if (points.length > 0) {
            // Processing needed.
            // 1. Main Part (before first split)
            const mainPartText = currentText.substring(0, points[0].index).trim();
            processed.push({ text: mainPartText, subItems }); // Attach subItems to main part

            // 2. Split parts
            for (let i = 0; i < points.length; i++) {
                const start = points[i].index;
                const end = (i + 1 < points.length) ? points[i + 1].index : currentText.length;
                const partText = currentText.substring(start, end).trim();
                processed.push({ text: partText });
            }
        } else {
            processed.push(item);
        }
    }
    return processed;
};

export const parseInstructionsFromHTML = (html: string): ParsedInstructions => {
    if (!html) {
        return {};
    }

    const result: ParsedInstructions = {};

    try {
        // 1. Extract "About The Assessment" or "About The Survey" section
        // Try List first
        const aboutListMatch = html.match(/<(?:div|p|h\d|span|strong|b)[^>]*>About The (?:Assessment|Survey)<\/(?:div|p|h\d|span|strong|b)>\s*<ul[^>]*>([\s\S]*?)<\/ul>/i);

        if (aboutListMatch && aboutListMatch[1]) {
            const aboutListHTML = aboutListMatch[1];
            const aboutItems: InstructionItem[] = [];
            const liMatches = aboutListHTML.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi);

            for (const match of liMatches) {
                if (match[0]) {
                    const item = parseListItem(match[0]);
                    if (item) {
                        aboutItems.push(item);
                    }
                }
            }
            if (aboutItems.length > 0) result.aboutItems = postProcessItems(aboutItems);
        } else {
            // Try Paragraph following the header
            const aboutParaMatch = html.match(/<(?:div|p|h\d|span|strong|b)[^>]*>About The (?:Assessment|Survey)<\/(?:div|p|h\d|span|strong|b)>\s*<(?:p|div)[^>]*>([\s\S]*?)<\/(?:p|div)>/i);
            if (aboutParaMatch && aboutParaMatch[1]) {
                const text = extractTextFromHTML(aboutParaMatch[1]);
                if (text) result.aboutItems = [{ text }];
            }
        }

        // 2. Extract "Instructions" or "General Instructions" section
        // Matches <TAG>Instructions</TAG> followed by <ul>...</ul> or <p>...</p>
        const instrListMatch = html.match(/<(?:div|p|h\d|span|strong|b)[^>]*>(?:General\s+|Survey\s+)?Instructions<\/(?:div|p|h\d|span|strong|b)>\s*<ul[^>]*>([\s\S]*?)<\/ul>/i);

        if (instrListMatch && instrListMatch[1]) {
            const instructionsListHTML = instrListMatch[1];
            const instructions: InstructionItem[] = [];
            const liMatches = instructionsListHTML.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi);

            for (const match of liMatches) {
                if (match[0]) {
                    const item = parseListItem(match[0]);
                    if (item) {
                        instructions.push(item);
                    }
                }
            }
            if (instructions.length > 0) result.instructions = postProcessItems(instructions);
        } else {
            // Try Paragraph following the header
            const instrParaMatch = html.match(/<(?:div|p|h\d|span|strong|b)[^>]*>(?:General\s+|Survey\s+)?Instructions<\/(?:div|p|h\d|span|strong|b)>\s*<(?:p|div)[^>]*>([\s\S]*?)<\/(?:p|div)>/i);
            if (instrParaMatch && instrParaMatch[1]) {
                const text = extractTextFromHTML(instrParaMatch[1]);
                if (text) result.instructions = [{ text }];
            }
        }

        // Extract "Procedure For Answering A Question" section
        const procedureMatch = html.match(/<div[^>]*>Procedure For Answering A Question<\/div>\s*<ul[^>]*>([\s\S]*?)<\/ul>/i);
        if (procedureMatch && procedureMatch[1]) {
            const procedureListHTML = procedureMatch[1];
            const procedureItems: InstructionItem[] = [];
            const liMatches = procedureListHTML.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi);

            for (const match of liMatches) {
                if (match[0]) {
                    const item = parseListItem(match[0]);
                    if (item) {
                        procedureItems.push(item);
                    }
                }
            }

            if (procedureItems.length > 0) {
                result.procedureItems = postProcessItems(procedureItems);
            }
        }

        // Fallback: If no structured sections found, try to extract all list items
        if (!result.aboutItems && !result.instructions && !result.procedureItems) {
            const allLiMatches = html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi);
            const fallbackItems: InstructionItem[] = [];

            for (const match of allLiMatches) {
                if (match[0]) {
                    const item = parseListItem(match[0]);
                    if (item && !item.text.toLowerCase().includes('about') && !item.text.toLowerCase().includes('procedure')) {
                        fallbackItems.push(item);
                    }
                }
            }

            if (fallbackItems.length > 0) {
                result.instructions = postProcessItems(fallbackItems);
            }
        }
    } catch (error) {
    }

    return result;
};




