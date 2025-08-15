import React, { useState, useEffect, useRef } from 'react';
import './MessageDisplay.css';
import { downloadMessage, downloadImage, downloadBoth, downloadMessageAsHTML, downloadMessageAsPDF, downloadMessageAsWord } from '../services/downloadService';

const MessageDisplay = ({ message, image, buttonLink, companyName, onClear, tokenUsage, imageUsage, customerName }) => {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const downloadRef = useRef(null);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (downloadRef.current && !downloadRef.current.contains(event.target)) {
        setShowDownloadMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  if (!message && !image) return null;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(message);
    alert('Đã sao chép tin nhắn!');
  };

  const handlePrimaryAction = () => {
    if (buttonLink && buttonLink.trim()) {
      window.open(buttonLink, '_blank', 'noopener,noreferrer');
    } else {
      copyToClipboard();
    }
  };

  const handleDownloadMessage = () => {
    const success = downloadMessage(message, companyName, customerName);
    if (success) {
      alert('✅ Đã tải xuống tin nhắn!');
    } else {
      alert('❌ Lỗi khi tải xuống tin nhắn!');
    }
    setShowDownloadMenu(false);
  };

  const handleDownloadImage = () => {
    if (!image) {
      alert('❌ Không có hình ảnh để tải xuống!');
      return;
    }
    const success = downloadImage(image, companyName, customerName);
    if (success) {
      alert('✅ Đã tải xuống hình ảnh!');
    } else {
      alert('❌ Lỗi khi tải xuống hình ảnh!');
    }
    setShowDownloadMenu(false);
  };

  const handleDownloadHTML = () => {
    const success = downloadMessageAsHTML(message, companyName, customerName, tokenUsage, imageUsage, image, buttonLink);
    if (success) {
      alert('✅ Đã tải xuống file HTML!');
    } else {
      alert('❌ Lỗi khi tải xuống file HTML!');
    }
    setShowDownloadMenu(false);
  };

  const handleDownloadBoth = async () => {
    const success = await downloadBoth(message, image, companyName, customerName);
    if (success) {
      alert('✅ Đã tải xuống file ZIP!');
    } else {
      alert('❌ Lỗi khi tải xuống file ZIP!');
    }
    setShowDownloadMenu(false);
  };

  const handleDownloadPDF = async () => {
    // console.log("imgage:", image);
    const success = await downloadMessageAsPDF(message, companyName, customerName, tokenUsage, imageUsage, image, buttonLink);
    if (success) {
      alert('✅ Đã mở cửa sổ in PDF!');
    } else {
      alert('❌ Lỗi khi tạo PDF!');
    }
    setShowDownloadMenu(false);
  };

  const handleDownloadWord = async () => {
    // console.log("imgage:", image);
    const success = await downloadMessageAsWord(message, companyName, customerName, tokenUsage, imageUsage, image, buttonLink);
    if (success) {
      alert('✅ Download done!');
    } else {
      alert('❌ Tải lỗi!');
    }
    setShowDownloadMenu(false);
  };

  return (
    <div className="message-display-container">
      {/* Success Icon */}
      <div className="success-icon">
        <div className="checkmark">✓</div>
      </div>

      {/* Message Card */}
      <div className="message-card">
        <div className="card-header">
          <div className="brand-logo">
            <span className="brand-name">{companyName ? companyName.toUpperCase() : 'SMART'}</span>
            {!companyName && <span className="brand-name-accent">GIFT</span>}
          </div>
          <div className="brand-tagline">{companyName ? 'POWERED BY AI' : 'AI MESSAGE GENERATOR'}</div>
        </div>

        <div className="card-content">
          {image && (
            <div className="image-content">
              <img src={image} alt="Generated content" />
            </div>
          )}

          {message && (
            <div className="message-text">
              {message.split('\n').map((line, index) => (
                line.trim() && <p key={index}>{line}</p>
              ))}
            </div>
          )}

          {buttonLink && buttonLink.trim() && (
            <div className="inline-contact-button">
              <button onClick={handlePrimaryAction} className="contact-btn">
                Liên Hệ
              </button>
            </div>
          )}
        </div>

        <div className="card-actions">
          <button onClick={copyToClipboard} className="primary-btn">
            📋 Sao Chép
          </button>

          <button className="primary-btn" onClick={handleDownloadWord}>
            📋 Tải Docs
          </button>
          
          {/* <div className="download-dropdown" ref={downloadRef}>
            <button 
              onClick={() => setShowDownloadMenu(!showDownloadMenu)} 
              className="download-btn"
            >
              📥 Tải Xuống
            </button>
            
            {showDownloadMenu && (
              <div className="download-menu">
                <button onClick={handleDownloadMessage} className="download-option">
                  📄 Tin nhắn (.txt)
                </button>
                <button onClick={handleDownloadHTML} className="download-option">
                  🌐 Định dạng HTML
                </button>
                <button onClick={handleDownloadPDF} className="download-option">
                  📄 In PDF
                </button>
                {image && (
                  <button onClick={handleDownloadImage} className="download-option">
                    🖼️ Hình ảnh (.png)
                  </button>
                )}
                {image && (
                  <button onClick={handleDownloadBoth} className="download-option">
                    📦 Tất cả (.zip)
                  </button>
                )}
              </div>
            )}
          </div> */}
          
          <button onClick={onClear} className="secondary-btn">
            🔄 Tạo Mới
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageDisplay;