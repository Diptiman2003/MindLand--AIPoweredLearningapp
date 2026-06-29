import fs from 'fs';
import * as pdfParse from 'pdf-parse';

export const extractTextFromPDF = async (filePath) => {
    try {
        const dataBuffer = fs.readFileSync(filePath);

        const data = await pdfParse.default(dataBuffer);

        return data;
    } catch (error) {
        console.log(error);
    }
};