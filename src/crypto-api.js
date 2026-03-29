// crypto-api.js - Fetch cryptocurrency prices with caching

const axios = require('axios');

const BASE_URL = process.env.CRYPTO_API_URL || 'https://api.coingecko.com/api/v3';
const CACHE_TTL = parseInt(process.env.CACHE_TTL) || 30000; // 30 seconds

// In-memory cache
const priceCache = new Map();

/**
 * Get current price of a cryptocurrency with caching
 * @param {string} cryptoId - CoinGecko crypto ID (e.g., 'bitcoin', 'ethereum')
 * @param {string} currency - Currency to convert to (default: 'usd')
 * @returns {Promise<Object>} - Price data
 */
async function getCryptoPrice(cryptoId, currency = 'usd') {
  const cacheKey = `${cryptoId}-${currency}`;
  const cached = priceCache.get(cacheKey);

  // Check cache
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  try {
    const response = await axios.get(`${BASE_URL}/simple/price`, {
      params: {
        ids: cryptoId,
        vs_currencies: currency
      },
      timeout: 10000 // 10 second timeout
    });

    if (response.data && response.data[cryptoId]) {
      const priceData = {
        price: response.data[cryptoId][currency],
        currency: currency,
        cryptoId: cryptoId,
        fetchedAt: new Date().toISOString()
      };

      // Store in cache
      priceCache.set(cacheKey, {
        data: priceData,
        timestamp: Date.now()
      });

      return priceData;
    }

    throw new Error(`Crypto ${cryptoId} not found in API response`);
  } catch (error) {
    console.error(`Error fetching ${cryptoId} price:`, error.message);
    throw error;
  }
}

/**
 * Get 24-hour price change percentage
 * @param {string} cryptoId - CoinGecko crypto ID
 * @returns {Promise<number|null>} - Percentage change or null if not available
 */
async function get24hChange(cryptoId) {
  try {
    const response = await axios.get(`${BASE_URL}/coins/${cryptoId}`, {
      params: {
        localization: false,
        tickers: false,
        market_data: true,
        community_data: false,
        developer_data: false
      },
      timeout: 10000
    });

    if (response.data && response.data.market_data) {
      return response.data.market_data.price_change_percentage_24h;
    }

    return null;
  } catch (error) {
    console.error(`Error fetching 24h change for ${cryptoId}:`, error.message);
    return null;
  }
}

/**
 * Search for crypto by name/symbol
 * @param {string} query - Search query
 * @returns {Promise<Array>} - List of matching cryptocurrencies
 */
async function searchCrypto(query) {
  try {
    const response = await axios.get(`${BASE_URL}/coins/list`, {
      timeout: 10000
    });
    const results = response.data.filter(coin =>
      coin.name.toLowerCase().includes(query.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(query.toLowerCase())
    );

    // Return first 10 matches
    return results.slice(0, 10).map(coin => ({
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol
    }));
  } catch (error) {
    console.error(`Error searching crypto:`, error.message);
    return [];
  }
}

/**
 * Get common crypto mappings for user-friendly commands
 */
function getCommonCryptos() {
  return {
    'btc': 'bitcoin',
    'eth': 'ethereum',
    'sol': 'solana',
    'ada': 'cardano',
    'dot': 'polkadot',
    'doge': 'dogecoin',
    'shib': 'shiba-inu',
    'xrp': 'ripple',
    'ltc': 'litecoin',
    'avax': 'avalanche-2',
    'matic': 'polygon',
    'link': 'chainlink',
    'uni': 'uniswap',
    'atom': 'cosmos',
    'near': 'near',
    'ftm': 'fantom',
    'opus': 'optimism',
    'arb': 'arbitrum'
  };
}

/**
 * Normalize user input to CoinGecko ID
 */
function normalizeCryptoSymbol(symbol) {
  const common = getCommonCryptos();
  const normalized = symbol.toLowerCase().trim();

  if (common[normalized]) {
    return common[normalized];
  }

  // If it's already a CoinGecko ID, return as-is
  return normalized;
}

/**
 * Get cache statistics (for debugging)
 */
function getCacheStats() {
  return {
    size: priceCache.size,
    keys: Array.from(priceCache.keys())
  };
}

/**
 * Clear cache (useful for testing)
 */
function clearCache() {
  priceCache.clear();
}

module.exports = {
  getCryptoPrice,
  get24hChange,
  searchCrypto,
  normalizeCryptoSymbol,
  getCommonCryptos,
  getCacheStats,
  clearCache
};
