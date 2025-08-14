const PDFDocument = require('pdfkit');
const xml2js = require('xml2js');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const MarkdownIt = require('markdown-it');
const fs = require('fs').promises;
const path = require('path');

class ExportService {
  constructor() {
    this.md = new MarkdownIt();
  }

  // Export data as JSON
  async exportToJSON(data, filename = 'weather-data') {
    try {
      const jsonData = JSON.stringify(data, null, 2);
      const filePath = path.join(process.cwd(), 'exports', `${filename}.json`);
      
      // Ensure exports directory exists
      await this.ensureExportDirectory();
      
      await fs.writeFile(filePath, jsonData, 'utf8');
      return {
        success: true,
        filePath,
        filename: `${filename}.json`,
        contentType: 'application/json'
      };
    } catch (error) {
      throw new Error(`JSON export failed: ${error.message}`);
    }
  }

  // Export data as XML
  async exportToXML(data, filename = 'weather-data') {
    try {
      const builder = new xml2js.Builder({
        rootName: 'weatherData',
        headless: true,
        renderOpts: { pretty: true, indent: '  ' }
      });

      // Convert data to XML-friendly format
      const xmlData = this.convertDataForXML(data);
      const xml = builder.buildObject(xmlData);
      const filePath = path.join(process.cwd(), 'exports', `${filename}.xml`);
      
      await this.ensureExportDirectory();
      await fs.writeFile(filePath, xml, 'utf8');
      
      return {
        success: true,
        filePath,
        filename: `${filename}.xml`,
        contentType: 'application/xml'
      };
    } catch (error) {
      throw new Error(`XML export failed: ${error.message}`);
    }
  }

  // Export data as CSV
  async exportToCSV(data, filename = 'weather-data') {
    try {
      const csvData = this.convertDataForCSV(data);
      const filePath = path.join(process.cwd(), 'exports', `${filename}.csv`);
      
      await this.ensureExportDirectory();
      
      const csvWriter = createCsvWriter({
        path: filePath,
        header: csvData.headers
      });
      
      await csvWriter.writeRecords(csvData.records);
      
      return {
        success: true,
        filePath,
        filename: `${filename}.csv`,
        contentType: 'text/csv'
      };
    } catch (error) {
      console.error('CSV export error:', error);
      throw new Error(`CSV export failed: ${error.message}`);
    }
  }

  // Export data as PDF using PDFKit
  async exportToPDF(data, filename = 'weather-data') {
    try {
      const filePath = path.join(process.cwd(), 'exports', `${filename}.pdf`);
      
      await this.ensureExportDirectory();
      
      // Create a new PDF document
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50
      });
      
      // Pipe the PDF to a file
      const writeStream = require('fs').createWriteStream(filePath);
      doc.pipe(writeStream);
      
      // Add content to PDF
      this.generatePDFContent(doc, data);
      
      // Finalize the PDF
      doc.end();
      
      // Wait for the write stream to finish
      return new Promise((resolve, reject) => {
        writeStream.on('finish', () => {
          resolve({
            success: true,
            filePath,
            filename: `${filename}.pdf`,
            contentType: 'application/pdf'
          });
        });
        
        writeStream.on('error', (error) => {
          console.error('PDF write stream error:', error);
          reject(new Error(`PDF export failed: ${error.message}`));
        });
        
        // Add timeout to prevent hanging
        setTimeout(() => {
          reject(new Error('PDF export timed out'));
        }, 30000); // 30 second timeout
      });
    } catch (error) {
      console.error('PDF export error:', error);
      throw new Error(`PDF export failed: ${error.message}`);
    }
  }

  // Export data as Markdown
  async exportToMarkdown(data, filename = 'weather-data') {
    try {
      const markdownContent = this.generateMarkdown(data);
      const filePath = path.join(process.cwd(), 'exports', `${filename}.md`);
      
      await this.ensureExportDirectory();
      await fs.writeFile(filePath, markdownContent, 'utf8');
      
      return {
        success: true,
        filePath,
        filename: `${filename}.md`,
        contentType: 'text/markdown'
      };
    } catch (error) {
      throw new Error(`Markdown export failed: ${error.message}`);
    }
  }

  // Helper method to ensure exports directory exists
  async ensureExportDirectory() {
    const exportDir = path.join(process.cwd(), 'exports');
    try {
      await fs.access(exportDir);
    } catch {
      await fs.mkdir(exportDir, { recursive: true });
    }
  }

  // Convert data for XML format
  convertDataForXML(data) {
    if (Array.isArray(data)) {
      return { records: { record: data.map(item => this.flattenObject(item)) } };
    }
    return this.flattenObject(data);
  }

  // Convert data for CSV format
  convertDataForCSV(data) {
    let records = [];
    let headers = [];

    if (Array.isArray(data)) {
      records = data.map(item => this.flattenObject(item));
    } else {
      records = [this.flattenObject(data)];
    }

    // Generate headers from all records
    const allKeys = new Set();
    records.forEach(record => {
      Object.keys(record).forEach(key => allKeys.add(key));
    });

    headers = Array.from(allKeys).map(key => ({
      id: key,
      title: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')
    }));

    return { headers, records };
  }

  // Flatten nested objects for CSV/XML
  flattenObject(obj, prefix = '') {
    const flattened = {};
    
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const newKey = prefix ? `${prefix}_${key}` : key;
        
        if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
          Object.assign(flattened, this.flattenObject(obj[key], newKey));
        } else {
          flattened[newKey] = obj[key];
        }
      }
    }
    
    return flattened;
  }

  // Generate PDF content using PDFKit
  generatePDFContent(doc, data) {
    const timestamp = new Date().toLocaleString();
    
    // Add title
    doc.fontSize(24)
       .font('Helvetica-Bold')
       .text('Weather Data Export', { align: 'center' })
       .moveDown();
    
    // Add timestamp
    doc.fontSize(12)
       .font('Helvetica')
       .text(`Generated on: ${timestamp}`, { align: 'center' })
       .moveDown(2);
    
    if (Array.isArray(data)) {
      // Add table for multiple records
      doc.fontSize(16)
         .font('Helvetica-Bold')
         .text(`Weather Records (${data.length} items)`)
         .moveDown();
      
      // Create table headers
      const headers = ['Location', 'Temperature', 'Description', 'Humidity', 'Wind Speed', 'Timestamp'];
      const columnWidths = [100, 80, 120, 60, 80, 100];
      let yPosition = doc.y;
      
      // Draw headers
      headers.forEach((header, index) => {
        doc.fontSize(10)
           .font('Helvetica-Bold')
           .text(header, 50 + columnWidths.slice(0, index).reduce((a, b) => a + b, 0), yPosition, {
             width: columnWidths[index],
             align: 'left'
           });
      });
      
      yPosition += 20;
      
      // Draw data rows
      data.slice(0, 20).forEach((item, rowIndex) => { // Limit to 20 rows to fit on page
        const rowData = [
          item.location || item.name || 'N/A',
          `${item.temperature || item.main?.temp || 'N/A'}°C`,
          item.description || item.weather?.[0]?.description || 'N/A',
          `${item.humidity || item.main?.humidity || 'N/A'}%`,
          `${item.windSpeed || item.wind?.speed || 'N/A'} km/h`,
          new Date(item.timestamp || item.dt * 1000).toLocaleDateString()
        ];
        
        rowData.forEach((cell, index) => {
          doc.fontSize(9)
             .font('Helvetica')
             .text(cell, 50 + columnWidths.slice(0, index).reduce((a, b) => a + b, 0), yPosition, {
               width: columnWidths[index],
               align: 'left'
             });
        });
        
        yPosition += 15;
        
        // Add new page if needed
        if (yPosition > 700 && rowIndex < data.length - 1) {
          doc.addPage();
          yPosition = 50;
        }
      });
    } else {
      // Add single weather record
      doc.fontSize(16)
         .font('Helvetica-Bold')
         .text('Weather Information')
         .moveDown();
      
      const weatherInfo = [
        `Location: ${data.location || data.name || 'N/A'}`,
        `Temperature: ${data.temperature || data.main?.temp || 'N/A'}°C`,
        `Description: ${data.description || data.weather?.[0]?.description || 'N/A'}`,
        `Humidity: ${data.humidity || data.main?.humidity || 'N/A'}%`,
        `Wind Speed: ${data.windSpeed || data.wind?.speed || 'N/A'} km/h`,
        `Pressure: ${data.pressure || data.main?.pressure || 'N/A'} hPa`,
        `Visibility: ${data.visibility || 'N/A'} m`,
        `Timestamp: ${new Date(data.timestamp || data.dt * 1000).toLocaleString()}`
      ];
      
      weatherInfo.forEach(info => {
        doc.fontSize(12)
           .font('Helvetica')
           .text(info)
           .moveDown(0.5);
      });
    }
  }

  // Generate Markdown content
  generateMarkdown(data) {
    const timestamp = new Date().toLocaleString();
    
    let content = `# Weather Data Export\n\n`;
    content += `**Generated on:** ${timestamp}\n\n`;
    
    if (Array.isArray(data)) {
      content += `## Weather Records (${data.length} items)\n\n`;
      content += `| Location | Temperature | Description | Humidity | Wind Speed | Timestamp |\n`;
      content += `|----------|-------------|-------------|----------|------------|-----------|\n`;
      
      data.forEach(item => {
        content += `| ${item.location || item.name || 'N/A'} | `;
        content += `${item.temperature || item.main?.temp || 'N/A'}°C | `;
        content += `${item.description || item.weather?.[0]?.description || 'N/A'} | `;
        content += `${item.humidity || item.main?.humidity || 'N/A'}% | `;
        content += `${item.windSpeed || item.wind?.speed || 'N/A'} km/h | `;
        content += `${new Date(item.timestamp || item.dt * 1000).toLocaleString()} |\n`;
      });
    } else {
      content += `## Weather Information\n\n`;
      content += `**Location:** ${data.location || data.name || 'N/A'}\n\n`;
      content += `**Temperature:** ${data.temperature || data.main?.temp || 'N/A'}°C\n\n`;
      content += `**Description:** ${data.description || data.weather?.[0]?.description || 'N/A'}\n\n`;
      content += `**Humidity:** ${data.humidity || data.main?.humidity || 'N/A'}%\n\n`;
      content += `**Wind Speed:** ${data.windSpeed || data.wind?.speed || 'N/A'} km/h\n\n`;
      content += `**Pressure:** ${data.pressure || data.main?.pressure || 'N/A'} hPa\n\n`;
      content += `**Visibility:** ${data.visibility || 'N/A'} m\n\n`;
      content += `**Timestamp:** ${new Date(data.timestamp || data.dt * 1000).toLocaleString()}\n\n`;
    }
    
    return content;
  }

  // Get file as buffer for download
  async getFileBuffer(filePath) {
    try {
      return await fs.readFile(filePath);
    } catch (error) {
      throw new Error(`Failed to read file: ${error.message}`);
    }
  }

  // Clean up exported files
  async cleanupFile(filePath) {
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.warn(`Failed to cleanup file ${filePath}:`, error.message);
    }
  }
}

module.exports = new ExportService();
