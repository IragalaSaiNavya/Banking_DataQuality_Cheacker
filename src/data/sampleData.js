/**
 * Sample Banking Transactions Dataset
 * 250 realistic Indian banking transactions
 */
import { subDays, subHours, format } from 'date-fns';

const now = new Date();

const CATEGORIES = ['Shopping', 'Food & Dining', 'Utilities', 'Salary', 'Transfer', 'ATM Withdrawal', 'UPI', 'Insurance', 'Investment', 'EMI', 'Travel', 'Medical', 'Subscription', 'Rent'];
const MERCHANTS = {
    Shopping: ['Amazon India', 'Flipkart', 'Myntra', 'Nykaa', 'Ajio', 'Meesho', 'BigBasket'],
    'Food & Dining': ['Swiggy', 'Zomato', 'Dominos', 'KFC India', 'McDonald\'s', 'Starbucks', 'Blinkit'],
    Utilities: ['Adani Electricity', 'Tata Power', 'BSES Rajdhani', 'Jio Fiber', 'Airtel Broadband', 'BESCOM'],
    Salary: ['Infosys Ltd', 'TCS Ltd', 'Wipro Ltd', 'HCL Technologies', 'Accenture India'],
    Transfer: ['Self Transfer', 'Family Transfer', 'Friend Transfer', 'Business Payment'],
    'ATM Withdrawal': ['SBI ATM', 'HDFC ATM', 'Kotak ATM', 'ICICI ATM', 'Axis ATM'],
    UPI: ['PhonePe', 'Google Pay', 'Paytm', 'Amazon Pay', 'BHIM UPI'],
    Insurance: ['LIC of India', 'HDFC Life', 'Star Health', 'Bajaj Allianz', 'Max Life'],
    Investment: ['Zerodha', 'Groww', 'Upstox', 'ICICI Direct', 'HDFC Securities'],
    EMI: ['HDFC Bank EMI', 'Bajaj Finance EMI', 'No Cost EMI Amazon', 'Home Loan EMI'],
    Travel: ['IRCTC', 'MakeMyTrip', 'IndiGo Airlines', 'Air India', 'Ola Cabs', 'Uber'],
    Medical: ['Apollo Pharmacy', 'MedPlus', 'Practo', 'Dr. Lal PathLabs', 'PharmEasy'],
    Subscription: ['Netflix', 'Amazon Prime', 'Hotstar', 'Spotify', 'YouTube Premium', 'Adobe'],
    Rent: ['Housing Society', 'Landlord Transfer', 'PG Accommodation'],
};

const MODES = ['UPI', 'NEFT', 'IMPS', 'RTGS', 'NACH', 'ATM', 'POS', 'Net Banking'];
const STATUSES = ['SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'PENDING', 'FAILED'];

function randomFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randomFloat(min, max) { return parseFloat((Math.random() * (max - min) + min).toFixed(2)); }
function txnId() { return 'TXN' + Date.now().toString().slice(-8) + randomInt(100, 999); }
function acctNum() { return '3' + randomInt(10000000000, 99999999999); }

function generateTransactions() {
    const txns = [];
    const accounts = ['3985672341', '3985672341']; // primary account

    // March - Salary credit
    txns.push({
        id: 'TXN20260301001', date: format(subDays(now, 1), 'yyyy-MM-dd HH:mm:ss'),
        type: 'CREDIT', amount: 85000, balance: 112450.75,
        category: 'Salary', merchant: 'Infosys Ltd', mode: 'NEFT',
        refNo: 'N20260301INF', status: 'SUCCESS', description: 'Salary Feb 2026',
        account: accounts[0], toAccount: null, ifsc: 'INFY0BG001', city: 'Bengaluru'
    });

    // Generate 249 more varied transactions
    let balance = 112450.75;
    for (let i = 2; i <= 250; i++) {
        const daysAgo = randomInt(0, 90);
        const hoursAgo = randomInt(0, 23);
        const date = subHours(subDays(now, daysAgo), hoursAgo);
        const cat = randomFrom(CATEGORIES);
        const merchant = randomFrom(MERCHANTS[cat]);
        const mode = randomFrom(MODES);
        const status = randomFrom(STATUSES);

        let type, amount;
        if (cat === 'Salary') {
            type = 'CREDIT'; amount = randomInt(40000, 150000);
        } else if (cat === 'Transfer' && Math.random() > 0.5) {
            type = 'CREDIT'; amount = randomFloat(500, 50000);
        } else if (cat === 'UPI' && Math.random() > 0.7) {
            type = 'CREDIT'; amount = randomFloat(50, 5000);
        } else {
            type = 'DEBIT';
            const ranges = {
                Shopping: [199, 8999], 'Food & Dining': [80, 1200], Utilities: [300, 5000],
                Transfer: [500, 100000], 'ATM Withdrawal': [500, 10000], UPI: [10, 20000],
                Insurance: [1000, 30000], Investment: [500, 50000], EMI: [2000, 25000],
                Travel: [200, 25000], Medical: [100, 5000], Subscription: [99, 2000], Rent: [8000, 50000],
            };
            const [min, max] = ranges[cat] || [100, 5000];
            amount = randomFloat(min, max);
        }

        if (status === 'SUCCESS') {
            balance = type === 'CREDIT' ? balance + amount : Math.max(0, balance - amount);
        }

        txns.push({
            id: `TXN${format(date, 'yyyyMMdd')}${String(i).padStart(3, '0')}`,
            date: format(date, 'yyyy-MM-dd HH:mm:ss'),
            type, amount: parseFloat(amount.toFixed(2)),
            balance: parseFloat(balance.toFixed(2)),
            category: cat, merchant, mode, status,
            description: `${cat} - ${merchant}`,
            account: accounts[0],
            toAccount: type === 'DEBIT' ? acctNum() : null,
            ifsc: mode === 'NEFT' || mode === 'RTGS' ? `HDFC000${randomInt(1000, 9999)}` : null,
            city: randomFrom(['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad']),
        });
    }
    return txns.sort((a, b) => new Date(b.date) - new Date(a.date));
}

export const SAMPLE_TRANSACTIONS = generateTransactions();

export const SAMPLE_ACCOUNTS = [
    {
        id: 'ACC001',
        type: 'Savings Account',
        number: '3985672341',
        maskedNumber: '****2341',
        ifsc: 'NEXB0001234',
        branch: 'Koramangala, Bengaluru',
        holder: 'Akhilesh Reddy',
        balance: 112450.75,
        minBalance: 10000,
        interestRate: 4.0,
        status: 'Active',
        opened: '2022-06-15',
    },
    {
        id: 'ACC002',
        type: 'Current Account',
        number: '4127835692',
        maskedNumber: '****5692',
        ifsc: 'NEXB0001234',
        branch: 'Koramangala, Bengaluru',
        holder: 'Akhilesh Reddy',
        balance: 340000.00,
        minBalance: 25000,
        interestRate: 0,
        status: 'Active',
        opened: '2023-01-10',
    },
];

export const SAMPLE_FIXED_DEPOSITS = [
    { id: 'FD001', principal: 200000, rate: 7.25, tenure: '1 Year', maturity: '2027-02-28', maturityAmount: 214500, status: 'Active', opened: '2026-02-28' },
    { id: 'FD002', principal: 100000, rate: 6.75, tenure: '6 Months', maturity: '2026-08-31', maturityAmount: 103375, status: 'Active', opened: '2026-02-28' },
];

export const BENEFICIARIES = [
    { id: 'BEN001', name: 'Rajesh Kumar', bank: 'State Bank of India', account: '20381892341', ifsc: 'SBIN0001234', type: 'NEFT' },
    { id: 'BEN002', name: 'Priya Sharma', bank: 'HDFC Bank', account: '5029382741', ifsc: 'HDFC0001567', type: 'IMPS' },
    { id: 'BEN003', name: 'Vikram Patel', bank: 'ICICI Bank', account: '018201930410', ifsc: 'ICIC0002341', type: 'RTGS' },
    { id: 'BEN004', name: 'Sunita Rao', bank: 'Axis Bank', account: '9140201837412', ifsc: 'UTIB0003412', type: 'NEFT' },
    { id: 'BEN005', name: 'Arun Krishnan', bank: 'Kotak Mahindra Bank', account: '4129301729', ifsc: 'KKBK0001234', type: 'IMPS' },
];
