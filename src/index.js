/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

import { createCheckout } from './create-checkout';
import { sendMail } from './send-mail';
import { getPrices } from './get-prices';

export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);
		
		// Define CORS headers for all responses
		const corsHeaders = {
			'Access-Control-Allow-Origin': 'https://paintguard.uk',
			'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type',
		};
		
		// Route for /create-checkout
		if (url.pathname === '/create-checkout') {
			return createCheckout(request, env, ctx);
		}
		
		// Route for /send-mail
		if (url.pathname === '/send-mail') {
			return sendMail(request, env, ctx);
		}
		
		// Route for /get-prices
		if (url.pathname === '/get-prices') {
			return getPrices(request, env, ctx);
		}
		
		// Default response for unmatched routes with CORS headers
		return new Response('Not found', {
			status: 404,
			headers: {
				...corsHeaders,
				'Content-Type': 'text/plain',
			},
		});
	},
};