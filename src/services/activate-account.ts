import axios from 'axios';

const API_URL = 'http://localhost:8080/api/v1/auth/activate-account';

interface ActivationResponse {
    message: string;
    success?: boolean;
}

/**
 * Activate account using token.
 * Handles both JSON and HTML responses from backend.
 */
export async function activateAccount(token: string): Promise<ActivationResponse> {
    // Validate token exists and is not empty
    if (!token || token.trim() === '') {
        throw new Error("Token is required and cannot be empty");
    }

    // Validate token format (optional - adjust based on your token format)
    if (!/^\d{6}$/.test(token)) {
        throw new Error("Invalid token format");
    }

    try {
        // Make GET request to backend with token as query parameter
        const response = await axios.get(API_URL, {
            params: { token: token.trim() },
            timeout: 10000, // 10 seconds timeout
            validateStatus: function (status) {
                // Accept both success and error status codes
                return status >= 200 && status < 500;
            }
        });

        // Check if response is JSON
        const contentType = response.headers['content-type'] || '';
        
        if (contentType.includes('application/json')) {
            // Handle JSON response
            return response.data as ActivationResponse;
        } else if (contentType.includes('text/html')) {
            // Handle HTML response - check for success indicators
            const htmlContent = response.data as string;
            
            // Check for success indicators in HTML
            if (response.status === 200 && (
                htmlContent.includes('successfully activated') || 
                htmlContent.includes('activation successful') ||
                htmlContent.includes('account has been activated')
            )) {
                return {
                    message: "Account activated successfully!",
                    success: true
                };
            } else {
                // Look for error messages in HTML
                const errorMatch = htmlContent.match(/<div[^>]*class[^>]*error[^>]*>([^<]+)</i);
                const errorMessage = errorMatch ? errorMatch[1].trim() : 'Account activation failed';
                
                throw new Error(errorMessage);
            }
        } else {
            // Unknown response type
            if (response.status === 200) {
                return {
                    message: "Account activated successfully!",
                    success: true
                };
            } else {
                throw new Error('Account activation failed');
            }
        }

    } catch (error) {
        if (axios.isAxiosError(error)) {
            // Handle specific HTTP errors
            if (error.response) {
                const contentType = error.response.headers['content-type'] || '';
                
                if (contentType.includes('application/json')) {
                    const errorMessage = error.response.data?.message || 'Account activation failed';
                    throw new Error(errorMessage);
                } else {
                    // HTML error response
                    const errorMessage = `Account activation failed (HTTP ${error.response.status})`;
                    throw new Error(errorMessage);
                }
            } else if (error.request) {
                throw new Error('Network error: Unable to reach the server');
            } else {
                throw new Error('Request failed: ' + error.message);
            }
        } else {
            throw new Error('An unexpected error occurred');
        }
    }
}

export default activateAccount;