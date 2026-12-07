const BASE_URL = 'https://finnhub.io/api/v1'; 

//Get stock quote for a given symbol 
export async function getQuote(symbol) {
    const url = new URL(`${BASE_URL}/quote`);
    url.searchParams.set('symbol', symbol);
    url.searchParams.set('token', process.env.FINNHUB_API_KEY); 

    // Fetch the quote data from Finnhub API
    const response = await fetch(url);
    
    // Check if the response is ok, if not throw an error
    if (!response.ok) {
        throw new Error(`Error fetching quote for ${symbol}: ${response.statusText}`);
    }
 
    const data = await response.json();

    // Return the relevant quote data   
    return { 
        symbol, 
        currentPrice: data.c,
        change: data.d,
        changePercent: data.dp, 
        dayHigh: data.h,
        dayLow: data.l,
        open: data.o,
        previousClose: data.pc,
        timestamp: new Date(data.t * 1000).toISOString(),
    }; 
} 