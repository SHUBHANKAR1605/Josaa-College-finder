let allColleges = [];

// 1. Fetch Data
fetch('data.json')
    .then(response => response.json())
    .then(data => {
        allColleges = data;
        console.log(`✅ Data loaded: ${allColleges.length} entries`);
    })
    .catch(error => {
        console.error('Error loading data:', error);
        document.getElementById('resultsArea').innerHTML = "<p style='color: #f43f5e; text-align: center;'>Error loading data.json. Did you run python convert.py?</p>";
    });

function predictColleges() {
    const rankInput = document.getElementById('userRank').value;
    const category = document.getElementById('userCategory').value;
    const quota = document.getElementById('userQuota').value;
    const resultsArea = document.getElementById('resultsArea');

    resultsArea.innerHTML = ""; // Clear old results

    if (!rankInput) {
        // Aesthetic Alert
        resultsArea.innerHTML = `<div style="text-align:center; padding:2rem; grid-column:span 2; color:#fb7185;">Please enter a valid rank to start searching!</div>`;
        return;
    }

    const rank = parseInt(rankInput);

    // --- 1. DYNAMIC RANGE LOGIC ---
    let range = 0;
    if (rank > 10000) range = 10000;
    else if (rank > 5000) range = 5000;
    else if (rank > 2000) range = 2000;
    else range = 500;

    const minCutoff = rank - range;
    const maxCutoff = rank + range;

    // --- 2. FILTER DATA ---
    const eligibleColleges = allColleges.filter(item => {
        const categoryMatch = item.Category === category;
        const quotaMatch = (quota === 'ALL') || (item.Quota === quota);
        const closingRank = parseInt(item.Closing_Rank);
        const rankMatch = (closingRank >= minCutoff) && (closingRank <= maxCutoff);
        return categoryMatch && quotaMatch && rankMatch;
    });

    if (eligibleColleges.length === 0) {
        resultsArea.innerHTML = `
            <div style='color: var(--text-muted); grid-column:span 2; text-align:center; padding: 3rem; background:rgba(255,255,255,0.03); border-radius:15px; border:1px dashed var(--border);'>
                <i class="fa-regular fa-face-frown" style="font-size: 3rem; margin-bottom: 1rem; opacity:0.5;"></i>
                <h3>No colleges found in range.</h3>
                <p>We looked for <strong>${category}</strong> colleges with cutoffs between <strong>${Math.max(0, minCutoff)}</strong> and <strong>${maxCutoff}</strong>.</p>
                <p>Try changing the Quota to 'All Quotas'.</p>
            </div>`;
        return;
    }

    // --- 3. SORTING ---
    const highChance = eligibleColleges.filter(col => parseInt(col.Closing_Rank) >= rank);
    const ambitious = eligibleColleges.filter(col => parseInt(col.Closing_Rank) < rank);

    ambitious.sort((a, b) => parseInt(b.Closing_Rank) - parseInt(a.Closing_Rank));
    highChance.sort((a, b) => parseInt(a.Closing_Rank) - parseInt(b.Closing_Rank));

    // --- 4. RENDER FUNCTION ---
    const renderSection = (title, list, colorClass) => {
        if (list.length === 0) return;

        // Section Header
        const titleDiv = document.createElement('div');
        titleDiv.className = 'section-title';
        titleDiv.innerHTML = `<h3>${title} <span style="font-size:0.8rem; background:rgba(255,255,255,0.1); padding:2px 8px; border-radius:10px; margin-left:10px;">${list.length}</span></h3>`;
        resultsArea.appendChild(titleDiv);

        list.forEach((col, index) => {
            // Stagger animation
            const delay = index * 0.05; 
            
            const closingRank = parseInt(col.Closing_Rank);
            const diff = closingRank - rank;
            
            let statusText = "";
            let tagClass = "";
            let statusIcon = "";
            
            if (diff >= 0) {
                statusText = `Safe by ${diff}`;
                tagClass = "tag-safe";
                statusIcon = '<i class="fa-solid fa-check-circle"></i>';
            } else {
                statusText = `Missed by ${Math.abs(diff)}`;
                tagClass = "tag-risk";
                statusIcon = '<i class="fa-solid fa-triangle-exclamation"></i>';
            }

            const card = document.createElement('div');
            card.className = `college-card ${colorClass}`;
            card.style.animationDelay = `${delay}s`;
            
            card.innerHTML = `
                <div class="college-info">
                    <h3>${col.College}</h3>
                    <div class="branch"><i class="fa-solid fa-code-branch"></i> ${col.Branch}</div>
                </div>
                
                <div class="card-stats">
                    <div class="tags">
                        <span class="tag ${tagClass}">
                            ${statusIcon} ${statusText}
                        </span>
                        <span class="tag tag-quota">
                            <i class="fa-solid fa-earth-americas"></i> ${col.Quota}
                        </span>
                    </div>

                    <div class="rank-display">
                         <div class="rank-num">${closingRank.toLocaleString()}</div>
                         <div class="rank-label">${col.Category} Rank</div>
                    </div>
                </div>
            `;
            resultsArea.appendChild(card);
        });
    };

    renderSection("Ambitious (Reach)", ambitious, "risk-card");
    renderSection("High Chance (Safe)", highChance, "safe-card");
}