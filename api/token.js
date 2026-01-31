import axios from 'axios';

export default async function handler(req, res) {
    // --- 1. Cấu hình CORS ---
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // --- 2. Lấy thông tin từ Environment Variables ---
    const TENANT_ID = process.env.TENANT_ID;
    const CLIENT_ID = process.env.CLIENT_ID;
    const CLIENT_SECRET = process.env.CLIENT_SECRET;

    // URL Dataverse
    const DATAVERSE_URL = process.env.DATAVERSE_URL;

    const SCOPE = `${DATAVERSE_URL}/.default`;
    const MS_TOKEN_URL = `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/token`;

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed. Use POST.' });
    }

    try {
        console.log(`[Vercel] >>> Đang xin token cho Dataverse: ${DATAVERSE_URL}`);

        const params = new URLSearchParams();
        params.append('grant_type', 'client_credentials');
        params.append('client_id', CLIENT_ID);
        params.append('client_secret', CLIENT_SECRET);
        params.append('scope', SCOPE);

        const response = await axios.post(MS_TOKEN_URL, params, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        // Trả về token cho Client
        return res.status(200).json(response.data);

    } catch (error) {
        const errorData = error.response?.data || { message: error.message };
        console.error(`[Vercel Error]:`, JSON.stringify(errorData));
        return res.status(error.response?.status || 500).json(errorData);
    }
}
