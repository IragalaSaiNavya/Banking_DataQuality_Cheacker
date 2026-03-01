/**
 * sampleDirtyData.js
 * A deliberately "dirty" transaction dataset for testing the Data Quality module.
 * Contains: missing values, duplicates, invalid dates, wrong IFSC, outliers,
 * extra whitespace, wrong types, amount = 0, future dates.
 */

export const DIRTY_DATASET_CSV = `id,date,type,amount,category,merchant,mode,status,account,ifsc,city
TXN001,2026-01-15 10:30:00,DEBIT,1500.00,Shopping,Amazon India,UPI,SUCCESS,3985672341,HDFC0001234,Mumbai
TXN002,2026-01-16 11:20:00,CREDIT,85000.00,Salary,Infosys Ltd,NEFT,SUCCESS,3985672341,INFY0BG001,Bengaluru
TXN003,2026-01-16 11:20:00,CREDIT,85000.00,Salary,Infosys Ltd,NEFT,SUCCESS,3985672341,INFY0BG001,Bengaluru
TXN004,2026-01-17 09:00:00,DEBIT,,Food & Dining,Swiggy,UPI,SUCCESS,3985672341,HDFC0001234,Delhi
TXN005,2026-01-18 14:30:00,DEBIT,450.50,  Food & Dining  ,Zomato  ,UPI,SUCCESS,3985672341,HDFC0001234,  Chennai  
TXN006,2026-31-01 16:00:00,DEBIT,2000.00,Utilities,Jio Fiber,NEFT,SUCCESS,3985672341,JIOF0001234,Mumbai
TXN007,2026-01-20 08:45:00,DEBIT,-500.00,ATM Withdrawal,SBI ATM,ATM,SUCCESS,3985672341,,Delhi
TXN008,2026-01-21 12:00:00,DEBIT,9999999.00,Shopping,Amazon India,UPI,SUCCESS,3985672341,HDFC0001234,Mumbai
TXN009,2026-01-22 17:30:00,CREDIT,12000.00,Transfer,Family Transfer,IMPS,SUCCESS,3985672341,SBIN0001234,Kolkata
TXN010,2026-01-23 10:00:00,debit,800.00,Medical,Apollo Pharmacy,POS,SUCCESS,3985672341,APOL0001234,Bengaluru
TXN011,2026-01-24 11:15:00,DEBIT,1299.00,Subscription,Netflix,Net Banking,SUCCESS,3985672341,NETFLIX123,Bengaluru
TXN012,2026-01-25 09:30:00,DEBIT,0.00,UPI,PhonePe,UPI,SUCCESS,3985672341,HDFC0001234,Mumbai
TXN013,,DEBIT,3500.00,Travel,IndiGo Airlines,Net Banking,SUCCESS,3985672341,INDG0001234,Delhi
TXN014,2026-01-27 14:00:00,DEBIT,15000.00,EMI,HDFC Bank EMI,NACH,SUCCESS,,HDFC0001234,Mumbai
TXN015,2026-01-28 16:30:00,CREDIT,5000.00,Transfer,Friend Transfer,UPI,,3985672341,HDFC0001234,Pune
TXN016,2026-01-29 10:00:00,DEBIT,899.00,Subscription,Spotify,Net Banking,SUCCESS,3985672341,SPOT0001234,Bengaluru
TXN017,2026-01-30 11:45:00,DEBIT,25000.00,Investment,Zerodha,Net Banking,SUCCESS,3985672341,ZERH0001234,Bengaluru
TXN018,2026-02-01 09:00:00,CREDIT,85000.00,Salary,Infosys Ltd,NEFT,SUCCESS,3985672341,INFY0BG001,Bengaluru
TXN019,2026-02-02 10:30:00,DEBIT,2500.00,Shopping,Flipkart,UPI,FAILED,3985672341,HDFC0001234,Mumbai
TXN020,2026-02-03 14:00:00,DEBIT,650,Food & Dining,KFC India,POS,SUCCESS,3985672341,KFCI0001234,Delhi
TXN021,2026-02-04 15:30:00,DEBIT,12500.00,Rent,Housing Society,NEFT,SUCCESS,3985672341,HDFC000123,Bengaluru
TXN022,2026-02-05 09:15:00,DEBIT,450.00,Food & Dining,Swiggy,UPI,SUCCESS,3985672341,HDFC0001234,Mumbai
TXN023,2026-02-06 11:00:00,DEBIT,200.00,Travel,Ola Cabs,UPI,SUCCESS,3985672341,HDFC0001234,Bengaluru
TXN024,2026-02-07 13:45:00,DEBIT,8999.00,Shopping,Myntra,Net Banking,SUCCESS,3985672341,HDFC0001234,Mumbai
TXN025,2026-02-08 16:00:00,DEBIT,3000.00,Insurance,LIC of India,NACH,SUCCESS,3985672341,LICI0001234,Delhi
TXN026,2026-02-09 10:30:00,CREDIT,2000.00,Transfer,PhonePe,UPI,SUCCESS,3985672341,HDFC0001234,Chennai
TXN027,2026-02-10 09:00:00,DEBIT,599.00,Subscription,Hotstar,Net Banking,SUCCESS,3985672341,HTST0001234,Bengaluru
TXN028,2026-02-11 14:30:00,DEBIT,1800.00,Medical,Dr. Lal PathLabs,POS,SUCCESS,3985672341,DLPL0001234,Delhi
TXN029,2027-02-12 11:00:00,DEBIT,450.00,Food & Dining,Dominos,UPI,SUCCESS,3985672341,HDFC0001234,Mumbai
TXN030,2026-02-13 09:30:00,DEBIT,5500.00,Travel,MakeMyTrip,Net Banking,PENDING,3985672341,MMYT0001234,Bengaluru
TXN001,2026-01-15 10:30:00,DEBIT,1500.00,Shopping,Amazon India,UPI,SUCCESS,3985672341,HDFC0001234,Mumbai
TXN031,2026-02-15 10:00:00,DEBIT,ABC,Shopping,Nykaa,UPI,SUCCESS,3985672341,HDFC0001234,Mumbai
TXN032,2026-02-16 11:15:00,DEBIT,22000.00,EMI,Bajaj Finance EMI,NACH,SUCCESS,3985672341,BAJF0001234,Bengaluru
TXN033,2026-02-17 14:00:00,CREDIT,15000.00,Transfer,Self Transfer,NEFT,SUCCESS,3985672341,NEXB0001234,Bengaluru
TXN034,2026-02-18 09:45:00,DEBIT,300.00,Food & Dining,Blinkit,UPI,SUCCESS,3985672341,HDFC0001234,Delhi
TXN035,2026-02-19 16:30:00,CREDIT,1000.00,Transfer,Google Pay,UPI,SUCCESS,3985672341,HDFC0001234,Mumbai
TXN036,2026-02-20 11:00:00,DEBIT,7500.00,Shopping,Amazon India,Net Banking,SUCCESS,3985672341,HDFC0001234,Bengaluru
TXN037,2026-02-21 13:30:00,DEBIT,199.00,Subscription,Amazon Prime,Net Banking,SUCCESS,3985672341,AMZN0001234,Mumbai
TXN038,2026-02-22 10:15:00,DEBIT,450.00,Food & Dining,Starbucks,POS,SUCCESS,3985672341,HDFC0001234,Bengaluru
TXN039,2026-02-23 09:00:00,DEBIT,18000.00,Investment,Groww,Net Banking,SUCCESS,398567234,GROW0001234,Delhi
TXN040,2026-02-24 14:45:00,DEBIT,1100.00,Utilities,Tata Power,Net Banking,SUCCESS,3985672341,TATAP001234,Mumbai
`;

export const DIRTY_DATASET_META = {
    totalRows: 40,
    knownIssues: [
        { type: 'Duplicate', description: 'TXN001 appears twice (rows 1 and 31)', rows: [1, 31] },
        { type: 'Duplicate', description: 'TXN002 (Salary) duplicated (rows 2 and 3)', rows: [2, 3] },
        { type: 'Missing Value', description: 'Row 4: amount is empty', rows: [4] },
        { type: 'Whitespace', description: 'Row 5: extra spaces in category, merchant, city', rows: [5] },
        { type: 'Invalid Date', description: 'Row 6: date "2026-31-01" is not a valid date', rows: [6] },
        { type: 'Negative Amount', description: 'Row 7: amount is -500 (negative)', rows: [7] },
        { type: 'Missing Value', description: 'Row 7: IFSC is empty', rows: [7] },
        { type: 'Outlier', description: 'Row 8: amount ₹9,999,999 is extreme outlier', rows: [8] },
        { type: 'Wrong Case', description: 'Row 10: type "debit" should be "DEBIT"', rows: [10] },
        { type: 'Invalid IFSC', description: 'Row 11: IFSC "NETFLIX123" is not a valid Indian IFSC', rows: [11] },
        { type: 'Zero Amount', description: 'Row 12: amount is 0.00', rows: [12] },
        { type: 'Missing Date', description: 'Row 13: date is empty', rows: [13] },
        { type: 'Missing Account', description: 'Row 14: account number is empty', rows: [14] },
        { type: 'Missing Status', description: 'Row 15: status is empty', rows: [15] },
        { type: 'Invalid IFSC', description: 'Row 16: IFSC "SPOT0001234" is not valid', rows: [16] },
        { type: 'Invalid IFSC', description: 'Row 17: IFSC "ZERH0001234" is not valid', rows: [17] },
        { type: 'Future Date', description: 'Row 29: date is in 2027 (future)', rows: [29] },
        { type: 'Invalid Amount', description: 'Row 31: amount "ABC" is non-numeric', rows: [31] },
        { type: 'Invalid Account', description: 'Row 39: account "398567234" has wrong digit count', rows: [39] },
        { type: 'Invalid IFSC', description: 'Row 40: IFSC "TATAP001234" has wrong format', rows: [40] },
    ]
};

export const VALIDATION_RULES = [
    { id: 'R001', field: 'id', rule: 'No Duplicates', description: 'Transaction ID must be unique' },
    { id: 'R002', field: 'date', rule: 'Valid Date', description: 'Date must be a valid ISO date and not in the future' },
    { id: 'R003', field: 'amount', rule: 'Positive Number', description: 'Amount must be a positive number greater than 0' },
    { id: 'R004', field: 'amount', rule: 'No Outliers', description: 'Amount must be within ₹1 to ₹10,00,000' },
    { id: 'R005', field: 'type', rule: 'Valid Enum', description: 'Type must be CREDIT or DEBIT (uppercase)' },
    { id: 'R006', field: 'status', rule: 'Not Empty', description: 'Status must not be empty' },
    { id: 'R007', field: 'account', rule: 'Valid Account', description: 'Account number must be 10 digits' },
    { id: 'R008', field: 'ifsc', rule: 'Valid IFSC', description: 'IFSC must match pattern: 4 letters + 0 + 6 alphanumerics' },
    { id: 'R009', field: 'date', rule: 'Not Empty', description: 'Date must not be empty' },
    { id: 'R010', field: 'amount', rule: 'Not Empty', description: 'Amount must not be empty' },
];
