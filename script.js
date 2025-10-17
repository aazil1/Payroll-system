// SUBMIT FUNCTION
function submit() {
  const id = document.getElementById('idnumber').value.trim();
  const last = document.getElementById('lastname').value.trim();
  const first = document.getElementById('firstname').value.trim();
  const middle = document.getElementById('middlename').value.trim();
  const position = document.getElementById('position').value.trim();
  const rate = parseFloat(document.getElementById('rate').value);
  const workdays = parseFloat(document.getElementById('workdays').value);

  if (!id || !last || !first || !position || isNaN(rate) || isNaN(workdays)) {
    alert("Please fill out all fields correctly!");
    return;
  }

  // Computations
  const grossPay = rate * workdays;
  const tax = grossPay * 0.03; // 3% tax
  const sss = grossPay * 0.05; // 5% SSS
  const PagIbig = grossPay * 0.03; // 3% Pag-IBIG
  const PhilHealth = grossPay * 0.02; // 2% PhilHealth
  const totalDeductions = tax + sss + PagIbig + PhilHealth;
  const netPay = grossPay - totalDeductions;

  // Receipt Number
  let lastReceiptNum = parseInt(localStorage.getItem("lastReceiptNum")) || 0;
  lastReceiptNum++;
  localStorage.setItem("lastReceiptNum", lastReceiptNum);
  const formattedNum = String(lastReceiptNum).padStart(4, "0");
  const receiptNo = `GRC-${formattedNum}`;

  // Date
  const date = new Date().toLocaleString();

  // Receipt Content
  const receiptHTML = `
    <h2>GRC Payroll Receipt</h2>
    <ul>
      <li><strong>Receipt No:</strong> <span>${receiptNo}</span></li>
      <li><strong>Date:</strong> <span>${date}</span></li>
    </ul>
    <hr>
    <ul>
      <li><strong>ID Number:</strong> <span>${id}</span></li>
      <li><strong>Name:</strong> <span>${last}, ${first} ${middle}</span></li>
      <li><strong>Position:</strong> <span>${position}</span></li>
      <li><strong>Rate:</strong> <span>₱${rate.toFixed(2)}</span></li>
      <li><strong>Work Days:</strong> <span>${workdays}</span></li>
    </ul>
    <hr>
    <ul>
      <li><strong>Gross Pay:</strong> <span>₱${grossPay.toFixed(2)}</span></li>
      <li><strong>SSS (5%):</strong> <span>₱${sss.toFixed(2)}</span></li>
      <li><strong>Pag-IBIG (3%):</strong> <span>₱${PagIbig.toFixed(2)}</span></li>
      <li><strong>PhilHealth (2%):</strong> <span>₱${PhilHealth.toFixed(2)}</span></li>
      <li><strong>Tax (3%):</strong> <span>₱${tax.toFixed(2)}</span></li>
      <li><strong>Total Deductions:</strong> <span>₱${totalDeductions.toFixed(2)}</span></li>
      <li><strong><u>Net Pay:</u></strong> <span><b>₱${netPay.toFixed(2)}</b></span></li>
    </ul>
    <div class="receipt-footer">
      <p>Prepared by: Sagon</p>
    </div>
    <button class="print-btn" onclick="printReceipt()">Print</button>
    <button class="close-btn" onclick="closeModal()">Close</button>
  `;

  document.getElementById('receiptDetails').innerHTML = receiptHTML;
  document.getElementById('modal').style.display = 'flex';

  // Save to history
  saveToHistory({ id, last, first, middle, position, rate, workdays, grossPay, totalDeductions, netPay, receiptNo, date });
}

// CLOSE MODAL
function closeModal() {
  document.getElementById('modal').style.display = 'none';
}

// PRINT RECEIPT
function printReceipt() {
  const receiptElement = document.getElementById('receiptDetails');
  if (!receiptElement) {
    alert("Receipt details not found!");
    return;
  }

  const contentClone = receiptElement.cloneNode(true);
  contentClone.querySelectorAll('button').forEach(btn => btn.remove());

  const win = window.open('', '', 'width=600,height=800');
  win.document.write(`
    <html>
      <head>
        <title>GRC Payroll Receipt</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; }
          h2 { text-align: center; color: #c40000; }
          ul { list-style: none; padding: 0; }
          li { display: flex; justify-content: space-between; border-bottom: 1px solid #eee; padding: 6px 0; }
          .receipt-footer { margin-top: 30px; text-align: center; font-size: 14px; }
        </style>
      </head>
      <body>
        ${contentClone.innerHTML}
      </body>
    </html>
  `);
  win.document.close();

  // Ensure content is loaded before printing
  win.onload = function() {
    win.print();
    win.close();
  };
}

// SAVE TO LOCAL STORAGE
function saveToHistory(data) {
  let history = JSON.parse(localStorage.getItem('payrollHistory')) || [];
  history.push(data);
  localStorage.setItem('payrollHistory', JSON.stringify(history));
}

// VIEW HISTORY
function viewHistory() {
  const history = JSON.parse(localStorage.getItem('payrollHistory')) || [];
  if (history.length === 0) {
    alert("No payroll history found!");
    return;
  }

  let tableHTML = `
    <h2>Payroll History</h2>
    <table border="1" cellspacing="0" cellpadding="6" style="width:100%; border-collapse:collapse; text-align:center;">
      <tr style="background:#c40000; color:#fff;">
        <th>Receipt No</th>
        <th>Name</th>
        <th>Position</th>
        <th>Gross Pay</th>
        <th>Net Pay</th>
        <th>Date</th>
      </tr>
  `;

  history.forEach(item => {
    tableHTML += `
      <tr>
        <td>${item.receiptNo}</td>
        <td>${item.last}, ${item.first}</td>
        <td>${item.position}</td>
        <td>₱${item.grossPay.toFixed(2)}</td>
        <td>₱${item.netPay.toFixed(2)}</td>
        <td>${item.date}</td>
      </tr>
    `;
  });

  tableHTML += `
    </table>
    <div style="margin-top:20px; text-align:center;">
      <button class="print-btn" onclick="printHistory()">Print History</button>
      <button class="close-btn" onclick="closeModal()">Close</button>
      <button class="delete-btn" onclick="deleteHistory()">Delete History</button>
    </div>
  `;

  document.getElementById('receiptDetails').innerHTML = tableHTML;
  document.getElementById('modal').style.display = 'flex';
}

// PRINT HISTORY
function printHistory() {
  const receiptElement = document.getElementById('receiptDetails');
  if (!receiptElement) {
    alert("History not found!");
    return;
  }

  const contentClone = receiptElement.cloneNode(true);
  contentClone.querySelectorAll('button').forEach(btn => btn.remove());

  const win = window.open('', '', 'width=800,height=600');
  win.document.write(`
    <html>
      <head>
        <title>Payroll History</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; }
          h2 { text-align: center; color: #c40000; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: center; }
          th { background-color: #c40000; color: white; }
        </style>
      </head>
      <body>
        ${contentClone.innerHTML}
      </body>
    </html>
  `);
  win.document.close();

  win.onload = function() {
    win.print();
    win.close();
  };
}

// DELETE HISTORY
function deleteHistory() {
  if (confirm("Are you sure you want to permanently delete all payroll history?")) {
    localStorage.removeItem('payrollHistory');
    alert("Payroll history deleted successfully!");
    closeModal();
  }
}
