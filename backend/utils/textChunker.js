/**
 * Splits a given text into chunks for better AI processing.
 * @param {string} text - Full text to be chunked.
 * @param {number} chunkSize - The maximum size of each chunk.
 * @param {number} overlap - The number of characters to overlap between chunks.
 * @returns {Array<{content: string,chunkSize: number,pageNumber: number}>} - An array of text chunks.

 */
export const chunkText = (text, chunkSize = 500, overlap = 50) => {
    if (!text || text.trim().length === 0) {
        return [];
    }

    const cleanedText = text
        .replace(/\r\n/g, '\n')
        .replace(/\s+/g, ' ')
        .replace(/\n /g, '\n')
        .trim();

    const paragraphs = cleanedText.split('\n').filter(p => p.trim().length > 0);
    const chunks = [];
    let currentChunk = [];
    let currentWordCount = 0;
    let chunkIndex = 0;
    let pageNumber = 0;

    const pushCurrentChunk = () => {
        if (currentChunk.length === 0) return;
        chunks.push({
            content: currentChunk.join('\n\n'),
            chunkIndex: chunkIndex++,
            pageNumber,
        });
        currentChunk = [];
        currentWordCount = 0;
        pageNumber += 1;
    };

    for (const paragraph of paragraphs) {
        const paragraphWords = paragraph.trim().split(/\s+/);
        const paragraphWordCount = paragraphWords.length;

        if (paragraphWordCount > chunkSize) {
            pushCurrentChunk();

            for (let i = 0; i < paragraphWords.length; i += chunkSize - overlap) {
                const chunkWords = paragraphWords.slice(i, i + chunkSize);
                chunks.push({
                    content: chunkWords.join(' '),
                    chunkIndex: chunkIndex++,
                    pageNumber,
                });
                pageNumber += 1;
                if (i + chunkSize >= paragraphWords.length) break;
            }
            continue;
        }

        if (currentWordCount + paragraphWordCount > chunkSize && currentChunk.length > 0) {
            pushCurrentChunk();
        }

        currentChunk.push(paragraph);
        currentWordCount += paragraphWordCount;
    }

    if (currentChunk.length > 0) {
        pushCurrentChunk();
    }

    if (chunks.length === 0 && cleanedText.length > 0) {
        const allWords = cleanedText.split(/\s+/);
        for (let i = 0; i < allWords.length; i += chunkSize - overlap) {
            const chunkWords = allWords.slice(i, i + chunkSize);
            chunks.push({
                content: chunkWords.join(' '),
                chunkIndex: chunkIndex++,
                pageNumber,
            });
            if (i + chunkSize >= allWords.length) break;
        }
    }

    return chunks;
};

/**
 * find relavant chunks keyword matching
 * @param {Array<{Object}>} chunks - The array of text chunks.
 * @param {string} query - The search query.
 * @param {number} maxChunks - The maximum number of relevant chunks to return.
 * @returns {Array<{Object}>} - An array of relevant chunks.

*/

export const findRelevantChunks = (chunks, query, maxChunks = 3) => {
    if (!chunks || chunks.length === 0 || !query) {
        return [];
    }

    // common stops words to exclude
    const stopWords = new Set(['the', 'is', 'in', 'and', 'to', 'of', 'a', 'that', 'it', 'with', 'as', 'for', 'was', 'on', 'are', 'by', 'this', 'be']);

    // Extract keywords from the query, excluding stop words
    const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w));

    if (queryWords.length === 0) {
        return chunks.slice(0, maxChunks).map(chunk => ({
            content: chunk.content,
            chunkIndex: chunk.chunkIndex,
            pageNumber: chunk.pageNumber,
        }));
    }

    const scoredChunks = chunks.map((chunk, index) => {
        const content = chunk.content.toLowerCase();
        const contentWords = content.split(/\s+/).length;
        let score = 0;

        // Score each query word
        for (const word of queryWords) {
            const exactMatch = (content.match(new RegExp(`\\b${word}\\b`, 'g')) || []).length;
            score += exactMatch * 2; // Exact matches are weighted more
            // Partial matches (substrings) are weighted less
            const partialMatch = (content.match(new RegExp(word, 'g')) || []).length;
            score += Math.max(0, partialMatch - exactMatch) * 1.5; // Only count partial matches that aren't exact
        }

        // Bonus : Multiple query words found
        const uniqueQueryWordsFound = queryWords.filter(word =>
            content.includes(word)
        ).length;
        if (uniqueQueryWordsFound > 1) {
            score += uniqueQueryWordsFound * 2; // Bonus for multiple query words found
        }

        // Normalize score by content length 
        const normalizedScore = score / Math.sqrt(contentWords); // Normalize by the square root of content length to favor concise chunks

        //small bonus for shorter chunks with relevant content
        const positionBonus = 1 - (index / chunks.length) * 0.1; // Chunks earlier in the list get a small bonus

        //return clean object with content and metadata
        return {
            content: chunk.content,
            chunkIndex: chunk.chunkIndex,
            pageNumber: chunk.pageNumber,
            _id: chunk._id,
            score: normalizedScore * positionBonus,
            rawScore: score,
            matchedWords: uniqueQueryWordsFound

        };
    });

    return scoredChunks
        .filter(chunk => chunk.score > 0) // Only include chunks with a positive score
        .sort((a, b) => {

            if (b.score !== a.score) {
                return b.score - a.score; // Sort by score descending
            }
            if (b.matchedWords !== a.matchedWords) {
                return b.matchedWords - a.matchedWords; // Then by number of matched words
            }

            return a.chunkIndex - b.chunkIndex; // Finally, prefer shorter chunks

        })
        .slice(0, maxChunks);

};
