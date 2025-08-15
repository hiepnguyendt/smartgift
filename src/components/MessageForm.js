import React, { useState } from 'react';
import './MessageForm.css';

const MessageForm = ({ onSubmit, loading }) => {
    const [formData, setFormData] = useState({
        companyName: '',
        customerName: '',
        messagePrompt: '',
        imagePrompt: '',
        buttonLink: '',
        phoneNumber: '',
        websiteUrl: '',
        // Debt information
        debtAmount: '',
        dueDate: '',
        overdueDays: '',
        contractCode: '',
        lateFee: '',
        // Event/Campaign information
        eventName: '',
        eventDate: '',
        eventTime: '',
        eventLocation: '',
        campaignName: '',
        campaignDiscount: '',
        campaignCode: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.companyName.trim()) {
            alert('Vui lòng nhập tên công ty');
            return;
        }
        if (!formData.messagePrompt.trim()) {
            alert('Vui lòng nhập yêu cầu tin nhắn');
            return;
        }
        onSubmit(formData);
    };

    return (
        <div className="message-form-container">
            <h2>Trình Tạo Tin Nhắn Smartgift</h2>
            <form onSubmit={handleSubmit} className="message-form">
                <div className="form-group">
                    <label htmlFor="companyName">Tên Công Ty *</label>
                    <input
                        type="text"
                        id="companyName"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        placeholder="Nhập tên công ty của bạn..."
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="customerName">Tên Khách Hàng</label>
                    <input
                        type="text"
                        id="customerName"
                        name="customerName"
                        value={formData.customerName}
                        onChange={handleChange}
                        placeholder="Nhập tên khách hàng (tùy chọn)..."
                    />
                    <small className="form-help">
                        Để trống để sử dụng [Tên Khách Hàng] trong tin nhắn
                    </small>
                </div>

                <div className="form-group">
                    <label htmlFor="messagePrompt">Yêu Cầu Tin Nhắn *</label>
                    <textarea
                        id="messagePrompt"
                        name="messagePrompt"
                        value={formData.messagePrompt}
                        onChange={handleChange}
                        placeholder="Nhập yêu cầu tin nhắn của bạn ở đây..."
                        rows={4}
                        required
                    />
                </div>

                {/* Event/Campaign Information Section - Show only for event/campaign messages */}
                {(formData.messagePrompt.toLowerCase().includes('event') || 
                  formData.messagePrompt.toLowerCase().includes('sự kiện') ||
                  formData.messagePrompt.toLowerCase().includes('campaign') ||
                  formData.messagePrompt.toLowerCase().includes('chiến dịch') ||
                  formData.messagePrompt.toLowerCase().includes('khuyến mãi') ||
                  formData.messagePrompt.toLowerCase().includes('promotion')) && (
                    <div className="event-info-section">
                        <h3>Thông Tin Sự Kiện / Chiến Dịch</h3>
                        
                        <div className="form-group">
                            <label htmlFor="eventName">Tên Sự Kiện</label>
                            <input
                                type="text"
                                id="eventName"
                                name="eventName"
                                value={formData.eventName}
                                onChange={handleChange}
                                placeholder="VD: Khai trương cửa hàng mới"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group half-width">
                                <label htmlFor="eventDate">Ngày Sự Kiện</label>
                                <input
                                    type="date"
                                    id="eventDate"
                                    name="eventDate"
                                    value={formData.eventDate}
                                    onChange={handleChange}
                                />
                            </div>
                            
                            <div className="form-group half-width">
                                <label htmlFor="eventTime">Giờ Sự Kiện</label>
                                <input
                                    type="time"
                                    id="eventTime"
                                    name="eventTime"
                                    value={formData.eventTime}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="eventLocation">Địa Điểm</label>
                            <input
                                type="text"
                                id="eventLocation"
                                name="eventLocation"
                                value={formData.eventLocation}
                                onChange={handleChange}
                                placeholder="VD: 123 Nguyễn Huệ, Q1, TP.HCM"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group half-width">
                                <label htmlFor="campaignName">Tên Chiến Dịch</label>
                                <input
                                    type="text"
                                    id="campaignName"
                                    name="campaignName"
                                    value={formData.campaignName}
                                    onChange={handleChange}
                                    placeholder="VD: Siêu Sale Cuối Năm"
                                />
                            </div>
                            
                            <div className="form-group half-width">
                                <label htmlFor="campaignDiscount">% Giảm Giá</label>
                                <input
                                    type="number"
                                    id="campaignDiscount"
                                    name="campaignDiscount"
                                    value={formData.campaignDiscount}
                                    onChange={handleChange}
                                    placeholder="VD: 50"
                                    min="0"
                                    max="100"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="campaignCode">Mã Khuyến Mãi</label>
                            <input
                                type="text"
                                id="campaignCode"
                                name="campaignCode"
                                value={formData.campaignCode}
                                onChange={handleChange}
                                placeholder="VD: SALE2024"
                            />
                        </div>
                    </div>
                )}

                {/* Debt Information Section - Show only for debt-related messages */}
                {(formData.messagePrompt.toLowerCase().includes('nợ') || 
                  formData.messagePrompt.toLowerCase().includes('debt') ||
                  formData.messagePrompt.toLowerCase().includes('đòi') ||
                  formData.messagePrompt.toLowerCase().includes('quá hạn')) && (
                    <div className="debt-info-section">
                        <h3>Thông Tin Công Nợ</h3>
                        
                        <div className="form-row">
                            <div className="form-group half-width">
                                <label htmlFor="debtAmount">Số Tiền Nợ (VND)</label>
                                <input
                                    type="text"
                                    id="debtAmount"
                                    name="debtAmount"
                                    value={formData.debtAmount}
                                    onChange={handleChange}
                                    placeholder="VD: 5,000,000"
                                />
                            </div>
                            
                            <div className="form-group half-width">
                                <label htmlFor="dueDate">Ngày Đến Hạn</label>
                                <input
                                    type="date"
                                    id="dueDate"
                                    name="dueDate"
                                    value={formData.dueDate}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group half-width">
                                <label htmlFor="overdueDays">Số Ngày Quá Hạn</label>
                                <input
                                    type="number"
                                    id="overdueDays"
                                    name="overdueDays"
                                    value={formData.overdueDays}
                                    onChange={handleChange}
                                    placeholder="VD: 15"
                                />
                            </div>
                            
                            <div className="form-group half-width">
                                <label htmlFor="contractCode">Mã Hợp Đồng</label>
                                <input
                                    type="text"
                                    id="contractCode"
                                    name="contractCode"
                                    value={formData.contractCode}
                                    onChange={handleChange}
                                    placeholder="VD: HD-2024-001"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="lateFee">Phí Trễ Hạn (VND)</label>
                            <input
                                type="text"
                                id="lateFee"
                                name="lateFee"
                                value={formData.lateFee}
                                onChange={handleChange}
                                placeholder="VD: 500,000"
                            />
                        </div>
                    </div>
                )}

                <div className="form-group">
                    <label htmlFor="imagePrompt">Yêu Cầu Hình Ảnh</label>
                    <textarea
                        id="imagePrompt"
                        name="imagePrompt"
                        value={formData.imagePrompt}
                        onChange={handleChange}
                        placeholder="Mô tả hình ảnh bạn muốn tạo..."
                        rows={3}
                    />
                </div>

                <div className="form-row">
                    <div className="form-group half-width">
                        <label htmlFor="phoneNumber">Số Điện Thoại</label>
                        <input
                            type="tel"
                            id="phoneNumber"
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            placeholder="VD: 0901234567"
                        />
                        <small className="form-help">
                            Số điện thoại liên hệ trong tin nhắn
                        </small>
                    </div>
                    
                    <div className="form-group half-width">
                        <label htmlFor="websiteUrl">Website</label>
                        <input
                            type="url"
                            id="websiteUrl"
                            name="websiteUrl"
                            value={formData.websiteUrl}
                            onChange={handleChange}
                            placeholder="https://example.com"
                        />
                        <small className="form-help">
                            Website công ty
                        </small>
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="buttonLink">Liên Kết Nút Bấm (Tùy chọn)</label>
                    <input
                        type="url"
                        id="buttonLink"
                        name="buttonLink"
                        value={formData.buttonLink}
                        onChange={handleChange}
                        placeholder="https://example.com - Liên kết cho nút hành động"
                    />
                    <small className="form-help">
                        Thêm URL sẽ được liên kết với nút hành động chính
                    </small>
                </div>

                <button
                    type="submit"
                    className="submit-btn"
                    disabled={loading}
                >
                    {loading ? 'Đang tạo...' : 'Tạo Tin Nhắn'}
                </button>
            </form>
        </div>
    );
};

export default MessageForm;