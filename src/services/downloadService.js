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

// Download message as Word document
export const downloadMessageAsWord = async (message, companyName = 'Company', customerName = 'Customer', tokenUsage = null, imageUsage = null, imageUrl = null, buttonLink = null) => {
  try {
    const { Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel } = await import('docx');
    
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          // Header
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [
              new TextRun({
                text: companyName.toUpperCase(),
                bold: true,
                color: "4472C4"
              })
            ]
          }),
          
          new Paragraph({
            children: [
              new TextRun({
                text: "POWERED BY AI",
                size: 20,
                color: "666666"
              })
            ]
          }),
          
          new Paragraph({ text: "" }), // Empty line
          
          // Add image if available
          ...(imageUrl && imageUrl.startsWith('data:image') ? [
            new Paragraph({
              children: [
                new ImageRun({
                  data: imageUrl.split(',')[1],
                  transformation: {
                    width: 400,
                    height: 300
                  }
                })
              ]
            }),
            new Paragraph({ text: "" })
          ] : []),
          
          // Message content
          ...message.split('\n').map(line => 
            new Paragraph({
              children: [
                new TextRun({
                  text: line.trim() || " ",
                  size: 24
                })
              ]
            })
          )
        ]
      }]
    });
    
    const blob = await Packer.toBlob(doc);
    
    // Create download
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `message_${companyName}_${customerName}_${timestamp}.docx`.replace(/\s+/g, '_');
    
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
    console.error('Error generating Word document:', error);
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
    const { jsPDF } = await import('jspdf');
    const html2canvas = (await import('html2canvas')).default;
    
    // Create container without image to avoid corruption
    const container = document.createElement('div');
    container.innerHTML = createCardHTML(message, companyName, customerName, tokenUsage, imageUsage, null, buttonLink);
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.width = '450px';
    document.body.appendChild(container);
    
    // Capture HTML without image
    const canvas = await html2canvas(container, {
      scale: 2,
      backgroundColor: '#ffffff'
    });

    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgData = canvas.toDataURL('image/jpeg');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
    
    // Add Nova image separately if available
    if (imageUrl && imageUrl.startsWith('data:image')) {
      try {
        const img = new Image();
        await new Promise((resolve) => {
          img.onload = () => {
            const canvas2 = document.createElement('canvas');
            const ctx = canvas2.getContext('2d');
            canvas2.width = img.width;
            canvas2.height = img.height;
            ctx.drawImage(img, 0, 0);
            const jpegData = canvas2.toDataURL('image/jpeg', 0.8);
            pdf.addImage(jpegData, 'JPEG', 20, 60, 170, 100);
            resolve();
          };
          img.onerror = resolve;
          img.src = imageUrl;
        });
      } catch (e) {
        console.log('Skipping corrupted image: ', e);
      }
    }
    
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `message_${companyName}_${customerName}_${timestamp}.pdf`.replace(/\s+/g, '_');
    pdf.save(filename);
    
    document.body.removeChild(container);
    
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