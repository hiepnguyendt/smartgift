import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";

// Simple token estimation function (approximation)
const estimateTokens = (text) => {
   // Rough estimation: 1 token ≈ 4 characters for English, 2-3 characters for Vietnamese
   // This is an approximation, actual tokenization may vary
   const avgCharsPerToken = 3; // Conservative estimate for Vietnamese text
   return Math.ceil(text.length / avgCharsPerToken);
};

// Calculate cost estimation for text generation models
const calculateTextCost = (inputTokens, outputTokens, modelId) => {
   // AWS Bedrock pricing for Anthropic models (as of 2024) - prices may vary by region
   const pricing = {
      'anthropic.claude-3-5-sonnet-20241022-v2:0': {
         input: 0.003, // $0.003 per 1K input tokens
         output: 0.015 // $0.015 per 1K output tokens
      },
      'anthropic.claude-3-5-sonnet-20240620-v1:0': {
         input: 0.003, // $0.003 per 1K input tokens
         output: 0.015 // $0.015 per 1K output tokens
      },
      'anthropic.claude-3-haiku-20240307-v1:0': {
         input: 0.00025, // $0.00025 per 1K input tokens
         output: 0.00125 // $0.00125 per 1K output tokens
      },
      'anthropic.claude-3-opus-20240229-v1:0': {
         input: 0.015, // $0.015 per 1K input tokens
         output: 0.075 // $0.075 per 1K output tokens
      },
      'anthropic.claude-3-sonnet-20240229-v1:0': {
         input: 0.003, // $0.003 per 1K input tokens
         output: 0.015 // $0.015 per 1K output tokens
      }
   };

   const modelPricing = pricing[modelId] || pricing['anthropic.claude-3-5-sonnet-20241022-v2:0'];
   const inputCost = (inputTokens / 1000) * modelPricing.input;
   const outputCost = (outputTokens / 1000) * modelPricing.output;
   
   return {
      inputCost: inputCost,
      outputCost: outputCost,
      totalCost: inputCost + outputCost
   };
};

// Calculate cost estimation for image generation models
const calculateImageCost = (modelId, width = 512, height = 512, quality = 'premium') => {
   // AWS Bedrock pricing for Nova Canvas (as of 2024) - prices may vary by region
   const pricing = {
      'amazon.nova-canvas-v1:0': {
         // Nova Canvas pricing is per image, based on resolution and quality
         standard: {
            '512x512': 0.040,   // $0.040 per image
            '768x768': 0.055,   // $0.055 per image
            '1024x1024': 0.080, // $0.080 per image
            '1152x896': 0.080,  // $0.080 per image
            '896x1152': 0.080,  // $0.080 per image
            '1408x512': 0.080,  // $0.080 per image
            '512x1408': 0.080,  // $0.080 per image
            '1344x768': 0.080,  // $0.080 per image
            '768x1344': 0.080,  // $0.080 per image
            '1536x640': 0.080,  // $0.080 per image
            '640x1536': 0.080   // $0.080 per image
         },
         premium: {
            '512x512': 0.080,   // $0.080 per image
            '768x768': 0.110,   // $0.110 per image
            '1024x1024': 0.160, // $0.160 per image
            '1152x896': 0.160,  // $0.160 per image
            '896x1152': 0.160,  // $0.160 per image
            '1408x512': 0.160,  // $0.160 per image
            '512x1408': 0.160,  // $0.160 per image
            '1344x768': 0.160,  // $0.160 per image
            '768x1344': 0.160,  // $0.160 per image
            '1536x640': 0.160,  // $0.160 per image
            '640x1536': 0.160   // $0.160 per image
         }
      }
   };

   const modelPricing = pricing[modelId];
   if (!modelPricing) {
      return { totalCost: 0.040 }; // Default fallback cost
   }

   const resolution = `${width}x${height}`;
   const qualityPricing = modelPricing[quality] || modelPricing.standard;
   const cost = qualityPricing[resolution] || qualityPricing['512x512'];

   return {
      imageCost: cost,
      totalCost: cost,
      resolution: resolution,
      quality: quality
   };
};

// Initialize Bedrock client
const bedrockClient = new BedrockRuntimeClient({
   region: process.env.REACT_APP_AWS_REGION || 'us-east-1',
   credentials: {
      accessKeyId: process.env.REACT_APP_AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.REACT_APP_AWS_SECRET_ACCESS_KEY,
   },
});

// Generate message using Claude 3.5 Sonnet via Bedrock
export const generateMessage = async (messagePrompt, companyName, customerName, debtInfo = {}) => {
   try {
      console.log("REACT_APP_AWS_SECRET_ACCESS_KEY: ", process.env.REACT_APP_AWS_SECRET_ACCESS_KEY);
      // Build context from form data
      const context = {
         companyName: companyName || '[Tên Công Ty]',
         customerName: customerName || '[Tên Khách Hàng]',
         phoneNumber: debtInfo.phoneNumber || '',
         websiteUrl: debtInfo.websiteUrl || '',
         buttonLink: debtInfo.buttonLink || '',
         // Debt information
         debtAmount: debtInfo.debtAmount || '',
         dueDate: debtInfo.dueDate || '',
         contractCode: debtInfo.contractCode || '',
         lateFee: debtInfo.lateFee || '',
         overdueDays: debtInfo.overdueDays || '',
         // Event information
         eventName: debtInfo.eventName || '',
         eventDate: debtInfo.eventDate || '',
         eventTime: debtInfo.eventTime || '',
         eventLocation: debtInfo.eventLocation || '',
         // Campaign information
         campaignName: debtInfo.campaignName || '',
         campaignDiscount: debtInfo.campaignDiscount || '',
         campaignCode: debtInfo.campaignCode || '',
      };

      // Create system prompt for Vietnamese business messages
      const systemPrompt = `Bạn là một chuyên gia viết tin nhắn kinh doanh tiếng Việt chuyên nghiệp. 
Nhiệm vụ của bạn là tạo ra những tin nhắn kinh doanh phù hợp với văn hóa Việt Nam, lịch sự và hiệu quả.

Quy tắc quan trọng:
1. Sử dụng tiếng Việt tự nhiên, lịch sự
2. Phù hợp với văn hóa kinh doanh Việt Nam
3. Tránh ngôn ngữ quá thương mại hoặc áp lực
4. Tập trung vào mối quan hệ và dịch vụ khách hàng
5. Sử dụng thông tin được cung cấp một cách tự nhiên
6. Độ dài tin nhắn từ 50-150 từ
7. Kết thúc bằng lời cảm ơn hoặc chúc tốt đẹp

Thông tin có sẵn:
- Tên công ty: ${context.companyName}
- Tên khách hàng: ${context.customerName}
- Số điện thoại: ${context.phoneNumber}
- Website: ${context.websiteUrl}
- Thông tin nợ: ${context.debtAmount ? `${context.debtAmount} VND, hạn ${context.dueDate}` : 'Không có'}
- Thông tin sự kiện: ${context.eventName ? `${context.eventName} - ${context.eventDate}` : 'Không có'}
- Thông tin chiến dịch: ${context.campaignName || 'Không có'}`;

      const userPrompt = `Tạo tin nhắn kinh doanh tiếng Việt cho yêu cầu sau: "${messagePrompt}"

Hãy tạo một tin nhắn chuyên nghiệp, phù hợp với ngữ cảnh và sử dụng thông tin đã cung cấp một cách tự nhiên.`;

      // Prepare the request for Claude 3.5 Sonnet
      const modelId = process.env.REACT_APP_BEDROCK_MODEL_ID || "anthropic.claude-3-5-sonnet-20241022-v2:0";
      console.log('Using Claude model:', modelId);

      const requestBody = {
         anthropic_version: "bedrock-2023-05-31",
         max_tokens: 1000,
         system: systemPrompt,
         messages: [
            {
               role: "user",
               content: userPrompt
            }
         ],
         temperature: 0.7,
         top_p: 0.9
      };

      const command = new InvokeModelCommand({
         modelId: modelId,
         contentType: "application/json",
         accept: "application/json",
         body: JSON.stringify(requestBody)
      });

      console.log('Sending request to Bedrock...');
      const response = await bedrockClient.send(command);

      // Parse the response
      const responseBody = JSON.parse(new TextDecoder().decode(response.body));

      if (responseBody.content && responseBody.content[0] && responseBody.content[0].text) {
         const generatedText = responseBody.content[0].text.trim();
         
         // Estimate tokens (since Bedrock doesn't always return usage in response)
         const inputText = systemPrompt + userPrompt;
         const estimatedInputTokens = estimateTokens(inputText);
         const estimatedOutputTokens = estimateTokens(generatedText);
         
         // Get actual usage if available in response
         const actualInputTokens = responseBody.usage?.input_tokens || estimatedInputTokens;
         const actualOutputTokens = responseBody.usage?.output_tokens || estimatedOutputTokens;
         
         // Calculate cost
         const cost = calculateTextCost(actualInputTokens, actualOutputTokens, modelId);
         
         console.log('Token Usage:', {
            inputTokens: actualInputTokens,
            outputTokens: actualOutputTokens,
            totalTokens: actualInputTokens + actualOutputTokens,
            estimatedCost: `$${cost.totalCost.toFixed(6)}`
         });
         
         return {
            text: generatedText,
            usage: {
               inputTokens: actualInputTokens,
               outputTokens: actualOutputTokens,
               totalTokens: actualInputTokens + actualOutputTokens,
               cost: cost,
               modelId: modelId
            }
         };
      } else {
         throw new Error('Invalid response format from Bedrock');
      }

   } catch (error) {
      console.error('Error calling Bedrock:', error);

      // Provide helpful error messages
      if (error.name === 'UnauthorizedOperation' || error.name === 'AccessDenied') {
         throw new Error('AWS credentials không hợp lệ. Vui lòng kiểm tra AWS Access Key và Secret Key.');
      } else if (error.name === 'ValidationException') {
         throw new Error('Dữ liệu đầu vào không hợp lệ. Vui lòng kiểm tra lại thông tin.');
      } else if (error.name === 'ThrottlingException') {
         throw new Error('Quá nhiều yêu cầu. Vui lòng thử lại sau ít phút.');
      } else if (error.message.includes('CORS')) {
         throw new Error('Lỗi CORS: Cần triển khai server-side để sử dụng AWS Bedrock từ trình duyệt.');
      } else {
         throw new Error(`Lỗi kết nối Bedrock: ${error.message}`);
      }
   }
};

// Generate image using Nova Canvas via Bedrock
export const generateImage = async (imagePrompt) => {
   try {
      // Prepare the request for Nova Canvas
      const modelId = process.env.REACT_APP_NOVA_CANVAS_MODEL_ID || "amazon.nova-canvas-v1:0";
      console.log('Using Nova Canvas model:', modelId);

      const requestBody = {
         taskType: "TEXT_IMAGE",
         textToImageParams: {
            text: `Professional business image: ${imagePrompt}. High quality, clean, modern style suitable for Vietnamese business communications.`,
            negativeText: "low quality, blurry, distorted, inappropriate, unprofessional",
            // quality: "standard",
            // cfgScale: 7.0,
            // seed: Math.floor(Math.random() * 1000000),
            // width: 512,
            // height: 512
         }
      };

      const command = new InvokeModelCommand({
         modelId: modelId,
         contentType: "application/json",
         accept: "application/json",
         body: JSON.stringify(requestBody)
      });

      console.log('Generating image with Nova Canvas...');
      const response = await bedrockClient.send(command);

      // Parse the response
      const responseBody = JSON.parse(new TextDecoder().decode(response.body));

      if (responseBody.images && responseBody.images[0]) {
         // Get base64 image data
         const base64Image = responseBody.images[0];
         
         // Validate base64 data
         if (!base64Image || base64Image.length < 100) {
            throw new Error('Invalid or empty image data received');
         }
         
         // Clean base64 data (remove any whitespace/newlines)
         const cleanBase64 = base64Image.replace(/\s/g, '');
         
         // Validate base64 format
         const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
         if (!base64Regex.test(cleanBase64)) {
            throw new Error('Invalid base64 format');
         }
         
         // Calculate image generation cost
         const cost = calculateImageCost(modelId, 512, 512, 'premium');
         
         console.log('Image Generation Cost:', {
            model: modelId,
            resolution: cost.resolution,
            quality: cost.quality,
            cost: `$${cost.totalCost.toFixed(4)}`
         });
         
         return {
            image: `data:image/png;base64,${cleanBase64}`,
            usage: {
               modelId: modelId,
               resolution: cost.resolution,
               quality: cost.quality,
               cost: cost
            }
         };
      } else {
         throw new Error('No image generated');
      }

   } catch (error) {
      console.error('Error generating image:', error);

      // Provide helpful error messages
      if (error.name === 'UnauthorizedOperation' || error.name === 'AccessDenied') {
         throw new Error('AWS credentials không hợp lệ cho việc tạo hình ảnh.');
      } else if (error.name === 'ValidationException') {
         throw new Error('Mô tả hình ảnh không hợp lệ. Vui lòng thử mô tả khác.');
      } else if (error.name === 'ThrottlingException') {
         throw new Error('Quá nhiều yêu cầu tạo hình ảnh. Vui lòng thử lại sau.');
      } else if (error.message.includes('CORS')) {
         throw new Error('Lỗi CORS: Cần triển khai server-side để tạo hình ảnh từ trình duyệt.');
      } else {
         throw new Error(`Lỗi tạo hình ảnh: ${error.message}`);
      }
   }
};