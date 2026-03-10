/**
 * ANTIGRAVITY - QR GENERATOR LOGIC
 */

document.addEventListener('DOMContentLoaded', () => {
    const csvInput = document.getElementById('csv-input');
    const generateBtn = document.getElementById('generate-btn');
    const printBtn = document.getElementById('print-btn');
    const qrOutput = document.getElementById('qr-output');
    const excelFile = document.getElementById('excel-file');
    const fileName = document.getElementById('file-name');

    // Handle Excel file upload
    excelFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        fileName.textContent = file.name;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = new Uint8Array(event.target.result);
                const workbook = XLSX.read(data, { type: 'array' });

                // Get first sheet
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];

                // Convert to JSON (array of arrays)
                const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

                // Clear and populate CSV input with Excel data
                // Assume first column is ID, second is Name
                let csvText = '';
                jsonData.forEach((row, index) => {
                    if (index === 0 && row[0]?.toString().toLowerCase().includes('id')) {
                        // Skip header row if it contains 'id'
                        return;
                    }
                    if (row[0]) {
                        const id = String(row[0]).trim();
                        const name = row[1] ? String(row[1]).trim() : '';
                        csvText += `${id}, ${name}\n`;
                    }
                });

                csvInput.value = csvText;
                fileName.textContent = `✅ Loaded ${jsonData.length - 1} rows from ${file.name}`;

            } catch (err) {
                console.error('Excel parse error:', err);
                alert('Error reading Excel file. Please ensure it has ID in first column and Name in second.');
            }
        };
        reader.readAsArrayBuffer(file);
    });

    generateBtn.addEventListener('click', () => {
        const text = csvInput.value.trim();
        if (!text) {
            alert("Please paste some student IDs first.");
            return;
        }

        // Clear previous
        qrOutput.innerHTML = '';

        const lines = text.split('\n');
        const qrData = [];

        lines.forEach(line => {
            const parts = line.split(',');
            const id = (parts[0] || "").trim();
            const name = (parts[1] || "").trim();

            if (id) {
                qrData.push({ id, name });
                createQRCard(id, name, qrOutput);
            }
        });

        // Store data for print page
        localStorage.setItem('qrCardsData', JSON.stringify(qrData));

        // Open print page in new tab
        setTimeout(() => {
            window.open('/qr-generator/print.html', '_blank');
        }, 500);
    });

    printBtn.addEventListener('click', () => {
        window.print();
    });
});

/**
 * Creates a printable QR card element
 */
function createQRCard(id, name, container) {
    const card = document.createElement('div');
    card.className = 'qr-card';

    // QR Code Container
    const qrDiv = document.createElement('div');
    qrDiv.className = 'qr-code';

    // Label
    const idLabel = document.createElement('div');
    idLabel.className = 'id-label';
    idLabel.innerText = id;

    const nameLabel = document.createElement('div');
    nameLabel.className = 'name-label';
    nameLabel.innerText = name || "---";

    card.appendChild(idLabel);
    card.appendChild(qrDiv);
    card.appendChild(nameLabel);

    container.appendChild(card);

    // Generate the QR
    new QRCode(qrDiv, {
        text: id,
        width: 180, // Larger for better focus
        height: 180,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M // Medium is often faster to decode than HIGH
    });
}
