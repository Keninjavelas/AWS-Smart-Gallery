import { useState, useEffect, useRef } from 'react';

// ---------------------------------------------------------------------------
// 🛠️ SETUP INSTRUCTIONS FOR LOCAL DEVELOPMENT
// 1. Run: npm install @aws-sdk/client-s3 @aws-sdk/client-dynamodb
// 2. Uncomment the real imports below
// 3. Remove the "MOCK AWS SDK" block further down
// ---------------------------------------------------------------------------

// [REAL IMPORTS - UNCOMMENT THESE LOCALLY]
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { DynamoDBClient, ScanCommand } from "@aws-sdk/client-dynamodb";

// --- CONFIGURATION & ENV HELPERS ---
const getEnv = (key) => {
  let val = '';
  try {
    // Try Vite/ESM standard
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      val = import.meta.env[key];
    }
  } catch (e) { /* ignore */ }

  if (!val) {
    try {
      // Try Node/Webpack standard (safely check for process)
      if (typeof process !== 'undefined' && process.env) {
        val = process.env[key];
      }
    } catch (e) { /* ignore */ }
  }
  return val || '';
};

const REGION = getEnv('VITE_AWS_REGION') || 'us-east-1';
const BUCKET_NAME = getEnv('VITE_UPLOAD_BUCKET_NAME') || '';
const TABLE_NAME = getEnv('VITE_TABLE_NAME') || '';
const ACCESS_KEY = getEnv('VITE_ACCESS_KEY_ID') || '';
const SECRET_KEY = getEnv('VITE_SECRET_ACCESS_KEY') || '';


// --- AWS CLIENTS ---
const s3Client = new S3Client({
  region: REGION,
  credentials: { accessKeyId: ACCESS_KEY, secretAccessKey: SECRET_KEY },
  // FIX: Prevents "readableStream.getReader" error on upload
  requestChecksumCalculation: "WHEN_REQUIRED",
});

const dbClient = new DynamoDBClient({
  region: REGION,
  credentials: { accessKeyId: ACCESS_KEY, secretAccessKey: SECRET_KEY },
});

// --- STYLES (Modern Dark Theme) ---
// We inject these styles directly to keep everything in one file
const styles = `
  :root {
    --bg-color: #0f172a;
    --card-bg: #1e293b;
    --accent: #3b82f6;
    --text-primary: #f8fafc;
    --text-secondary: #94a3b8;
    --tag-bg: #334155;
    --tag-text: #e2e8f0;
  }

  body {
    background-color: var(--bg-color);
    color: var(--text-primary);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    margin: 0;
    min-height: 100vh;
    justify-content: center;
  }

  .app-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 40px 20px;
  }

  /* Header */
  .header {
    text-align: center;
    margin-bottom: 60px;
    animation: fadeIn 0.8s ease-out;
  }

  .header h1 {
    font-size: 3.5rem;
    font-weight: 800;
    background: linear-gradient(to right, #60a5fa, #c084fc);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin: 0;
    letter-spacing: -1px;
  }

  .header p {
    color: var(--text-secondary);
    font-size: 1.1rem;
    margin-top: 10px;
  }

  /* Upload Section */
  .upload-area {
    background: rgba(30, 41, 59, 0.5);
    border: 2px dashed #475569;
    border-radius: 16px;
    padding: 40px;
    text-align: center;
    transition: all 0.3s ease;
    cursor: pointer;
    margin-bottom: 50px;
    position: relative;
    overflow: hidden;
  }

  .upload-area:hover {
    border-color: var(--accent);
    background: rgba(59, 130, 246, 0.1);
    transform: translateY(-2px);
  }

  .upload-icon {
    font-size: 3rem;
    margin-bottom: 15px;
    display: block;
  }

  .upload-text {
    font-weight: 600;
    color: var(--text-primary);
  }

  .upload-subtext {
    color: var(--text-secondary);
    font-size: 0.9rem;
    margin-top: 5px;
  }

  /* Loading Spinner */
  .loader {
    display: inline-block;
    width: 24px;
    height: 24px;
    border: 3px solid rgba(255,255,255,.3);
    border-radius: 50%;
    border-top-color: #fff;
    animation: spin 1s ease-in-out infinite;
    margin-right: 10px;
    vertical-align: middle;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  /* Grid */
  .gallery-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 30px;
  }

  /* Image Card */
  .image-card {
    background: var(--card-bg);
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    animation: slideUp 0.5s ease-out forwards;
    opacity: 0;
    display: flex;
    flex-direction: column;
  }

  .image-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  }

  .image-wrapper {
    position: relative;
    padding-top: 75%; /* 4:3 Aspect Ratio */
    overflow: hidden;
    background: #0f172a;
  }

  .image-wrapper img {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
  }

  .image-card:hover img {
    transform: scale(1.05);
  }

  .card-content {
    padding: 20px;
    flex-grow: 1;
  }

  .tags-container {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .tag {
    background: var(--tag-bg);
    color: var(--tag-text);
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    transition: background 0.2s;
  }

  .tag:hover {
    background: var(--accent);
    color: white;
  }

  .tag.emotion {
    background: linear-gradient(135deg, #ec4899, #8b5cf6);
    color: white;
    border: none;
  }

  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
`;

// --- COMPONENT ---
function App() {
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    if (!TABLE_NAME) return;
    try {
      const command = new ScanCommand({ TableName: TABLE_NAME });
      const response = await dbClient.send(command);
      
      if (!response.Items) {
          setImages([]);
          return;
      }

      // Convert DynamoDB format to clean objects
      const formattedItems = response.Items.map(item => ({
        id: item.image_id.S,
        // Handle potentially missing or different label structures
        labels: item.labels && item.labels.L ? item.labels.L.map(label => label.S) : [],
        url: `https://${BUCKET_NAME}.s3.amazonaws.com/${item.image_id.S}`
      }));
      setImages(formattedItems);
    } catch (err) {
      console.error("Error fetching images:", err);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!BUCKET_NAME) {
      alert("Bucket configuration missing. Check .env.local");
      return;
    }

    setUploading(true);
    // Simple random ID generation
    const randomId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    // Generate a clean filename preserving the extension (png or jpg)
    const extension = file.name.split('.').pop();
    const fileName = `${randomId}.${extension}`;

    try {
      await s3Client.send(new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: fileName,
        Body: file,
        ContentType: file.type,
      }));
      
      // Wait for Lambda cold start (giving it 4s buffer)
      setTimeout(() => {
        setUploading(false);
        fetchImages();
      }, 4000);
      
    } catch (err) {
      console.error("Upload failed", err);
      alert("Upload failed: " + err.message);
      setUploading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="app-container">
        
        <div className="header">
          <h1>Smart Gallery</h1>
          <p>Serverless AI Image Recognition powered by AWS Rekognition</p>
        </div>

        {/* Upload Area */}
        <div 
          className="upload-area" 
          onClick={() => fileInputRef.current.click()}
        >
          {/* Updated to accept PNG */}
          <input 
            type="file" 
            accept="image/jpeg, image/png" 
            onChange={handleUpload} 
            disabled={uploading} 
            ref={fileInputRef}
            style={{ display: 'none' }} 
          />
          
          {uploading ? (
            <div>
              <div className="loader"></div>
              <span className="upload-text">Analyzing image with AI...</span>
            </div>
          ) : (
            <div>
              <span className="upload-icon">☁️</span>
              <div className="upload-text">Click to Upload Image</div>
              <div className="upload-subtext">Supports .jpg and .png</div>
            </div>
          )}
        </div>

        {/* Gallery Grid */}
        <div className="gallery-grid">
          {images.map((img, index) => (
            <div 
              key={img.id} 
              className="image-card"
              style={{ animationDelay: `${index * 0.1}s` }} // Staggered animation
            >
              <div className="image-wrapper">
                <img 
                  src={img.url} 
                  alt="Gallery Item" 
                  onError={(e) => {
                    e.target.onerror = null; 
                    e.target.src="https://via.placeholder.com/400x300?text=Processing..."
                  }} 
                />
              </div>
              
              <div className="card-content">
                <div className="tags-container">
                  {img.labels.map((tag, i) => (
                    <span 
                      key={i} 
                      className={`tag ${tag.startsWith('Emotion:') ? 'emotion' : ''}`}
                    >
                      {tag.replace('Emotion: ', '')}
                    </span>
                  ))}
                  {img.labels.length === 0 && (
                    <span className="tag" style={{background: '#ef4444'}}>Processing...</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {images.length === 0 && !uploading && (
          <div style={{textAlign: 'center', marginTop: '50px', color: '#64748b'}}>
            <p>No images yet. Upload one to see the AI magic!</p>
          </div>
        )}

      </div>
    </>
  );
}

export default App;