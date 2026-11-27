/**
 * Research Algo API Service
 * Reference: ResearchAlgoAPI_Full.pdf (ISEC / Intellect Software Solutions)
 *
 * Base URLs:
 * - Instruction API: http://127.0.0.1:9194 (via proxy '/instruction-api')
 * - Report API: http://127.0.0.1:9193 (via proxy '/report-api')
 */

const INSTRUCTION_BASE_URL = '/instruction-api';
const REPORT_BASE_URL = '/report-api';

// Configurable session & client code (can be set from auth/local storage)
export const getAuthConfig = () => {
  return {
    source: localStorage.getItem('algo_source') || 'MOB',
    clientCode: localStorage.getItem('algo_client_code') || 'M1405',
    sessionToken: localStorage.getItem('algo_session_token') || '123456',
    matchAccount: localStorage.getItem('algo_match_account') || '1234567890',
    apiVersion: 7
  };
};

/**
 * Format order trade date to DD-Mon-YYYY (e.g. "18-Sep-2025" or current day)
 */
export const getFormattedTradeDate = (dateObj = new Date()) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = months[dateObj.getMonth()];
  const year = dateObj.getFullYear();
  return `${day}-${month}-${year}`;
};

/**
 * Generic POST request wrapper with JSON headers and error handling
 */
async function postJSON(url, body) {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMsg = data?.Data?.Message || data?.Message || `Server responded with ${response.status}`;
      return { success: false, statusCode: response.status, message: errorMsg, raw: data };
    }

    return { success: true, statusCode: 200, data };
  } catch (err) {
    console.warn(`[AlgoAPI Network Warning] ${url}:`, err.message);
    return { success: false, statusCode: 0, message: err.message, networkError: true };
  }
}

/* =====================================================================
   1. INSTRUCTION APIs (Port 9194)
   ===================================================================== */

/**
 * 1. Create Theta Instruction
 * Endpoint: POST /api/researchAlgo/theta/create
 */
export async function createThetaInstruction({
  lots = 1,
  ulToken = 26000,
  isecName = 'NIFTY',
  limitPrice = 0.0,
  startTime = 0,
  endTime = 0
} = {}) {
  const auth = getAuthConfig();
  const payload = {
    Source: auth.source,
    SessionToken: auth.sessionToken,
    MatchAccount: auth.matchAccount,
    DPID: '',
    DPClientID: '',
    PipeID: '',
    ClientCode: auth.clientCode,
    StartTime: startTime,
    EndTime: endTime,
    OrderTradeDate: getFormattedTradeDate(),
    LimitPrice: limitPrice,
    Exch: 'N',
    ULToken: ulToken,
    ISECName: isecName,
    Lots: Number(lots) || 1,
    APIVersion: auth.apiVersion
  };

  const res = await postJSON(`${INSTRUCTION_BASE_URL}/api/researchAlgo/theta/create`, payload);

  if (res.success && res.data?.Data?.InstID) {
    return {
      success: true,
      instId: res.data.Data.InstID,
      message: res.data.Data.Message || 'Order Placed',
      raw: res.data
    };
  }

  return {
    success: false,
    instId: null,
    message: res.message || res.data?.Data?.Message || 'API call failed',
    raw: res.data
  };
}

/**
 * 2. Create Theta Hedge Instruction
 * Endpoint: POST /api/researchAlgo/thetaHedge/create
 */
export async function createThetaHedgeInstruction({
  lots = 1,
  ulToken = 26000,
  isecName = 'NIFTY',
  limitPrice = 0.0,
  startTime = 0,
  endTime = 0
} = {}) {
  const auth = getAuthConfig();
  const payload = {
    Source: auth.source,
    SessionToken: auth.sessionToken,
    MatchAccount: auth.matchAccount,
    DPID: '',
    DPClientID: '',
    PipeID: '',
    ClientCode: auth.clientCode,
    StartTime: startTime,
    EndTime: endTime,
    OrderTradeDate: getFormattedTradeDate(),
    LimitPrice: limitPrice,
    Exch: 'N',
    ULToken: ulToken,
    ISECName: isecName,
    Lots: Number(lots) || 1,
    APIVersion: auth.apiVersion
  };

  const res = await postJSON(`${INSTRUCTION_BASE_URL}/api/researchAlgo/thetaHedge/create`, payload);

  if (res.success && res.data?.Data?.InstID) {
    return {
      success: true,
      instId: res.data.Data.InstID,
      message: res.data.Data.Message || 'Order Placed',
      raw: res.data
    };
  }

  return {
    success: false,
    instId: null,
    message: res.message || res.data?.Data?.Message || 'API call failed',
    raw: res.data
  };
}

/**
 * 3. Create Smart Trading Instruction
 * Endpoint: POST /api/researchAlgo/smartTrading/create
 * Supports multi-leg OrderProperties
 */
export async function createSmartTradingInstruction({
  lots = 1,
  stopLoss = 500,
  takeProfit = 2000,
  lockProfit = 500,
  lockTrigger = 1000,
  orderProperties = [],
  isecName = 'NIFTY',
  limitPrice = 0.0,
  startTime = 0,
  endTime = 0
} = {}) {
  const auth = getAuthConfig();

  // Map legs to expected schema
  const formattedOrderProperties = orderProperties.map(leg => ({
    Exch: leg.exch || leg.Exch || 'NSE',
    ExchType: leg.exchType || leg.ExchType || 'D',
    Symbol: leg.symbol || leg.Symbol || isecName,
    ScripCode: Number(leg.scripCode || leg.ScripCode || leg.id) || 47805,
    Qty: Number(leg.qty || leg.Qty || (leg.lot ? leg.lot * (leg.lotSize || 75) : 75)),
    BuySell: (leg.action || leg.BuySell || 'BUY').toUpperCase(),
    OrderType: leg.orderType || leg.OrderType || 'Delivery'
  }));

  const payload = {
    Source: auth.source,
    SessionToken: auth.sessionToken,
    MatchAccount: auth.matchAccount,
    DPID: '',
    DPClientID: '',
    PipeID: '',
    ClientCode: auth.clientCode,
    StartTime: startTime,
    EndTime: endTime,
    OrderTradeDate: getFormattedTradeDate(),
    LimitPrice: limitPrice,
    ISECName: isecName,
    StopLoss: Number(stopLoss) || 0,
    TakeProfit: Number(takeProfit) || 0,
    LockProfit: Number(lockProfit) || 0,
    LockTrigger: Number(lockTrigger) || 0,
    OrderProperties: formattedOrderProperties.length > 0 ? formattedOrderProperties : [
      {
        Exch: 'NSE',
        ExchType: 'D',
        Symbol: 'NIFTY',
        ScripCode: 47805,
        Qty: 75,
        BuySell: 'BUY',
        OrderType: 'Delivery'
      },
      {
        Exch: 'NSE',
        ExchType: 'D',
        Symbol: 'NIFTY',
        ScripCode: 47814,
        Qty: 75,
        BuySell: 'SELL',
        OrderType: 'Delivery'
      }
    ],
    Lots: Number(lots) || 1,
    APIVersion: auth.apiVersion
  };

  const res = await postJSON(`${INSTRUCTION_BASE_URL}/api/researchAlgo/smartTrading/create`, payload);

  if (res.success && res.data?.Data?.InstID) {
    return {
      success: true,
      instId: res.data.Data.InstID,
      message: res.data.Data.Message || 'Order Placed',
      raw: res.data
    };
  }

  return {
    success: false,
    instId: null,
    message: res.message || res.data?.Data?.Message || 'API call failed',
    raw: res.data
  };
}

/**
 * 4. Pause Instruction
 * Endpoint: POST /api/researchAlgo/Pause
 */
export async function pauseInstruction(instId) {
  const auth = getAuthConfig();
  const payload = {
    InstID: Number(instId),
    ClientCode: auth.clientCode,
    SessionToken: auth.sessionToken
  };
  const res = await postJSON(`${INSTRUCTION_BASE_URL}/api/researchAlgo/Pause`, payload);
  return {
    success: res.success && res.data?.StatusCode === 200,
    message: res.data?.Data?.Message || (res.success ? 'Algo has been Paused' : res.message),
    raw: res.data
  };
}

/**
 * 5. Resume Instruction
 * Endpoint: POST /api/researchAlgo/Resume
 */
export async function resumeInstruction(instId) {
  const auth = getAuthConfig();
  const payload = {
    InstID: Number(instId),
    ClientCode: auth.clientCode,
    SessionToken: auth.sessionToken
  };
  const res = await postJSON(`${INSTRUCTION_BASE_URL}/api/researchAlgo/Resume`, payload);
  return {
    success: res.success && res.data?.StatusCode === 200,
    message: res.data?.Data?.Message || (res.success ? 'Algo has been Resumed' : res.message),
    raw: res.data
  };
}

/**
 * 6. Stop Instruction
 * Endpoint: POST /api/researchAlgo/Stop
 */
export async function stopInstruction(instId) {
  const auth = getAuthConfig();
  const payload = {
    InstID: Number(instId),
    ClientCode: auth.clientCode,
    SessionToken: auth.sessionToken
  };
  const res = await postJSON(`${INSTRUCTION_BASE_URL}/api/researchAlgo/Stop`, payload);
  return {
    success: res.success && res.data?.StatusCode === 200,
    message: res.data?.Data?.Message || (res.success ? 'Algo has been Stopped' : res.message),
    raw: res.data
  };
}

/**
 * 7. Square Off and Exit
 * Endpoint: POST /api/researchAlgo/SquareOffAndExit
 */
export async function squareOffAndExitInstruction(instId) {
  const auth = getAuthConfig();
  const payload = {
    ClientCode: auth.clientCode,
    SessionToken: auth.sessionToken,
    InstID: Number(instId)
  };
  const res = await postJSON(`${INSTRUCTION_BASE_URL}/api/researchAlgo/SquareOffAndExit`, payload);
  return {
    success: res.success && res.data?.StatusCode === 200,
    message: res.data?.Data?.Message || (res.success ? 'Request Sent' : res.message),
    raw: res.data
  };
}

/* =====================================================================
   2. REPORT APIs (Port 9193)
   ===================================================================== */

/**
 * 8. Fetch Algo Log (Event logs, P&L, chart points)
 * Endpoint: POST /api/researchAlgo/AlgoLog
 */
export async function fetchAlgoLog(instId) {
  const auth = getAuthConfig();
  const payload = {
    ClientCode: auth.clientCode,
    SessionToken: auth.sessionToken,
    InstID: Number(instId)
  };
  const res = await postJSON(`${REPORT_BASE_URL}/api/researchAlgo/AlgoLog`, payload);
  if (res.success && res.data && !res.data.StatusCode) {
    return { success: true, data: res.data };
  }
  return { success: false, data: res.data, message: res.message };
}

/**
 * 9. Fetch Report (Instructions list by state)
 * Endpoint: POST /api/researchAlgo/Report
 * InstState: 1 = Awaiting, 2 = Running, 3 = Finished, 10 = All, 11 = Awaiting & Running
 */
export async function fetchReport(instState = 10, scripCode = 0) {
  const auth = getAuthConfig();
  const payload = {
    ClientCode: auth.clientCode,
    SessionToken: auth.sessionToken,
    InstState: Number(instState),
    ScripCode: Number(scripCode)
  };
  const res = await postJSON(`${REPORT_BASE_URL}/api/researchAlgo/Report`, payload);
  if (res.success && Array.isArray(res.data)) {
    return { success: true, list: res.data };
  }
  return { success: false, list: [], message: res.message };
}

/**
 * 10. Fetch Positions (Positions for an instruction)
 * Endpoint: POST /api/researchAlgo/Positions
 */
export async function fetchPositions(instId) {
  const auth = getAuthConfig();
  const payload = {
    InstID: Number(instId),
    ClientCode: auth.clientCode,
    SessionToken: auth.sessionToken
  };
  const res = await postJSON(`${REPORT_BASE_URL}/api/researchAlgo/Positions`, payload);
  if (res.success && Array.isArray(res.data)) {
    return { success: true, positions: res.data };
  }
  return { success: false, positions: [], message: res.message };
}

/**
 * 11. Fetch Order Properties (Smart Trading configured legs)
 * Endpoint: POST /api/researchAlgo/OrderProperties
 */
export async function fetchOrderProperties(instId) {
  const auth = getAuthConfig();
  const payload = {
    InstID: Number(instId),
    ClientCode: auth.clientCode,
    SessionToken: auth.sessionToken
  };
  const res = await postJSON(`${REPORT_BASE_URL}/api/researchAlgo/OrderProperties`, payload);
  if (res.success && Array.isArray(res.data)) {
    return { success: true, properties: res.data };
  }
  return { success: false, properties: [], message: res.message };
}

