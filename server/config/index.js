import dotenv from 'dotenv';
dotenv.config();

const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  appUrl: process.env.APP_URL || 'http://localhost:5173',

  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/as-steel-billing'
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },

  brevo: {
    apiKey: process.env.BREVO_API_KEY || ''
  },

  email: {
    fromEmail: process.env.FROM_EMAIL || 'noreply@optraze.com',
    fromName: process.env.FROM_NAME || 'Optraze',
    supportEmail: process.env.SUPPORT_EMAIL || 'support@optraze.com',
    approverMailList: process.env.APPROVER_MAIL_LIST
  },


  tax: {
    defaultSGST: 9,
    defaultCGST: 9,
    defaultIGST: 18
  },

  ewayBill: {
    enabled: process.env.EWAY_BILL_ENABLED === 'true',
    baseUrl: process.env.EWAY_BILL_BASE_URL || 'https://api.ewaybillgst.gov.in',
    clientId: process.env.EWAY_BILL_CLIENT_ID,
    clientSecret: process.env.EWAY_BILL_CLIENT_SECRET,
    username: process.env.EWAY_BILL_USERNAME,
    password: process.env.EWAY_BILL_PASSWORD,
    publicKey: process.env.EWAY_BILL_PUBLIC_KEY || '',
    autoGenerate: process.env.EWAY_BILL_AUTO_GENERATE === 'true',
    minAmount: parseFloat(process.env.EWAY_BILL_MIN_AMOUNT) || 50000
  }
};

// Validate e-way bill configuration if enabled
if (config.ewayBill.enabled) {
  const requiredFields = ['clientId', 'clientSecret', 'username', 'password'];
  const missingFields = requiredFields.filter(field => !config.ewayBill[field]);

  if (missingFields.length > 0) {
    throw new Error(
      `E-way bill is enabled but missing required configuration: ${missingFields.join(', ')}. ` +
      `Please set the following environment variables: ${missingFields.map(f =>
        `EWAY_BILL_${f.replace(/([A-Z])/g, '_$1').toUpperCase()}`
      ).join(', ')}`
    );
  }
}

export default config;
