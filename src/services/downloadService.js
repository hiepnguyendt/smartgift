// Download service for handling file downloads

// Download text message as .txt file
export const downloadMessage = (message, companyName = 'Company', customerName = 'Customer') => {
  try {
    // Create filename with timestamp
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `message_${companyName}_${customerName}_${timestamp}.txt`.replace(/\s+/g, '_');
    
    // Create blob with UTF-8 encoding for Vietnamese text
    const blob = new Blob([message], { type: 'text/plain;charset=utf-8' });
    
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Error downloading message:', error);
    return false;
  }
};

// Download image as PNG file
export const downloadImage = (imageDataUrl, companyName = 'Company', customerName = 'Customer') => {
  try {
    // Create filename with timestamp
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `image_${companyName}_${customerName}_${timestamp}.png`.replace(/\s+/g, '_');
    
    // Create download link
    const link = document.createElement('a');
    link.href = imageDataUrl;
    link.download = filename;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    
    return true;
  } catch (error) {
    console.error('Error downloading image:', error);
    return false;
  }
};

// Download both message and image as a ZIP file
export const downloadBoth = async (message, imageDataUrl, companyName = 'Company', customerName = 'Customer') => {
  try {
    // Import JSZip dynamically (we'll need to install this)
    const JSZip = (await import('jszip')).default;
    
    const zip = new JSZip();
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const folderName = `smartgift_${companyName}_${customerName}_${timestamp}`.replace(/\s+/g, '_');
    
    // Add message to zip
    zip.file(`${folderName}/message.txt`, message);
    
    // Add image to zip if available
    if (imageDataUrl) {
      // Convert data URL to blob
      const response = await fetch(imageDataUrl);
      const blob = await response.blob();
      zip.file(`${folderName}/image.png`, blob);
    }
    
    // Add metadata file
    const metadata = {
      generatedAt: new Date().toISOString(),
      companyName: companyName,
      customerName: customerName,
      messageLength: message.length,
      hasImage: !!imageDataUrl,
      generator: 'Smartgift Message Generator',
      version: '1.0.0'
    };
    
    zip.file(`${folderName}/metadata.json`, JSON.stringify(metadata, null, 2));
    
    // Generate ZIP file
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    
    // Create download link
    const url = window.URL.createObjectURL(zipBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${folderName}.zip`;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Error downloading ZIP:', error);
    return false;
  }
};

// Download message as PDF that matches the visual card format
export const downloadMessageAsPDF = async (message, companyName = 'Company', customerName = 'Customer', tokenUsage = null, imageUsage = null, imageUrl = null, buttonLink = null) => {
  try {
    // Create a temporary HTML element for PDF generation
    const htmlContent = createCardHTML(message, companyName, customerName, tokenUsage, imageUsage, imageUrl, buttonLink);
    
    // Create a new window for PDF generation
    const printWindow = window.open('', '_blank');
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Wait for content to load then print
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    };
    
    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    return false;
  }
};

// Helper function to create card HTML
const createCardHTML = (message, companyName, customerName, tokenUsage, imageUsage, imageUrl, buttonLink) => {
  return `
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tin nhắn từ ${companyName}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .message-card {
            background: white;
            border-radius: 16px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            width: 100%;
            max-width: 450px;
            border: 1px solid #e0e0e0;
        }
        .card-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            text-align: center;
        }
        .brand-name {
            font-size: 1.4rem;
            font-weight: bold;
            letter-spacing: 1px;
            margin-bottom: 5px;
        }
        .brand-tagline {
            font-size: 0.8rem;
            opacity: 0.9;
            letter-spacing: 0.5px;
        }
        .card-content {
            padding: 25px;
        }
        .image-content {
            margin-bottom: 20px;
            text-align: center;
        }
        .image-content img {
            width: 100%;
            max-width: 400px;
            height: auto;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        .message-text {
            color: #2d3748;
            line-height: 1.7;
            font-size: 1rem;
            margin-bottom: 20px;
        }
        .message-text p {
            margin: 0 0 15px 0;
        }
        .message-text p:last-child {
            margin-bottom: 0;
        }
        .contact-button {
            text-align: center;
            margin-top: 20px;
        }
        .contact-btn {
            background: linear-gradient(135deg, #4CAF50, #45a049);
            color: white;
            border: none;
            padding: 12px 30px;
            border-radius: 25px;
            font-weight: 600;
            font-size: 1rem;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
            transition: all 0.3s ease;
            box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
        }
        .generation-info {
            background: #f8f9fa;
            padding: 15px;
            text-align: center;
            font-size: 0.85rem;
            color: #6c757d;
            border-top: 1px solid #e9ecef;
        }
        @media print {
            body { 
                background: white !important;
                padding: 0 !important;
                -webkit-print-color-adjust: exact !important;
                color-adjust: exact !important;
            }
            .message-card { 
                box-shadow: none !important;
                max-width: none !important;
                width: 100% !important;
                page-break-inside: avoid !important;
            }
            .card-header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
                color: white !important;
                -webkit-print-color-adjust: exact !important;
                color-adjust: exact !important;
            }
            .contact-btn {
                background: linear-gradient(135deg, #4CAF50, #45a049) !important;
                color: white !important;
                -webkit-print-color-adjust: exact !important;
                color-adjust: exact !important;
            }
        }
    </style>
</head>
<body>
    <div class="message-card">
        <div class="card-header">
            <div class="brand-name">${companyName.toUpperCase()}</div>
            <div class="brand-tagline">POWERED BY AI</div>
        </div>
        
        <div class="card-content">
            ${imageUrl ? `
            <div class="image-content">
                <img src="${imageUrl}" alt="Generated content" />
            </div>
            ` : ''}
            
            <div class="message-text">
                ${message.split('\n').map(line => 
                    line.trim() ? `<p>${line}</p>` : ''
                ).join('')}
            </div>
            
            <div class="contact-button">
                <div class="contact-btn">LIÊN HỆ</div>
            </div>
        </div>
        
        <div class="generation-info">
            Tạo ngày: ${new Date().toLocaleString('vi-VN')}<br>
            <strong>Smartgift Message Generator</strong>
        </div>
    </div>
</body>
</html>`;
};

// Download message as formatted HTML file that matches the visual card format
export const downloadMessageAsHTML = (message, companyName = 'Company', customerName = 'Customer', tokenUsage = null, imageUsage = null, imageUrl = null, buttonLink = null) => {
  try {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `message_${companyName}_${customerName}_${timestamp}.html`.replace(/\s+/g, '_');
    
    // Use the helper function to create HTML content
    const htmlContent = createCardHTML(message, companyName, customerName, tokenUsage, imageUsage, imageUrl, buttonLink);

    // Create blob and download
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Error downloading HTML:', error);
    return false;
  }
};