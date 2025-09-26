// utils/reportGenerator.js
const puppeteer = require('puppeteer');

/**
 * Generates a PDF from an HTML string using Puppeteer.
 * @param {string} html The HTML content to convert to a PDF.
 * @returns {Promise<Buffer>} A Promise that resolves with the PDF data as a Buffer.
 */
async function generatePdf(html) {
    let browser;
    try {
        // Launch a headless browser. Use args for robustness in different environments.
        browser = await puppeteer.launch({ 
            headless: true, 
            args: ['--no-sandbox', '--disable-setuid-sandbox'] 
        });
        const page = await browser.newPage();
        
        // Set the HTML content of the page
        await page.setContent(html, { waitUntil: 'networkidle0' });

        // Generate the PDF
        const pdf = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' }
        });
        
        return pdf;

    } catch (err) {
        console.error('Error generating PDF:', err);
        throw err; // Re-throw the error to be caught by the route handler
    } finally {
        // Close the browser to free up resources
        if (browser) {
            await browser.close();
        }
    }
}

module.exports = generatePdf;