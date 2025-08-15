import React, { useState } from 'react';
import MessageForm from './components/MessageForm';
import MessageDisplay from './components/MessageDisplay';
import { generateMessage, generateImage } from './services/bedrockService';
import './App.css';

function App() {
  const [loading, setLoading] = useState(false);
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [generatedImage, setGeneratedImage] = useState('');
  const [buttonLink, setButtonLink] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [error, setError] = useState('');
  const [tokenUsage, setTokenUsage] = useState(null);
  const [imageUsage, setImageUsage] = useState(null);

  const handleFormSubmit = async (formData) => {
    setLoading(true);
    setError('');

    try {
      const promises = [];

      // Generate message using Bedrock
      promises.push(generateMessage(formData.messagePrompt, formData.companyName, formData.customerName, formData));

      // Generate image if prompt provided
      if (formData.imagePrompt.trim()) {
        promises.push(generateImage(formData.imagePrompt));
      }

      const results = await Promise.all(promises);

      // Handle message result (now includes usage info)
      const messageResult = results[0];
      if (typeof messageResult === 'string') {
        // Backward compatibility for old format
        setGeneratedMessage(messageResult);
        setTokenUsage(null);
      } else {
        // New format with usage info
        setGeneratedMessage(messageResult.text);
        setTokenUsage(messageResult.usage);
      }

      // Handle image result (now includes usage info)
      if (results[1]) {
        const imageResult = results[1];
        if (typeof imageResult === 'string') {
          // Backward compatibility for old format
          setGeneratedImage(imageResult);
          setImageUsage(null);
        } else {
          // New format with usage info
          setGeneratedImage(imageResult.image);
          setImageUsage(imageResult.usage);
        }
      }
      setButtonLink(formData.buttonLink || '');
      setCompanyName(formData.companyName || '');
      setCustomerName(formData.customerName || '');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setGeneratedMessage('');
    setGeneratedImage('');
    setButtonLink('');
    setCompanyName('');
    setCustomerName('');
    setError('');
    setTokenUsage(null);
    setImageUsage(null);
  };

  return (
    <div className="App">
      <div className="container">
        <h1>Smartgift Message Generator</h1>

        <div className="api-key-warning">
          <p>🤖 AI-Powered Message Generation with AWS Bedrock</p>
          <p>Using Claude 3.5 Sonnet for Vietnamese business messages & Nova Canvas for images</p>
          <details>
            <summary>Setup Instructions</summary>
            <p>To use AWS Bedrock, you need:</p>
            <ul>
              <li>Valid AWS credentials with Bedrock access</li>
              <li>Claude 3.5 Sonnet model enabled in your AWS region</li>
              <li>Nova Canvas model enabled for image generation</li>
              <li>Configure your .env file with AWS credentials</li>
            </ul>
            <p><strong>Note:</strong> For production use, implement server-side proxy to avoid exposing AWS credentials in browser.</p>
          </details>
          <details>
            <summary>💰 AWS Bedrock Pricing Reference</summary>
            <div className="pricing-tables">
              <div className="pricing-section">
                <h4>Anthropic Claude Models (per 1,000 tokens)</h4>
                <table className="pricing-table">
                  <thead>
                    <tr>
                      <th>Model</th>
                      <th>Input</th>
                      <th>Output</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Claude 3 Haiku</td>
                      <td>$0.00025</td>
                      <td>$0.00125</td>
                    </tr>
                    <tr>
                      <td>Claude 3 Sonnet</td>
                      <td>$0.003</td>
                      <td>$0.015</td>
                    </tr>
                    <tr>
                      <td>Claude 3.5 Sonnet</td>
                      <td>$0.003</td>
                      <td>$0.015</td>
                    </tr>
                    <tr>
                      <td>Claude 3 Opus</td>
                      <td>$0.015</td>
                      <td>$0.075</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="pricing-section">
                <h4>Nova Canvas Image Generation (per image)</h4>
                <table className="pricing-table">
                  <thead>
                    <tr>
                      <th>Resolution</th>
                      <th>Standard</th>
                      <th>Premium</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>512x512</td>
                      <td>$0.040</td>
                      <td>$0.080</td>
                    </tr>
                    <tr>
                      <td>768x768</td>
                      <td>$0.055</td>
                      <td>$0.110</td>
                    </tr>
                    <tr>
                      <td>1024x1024</td>
                      <td>$0.080</td>
                      <td>$0.160</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </details>
        </div>

        <MessageForm onSubmit={handleFormSubmit} loading={loading} />

        {error && (
          <div className="error-message">
            <p>Error: {error}</p>
          </div>
        )}

        <MessageDisplay
          message={generatedMessage}
          image={generatedImage}
          buttonLink={buttonLink}
          companyName={companyName}
          customerName={customerName}
          tokenUsage={tokenUsage}
          imageUsage={imageUsage}
          onClear={handleClear}
        />

        {tokenUsage && (
          <div className="token-usage-info">
            <h3>📊 Token Usage & Cost Estimation</h3>
            <div className="usage-stats">
              <div className="stat-item">
                <span className="stat-label">Input Tokens:</span>
                <span className="stat-value">{tokenUsage.inputTokens.toLocaleString()}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Output Tokens:</span>
                <span className="stat-value">{tokenUsage.outputTokens.toLocaleString()}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Total Tokens:</span>
                <span className="stat-value">{tokenUsage.totalTokens.toLocaleString()}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Model:</span>
                <span className="stat-value">{tokenUsage.modelId.split('.')[1] || 'Claude'}</span>
              </div>
              <div className="cost-breakdown">
                <div className="cost-item">
                  <span className="cost-label">Input Cost:</span>
                  <span className="cost-value">${tokenUsage.cost.inputCost.toFixed(6)}</span>
                </div>
                <div className="cost-item">
                  <span className="cost-label">Output Cost:</span>
                  <span className="cost-value">${tokenUsage.cost.outputCost.toFixed(6)}</span>
                </div>
                <div className="cost-item total-cost">
                  <span className="cost-label">Total Cost:</span>
                  <span className="cost-value">${tokenUsage.cost.totalCost.toFixed(6)}</span>
                </div>
              </div>
              <div className="usage-note">
                <small>💡 Costs are estimated based on AWS Bedrock pricing. Actual costs may vary.</small>
              </div>
            </div>
          </div>
        )}

        {imageUsage && (
          <div className="token-usage-info">
            <h3>🎨 Image Generation Cost</h3>
            <div className="usage-stats">
              <div className="stat-item">
                <span className="stat-label">Model:</span>
                <span className="stat-value">Nova Canvas</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Resolution:</span>
                <span className="stat-value">{imageUsage.resolution}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Quality:</span>
                <span className="stat-value">{imageUsage.quality}</span>
              </div>
              <div className="cost-breakdown">
                <div className="cost-item total-cost">
                  <span className="cost-label">Image Cost:</span>
                  <span className="cost-value">${imageUsage.cost.totalCost.toFixed(4)}</span>
                </div>
              </div>
              <div className="usage-note">
                <small>🎨 Nova Canvas pricing is per image based on resolution and quality.</small>
              </div>
            </div>
          </div>
        )}

        {(tokenUsage || imageUsage) && (
          <div className="token-usage-info total-session-cost">
            <h3>💰 Total Session Cost</h3>
            <div className="cost-breakdown">
              {tokenUsage && (
                <div className="cost-item">
                  <span className="cost-label">Text Generation:</span>
                  <span className="cost-value">${tokenUsage.cost.totalCost.toFixed(6)}</span>
                </div>
              )}
              {imageUsage && (
                <div className="cost-item">
                  <span className="cost-label">Image Generation:</span>
                  <span className="cost-value">${imageUsage.cost.totalCost.toFixed(4)}</span>
                </div>
              )}
              <div className="cost-item total-cost">
                <span className="cost-label">Total Cost:</span>
                <span className="cost-value">
                  ${((tokenUsage?.cost.totalCost || 0) + (imageUsage?.cost.totalCost || 0)).toFixed(6)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
