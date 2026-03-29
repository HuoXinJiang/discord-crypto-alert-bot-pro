/**
 * Price Checker Module
 * Handles fetching cryptocurrency prices from CoinGecko API
 * Includes caching and rate limiting to respect API limits
 */

const axios = require('axios');

class PriceChecker {
  constructor(baseURL = 'https://api.coingecko.com/api/v3') {
    this.baseURL = baseURL;
    this.cache = new Map(); // Simple in-memory cache
    this.cacheDuration = 30000; // 30 seconds cache
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'CryptoPriceAlertBot/1.0'
      }
    });
  }

  /**
   * Get current price for a cryptocurrency
   * @param {string} crypto - Cryptocurrency ID or symbol (e.g., 'bitcoin', 'btc', 'ethereum', 'eth')
   * @returns {Promise<number|null>} Current price in USD or null if not found
   */
  async getPrice(crypto) {
    // Check cache first
    const cacheKey = crypto.toLowerCase();
    const cached = this.cache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < this.cacheDuration) {
      console.log(`[PriceChecker] Using cached price for ${crypto}: $${cached.price}`);
      return cached.price;
    }

    try {
      // Convert common symbols to CoinGecko IDs
      const coingeckoId = this.normalizeCryptoSymbol(crypto);

      console.log(`[PriceChecker] Fetching price for ${crypto} (ID: ${coingeckoId})`);

      const response = await this.client.get('/simple/price', {
        params: {
          ids: coingeckoId,
          vs_currencies: 'usd'
        }
      });

      if (response.data && response.data[coingeckoId] && response.data[coingeckoId].usd) {
        const price = response.data[coingeckoId].usd;

        // Cache the result
        this.cache.set(cacheKey, {
          price,
          timestamp: Date.now()
        });

        console.log(`[PriceChecker] Price for ${crypto}: $${price}`);
        return price;
      } else {
        console.warn(`[PriceChecker] No price data returned for ${crypto}`);
        return null;
      }
    } catch (error) {
      if (error.response) {
        if (error.response.status === 429) {
          console.error('[PriceChecker] CoinGecko API rate limit exceeded. Please wait before retrying.');
        } else if (error.response.status === 404) {
          console.error(`[PriceChecker] Cryptocurrency '${crypto}' not found.`);
        } else {
          console.error(`[PriceChecker] API error ${error.response.status}:`, error.response.statusText);
        }
      } else if (error.request) {
        console.error('[PriceChecker] Network error: No response from CoinGecko API');
      } else {
        console.error('[PriceChecker] Error:', error.message);
      }

      // Try to return cached price even if expired as fallback
      if (cached) {
        console.log(`[PriceChecker] Returning stale cached price for ${crypto}: $${cached.price}`);
        return cached.price;
      }

      return null;
    }
  }

  /**
   * Normalize user input to CoinGecko ID
   * Maps common symbols to proper CoinGecko IDs
   * @param {string} symbol - User-provided symbol
   * @returns {string} CoinGecko ID
   */
  normalizeCryptoSymbol(symbol) {
    const normalized = symbol.toLowerCase().trim();

    const symbolMap = {
      // Bitcoin
      'btc': 'bitcoin',
      'bitcoin': 'bitcoin',
      'xbt': 'bitcoin',

      // Ethereum
      'eth': 'ethereum',
      'ethereum': 'ethereum',
      'ether': 'ethereum',

      // Solana
      'sol': 'solana',
      'solana': 'solana',

      // Binance Coin
      'bnb': 'binancecoin',
      'binancecoin': 'binancecoin',
      'bsc': 'binancecoin',

      // Ripple
      'xrp': 'ripple',
      'ripple': 'ripple',

      // Cardano
      'ada': 'cardano',
      'cardano': 'cardano',

      // Dogecoin
      'doge': 'dogecoin',
      'dogecoin': 'dogecoin',

      // Polkadot
      'dot': 'polkadot',
      'polkadot': 'polkadot',

      // Polygon
      'matic': 'polygon-pos',
      'polygon': 'polygon-pos',
      'polygon-pos': 'polygon-pos',

      // Avalanche
      'avax': 'avalanche-2',
      'avalanche': 'avalanche-2',

      // Chainlink
      'link': 'chainlink',
      'chainlink': 'chainlink',

      // Uniswap
      'uni': 'uniswap',
      'uniswap': 'uniswap',

      // Litecoin
      'ltc': 'litecoin',
      'litecoin': 'litecoin',

      // Bitcoin Cash
      'bch': 'bitcoin-cash',
      'bitcoin-cash': 'bitcoin-cash',

      // Ethereum Classic
      'etc': 'ethereum-classic',
      'ethereum-classic': 'ethereum-classic',

      // Stellar
      'xlm': 'stellar',
      'stellar': 'stellar',

      // Cosmos
      'atom': 'cosmos',
      'cosmos': 'cosmos',

      // Monero
      'xmr': 'monero',
      'monero': 'monero',

      // Tron
      'trx': 'tron',
      'tron': 'tron',

      // VeChain
      'vet': 'vechain',
      'vechain': 'vechain',
    };

    return symbolMap[normalized] || normalized;
  }

  /**
   * Get price for multiple cryptocurrencies at once
   * Useful for batch operations
   * @param {Array<string>} cryptos - Array of crypto symbols/IDs
   * @returns {Promise<Object>} Map of crypto ID to price
   */
  async getPrices(cryptos) {
    try {
      const ids = cryptos
        .map(c => this.normalizeCryptoSymbol(c))
        .filter((value, index, self) => self.indexOf(value) === index); // Deduplicate

      const response = await this.client.get('/simple/price', {
        params: {
          ids: ids.join(','),
          vs_currencies: 'usd'
        }
      });

      const result = {};
      Object.entries(response.data).forEach(([id, data]) => {
        result[id] = data.usd;

        // Cache each price
        const userSymbol = this.findUserSymbol(id);
        if (userSymbol) {
          this.cache.set(userSymbol.toLowerCase(), {
            price: data.usd,
            timestamp: Date.now()
          });
        }
      });

      return result;
    } catch (error) {
      console.error('[PriceChecker] Batch fetch error:', error.message);
      return {};
    }
  }

  /**
   * Helper to find which user symbol maps to a CoinGecko ID
   */
  findUserSymbol(coingeckoId) {
    const symbolMap = {
      'bitcoin': 'btc',
      'ethereum': 'eth',
      'solana': 'sol',
      'binancecoin': 'bnb',
      'ripple': 'xrp',
      'cardano': 'ada',
      'dogecoin': 'doge',
      'polkadot': 'dot',
      'polygon-pos': 'matic',
      'avalanche-2': 'avax',
      'chainlink': 'link',
      'uniswap': 'uni',
      'litecoin': 'ltc',
      'bitcoin-cash': 'bch',
      'ethereum-classic': 'etc',
      'stellar': 'xlm',
      'cosmos': 'atom',
      'monero': 'xmr',
      'tron': 'trx',
      'vechain': 'vet'
    };
    return symbolMap[coingeckoId] || coingeckoId;
  }

  /**
   * Get currently cached prices
   * @returns {Map} Cache map
   */
  getCache() {
    return this.cache;
  }

  /**
   * Clear price cache
   */
  clearCache() {
    this.cache.clear();
    console.log('[PriceChecker] Price cache cleared');
  }
}

module.exports = PriceChecker;
